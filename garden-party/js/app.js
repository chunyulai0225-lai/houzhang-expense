/* =========================================================
   后庄國小 學扶園遊會 — 主程式
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const T = (t) => window.QBANK.renderText(t);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const GT = window.GAMES.TYPES;
  const GAME_KEYS = Object.keys(GT);
  const GACHA_COST = 5;

  /* ---------- 版面縮放：16:9 舞台 ---------- */
  function fit() {
    const vw = document.documentElement.clientWidth || window.innerWidth, vh = document.documentElement.clientHeight || window.innerHeight;
    const w = Math.min(vw, (vh * 16) / 9), hgt = (w * 9) / 16;
    const f = $('#frame');
    f.style.width = w + 'px'; f.style.height = hgt + 'px';
    f.style.left = (vw - w) / 2 + 'px'; f.style.top = (vh - hgt) / 2 + 'px';
    document.documentElement.style.setProperty('--u', w / 100 + 'px');
  }
  window.addEventListener('resize', fit);
  fit();

  /* ---------- 資料儲存 ---------- */
  const KEY = 'houzhuang-fair-v1';
  const defaults = () => ({
    current: '訪客',
    players: {},
    settings: { sfx: true, bgm: true, zhuyin: false, rest: true, timer: 0, count: 10, pkTime: 180 },
    custom: [],
    board: {},
    lastSetup: null,
  });
  let DB;
  try { DB = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { DB = defaults(); }
  DB.settings = Object.assign(defaults().settings, DB.settings);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { toast('儲存空間不足，請匯出後清理紀錄'); } };
  function P(name = DB.current) {
    if (!DB.players[name]) DB.players[name] = { coins: 0, dolls: {}, sessions: [], wrong: {}, unitStat: {}, totalCorrect: 0 };
    return DB.players[name];
  }
  window.SND.S.sfx = DB.settings.sfx;
  window.SND.S.bgm = DB.settings.bgm;

  /* ---------- 題庫 ---------- */
  function bank() {
    const custom = (DB.custom || []).map((q, i) => ({ ...q, id: q.id || `C-${String(i + 1).padStart(3, '0')}`, subj: q.subj || '自訂', custom: true }));
    return window.QBANK.all.concat(custom);
  }
  const byId = (id) => bank().find((q) => q.id === id);

  /* ---------- 小工具 ---------- */
  function toast(msg, ms = 2200) {
    const t = $('#toast'); t.innerHTML = msg; t.classList.add('show');
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), ms);
  }
  function show(id) {
    $$('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    if (id === 'home') renderHome();
    if (id === 'gacha') renderGacha();
    if (id === 'collection') renderCollection();
    if (id === 'records') renderRecords();
    if (id === 'board') renderBoard();
  }
  function modal(html, cls = '') {
    const m = $('#modal'), c = $('#modalCard');
    c.className = 'modal-card ' + cls;
    c.innerHTML = html;
    m.hidden = false;
    return c;
  }
  function closeModal() { $('#modal').hidden = true; }
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' && !$('#modalCard').classList.contains('sticky')) closeModal(); });
  function zoom(svg) {
    $('#zoomInner').innerHTML = svg;
    $('#zoom').hidden = false;
  }
  $('#zoom').onclick = () => ($('#zoom').hidden = true);
  function download(name, text, type = 'text/csv;charset=utf-8') {
    const blob = new Blob([type.includes('csv') ? '﻿' + text : text], { type });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const csvCell = (v) => `"${String(v ?? '').replace(/\[f:([^/\]]+)\/([^\]]+)\]/g, '$1/$2').replace(/"/g, '""')}"`;
  const plain = (t) => String(t ?? '').replace(/\[f:([^/\]]+)\/([^\]]+)\]/g, '$1/$2');
  const fmtDate = (t) => { const d = new Date(t); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

  /* ---------- 注音 ---------- */
  function applyZhuyin(el, q) {
    if (!DB.settings.zhuyin || !q || !(q.grade <= 3)) return;
    const targets = el.matches && el.matches('.feedback') ? [el] : $$('.qtext, .opt-label', el);
    window.ZHUYIN.apply ? Promise.all(targets.map((t) => window.ZHUYIN.apply(t))).catch(() => toast('注音需要網路連線才能載入')) : null;
  }

  /* =========================================================
     首頁
     ========================================================= */
  function buildHomeDecor() {
    // 白雲
    $$('.stars').forEach((st) => {
      let s = '';
      for (let i = 0; i < 9; i++) s += `<i style="left:${(i * 11.5 + Math.random() * 6) % 100}%;top:${4 + Math.random() * 36}%;animation-delay:${-Math.random() * 60}s;--s:${0.6 + Math.random() * 0.8}"></i>`;
      st.innerHTML = s;
    });
    // 藍花楹（紫）與臘腸樹（黃）花瓣飄落
    $$('.petals').forEach((pt) => {
      let s = '';
      for (let i = 0; i < 30; i++) s += `<i class="${i % 3 === 2 ? 'gold' : 'purple'}" style="left:${Math.random() * 100}%;animation-duration:${9 + Math.random() * 9}s;animation-delay:${-Math.random() * 18}s;--sw:${(Math.random() * 8 - 4).toFixed(1)}"></i>`;
      pt.innerHTML = s;
    });
    // 三角彩旗串
    $$('.lantern-line').forEach((ln) => {
      const cols = ['#e53935', '#ffca28', '#1e88e5', '#43a047', '#ec407a'];
      let s = '<svg class="string" viewBox="0 0 1000 60" preserveAspectRatio="none"><path d="M0 8 Q250 60 500 18 T1000 10" stroke="#3e2723" stroke-width="3" fill="none"/></svg>';
      for (let i = 0; i < 11; i++) s += `<div class="lan" style="left:${4 + i * 9.2}%;top:${[3.6, 5, 5.4, 4.6, 3.2, 2.6, 2.4, 2.4, 2.2, 1.8, 1.5][i]}%;animation-delay:${-i * 0.4}s">${window.ART.lantern(cols[i % 5])}</div>`;
      ln.innerHTML = s;
    });
    // 立體街景各層
    const H = window.ART.home;
    $('.hs-far').innerHTML = H.far; $('.hs-school').innerHTML = H.school; $('.hs-lights').innerHTML = H.lights();
    $('.hs-street').innerHTML = H.street; $('.hs-leaves').innerHTML = H.leaves;
    $('.lantern-hang').innerHTML = window.ART.balloonHang();
    // 招牌燈泡、彩色標題
    $('.bulbs').innerHTML = Array.from({ length: 30 }, (_, i) => `<i style="animation-delay:${(i % 2) * 0.5}s"></i>`).join('');
    const tc = ['#e53935', '#f4511e', '#0aa37f', '#1e88e5', '#8e24aa', '#fb8c00', '#ec407a'];
    $('#titleMain').innerHTML = [...$('#titleMain').textContent].map((ch, i) => `<span style="--tc:${tc[i % tc.length]};--i:${i}">${ch}</span>`).join('');
    // 六個遊戲攤位
    const BOOTH = { mole: ['#e53935', '🔨', '敲出正確答案'], ring: ['#00897b', '⭕', '套中正確瓶子'], hoop: ['#ef6c00', '🏀', '投進答案籃框'], balloon: ['#8e24aa', '🎯', '射破答案氣球'], fish: ['#0288d1', '🐟', '撈起答案小魚'], claw: ['#d81b60', '🧸', '夾起答案娃娃'] };
    // 攤位小圖的漸層 id 加上字尾，避免和遊戲畫面裡同名的漸層打架（首頁隱藏時，同名漸層會失效）
    const uniq = (html) => html.replace(/id="([^"]+)"/g, 'id="$1-hb"').replace(/url\(#([^)]+)\)/g, 'url(#$1-hb)');
    $('#gameTiles').innerHTML = uniq(window.ART.defs3d + GAME_KEYS.map((k) => {
      const [c, ico, tag] = BOOTH[k];
      return `<button class="booth" data-game="${k}" style="--bc:${c}"><div class="bo-awning"></div><div class="bo-name"><i>${ico}</i>${GT[k].short}</div>
        <div class="bo-art">${window.ART.booth[k]()}</div><div class="bo-tag">${tag}</div><div class="bo-play">▶ 立即遊玩</div></button>`;
    }).join(''));
    $$('#gameTiles .booth').forEach((b) => (b.onclick = () => { window.SND.unlock(); window.SND.play('click'); openSetup({ game: b.dataset.game }); }));
    $('#gachaMachine').innerHTML = window.ART.gacha;
    // 視差：滑鼠移動時，遠景動得少、近景動得多
    const home = $('#home');
    let raf = 0, tx = 0, ty = 0;
    home.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = home.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; home.style.setProperty('--mx', tx.toFixed(3)); home.style.setProperty('--my', ty.toFixed(3)); });
    });
    home.addEventListener('pointerleave', () => { home.style.setProperty('--mx', 0); home.style.setProperty('--my', 0); });
  }
  function renderHome() {
    const p = P();
    $('#playerName').textContent = DB.current;
    $('#coinCount').textContent = p.coins;
    $('#bankCount').textContent = `題庫共 ${bank().length} 題・數學 3～6 年級＋英語`;
    $('#colMini').textContent = `${Object.keys(p.dolls).length} / ${window.ART.dolls.length}`;
    const s = $('#btnSound');
    s.querySelector('i').textContent = DB.settings.sfx ? '🔊' : '🔇';
    s.querySelector('span').textContent = `音效：${DB.settings.sfx ? '開' : '關'}`;
    const lp = DB.lastPK;
    $('#pkNameL').textContent = lp ? lp.teams[0] : '后庄藍隊'; $('#pkNameR').textContent = lp ? lp.teams[1] : '后庄紅隊';
    $('#pkScoreL').textContent = lp ? lp.scores[0] : '—'; $('#pkScoreR').textContent = lp ? lp.scores[1] : '—';
  }

  /* ---------- 玩家 ---------- */
  function openPlayers() {
    const names = Object.keys(DB.players);
    if (!names.includes(DB.current)) names.unshift(DB.current);
    const c = modal(`<h2>👤 選擇玩家</h2><p class="muted">每位同學的紀錄、扭蛋和錯題本會分開保存在這台電腦。</p>
      <div class="player-list">${names.map((n) => `<button class="player-btn ${n === DB.current ? 'on' : ''}" data-n="${esc(n)}">${esc(n)}<small>🪙${P(n).coins}・🧸${Object.keys(P(n).dolls).length}</small></button>`).join('')}</div>
      <div class="row"><input id="newPlayer" maxlength="12" placeholder="輸入名字或座號，例如 3年2班 08 小明"><button class="btn-primary" id="addPlayer">新增</button></div>
      <div class="row end"><button class="btn-secondary" id="closeP">完成</button></div>`);
    $$('.player-btn', c).forEach((b) => (b.onclick = () => { DB.current = b.dataset.n; save(); renderHome(); closeModal(); toast(`歡迎 ${esc(DB.current)}！`); }));
    $('#addPlayer', c).onclick = () => {
      const n = $('#newPlayer', c).value.trim();
      if (!n) return;
      DB.current = n; P(n); save(); renderHome(); closeModal(); toast(`歡迎 ${esc(n)}！`);
    };
    $('#newPlayer', c).onkeydown = (e) => e.key === 'Enter' && $('#addPlayer', c).click();
    $('#closeP', c).onclick = closeModal;
  }

  /* =========================================================
     選題設定
     ========================================================= */
  function openSetup(init = {}) {
    const last = DB.lastSetup || {};
    const st = {
      mode: init.mode || 'solo',
      game: init.game || last.game || 'random',
      subj: last.subj || '數學',
      grades: last.grades || [3],
      domains: [],
      units: [],
      count: DB.settings.count,
      order: 'random',
      teams: last.teams || ['后庄藍隊', '后庄紅隊'],
      gameR: last.gameR || 'balloon',
      gameL: last.gameL || 'hoop',
      ids: init.ids || null,
    };
    if (init.focus === 'pick') st.mode = 'solo';
    const all = bank();
    const c = modal('', 'setup');
    function pool() {
      if (st.ids) return st.ids.map(byId).filter(Boolean);
      return all.filter((q) => q.subj === st.subj && (st.subj === '自訂' || st.grades.includes(q.grade)) && (!st.domains.length || st.domains.includes(q.domain)) && (!st.units.length || st.units.includes(q.unit)));
    }
    function chips(list, sel, key) {
      return list.map((v) => `<button class="chip ${sel.includes(v) ? 'on' : ''}" data-k="${key}" data-v="${esc(v)}">${esc(v)}</button>`).join('');
    }
    function draw() {
      const subjects = ['數學', '英語'].concat(DB.custom.length ? ['自訂'] : []);
      const base = all.filter((q) => q.subj === st.subj && (st.subj === '自訂' || st.grades.includes(q.grade)));
      const domains = [...new Set(base.map((q) => q.domain))];
      const units = [...new Set(base.filter((q) => !st.domains.length || st.domains.includes(q.domain)).map((q) => q.unit))];
      st.domains = st.domains.filter((d) => domains.includes(d));
      st.units = st.units.filter((u) => units.includes(u));
      const n = pool().length;
      const gameSel = (key, val) => `<div class="game-pick">${['random', ...GAME_KEYS].map((k) => `<button class="gp ${val === k ? 'on' : ''}" data-gk="${key}" data-g="${k}">${k === 'random' ? '<span class="gp-ico">🎲</span>隨機' : `<span class="gp-ico">${window.ART.icon[k]}</span>${GT[k].short}`}</button>`).join('')}</div>`;
      c.innerHTML = `
        <div class="setup-head"><h2>${st.ids ? '📒 錯題重練' : '🔍 選題與遊戲設定'}</h2>
          <div class="seg"><button class="${st.mode === 'solo' ? 'on' : ''}" data-mode="solo">👤 單人練習</button><button class="${st.mode === 'pk' ? 'on' : ''}" data-mode="pk">⚔️ 雙人 PK</button></div></div>
        ${st.ids ? `<p class="muted">共 ${st.ids.length} 題錯題，答對後會從錯題本移除。</p>` : `
        <div class="srow"><label>科目</label><div>${chips(subjects, [st.subj], 'subj')}</div></div>
        ${st.subj !== '自訂' ? `<div class="srow"><label>年級</label><div>${chips(['3', '4', '5', '6'].map((g) => g + ' 年級'), st.grades.map((g) => g + ' 年級'), 'grade')}<span class="hint">可複選</span></div></div>` : ''}
        <div class="srow"><label>領域</label><div>${chips(['全部'], st.domains.length ? [] : ['全部'], 'domAll')}${chips(domains, st.domains, 'dom')}</div></div>
        <div class="srow"><label>單元</label><div class="unit-box">${chips(['全部'], st.units.length ? [] : ['全部'], 'unitAll')}${chips(units, st.units, 'unit')}</div></div>
        <div class="srow"><label>題數</label><div>${chips(['5', '10', '15', '20', '30'], [String(st.count)], 'count')}<span class="hint">${st.order === 'random' ? '隨機出題' : '依題號'}</span>${chips(['隨機', '依題號'], [st.order === 'random' ? '隨機' : '依題號'], 'order')}</div></div>`}
        ${st.mode === 'solo' ? `<div class="srow"><label>遊戲</label>${gameSel('game', st.game)}</div>`
          : `<div class="srow"><label><img class="team-ava" src="assets/boy.png">左隊</label><div><input class="team-in" data-t="0" value="${esc(st.teams[0])}" maxlength="8">${gameSel('gameL', st.gameL)}</div></div>
             <div class="srow"><label><img class="team-ava" src="assets/girl.png">右隊</label><div><input class="team-in" data-t="1" value="${esc(st.teams[1])}" maxlength="8">${gameSel('gameR', st.gameR)}</div></div>
             <p class="hint">PK：兩隊題目相同、各自作答互不干擾。左隊可用鍵盤 1 2 3 4、右隊 7 8 9 0，或直接點觸控螢幕。限時 ${Math.round(DB.settings.pkTime / 60)} 分鐘。</p>`}
        <div class="setup-foot"><span class="pool-n">符合條件：<b>${n}</b> 題</span>
          <button class="btn-secondary" id="previewQ" ${n ? '' : 'disabled'}>👀 預覽題目</button>
          <button class="btn-secondary" id="cancelSetup">取消</button>
          <button class="btn-primary big" id="goSetup" ${n ? '' : 'disabled'}>開始 ▶</button></div>`;
      $$('[data-mode]', c).forEach((b) => (b.onclick = () => { st.mode = b.dataset.mode; draw(); }));
      $$('.chip', c).forEach((b) => (b.onclick = () => {
        const k = b.dataset.k, v = b.dataset.v;
        if (k === 'subj') { st.subj = v; st.domains = []; st.units = []; }
        if (k === 'grade') { const g = +v[0]; st.grades = st.grades.includes(g) ? st.grades.filter((x) => x !== g) : [...st.grades, g].sort(); if (!st.grades.length) st.grades = [g]; }
        if (k === 'domAll') { st.domains = []; st.units = []; }
        if (k === 'dom') { st.domains = st.domains.includes(v) ? st.domains.filter((x) => x !== v) : [...st.domains, v]; st.units = []; }
        if (k === 'unitAll') st.units = [];
        if (k === 'unit') st.units = st.units.includes(v) ? st.units.filter((x) => x !== v) : [...st.units, v];
        if (k === 'count') { st.count = +v; DB.settings.count = st.count; }
        if (k === 'order') st.order = v === '隨機' ? 'random' : 'seq';
        window.SND.play('click');
        draw();
      }));
      $$('.gp', c).forEach((b) => (b.onclick = () => { st[b.dataset.gk] = b.dataset.g; window.SND.play('click'); draw(); }));
      $$('.team-in', c).forEach((inp) => (inp.oninput = () => (st.teams[+inp.dataset.t] = inp.value || (inp.dataset.t === '0' ? '后庄藍隊' : '后庄紅隊'))));
      $('#cancelSetup', c).onclick = closeModal;
      $('#previewQ', c).onclick = () => previewList(pool());
      $('#goSetup', c).onclick = () => {
        let qs = pool().slice();
        if (st.order === 'random' || st.ids) qs.sort(() => Math.random() - 0.5);
        qs = qs.slice(0, st.ids ? Math.min(qs.length, 30) : st.count);
        DB.lastSetup = { game: st.game, subj: st.subj, grades: st.grades, teams: st.teams, gameL: st.gameL, gameR: st.gameR };
        save(); closeModal();
        const pickG = (g) => (g === 'random' ? GAME_KEYS[Math.floor(Math.random() * GAME_KEYS.length)] : g);
        if (st.mode === 'solo') startSolo(pickG(st.game), qs, { retry: !!st.ids, label: st.ids ? '錯題重練' : `${st.subj}${st.subj !== '自訂' ? ' ' + st.grades.join('、') + '年級' : ''}` });
        else startPK(pickG(st.gameL), pickG(st.gameR), qs, st.teams);
      };
    }
    draw();
  }
  function previewList(qs) {
    const c = modal(`<h2>👀 題目預覽（${qs.length} 題）</h2><div class="preview-list">${qs.slice(0, 300).map((q) => `<div class="pv"><span class="pv-id">${q.id}</span><span class="pv-tag">${esc(q.unit)}</span><div class="pv-q">${T(q.q)}${q.fig ? `<div class="pv-fig">${q.fig}</div>` : ''}</div><div class="pv-o">${q.opts.map((o, i) => `<span class="${i === q.ans ? 'ans' : ''}">${'ABCD'[i]}. ${T(o)}</span>`).join('')}</div></div>`).join('')}</div><div class="row end"><button class="btn-primary" id="pvBack">返回設定</button></div>`, 'wide');
    $('#pvBack', c).onclick = () => { closeModal(); openSetup(); };
  }

  /* =========================================================
     單人遊戲
     ========================================================= */
  let rounds = [], pkTimer = null, playStart = 0;
  function clearRounds() { rounds.forEach((r) => r.destroy()); rounds = []; clearInterval(pkTimer); $('#pkCenter').hidden = true; $('#playHost').className = 'play-host'; }

  function recordAnswer(q, ok, chosen) {
    const p = P();
    const us = (p.unitStat[`${q.subj}|${q.grade}|${q.unit}`] ||= { subj: q.subj, grade: q.grade, unit: q.unit, domain: q.domain, n: 0, ok: 0 });
    us.n++; if (ok) us.ok++;
    if (ok) {
      p.coins++; p.totalCorrect++;
      if (p.wrong[q.id]) { p.wrong[q.id].fixed = (p.wrong[q.id].fixed || 0) + 1; if (p.wrong[q.id].fixed >= 1) delete p.wrong[q.id]; }
    } else {
      const w = (p.wrong[q.id] ||= { id: q.id, times: 0, first: Date.now() });
      w.times++; w.last = Date.now(); w.chosen = chosen; w.fixed = 0;
      if (q.custom) w.snap = q;
    }
  }
  function startSolo(game, qs, meta = {}) {
    clearRounds();
    show('play');
    playStart = Date.now();
    window.SND.startBgm();
    const r = new window.GAMES.Round({
      host: $('#playHost'), typeKey: game, questions: qs, side: 'solo',
      keys: ['1', '2', '3', '4'],
      perQuestionTime: DB.settings.timer,
      onAnswer: (q, ok, chosen) => { recordAnswer(q, ok, chosen); save(); },
      onDone: (rd) => soloResult(rd, game, meta),
      onQuit: () => confirmQuit(),
      onSettingsChange: () => { DB.settings.bgm = window.SND.S.bgm; save(); },
    });
    rounds = [r];
    r.start();
  }
  function confirmQuit() {
    const c = modal(`<h2>要離開這一局嗎？</h2><p>已作答的題目會保留紀錄。</p><div class="row end"><button class="btn-secondary" id="qNo">繼續玩</button><button class="btn-primary" id="qYes">回首頁</button></div>`);
    $('#qNo', c).onclick = closeModal;
    $('#qYes', c).onclick = () => {
      closeModal();
      const r = rounds[0];
      if (r && r.log.length && rounds.length === 1) saveSession(r, r.typeKey, { label: '中途離開' });
      clearRounds(); window.SND.stopBgm(); show('home');
    };
  }
  function saveSession(r, game, meta) {
    const p = P();
    const s = { t: Date.now(), game, mode: 'solo', label: meta.label || '', total: r.log.length, correct: r.correct, score: r.score, combo: r.maxCombo, secs: Math.round((Date.now() - playStart) / 1000), items: r.log.map((l) => ({ id: l.q.id, ok: l.ok, c: plain(l.chosen), s: l.secs })) };
    p.sessions.unshift(s);
    if (p.sessions.length > 300) p.sessions.length = 300;
    save();
    return s;
  }
  function soloResult(r, game, meta) {
    window.SND.stopBgm();
    const s = saveSession(r, game, meta);
    const rate = r.log.length ? Math.round((r.correct / r.log.length) * 100) : 0;
    const stars = rate >= 90 ? 3 : rate >= 70 ? 2 : rate >= 40 ? 1 : 0;
    // 排行榜
    const b = (DB.board[game] ||= []);
    b.push({ name: DB.current, score: r.score, correct: r.correct, total: r.log.length, t: Date.now() });
    b.sort((a, c) => c.score - a.score); b.length = Math.min(b.length, 20);
    const rank = b.findIndex((x) => x.t === s.t && x.name === DB.current) + 1;
    save();
    window.SND.play(stars >= 2 ? 'fanfare' : 'correct');
    const wrongs = r.log.filter((l) => !l.ok);
    const p = P();
    const c = modal(`
      <div class="result">
        <img class="res-kid" src="assets/${stars >= 2 ? 'boy' : 'girl'}.png" alt="">
        <h2>${stars === 3 ? '太厲害了！' : stars === 2 ? '表現很棒！' : stars === 1 ? '繼續加油！' : '再練習一次吧！'}</h2>
        <div class="res-stars">${[1, 2, 3].map((i) => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
        <div class="res-grid">
          <div><small>得分</small><b>${r.score}</b></div>
          <div><small>答對</small><b>${r.correct} / ${r.log.length}</b></div>
          <div><small>正確率</small><b>${rate}%</b></div>
          <div><small>最高連擊</small><b>${r.maxCombo}</b></div>
          <div><small>獲得扭蛋幣</small><b>🪙 +${r.correct}</b></div>
          <div><small>排行榜</small><b>${rank ? '第 ' + rank + ' 名' : '—'}</b></div>
        </div>
        ${wrongs.length ? `<details class="res-wrong"><summary>📒 這次答錯 ${wrongs.length} 題（已加入錯題本）</summary>${wrongs.map((l) => `<div class="rw"><div>${T(l.q.q)}</div><div>你的答案：<s>${T(l.chosen)}</s>　正確：<b>${T(l.q.opts[l.q.ans])}</b></div></div>`).join('')}</details>` : '<p class="res-perfect">全部答對，沒有錯題！🎉</p>'}
        <div class="row center">
          <button class="btn-secondary" id="rHome">🏠 回首頁</button>
          ${wrongs.length ? '<button class="btn-secondary" id="rRetry">📒 錯題重練</button>' : ''}
          ${p.coins >= GACHA_COST ? `<button class="btn-secondary" id="rGacha">🎰 去扭蛋（🪙${p.coins}）</button>` : ''}
          <button class="btn-primary" id="rAgain">🔁 再玩一次</button>
        </div>
      </div>`, 'sticky');
    $('#rHome', c).onclick = () => { closeModal(); clearRounds(); show('home'); };
    $('#rAgain', c).onclick = () => { closeModal(); openSetup({ game }); };
    if ($('#rRetry', c)) $('#rRetry', c).onclick = () => { closeModal(); clearRounds(); startSolo(game, wrongs.map((l) => l.q), { retry: true, label: '錯題重練' }); };
    if ($('#rGacha', c)) $('#rGacha', c).onclick = () => { closeModal(); clearRounds(); show('gacha'); };
  }

  /* =========================================================
     雙人 PK
     ========================================================= */
  function startPK(gL, gR, qs, teams) {
    clearRounds();
    show('play');
    window.SND.startBgm();
    const host = $('#playHost');
    host.className = 'play-host pk-mode';
    host.innerHTML = '<div class="pk-half" id="pkL"></div><div class="pk-half" id="pkR"></div>';
    let done = 0;
    const finishOne = () => { done++; if (done === 2) pkResult(); };
    const mk = (side, game, hostEl, keys, team) => new window.GAMES.Round({
      host: hostEl, typeKey: game, questions: qs, side, keys, teamName: `<img src="assets/${side === 'L' ? 'boy' : 'girl'}.png" alt="">${esc(team)}`,
      perQuestionTime: DB.settings.timer,
      onAnswer: () => {},
      onDone: finishOne,
    });
    const L = mk('L', gL, $('#pkL'), ['1', '2', '3', '4'], teams[0]);
    const R = mk('R', gR, $('#pkR'), ['7', '8', '9', '0'], teams[1]);
    rounds = [L, R];
    let left = DB.settings.pkTime;
    const clk = $('#pkClock');
    const fmtT = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    clk.textContent = fmtT(left);
    $('#pkCenter').hidden = false;
    let started = false;
    setTimeout(() => {
      started = true;
      pkTimer = setInterval(() => {
        left--;
        clk.textContent = fmtT(Math.max(0, left));
        clk.classList.toggle('low', left <= 20);
        if (left <= 10 && left > 0) window.SND.play('tick');
        if (left <= 0) { clearInterval(pkTimer); rounds.forEach((r) => r.finish()); }
      }, 1000);
    }, 2900);
    $('#pkQuit').onclick = () => {
      const c = modal(`<h2>結束 PK？</h2><div class="row end"><button class="btn-secondary" id="pkNo">繼續</button><button class="btn-primary" id="pkShow">看結果</button><button class="btn-secondary" id="pkHome">回首頁</button></div>`);
      $('#pkNo', c).onclick = closeModal;
      $('#pkShow', c).onclick = () => { closeModal(); clearInterval(pkTimer); rounds.forEach((r) => r.finish()); };
      $('#pkHome', c).onclick = () => { closeModal(); clearRounds(); window.SND.stopBgm(); show('home'); };
    };
    L.start(); R.start();
    function pkResult() {
      clearInterval(pkTimer);
      window.SND.stopBgm();
      window.SND.play('fanfare');
      const [a, b] = rounds;
      const win = a.score === b.score ? (a.correct === b.correct ? -1 : a.correct > b.correct ? 0 : 1) : a.score > b.score ? 0 : 1;
      DB.lastPK = { teams: teams.slice(), scores: [a.score, b.score], at: Date.now() }; save();
      const card = (r, i) => `<div class="pk-res ${win === i ? 'win' : ''}"><img src="assets/${i ? 'girl' : 'boy'}.png" alt="">${win === i ? '<div class="crown">👑</div>' : ''}<h3>${esc(teams[i])}</h3><b class="pk-score">${r.score}</b><span>答對 ${r.correct} / ${r.log.length}・最高連擊 ${r.maxCombo}</span></div>`;
      const c = modal(`<div class="result"><h2>${win < 0 ? '平手！兩隊一樣厲害！' : `🎉 ${esc(teams[win])} 獲勝！`}</h2><div class="pk-res-row">${card(a, 0)}<div class="pk-res-vs">VS</div>${card(b, 1)}</div>
        <div class="row center"><button class="btn-secondary" id="pkrHome">🏠 回首頁</button><button class="btn-primary" id="pkrAgain">🔁 再比一場</button></div></div>`, 'sticky');
      $('#pkrHome', c).onclick = () => { closeModal(); clearRounds(); show('home'); };
      $('#pkrAgain', c).onclick = () => { closeModal(); clearRounds(); openSetup({ mode: 'pk' }); };
    }
  }

  /* ---------- 鍵盤 ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'Escape') { if (!$('#zoom').hidden) $('#zoom').hidden = true; else if (!$('#modal').hidden && !$('#modalCard').classList.contains('sticky')) closeModal(); return; }
    if (!$('#play').classList.contains('active') || !$('#modal').hidden) return;
    const k = e.key.toLowerCase();
    rounds.forEach((r) => r.key(k));
  });

  /* =========================================================
     扭蛋機
     ========================================================= */
  function renderGacha() {
    const p = P();
    $$('.coinCount').forEach((e) => (e.textContent = p.coins));
    $('#gachaProgress').textContent = `${esc(DB.current)} 已收集 ${Object.keys(p.dolls).length} / 100 種`;
    $('#btnGacha').disabled = p.coins < GACHA_COST;
    $('#btnGacha').textContent = p.coins < GACHA_COST ? `還差 ${GACHA_COST - p.coins} 枚（🪙${GACHA_COST}）` : `轉一次（🪙${GACHA_COST}）`;
  }
  function drawDoll() {
    const w = { N: 56, R: 28, SR: 12, SSR: 4 };
    const r = Math.random() * 100;
    const rare = r < w.SSR ? 'SSR' : r < w.SSR + w.SR ? 'SR' : r < w.SSR + w.SR + w.R ? 'R' : 'N';
    const pool = window.ART.dolls.filter((d) => d.rare === rare);
    return pool[Math.floor(Math.random() * pool.length)];
  }
  $('#btnGacha').onclick = async () => {
    const p = P();
    if (p.coins < GACHA_COST) return;
    p.coins -= GACHA_COST;
    const d = drawDoll();
    const isNew = !p.dolls[d.id];
    p.dolls[d.id] = (p.dolls[d.id] || 0) + 1;
    save(); renderGacha();
    $('#btnGacha').disabled = true;
    const m = $('#gachaMachine');
    m.classList.add('spin');
    window.SND.play('gacha');
    await new Promise((r) => setTimeout(r, 1300));
    m.classList.remove('spin');
    const capCol = { N: '#4fc3f7', R: '#81c784', SR: '#ba68c8', SSR: '#ffca28' }[d.rare];
    const stg = $('#capsuleStage');
    stg.hidden = false;
    stg.innerHTML = `<div class="capsule" style="--cc:${capCol}"><div class="cap-top"></div><div class="cap-bot"></div></div><p class="cap-tap">點一下打開扭蛋！</p>`;
    stg.onclick = () => {
      if (stg.classList.contains('opened')) { stg.hidden = true; stg.classList.remove('opened'); renderGacha(); return; }
      stg.classList.add('opened');
      window.SND.play(d.rare === 'SSR' || d.rare === 'SR' ? 'fanfare' : 'coin');
      stg.innerHTML = `<div class="reveal rare-${d.rare}"><div class="ray"></div><div class="doll-card big"><span class="rare">${d.rare}</span>${window.ART.doll(d, { uid: 'rv' })}<h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p>${isNew ? '<div class="new-badge">NEW!</div>' : `<div class="dup">已擁有 ×${p.dolls[d.id]}</div>`}</div><p class="cap-tap">點一下繼續</p></div>`;
      const rv = $('.reveal', stg); const rc = rv.getBoundingClientRect(), sc = stg.getBoundingClientRect();
      window.GAMES.burst(stg, rc.left - sc.left + rc.width / 2, rc.top - sc.top + rc.height / 2, 'confetti');
    };
  };

  /* ---------- 圖鑑 ---------- */
  let colFilter = '全部';
  function renderCollection() {
    const p = P(), ds = window.ART.dolls;
    $('#colCount').textContent = `${Object.keys(p.dolls).length} / ${ds.length}`;
    const groups = { 全部: () => true, 美食: (d) => d.id <= 30, 動物: (d) => /黑熊|石虎|藍鵲|帝雉|鮭|鹿|穿山甲|龜|海豚|琵鷺|獼猴|五色鳥|山羌|蝶|蟹|水獺|鱟|蜂虎|戴勝/.test(d.name), 金門: (d) => /金門|莒光|水獺|鱟|蜂虎|戴勝|廣東粥|烈嶼|燒餅|翟山/.test(d.name), '后庄・園遊會': (d) => /后庄|園遊會|學扶|藍花楹|臘腸樹/.test(d.name), SSR: (d) => d.rare === 'SSR' };
    $('#colFilter').innerHTML = Object.keys(groups).map((g) => `<button class="chip ${g === colFilter ? 'on' : ''}" data-g="${g}">${g}</button>`).join('');
    $$('#colFilter .chip').forEach((b) => (b.onclick = () => { colFilter = b.dataset.g; renderCollection(); }));
    $('#colGrid').innerHTML = ds.filter(groups[colFilter]).map((d) => {
      const n = p.dolls[d.id];
      return `<button class="doll-card ${n ? '' : 'locked'} r-${d.rare}" data-id="${d.id}"><span class="no">No.${String(d.id).padStart(3, '0')}</span><span class="rare">${d.rare}</span>${window.ART.doll(d, { uid: 'c' })}<b>${n ? esc(d.name) : '？？？'}</b>${n > 1 ? `<span class="cnt">×${n}</span>` : ''}</button>`;
    }).join('');
    $$('#colGrid .doll-card').forEach((b) => (b.onclick = () => {
      const d = ds[+b.dataset.id - 1];
      if (!p.dolls[d.id]) return toast('還沒抽到喔！答對題目收集扭蛋幣吧 🪙');
      modal(`<div class="doll-detail"><div class="doll-card big r-${d.rare}"><span class="rare">${d.rare}</span>${window.ART.doll(d, { uid: 'dt' })}</div><div><h2>${esc(d.name)}</h2><p>${esc(d.desc)}</p><p class="muted">No.${String(d.id).padStart(3, '0')}・稀有度 ${d.rare}・擁有 ${p.dolls[d.id]} 個</p></div></div>`);
    }));
  }

  /* =========================================================
     紀錄・錯題本・單元分析
     ========================================================= */
  let recTab = 'wrong';
  $$('#records .tab').forEach((t) => (t.onclick = () => { recTab = t.dataset.tab; $$('#records .tab').forEach((x) => x.classList.toggle('active', x === t)); renderRecords(); }));
  function renderRecords() {
    const p = P(), body = $('#recBody');
    if (recTab === 'wrong') {
      const list = Object.values(p.wrong).map((w) => ({ w, q: byId(w.id) || w.snap })).filter((x) => x.q).sort((a, b) => b.w.last - a.w.last);
      body.innerHTML = `<div class="rec-tools"><span>${esc(DB.current)} 的錯題：<b>${list.length}</b> 題</span>
        <button class="btn-primary" id="wrongRetry" ${list.length ? '' : 'disabled'}>🔁 重新挑戰錯題</button>
        <button class="btn-secondary" id="wrongExport" ${list.length ? '' : 'disabled'}>⬇️ 匯出錯題（Excel）</button>
        <button class="btn-secondary" id="wrongPrint" ${list.length ? '' : 'disabled'}>🖨️ 列印</button></div>
        ${list.length ? `<div class="wrong-list">${list.map(({ w, q }) => `<div class="wq"><div class="wq-meta"><span class="pv-id">${q.id}</span><span class="pv-tag">${esc(q.subj)} ${q.grade || ''}年級・${esc(q.unit)}</span><span class="wq-times">錯 ${w.times} 次</span><button class="wq-del" data-id="${q.id}" title="移除">✕</button></div>
          <div class="wq-q">${T(q.q)}${q.fig ? `<div class="pv-fig" data-fig="${q.id}">${q.fig}</div>` : ''}</div>
          <div class="wq-a">上次選：<s>${T(w.chosen)}</s>　正確答案：<b>${T(q.opts[q.ans])}</b></div>${q.exp ? `<div class="wq-exp">💡 ${T(q.exp)}</div>` : ''}</div>`).join('')}</div>`
          : '<div class="empty"><img src="assets/boy.png" alt=""><p>目前沒有錯題，太棒了！<br>去玩遊戲挑戰更多題目吧！</p></div>'}`;
      $('#wrongRetry', body).onclick = () => openSetup({ ids: list.map((x) => x.q.id) });
      $('#wrongExport', body).onclick = () => {
        const rows = [['題號', '科目', '年級', '領域', '單元', '題目', '選項A', '選項B', '選項C', '選項D', '正確答案', '上次選的答案', '答錯次數', '解析']];
        list.forEach(({ w, q }) => rows.push([q.id, q.subj, q.grade, q.domain, q.unit, q.q, ...q.opts, q.opts[q.ans], w.chosen, w.times, q.exp]));
        download(`錯題本_${DB.current}_${new Date().toLocaleDateString('zh-TW').replace(/\//g, '-')}.csv`, rows.map((r) => r.map(csvCell).join(',')).join('\r\n'));
      };
      $('#wrongPrint', body).onclick = () => window.print();
      $$('.wq-del', body).forEach((b) => (b.onclick = () => { delete p.wrong[b.dataset.id]; save(); renderRecords(); }));
      $$('.pv-fig', body).forEach((f) => (f.onclick = () => zoom(f.innerHTML)));
    } else if (recTab === 'hist') {
      const ss = p.sessions;
      body.innerHTML = `<div class="rec-tools"><span>${esc(DB.current)} 共練習 <b>${ss.length}</b> 次，累積答對 <b>${p.totalCorrect}</b> 題</span>
        <button class="btn-secondary" id="histExport" ${ss.length ? '' : 'disabled'}>⬇️ 匯出練習紀錄（Excel）</button>
        <button class="btn-secondary" id="allExport">⬇️ 匯出全班紀錄</button></div>
        ${ss.length ? `<table class="tbl"><thead><tr><th>時間</th><th>遊戲</th><th>範圍</th><th>答對</th><th>正確率</th><th>得分</th><th>最高連擊</th><th>用時</th></tr></thead><tbody>
          ${ss.map((s) => `<tr><td>${fmtDate(s.t)}</td><td>${GT[s.game] ? GT[s.game].name : s.game}</td><td>${esc(s.label)}</td><td>${s.correct}/${s.total}</td><td>${s.total ? Math.round((s.correct / s.total) * 100) : 0}%</td><td>${s.score}</td><td>${s.combo}</td><td>${Math.floor(s.secs / 60)}分${s.secs % 60}秒</td></tr>`).join('')}</tbody></table>`
          : '<div class="empty"><img src="assets/girl.png" alt=""><p>還沒有練習紀錄喔！</p></div>'}`;
      $('#histExport', body).onclick = () => exportSessions([DB.current]);
      $('#allExport', body).onclick = () => exportSessions(Object.keys(DB.players));
    } else {
      const st = Object.values(p.unitStat).sort((a, b) => a.subj.localeCompare(b.subj) || a.grade - b.grade || a.ok / a.n - b.ok / b.n);
      body.innerHTML = `<div class="rec-tools"><span>各單元答對率（紅色表示需要加強）</span></div>
        ${st.length ? `<div class="stat-list">${st.map((u) => { const r = Math.round((u.ok / u.n) * 100); return `<div class="st"><span class="st-name">${esc(u.subj)} ${u.grade || ''}年級・${esc(u.unit)}</span><div class="st-bar"><i style="width:${r}%" class="${r < 60 ? 'bad' : r < 80 ? 'mid' : 'good'}"></i></div><span class="st-n">${r}%（${u.ok}/${u.n}）</span></div>`; }).join('')}</div>`
          : '<div class="empty"><img src="assets/boy.png" alt=""><p>作答後就會出現單元分析。</p></div>'}`;
    }
  }
  function exportSessions(names) {
    const rows = [['玩家', '時間', '遊戲', '範圍', '題數', '答對', '正確率', '得分', '最高連擊', '用時(秒)', '錯題題號']];
    names.forEach((n) => P(n).sessions.forEach((s) => rows.push([n, fmtDate(s.t), GT[s.game] ? GT[s.game].name : s.game, s.label, s.total, s.correct, s.total ? Math.round((s.correct / s.total) * 100) + '%' : '', s.score, s.combo, s.secs, s.items.filter((i) => !i.ok).map((i) => i.id).join(' ')])));
    download(`練習紀錄_${names.length > 1 ? '全部' : names[0]}.csv`, rows.map((r) => r.map(csvCell).join(',')).join('\r\n'));
  }

  /* ---------- 排行榜 ---------- */
  let boardTab = GAME_KEYS[0];
  function renderBoard() {
    $('#boardTabs').innerHTML = GAME_KEYS.map((k) => `<button class="tab ${k === boardTab ? 'active' : ''}" data-k="${k}">${GT[k].short}</button>`).join('');
    $$('#boardTabs .tab').forEach((t) => (t.onclick = () => { boardTab = t.dataset.k; renderBoard(); }));
    const b = DB.board[boardTab] || [];
    $('#boardBody').innerHTML = b.length ? `<div class="podium">${b.slice(0, 3).map((x, i) => `<div class="pod p${i + 1}"><div class="medal">${['🥇', '🥈', '🥉'][i]}</div><b>${esc(x.name)}</b><span>${x.score} 分</span></div>`).join('')}</div>
      <table class="tbl"><thead><tr><th>名次</th><th>玩家</th><th>得分</th><th>答對</th><th>日期</th></tr></thead><tbody>${b.map((x, i) => `<tr class="${x.name === DB.current ? 'me' : ''}"><td>${i + 1}</td><td>${esc(x.name)}</td><td>${x.score}</td><td>${x.correct}/${x.total}</td><td>${fmtDate(x.t)}</td></tr>`).join('')}</tbody></table>
      <div class="row end"><button class="btn-secondary" id="clearBoard">清除此排行榜</button></div>`
      : `<div class="empty"><img src="assets/girl.png" alt=""><p>${GT[boardTab].name}還沒有人上榜，快來挑戰！</p></div>`;
    const cb = $('#clearBoard');
    if (cb) cb.onclick = () => { if (confirm('確定要清除這個遊戲的排行榜嗎？')) { DB.board[boardTab] = []; save(); renderBoard(); } };
  }

  /* =========================================================
     設定
     ========================================================= */
  function openSettings() {
    const s = DB.settings;
    const sw = (k, label, hint = '') => `<label class="sw"><input type="checkbox" data-s="${k}" ${s[k] ? 'checked' : ''}><span class="sw-ui"></span><span>${label}${hint ? `<small>${hint}</small>` : ''}</span></label>`;
    const c = modal(`<h2>⚙️ 設定</h2>
      <div class="set-grid">
        ${sw('sfx', '音效')}
        ${sw('bgm', '背景音樂')}
        ${sw('zhuyin', '注音選項', '1～3 年級題目加注音（需網路）')}
        ${sw('rest', '休息提醒', '玩 15 分鐘提醒休息 5 分鐘')}
        <label class="sel">每題限時<select data-s="timer"><option value="0">不限時（快答有加分）</option><option value="20">20 秒</option><option value="30">30 秒</option><option value="45">45 秒</option><option value="60">60 秒</option></select></label>
        <label class="sel">PK 時間<select data-s="pkTime"><option value="120">2 分鐘</option><option value="180">3 分鐘</option><option value="300">5 分鐘</option><option value="600">10 分鐘</option></select></label>
      </div>
      <h3>📥 自訂題庫（老師專用）</h3>
      <p class="muted">可以把學習扶助篩選測驗的官方題目，從 Excel 複製貼上（含標題列），欄位：<code>年級、科目、領域、單元、題目、選項A、選項B、選項C、選項D、答案(A~D)、解析、圖片網址</code>。目前自訂題：<b>${DB.custom.length}</b> 題。</p>
      <textarea id="importBox" rows="4" placeholder="在這裡貼上 Excel 表格內容或 JSON…"></textarea>
      <div class="row"><button class="btn-primary" id="doImport">匯入題目</button><button class="btn-secondary" id="tplDl">⬇️ 下載範本</button><button class="btn-secondary" id="clrCustom" ${DB.custom.length ? '' : 'disabled'}>清除自訂題</button></div>
      <h3>💾 資料備份</h3>
      <div class="row"><button class="btn-secondary" id="bkOut">⬇️ 匯出全部資料</button><label class="btn-secondary file">⬆️ 匯入備份<input type="file" id="bkIn" accept=".json" hidden></label><button class="btn-danger" id="resetAll">清除全部資料</button></div>
      <p class="muted small">資料只存在這台裝置的瀏覽器中，不會上傳到網路。題庫：數學依學習扶助能力指標與 108 課綱單元自編，答案均經程式驗算；英語為國小常用字詞與句型。</p>
      <div class="row end"><button class="btn-primary" id="setDone">完成</button></div>`, 'wide');
    $$('[data-s]', c).forEach((el) => {
      if (el.tagName === 'SELECT') el.value = String(s[el.dataset.s]);
      el.onchange = () => {
        const k = el.dataset.s;
        s[k] = el.type === 'checkbox' ? el.checked : +el.value;
        window.SND.S.sfx = s.sfx; window.SND.S.bgm = s.bgm;
        if (k === 'zhuyin' && s.zhuyin) window.ZHUYIN.load().then(() => toast('注音已開啟（1～3 年級題目）')).catch(() => toast('注音字典載入失敗，請確認網路'));
        save();
      };
    });
    $('#setDone', c).onclick = closeModal;
    $('#doImport', c).onclick = () => {
      const res = parseImport($('#importBox', c).value);
      if (!res.ok.length) return toast(res.err || '沒有讀到題目，請確認格式', 3500);
      DB.custom = DB.custom.concat(res.ok); save(); renderHome();
      toast(`成功匯入 ${res.ok.length} 題${res.bad ? `，${res.bad} 列格式有誤已略過` : ''}`, 3500);
      closeModal();
    };
    $('#tplDl', c).onclick = () => download('自訂題庫範本.csv', ['年級,科目,領域,單元,題目,選項A,選項B,選項C,選項D,答案,解析,圖片網址', '3,數學,數與量,分數,"把一個披薩平分成 8 片，吃掉 3 片，吃掉全部的幾分之幾？",3/8,5/8,3/5,1/8,A,"平分成 8 份，吃了 3 份是 3/8",'].join('\r\n'));
    $('#clrCustom', c).onclick = () => { if (confirm(`確定清除 ${DB.custom.length} 題自訂題？`)) { DB.custom = []; save(); renderHome(); closeModal(); } };
    $('#bkOut', c).onclick = () => download(`后庄園遊會備份_${new Date().toLocaleDateString('zh-TW').replace(/\//g, '-')}.json`, JSON.stringify(DB), 'application/json');
    $('#bkIn', c).onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => { try { const d = JSON.parse(t); if (!d.players) throw 0; DB = Object.assign(defaults(), d); save(); renderHome(); closeModal(); toast('備份已匯入'); } catch (er) { toast('檔案格式不正確'); } });
    };
    $('#resetAll', c).onclick = () => { if (confirm('確定要清除所有玩家紀錄、扭蛋、錯題和排行榜嗎？此動作無法復原。')) { localStorage.removeItem(KEY); DB = defaults(); save(); renderHome(); closeModal(); toast('已清除'); } };
  }
  function parseImport(text) {
    text = text.trim();
    if (!text) return { ok: [] };
    const out = []; let bad = 0;
    const norm = (o) => {
      const opts = (o.opts || [o.A, o.B, o.C, o.D]).map((x) => String(x ?? '').trim());
      let ans = o.ans;
      if (typeof ans === 'string') ans = /^[A-Da-d]$/.test(ans.trim()) ? 'ABCD'.indexOf(ans.trim().toUpperCase()) : /^[1-4]$/.test(ans.trim()) ? +ans - 1 : opts.indexOf(ans.trim());
      if (!o.q || opts.some((x) => !x) || !(ans >= 0 && ans < 4)) { bad++; return; }
      const fracFix = (s) => s.replace(/(^|[^\d/])(\d+)\/(\d+)(?![\d/])/g, '$1[f:$2/$3]');
      out.push({ grade: +o.grade || 0, subj: o.subj || '自訂', domain: o.domain || '自訂', unit: o.unit || '自訂題目', q: fracFix(String(o.q)), opts: opts.map(fracFix), ans, exp: fracFix(o.exp || ''), fig: o.img ? `<img src="${esc(o.img)}" alt="題目圖片">` : o.fig || '' });
    };
    if (text[0] === '[' || text[0] === '{') {
      try { const j = JSON.parse(text); (Array.isArray(j) ? j : [j]).forEach(norm); } catch (e) { return { ok: [], err: 'JSON 格式錯誤' }; }
    } else {
      const sep = text.includes('\t') ? '\t' : ',';
      const rows = parseDelim(text, sep);
      const head = rows[0].join('');
      const start = /題目|年級/.test(head) ? 1 : 0;
      rows.slice(start).forEach((r) => { if (r.length < 10) { if (r.join('').trim()) bad++; return; } norm({ grade: r[0], subj: r[1], domain: r[2], unit: r[3], q: r[4], A: r[5], B: r[6], C: r[7], D: r[8], ans: r[9], exp: r[10], img: r[11] }); });
    }
    return { ok: out, bad };
  }
  function parseDelim(text, sep) {
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === sep) { row.push(cur); cur = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; }
      else cur += ch;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }

  /* ---------- 說明 ---------- */
  function openHelp() {
    modal(`<h2>📖 遊戲說明</h2>
      <div class="help">
        <div class="help-games">${GAME_KEYS.map((k) => `<div class="hg"><div class="tile-icon">${window.ART.icon[k]}</div><b>${GT[k].name}</b><span>${{ mole: '敲出舉著正確答案的地鼠', ring: '把圈圈套在正確答案的瓶子上', hoop: '把球投進正確答案的籃框', balloon: '射破寫著正確答案的氣球', fish: '撈起背著正確答案的小魚', claw: '夾起拿著正確答案的娃娃' }[k]}</span></div>`).join('')}</div>
        <ul>
          <li>🎯 <b>答對才能得分</b>：答得越快、連擊越多，分數越高。</li>
          <li>📒 <b>錯題本</b>：答錯的題目會自動收進錯題本，看完解析後可以重新挑戰。</li>
          <li>🪙 <b>扭蛋</b>：每答對 1 題得 1 枚扭蛋幣，5 枚可以轉扭蛋，收集 100 種台灣、金門與園遊會特色娃娃！</li>
          <li>⚔️ <b>雙人 PK</b>：大螢幕左右對戰，兩隊題目相同、各自作答。鍵盤：左隊 1～4、右隊 7～0。</li>
          <li>🔍 <b>自由選題</b>：老師可依科目、年級、領域、單元挑題，配合教學進度。</li>
          <li>🔎 <b>圖片放大</b>：有圖的題目，點一下圖就能放大。</li>
          <li>🔤 <b>注音</b>：在設定中開啟，1～3 年級題目會加上注音。</li>
          <li>⏰ <b>休息提醒</b>：玩 15 分鐘會提醒休息 5 分鐘，保護眼睛。</li>
        </ul>
        <div class="vision-box"><img src="assets/mascot.svg" alt=""><div><b>園遊會精神</b><span class="v v1">快樂學習</span><span class="v v2">動手體驗</span><span class="v v3">分享合作</span><span class="v v4">歡喜同樂</span></div></div>
      </div>
      <div class="row end"><button class="btn-primary" id="helpOk">知道了！</button></div>`, 'wide');
    $('#helpOk').onclick = closeModal;
  }

  /* =========================================================
     休息提醒（15 分鐘遊玩 → 休息 5 分鐘）
     ========================================================= */
  const PLAY_LIMIT = 15 * 60, REST_LEN = 5 * 60;
  let playSecs = +(sessionStorage.getItem('hz-play') || 0), restTimer = null;
  setInterval(() => {
    if (!DB.settings.rest || document.hidden || !$('#rest').hidden) return;
    if ($('#play').classList.contains('active')) playSecs++;
    sessionStorage.setItem('hz-play', playSecs);
    if (playSecs >= PLAY_LIMIT) startRest();
  }, 1000);
  function startRest(until) {
    playSecs = 0; sessionStorage.setItem('hz-play', 0);
    const end = until || Date.now() + REST_LEN * 1000;
    sessionStorage.setItem('hz-rest', end);
    rounds.forEach((r) => { r.locked = true; });
    window.SND.stopBgm();
    $('#rest').hidden = false;
    const tick = () => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      $('#restClock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (left <= 0) endRest();
    };
    tick(); clearInterval(restTimer); restTimer = setInterval(tick, 1000);
  }
  function endRest() {
    clearInterval(restTimer); sessionStorage.removeItem('hz-rest');
    $('#rest').hidden = true;
    window.SND.play('fanfare');
    toast('休息完畢，繼續加油！');
    clearRounds(); show('home');
  }
  $('#restUnlock').onclick = () => { if (confirm('老師確定要提前結束休息嗎？')) endRest(); };
  const pendingRest = +sessionStorage.getItem('hz-rest');
  if (pendingRest > Date.now()) startRest(pendingRest);

  /* =========================================================
     事件
     ========================================================= */
  $('#btnStart').onclick = () => { window.SND.unlock(); window.SND.play('click'); openSetup({}); };
  $('#btnPK').onclick = () => { window.SND.unlock(); window.SND.play('click'); openSetup({ mode: 'pk' }); };
  $('#btnPick').onclick = () => { window.SND.unlock(); window.SND.play('click'); openSetup({ focus: 'pick' }); };
  $('#btnPK2').onclick = () => $('#btnPK').click();
  $('#btnSound').onclick = () => {
    DB.settings.sfx = !DB.settings.sfx; window.SND.S.sfx = DB.settings.sfx; save(); renderHome();
    window.SND.unlock(); window.SND.play('click');
  };
  $('#playerChip').onclick = openPlayers;
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) {
      window.SND.unlock(); window.SND.play('click');
      const k = o.dataset.open;
      if (k === 'help') openHelp();
      else if (k === 'settings') openSettings();
      else show(k);
    }
    if (e.target.closest('[data-back]')) { window.SND.play('click'); show('home'); }
  });
  document.addEventListener('pointerdown', () => window.SND.unlock(), { once: true });

  window.APP = { zoom, applyZhuyin, toast, quick: (game, filter = () => true, n = 5) => startSolo(game, bank().filter(filter).sort(() => Math.random() - 0.5).slice(0, n), { label: '快速' }), pk: (n = 5) => startPK('mole', 'claw', bank().filter((q) => q.grade === 3 && q.subj === '數學').slice(0, n), ['藍隊', '紅隊']) };
  buildHomeDecor();
  renderHome();
  if (!localStorage.getItem(KEY)) setTimeout(() => { save(); openPlayers(); }, 600);
})();
