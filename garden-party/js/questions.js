/* =========================================================
   后庄國小 學習扶助園遊會 — 題庫
   數學：依學習扶助（科技化評量）國小數學能力指標與 108 課綱
         學習內容（N 數與量、S 空間與形狀、R 關係、D 資料與不確定性）
         自編練習題，3～6 年級各 275 題（固定亂數種子，題號穩定）。
   英語：國小 3～6 年級字母、單字、句型、對話練習題。
   老師可在「設定 → 匯入自訂題庫」貼上官方篩選測驗題目。
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 固定種子亂數 ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  let rng = mulberry32(115);
  const R = (a, b) => a + Math.floor(rng() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const dec = (n, d = 3) => String(+Number(n).toFixed(d));
  const F = (n, d) => `[f:${n}/${d}]`;
  // 帶分數/假分數顯示
  function mixed(n, d) {
    const g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return String(n);
    const w = Math.floor(n / d), r = n % d;
    return w ? `${w}${F(r, d)}` : F(r, d);
  }
  function frac(n, d) { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : F(n, d); }

  /* ---------- 選項產生 ---------- */
  // ans：正確答案（字串或數字），wrongs：誤答候選，numeric 時自動補鄰近數
  function mc(ans, wrongs, opt = {}) {
    const f = opt.f || ((x) => String(x));
    const A = f(ans);
    const set = [A];
    for (let w of wrongs) {
      if (typeof w === 'number' && !Number.isInteger(w)) w = +w.toFixed(2);
      if (w === undefined || w === null || (typeof w === 'number' && (!isFinite(w) || w < 0))) continue;
      const s = f(w);
      if (!set.includes(s)) set.push(s);
      if (set.length === 4) break;
    }
    let numAns = typeof ans === 'number' ? ans : (/^\d+(\.\d+)?$/.test(String(ans)) ? +ans : null);
    if (numAns !== null) {
      const ans = numAns;
      const dp = (String(ans).split('.')[1] || '').length;
      const step = opt.step || (dp ? 10 ** -dp : (Math.abs(ans) >= 1000 ? 100 : Math.abs(ans) >= 100 ? 10 : 1));
      let k = 1;
      while (set.length < 4 && k < 50) {
        for (const c of [ans + k * step, ans - k * step]) {
          if (set.length < 4 && c > 0) { const s = f(typeof ans === 'number' && typeof arguments[0] === 'number' ? +c.toFixed(4) : dec(c, 4)); if (!set.includes(s)) set.push(s); }
        }
        k++;
      }
    }
    let i = 0;
    while (set.length < 4) set.push('以上皆非' + (i++ ? i : ''));
    const opts = shuffle(set);
    return { opts, ans: opts.indexOf(A) };
  }

  /* ---------- 圖形 SVG ---------- */
  const SV = (w, h, body) =>
    `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="'Noto Sans TC','Microsoft JhengHei',sans-serif">${body}</svg>`;
  const fig = {
    fracBar(k, n) {
      const W = 300, cw = W / n;
      let s = '';
      for (let i = 0; i < n; i++)
        s += `<rect x="${10 + i * cw}" y="10" width="${cw}" height="50" fill="${i < k ? '#ff8a65' : '#fff'}" stroke="#5d4037" stroke-width="2"/>`;
      return SV(320, 70, s);
    },
    fracPie(k, n) {
      let s = '';
      const cx = 80, cy = 80, r = 70;
      for (let i = 0; i < n; i++) {
        const a1 = (i / n) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
        const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1), x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
        s += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${n === 1 ? 1 : 0} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${i < k ? '#81c784' : '#fff'}" stroke="#5d4037" stroke-width="2"/>`;
      }
      return SV(160, 160, s);
    },
    clock(h, m) {
      let s = `<circle cx="90" cy="90" r="80" fill="#fffde7" stroke="#5d4037" stroke-width="5"/>`;
      for (let i = 1; i <= 12; i++) {
        const a = (i / 12) * 2 * Math.PI - Math.PI / 2;
        s += `<text x="${(90 + 62 * Math.cos(a)).toFixed(1)}" y="${(90 + 62 * Math.sin(a) + 7).toFixed(1)}" text-anchor="middle" font-size="18" font-weight="700" fill="#4e342e">${i}</text>`;
      }
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * 2 * Math.PI, r1 = i % 5 ? 76 : 71;
        s += `<line x1="${(90 + r1 * Math.sin(a)).toFixed(1)}" y1="${(90 - r1 * Math.cos(a)).toFixed(1)}" x2="${(90 + 80 * Math.sin(a)).toFixed(1)}" y2="${(90 - 80 * Math.cos(a)).toFixed(1)}" stroke="#5d4037" stroke-width="${i % 5 ? 1 : 2.5}"/>`;
      }
      const ha = ((h % 12) + m / 60) / 12 * 2 * Math.PI, ma = (m / 60) * 2 * Math.PI;
      s += `<line x1="90" y1="90" x2="${(90 + 40 * Math.sin(ha)).toFixed(1)}" y2="${(90 - 40 * Math.cos(ha)).toFixed(1)}" stroke="#3e2723" stroke-width="7" stroke-linecap="round"/>`;
      s += `<line x1="90" y1="90" x2="${(90 + 60 * Math.sin(ma)).toFixed(1)}" y2="${(90 - 60 * Math.cos(ma)).toFixed(1)}" stroke="#e53935" stroke-width="4" stroke-linecap="round"/>`;
      s += `<circle cx="90" cy="90" r="6" fill="#3e2723"/>`;
      return SV(180, 180, s);
    },
    rect(w, h, lw, lh, unit = '公分') {
      const sc = Math.min(220 / w, 120 / h);
      const W = w * sc, H = h * sc;
      return SV(W + 110, H + 70, `<rect x="40" y="20" width="${W}" height="${H}" fill="#b3e5fc" stroke="#01579b" stroke-width="3"/>
        <text x="${40 + W / 2}" y="${H + 50}" text-anchor="middle" font-size="18" fill="#01579b">${lw}${unit}</text>
        <text x="${48 + W}" y="${20 + H / 2 + 6}" font-size="18" fill="#01579b">${lh}${unit}</text>`);
    },
    tri(b, h) {
      const W = 220, H = 120, ox = 30, oy = 140;
      const tx = ox + W * 0.35;
      return SV(290, 175, `<polygon points="${ox},${oy} ${ox + W},${oy} ${tx},${oy - H}" fill="#ffe082" stroke="#e65100" stroke-width="3"/>
        <line x1="${tx}" y1="${oy}" x2="${tx}" y2="${oy - H}" stroke="#e65100" stroke-dasharray="6 5" stroke-width="2"/>
        <rect x="${tx}" y="${oy - 14}" width="14" height="14" fill="none" stroke="#e65100" stroke-width="2"/>
        <text x="${ox + W / 2}" y="${oy + 26}" text-anchor="middle" font-size="18" fill="#bf360c">底 ${b} 公分</text>
        <text x="${tx + 8}" y="${oy - H / 2}" font-size="18" fill="#bf360c">高 ${h} 公分</text>`);
    },
    para(b, h) {
      const ox = 30, oy = 140, W = 190, H = 110, sk = 50;
      return SV(300, 175, `<polygon points="${ox},${oy} ${ox + W},${oy} ${ox + W + sk},${oy - H} ${ox + sk},${oy - H}" fill="#c5e1a5" stroke="#33691e" stroke-width="3"/>
        <line x1="${ox + sk}" y1="${oy}" x2="${ox + sk}" y2="${oy - H}" stroke="#33691e" stroke-dasharray="6 5" stroke-width="2"/>
        <text x="${ox + W / 2}" y="${oy + 26}" text-anchor="middle" font-size="18" fill="#1b5e20">底 ${b} 公分</text>
        <text x="${ox + sk + 8}" y="${oy - H / 2}" font-size="18" fill="#1b5e20">高 ${h} 公分</text>`);
    },
    trap(a, b, h) {
      const ox = 30, oy = 145, W = 230, H = 110;
      return SV(300, 205, `<polygon points="${ox},${oy} ${ox + W},${oy} ${ox + W - 50},${oy - H} ${ox + 60},${oy - H}" fill="#f8bbd0" stroke="#880e4f" stroke-width="3"/>
        <line x1="${ox + 60}" y1="${oy}" x2="${ox + 60}" y2="${oy - H}" stroke="#880e4f" stroke-dasharray="6 5" stroke-width="2"/>
        <text x="${ox + W / 2 + 5}" y="${oy - H - 10}" text-anchor="middle" font-size="18" fill="#880e4f">上底 ${a} 公分</text>
        <text x="${ox + W / 2}" y="${oy + 26}" text-anchor="middle" font-size="18" fill="#880e4f">下底 ${b} 公分</text>
        <text x="${ox + 68}" y="${oy - H / 2}" font-size="18" fill="#880e4f">高 ${h} 公分</text>`);
    },
    box(l, w, h) {
      return SV(320, 205, `<polygon points="40,80 180,80 240,40 100,40" fill="#ffe0b2" stroke="#e65100" stroke-width="2.5"/>
        <polygon points="180,80 240,40 240,140 180,180" fill="#ffcc80" stroke="#e65100" stroke-width="2.5"/>
        <rect x="40" y="80" width="140" height="100" fill="#fff3e0" stroke="#e65100" stroke-width="2.5"/>
        <text x="110" y="200" text-anchor="middle" font-size="17" fill="#bf360c">長 ${l} 公分</text>
        <text x="222" y="182" font-size="16" fill="#bf360c" transform="rotate(-34 222 182)">寬 ${w} 公分</text>
        <text x="250" y="72" font-size="16" fill="#bf360c">高</text><text x="250" y="92" font-size="16" fill="#bf360c">${h}</text><text x="250" y="110" font-size="14" fill="#bf360c">公分</text>`);
    },
    circle(r, label = 'r') {
      return SV(200, 200, `<circle cx="100" cy="100" r="80" fill="#e1f5fe" stroke="#0277bd" stroke-width="3"/>
        <circle cx="100" cy="100" r="4" fill="#0277bd"/>
        <line x1="100" y1="100" x2="180" y2="100" stroke="#e53935" stroke-width="3"/>
        <text x="140" y="92" text-anchor="middle" font-size="18" fill="#c62828">${label === 'd' ? '' : r + ' 公分'}</text>
        ${label === 'd' ? `<line x1="20" y1="100" x2="180" y2="100" stroke="#e53935" stroke-width="3"/><text x="100" y="125" text-anchor="middle" font-size="18" fill="#c62828">直徑 ${r} 公分</text>` : ''}`);
    },
    sector(r, part) {
      const a = 360 / part;
      const x2 = 30 + 140 * Math.cos((-a * Math.PI) / 180), y2 = 170 + 140 * Math.sin((-a * Math.PI) / 180);
      return SV(200, 190, `<path d="M30,170 L170,170 A140,140 0 0 0 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="#dcedc8" stroke="#33691e" stroke-width="3"/>
        <text x="100" y="188" text-anchor="middle" font-size="16" fill="#1b5e20">半徑 ${r} 公分</text>`);
    },
    angle(deg) {
      const r = 110, ox = 30, oy = 140;
      const x = ox + r * Math.cos((-deg * Math.PI) / 180), y = oy + r * Math.sin((-deg * Math.PI) / 180);
      const ax = ox + 28 * Math.cos((-deg * Math.PI) / 180), ay = oy + 28 * Math.sin((-deg * Math.PI) / 180);
      return SV(deg > 90 ? 250 : 200, 160, `<g transform="translate(${deg > 90 ? 80 : 0},0)"><line x1="${ox}" y1="${oy}" x2="${ox + r + 20}" y2="${oy}" stroke="#4a148c" stroke-width="4" stroke-linecap="round"/>
        <line x1="${ox}" y1="${oy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#4a148c" stroke-width="4" stroke-linecap="round"/>
        <path d="M${ox + 28},${oy} A28,28 0 0 0 ${ax.toFixed(1)},${ay.toFixed(1)}" fill="none" stroke="#e91e63" stroke-width="3"/></g>`);
    },
    bars(title, labels, vals, unit = '人') {
      const max = Math.max(...vals), top = Math.ceil(max / 5) * 5 + 5;
      const W = 70 * labels.length + 60, H = 220;
      let s = `<text x="${W / 2}" y="18" text-anchor="middle" font-size="16" font-weight="700" fill="#4e342e">${title}</text>`;
      for (let v = 0; v <= top; v += 5) {
        const y = 190 - (v / top) * 160;
        s += `<line x1="45" y1="${y}" x2="${W - 10}" y2="${y}" stroke="#d7ccc8" stroke-width="1"/><text x="40" y="${y + 5}" text-anchor="end" font-size="12" fill="#6d4c41">${v}</text>`;
      }
      const colors = ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc', '#ff7043'];
      labels.forEach((l, i) => {
        const h = (vals[i] / top) * 160, x = 60 + i * 70;
        s += `<rect x="${x}" y="${190 - h}" width="42" height="${h}" rx="4" fill="${colors[i % 6]}"/><text x="${x + 21}" y="210" text-anchor="middle" font-size="14" fill="#4e342e">${l}</text>`;
      });
      s += `<text x="8" y="30" font-size="12" fill="#6d4c41">(${unit})</text>`;
      return SV(W, H, s);
    },
    line(title, labels, vals, unit = '度') {
      const min = Math.floor(Math.min(...vals) / 5) * 5 - 5, max = Math.ceil(Math.max(...vals) / 5) * 5 + 5;
      const W = 60 * labels.length + 60;
      let s = `<text x="${W / 2}" y="18" text-anchor="middle" font-size="16" font-weight="700" fill="#4e342e">${title}</text>`;
      for (let v = min; v <= max; v += 5) {
        const y = 190 - ((v - min) / (max - min)) * 160;
        s += `<line x1="45" y1="${y}" x2="${W - 10}" y2="${y}" stroke="#d7ccc8"/><text x="40" y="${y + 5}" text-anchor="end" font-size="12" fill="#6d4c41">${v}</text>`;
      }
      const pts = vals.map((v, i) => [70 + i * 60, 190 - ((v - min) / (max - min)) * 160]);
      s += `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#e53935" stroke-width="3"/>`;
      pts.forEach((p, i) => (s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#e53935"/><text x="${p[0]}" y="210" text-anchor="middle" font-size="13" fill="#4e342e">${labels[i]}</text>`));
      s += `<text x="6" y="30" font-size="12" fill="#6d4c41">(${unit})</text>`;
      return SV(W, 220, s);
    },
    pie(labels, pcts) {
      const colors = ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc'];
      let s = '', a0 = -90;
      pcts.forEach((p, i) => {
        const a1 = a0 + p * 3.6;
        const r = 85, cx = 100, cy = 100;
        const x1 = cx + r * Math.cos((a0 * Math.PI) / 180), y1 = cy + r * Math.sin((a0 * Math.PI) / 180);
        const x2 = cx + r * Math.cos((a1 * Math.PI) / 180), y2 = cy + r * Math.sin((a1 * Math.PI) / 180);
        s += `<path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${p > 50 ? 1 : 0} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${colors[i]}" stroke="#fff" stroke-width="2"/>`;
        const am = ((a0 + a1) / 2) * Math.PI / 180;
        s += `<text x="${(cx + 52 * Math.cos(am)).toFixed(1)}" y="${(cy + 52 * Math.sin(am)).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="700" fill="#212121">${labels[i]}</text><text x="${(cx + 52 * Math.cos(am)).toFixed(1)}" y="${(cy + 52 * Math.sin(am) + 15).toFixed(1)}" text-anchor="middle" font-size="12" fill="#212121">${p}%</text>`;
        a0 = a1;
      });
      return SV(200, 200, s);
    },
    numLine(start, step, n, markIdx) {
      let s = `<line x1="15" y1="40" x2="${30 + n * 50}" y2="40" stroke="#37474f" stroke-width="3"/>`;
      for (let i = 0; i <= n; i++) {
        const x = 25 + i * 50;
        s += `<line x1="${x}" y1="30" x2="${x}" y2="50" stroke="#37474f" stroke-width="2"/>`;
        if (i === 0 || i === n) s += `<text x="${x}" y="72" text-anchor="middle" font-size="15" fill="#37474f">${dec(start + i * step)}</text>`;
      }
      const mx = 25 + markIdx * 50;
      s += `<path d="M${mx - 9},8 L${mx + 9},8 L${mx},26 Z" fill="#e53935"/><text x="${mx}" y="6" text-anchor="middle" font-size="12" fill="#e53935">?</text>`;
      return SV(45 + n * 50, 80, s);
    },
  };

  /* ---------- 情境用字 ---------- */
  const names = ['小明', '小華', '阿佳', '小美', '小安', '佳佳', '小宇', '小恩', '小晴', '阿哲'];
  const things = [['彈珠', '顆'], ['貼紙', '張'], ['餅乾', '片'], ['鉛筆', '枝'], ['氣球', '個'], ['糖果', '顆'], ['卡片', '張'], ['蘋果', '顆']];
  const stalls = ['雞蛋糕', '烤玉米', '棉花糖', '地瓜球', '珍珠奶茶', '鹽酥雞', '車輪餅', '糖葫蘆'];

  /* ---------- 中文數字 ---------- */
  function zhNum(n) {
    const d = '零一二三四五六七八九', u = ['', '十', '百', '千'];
    function four(x, lead) {
      let s = '', zero = false;
      for (let i = 3; i >= 0; i--) {
        const v = Math.floor(x / 10 ** i) % 10;
        if (v === 0) { if (s || !lead) zero = true; continue; }
        if (zero && (s || !lead)) s += '零';
        zero = false;
        s += d[v] + u[i];
      }
      return s;
    }
    if (n === 0) return '零';
    const yi = Math.floor(n / 1e8), wan = Math.floor((n % 1e8) / 1e4), one = n % 1e4;
    let s = '';
    if (yi) s += four(yi, true) + '億';
    if (wan) { if (yi && wan < 1000) s += '零'; s += four(wan, true) + '萬'; }
    if (one) { if ((yi || wan) && one < 1000) s += '零'; s += four(one, true); }
    s = s.replace(/零+/g, '零').replace(/^一十/, '十');
    return s;
  }

  /* =========================================================
     各年級單元產生器：每個函式回傳 {q, opts, ans, fig?, exp}
     ========================================================= */
  const U = {}; // grade -> [{domain, unit, gens:[]}]

  /* ================= 三年級 ================= */
  U[3] = [
    { domain: '數與量', unit: '10000以內的數', gens: [
      () => {
        const a = R(1, 9), b = R(0, 9), c = R(0, 9), e = R(1, 9);
        const v = a * 1000 + b * 100 + c * 10 + e;
        return { q: `${a} 個千、${b} 個百、${c} 個十和 ${e} 個一，合起來是多少？`, ...mc(v, [a * 1000 + c * 100 + b * 10 + e, a * 100 + b * 10 + c + e * 1000, a * 1000 + b * 100 + e * 10 + c, +(String(a) + b + c + e).split('').reverse().join('')]), exp: `千位 ${a}、百位 ${b}、十位 ${c}、個位 ${e}，寫成 ${v}。` };
      },
      () => {
        let v; do { v = R(1000, 9999); } while (new Set(String(v)).size < 4);
        const s = String(v), pos = R(0, 3), place = ['千位', '百位', '十位', '個位'][pos], dig = s[pos];
        const val = +dig * 10 ** (3 - pos);
        const opts = [`${place}，表示 ${val}`];
        const others = [0, 1, 2, 3].filter((x) => x !== pos);
        others.forEach((p) => opts.push(`${['千位', '百位', '十位', '個位'][p]}，表示 ${+dig * 10 ** (3 - p)}`));
        return { q: `${v} 中的數字「${dig}」在哪一位？表示多少？`, ...mc(opts[0], opts.slice(1)), exp: `${dig} 在${place}，表示 ${dig} 個 ${10 ** (3 - pos)}，也就是 ${val}。` };
      },
      () => {
        const v = R(1000, 9899), step = pick([1, 10, 100]);
        return { q: `比 ${v} 多 ${step} 的數是多少？`, ...mc(v + step, [v + step * 10, v - step, v + step / 10 >= 1 ? v + step / 10 : v + 1000, v + 1000]), exp: `${v} + ${step} = ${v + step}` };
      },
      () => {
        const ds = shuffle([R(1, 9), R(0, 9), R(0, 9), R(0, 9)]);
        while (ds.every((x) => x === 0)) ds[0] = 5;
        const sorted = ds.slice().sort((a, b) => b - a);
        const maxv = +sorted.join('');
        const asc = sorted.slice().reverse();
        return { q: `用數字卡 ${ds.join('、')} 各一張，排出最大的四位數是多少？`, ...mc(maxv, [+asc.join('') || maxv - 9, +[sorted[0], sorted[2], sorted[1], sorted[3]].join(''), +[sorted[1], sorted[0], sorted[2], sorted[3]].join('')]), exp: `把大的數字放在高位：${sorted.join('')}。` };
      },
    ] },
    { domain: '數與量', unit: '加法與減法', gens: [
      () => {
        const a = R(1200, 6800), b = R(1100, 2999), s = a + b;
        return { q: `${fmt(a)} + ${fmt(b)} = ？`, ...mc(s, [s - 10, s + 100, s - 100, s + 10], { f: fmt }), exp: `個位、十位、百位依序相加，記得進位，答案 ${fmt(s)}。` };
      },
      () => {
        const a = R(3000, 9000), b = R(1100, a - 600), d = a - b;
        // 常見錯誤：每一位大減小
        const sa = String(a).padStart(4, '0'), sb = String(b).padStart(4, '0');
        const wrongDig = +sa.split('').map((c, i) => Math.abs(+c - +sb[i])).join('');
        return { q: `${fmt(a)} − ${fmt(b)} = ？`, ...mc(d, [wrongDig, d + 10, d - 100, d + 100], { f: fmt }), exp: `不夠減要向前一位借 1 當 10，答案 ${fmt(d)}。` };
      },
      () => {
        const [t, u] = pick(things), a = R(800, 2500), b = R(150, a - 100);
        return { q: `園遊會攤位有 ${fmt(a)} ${u}${t}，賣出 ${fmt(b)} ${u}，還剩下幾${u}？`, ...mc(a - b, [a + b, a - b + 100, a - b - 10]), exp: `剩下用減法：${a} − ${b} = ${a - b}（${u}）。` };
      },
      () => {
        const n = pick(names), a = R(350, 990), b = R(250, 900);
        return { q: `${n}存了 ${a} 元，媽媽又給他 ${b} 元，${n}現在共有多少元？`, ...mc(a + b, [a + b - 100, a + b + 10, Math.abs(a - b)]), exp: `合起來用加法：${a} + ${b} = ${a + b}（元）。` };
      },
    ] },
    { domain: '數與量', unit: '乘法', gens: [
      () => {
        const a = R(12, 98), b = R(3, 9), p = a * b;
        const noCarry = +String(a).split('').map((c) => (+c * b) % 10).join('');
        return { q: `${a} × ${b} = ？`, ...mc(p, [noCarry, p + 10, p - b, a * (b + 1)]), exp: `${a} × ${b} = ${p}` };
      },
      () => {
        const a = R(105, 320), b = R(2, 7), p = a * b;
        return { q: `${a} × ${b} = ？`, ...mc(p, [p + 100, p - 10, a * (b - 1), p + 1]), exp: `把 ${a} 拆成百、十、個分別乘以 ${b} 再相加，得 ${p}。` };
      },
      () => {
        const st = pick(stalls), each = R(15, 45), n = R(3, 9);
        return { q: `一份${st}賣 ${each} 元，買 ${n} 份要付多少元？`, ...mc(each * n, [each + n, each * (n - 1), each * n + 10]), exp: `${each} × ${n} = ${each * n}（元）。` };
      },
      () => {
        const box = R(12, 36), n = R(4, 9), [t, u] = pick(things);
        return { q: `每盒有 ${box} ${u}${t}，${n} 盒共有幾${u}？`, ...mc(box * n, [box + n, box * n - box, box * n + n]), exp: `${box} × ${n} = ${box * n}（${u}）。` };
      },
    ] },
    { domain: '數與量', unit: '除法', gens: [
      () => {
        const d = R(3, 9), qn = R(4, 12), r = R(1, d - 1), n = d * qn + r;
        const o = (a, b) => `${a} 餘 ${b}`;
        return { q: `${n} ÷ ${d} = ？`, ...mc(o(qn, r), [o(qn, r + 1 < d ? r + 1 : r - 1), o(qn - 1, r + d), o(qn + 1, r), o(qn, d - r === r ? r + 1 : d - r)]), exp: `${d} × ${qn} = ${d * qn}，${n} − ${d * qn} = ${r}，餘數要比除數 ${d} 小。` };
      },
      () => {
        const d = R(4, 9), qn = R(5, 11), r = R(1, d - 1), n = d * qn + r, [t, u] = pick(things);
        return { q: `有 ${n} ${u}${t}，每人分 ${d} ${u}，最多可以分給幾人？還剩幾${u}？`, ...mc(`${qn} 人，剩 ${r} ${u}`, [`${qn + 1} 人，剩 0 ${u}`, `${qn - 1} 人，剩 ${r + d} ${u}`, `${qn} 人，剩 ${d - r === r ? r + 1 : d - r} ${u}`]), exp: `${n} ÷ ${d} = ${qn} 餘 ${r}。` };
      },
      () => {
        const d = R(2, 9), qn = R(11, 40), n = d * qn;
        return { q: `${n} ÷ ${d} = ？`, ...mc(qn, [qn + 1, qn - 1, qn + 10]), exp: `${d} × ${qn} = ${n}，所以 ${n} ÷ ${d} = ${qn}。` };
      },
      () => {
        const d = R(4, 8), qn = R(4, 9), r = R(1, d - 1), n = d * qn + r;
        return { q: `${n} 個人要坐車，每輛車最多坐 ${d} 人，至少要幾輛車才坐得下？`, ...mc(qn + 1, [qn, qn + 2, qn - 1]), exp: `${n} ÷ ${d} = ${qn} 餘 ${r}，剩下的 ${r} 人還要 1 輛，共 ${qn + 1} 輛。` };
      },
    ] },
    { domain: '數與量', unit: '分數', gens: [
      () => {
        const n = R(3, 8), k = R(1, n - 1), usePie = rng() < 0.5;
        return { q: `圖中塗色的部分是全部的幾分之幾？`, fig: usePie ? fig.fracPie(k, n) : fig.fracBar(k, n), ...mc(F(k, n), [F(n - k, n), F(k, n + 1), F(1, n), F(n, k)].filter((x) => x !== F(k, n))), exp: `平分成 ${n} 份，塗了 ${k} 份，就是 ${F(k, n)}。` };
      },
      () => {
        const n = R(5, 12), a = R(1, n - 1); let b; do { b = R(1, n - 1); } while (b === a);
        const big = a > b ? F(a, n) : F(b, n);
        return { q: `${F(a, n)} 和 ${F(b, n)}，哪一個比較大？`, ...mc(big, [a > b ? F(b, n) : F(a, n), '一樣大', '無法比較']), exp: `分母相同，分子大的比較大。` };
      },
      () => {
        const a = R(2, 6); let b; do { b = R(2, 10); } while (b === a);
        const big = a < b ? F(1, a) : F(1, b);
        return { q: `${F(1, a)} 和 ${F(1, b)}，哪一個比較大？`, ...mc(big, [a < b ? F(1, b) : F(1, a), '一樣大', '無法比較']), exp: `分子都是 1，分母越小，每一份越大。` };
      },
      () => {
        const n = R(5, 12), a = R(1, n - 2), b = R(1, n - 1 - a);
        const plus = rng() < 0.5;
        if (plus) return { q: `${F(a, n)} + ${F(b, n)} = ？`, ...mc(F(a + b, n), [F(a + b, n + n), F(a + b + 1, n), F(Math.abs(a - b) || n - 1, n)]), exp: `分母相同，分子相加：${a} + ${b} = ${a + b}。` };
        const big = a + b;
        return { q: `${F(big, n)} − ${F(b, n)} = ？`, ...mc(F(a, n), [F(a, 0 || n * 2), F(a + 1, n), F(big + b, n)]), exp: `分母相同，分子相減：${big} − ${b} = ${a}。` };
      },
      () => {
        const n = R(3, 8), tot = n * R(2, 6), k = R(1, n - 1), [t, u] = pick(things);
        return { q: `${tot} ${u}${t}平分成 ${n} 份，${F(k, n)} 是幾${u}？`, ...mc((tot / n) * k, [tot / n, tot - (tot / n) * k, (tot / n) * (k + 1)]), exp: `1 份是 ${tot} ÷ ${n} = ${tot / n}，${k} 份是 ${(tot / n) * k}。` };
      },
    ] },
    { domain: '數與量', unit: '一位小數', gens: [
      () => {
        const k = R(11, 98);
        return { q: `${k} 個 0.1 是多少？`, ...mc(dec(k / 10), [String(k), dec(k / 100), dec(k / 10 + 1)]), exp: `10 個 0.1 是 1，${k} 個 0.1 是 ${dec(k / 10)}。` };
      },
      () => {
        const a = R(11, 79) / 10, b = R(11, 59) / 10, s = +(a + b).toFixed(1);
        return { q: `${a} + ${b} = ？`, ...mc(dec(s), [dec(s - 1), dec(s + 0.1), dec(Math.floor(a) + Math.floor(b) + ((a * 10 + b * 10) % 10) / 10)]), exp: `小數點對齊再相加：${dec(s)}。` };
      },
      () => {
        const a = R(41, 99) / 10, b = R(11, a * 10 - 5) / 10, d = +(a - b).toFixed(1);
        return { q: `${a} − ${b} = ？`, ...mc(dec(d), [dec(d + 1), dec(d - 0.1 > 0 ? d - 0.1 : d + 0.2), dec(d + 0.2)]), exp: `小數點對齊再相減：${dec(d)}。` };
      },
      () => {
        const st = R(0, 3), idx = R(1, 9);
        return { q: `數線上箭頭指的位置是多少？`, fig: fig.numLine(st, 0.1, 10, idx), ...mc(dec(st + idx / 10), [dec(st + idx / 100), String(st + idx), dec(st + (idx + 1) / 10)]), exp: `0.1 一格，從 ${st} 往右數 ${idx} 格。` };
      },
    ] },
    { domain: '數與量', unit: '長度、容量與重量', gens: [
      () => {
        const m = R(1, 9), cm = R(1, 99);
        return { q: `${m} 公尺 ${cm} 公分 = ？公分`, ...mc(m * 100 + cm, [m * 10 + cm, m * 1000 + cm, m + cm]), exp: `1 公尺 = 100 公分，${m} 公尺 = ${m * 100} 公分，再加 ${cm} 公分。` };
      },
      () => {
        const c = R(2, 19), mm = R(1, 9);
        return { q: `${c} 公分 ${mm} 毫米 = ？毫米`, ...mc(c * 10 + mm, [c * 100 + mm, c + mm, c * 10]), exp: `1 公分 = 10 毫米，${c} 公分 = ${c * 10} 毫米，再加 ${mm} 毫米。` };
      },
      () => {
        const l = R(1, 5), ml = R(50, 950);
        return { q: `${l} 公升 ${ml} 毫升 = ？毫升`, ...mc(l * 1000 + ml, [l * 100 + ml, l * 10 + ml, l + ml]), exp: `1 公升 = 1000 毫升。` };
      },
      () => {
        const kg = R(1, 6), g = R(50, 950);
        return { q: `${kg} 公斤 ${g} 公克 = ？公克`, ...mc(kg * 1000 + g, [kg * 100 + g, kg * 10 + g, kg + g]), exp: `1 公斤 = 1000 公克。` };
      },
      () => {
        const items = [['一枝鉛筆的長度', '18 公分'], ['教室門的高度', '2 公尺'], ['一瓶養樂多的容量', '100 毫升'], ['一顆雞蛋的重量', '60 公克'], ['一個小學生的體重', '30 公斤'], ['一個大水桶的容量', '10 公升']];
        const i = R(0, 5), [what, ans] = items[i];
        const wrong = { '18 公分': ['18 公尺', '18 毫米', '18 公斤'], '2 公尺': ['2 公分', '20 公尺', '2 毫米'], '100 毫升': ['100 公升', '1 毫升', '100 公克'], '60 公克': ['60 公斤', '6 公克', '60 公分'], '30 公斤': ['30 公克', '300 公斤', '3 公斤'], '10 公升': ['10 毫升', '1000 公升', '10 公克'] };
        return { q: `${what}大約是多少？`, ...mc(ans, wrong[ans]), exp: `生活中的量感：${what}約 ${ans}。` };
      },
    ] },
    { domain: '數與量', unit: '時間', gens: [
      () => {
        const h = R(1, 12), m = pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
        const t = (H, M) => `${H} 時 ${M} 分`;
        return { q: `時鐘上顯示的是幾時幾分？`, fig: fig.clock(h, m), ...mc(t(h, m), [t(m / 5 || 12, h * 5 % 60), t(h === 12 ? 1 : h + 1, m), t(h, (m + 30) % 60)]), exp: `短針（時針）指 ${h} 附近、長針（分針）指 ${m / 5 || 12}，是 ${h} 時 ${m} 分。` };
      },
      () => {
        const h1 = R(8, 15), m1 = pick([10, 20, 25, 30, 40, 45, 50]), dur = R(25, 95);
        const tot = h1 * 60 + m1 + dur, h2 = Math.floor(tot / 60), m2 = tot % 60;
        return { q: `從 ${h1} 時 ${m1} 分到 ${h2} 時 ${m2} 分，經過了幾分鐘？`, ...mc(dur, [dur + 40, Math.abs((h2 - h1) * 100 + m2 - m1), dur - 10]), exp: `先算到整點，再加上剩下的分鐘，共 ${dur} 分鐘。` };
      },
      () => {
        const mi = R(2, 9), s = R(5, 55);
        return { q: `${mi} 分 ${s} 秒 = ？秒`, ...mc(mi * 60 + s, [mi * 100 + s, mi * 10 + s, mi + s]), exp: `1 分 = 60 秒，${mi} 分 = ${mi * 60} 秒，再加 ${s} 秒。` };
      },
      () => {
        const h = R(1, 4), m = R(5, 55);
        return { q: `${h} 小時 ${m} 分鐘 = ？分鐘`, ...mc(h * 60 + m, [h * 100 + m, h * 10 + m, h * 60]), exp: `1 小時 = 60 分鐘。` };
      },
    ] },
    { domain: '空間與形狀', unit: '角、圓與平面圖形', gens: [
      () => {
        const d = R(2, 12) * 2, ask = rng() < 0.5;
        if (ask) return { q: `圓的半徑是 ${d / 2} 公分，直徑是幾公分？`, fig: fig.circle(d / 2), ...mc(d, [d / 2, d / 4 || 1, d * 2]), exp: `直徑 = 半徑 × 2 = ${d}（公分）。` };
        return { q: `圓的直徑是 ${d} 公分，半徑是幾公分？`, fig: fig.circle(d, 'd'), ...mc(d / 2, [d, d * 2, d - 2]), exp: `半徑 = 直徑 ÷ 2 = ${d / 2}（公分）。` };
      },
      () => {
        const qs = [
          ['正方形有幾個直角？', '4 個', ['2 個', '3 個', '0 個']],
          ['長方形有幾條邊？', '4 條', ['3 條', '5 條', '6 條']],
          ['正方形的 4 條邊長度怎麼樣？', '都一樣長', ['都不一樣長', '只有 2 條一樣長', '只有 3 條一樣長']],
          ['同一個圓的半徑都怎麼樣？', '都一樣長', ['都不一樣長', '越外面越長', '只有兩條一樣長']],
          ['三角形有幾個角？', '3 個', ['4 個', '2 個', '5 個']],
          ['直徑是通過哪裡的線段？', '通過圓心', ['不通過圓心', '在圓的外面', '只碰到圓一次']],
          ['長方形的對邊長度怎麼樣？', '一樣長', ['不一樣長', '差 1 公分', '相差一倍']],
          ['下面哪一個圖形沒有角？', '圓形', ['正方形', '三角形', '長方形']],
        ];
        const [q, a, w] = pick(qs);
        return { q, ...mc(a, w), exp: `${q.replace('？', '')}：${a}。` };
      },
      () => {
        const deg = pick([30, 45, 60, 90, 120, 150]);
        const kind = deg < 90 ? '比直角小' : deg === 90 ? '是直角' : '比直角大';
        return { q: `圖中的角和直角比起來怎麼樣？`, fig: fig.angle(deg), ...mc(kind, ['比直角小', '是直角', '比直角大', '一樣是平角'].filter((x) => x !== kind)), exp: `直角像書本的角，這個角${kind}。` };
      },
    ] },
    { domain: '關係', unit: '加減與乘除的關係', gens: [
      () => {
        const a = R(120, 680), s = R(a + 50, 999);
        return { q: `□ + ${a} = ${s}，□ 是多少？`, ...mc(s - a, [s + a, s - a + 10, s - a - 100]), exp: `□ = ${s} − ${a} = ${s - a}。` };
      },
      () => {
        const a = R(2, 9), b = R(3, 12);
        return { q: `□ × ${a} = ${a * b}，□ 是多少？`, ...mc(b, [a * b - a, b + 1, a * b * a]), exp: `□ = ${a * b} ÷ ${a} = ${b}。` };
      },
      () => {
        const a = R(300, 900), b = R(50, a - 20);
        return { q: `${a} − □ = ${a - b}，□ 是多少？`, ...mc(b, [a + (a - b), b + 10, b - 1]), exp: `□ = ${a} − ${a - b} = ${b}。` };
      },
      () => {
        const d = R(3, 9), qn = R(3, 9);
        return { q: `□ ÷ ${d} = ${qn}，□ 是多少？`, ...mc(d * qn, [d + qn, d * qn + d, qn]), exp: `□ = ${qn} × ${d} = ${d * qn}。` };
      },
      () => {
        const start = R(2, 20), step = R(3, 9), seq = [0, 1, 2, 3].map((i) => start + i * step);
        return { q: `找規律：${seq.join('、')}、□，□ 是多少？`, ...mc(start + 4 * step, [start + 4 * step + 1, start + 5 * step, start + 4 * step - step + 1]), exp: `每次加 ${step}。` };
      },
    ] },
    { domain: '資料與不確定性', unit: '報讀表格與長條圖', gens: [
      () => {
        const labels = shuffle(['蘋果', '香蕉', '芭樂', '西瓜', '葡萄']).slice(0, 4), vals = labels.map(() => R(2, 14));
        const i = R(0, 3); let j; do { j = R(0, 3); } while (j === i || vals[j] === vals[i]);
        const diff = Math.abs(vals[i] - vals[j]);
        return { q: `三年甲班最喜歡的水果統計如圖。喜歡${labels[i]}和喜歡${labels[j]}的人數相差幾人？`, fig: fig.bars('最喜歡的水果', labels, vals), ...mc(diff, [vals[i] + vals[j], diff + 1, diff + 2]), exp: `${labels[i]} ${vals[i]} 人，${labels[j]} ${vals[j]} 人，相差 ${diff} 人。` };
      },
      () => {
        const labels = shuffle(['套圈圈', '打地鼠', '撈魚', '射氣球', '夾娃娃']).slice(0, 4);
        let vals; do { vals = labels.map(() => R(3, 18)); } while (new Set(vals).size < 4);
        const mx = labels[vals.indexOf(Math.max(...vals))];
        return { q: `同學最喜歡的園遊會遊戲統計如圖。最多人喜歡哪一種？`, fig: fig.bars('最喜歡的園遊會遊戲', labels, vals), ...mc(mx, labels.filter((x) => x !== mx)), exp: `長條最高的是「${mx}」。` };
      },
      () => {
        const labels = ['一', '二', '三', '四'], vals = labels.map(() => R(4, 15));
        const tot = vals.reduce((a, b) => a + b, 0);
        return { q: `一週借書人數如圖（星期一到四），四天共借了幾本書？`, fig: fig.bars('借書數量', labels.map((x) => '星期' + x), vals, '本'), ...mc(tot, [tot - vals[0], tot + 5, Math.max(...vals) * 4]), exp: `${vals.join(' + ')} = ${tot}（本）。` };
      },
    ] },
  ];

  /* ================= 四年級 ================= */
  U[4] = [
    { domain: '數與量', unit: '億以內的大數', gens: [
      () => {
        const v = R(1, 9) * 1e7 + R(0, 9) * 1e6 + pick([0, R(1, 9)]) * 1e5 + R(0, 9) * 1e4 + pick([0, 0, R(1, 9)]) * 1e3 + R(0, 999);
        const z = zhNum(v);
        const w1 = zhNum(v + 1e5 > 99999999 ? v - 1e5 : v + 1e5), w2 = zhNum(Math.floor(v / 10)), w3 = zhNum(v + 1e6 > 99999999 ? v - 1e6 : v + 1e6);
        return { q: `${fmt(v)} 怎麼讀？`, ...mc(z, [w1, w2, w3]), exp: `四位一節：萬以上的部分讀完加「萬」。讀作 ${z}。` };
      },
      () => {
        const a = R(1, 9), b = R(0, 9), c = R(1, 9);
        const v = a * 1e7 + b * 1e4 + c * 10;
        return { q: `${zhNum(v)}，寫成數字是多少？`, ...mc(fmt(v), [fmt(a * 1e6 + b * 1e3 + c * 10), fmt(a * 1e7 + b * 1e5 + c * 10), fmt(a * 1e7 + b * 1e4 + c * 100)]), exp: `依位值寫出：${fmt(v)}。` };
      },
      () => {
        const v = R(10000000, 99999999), s = String(v), pos = R(0, 4), d = s[pos];
        const names8 = ['千萬位', '百萬位', '十萬位', '萬位', '千位', '百位', '十位', '個位'];
        const val = +d * 10 ** (7 - pos);
        return { q: `${fmt(v)} 中，${names8[pos]}上的數字表示多少？`, ...mc(fmt(val), [fmt(val / 10), fmt(val * 10), d]), exp: `${names8[pos]}的 ${d} 表示 ${fmt(val)}。` };
      },
      () => {
        const v = R(20, 900) * 1e4;
        return { q: `${fmt(v)} 是幾個一萬？`, ...mc(v / 1e4, [v / 1e3, v / 1e5, v / 100]), exp: `${fmt(v)} ÷ 10000 = ${v / 1e4}。` };
      },
    ] },
    { domain: '數與量', unit: '整數乘除', gens: [
      () => {
        const a = R(123, 789), b = R(12, 68), p = a * b;
        const shiftErr = a * (b % 10) + a * Math.floor(b / 10);
        return { q: `${a} × ${b} = ？`, ...mc(p, [shiftErr, p + 100, p - a], { f: fmt }), exp: `${a} × ${b % 10} = ${a * (b % 10)}，${a} × ${Math.floor(b / 10) * 10} = ${a * Math.floor(b / 10) * 10}，相加得 ${fmt(p)}。` };
      },
      () => {
        const d = R(12, 48), qn = R(12, 99), n = d * qn;
        return { q: `${fmt(n)} ÷ ${d} = ？`, ...mc(qn, [qn + 1, qn - 10, qn + 10]), exp: `${d} × ${qn} = ${n}。` };
      },
      () => {
        const d = R(13, 35), qn = R(11, 45), r = R(1, d - 1), n = d * qn + r;
        return { q: `${n} ÷ ${d} 的商和餘數是多少？`, ...mc(`商 ${qn}，餘 ${r}`, [`商 ${qn + 1}，餘 ${r}`, `商 ${qn - 1}，餘 ${r + d}`, `商 ${qn}，餘 ${(r + 3) % d || 1}`]), exp: `${d} × ${qn} = ${d * qn}，${n} − ${d * qn} = ${r}。` };
      },
      () => {
        const price = R(25, 85), n = R(12, 36);
        return { q: `一張園遊會遊戲券 ${price} 元，學校買了 ${n} 張，共要付多少元？`, ...mc(price * n, [price * n - price, price + n, price * n + 100]), exp: `${price} × ${n} = ${price * n}（元）。` };
      },
      () => {
        const per = R(12, 24), grp = R(15, 40), tot = per * grp;
        return { q: `${tot} 位學生，每 ${per} 人排成一排，可以排成幾排？`, ...mc(grp, [grp + 1, grp - 2, tot - per]), exp: `${tot} ÷ ${per} = ${grp}（排）。` };
      },
    ] },
    { domain: '數與量', unit: '概數', gens: [
      () => {
        const v = R(10000, 99999), place = pick([['千位', 1000], ['百位', 100], ['萬位', 10000]]);
        const r = Math.round(v / place[1]) * place[1], fl = Math.floor(v / place[1]) * place[1], ce = Math.ceil(v / place[1]) * place[1];
        return { q: `${fmt(v)} 用四捨五入法取概數到${place[0]}，約是多少？`, ...mc(fmt(r), [fmt(r === fl ? ce : fl), fmt(Math.round(v / (place[1] / 10)) * (place[1] / 10)), fmt(r + place[1] * 2)]), exp: `看${place[0]}的下一位，4 以下捨去、5 以上進位，得 ${fmt(r)}。` };
      },
      () => {
        const v = R(1000, 9999);
        const up = Math.ceil(v / 100) * 100 === v ? v : Math.ceil(v / 100) * 100;
        return { q: `${fmt(v)} 用無條件進入法取概數到百位，約是多少？`, ...mc(fmt(up), [fmt(Math.floor(v / 100) * 100), fmt(Math.ceil(v / 1000) * 1000), fmt(up + 100)]), exp: `只要百位以下不是 0 就進位：${fmt(up)}。` };
      },
      () => {
        const a = R(312, 489), b = R(205, 396);
        const est = Math.round(a / 100) * 100 + Math.round(b / 100) * 100;
        return { q: `估算 ${a} + ${b}，先取概數到百位再算，約是多少？`, ...mc(est, [est + 100, est - 100, a + b]), exp: `${a} 約 ${Math.round(a / 100) * 100}，${b} 約 ${Math.round(b / 100) * 100}，相加約 ${est}。` };
      },
    ] },
    { domain: '數與量', unit: '分數', gens: [
      () => {
        const d = R(3, 9), w = R(1, 4), r = R(1, d - 1), n = w * d + r;
        return { q: `${F(n, d)} 化成帶分數是多少？`, ...mc(`${w}${F(r, d)}`, [`${w + 1}${F(r, d)}`, `${w}${F(d - r === r ? r + 1 : d - r, d)}`, `${r}${F(w, d)}`]), exp: `${n} ÷ ${d} = ${w} 餘 ${r}，所以是 ${w}${F(r, d)}。` };
      },
      () => {
        const d = R(3, 9), w = R(1, 5), r = R(1, d - 1), n = w * d + r;
        return { q: `${w}${F(r, d)} 化成假分數是多少？`, ...mc(F(n, d), [F(w + r, d), F(w * r + d, d), F(n, w)]), exp: `${w} × ${d} + ${r} = ${n}，所以是 ${F(n, d)}。` };
      },
      () => {
        const d = R(4, 9), a = R(1, d - 1), b = R(1, d - 1), w1 = R(1, 3), w2 = R(1, 3);
        const n = (w1 + w2) * d + a + b;
        return { q: `${w1}${F(a, d)} + ${w2}${F(b, d)} = ？`, ...mc(mixed(n, d), [`${w1 + w2}${F(a + b, d * 2)}`, mixed(n + d, d), mixed(n - 1, d)]), exp: `整數相加、分數相加，再把假分數化成帶分數：${mixed(n, d)}。` };
      },
      () => {
        const base = pick([2, 3, 4, 5]), k = R(2, 4), n = R(1, base - 1);
        return { q: `${F(n, base)} = ${F('□', base * k)}，□ 是多少？`, ...mc(n * k, [n + k, n * k + 1, base * k - n]), exp: `分母乘 ${k}，分子也要乘 ${k}：${n} × ${k} = ${n * k}。` };
      },
      () => {
        const d = R(5, 10), w = R(3, 5), b = R(1, d - 1), a = R(1, d - 1), w2 = R(1, w - 1);
        const n = w * d + a - (w2 * d + b);
        return { q: `${w}${F(a, d)} − ${w2}${F(b, d)} = ？`, ...mc(mixed(n, d), [mixed(n + d, d), mixed(n + 1, d), mixed(Math.abs(n - 2) || 1, d)]), exp: `不夠減時，向整數借 1 化成 ${F(d, d)}，答案 ${mixed(n, d)}。` };
      },
    ] },
    { domain: '數與量', unit: '小數', gens: [
      () => {
        const k = R(101, 999);
        return { q: `${k} 個 0.01 是多少？`, ...mc(dec(k / 100), [dec(k / 10), dec(k / 1000), String(k)]), exp: `100 個 0.01 是 1，所以 ${k} 個 0.01 是 ${dec(k / 100)}。` };
      },
      () => {
        const a = R(11, 99) / 100 + R(0, 3), b = R(1, 9) / 10 + R(0, 3);
        if (a === b) return U[4][4].gens[0]();
        const big = a > b ? a : b;
        return { q: `${dec(a)} 和 ${dec(b)}，哪一個比較大？`, ...mc(dec(big), [dec(a > b ? b : a), '一樣大', '無法比較']), exp: `先比整數，再比十分位、百分位。` };
      },
      () => {
        const a = R(105, 899) / 100, b = R(11, 89) / 10, s = +(a + b).toFixed(2);
        return { q: `${dec(a)} + ${dec(b)} = ？`, ...mc(dec(s), [dec(+(a + b / 10).toFixed(2)), dec(s + 0.1), dec(s - 1)]), exp: `小數點對齊再相加：${dec(s)}。` };
      },
      () => {
        const a = R(500, 999) / 100, b = R(105, 450) / 100, d = +(a - b).toFixed(2);
        return { q: `${dec(a)} − ${dec(b)} = ？`, ...mc(dec(d), [dec(d + 0.1), dec(d + 1), dec(Math.abs(d - 0.01))]), exp: `小數點對齊再相減：${dec(d)}。` };
      },
      () => {
        const a = R(105, 395) / 100, n = R(2, 9), p = +(a * n).toFixed(2);
        return { q: `${dec(a)} × ${n} = ？`, ...mc(dec(p), [dec(p * 10), dec(p / 10), dec(p + 0.1)]), exp: `先當整數算 ${Math.round(a * 100)} × ${n}，再點回兩位小數：${dec(p)}。` };
      },
    ] },
    { domain: '數與量', unit: '時間', gens: [
      () => {
        const h = R(1, 11), m = R(5, 55);
        return { q: `下午 ${h} 時 ${m} 分，用 24 時制要怎麼記？`, ...mc(`${h + 12} 時 ${m} 分`, [`${h} 時 ${m} 分`, `${h + 10} 時 ${m} 分`, `${h + 12} 時 ${60 - m} 分`]), exp: `下午時刻要加 12：${h} + 12 = ${h + 12}。` };
      },
      () => {
        const h1 = R(1, 3), m1 = R(20, 55), h2 = R(1, 3), m2 = R(20, 55), tot = (h1 + h2) * 60 + m1 + m2;
        const t = (x) => `${Math.floor(x / 60)} 小時 ${x % 60} 分`;
        return { q: `${h1} 小時 ${m1} 分 + ${h2} 小時 ${m2} 分 = ？`, ...mc(t(tot), [`${h1 + h2} 小時 ${m1 + m2} 分`, t(tot + 60), t(tot - 10)]), exp: `分鐘滿 60 要進位成 1 小時：${t(tot)}。` };
      },
      () => {
        const d = R(2, 6), h = R(1, 23);
        return { q: `${d} 日 ${h} 小時 = ？小時`, ...mc(d * 24 + h, [d * 12 + h, d * 60 + h, d + h]), exp: `1 日 = 24 小時，${d} × 24 + ${h} = ${d * 24 + h}。` };
      },
      () => {
        const sh = R(13, 17), sm = pick([0, 15, 30, 45]), dur = R(70, 150), e = sh * 60 + sm + dur;
        const two = (x) => String(x).padStart(2, '0');
        return { q: `電影從 ${sh}:${two(sm)} 開始，演了 ${dur} 分鐘，幾點幾分結束？`, ...mc(`${Math.floor(e / 60)}:${two(e % 60)}`, [`${Math.floor(e / 60) + 1}:${two(e % 60)}`, `${sh + Math.floor(dur / 100)}:${two((sm + (dur % 100)) % 60)}`, `${Math.floor(e / 60)}:${two((e + 10) % 60)}`]), exp: `${dur} 分鐘 = ${Math.floor(dur / 60)} 小時 ${dur % 60} 分。` };
      },
    ] },
    { domain: '空間與形狀', unit: '角度與三角形', gens: [
      () => {
        const deg = pick([20, 35, 45, 60, 75, 90, 110, 120, 135, 150, 165]);
        const kind = deg < 90 ? '銳角' : deg === 90 ? '直角' : '鈍角';
        return { q: `圖中的角是 ${deg} 度，它是什麼角？`, fig: fig.angle(deg), ...mc(kind, ['銳角', '直角', '鈍角', '平角'].filter((x) => x !== kind)), exp: `小於 90° 是銳角，等於 90° 是直角，大於 90° 小於 180° 是鈍角。` };
      },
      () => {
        const qs = [['一個平角是幾度？', 180, [90, 360, 100]], ['一個周角是幾度？', 360, [180, 90, 100]], ['一個直角是幾度？', 90, [180, 45, 100]], ['2 個直角合起來是幾度？', 180, [90, 360, 120]], ['3 個直角合起來是幾度？', 270, [180, 360, 300]]];
        const [q, a, w] = pick(qs);
        return { q, ...mc(a + '°', w.map((x) => x + '°')), exp: `直角 90°、平角 180°、周角 360°。` };
      },
      () => {
        const a = R(25, 160), rest = 180 - a;
        return { q: `一條直線上，∠1 = ${a}°，和它合成平角的 ∠2 是幾度？`, ...mc(rest + '°', [360 - a + '°', 90 - a > 0 ? 90 - a + '°' : a + 10 + '°', a + '°']), exp: `平角 180°，180 − ${a} = ${rest}。` };
      },
      () => {
        const t = pick([
          ['三條邊都一樣長的三角形是什麼三角形？', '正三角形', ['直角三角形', '鈍角三角形', '銳角三角形']],
          ['有一個角是直角的三角形是什麼三角形？', '直角三角形', ['正三角形', '鈍角三角形', '銳角三角形']],
          ['有兩條邊一樣長的三角形是什麼三角形？', '等腰三角形', ['直角三角形', '不規則三角形', '正方形']],
          ['有一個角是鈍角的三角形是什麼三角形？', '鈍角三角形', ['銳角三角形', '直角三角形', '正三角形']],
          ['三個角都是銳角的三角形是什麼三角形？', '銳角三角形', ['鈍角三角形', '直角三角形', '平角三角形']],
        ]);
        return { q: t[0], ...mc(t[1], t[2]), exp: `${t[0].replace('是什麼三角形？', '')}，叫做${t[1]}。` };
      },
    ] },
    { domain: '空間與形狀', unit: '周長與面積', gens: [
      () => {
        const w = R(6, 18), h = R(3, w - 1);
        return { q: `長方形長 ${w} 公分、寬 ${h} 公分，面積是多少平方公分？`, fig: fig.rect(w, h, w, h), ...mc(w * h, [(w + h) * 2, w + h, w * h + w]), exp: `長方形面積 = 長 × 寬 = ${w} × ${h} = ${w * h}。` };
      },
      () => {
        const w = R(6, 25), h = R(3, w - 1);
        return { q: `長方形長 ${w} 公分、寬 ${h} 公分，周長是多少公分？`, fig: fig.rect(w, h, w, h), ...mc((w + h) * 2, [w * h, w + h, w * 2 + h]), exp: `周長 = (長 + 寬) × 2 = (${w} + ${h}) × 2 = ${(w + h) * 2}。` };
      },
      () => {
        const s = R(3, 15), ask = rng() < 0.5;
        return ask
          ? { q: `正方形邊長 ${s} 公分，面積是多少平方公分？`, fig: fig.rect(s, s, s, s), ...mc(s * s, [s * 4, s * 2, s * s + s]), exp: `正方形面積 = 邊長 × 邊長 = ${s * s}。` }
          : { q: `正方形周長 ${s * 4} 公分，邊長是多少公分？`, ...mc(s, [s * 4 / 2, s * 2, s + 4]), exp: `正方形 4 邊一樣長，${s * 4} ÷ 4 = ${s}。` };
      },
      () => {
        const qs = [['1 平方公尺 = ？平方公分', '10000', ['100', '1000', '100000']], ['1 平方公分是邊長幾公分的正方形面積？', '1 公分', ['10 公分', '100 公分', '0.1 公分']], ['3 平方公尺 = ？平方公分', '30000', ['300', '3000', '300000']]];
        const [q, a, w] = pick(qs);
        return { q, ...mc(a, w), exp: `1 公尺 = 100 公分，1 平方公尺 = 100 × 100 = 10000 平方公分。` };
      },
    ] },
    { domain: '關係', unit: '四則運算與數量關係', gens: [
      () => {
        const b = R(2, 9), c = b * R(2, 9), a = R(10, 60);
        return { q: `${a} + ${c} ÷ ${b} = ？`, ...mc(a + c / b, [(a + c) / b % 1 === 0 ? (a + c) / b : a + c / b + 2, a + c / b + 1, a + c - b]), exp: `先乘除後加減：${c} ÷ ${b} = ${c / b}，再加 ${a}，得 ${a + c / b}。` };
      },
      () => {
        const a = R(3, 9), b = R(2, 9), c = R(10, 50);
        return { q: `${c} − ${a} × ${b} = ？`, ...mc(c - a * b > 0 ? c - a * b : c + a * b, [(c - a) * b, c - a * b + 2, c + a * b]), exp: `先乘：${a} × ${b} = ${a * b}，再算 ${c} − ${a * b}。` };
      },
      () => {
        const a = R(10, 40), b = R(5, 20), c = R(2, 6);
        return { q: `(${a} + ${b}) × ${c} = ？`, ...mc((a + b) * c, [a + b * c, a * c + b, (a + b) * c + c]), exp: `括號先算：${a + b} × ${c} = ${(a + b) * c}。` };
      },
      () => {
        const p = R(15, 45), n = R(2, 5), paid = 100 * (Math.ceil((p * n) / 100) + (rng() < 0.4 ? 1 : 0)), st = pick(stalls);
        return { q: `一份${st} ${p} 元，買 ${n} 份，付 ${paid} 元，要找回多少元？用一個算式記錄並算出答案。`, ...mc(`${paid} − ${p} × ${n} = ${paid - p * n}`, [`(${paid} − ${p}) × ${n} = ${(paid - p) * n}`, `${paid} − ${p} + ${n} = ${paid - p + n}`, `${paid} − ${p} × ${n} = ${paid - p * n + 10}`]), exp: `找回的錢 = 付的錢 − 花的錢 = ${paid} − ${p} × ${n} = ${paid - p * n}（元）。` };
      },
    ] },
    { domain: '資料與不確定性', unit: '折線圖', gens: [
      () => {
        const labels = ['一', '二', '三', '四', '五'];
        let vals; do { vals = labels.map(() => R(18, 32)); } while (new Set(vals).size < 5);
        const mi = vals.indexOf(Math.max(...vals));
        return { q: `一週氣溫變化如折線圖，星期幾氣溫最高？`, fig: fig.line('一週氣溫', labels, vals), ...mc('星期' + labels[mi], shuffle(labels.filter((_, i) => i !== mi)).slice(0, 3).map((x) => '星期' + x)), exp: `點最高的是星期${labels[mi]}（${vals[mi]} 度）。` };
      },
      () => {
        const labels = ['一', '二', '三', '四', '五'];
        let vals, i; do { vals = labels.map(() => R(18, 32)); i = R(0, 3); } while (vals[i + 1] === vals[i]);
        const diff = vals[i + 1] - vals[i];
        const ans = diff > 0 ? `上升 ${diff} 度` : `下降 ${-diff} 度`;
        return { q: `從星期${labels[i]}到星期${labels[i + 1]}，氣溫有什麼變化？`, fig: fig.line('一週氣溫', labels, vals), ...mc(ans, [diff > 0 ? `下降 ${diff} 度` : `上升 ${-diff} 度`, diff > 0 ? `上升 ${diff + 2} 度` : `下降 ${-diff + 2} 度`, '沒有變化']), exp: `${vals[i]} 度 → ${vals[i + 1]} 度，${ans}。` };
      },
      () => {
        const labels = ['1月', '2月', '3月', '4月'];
        const vals = labels.map(() => R(4, 20) * 5);
        const tot = vals.reduce((a, b) => a + b, 0);
        return { q: `班級每月回收寶特瓶數量如圖，這四個月共回收幾個？`, fig: fig.bars('寶特瓶回收', labels, vals, '個'), ...mc(tot, [tot - 5, tot + 10, Math.max(...vals) * 4]), exp: `${vals.join(' + ')} = ${tot}（個）。` };
      },
    ] },
  ];

  /* ================= 五年級 ================= */
  const factorsOf = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
  U[5] = [
    { domain: '數與量', unit: '因數與倍數', gens: [
      () => {
        const n = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 54, 56, 60]);
        const f = factorsOf(n).filter((x) => x > 1 && x < n);
        const a = pick(f), wr = [];
        for (let x = 2; wr.length < 6; x++) if (n % x) wr.push(x);
        return { q: `下面哪一個是 ${n} 的因數？`, ...mc(a, shuffle(wr.filter((x) => x < n)).slice(0, 3)), exp: `${n} ÷ ${a} = ${n / a}，可以整除，所以 ${a} 是 ${n} 的因數。` };
      },
      () => {
        const n = pick([12, 16, 18, 20, 24, 30, 36, 48]);
        const c = factorsOf(n).length;
        return { q: `${n} 共有幾個因數？`, ...mc(c, [c - 1, c + 1, c - 2]), exp: `${n} 的因數：${factorsOf(n).join('、')}，共 ${c} 個。` };
      },
      () => {
        const [a, b] = pick([[4, 6], [6, 8], [6, 9], [8, 12], [10, 15], [9, 12], [12, 18], [6, 10], [4, 10]]);
        const L = lcm(a, b);
        return { q: `${a} 和 ${b} 的最小公倍數是多少？`, ...mc(L, [a * b === L ? L * 2 : a * b, gcd(a, b), L + a]), exp: `${a} 的倍數和 ${b} 的倍數中，最小的相同數是 ${L}。` };
      },
      () => {
        const [a, b] = pick([[12, 18], [16, 24], [18, 27], [20, 30], [24, 36], [15, 25], [28, 42], [30, 45]]);
        const G = gcd(a, b);
        return { q: `${a} 和 ${b} 的最大公因數是多少？`, ...mc(G, [G / 2 % 1 === 0 ? G / 2 : G + 1, lcm(a, b), G * 2 < a ? G * 2 : G + 2]), exp: `${a} 和 ${b} 共同的因數中最大的是 ${G}。` };
      },
      () => {
        const qs = [[2, '個位是 0、2、4、6、8'], [5, '個位是 0 或 5'], [10, '個位是 0'], [3, '各位數字和是 3 的倍數']];
        const [k, rule] = pick(qs);
        let ans; do { ans = R(100, 999); } while (ans % k);
        const w = []; while (w.length < 3) { const x = R(100, 999); if (x % k && !w.includes(x)) w.push(x); }
        return { q: `下面哪一個數是 ${k} 的倍數？`, ...mc(ans, w), exp: `${k} 的倍數：${rule}。` };
      },
    ] },
    { domain: '數與量', unit: '擴分、約分與異分母', gens: [
      () => {
        const d = pick([3, 4, 5, 6, 7, 8, 9]), n = R(1, d - 1), k = R(2, 6);
        if (gcd(n, d) !== 1) return U[5][1].gens[0]();
        return { q: `把 ${F(n * k, d * k)} 約成最簡分數是多少？`, ...mc(F(n, d), [F(n * k / (k > 2 && (n * k) % 2 === 0 && (d * k) % 2 === 0 ? 2 : 1) === n ? n + 1 : n * k / 2, d * k / 2 % 1 ? d + 1 : d * k / 2), F(n + 1, d), F(n, d + 1), F(d, n)].filter((x) => !/\./.test(x))), exp: `分子分母同除以最大公因數 ${k}：${F(n, d)}。` };
      },
      () => {
        const [a, b] = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 8], [4, 5], [2, 7]]);
        const L = lcm(a, b), n1 = R(1, a - 1), n2 = R(1, b - 1);
        const s = n1 * (L / a) + n2 * (L / b);
        return { q: `${F(n1, a)} + ${F(n2, b)} = ？`, ...mc(mixed(s, L), [F(n1 + n2, a + b), mixed(s + 1, L), mixed(Math.abs(s - 1) || 1, L)]), exp: `通分成分母 ${L}：${F(n1 * (L / a), L)} + ${F(n2 * (L / b), L)} = ${mixed(s, L)}。` };
      },
      () => {
        const [a, b] = pick([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [6, 8], [4, 5]]);
        const L = lcm(a, b); let n1 = R(1, a - 1), n2 = R(1, b - 1);
        if (n1 * (L / a) <= n2 * (L / b)) { const t = n1 * (L / a); if (t <= n2 * (L / b)) { return U[5][1].gens[1](); } }
        const dif = n1 * (L / a) - n2 * (L / b);
        return { q: `${F(n1, a)} − ${F(n2, b)} = ？`, ...mc(frac(dif, L), [F(Math.abs(n1 - n2) || 1, Math.abs(a - b) || 1), frac(dif + 1, L), frac(dif + 2, L)]), exp: `通分成分母 ${L} 再相減，得 ${frac(dif, L)}。` };
      },
      () => {
        const pairs = [[2, 3], [3, 5], [3, 4], [5, 8], [4, 7], [5, 6], [2, 5]];
        const [x, y] = pick(pairs), [p, q2] = pick(pairs.filter((z) => z[0] / z[1] !== x / y));
        const big = x / y > p / q2 ? F(x, y) : F(p, q2);
        return { q: `${F(x, y)} 和 ${F(p, q2)}，哪一個比較大？`, ...mc(big, [x / y > p / q2 ? F(p, q2) : F(x, y), '一樣大', '無法比較']), exp: `通分後比較分子：${F(x * q2, y * q2)} 和 ${F(p * y, q2 * y)}。` };
      },
    ] },
    { domain: '數與量', unit: '分數與小數的乘法', gens: [
      () => {
        const d = R(3, 9), n = R(1, d - 1), w = R(2, 9);
        if (gcd(n, d) !== 1) return U[5][2].gens[0]();
        return { q: `${F(n, d)} × ${w} = ？`, ...mc(mixed(n * w, d), [F(n * w, d * w), F(n + w, d), mixed(n * w + 1, d)]), exp: `分子乘以整數：${n} × ${w} = ${n * w}，${F(n * w, d)} = ${mixed(n * w, d)}。` };
      },
      () => {
        const a = R(2, 7), b = R(a + 1, 9), c = R(1, 8), d2 = R(c + 1, 9);
        if (gcd(a, b) !== 1 || gcd(c, d2) !== 1) return U[5][2].gens[1]();
        return { q: `${F(a, b)} × ${F(c, d2)} = ？`, ...mc(frac(a * c, b * d2), [F(a + c, b + d2), frac(a * d2, b * c), frac(a * c, b + d2)]), exp: `分子乘分子、分母乘分母：${F(a * c, b * d2)} = ${frac(a * c, b * d2)}。` };
      },
      () => {
        const a = R(11, 49) / 10, b = R(2, 9) / 10, p = +(a * b).toFixed(2);
        return { q: `${dec(a)} × ${dec(b)} = ？`, ...mc(dec(p), [dec(p * 10), dec(p / 10), dec(p + 0.1)]), exp: `先算整數乘法，再數小數位數共兩位：${dec(p)}。` };
      },
      () => {
        const tot = R(4, 12) * 6, d = pick([2, 3, 6]), n = R(1, d - 1);
        if (gcd(n, d) !== 1) return U[5][2].gens[0]();
        const [t, u] = pick(things);
        return { q: `${pick(names)}有 ${tot} ${u}${t}，送給弟弟全部的 ${F(n, d)}，送出了幾${u}？`, ...mc((tot * n) / d, [tot / d, tot - (tot * n) / d, (tot * n) / d + n]), exp: `${tot} × ${F(n, d)} = ${(tot * n) / d}（${u}）。` };
      },
      () => {
        const price = R(15, 60), kg = R(12, 38) / 10, p = +(price * kg).toFixed(1);
        return { q: `每公斤芭樂 ${price} 元，買 ${dec(kg)} 公斤要多少元？`, ...mc(dec(p), [dec(p * 10), dec(price + kg), dec(p + price)]), exp: `${price} × ${dec(kg)} = ${dec(p)}（元）。` };
      },
    ] },
    { domain: '數與量', unit: '百分率', gens: [
      () => {
        const p = R(5, 95);
        return { q: `${dec(p / 100)} 是百分之幾？`, ...mc(`${p}%`, [`${p / 10}%`, `${p * 10}%`, `${100 - p}%`]), exp: `${dec(p / 100)} × 100% = ${p}%。` };
      },
      () => {
        const tot = pick([20, 25, 40, 50, 80]), p = pick([10, 20, 25, 30, 40, 50, 60, 75]);
        if ((tot * p) % 100) return U[5][3].gens[1]();
        return { q: `班上有 ${tot} 人，其中 ${p}% 的人戴眼鏡，戴眼鏡的有幾人？`, ...mc((tot * p) / 100, [p, tot - (tot * p) / 100, (tot * p) / 100 + 2]), exp: `${tot} × ${p}% = ${(tot * p) / 100}（人）。` };
      },
      () => {
        const price = R(4, 20) * 50, off = pick([8, 9, 7]);
        return { q: `一件玩具原價 ${price} 元，打 ${off} 折後賣多少元？`, ...mc(price * off / 10, [price - off * 10, price * (10 - off) / 10, price - off]), exp: `打 ${off} 折就是原價的 ${off * 10}%：${price} × ${dec(off / 10)} = ${price * off / 10}。` };
      },
      () => {
        const tot = pick([20, 25, 40, 50]), k = R(1, tot - 1);
        if ((k * 100) % tot) return U[5][3].gens[0]();
        return { q: `投籃 ${tot} 次，進了 ${k} 球，命中率是百分之幾？`, ...mc(`${(k * 100) / tot}%`, [`${k}%`, `${100 - (k * 100) / tot}%`, `${(k * 100) / tot + 5}%`]), exp: `${k} ÷ ${tot} = ${dec(k / tot)} = ${(k * 100) / tot}%。` };
      },
    ] },
    { domain: '空間與形狀', unit: '多邊形面積', gens: [
      () => {
        const b = R(4, 16) , h = R(3, 12) * 2 / (b % 2 ? 1 : 2);
        const H = b % 2 ? h + (h % 2) : h;
        return { q: `三角形底 ${b} 公分、高 ${H} 公分，面積是多少平方公分？`, fig: fig.tri(b, H), ...mc((b * H) / 2, [b * H, b + H, (b * H) / 2 + b]), exp: `三角形面積 = 底 × 高 ÷ 2 = ${b} × ${H} ÷ 2 = ${(b * H) / 2}。` };
      },
      () => {
        const b = R(5, 18), h = R(3, 12);
        return { q: `平行四邊形底 ${b} 公分、高 ${h} 公分，面積是多少平方公分？`, fig: fig.para(b, h), ...mc(b * h, [(b * h) / 2, (b + h) * 2, b * h + h]), exp: `平行四邊形面積 = 底 × 高 = ${b * h}。` };
      },
      () => {
        const a = R(3, 10), b = R(a + 2, 18), h = R(2, 10) * 2 / ((a + b) % 2 ? 1 : 2);
        const H = (a + b) % 2 ? Math.round(h) + (Math.round(h) % 2) : Math.round(h) || 4;
        return { q: `梯形上底 ${a} 公分、下底 ${b} 公分、高 ${H} 公分，面積是多少平方公分？`, fig: fig.trap(a, b, H), ...mc(((a + b) * H) / 2, [(a + b) * H, a * b * H / 2, ((a + b) * H) / 2 + H]), exp: `梯形面積 = (上底 + 下底) × 高 ÷ 2 = (${a} + ${b}) × ${H} ÷ 2 = ${((a + b) * H) / 2}。` };
      },
      () => {
        const a = R(30, 80), b = R(30, 150 - a - 10);
        return { q: `三角形的兩個內角是 ${a}° 和 ${b}°，第三個內角是幾度？`, ...mc(180 - a - b + '°', [360 - a - b + '°', a + b + '°', 180 - a - b + 10 + '°']), exp: `三角形內角和 180°：180 − ${a} − ${b} = ${180 - a - b}。` };
      },
    ] },
    { domain: '空間與形狀', unit: '長方體與正方體體積', gens: [
      () => {
        const l = R(3, 12), w = R(2, 8), h = R(2, 9);
        return { q: `長方體長 ${l} 公分、寬 ${w} 公分、高 ${h} 公分，體積是多少立方公分？`, fig: fig.box(l, w, h), ...mc(l * w * h, [l + w + h, l * w + h, (l * w + w * h + l * h) * 2]), exp: `體積 = 長 × 寬 × 高 = ${l} × ${w} × ${h} = ${l * w * h}。` };
      },
      () => {
        const s = R(2, 10);
        return { q: `正方體邊長 ${s} 公分，體積是多少立方公分？`, ...mc(s ** 3, [s * s, s * 3, s * 12]), exp: `${s} × ${s} × ${s} = ${s ** 3}。` };
      },
      () => {
        const qs = [['1 立方公尺 = ？立方公分', '1000000', ['1000', '10000', '100000']], ['1 公升 = ？立方公分', '1000', ['100', '10', '10000']], ['1 毫升 = ？立方公分', '1', ['10', '100', '1000']], ['2 公升 = ？立方公分', '2000', ['200', '20', '20000']]];
        const [q, a, w] = pick(qs);
        return { q, ...mc(a, w), exp: `1 立方公尺 = 100 × 100 × 100 立方公分；1 公升 = 1000 立方公分。` };
      },
      () => {
        const l = R(10, 30), w = R(10, 20), h = R(5, 15), v = l * w * h;
        return { q: `一個長 ${l} 公分、寬 ${w} 公分的水箱，水深 ${h} 公分，水有幾公升？`, ...mc(dec(v / 1000), [dec(v / 100), String(v), dec(v / 10000)]), exp: `${l} × ${w} × ${h} = ${v} 立方公分 = ${dec(v / 1000)} 公升。` };
      },
    ] },
    { domain: '關係', unit: '數量關係與規律', gens: [
      () => {
        const a = R(2, 6), d = R(2, 5), seq = [0, 1, 2, 3].map((i) => a + i * d), n = R(6, 12);
        return { q: `排三角形用的火柴棒：${seq.join('、')}…（每次多 ${d} 根），第 ${n} 個圖要幾根？`, ...mc(a + (n - 1) * d, [a + n * d, n * d, a + (n - 1) * d + 1]), exp: `第 1 個 ${a} 根，之後每次加 ${d}：${a} + (${n} − 1) × ${d} = ${a + (n - 1) * d}。` };
      },
      () => {
        const a = R(12, 60), b = R(3, 9), c = R(3, 9);
        return { q: `${a * b} ÷ ${b} × ${c} = ？`, ...mc(a * c, [(a * b) / (b * c) % 1 === 0 ? (a * b) / (b * c) : a * c + c, a * b, a * c + b]), exp: `由左往右算：${a * b} ÷ ${b} = ${a}，${a} × ${c} = ${a * c}。` };
      },
      () => {
        const a = R(20, 90), b = R(20, 90), c = R(2, 9);
        return { q: `${a} × ${c} + ${b} × ${c} = (${a} + ${b}) × □，□ 是多少？`, ...mc(c, [a + b, c * 2, a * c]), exp: `分配律：a × c + b × c = (a + b) × c。` };
      },
      () => {
        const n = R(25, 99);
        return { q: `${n} × 99 可以用哪個算式算比較簡單？`, ...mc(`${n} × 100 − ${n}`, [`${n} × 100 − 1`, `${n} × 100 + ${n}`, `${n} × 90 + 9`]), exp: `99 = 100 − 1，所以 ${n} × 99 = ${n} × 100 − ${n} × 1。` };
      },
    ] },
    { domain: '資料與不確定性', unit: '報讀統計圖表', gens: [
      () => {
        const labels = ['一', '二', '三', '四', '五'];
        const vals = labels.map(() => R(20, 45));
        let i = R(0, 3); while (vals[i + 1] === vals[i]) vals[i + 1]++;
        let best = 0, bi = 0; for (let k = 0; k < 4; k++) { const d = vals[k + 1] - vals[k]; if (d > best) { best = d; bi = k; } }
        if (best === 0) { vals[2] = vals[1] + 8; best = 8; bi = 1; for (let k = 0; k < 4; k++) { const d = vals[k + 1] - vals[k]; if (d > best) { best = d; bi = k; } } }
        const ans = `星期${labels[bi]}到星期${labels[bi + 1]}`;
        const ws = [0, 1, 2, 3].filter((k) => k !== bi).map((k) => `星期${labels[k]}到星期${labels[k + 1]}`);
        return { q: `攤位每天賣出的雞蛋糕（盒）如折線圖，哪兩天之間增加最多？`, fig: fig.line('雞蛋糕銷售', labels, vals, '盒'), ...mc(ans, ws), exp: `線段往上最陡的是${ans}，增加 ${best} 盒。` };
      },
      () => {
        const vals = [R(60, 100), R(60, 100), R(60, 100), R(60, 100)];
        const s = vals.reduce((a, b) => a + b, 0), r = s % 4; vals[0] -= r;
        const avg = (s - r) / 4;
        return { q: `小華四次數學小考分數是 ${vals.join('、')} 分，平均是幾分？`, ...mc(avg, [avg + 2, Math.max(...vals), s - r]), exp: `平均 = 總和 ÷ 次數 = ${s - r} ÷ 4 = ${avg}。` };
      },
      () => {
        const labels = ['甲', '乙', '丙', '丁'], vals = labels.map(() => R(3, 12) * 5);
        const tot = vals.reduce((a, b) => a + b, 0), i = R(0, 3);
        return { q: `四個班回收紙類（公斤）如圖，${labels[i]}班比四班平均多（或少）幾公斤？`, fig: fig.bars('紙類回收', labels.map((x) => x + '班'), vals, '公斤'), ...mc(`${vals[i] >= tot / 4 ? '多' : '少'} ${dec(Math.abs(vals[i] - tot / 4), 2)} 公斤`, [`${vals[i] >= tot / 4 ? '少' : '多'} ${dec(Math.abs(vals[i] - tot / 4), 2)} 公斤`, `${vals[i] >= tot / 4 ? '多' : '少'} ${dec(Math.abs(vals[i] - tot / 4) + 5, 2)} 公斤`, `一樣多`]), exp: `平均 = ${tot} ÷ 4 = ${dec(tot / 4, 2)}，${labels[i]}班 ${vals[i]}。` };
      },
    ] },
  ];

  /* ================= 六年級 ================= */
  U[6] = [
    { domain: '數與量', unit: '質因數分解與公因數公倍數應用', gens: [
      () => {
        const n = pick([12, 18, 20, 24, 28, 30, 36, 40, 42, 45, 48, 60, 72, 84, 90]);
        const ps = []; let m = n; for (let p = 2; m > 1; p++) while (m % p === 0) { ps.push(p); m /= p; }
        const ans = ps.join(' × ');
        const w1 = ps.length > 2 ? [ps[0] * ps[1], ...ps.slice(2)].join(' × ') : `1 × ${n}`;
        const w2 = [...ps.slice(0, -1), ps[ps.length - 1] + 1].join(' × ');
        const w3 = [2, ...ps].join(' × ');
        return { q: `${n} 的質因數分解是哪一個？`, ...mc(ans, [w1, w2, w3]), exp: `把 ${n} 一直用質數除：${n} = ${ans}。` };
      },
      () => {
        const [a, b] = pick([[24, 36], [18, 30], [32, 48], [36, 60], [45, 75], [42, 56], [28, 70]]);
        const G = gcd(a, b);
        return { q: `一張長 ${a} 公分、寬 ${b} 公分的紙，要剪成大小相同、沒有剩餘的最大正方形，正方形邊長是幾公分？`, ...mc(G, [G / 2, lcm(a, b), b - a > 0 ? b - a : a - b].map((x) => (x === G ? G * 2 : x))), exp: `邊長要是 ${a} 和 ${b} 的最大公因數：${G}。` };
      },
      () => {
        const [a, b] = pick([[6, 8], [8, 12], [9, 12], [10, 15], [12, 18], [6, 15], [4, 10]]);
        const L = lcm(a, b);
        return { q: `甲公車每 ${a} 分鐘一班，乙公車每 ${b} 分鐘一班。8 點同時發車，下一次同時發車是幾分鐘後？`, ...mc(L, [a * b === L ? L + a : a * b, gcd(a, b), a + b]), exp: `${a} 和 ${b} 的最小公倍數是 ${L}。` };
      },
      () => {
        const ps = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
        const comp = [9, 15, 21, 25, 27, 33, 35, 39, 49, 51, 57];
        const a = pick(ps);
        return { q: `下面哪一個數是質數？`, ...mc(a, shuffle(comp).slice(0, 3)), exp: `質數只有 1 和自己兩個因數，${a} 是質數。` };
      },
    ] },
    { domain: '數與量', unit: '分數與小數的除法', gens: [
      () => {
        const a = R(1, 8), b = R(a + 1, 9), c = R(1, 8), d = R(c + 1, 9);
        if (gcd(a, b) !== 1 || gcd(c, d) !== 1) return U[6][1].gens[0]();
        return { q: `${F(a, b)} ÷ ${F(c, d)} = ？`, ...mc(mixed(a * d, b * c), [frac(a * c, b * d), mixed(b * c, a * d), mixed(a * d + 1, b * c)]), exp: `除以一個分數 = 乘以它的倒數：${F(a, b)} × ${F(d, c)} = ${mixed(a * d, b * c)}。` };
      },
      () => {
        const d = R(3, 9), n = R(1, d - 1), w = R(2, 6);
        if (gcd(n, d) !== 1) return U[6][1].gens[1]();
        return { q: `${F(n, d)} ÷ ${w} = ？`, ...mc(frac(n, d * w), [mixed(n * w, d), frac(n, d + w), frac(n * w, d * w)]), exp: `${F(n, d)} × ${F(1, w)} = ${frac(n, d * w)}。` };
      },
      () => {
        const b = pick([0.2, 0.4, 0.5, 0.25, 0.15, 0.3, 0.6, 0.12]), q = R(3, 40), a = +(b * q).toFixed(3);
        return { q: `${dec(a)} ÷ ${dec(b)} = ？`, ...mc(q, [q / 10, q * 10, q + 1]), exp: `被除數和除數同乘 ${b < 0.1 ? 1000 : b * 10 % 1 ? 100 : 10}，變成整數除法，答案 ${q}。` };
      },
      () => {
        const per = pick([0.25, 0.5, 0.4, 0.75, 1.5]), n = R(4, 16), tot = +(per * n).toFixed(2);
        return { q: `${dec(tot)} 公升果汁，每杯倒 ${dec(per)} 公升，可以倒幾杯？`, ...mc(n, [n * 2, Math.round(tot * per * 100) / 100 || n + 2, n - 1]), exp: `${dec(tot)} ÷ ${dec(per)} = ${n}（杯）。` };
      },
      () => {
        const d = R(2, 9), n = R(1, d - 1), m = R(3, 12);
        if (gcd(n, d) !== 1) return U[6][1].gens[0]();
        return { q: `一條緞帶長 ${m} 公尺，每 ${F(n, d)} 公尺剪一段，可以剪成幾段？（不足一段的不算）`, ...mc(Math.floor((m * d) / n), [Math.floor((m * n) / d) || 1, m * d, Math.floor((m * d) / n) + 1]), exp: `${m} ÷ ${F(n, d)} = ${m} × ${F(d, n)} = ${mixed(m * d, n)}，取整數 ${Math.floor((m * d) / n)} 段。` };
      },
    ] },
    { domain: '數與量', unit: '比、比值與正比', gens: [
      () => {
        const g = R(2, 9), a = R(1, 7), b = R(a + 1, 9);
        if (gcd(a, b) !== 1) return U[6][2].gens[0]();
        return { q: `${a * g} : ${b * g} 的最簡整數比是多少？`, ...mc(`${a} : ${b}`, [`${b} : ${a}`, `${a * 2} : ${b * 2}`, `${a + 1} : ${b + 1}`]), exp: `前項後項同除以 ${g}：${a} : ${b}。` };
      },
      () => {
        const a = R(2, 9), b = R(2, 9);
        if (a === b || gcd(a, b) !== 1) return U[6][2].gens[1]();
        return { q: `${a} : ${b} 的比值是多少？`, ...mc(mixed(a, b), [mixed(b, a), `${a + b}`, frac(a, a + b)]), exp: `比值 = 前項 ÷ 後項 = ${a} ÷ ${b} = ${mixed(a, b)}。` };
      },
      () => {
        const n1 = R(2, 5), price = R(12, 30), n2 = R(6, 12);
        return { q: `買 ${n1} 枝筆要 ${n1 * price} 元，同樣的筆買 ${n2} 枝要多少元？（價錢和枝數成正比）`, ...mc(price * n2, [n1 * price + n2, price * (n2 - 1), price * n2 + price]), exp: `1 枝 ${price} 元，${n2} 枝 ${price * n2} 元。` };
      },
      () => {
        const a = R(2, 5), b = R(2, 6), tot = (a + b) * R(3, 12);
        if (a === b || gcd(a, b) !== 1) return U[6][2].gens[3]();
        return { q: `${tot} 顆糖果依 ${a} : ${b} 分給哥哥和弟弟，哥哥分到幾顆？`, ...mc((tot * a) / (a + b), [(tot * b) / (a + b), tot / 2, tot / (a + b)]), exp: `全部 ${a + b} 份，哥哥 ${a} 份：${tot} × ${F(a, a + b)} = ${(tot * a) / (a + b)}。` };
      },
      () => {
        const sc = pick([1000, 5000, 10000, 50000]), cm = R(2, 12);
        const real = sc * cm; // cm
        const asM = real / 100;
        const unit = asM >= 1000 ? `${dec(asM / 1000)} 公里` : `${asM} 公尺`;
        const w1 = asM >= 1000 ? `${dec(asM / 100)} 公里` : `${asM * 10} 公尺`, w2 = asM >= 1000 ? `${dec(asM / 10000)} 公里` : `${asM / 10} 公尺`;
        return { q: `地圖的比例尺是 1 : ${fmt(sc)}，圖上 ${cm} 公分代表實際的距離是多少？`, ...mc(unit, [w1, w2, `${fmt(real)} 公尺`]), exp: `${cm} × ${fmt(sc)} = ${fmt(real)} 公分 = ${unit}。` };
      },
    ] },
    { domain: '數與量', unit: '速率', gens: [
      () => {
        const v = pick([40, 45, 50, 60, 72, 80]), t = pick([1.5, 2, 2.5, 3, 0.5]);
        return { q: `汽車時速 ${v} 公里，行駛 ${t} 小時，共走了幾公里？`, ...mc(v * t, [v + t, v / t, v * t + v]), exp: `距離 = 速率 × 時間 = ${v} × ${t} = ${v * t}。` };
      },
      () => {
        const v = pick([60, 70, 80, 75, 90]), t = R(4, 12);
        return { q: `小美走了 ${v * t} 公尺，用了 ${t} 分鐘，她的分速是多少公尺？`, ...mc(v, [v * t * t, v + t, v - 10]), exp: `速率 = 距離 ÷ 時間 = ${v * t} ÷ ${t} = ${v}。` };
      },
      () => {
        const ms = pick([5, 10, 15, 20, 25]);
        return { q: `秒速 ${ms} 公尺等於時速幾公里？`, ...mc(dec((ms * 3600) / 1000), [String(ms * 60), dec((ms * 60) / 1000), String(ms * 3600)]), exp: `${ms} × 3600 = ${ms * 3600} 公尺 = ${dec((ms * 3600) / 1000)} 公里。` };
      },
      () => {
        const v = pick([4, 5, 6, 12, 15]), d = v * R(2, 6);
        return { q: `腳踏車時速 ${v} 公里，騎 ${d} 公里需要幾小時？`, ...mc(d / v, [d * v, d - v, d / v + 1]), exp: `時間 = 距離 ÷ 速率 = ${d} ÷ ${v} = ${d / v}。` };
      },
    ] },
    { domain: '空間與形狀', unit: '圓周長與圓面積', gens: [
      () => {
        const d = R(2, 20) * 2;
        return { q: `圓的直徑 ${d} 公分，圓周長是多少公分？（圓周率用 3.14）`, fig: fig.circle(d, 'd'), ...mc(dec(d * 3.14), [dec((d / 2) * 3.14), dec((d / 2) * (d / 2) * 3.14), dec(d * 3.14 * 2)]), exp: `圓周長 = 直徑 × 3.14 = ${d} × 3.14 = ${dec(d * 3.14)}。` };
      },
      () => {
        const r = R(2, 12);
        return { q: `圓的半徑 ${r} 公分，面積是多少平方公分？（圓周率用 3.14）`, fig: fig.circle(r), ...mc(dec(r * r * 3.14), [dec(r * 2 * 3.14), dec(r * 3.14), dec(r * r * 3.14 * 2)]), exp: `圓面積 = 半徑 × 半徑 × 3.14 = ${r} × ${r} × 3.14 = ${dec(r * r * 3.14)}。` };
      },
      () => {
        const r = pick([4, 6, 8, 10, 12, 20]), part = pick([2, 4]);
        return { q: `半徑 ${r} 公分的${part === 2 ? '半圓' : '四分之一圓'}，面積是多少平方公分？（圓周率用 3.14）`, fig: fig.sector(r, part), ...mc(dec((r * r * 3.14) / part), [dec(r * r * 3.14), dec((r * 2 * 3.14) / part), dec((r * r * 3.14) / part / 2)]), exp: `整個圓面積 ${dec(r * r * 3.14)}，再 ÷ ${part}。` };
      },
      () => {
        const c = pick([31.4, 62.8, 18.84, 25.12, 43.96]);
        const dd = +(c / 3.14).toFixed(2);
        return { q: `圓周長 ${c} 公分，半徑是多少公分？（圓周率用 3.14）`, ...mc(dec(dd / 2), [dec(dd), dec(dd * 2), dec(dd / 2 + 1)]), exp: `直徑 = ${c} ÷ 3.14 = ${dd}，半徑 = ${dd} ÷ 2 = ${dec(dd / 2)}。` };
      },
    ] },
    { domain: '空間與形狀', unit: '柱體體積與表面積', gens: [
      () => {
        const base = R(12, 60), h = R(3, 15);
        return { q: `一個柱體底面積 ${base} 平方公分、高 ${h} 公分，體積是多少立方公分？`, ...mc(base * h, [base + h, (base * h) / 2, base * h * 2]), exp: `柱體體積 = 底面積 × 高 = ${base * h}。` };
      },
      () => {
        const r = pick([1, 2, 3, 5, 10]), h = R(2, 10);
        return { q: `圓柱底面半徑 ${r} 公分、高 ${h} 公分，體積是多少立方公分？（圓周率用 3.14）`, ...mc(dec(r * r * 3.14 * h), [dec(r * 2 * 3.14 * h), dec(r * r * 3.14), dec(r * 3.14 * h)]), exp: `底面積 ${dec(r * r * 3.14)} × 高 ${h} = ${dec(r * r * 3.14 * h)}。` };
      },
      () => {
        const s = R(2, 9);
        return { q: `正方體邊長 ${s} 公分，表面積是多少平方公分？`, ...mc(s * s * 6, [s * s * 4, s ** 3, s * 12]), exp: `6 個面，每面 ${s * s}：${s * s} × 6 = ${s * s * 6}。` };
      },
      () => {
        const b = R(3, 8), hh = R(2, 6) * 2, H = R(4, 12);
        return { q: `三角柱的底面是底 ${b} 公分、高 ${hh} 公分的三角形，柱高 ${H} 公分，體積是多少立方公分？`, ...mc((b * hh * H) / 2, [b * hh * H, (b * hh) / 2 + H, (b + hh) * H]), exp: `底面積 = ${b} × ${hh} ÷ 2 = ${(b * hh) / 2}，× ${H} = ${(b * hh * H) / 2}。` };
      },
    ] },
    { domain: '關係', unit: '未知數與等量公理', gens: [
      () => {
        const a = R(15, 90), x = R(10, 99);
        return { q: `x + ${a} = ${a + x}，x 是多少？`, ...mc(x, [a + x + a, x + 10, x - 1]), exp: `兩邊同減 ${a}：x = ${a + x} − ${a} = ${x}。` };
      },
      () => {
        const a = R(3, 12), x = R(4, 25);
        return { q: `${a} × x = ${a * x}，x 是多少？`, ...mc(x, [a * x - a, a * x * a, x + a]), exp: `兩邊同除以 ${a}：x = ${a * x} ÷ ${a} = ${x}。` };
      },
      () => {
        const a = R(3, 9), q = R(4, 20);
        return { q: `x ÷ ${a} = ${q}，x 是多少？`, ...mc(a * q, [q / a % 1 === 0 ? q / a : q + a, q + a, a * q + a]), exp: `兩邊同乘 ${a}：x = ${q} × ${a} = ${a * q}。` };
      },
      () => {
        const p = R(15, 45), n = R(3, 8), st = pick(stalls);
        return { q: `買 ${n} 份${st}共花了 ${p * n} 元，一份 x 元，下面哪個式子正確？`, ...mc(`${n} × x = ${p * n}`, [`x + ${n} = ${p * n}`, `x ÷ ${n} = ${p * n}`, `${p * n} × x = ${n}`]), exp: `份數 × 單價 = 總價，所以 ${n} × x = ${p * n}。` };
      },
      () => {
        const x = R(5, 30), a = R(2, 6), b = R(5, 40);
        return { q: `${a} × x + ${b} = ${a * x + b}，x 是多少？`, ...mc(x, [(a * x + b) / a % 1 === 0 ? (a * x + b) / a : x + 2, x + 1, a * x]), exp: `先減 ${b} 得 ${a * x}，再除以 ${a} 得 ${x}。` };
      },
    ] },
    { domain: '資料與不確定性', unit: '圓形圖與可能性', gens: [
      () => {
        const sets = [[40, 25, 20, 15], [35, 30, 20, 15], [50, 25, 15, 10], [30, 30, 25, 15], [45, 20, 20, 15]];
        const pc = pick(sets), labels = ['籃球', '跳繩', '羽球', '足球'];
        const tot = pick([20, 40, 60, 80, 100, 200]), i = R(0, 3);
        const ans = (tot * pc[i]) / 100;
        if (ans % 1) return U[6][7].gens[0]();
        return { q: `六年級 ${tot} 人最喜歡的運動如圓形圖，喜歡${labels[i]}的有幾人？`, fig: fig.pie(labels, pc), ...mc(ans, [pc[i], tot - ans, ans + 5]), exp: `${tot} × ${pc[i]}% = ${ans}（人）。` };
      },
      () => {
        const r = R(1, 5), b = R(1, 5), y = R(1, 4), tot = r + b + y;
        return { q: `袋子裡有紅球 ${r} 顆、藍球 ${b} 顆、黃球 ${y} 顆，隨便摸一顆，摸到哪一種顏色的可能性最大？`, ...(r === b || b === y || r === y ? mc('無法只靠數量判斷', []) : mc(['紅球', '藍球', '黃球'][[r, b, y].indexOf(Math.max(r, b, y))], ['紅球', '藍球', '黃球', '一樣大'].filter((x) => x !== ['紅球', '藍球', '黃球'][[r, b, y].indexOf(Math.max(r, b, y))]))), exp: `數量最多的顏色，被摸到的可能性最大。` };
      },
      () => {
        const pc = pick([[40, 30, 20, 10], [50, 25, 15, 10], [35, 25, 25, 15]]), labels = ['國語', '數學', '英語', '自然'];
        return { q: `圓形圖中，「${labels[0]}」占全部的幾分之幾？`, fig: fig.pie(labels, pc), ...mc(frac(pc[0], 100), [F(pc[0], 10), frac(pc[1], 100), frac(100 - pc[0], 100)]), exp: `${pc[0]}% = ${F(pc[0], 100)} = ${frac(pc[0], 100)}。` };
      },
    ] },
  ];

  /* ---------- 修正少數不合理的生成 ---------- */
  function valid(o) {
    if (!o || !o.opts || o.opts.length !== 4) return false;
    if (o.ans < 0) return false;
    if (new Set(o.opts).size !== 4) return false;
    if (o.opts.some((x) => /以上皆非/.test(x) || /\d\.\d{4,}/.test(x))) return false;
    if (o.opts.some((x) => /NaN|undefined|Infinity|\/0\]|−\d+ /.test(x) || /\[f:\d+\/1\]/.test(x))) return false;
    if (/NaN|undefined|Infinity/.test(o.q)) return false;
    return true;
  }

  /* ---------- 產生每年級 275 題 ---------- */
  const PER_GRADE = 275;
  const BANK = [];
  [3, 4, 5, 6].forEach((g) => {
    rng = mulberry32(1000 + g * 37);
    const units = U[g];
    const seen = new Set();
    let count = 0, guard = 0, ui = 0;
    const gi = units.map(() => 0);
    while (count < PER_GRADE && guard < 20000) {
      guard++;
      const u = units[ui % units.length];
      const gen = u.gens[gi[ui % units.length] % u.gens.length];
      gi[ui % units.length]++;
      ui++;
      let o;
      try { o = gen(); } catch (e) { o = null; }
      if (!valid(o)) continue;
      const key = o.q + '|' + o.opts.slice().sort().join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      count++;
      BANK.push({
        id: `M${g}-${String(count).padStart(3, '0')}`,
        subj: '數學', grade: g, domain: u.domain, unit: u.unit,
        q: o.q, opts: o.opts, ans: o.ans, fig: o.fig || '', exp: o.exp || '',
      });
    }
  });

  /* ================= 英語 ================= */
  const VOC = {
    3: [['apple', '蘋果', '🍎'], ['banana', '香蕉', '🍌'], ['cat', '貓', '🐱'], ['dog', '狗', '🐶'], ['egg', '蛋', '🥚'], ['fish', '魚', '🐟'], ['bird', '鳥', '🐦'], ['book', '書', '📕'], ['pen', '筆', '🖊️'], ['bag', '書包', '🎒'], ['red', '紅色', '🟥'], ['blue', '藍色', '🟦'], ['green', '綠色', '🟩'], ['yellow', '黃色', '🟨'], ['one', '一', '1️⃣'], ['two', '二', '2️⃣'], ['three', '三', '3️⃣'], ['four', '四', '4️⃣'], ['five', '五', '5️⃣'], ['sun', '太陽', '☀️'], ['moon', '月亮', '🌙'], ['star', '星星', '⭐'], ['ball', '球', '⚽'], ['car', '汽車', '🚗']],
    4: [['milk', '牛奶', '🥛'], ['juice', '果汁', '🧃'], ['cake', '蛋糕', '🍰'], ['rice', '飯', '🍚'], ['noodles', '麵', '🍜'], ['bear', '熊', '🐻'], ['rabbit', '兔子', '🐰'], ['monkey', '猴子', '🐵'], ['tiger', '老虎', '🐯'], ['elephant', '大象', '🐘'], ['head', '頭', '🙂'], ['hand', '手', '✋'], ['eye', '眼睛', '👁️'], ['ear', '耳朵', '👂'], ['nose', '鼻子', '👃'], ['mouth', '嘴巴', '👄'], ['six', '六', '6️⃣'], ['seven', '七', '7️⃣'], ['eight', '八', '8️⃣'], ['nine', '九', '9️⃣'], ['ten', '十', '🔟'], ['hat', '帽子', '🎩'], ['shoes', '鞋子', '👟'], ['ruler', '尺', '📏']],
    5: [['teacher', '老師', '👩‍🏫'], ['doctor', '醫生', '🧑‍⚕️'], ['farmer', '農夫', '🧑‍🌾'], ['cook', '廚師', '🧑‍🍳'], ['bus', '公車', '🚌'], ['train', '火車', '🚆'], ['bike', '腳踏車', '🚲'], ['school', '學校', '🏫'], ['park', '公園', '🏞️'], ['rainy', '下雨的', '🌧️'], ['sunny', '晴朗的', '🌞'], ['cloudy', '多雲的', '☁️'], ['windy', '有風的', '🌬️'], ['hot', '熱的', '🥵'], ['cold', '冷的', '🥶'], ['happy', '快樂的', '😄'], ['sad', '難過的', '😢'], ['tired', '累的', '😪'], ['swim', '游泳', '🏊'], ['run', '跑', '🏃'], ['sing', '唱歌', '🎤'], ['dance', '跳舞', '💃'], ['read', '閱讀', '📖'], ['draw', '畫畫', '🎨']],
    6: [['Monday', '星期一', '📅'], ['Friday', '星期五', '📅'], ['Sunday', '星期日', '📅'], ['January', '一月', '🎍'], ['December', '十二月', '🎄'], ['breakfast', '早餐', '🍳'], ['lunch', '午餐', '🍱'], ['dinner', '晚餐', '🍽️'], ['library', '圖書館', '📚'], ['hospital', '醫院', '🏥'], ['market', '市場', '🏪'], ['night market', '夜市', '🏮'], ['basketball', '籃球', '🏀'], ['baseball', '棒球', '⚾'], ['badminton', '羽毛球', '🏸'], ['piano', '鋼琴', '🎹'], ['umbrella', '雨傘', '☂️'], ['birthday', '生日', '🎂'], ['twelve', '十二', '🕛'], ['twenty', '二十', '2️⃣0️⃣'], ['fifty', '五十', '5️⃣0️⃣'], ['hundred', '一百', '💯'], ['spring', '春天', '🌸'], ['winter', '冬天', '⛄']],
  };
  const ENG_SENT = {
    3: [
      ['___ are you? — I\'m fine, thank you.', 'How', ['What', 'Who', 'Where'], '問候「你好嗎？」用 How are you?'],
      ['What\'s your name? — ___ name is Amy.', 'My', ['I', 'Me', 'Your'], '「我的」名字是 My name。'],
      ['I ___ a student.', 'am', ['is', 'are', 'be'], 'I 搭配 am。'],
      ['She ___ my sister.', 'is', ['am', 'are', 'be'], 'She 搭配 is。'],
      ['What color is it? — It\'s ___.', 'red', ['dog', 'book', 'five'], '問顏色要回答顏色。'],
      ['How many apples? — ___ apples.', 'Three', ['Red', 'Big', 'Cat'], '問數量要回答數字。'],
      ['Good ___! (早安)', 'morning', ['night', 'bye', 'name'], '早安是 Good morning。'],
      ['Nice to ___ you.', 'meet', ['see you', 'eat', 'sit'], '很高興認識你：Nice to meet you.'],
    ],
    4: [
      ['What\'s this? — ___ a tiger.', 'It\'s', ['I\'m', 'They\'re', 'He\'s'], '回答「這是什麼」用 It\'s。'],
      ['Do you like milk? — Yes, I ___.', 'do', ['am', 'is', 'like'], 'Do you…? 回答 Yes, I do.'],
      ['These ___ my shoes.', 'are', ['is', 'am', 'be'], '複數 These 搭配 are。'],
      ['I have two ___.', 'eyes', ['eye', 'a eye', 'eyees'], '兩個要用複數 eyes。'],
      ['Touch your ___. (摸摸你的鼻子)', 'nose', ['ear', 'hand', 'head'], '鼻子是 nose。'],
      ['What do you want? — I want ___ cake.', 'some', ['many', 'two a', 'an'], 'I want some cake.'],
      ['How old are you? — I\'m ___.', 'ten', ['fine', 'Amy', 'tall'], '問年齡回答數字。'],
      ['Can you swim? — No, I ___.', 'can\'t', ['don\'t', 'am not', 'isn\'t'], 'Can you…? 否定回答 No, I can\'t.'],
    ],
    5: [
      ['How\'s the weather? — It\'s ___.', 'sunny', ['happy', 'teacher', 'bus'], '問天氣回答天氣形容詞。'],
      ['What does he do? — He\'s a ___.', 'doctor', ['sunny', 'swim', 'happy'], '問職業回答職業。'],
      ['How do you go to school? — I go to school by ___.', 'bus', ['park', 'happy', 'teacher'], '交通工具：by bus。'],
      ['What are you doing? — I\'m ___.', 'reading', ['read', 'reads', 'to read'], '現在進行式：be + V-ing。'],
      ['He ___ to sing.', 'likes', ['like', 'liking', 'are like'], '第三人稱單數 likes。'],
      ['Where is the park? — It\'s ___ the school.', 'next to', ['in a', 'happy', 'by bus'], 'next to 在…旁邊。'],
      ['How are you? — I\'m ___. I want to sleep.', 'tired', ['hot', 'happy', 'sunny'], '想睡覺表示 tired。'],
      ['Let\'s go to the ___ and play.', 'park', ['doctor', 'cold', 'swim'], '去公園玩：park。'],
    ],
    6: [
      ['What day is today? — It\'s ___.', 'Friday', ['sunny', 'May', 'ten'], '問星期回答星期。'],
      ['When is your birthday? — It\'s in ___.', 'December', ['Monday', 'lunch', 'cold'], '生日在幾月：in December。'],
      ['What time is it? — It\'s ___.', 'seven o\'clock', ['Sunday', 'winter', 'seven apples'], '問時間回答幾點。'],
      ['I ___ breakfast at seven every day.', 'eat', ['eats', 'eating', 'am eat'], 'I 搭配原形動詞。'],
      ['She ___ basketball on Sundays.', 'plays', ['play', 'playing', 'is play'], '第三人稱單數加 s。'],
      ['Where are you going? — I\'m going to the ___.', 'library', ['breakfast', 'Friday', 'winter'], '地點：library。'],
      ['It\'s raining. Take your ___.', 'umbrella', ['piano', 'baseball', 'lunch'], '下雨要帶雨傘。'],
      ['How much is it? — It\'s ___ dollars.', 'fifty', ['fifteen apples', 'Friday', 'hot'], '問價錢回答數字。'],
    ],
  };
  rng = mulberry32(2024);
  let eid = 0;
  const pushE = (g, domain, unit, q, a, wrongs, exp, extra = {}) => {
    const o = mc(a, wrongs);
    if (new Set(o.opts).size !== 4) return;
    eid++;
    BANK.push({ id: `E${g}-${String(eid).padStart(3, '0')}`, subj: '英語', grade: g, domain, unit, q, opts: o.opts, ans: o.ans, fig: '', exp, ...extra });
  };
  [3, 4, 5, 6].forEach((g) => {
    eid = 0;
    const pool = VOC[g];
    const all = [].concat(...Object.values(VOC));
    pool.forEach(([w, zh, em]) => {
      const others = shuffle(pool.filter((x) => x[0] !== w));
      pushE(g, '單字', '看圖選字', `${em}　這是什麼？`, w, others.slice(0, 3).map((x) => x[0]), `${em} 是 ${w}（${zh}）。`, { say: w });
      pushE(g, '單字', '英翻中', `「${w}」的中文意思是什麼？`, zh, others.slice(3, 6).map((x) => x[1]), `${w} = ${zh}`, { say: w });
      pushE(g, '單字', '中翻英', `「${zh}」的英文是哪一個？`, w, shuffle(all.filter((x) => x[0] !== w)).slice(0, 3).map((x) => x[0]), `${zh} = ${w}`, { say: w });
      if (g <= 4) {
        const first = w[0].toLowerCase();
        const letters = shuffle('abcdefghijklmnopqrstuvwxyz'.split('').filter((c) => c !== first)).slice(0, 3);
        pushE(g, '字母與發音', '首字母', `${em}「${zh}」的英文第一個字母是？`, first, letters, `${w} 的第一個字母是 ${first}。`, { say: w });
      }
    });
    if (g === 3) {
      const L = 'ABDEFGHJLMNQRT'.split('');
      L.forEach((c) => {
        const wr = shuffle('abdefghijklmnpqrtuy'.split('').filter((x) => x !== c.toLowerCase())).slice(0, 3);
        pushE(3, '字母與發音', '大小寫配對', `大寫字母「${c}」的小寫是哪一個？`, c.toLowerCase(), wr, `${c} 的小寫是 ${c.toLowerCase()}。`, { say: c });
      });
    }
    ENG_SENT[g].forEach(([q, a, w, exp]) => pushE(g, '句型與對話', '句型填空', q, a, w, exp, { say: q.replace('___', a) }));
  });

  /* ---------- 匯出 ---------- */
  window.QBANK = {
    all: BANK,
    zhNum,
    renderText(t) {
      if (t === undefined || t === null) return '';
      const esc = String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return esc.replace(/\[f:([^/\]]+)\/([^\]]+)\]/g, '<span class="frac"><span class="fn">$1</span><span class="fd">$2</span></span>');
    },
  };
})();
