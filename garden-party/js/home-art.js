/* =========================================================
   首頁立體園遊會操場與六個攤位的小插圖
   ========================================================= */
(function () {
  'use strict';
  const A = window.ART;
  const inner = (svg) => svg.replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const rnd = (() => { let s = 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();

  /* ---------- 遠景：青山、遠方樹林與熱氣球 ---------- */
  const balloonFar = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -40 C-30 -40 -34 -6 -18 14 L-8 30 H8 L18 14 C34 -6 30 -40 0 -40z" fill="${c1}"/>
    <path d="M0 -40 C-10 -30 -10 10 -4 30 M0 -40 C10 -30 10 10 4 30" stroke="${c2}" stroke-width="5" fill="none"/><path d="M-8 30 L-6 40 M8 30 L6 40" stroke="#6d4c41" stroke-width="1.5"/><rect x="-7" y="40" width="14" height="10" rx="2" fill="#8d6e63"/></g>`;
  const far = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id="hfM1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc7a8"/><stop offset="1" stop-color="#6aa88a"/></linearGradient>
    <linearGradient id="hfM2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#77b86e"/><stop offset="1" stop-color="#4e9550"/></linearGradient></defs>
    <path d="M0 470 C120 400 220 360 330 380 C430 330 520 270 640 300 C760 250 880 230 1010 290 C1120 250 1240 280 1330 330 C1440 300 1530 330 1600 360 V900 H0Z" fill="url(#hfM1)" opacity=".9"/>
    <path d="M0 520 C160 470 300 450 420 470 C560 430 700 420 820 450 C980 420 1120 430 1260 460 C1400 440 1500 460 1600 480 V900 H0Z" fill="url(#hfM2)"/>
    ${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 49 + rnd() * 30) % 1600}" cy="${500 + rnd() * 30}" r="${16 + rnd() * 14}" fill="${['#3f8a4a', '#4f9d55', '#367a40'][i % 3]}"/>`).join('')}
    ${balloonFar(1080, 150, 0.9, '#ff7043', '#ffe082')}${balloonFar(560, 210, 0.6, '#42a5f5', '#fff59d')}</svg>`;

  /* ---------- 學校建築（招牌：后庄國小） ---------- */
  let win = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 11; c++) {
    const shine = rnd() > 0.5;
    win += `<rect x="${24 + c * 54}" y="${78 + r * 62}" width="34" height="36" rx="3" fill="${shine ? '#bfe6ff' : '#8cc9ef'}"/><path d="M${28 + c * 54} ${110 + r * 62} l14 -28 h8 l-14 28z" fill="#fff" opacity=".45"/><rect x="${24 + c * 54}" y="${94 + r * 62}" width="34" height="2" fill="#6a8fa8" opacity=".5"/>`;
  }
  const tree = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="0" width="12" height="70" fill="#6d4c33"/><circle cx="0" cy="-20" r="52" fill="${c2}"/><circle cx="-34" cy="6" r="38" fill="${c2}"/><circle cx="34" cy="4" r="40" fill="${c2}"/><circle cx="-10" cy="-34" r="34" fill="${c1}"/><circle cx="24" cy="-12" r="28" fill="${c1}" opacity=".8"/></g>`;
  // 后庄特色樹：藍花楹（紫藍色花海）與臘腸樹（垂掛金黃花串）
  const jacaranda = (x, y, s) => {
    let dots = '';
    for (let i = 0; i < 26; i++) dots += `<circle cx="${-60 + rnd() * 120}" cy="${-70 + rnd() * 90}" r="${3 + rnd() * 3}" fill="${['#d1c4e9', '#b39ddb', '#ede7f6'][i % 3]}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 70 L-4 0 Q-30 -20 -40 -30 M-4 0 Q20 -20 34 -36 M-2 10 L2 -50" stroke="#5d4037" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="0" cy="-30" r="54" fill="#8e70d0"/><circle cx="-40" cy="-4" r="38" fill="#7e57c2"/><circle cx="40" cy="-6" r="40" fill="#9575cd"/><circle cx="-14" cy="-52" r="34" fill="#a283e0"/><circle cx="24" cy="-40" r="28" fill="#b39ddb" opacity=".85"/>${dots}</g>`;
  };
  const goldenShower = (x, y, s) => {
    let chains = '';
    for (let i = 0; i < 11; i++) {
      const cx = -66 + i * 13 + rnd() * 6, cy = -10 + rnd() * 26, len = 4 + Math.floor(rnd() * 4);
      for (let k = 0; k < len; k++) chains += `<circle cx="${cx + (k % 2 ? 2 : -2)}" cy="${cy + k * 9}" r="${6 - k * 0.6}" fill="${k % 2 ? '#fdd835' : '#ffeb3b'}" stroke="#f9a825" stroke-width="1"/>`;
    }
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="0" width="12" height="70" fill="#6d4c33"/>
      <circle cx="0" cy="-30" r="50" fill="#5aa83f"/><circle cx="-38" cy="-8" r="34" fill="#4e9a37"/><circle cx="38" cy="-8" r="36" fill="#62b346"/>${chains}
      <rect x="44" y="0" width="6" height="56" rx="3" fill="#5d4037"/><rect x="-52" y="4" width="6" height="48" rx="3" fill="#5d4037"/></g>`;
  };
  const school = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id="hsWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3df"/><stop offset="1" stop-color="#f2d2a8"/></linearGradient>
    <linearGradient id="hsSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2b98a"/><stop offset="1" stop-color="#c99a6c"/></linearGradient></defs>
    ${jacaranda(130, 400, 1.8)}${goldenShower(470, 420, 1.7)}${jacaranda(700, 300, 1.2)}${goldenShower(1460, 290, 1.3)}
    <g transform="translate(770 90)">
      <polygon points="620,40 680,70 680,330 620,330" fill="url(#hsSide)"/>
      <rect x="0" y="40" width="620" height="300" fill="url(#hsWall)"/>
      ${[0, 1, 2, 3].map((r) => `<rect x="0" y="${120 + r * 62}" width="620" height="8" fill="#e07a4f" opacity=".75"/>`).join('')}
      <rect x="-12" y="28" width="644" height="18" rx="3" fill="#c0603a"/><polygon points="632,28 692,58 692,72 632,46" fill="#9c4a2a"/>
      ${win}
      <g transform="translate(310 6)"><rect x="-120" y="-30" width="240" height="64" rx="8" fill="#fffdf5" stroke="#c0603a" stroke-width="6"/><rect x="-120" y="22" width="240" height="12" rx="4" fill="#f4d9b8"/>
        <text x="0" y="18" text-anchor="middle" font-size="42" font-weight="900" fill="#b3261e" letter-spacing="10">后庄國小</text></g>
    </g>
    ${goldenShower(560, 380, 0.9)}${jacaranda(1560, 360, 1)}</svg>`;

  /* ---------- 三角彩旗串（HTML 旗子，隨風擺動） ---------- */
  const lights = () => {
    const wires = [[[0, 3], [24, 19], [50, 5]], [[50, 5], [76, 20], [100, 3]], [[0, 13], [18, 30], [38, 22]], [[62, 21], [84, 33], [100, 15]]];
    const bez = (a, b, c, t) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]];
    let path = '', flags = '';
    const cols = ['#e53935', '#ffca28', '#1e88e5', '#43a047', '#ec407a', '#ff7043', '#8e24aa'];
    wires.forEach(([a, b, c], w) => {
      path += `M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${c[0]} ${c[1]} `;
      const n = w < 2 ? 11 : 8;
      for (let i = 0; i < n; i++) { const [x, y] = bez(a, b, c, (i + 0.5) / n); flags += `<i style="left:${x}%;top:${y}%;--c:${cols[(i + w * 2) % cols.length]};animation-delay:${-(i % 5) * 0.5}s;--z:${w < 2 ? 1 : 0.8}"></i>`; }
    });
    return `<svg class="hl-wire" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${path}" stroke="#6d4c41" stroke-width="1.4" fill="none" vector-effect="non-scaling-stroke"/></svg>${flags}`;
  };

  /* ---------- 近景：操場、班級帳篷攤位、人潮 ---------- */
  let field = '';
  for (let x = -1600; x <= 3200; x += 150) field += `<line x1="${800 + (x - 800) * 0.42}" y1="560" x2="${x}" y2="900" stroke="#fff" stroke-width="2" opacity=".18"/>`;
  [575, 598, 628, 668, 720, 790, 880].forEach((y) => { field += `<line x1="0" y1="${y}" x2="1600" y2="${y}" stroke="#fff" stroke-width="3" opacity=".35"/>`; });
  const person = (x, y, s, c, h) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="-92" r="15" fill="#f5c9a0"/><path d="M-15 -98 q15 -18 30 0 q-15 -8 -30 0z" fill="${h}"/><path d="M-22 -72 Q0 -82 22 -72 L28 -10 H-28Z" fill="${c}"/><rect x="-18" y="-12" width="14" height="50" rx="6" fill="#3949ab"/><rect x="4" y="-12" width="14" height="50" rx="6" fill="#3949ab"/></g>`;
  const tent = (x, y, w, name, c, food) => {
    let scallop = '';
    const k = 8;
    for (let i = 0; i < k; i++) scallop += `<path d="M${(i * w) / k} 52 h${w / k} q${-w / (2 * k)} 18 ${-w / k} 0z" fill="${i % 2 ? '#fff' : c}"/>`;
    return `<g transform="translate(${x} ${y})">
      <rect x="6" y="40" width="9" height="250" fill="#b0bec5"/><rect x="${w - 15}" y="40" width="9" height="250" fill="#b0bec5"/>
      <rect x="0" y="190" width="${w}" height="120" rx="4" fill="#fff" stroke="#cfd8dc" stroke-width="3"/><rect x="0" y="190" width="${w}" height="22" fill="${c}" opacity=".85"/>${food}
      <path d="M-12 52 L${w / 2} -26 L${w + 12} 52z" fill="${c}"/><path d="M${w / 2} -26 L${w * 0.3} 52 h${w * 0.4}z" fill="#fff" opacity=".9"/>
      ${scallop}
      <rect x="${w / 2 - 70}" y="80" width="140" height="46" rx="8" fill="#fffde7" stroke="${c}" stroke-width="5"/><text x="${w / 2}" y="114" text-anchor="middle" font-size="30" font-weight="900" fill="#b3261e">${name}</text></g>`;
  };
  const street = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>
    <linearGradient id="hpv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc26a"/><stop offset=".4" stop-color="#5fae55"/><stop offset="1" stop-color="#4b9a46"/></linearGradient>
    <linearGradient id="htrk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9714f"/><stop offset="1" stop-color="#c65a3a"/></linearGradient>
    <filter id="hblur"><feGaussianBlur stdDeviation="1.6"/></filter></defs>
    <rect x="0" y="555" width="1600" height="345" fill="url(#hpv)"/>
    <path d="M0 600 C400 580 1200 580 1600 600 V680 C1200 655 400 655 0 680z" fill="url(#htrk)"/>
    <path d="M0 620 C400 602 1200 602 1600 620 M0 640 C400 622 1200 622 1600 640 M0 660 C400 640 1200 640 1600 660" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>
    ${field}
    <g filter="url(#hblur)" opacity=".9">${person(330, 600, 0.9, '#ff7043', '#3e2723')}${person(400, 610, 1, '#29b6f6', '#5d4037')}${person(470, 596, 0.85, '#ffca28', '#3e2723')}${person(560, 606, 0.95, '#66bb6a', '#4e342e')}${person(640, 598, 0.85, '#ec407a', '#3e2723')}</g>
    ${tent(250, 330, 250, '棉花糖', '#1e88e5', '<circle cx="80" cy="180" r="16" fill="#f8bbd0"/><circle cx="125" cy="176" r="18" fill="#b3e5fc"/><circle cx="170" cy="180" r="16" fill="#fff59d"/>')}
    ${tent(-40, 300, 300, '烤香腸', '#e53935', '<rect x="60" y="172" width="60" height="16" rx="8" fill="#c0392b"/><rect x="130" y="170" width="60" height="18" rx="8" fill="#d35400"/><rect x="200" y="172" width="50" height="16" rx="8" fill="#a93226"/>')}
    <ellipse cx="200" cy="660" rx="260" ry="40" fill="#2e6b2f" opacity=".2"/><ellipse cx="420" cy="676" rx="200" ry="34" fill="#2e6b2f" opacity=".18"/></svg>`;

  /* ---------- 前景：葉子（離鏡頭最近，略模糊） ---------- */
  const leafC = (x, y, r, s, c) => `<ellipse cx="${x}" cy="${y}" rx="${46 * s}" ry="${16 * s}" transform="rotate(${r} ${x} ${y})" fill="${c}"/>`;
  let lv = '';
  [[40, 860, -30, 1.4], [110, 880, -60, 1.2], [20, 800, 10, 1.1], [170, 900, -80, 1.3], [80, 940, -20, 1.5], [1560, 860, 210, 1.4], [1500, 900, 240, 1.2], [1590, 790, 190, 1.1], [30, 30, 30, 1.1], [90, 10, 60, 1], [10, 90, -10, 1.2]].forEach(([x, y, r, s], i) => { lv += leafC(x, y, r, s, ['#2f6b2c', '#3f8a35', '#24561f'][i % 3]); });
  // 前景改成藍花楹花團（左上、左下）與垂下的臘腸樹花串（右上）
  lv = '';
  const purple = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${['#8e70d0', '#7e57c2', '#a283e0', '#b39ddb'][Math.floor(rnd() * 4)]}"/>`;
  [[30, 40, 60], [110, 10, 50], [0, 120, 46], [60, 880, 56], [150, 900, 44], [0, 820, 40]].forEach(([x, y, r]) => { lv += purple(x, y, r); for (let i = 0; i < 8; i++) lv += purple(x - r + rnd() * 2 * r, y - r + rnd() * 2 * r, 6 + rnd() * 8); });
  [[1480, 0], [1530, 0], [1575, 0], [1430, 0]].forEach(([x, y], j) => { const n = 7 + j % 3; for (let k = 0; k < n; k++) lv += `<circle cx="${x + (k % 2 ? 5 : -5)}" cy="${y + 20 + k * 22}" r="${14 - k}" fill="${k % 2 ? '#fdd835' : '#ffeb3b'}" stroke="#f9a825" stroke-width="2"/>`; });
  lv += `<path d="M1380 -10 Q1500 30 1620 10" stroke="#5d4037" stroke-width="14" fill="none"/>`;
  [[1500, 880, 20], [1560, 860, 0], [1590, 900, -20]].forEach(([x, y, r]) => { lv += `<ellipse cx="${x}" cy="${y}" rx="40" ry="16" transform="rotate(${r} ${x} ${y})" fill="#4e9a37"/>`; });
  const leaves = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${lv}</svg>`;

  A.home = { far, school, lights, street, leaves };

  /* =========================================================
     攤位插圖（200 × 100）
     ========================================================= */
  const holeMini = (x, y, s, v) => `<g transform="translate(${x} ${y}) scale(${s})"><g transform="translate(-100 -35)">${inner(A.holeBack)}</g>
    <g class="mole-mini" transform="translate(-36 -56) scale(.6)">${inner(A.mole3d(v))}</g><g transform="translate(-100 -35)">${inner(A.holeLip)}</g></g>`;
  const bottle = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="16" ry="4" fill="#000" opacity=".3"/>${inner(A.bottle3d(c1, c2))}</g>`;
  A.booth = {
    mole: () => `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="boM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7d2a"/><stop offset=".3" stop-color="#8acb4f"/><stop offset="1" stop-color="#5c9a31"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#boM)"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${i * 15} 26 l7 -9 l7 9 v-2 h-14z" fill="#b97b44"/><rect x="${i * 15}" y="0" width="13" height="26" fill="${i % 2 ? '#a06a3a' : '#c08a52'}"/>`).join('')}
      <rect x="0" y="22" width="200" height="6" fill="#2f5d1d" opacity=".5"/>
      ${holeMini(42, 80, 0.36, 2)}${holeMini(100, 74, 0.36, 1)}${holeMini(158, 80, 0.36, 3)}
      <g transform="translate(18 10) rotate(-30)"><rect x="10" y="10" width="7" height="44" rx="3" fill="#c48d55"/><rect x="0" y="0" width="28" height="16" rx="4" fill="#e53935"/><rect x="0" y="0" width="5" height="16" fill="#ffd54f"/><rect x="23" y="0" width="5" height="16" fill="#ffd54f"/></g>
      <path d="M64 30 l4 -8 M72 34 l8 -4 M136 30 l-4 -8 M128 34 l-8 -4" stroke="#fff59d" stroke-width="3" stroke-linecap="round"/></svg>`,
    ring: () => `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="boR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1da"/><stop offset="1" stop-color="#f2cfa0"/></linearGradient><linearGradient id="boRt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a066"/><stop offset="1" stop-color="#9c6532"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#boR)"/>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 20}" y="0" width="10" height="100" fill="#e9b987" opacity=".35"/>`).join('')}
      <polygon points="18,60 182,60 200,100 0,100" fill="url(#boRt)"/><rect x="18" y="58" width="164" height="4" fill="#f3c48d"/>
      ${bottle(62, 72, 0.42, '#4fc3f7', '#0277bd')}${bottle(100, 70, 0.46, '#ffca28', '#f57f17')}${bottle(140, 72, 0.42, '#f48fb1', '#ad1457')}
      <ellipse cx="45" cy="88" rx="17" ry="6" fill="none" stroke="#e53935" stroke-width="5"/><ellipse cx="100" cy="92" rx="17" ry="6" fill="none" stroke="#1e88e5" stroke-width="5"/><ellipse cx="155" cy="88" rx="17" ry="6" fill="none" stroke="#fdd835" stroke-width="5"/>
      <ellipse cx="45" cy="86.5" rx="17" ry="6" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/><ellipse cx="100" cy="90.5" rx="17" ry="6" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/><ellipse cx="155" cy="86.5" rx="17" ry="6" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/></svg>`,
    hoop: () => `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="boH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3c8c"/><stop offset="1" stop-color="#3b6fd6"/></linearGradient><linearGradient id="boHf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a4b"/><stop offset="1" stop-color="#8d5527"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#boH)"/><polygon points="0,0 34,14 34,70 0,100" fill="#2b55b8"/><polygon points="200,0 166,14 166,70 200,100" fill="#2b55b8"/>
      <polygon points="34,70 166,70 200,100 0,100" fill="url(#boHf)"/>${Array.from({ length: 7 }, (_, i) => `<line x1="${34 + i * 22}" y1="70" x2="${i * 33.3}" y2="100" stroke="#6d3f18" opacity=".4"/>`).join('')}
      <rect x="62" y="10" width="76" height="46" rx="4" fill="#e8f4ff" stroke="#fff" stroke-width="3"/><rect x="85" y="26" width="30" height="20" fill="none" stroke="#e53935" stroke-width="3"/>
      <ellipse cx="100" cy="50" rx="17" ry="4.5" fill="none" stroke="#ff6d00" stroke-width="3.5"/><path d="M84 51 l5 22 h22 l5 -22" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M90 52 l4 21 M100 53 v20 M110 52 l-4 21 M86 60 h28 M88 67 h24" stroke="#fff" stroke-width="1.1" opacity=".85"/>
      <circle cx="152" cy="80" r="12" fill="#ef6c00"/><path d="M140 80 h24 M152 68 v24 M144 71 q8 9 0 18 M160 71 q-8 9 0 18" stroke="#5a2600" stroke-width="1.6" fill="none"/><circle cx="148" cy="75" r="3.5" fill="#fff" opacity=".45"/></svg>`,
    balloon: () => `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="boB" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#5b3fb0"/><stop offset="1" stop-color="#2a1a6a"/></radialGradient>${['ff5252:b71c1c', 'ffd740:ff8f00', '40c4ff:01579b'].map((p, i) => { const [a, b] = p.split(':'); return `<radialGradient id="boBl${i}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#${a}"/><stop offset="1" stop-color="#${b}"/></radialGradient>`; }).join('')}</defs>
      <rect width="200" height="100" fill="url(#boB)"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i % 10) * 20 + 10}" cy="${Math.floor(i / 10) * 25 + 12}" r="2" fill="#fff" opacity=".12"/>`).join('')}
      ${[[50, 44, 0], [100, 38, 1]].map(([x, y, i]) => `<g transform="translate(${x} ${y})"><ellipse cx="4" cy="6" rx="22" ry="27" fill="#000" opacity=".25"/><path d="M0 -30 C-22 -30 -26 -4 -16 12 C-9 22 -3 26 0 27 C3 26 9 22 16 12 C26 -4 22 -30 0 -30z" fill="url(#boBl${i})"/><path d="M-3 27 h6 l-3 5z" fill="#7a1f1f"/><path d="M0 32 q-5 8 0 12 q5 4 0 12" stroke="#ddd" stroke-width="1.2" fill="none"/></g>`).join('')}
      <g transform="translate(152 44)"><circle r="26" fill="url(#boBl2)"/><circle r="17" fill="none" stroke="#fff" stroke-width="3"/><circle r="8" fill="none" stroke="#fff" stroke-width="3"/><circle r="3" fill="#fff"/></g>
      <path d="M78 20 l6 -6 M124 20 l-5 -6 M176 18 l5 -6" stroke="#fff59d" stroke-width="3" stroke-linecap="round"/></svg>`,
    fish: () => `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="boF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe0ff"/><stop offset=".25" stop-color="#29b6f6"/><stop offset="1" stop-color="#0d47a1"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#boF)"/><path d="M0 14 q25 -6 50 0 t50 0 t50 0 t50 0 V0 H0z" fill="#b3ecff" opacity=".7"/>
      <path d="M30 14 l20 86 M80 14 l10 86 M130 14 l-6 86" stroke="#fff" stroke-width="8" opacity=".08"/>
      ${inner(A.fish('#ff7043', '#bf360c', 0)).replace(/^/, '<g transform="translate(18 48) scale(.42)">')}</g>
      <g transform="translate(92 62) scale(.38)">${inner(A.fish('#64b5f6', '#1565c0', 1))}</g><g transform="translate(140 36) scale(.34) translate(140 0) scale(-1 1)">${inner(A.fish('#f48fb1', '#ad1457', 0))}</g>
      <rect x="0" y="88" width="200" height="12" fill="#e0c28a"/><circle cx="30" cy="90" r="4" fill="#fff" opacity=".5"/><circle cx="170" cy="92" r="5" fill="#ffccbc"/>
      <g transform="translate(150 4) rotate(25)"><rect x="-2" y="0" width="5" height="40" rx="2" fill="#a1887f"/><ellipse cx="0" cy="50" rx="15" ry="12" fill="rgba(255,255,255,.35)" stroke="#e53935" stroke-width="3"/></g>
      <circle cx="60" cy="30" r="3" fill="none" stroke="#fff" opacity=".7"/><circle cx="66" cy="22" r="2" fill="none" stroke="#fff" opacity=".7"/></svg>`,
    claw: () => `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="boC" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#ffd1e8"/><stop offset="1" stop-color="#d36aa8"/></radialGradient><linearGradient id="boCm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#90a4ae"/><stop offset=".5" stop-color="#eceff1"/><stop offset="1" stop-color="#78909c"/></linearGradient></defs>
      <rect width="200" height="100" fill="url(#boC)"/><polygon points="0,0 24,10 24,78 0,100" fill="#c25596" opacity=".6"/><polygon points="200,0 176,10 176,78 200,100" fill="#c25596" opacity=".6"/>
      ${Array.from({ length: 9 }, (_, i) => `<circle cx="${30 + i * 18}" cy="6" r="3" fill="${i % 2 ? '#fff59d' : '#ff80ab'}"/>`).join('')}
      <rect x="20" y="10" width="160" height="4" fill="#78909c"/><rect x="98" y="12" width="4" height="22" fill="#90a4ae"/><rect x="88" y="32" width="24" height="10" rx="3" fill="url(#boCm)"/>
      <path d="M90 42 q-8 10 -2 20 M110 42 q8 10 2 20 M100 42 v18" stroke="url(#boCm)" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="100" cy="96" rx="100" ry="12" fill="#b04a8a"/>
      <text x="50" y="92" font-size="30" text-anchor="middle">🐰</text><text x="100" y="96" font-size="36" text-anchor="middle">🧸</text><text x="152" y="92" font-size="28" text-anchor="middle">🐥</text>
      <rect x="0" y="0" width="200" height="100" fill="url(#boCm)" opacity=".06"/><path d="M30 0 l-12 100 M44 0 l-12 100" stroke="#fff" stroke-width="5" opacity=".2"/></svg>`,
  };
})();
