/* 評語小助手 — 主程式（純前端，資料存在 localStorage） */
(function () {
  'use strict';

  /* ================= 小工具 ================= */
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 10);
  const newSeed = () => Math.floor(Math.random() * 1e9);
  const countChars = (s) => (s || '').replace(/\s/g, '').length;

  // 以「種子＋鍵值」穩定挑句：勾選其他特質時，已出現的句子不會跟著變
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const choose = (arr, seed, key) => arr[hash(seed + '|' + key) % arr.length];
  // 全班用量：產生某位學生時，優先挑全班用得最少的說法（USAGE 由 regen 設定）
  let USAGE = null, USAGE_SLACK = 0;
  const chooseLeast = (arr, seed, key) => {
    if (!USAGE || arr.length < 2) return choose(arr, seed, key);
    const c = arr.map((x) => USAGE.get(normSent(x)) || 0);
    const min = Math.min(...c);
    return choose(arr.filter((_, i) => c[i] <= min + USAGE_SLACK), seed, key);
  };
  // 依種子決定要不要做某件事（例如這篇要不要開頭語），讓每篇的結構不一樣
  const chance = (seed, key, pct) => hash(seed + '|?' + key) % 100 < pct;
  // 依種子打亂順序
  const seededOrder = (arr, seed, keyOf) => [...arr].sort((x, y) => hash(seed + '|o' + keyOf(x)) - hash(seed + '|o' + keyOf(y)));

  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 1800);
  }

  async function copyText(text) {
    if (!text) { toast('沒有可複製的內容'); return; }
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
    }
    toast('已複製 ✔');
  }

  function downloadCSV(filename, rows) {
    const csv = rows.map((r) => r.map((c) => {
      const s = String(c ?? '');
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename.replace(/[\\/:*?"<>|]/g, '_');
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('已匯出，可用 Excel 開啟');
  }

  // 「1 王小明」「01.王小明」「王小明」「1\t王小明」都可以
  function parseNames(text) {
    return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
      const m = l.match(/^(\d{1,3})[\s.、,，:：\t]*(.+)$/);
      const name = (m ? m[2] : l).split(/[\t,，]/)[0].trim();
      return { seat: m ? m[1] : '', name };
    }).filter((x) => x.name);
  }

  function callName(name, mode) {
    if (mode === 'full') return name;
    const n = name.trim();
    // 三字以上中文姓名去掉姓氏；英文或兩字名保留
    if (/^[\u4e00-\u9fff]{3,4}$/.test(n)) return n.slice(1);
    return n;
  }

  // {S} 主詞輪替：句首的主詞輪流「明說／省略」，讀起來才不會句句都是「你…」「小明…」
  // 對孩子說：你 → (省略)；寫給家長：(省略) → 孩子 → (省略) → 名字 …
  function makeSubjectFiller(voice, nm, hasOpening) {
    const cycle = voice === 'you' ? ['你', ''] : (hasOpening ? ['', '孩子', '', nm] : [nm, '', '孩子', '']);
    let i = 0;
    let named = hasOpening;
    return function (sentence) {
      let out = sentence.replace(/\{N\}/g, nm);
      // 句首（可帶「此外，」這類轉折詞）
      out = out.replace(/^((?:[^，。{}]{1,12}[，：])?)\{S(!?)\}(的?)/, (m, pre, must, de) => {
        let who = cycle[i++ % cycle.length];
        // 「{S}的…」或標記 {S!} 的句子不能省略主詞，改用輪替中的下一個稱呼
        while ((de || must) && !who) who = cycle[i++ % cycle.length];
        // 省略主詞時，轉折詞後直接接述語即可；完全沒有前文時一定要說主詞
        if (!who && !named && voice !== 'you') who = nm;
        if (who === nm) named = true;
        return pre + who + de;
      });
      const pron = voice === 'you' ? '你' : (named ? '孩子' : nm);
      if (voice !== 'you' && out.includes('{S}')) named = true;
      return out.replace(/\{S!?\}/g, pron);
    };
  }

  function endPunct(s) {
    s = s.trim();
    if (!s) return s;
    return /[。！？!?…」]$/.test(s) ? s : s + '。';
  }

  // 超過字數上限時，依優先順序拿掉句子
  function trimToLimit(pieces, limit) {
    if (!limit) return pieces;
    const total = () => countChars(pieces.filter((p) => !p.gone).map((p) => p.text).join(''));
    for (const kind of ['open', 'link', 'pos', 'growth', 'close']) {
      const pool = pieces.filter((p) => p.kind === kind && !p.gone);
      const keep = (kind === 'pos' || kind === 'growth') ? 1 : 0;
      for (let i = pool.length - 1; i >= keep && total() > limit; i--) pool[i].gone = true;
      if (total() <= limit) break;
    }
    return pieces.filter((p) => !p.gone);
  }

  function setCharLabel(el, text, limit) {
    const n = countChars(text);
    el.textContent = limit ? `${n} / ${limit} 字` : `${n} 字`;
    el.classList.toggle('over', !!limit && n > limit);
  }

  function load(key, fallback) {
    try { return Object.assign(fallback, JSON.parse(localStorage.getItem(key)) || {}); }
    catch (e) { return fallback; }
  }

  /* ================= 分區切換 ================= */
  document.querySelectorAll('.zone-btn').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.zone-btn').forEach((x) => x.classList.toggle('active', x === b));
    document.querySelectorAll('.zone').forEach((z) => z.classList.toggle('active', z.id === b.dataset.zone));
    localStorage.setItem('ch_zone', b.dataset.zone);
  }));
  const lastZone = localStorage.getItem('ch_zone');
  if (lastZone) document.querySelector(`.zone-btn[data-zone="${lastZone}"]`)?.click();

  /* ======================================================
   *                       導師專區
   * ====================================================== */
  const HR_KEY = 'ch_homeroom_v1';
  const hr = load(HR_KEY, { cls: '', tone: 'warm', voice: 'you', grade: 'mid', len: 'mid', nameMode: 'given', limit: '', students: [], sel: null });
  const saveHR = () => localStorage.setItem(HR_KEY, JSON.stringify(hr));
  const TRAIT_MAP = {};
  HOMEROOM_CATS.forEach((c) => c.traits.forEach((t) => { TRAIT_MAP[t.id] = { ...t, cat: c.id }; }));
  const curStu = () => hr.students.find((s) => s.id === hr.sel) || null;
  // 舊資料：「幹部服務」改成獨立的「擔任幹部」
  hr.students.forEach((s) => {
    if (!Array.isArray(s.roles)) s.roles = [];
    if (s.traits.includes('t7')) { s.traits = s.traits.filter((x) => x !== 't7'); if (!s.roles.length) s.roles.push('幹部'); }
  });
  const ROLE_MAP = Object.fromEntries(CADRE_ROLES.map((x) => [x.r, x]));
  const hasInput = (s) => s.traits.length || s.roles?.length || (s.note || '').trim();

  // 幹部句：一個職務寫專屬句或含工作內容的句子；多個職務合成一句
  function roleRaw(stu, tone) {
    const roles = stu.roles || [];
    if (!roles.length) return '';
    const T = CADRE_TPL[tone] || CADRE_TPL.warm;
    if (roles.length > 1) {
      const rs = roles.length === 2 ? roles.join('和') : roles.slice(0, -1).join('、') + '和' + roles[roles.length - 1];
      return chooseLeast(T.multi, stu.seed, 'roles').replace('{Rs}', rs);
    }
    const role = ROLE_MAP[roles[0]];
    const opts = role ? [...(tone === 'warm' ? role.t : []), ...T.d.map((x) => x.replace('{D}', role.d))]
      : T.plain;
    return chooseLeast(opts.map((x) => x.replace(/\{R\}/g, roles[0])), stu.seed, 'role');
  }

  function hrGenerate(stu) {
    const sel = HOMEROOM_CATS.flatMap((c) => c.traits.filter((t) => stu.traits.includes(t.id)).map((t) => ({ ...t, cat: c.id })));
    const note = (stu.note || '').trim();
    if (!sel.length && !note && !stu.roles?.length) return '';
    const seed = stu.seed;
    const nm = callName(stu.name, hr.nameMode);
    const voice = hr.voice;
    const tone = TONES.some((x) => x.id === hr.tone) ? hr.tone : 'warm';
    if (tone === 'brief') return hrGenerateBrief(stu, sel, note, nm);
    const textsOf = (t) => tone === 'warm' ? t.t : TRAIT_TONES[t.id][tone === 'formal' ? 'f' : 'p'];
    const opens = tone === 'warm' ? HOMEROOM_OPEN[voice] : TONE_OPEN[tone][voice];
    const closes = tone === 'warm' ? HOMEROOM_CLOSE[voice][hr.grade] : TONE_CLOSE[tone][voice][hr.grade];
    const caps = { short: [2, 1], mid: [5, 3], long: [99, 99] }[hr.len];
    const pos = sel.filter((t) => !t.growth).slice(0, caps[0]);
    const grow = sel.filter((t) => t.growth).slice(0, caps[1]);

    const pieces = [];
    // 開頭語不一定每篇都有；寫給家長的溫暖版直接從孩子的表現寫起
    const useOpen = hr.len !== 'short' && opens.length && chance(seed, 'open', 55);
    if (useOpen) pieces.push({ kind: 'open', raw: choose(opens, seed, 'open') });

    // 優點的順序每篇不同（真人寫的評語不會總是品德→學習→人際）
    const posOrdered = tone === 'warm' ? seededOrder(pos, seed, (t) => t.id) : pos;
    let prevCat = null;
    let notePlaced = false, rolePlaced = false;
    const placeRole = () => {
      if (rolePlaced) return; rolePlaced = true;
      const r = roleRaw(stu, tone); if (r) pieces.push({ kind: 'role', raw: r });
    };
    const placeNote = () => {
      if (!note || notePlaced) return;
      const startsWithWho = [stu.name, nm, '你', '孩子', '他', '她'].some((w) => note.startsWith(w));
      pieces.push({ kind: 'note', raw: endPunct(startsWithWho ? note : '{S!}' + note) });
      notePlaced = true;
    };
    posOrdered.forEach((t, i) => {
      let raw = chooseLeast(textsOf(t), seed, t.id);
      if (hr.len === 'long' && i > 0 && t.cat !== prevCat) {
        const lk = choose(TONE_LINKERS[tone], seed, 'lk' + t.id);
        if (lk && raw.startsWith('{S}')) raw = lk + raw;
      }
      prevCat = t.cat;
      pieces.push({ kind: 'pos', raw });
      // 老師寫的具體事例放在前面，最像真人寫的
      if (i === 0) { placeNote(); placeRole(); }
    });
    placeNote(); placeRole();

    grow.forEach((t, i) => {
      let raw = chooseLeast(textsOf(t), seed, t.id);
      if (i === 0 && hr.len !== 'short' && pos.length) {
        const pre = choose(TONE_GROWTH_PRE[tone], seed, 'gpre');
        raw = pre + raw;
      }
      pieces.push({ kind: 'growth', raw });
    });

    // 結尾語也不一定每篇都有
    if (tone === 'formal' || chance(seed, 'close', 70)) pieces.push({ kind: 'close', raw: choose(closes, seed, 'close') });

    const fillAll = (arr) => {
      const fill = makeSubjectFiller(voice, nm, arr[0]?.kind === 'open');
      arr.forEach((p) => { p.text = fill(p.raw); });
      // 對孩子說又沒有開頭語時，在第一句前稱呼名字（像寫在聯絡簿上）
      if (voice === 'you' && arr[0] && arr[0].kind !== 'open' && !arr[0].text.startsWith(nm)) arr[0].text = nm + '，' + arr[0].text;
      return arr;
    };
    const kept = fillAll(trimToLimit(fillAll(pieces), Number(hr.limit) || 0));
    return kept.map((p) => p.text).join('');
  }

  // 精簡條列：「宥廷待人有禮、熱心助人，上課專注、思考靈活。期能加強細心。」
  function hrGenerateBrief(stu, sel, note, nm) {
    const caps = { short: [4, 1], mid: [7, 3], long: [99, 99] }[hr.len];
    const pos = sel.filter((t) => !t.growth).slice(0, caps[0]);
    const grow = sel.filter((t) => t.growth).slice(0, caps[1]);
    const limit = Number(hr.limit) || 0;
    const who = hr.voice === 'you' ? nm + '，你' : nm;
    let useClose = true;
    const build = () => {
      const groups = [];
      let last = null;
      pos.forEach((t) => {
        const c = TRAIT_TONES[t.id].c;
        if (t.cat === last) groups[groups.length - 1].push(c); else groups.push([c]);
        last = t.cat;
      });
      let out = '';
      if (groups.length) out += who + groups.map((g) => g.join('、')).join('，') + '。';
      if (note) out += endPunct(note);
      if (stu.roles?.length) out += (groups.length ? '' : who) + '擔任' + stu.roles.join('、') + '，認真負責。';
      if (grow.length) out += '期能加強' + grow.map((t) => TRAIT_TONES[t.id].c).join('、') + '。';
      if (useClose && (pos.length || stu.roles?.length)) out += choose(TONE_CLOSE.brief[hr.voice][hr.grade], stu.seed, 'close');
      return out;
    };
    let out = build();
    while (limit && countChars(out) > limit) {
      if (useClose) useClose = false;
      else if (pos.length > 1) pos.pop();
      else if (grow.length > 1) grow.pop();
      else break;
      out = build();
    }
    return out;
  }

  function hrRenderList() {
    const list = $('hrList');
    const counts = classCounts(hr.students), th = dupTh();
    list.innerHTML = hr.students.map((s) => {
      const dup = s.text && sentKeys(s.text, s.name).some((k) => counts.get(k) >= th)
        ? '<span class="dup" title="有句子和全班重複太多次">⚠</span>' : '';
      const st = s.text ? '<span class="st done">✓ 完成</span>'
        : s.traits.length + s.roles.length ? `<span class="st">${s.traits.length + s.roles.length} 項</span>` : '<span class="st">—</span>';
      return `<li data-id="${s.id}" class="${s.id === hr.sel ? 'sel' : ''}">
        ${s.seat ? `<span class="seat">${esc(s.seat)}</span>` : ''}
        <span class="nm">${esc(s.name)}</span>${dup}${st}
        <button class="del" data-del="${s.id}" title="移除">✕</button></li>`;
    }).join('');
    $('hrCount').textContent = hr.students.length;
    $('hrEmpty').style.display = hr.students.length ? 'none' : '';
    $('hrDone').textContent = hr.students.filter((s) => s.text).length;
    $('hrTotal').textContent = hr.students.length;
    if (!hr.students.length) $('hrImportBox').classList.add('open');
  }

  function hrRenderTraits() {
    const stu = curStu();
    const roles = stu?.roles || [];
    const other = roles.filter((r) => !ROLE_MAP[r]).join('、');
    $('hrTraits').innerHTML = HOMEROOM_CATS.map((c) => `
      <div class="cat"><div class="cat-name">${c.icon} ${c.name}</div>
        <div class="chips">${c.traits.filter((t) => t.id !== 't7').map((t) => `<button class="chip ${t.growth ? 'growth' : ''} ${stu && stu.traits.includes(t.id) ? 'on' : ''}" data-t="${t.id}" title="${esc(t.desc || '')}">${t.label}</button>`).join('')}</div>
      </div>`).join('') + `
      <div class="cat cadre"><div class="cat-name">🎖️ 擔任幹部</div>
        <div>${CADRE_GROUPS.map((g) => `<div class="chips"><span class="sub">${g.name}</span>${g.roles.map((x) =>
          `<button class="chip role ${roles.includes(x.r) ? 'on' : ''}" data-r="${x.r}" title="${esc(x.d)}">${x.r}</button>`).join('')}</div>`).join('')}
          <input id="hrRoleOther" class="role-other" value="${esc(other)}" placeholder="其他職務（用頓號分隔），例：電腦小老師、植栽股長">
        </div></div>`;
  }

  function hrRenderEditor() {
    const stu = curStu();
    const dis = !stu;
    $('hrEditor').querySelectorAll('button, input, textarea').forEach((el) => { el.disabled = dis; });
    $('hrWho').textContent = stu ? stu.name : '請先選擇學生';
    $('hrSeat').textContent = stu?.seat || '';
    $('hrSeat').style.display = stu?.seat ? '' : 'none';
    $('hrNote').value = stu?.note || '';
    $('hrOut').value = stu?.text || '';
    setCharLabel($('hrChars'), stu?.text, Number(hr.limit) || 0);
    hrShowDup();
    hrRenderTraits();
  }

  // 輸出框下方：這位的評語有哪些句子全班用太多次
  function hrShowDup() {
    const stu = curStu(), box = $('hrDupWarn');
    const d = stu && stu.text ? stuDups(stu, hr.students, dupTh()) : [];
    box.hidden = !d.length;
    if (!d.length) return;
    box.innerHTML = `⚠ ${d.map((x) => `<q>${esc(x.raw)}</q> 全班已出現 ${x.n} 次`).join('；')}
      <button class="ghost sm" id="hrDupFix">🎲 換一句</button>`;
    $('hrDupFix').addEventListener('click', () => {
      if (stu.edited && !confirm('這段評語手動改過，換一句會重新產生並蓋掉修改，確定嗎？')) return;
      const before = stu.text; hrRegen(stu, true, true, before); saveHR(); hrRender();
      toast(stuDups(stu, hr.students, dupTh()).length ? '已換成重複最少的說法（這個特質可用的句子有限）' : '已換成不重複的說法 👍');
    });
  }

  function hrRender() { hrRenderList(); hrRenderEditor(); }

  // 同一班裡，不讓兩位學生的評語一字不差（換種子重寫，最多試 12 次）
  const ALL_CLOSINGS = new Set([HOMEROOM_CLOSE, SUBJECT_CLOSE, SUBJECT_CLOSE_TONES, TONE_CLOSE]
    .flatMap((o) => JSON.stringify(o).match(/[^"\[\]{},:]+[。！]/g) || []));
  // 比對用：把評語拆成句子，去掉名字、稱呼與結尾語，不管順序
  const bodyKey = (text, name) => (text || '').split(name).join('').replace(/^[^，。]{1,4}，/, '')
    .split(/(?<=[。！？])/).map((x) => x.trim().replace(/^(你|孩子|另外，|還有，|要提醒的是，)/, ''))
    .filter((x) => x && !ALL_CLOSINGS.has(x)).sort().join('|');
  // ===== 全班重複句 =====
  // 把評語拆成一句一句，每句算出「比對鍵」：去掉名字、你／孩子、開頭的連接詞；結尾語和太短的句子不算
  const LEAD_RE = /^(另外，|還有，|此外，|要提醒的是，|同時，|而且，)/;
  const normSent = (x) => x.replace(/\{[A-Za-z!]+\}/g, '').replace(/^[，、\s]+/, '').replace(LEAD_RE, '')
    .replace(/你們|你|孩子/g, '').replace(/[，、。！？「」\s]/g, '');
  // 開場白、結尾語是固定套語，不算重複
  const strsOf = (o) => typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(strsOf) : [];
  let BOILER = null;
  const isBoiler = (k) => (BOILER ||= new Set([HOMEROOM_OPEN, HOMEROOM_CLOSE, SUBJECT_CLOSE, SUBJECT_CLOSE_TONES,
    TONE_OPEN, TONE_CLOSE, SUBJECT_CLOSE_NEUTRAL]
    .flatMap(strsOf).flatMap((x) => x.split(/(?<=[。！？])/)).map(normSent).filter(Boolean))).has(k);
  function splitSents(text, name) {
    return (text || '').split(/(?<=[。！？])/).map((raw) => {
      const k = normSent(name ? raw.split(name).join('') : raw);
      return { raw, key: !isBoiler(k) && k.length >= 6 ? k : '' };
    });
  }
  const sentKeys = (text, name) => [...new Set(splitSents(text, name).map((x) => x.key).filter(Boolean))];
  // 全班每一句出現在幾位學生的評語裡（可排除某位）
  function classCounts(students, except) {
    const m = new Map();
    students.forEach((o) => { if (o !== except && o.text) sentKeys(o.text, o.name).forEach((k) => m.set(k, (m.get(k) || 0) + 1)); });
    return m;
  }
  const dupTh = () => Number(localStorage.getItem('ch_dup_th')) || 3;

  // 產生評語：一般情況只避開「整段一模一樣」；optimize 時多試幾組說法，挑和全班重複最少的
  function makeUnique(stu, others, gen, optimize, avoidText) {
    USAGE = classCounts(others, stu); USAGE_SLACK = avoidText ? 1 : 0;
    try { return makeUnique0(stu, others, gen, optimize, avoidText); } finally { USAGE = null; USAGE_SLACK = 0; }
  }
  function makeUnique0(stu, others, gen, optimize, avoidText) {
    const taken = new Set(others.filter((o) => o !== stu && o.text).map((o) => bodyKey(o.text, o.name)));
    if (!optimize) {
      let text = gen(stu);
      for (let i = 0; i < 15 && text && taken.has(bodyKey(text, stu.name)); i++) { stu.seed = newSeed(); text = gen(stu); }
      return text;
    }
    const counts = classCounts(others, stu);
    let best = null;
    for (let i = 0; i < 14; i++) {
      if (i) stu.seed = newSeed();
      const text = gen(stu);
      if (!text) return text;
      let score = taken.has(bodyKey(text, stu.name)) ? 1000 : 0;
      if (avoidText && text === avoidText) score += 500;
      sentKeys(text, stu.name).forEach((k) => { const c = counts.get(k) || 0; score += c * c; });
      if (!best || score < best.score) best = { score, text, seed: stu.seed };
      if (score === 0) break;
    }
    stu.seed = best.seed;
    return best.text;
  }

  // 找出全班出現 ≥ th 次的句子
  function dupReport(students, th) {
    const m = new Map();
    students.forEach((s) => {
      if (!s.text) return;
      const seen = new Set();
      splitSents(s.text, s.name).forEach(({ raw, key }) => {
        if (!key || seen.has(key)) return;
        seen.add(key);
        if (!m.has(key)) m.set(key, { key, sample: raw.trim().replace(s.name + '，', '').replace(/^[^，。]{1,4}，(?=你)/, ''), who: [] });
        m.get(key).who.push(s);
      });
    });
    return [...m.values()].filter((g) => g.who.length >= th).sort((a, b) => b.who.length - a.who.length);
  }
  // 某位學生評語裡，全班重複過多的句子
  function stuDups(stu, students, th) {
    const counts = classCounts(students, stu);
    return splitSents(stu.text, stu.name).filter((x) => x.key && (counts.get(x.key) || 0) + 1 >= th)
      .map((x) => ({ raw: x.raw.trim(), n: counts.get(x.key) + 1 }));
  }
  // 把重複句用黃色標出
  function markDups(stu, students, th, counts) {
    return splitSents(stu.text, stu.name).map(({ raw, key }) =>
      key && (counts.get(key) || 0) >= th ? `<mark class="dup">${esc(raw)}</mark>` : esc(raw)).join('');
  }
  // 超出門檻的總次數（越小越好）
  const dupPenalty = (students, th) => dupReport(students, th).reduce((n, g) => n + g.who.length - th + 1, 0);
  // 一鍵改寫：每組保留第一位，其餘（沒手動改過的）換說法；回傳改了幾位、有幾位因手改而略過
  function fixDups(students, th, regen) {
    let changed = 0; const skipped = new Set();
    for (let round = 0; round < 3; round++) {
      const groups = dupReport(students, th);
      if (!groups.length) break;
      let any = false;
      groups.forEach((g) => g.who.slice(1).forEach((s) => {
        if (s.edited) { skipped.add(s); return; }
        if (!stuDups(s, students, th).length) return;
        const before = s.text, seed0 = s.seed, pen0 = dupPenalty(students, th);
        regen(s);
        if (s.text === before) return;
        if (dupPenalty(students, th) >= pen0) { s.text = before; s.seed = seed0; return; }  // 沒變好就不換
        changed++; any = true;
      }));
      if (!any) break;
    }
    return { changed, skipped: skipped.size };
  }
  function dupModalHTML(students, th, labelOf) {
    const groups = dupReport(students, th);
    const done = students.filter((s) => s.text).length;
    const bar = `<div class="dup-bar">同一句出現
      <select id="dupTh">${[2, 3, 4, 5].map((n) => `<option value="${n}" ${n === th ? 'selected' : ''}>${n} 次以上</option>`).join('')}</select>
      就提醒 <span class="hint">（已完成 ${done} 位）</span>
      ${groups.length ? '<button class="primary sm" id="dupFix">🎲 一鍵改寫重複句</button>' : ''}</div>`;
    if (!groups.length) return bar + `<p>👍 沒有出現 ${th} 次以上的句子，家長互相對照也不尷尬。</p>`;
    return bar + `<p class="hint">共 ${groups.length} 句重複較多。「一鍵改寫」會保留每句的第一位，其他人換個說法；手動改過的評語不會動。<br>
      如果很多位勾的特質（或等級）都一樣，可用的說法有限，改寫後仍可能剩一些重複：在「補充」寫一句這孩子的具體小事，或直接改幾個字，就不會撞句了。</p>` +
      groups.map((g) => `<div class="dup-item"><span class="cnt">${g.who.length} 次</span>「${esc(g.sample)}」
        <div class="who">${g.who.map((s) => esc(labelOf(s)) + (s.edited ? '（手改）' : '')).join('、')}</div></div>`).join('');
  }
  function openDupModal(title, getStudents, labelOf, regen, after) {
    const render = () => {
      const th = dupTh();
      openModal(title, dupModalHTML(getStudents(), th, labelOf));
      $('dupTh').addEventListener('change', (e) => { localStorage.setItem('ch_dup_th', e.target.value); render(); after(); });
      $('dupFix')?.addEventListener('click', () => {
        const r = fixDups(getStudents(), th, regen);
        after(); render();
        toast(r.changed ? `改寫了 ${r.changed} 位${r.skipped ? `，${r.skipped} 位手動改過的請自行調整` : ''}` : '已經是重複最少的組合了，剩下的可用「補充」或手動改幾個字');
      });
    };
    render();
  }

  function hrRegen(stu, force, optimize = force, avoid) {
    if (!stu) return;
    if (stu.edited && !force) return;
    stu.text = makeUnique(stu, hr.students, hrGenerate, optimize, avoid);
    stu.edited = false;
  }

  function hrSelect(id) {
    hr.sel = id; saveHR(); hrRender();
    document.querySelector('#hrList li.sel')?.scrollIntoView({ block: 'nearest' });
  }

  function hrMove(d) {
    const i = hr.students.findIndex((s) => s.id === hr.sel);
    const j = i + d;
    if (j >= 0 && j < hr.students.length) hrSelect(hr.students[j].id);
  }

  // 語氣風格選單
  $('hrTone').innerHTML = TONES.map((x) => `<option value="${x.id}">${x.icon} ${x.name}</option>`).join('');
  const showToneDesc = () => { $('hrToneDesc').textContent = (TONES.find((x) => x.id === hr.tone) || TONES[0]).desc; };
  $('hrTone').addEventListener('change', () => setTimeout(showToneDesc));

  // 設定
  const hrSettings = { hrClass: 'cls', hrTone: 'tone', hrVoice: 'voice', hrGrade: 'grade', hrLen: 'len', hrName: 'nameMode', hrLimit: 'limit' };
  Object.entries(hrSettings).forEach(([id, key]) => {
    const el = $(id);
    el.value = hr[key];
    el.addEventListener('change', () => {
      hr[key] = el.value;
      if (key !== 'cls') hr.students.forEach((s) => { if (s.text && !s.edited) hrRegen(s); });
      saveHR(); hrRender();
    });
  });

  $('hrImportToggle').addEventListener('click', () => $('hrImportBox').classList.toggle('open'));
  $('hrSample').addEventListener('click', () => {
    $('hrImportText').value = ['1 陳宥廷', '2 林品妍', '3 黃柏睿', '4 張語彤', '5 李承恩', '6 王芊妤', '7 吳宇軒', '8 劉若晴'].join('\n');
  });
  $('hrImportBtn').addEventListener('click', () => {
    const rows = parseNames($('hrImportText').value);
    if (!rows.length) { toast('沒有讀到名字喔'); return; }
    rows.forEach((r) => hr.students.push({ id: uid(), seat: r.seat, name: r.name, traits: [], roles: [], note: '', text: '', seed: newSeed(), edited: false }));
    $('hrImportText').value = '';
    $('hrImportBox').classList.remove('open');
    if (!hr.sel) hr.sel = hr.students[0].id;
    saveHR(); hrRender();
    toast(`已加入 ${rows.length} 位學生`);
  });

  $('hrList').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (del) {
      const s = hr.students.find((x) => x.id === del.dataset.del);
      if (s && confirm(`要把「${s.name}」從名單移除嗎？`)) {
        hr.students = hr.students.filter((x) => x !== s);
        if (hr.sel === s.id) hr.sel = hr.students[0]?.id || null;
        saveHR(); hrRender();
      }
      return;
    }
    const li = e.target.closest('li');
    if (li) hrSelect(li.dataset.id);
  });

  // 說明列：這個項目指的是什麼＋用目前語氣寫出來的樣子
  function showTraitHint(id) {
    const t = TRAIT_MAP[id];
    if (!t) return;
    const stu = curStu();
    const nm = stu ? callName(stu.name, hr.nameMode) : '小明';
    const tone = TONES.some((x) => x.id === hr.tone) ? hr.tone : 'warm';
    let ex;
    if (tone === 'brief') ex = t.growth ? `期能加強${TRAIT_TONES[id].c}。` : `${nm}${TRAIT_TONES[id].c}。`;
    else {
      const arr = tone === 'warm' ? t.t : TRAIT_TONES[id][tone === 'formal' ? 'f' : 'p'];
      ex = makeSubjectFiller(hr.voice, nm, false)(arr[0]);
    }
    const box = $('hrHint');
    box.classList.toggle('growth', !!t.growth);
    box.innerHTML = `<b>${t.growth ? '期許' : '優點'}｜${esc(t.label)}</b>${t.desc ? '：' + esc(t.desc) : ''}`
      + `<span class="ex">💬 例句：${esc(ex)}</span>`;
  }
  $('hrTraits').addEventListener('mouseover', (e) => {
    const b = e.target.closest('.chip[data-t]'); if (b) showTraitHint(b.dataset.t);
  });
  $('hrTraits').addEventListener('focusin', (e) => {
    const b = e.target.closest('.chip[data-t]'); if (b) showTraitHint(b.dataset.t);
  });

  const afterTraitChange = (stu) => {
    if (stu.edited) toast('評語已手動修改過，按「產生評語」才會更新');
    else hrRegen(stu);
    saveHR(); hrRenderList();
    $('hrOut').value = stu.text;
    setCharLabel($('hrChars'), stu.text, Number(hr.limit) || 0);
    hrShowDup();
  };
  const showRoleHint = (name) => {
    const x = ROLE_MAP[name]; if (!x) return;
    const stu = curStu();
    const tone = TONES.some((t) => t.id === hr.tone) ? hr.tone : 'warm';
    const ex = tone === 'brief' ? `擔任${x.r}，認真負責。` : makeSubjectFiller(hr.voice, stu ? callName(stu.name, hr.nameMode) : '小明', false)(roleRaw({ roles: [x.r], seed: 'hint' }, tone));
    const box = $('hrHint'); box.classList.remove('growth');
    box.innerHTML = `<b>幹部｜${esc(x.r)}</b>：${esc(x.d)}<span class="ex">💬 例句：${esc(ex)}</span>`;
  };
  $('hrTraits').addEventListener('mouseover', (e) => { const b = e.target.closest('.chip[data-r]'); if (b) showRoleHint(b.dataset.r); });
  $('hrTraits').addEventListener('click', (e) => {
    const b = e.target.closest('.chip[data-r]'); const stu = curStu();
    if (!b || !stu) return;
    const r = b.dataset.r;
    showRoleHint(r);
    stu.roles = stu.roles.includes(r) ? stu.roles.filter((x) => x !== r) : [...stu.roles, r];
    b.classList.toggle('on');
    afterTraitChange(stu);
  });
  $('hrTraits').addEventListener('input', (e) => {
    if (e.target.id !== 'hrRoleOther') return;
    const stu = curStu(); if (!stu) return;
    const custom = e.target.value.split(/[、，,\s]+/).map((x) => x.trim()).filter(Boolean);
    stu.roles = [...stu.roles.filter((x) => ROLE_MAP[x]), ...custom].filter((x, i, a) => a.indexOf(x) === i);
    afterTraitChange(stu);
  });

  $('hrTraits').addEventListener('click', (e) => {
    const b = e.target.closest('.chip[data-t]');
    const stu = curStu();
    if (!b || !stu) return;
    const id = b.dataset.t;
    showTraitHint(id);
    stu.traits = stu.traits.includes(id) ? stu.traits.filter((x) => x !== id) : [...stu.traits, id];
    b.classList.toggle('on');
    if (stu.edited) toast('評語已手動修改過，按「產生評語」才會更新');
    else hrRegen(stu);
    saveHR(); hrRenderList();
    $('hrOut').value = stu.text;
    setCharLabel($('hrChars'), stu.text, Number(hr.limit) || 0);
  });

  $('hrNote').addEventListener('input', () => {
    const stu = curStu(); if (!stu) return;
    stu.note = $('hrNote').value;
    if (!stu.edited && stu.text) { hrRegen(stu); $('hrOut').value = stu.text; setCharLabel($('hrChars'), stu.text, Number(hr.limit) || 0); }
    saveHR();
  });

  $('hrOut').addEventListener('input', () => {
    const stu = curStu(); if (!stu) return;
    stu.text = $('hrOut').value; stu.edited = true;
    setCharLabel($('hrChars'), stu.text, Number(hr.limit) || 0);
    saveHR(); hrRenderList(); hrShowDup();
  });

  $('hrGen').addEventListener('click', () => {
    const stu = curStu(); if (!stu) return;
    hrRegen(stu, true);
    if (!stu.text) toast('先勾選幾個特質，或寫一句老師補充喔');
    saveHR(); hrRender();
  });
  $('hrReroll').addEventListener('click', () => {
    const stu = curStu(); if (!stu) return;
    const before = stu.text; stu.seed = newSeed(); hrRegen(stu, true, true, before); saveHR(); hrRender();
  });
  $('hrClear').addEventListener('click', () => {
    const stu = curStu(); if (!stu) return;
    stu.traits = []; stu.roles = []; stu.note = ''; stu.text = ''; stu.edited = false; saveHR(); hrRender();
  });
  $('hrCopy').addEventListener('click', () => copyText($('hrOut').value));
  $('hrPrev').addEventListener('click', () => hrMove(-1));
  $('hrNext').addEventListener('click', () => hrMove(1));
  document.addEventListener('keydown', (e) => {
    if (!$('homeroom').classList.contains('active') || !e.altKey) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); hrMove(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); hrMove(1); }
  });

  $('hrGenAll').addEventListener('click', () => {
    let n = 0;
    hr.students.forEach((s) => { if (!s.text && hasInput(s)) { hrRegen(s, true); n++; } });
    const dups = dupReport(hr.students, dupTh()).length;
    saveHR(); hrRender();
    const left = hr.students.filter((s) => !s.text).length;
    toast(n ? `產生了 ${n} 位${left ? `，還有 ${left} 位沒勾選特質` : ''}${dups ? `；有 ${dups} 句重複較多，可按「🔍 重複句檢查」` : ''}` : (left ? '還沒完成的學生都尚未勾選特質' : '全班都完成囉 🎉'));
  });

  const hrLabel = (s) => `${s.seat ? s.seat + ' ' : ''}${s.name}`;
  $('hrOverview').addEventListener('click', () => {
    const counts = classCounts(hr.students), th = dupTh();
    const anyDup = hr.students.some((s) => s.text && sentKeys(s.text, s.name).some((k) => counts.get(k) >= th));
    openModal(`${hr.cls || '全班'}評語總覽`, (anyDup ? `<p class="hint"><mark class="dup">黃色底</mark>的句子全班出現 ${th} 次以上，可按「🔍 重複句檢查」一鍵改寫。</p>` : '') + hr.students.map((s) => `
      <div class="ov-item"><b>${esc(hrLabel(s))}</b> <span class="hint">${countChars(s.text)} 字</span>
      <p class="${s.text ? '' : 'missing'}">${s.text ? markDups(s, hr.students, th, counts) : '尚未完成'}</p></div>`).join('') || '<p class="hint">還沒有學生</p>');
  });
  $('hrDup').addEventListener('click', () => {
    if (!hr.students.some((s) => s.text)) { toast('還沒有產生任何評語'); return; }
    openDupModal(`${hr.cls || '全班'}重複句檢查`, () => hr.students, hrLabel,
      (s) => hrRegen(s, false, true), () => { saveHR(); hrRender(); });
  });
  $('hrCopyAll').addEventListener('click', () => {
    copyText(hr.students.filter((s) => s.text).map((s) => `${s.seat}\t${s.name}\t${s.text}`).join('\n'));
  });
  $('hrExport').addEventListener('click', () => {
    if (!hr.students.length) { toast('還沒有學生'); return; }
    downloadCSV(`導師評語_${hr.cls || '班級'}.csv`, [['班級', '座號', '姓名', '評語', '字數'],
      ...hr.students.map((s) => [hr.cls, s.seat, s.name, s.text, countChars(s.text)])]);
  });
  $('hrReset').addEventListener('click', () => {
    if (!hr.students.length) return;
    if (!confirm('確定要清空全班名單與評語嗎？建議先匯出備份。')) return;
    hr.students = []; hr.sel = null; saveHR(); hrRender();
  });

  /* ======================================================
   *                       科任專區
   * ====================================================== */
  const SJ_KEY = 'ch_subject_v1';
  const sj = load(SJ_KEY, { tone: 'warm', voice: 'third', nameMode: 'given', limit: '', sets: [], cur: null });
  const saveSJ = () => localStorage.setItem(SJ_KEY, JSON.stringify(sj));
  const curSet = () => sj.sets.find((s) => s.id === sj.cur) || null;
  const subjOf = (set) => SUBJECTS.find((x) => x.id === set.subjId) || SUBJECTS[SUBJECTS.length - 1];
  const DIM_IDS = ['att', 'par', 'a', 'b'];
  // 四個面向：學習態度、課堂參與（共通）＋該科專屬兩項
  const dimsOf = (set) => {
    const subj = subjOf(set);
    return [
      { id: 'att', label: SUBJECT_COMMON[0].label, t: SUBJECT_COMMON[0].t, tones: SUBJECT_COMMON_TONES.att },
      { id: 'par', label: SUBJECT_COMMON[1].label, t: SUBJECT_COMMON[1].t, tones: SUBJECT_COMMON_TONES.par },
      { id: 'a', label: subj.dims[0].label, t: subj.dims[0].s, tones: SUBJECT_TONES[subj.id][0] },
      { id: 'b', label: subj.dims[1].label, t: subj.dims[1].s, tones: SUBJECT_TONES[subj.id][1] },
    ];
  };
  const newRatings = () => ({ att: 2, par: 2, a: 2, b: 2 });
  // 舊版資料（作業作品／該科能力）轉成新版的 a、b 面向
  sj.sets.forEach((set) => set.students.forEach((s) => {
    if (s.r && s.r.a === undefined) {
      s.r = { att: s.r.att ?? 2, par: s.r.par ?? 2, a: s.r.skill ?? 2, b: s.r.work ?? 2 };
    }
  }));
  let pickedSubj = null;

  // 不用稱呼（中立）時的結尾：不提「你」「孩子」
  const SUBJECT_CLOSE_NEUTRAL = {
    warm: { 3: ['請繼續保持。', '表現很好，請繼續保持。'], 2: ['再多努力一點會更好。', '繼續加油。'], 1: ['多練習一定會進步。', '宜多加練習。'] },
    formal: SUBJECT_CLOSE_TONES.formal.third,
    play: { 3: ['表現超亮眼，繼續保持！'], 2: ['再加把勁，會更厲害喔！'], 1: ['多練習一點點，一定會看見進步！'] },
    brief: SUBJECT_CLOSE_TONES.brief.third,
  };

  function sjGenerate(stu, set) {
    const tone = TONES.some((x) => x.id === sj.tone) ? sj.tone : 'warm';
    const neutral = sj.nameMode === 'none';
    const voice = neutral ? 'third' : sj.voice;
    const nm = neutral ? '' : callName(stu.name, sj.nameMode);
    const seed = stu.seed;
    const dims = dimsOf(set);
    const avg = DIM_IDS.reduce((a, k) => a + stu.r[k], 0) / DIM_IDS.length;
    const band = avg >= 2.5 ? 3 : avg >= 1.75 ? 2 : 1;
    const closes = neutral ? SUBJECT_CLOSE_NEUTRAL[tone]
      : tone === 'warm' ? SUBJECT_CLOSE[voice] : SUBJECT_CLOSE_TONES[tone][voice];
    const close = choose(closes[band], seed, 'close' + tone + band);
    const note = stu.note?.trim() ? endPunct(stu.note) : '';

    // 精簡條列：依等級歸納
    if (tone === 'brief') {
      const groups = [3, 2, 1].map((lv) => [lv, dims.filter((d) => stu.r[d.id] === lv).map((d) => d.label)])
        .filter(([, labels]) => labels.length)
        .map(([lv, labels]) => labels.join('、') + { 3: '表現優異', 2: '表現穩定', 1: '仍需加強' }[lv]);
      const head = neutral ? '' : voice === 'you' ? `${nm}，你在${set.subjName}課中，` : `${nm}在${set.subjName}課中，`;
      let out = head + groups.join('；') + '。' + note;
      const limit = Number(sj.limit) || 0;
      if (!limit || countChars(out + close) <= limit) out += close;
      return out;
    }

    const own = (d, lv) => tone === 'warm' ? d.t[lv] : [d.tones[tone === 'formal' ? 'f' : 'p'][3 - lv]];
    // 專屬句 + 通用句型（只用在該科專屬面向；同一段評語不重複用同一個句型）
    const usedGen = new Set();
    const pick = (d, lv) => {
      const mine = own(d, lv);
      const gen = d.id === 'att' || d.id === 'par' ? [] : (SUBJECT_GENERIC[tone]?.[lv] || []);
      const all = [...mine, ...gen];
      const shown = all.map((x) => x.replace(/\{L\}/g, d.label).replace(/\{subj\}/g, set.subjName));
      let i = shown.indexOf(chooseLeast(shown, seed, d.id + lv));
      for (let k = 0; k < all.length && i >= mine.length && usedGen.has(all[i]); k++) i = (i + 1) % all.length;
      if (i >= mine.length) usedGen.add(all[i]);
      return all[i].replace(/\{L\}/g, d.label);
    };
    const fill = neutral
      ? (x) => x.replace(/^\{S\}[在於]/, '').replace(/\{S\}|\{N\}/g, '')
      : makeSubjectFiller(voice, nm, false);
    const pieces = [];
    const ordered = tone === 'formal' ? dims : [dims[0], ...seededOrder(dims.slice(1), seed, (d) => d.id)];
    ordered.forEach((d) => {
      const lv = stu.r[d.id];
      const raw = pick(d, lv).replace(/\{subj\}/g, set.subjName);
      pieces.push({ kind: d.id === 'att' ? 'pos' : (lv === 1 ? 'growth' : 'link'), raw });
    });
    if (note) pieces.splice(Math.min(2, pieces.length), 0, { kind: 'pos', raw: note });
    if (tone === 'formal' || chance(seed, 'sclose', 70)) pieces.push({ kind: 'close', raw: close });

    pieces.forEach((p) => { p.text = fill(p.raw); });
    if (!neutral && voice === 'you') pieces[0].text = nm + '，' + pieces[0].text;
    return trimToLimit(pieces, Number(sj.limit) || 0).map((p) => p.text).join('');
  }

  function sjRegen(stu, set, force, optimize = force, avoid) {
    if (stu.edited && !force) return;
    stu.text = makeUnique(stu, set.students, (s) => sjGenerate(s, set), optimize, avoid);
    stu.edited = false;
  }

  function sjRenderSets() {
    const sel = $('sjSet');
    sel.innerHTML = sj.sets.length
      ? sj.sets.map((s) => `<option value="${s.id}">${subjOf(s).icon} ${esc(s.subjName)}｜${esc(s.cls)}（${s.students.length} 人）</option>`).join('')
      : '<option value="">（尚未建立班級）</option>';
    sel.value = sj.cur || '';
    $('sjDel').disabled = !sj.sets.length;
  }

  function sjRenderTable() {
    const set = curSet();
    $('sjEmpty').hidden = !!set || !$('sjNewPanel').hidden;
    $('sjMain').hidden = !set;
    if (!set) return;
    const subj = subjOf(set);
    $('sjSubjIcon').textContent = subj.icon;
    $('sjTitle').textContent = `${set.subjName}｜${set.cls}`;
    const limit = Number(sj.limit) || 0;
    const head = `<thead><tr><th>座號</th><th>姓名</th>${dimsOf(set).map((d) =>
      `<th class="dim ${d.id === 'a' || d.id === 'b' ? 'own' : ''}" data-col="${d.id}" title="點一下整欄切換">${esc(d.label)}<small>整欄切換</small></th>`).join('')}
      <th>補充（選填）</th><th>評語</th><th></th></tr></thead>`;
    const body = set.students.map((s) => `<tr data-id="${s.id}">
      <td>${s.seat ? `<span class="seat">${esc(s.seat)}</span>` : ''}</td>
      <td class="nm"><input value="${esc(s.name)}" data-f="name"></td>
      ${DIM_IDS.map((k) => `<td><button class="lv lv${s.r[k]}" data-dim="${k}">${LEVEL_NAMES[s.r[k]]}</button></td>`).join('')}
      <td class="note"><input value="${esc(s.note)}" data-f="note" placeholder="具體小事，例：朗讀比賽第一名"></td>
      <td class="cmt"><textarea rows="4" data-f="text" placeholder="按「全班產生」或調整星等即自動產生">${esc(s.text)}</textarea>
        <span class="chars ${limit && countChars(s.text) > limit ? 'over' : ''}">${countChars(s.text)}${limit ? ' / ' + limit : ''} 字</span>${sjDupNote(s, set)}</td>
      <td class="act"><button class="ghost sm" data-a="reroll" title="換個說法">🎲</button><button class="ghost sm" data-a="copy" title="複製">📋</button><button class="ghost sm" data-a="del" title="移除">✕</button></td>
    </tr>`).join('');
    $('sjTable').innerHTML = head + '<tbody>' + body + '</tbody>';
    $('sjDone').textContent = set.students.filter((s) => s.text).length;
    $('sjTotal').textContent = set.students.length;
  }

  function sjRender() { sjRenderSets(); sjRenderTable(); }

  function sjDupNote(stu, set) {
    if (!stu.text) return '';
    const d = stuDups(stu, set.students, dupTh());
    return d.length ? `<span class="dupnote" title="${esc(d.map((x) => x.raw).join('\n'))}">⚠ 有 ${d.length} 句全班重複 ${Math.max(...d.map((x) => x.n))} 次，按 🎲 換說法</span>` : '';
  }

  function sjUpdateRow(tr, stu) {
    const ta = tr.querySelector('textarea');
    ta.value = stu.text;
    const lab = tr.querySelector('.chars');
    setCharLabel(lab, stu.text, Number(sj.limit) || 0);
    const set = curSet();
    tr.querySelector('.dupnote')?.remove();
    lab.insertAdjacentHTML('afterend', sjDupNote(stu, set));
    $('sjDone').textContent = set.students.filter((s) => s.text).length;
  }

  // 設定
  // 科任語氣風格選單
  $('sjTone').innerHTML = TONES.map((x) => `<option value="${x.id}">${x.icon} ${x.name}</option>`).join('');
  const sjSyncUI = () => {
    $('sjToneDesc').textContent = (TONES.find((x) => x.id === sj.tone) || TONES[0]).desc;
    $('sjVoice').disabled = sj.nameMode === 'none';
    $('sjVoice').title = sj.nameMode === 'none' ? '選「不用稱呼」時，評語不寫你或孩子，這裡不適用' : '';
  };

  [['sjTone', 'tone'], ['sjVoice', 'voice'], ['sjName', 'nameMode'], ['sjLimit', 'limit']].forEach(([id, key]) => {
    const el = $(id);
    el.value = sj[key];
    el.addEventListener('change', () => {
      sj[key] = el.value;
      const set = curSet();
      if (set) set.students.forEach((s) => { if (s.text && !s.edited) sjRegen(s, set); });
      saveSJ(); sjSyncUI(); sjRenderTable();
    });
  });

  $('sjSet').addEventListener('change', () => { sj.cur = $('sjSet').value; saveSJ(); sjRenderTable(); });

  // 新增班級
  $('sjSubjects').innerHTML = SUBJECTS.map((s) => `<button class="subj" data-s="${s.id}"><span class="ic">${s.icon}</span>${s.name}</button>`).join('');
  $('sjSubjects').addEventListener('click', (e) => {
    const b = e.target.closest('.subj'); if (!b) return;
    pickedSubj = b.dataset.s;
    const subj = SUBJECTS.find((s) => s.id === pickedSubj);
    document.querySelectorAll('.subj').forEach((x) => x.classList.toggle('on', x === b));
    $('sjCustomWrap').hidden = !(subj.custom || subj.nameable);
    $('sjCustomLabel').textContent = subj.custom ? '科目名稱（必填）' : `名稱（選填，空白就用「${subj.name}」）`;
    $('sjCustom').placeholder = subj.namePh || '';
    $('sjDimPreview').innerHTML = `${subj.icon} <b>${subj.name}</b> 的評量面向：學習態度、課堂參與、<b>${subj.dims[0].label}</b>、<b>${subj.dims[1].label}</b>`;
  });
  $('sjNewBtn').addEventListener('click', () => {
    $('sjNewPanel').hidden = false; $('sjEmpty').hidden = true;
    // 預設沿用目前班級的科目，方便同科多班
    const set = curSet();
    if (set) document.querySelector(`.subj[data-s="${set.subjId}"]`)?.click();
    $('sjClassName').focus();
  });
  $('sjCancel').addEventListener('click', () => { $('sjNewPanel').hidden = true; sjRenderTable(); });
  $('sjCreate').addEventListener('click', () => {
    if (!pickedSubj) { toast('請先選擇科目'); return; }
    const subj = SUBJECTS.find((s) => s.id === pickedSubj);
    const typed = $('sjCustom').value.trim();
    const subjName = subj.custom ? typed : (subj.nameable && typed) || subj.name;
    if (!subjName) { toast('請填寫科目名稱'); return; }
    const cls = $('sjClassName').value.trim();
    if (!cls) { toast('請填寫班級名稱'); return; }
    const rows = parseNames($('sjNames').value);
    const set = {
      id: uid(), subjId: subj.id, subjName, cls,
      students: rows.map((r) => ({ id: uid(), seat: r.seat, name: r.name, r: newRatings(), note: '', text: '', seed: newSeed(), edited: false })),
    };
    sj.sets.push(set); sj.cur = set.id; saveSJ();
    $('sjNewPanel').hidden = true;
    pickedSubj = null;
    document.querySelectorAll('.subj').forEach((x) => x.classList.remove('on'));
    $('sjCustomWrap').hidden = true;
    $('sjDimPreview').textContent = '👆 先點選一個科目，這裡會顯示該科的評量面向。';
    $('sjClassName').value = ''; $('sjNames').value = ''; $('sjCustom').value = '';
    sjRender();
    toast(`已建立 ${subjName}｜${cls}${rows.length ? `，共 ${rows.length} 位` : ''}`);
  });
  $('sjDel').addEventListener('click', () => {
    const set = curSet(); if (!set) return;
    if (!confirm(`確定刪除「${set.subjName}｜${set.cls}」與其所有評語嗎？`)) return;
    sj.sets = sj.sets.filter((s) => s !== set);
    sj.cur = sj.sets[0]?.id || null; saveSJ(); sjRender();
  });

  // 表格互動
  $('sjTable').addEventListener('click', (e) => {
    const set = curSet(); if (!set) return;
    const th = e.target.closest('th[data-col]');
    if (th) {
      const k = th.dataset.col;
      // 整欄：依第一位的等級往下一級循環，全欄一致
      const first = set.students[0]?.r[k] ?? 2;
      const next = first === 2 ? 3 : first === 3 ? 1 : 2;
      set.students.forEach((s) => { s.r[k] = next; if (s.text) sjRegen(s, set); });
      saveSJ(); sjRenderTable();
      toast(`「${th.firstChild.textContent}」整欄設為「${LEVEL_NAMES[next]}」`);
      return;
    }
    const tr = e.target.closest('tr[data-id]'); if (!tr) return;
    const stu = set.students.find((s) => s.id === tr.dataset.id); if (!stu) return;
    const lvBtn = e.target.closest('[data-dim]');
    if (lvBtn) {
      const k = lvBtn.dataset.dim;
      stu.r[k] = stu.r[k] === 2 ? 3 : stu.r[k] === 3 ? 1 : 2;
      lvBtn.className = 'lv lv' + stu.r[k];
      lvBtn.textContent = LEVEL_NAMES[stu.r[k]];
      if (stu.edited) toast('這位的評語手動改過，按 🎲 才會重新產生');
      else { sjRegen(stu, set); sjUpdateRow(tr, stu); }
      saveSJ();
      return;
    }
    const act = e.target.closest('[data-a]')?.dataset.a;
    if (act === 'reroll') { const before = stu.text; stu.seed = newSeed(); sjRegen(stu, set, true, true, before); saveSJ(); sjRenderTable(); }
    if (act === 'copy') copyText(stu.text);
    if (act === 'del' && confirm(`要移除「${stu.name}」嗎？`)) {
      set.students = set.students.filter((s) => s !== stu); saveSJ(); sjRender();
    }
  });

  $('sjTable').addEventListener('input', (e) => {
    const set = curSet(); if (!set) return;
    const tr = e.target.closest('tr[data-id]'); if (!tr) return;
    const stu = set.students.find((s) => s.id === tr.dataset.id); if (!stu) return;
    const f = e.target.dataset.f;
    if (f === 'text') {
      stu.text = e.target.value; stu.edited = true;
      setCharLabel(tr.querySelector('.chars'), stu.text, Number(sj.limit) || 0);
    } else if (f === 'name' || f === 'note') {
      stu[f] = e.target.value;
      if (stu.text && !stu.edited) { sjRegen(stu, set); sjUpdateRow(tr, stu); }
    }
    saveSJ();
  });

  $('sjAddStu').addEventListener('click', () => {
    const set = curSet(); if (!set) return;
    const name = prompt('學生姓名（可加座號，例如「12 王小明」；一次多位可用逗號分隔）');
    if (!name) return;
    parseNames(name.replace(/[,，、]/g, '\n')).forEach((r) => set.students.push({ id: uid(), seat: r.seat, name: r.name, r: newRatings(), note: '', text: '', seed: newSeed(), edited: false }));
    saveSJ(); sjRender();
  });
  $('sjGenAll').addEventListener('click', () => {
    const set = curSet(); if (!set) return;
    const edited = set.students.filter((s) => s.edited).length;
    set.students.forEach((s) => sjRegen(s, set, false, true));
    saveSJ(); sjRenderTable();
    toast(edited ? `已產生，${edited} 位手動修改過的保留原文` : '全班評語產生完成 ✨');
  });
  $('sjDup').addEventListener('click', () => {
    const set = curSet(); if (!set) return;
    if (!set.students.some((s) => s.text)) { toast('還沒有產生任何評語'); return; }
    openDupModal(`${set.subjName}｜${set.cls} 重複句檢查`, () => set.students, (s) => `${s.seat ? s.seat + ' ' : ''}${s.name}`,
      (s) => sjRegen(s, set, false, true), () => { saveSJ(); sjRenderTable(); });
  });
  $('sjCopyAll').addEventListener('click', () => {
    const set = curSet(); if (!set) return;
    copyText(set.students.filter((s) => s.text).map((s) => `${s.seat}\t${s.name}\t${s.text}`).join('\n'));
  });
  $('sjExport').addEventListener('click', () => {
    const set = curSet(); if (!set) return;
    const labels = dimsOf(set).map((d) => d.label);
    downloadCSV(`${set.subjName}評語_${set.cls}.csv`, [['科目', '班級', '座號', '姓名', ...labels, '補充', '評語', '字數'],
      ...set.students.map((s) => [set.subjName, set.cls, s.seat, s.name, ...DIM_IDS.map((k) => LEVEL_NAMES[s.r[k]]), s.note, s.text, countChars(s.text)])]);
  });

  /* ================= 總覽視窗 ================= */
  function openModal(title, html) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = html;
    $('modal').hidden = false;
  }
  $('modalClose').addEventListener('click', () => { $('modal').hidden = true; });
  $('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') $('modal').hidden = true; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('modal').hidden = true; });

  /* ================= 隱私提醒・清除所有資料 ================= */
  const NOTICE_KEY = 'ch_notice_collapsed';
  const setNotice = (collapsed) => {
    $('notice').classList.toggle('collapsed', collapsed);
    $('noticeToggle').textContent = collapsed ? '展開提醒' : '收合提醒';
  };
  setNotice(localStorage.getItem(NOTICE_KEY) === '1');
  $('noticeToggle').addEventListener('click', () => {
    const c = !$('notice').classList.contains('collapsed');
    localStorage.setItem(NOTICE_KEY, c ? '1' : '0');
    setNotice(c);
  });

  $('clearAll').addEventListener('click', () => {
    const nStu = hr.students.length;
    const nSet = sj.sets.length;
    const nSjStu = sj.sets.reduce((a, s) => a + s.students.length, 0);
    if (!nStu && !nSet) { toast('這台電腦上目前沒有任何資料'); return; }
    const msg = '確定要清除這台電腦上「評語小助手」的所有資料嗎？\n\n'
      + `・導師專區：${nStu} 位學生的名單與評語\n`
      + `・科任專區：${nSet} 個班級、共 ${nSjStu} 位學生\n\n`
      + '清除後無法復原。還沒匯出的話，請先按「取消」去匯出 Excel。';
    if (!confirm(msg)) return;
    Object.keys(localStorage).filter((k) => k.startsWith('ch_')).forEach((k) => localStorage.removeItem(k));
    sessionStorage.setItem('ch_cleared', '1');
    location.reload();
  });
  if (sessionStorage.getItem('ch_cleared')) {
    sessionStorage.removeItem('ch_cleared');
    setTimeout(() => toast('已清除這台電腦上的所有資料 🧹'), 300);
  }

  /* ================= 啟動 ================= */
  if (!hr.sel && hr.students.length) hr.sel = hr.students[0].id;
  showToneDesc();
  if (!sj.cur && sj.sets.length) sj.cur = sj.sets[0].id;
  if (!sj.sets.length) { $('sjNewPanel').hidden = false; }
  sjSyncUI();
  hrRender();
  sjRender();
})();
