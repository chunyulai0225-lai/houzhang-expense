/* =========================================================
   美術素材：全部以 SVG 向量繪製（清晰、載入快）
   ========================================================= */
(function () {
  'use strict';
  const A = {};

  /* ---------- 吉祥物：柴犬「阿佳」 ---------- */
  A.mascot = (mood = 'happy') => {
    const eyes = mood === 'sad'
      ? `<path d="M78 98 q8 6 16 0" stroke="#3e2723" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M126 98 q8 6 16 0" stroke="#3e2723" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : mood === 'wow'
      ? `<circle cx="86" cy="96" r="9" fill="#3e2723"/><circle cx="134" cy="96" r="9" fill="#3e2723"/><circle cx="89" cy="92" r="3.5" fill="#fff"/><circle cx="137" cy="92" r="3.5" fill="#fff"/>`
      : `<path d="M76 100 q10 -14 20 0" stroke="#3e2723" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M124 100 q10 -14 20 0" stroke="#3e2723" stroke-width="6" fill="none" stroke-linecap="round"/>`;
    const mouth = mood === 'sad'
      ? `<path d="M100 132 q10 -8 20 0" stroke="#3e2723" stroke-width="4" fill="none" stroke-linecap="round"/>`
      : `<path d="M98 124 q12 18 24 0" fill="#e57373" stroke="#3e2723" stroke-width="4" stroke-linejoin="round"/>`;
    return `<svg viewBox="0 0 220 250" xmlns="http://www.w3.org/2000/svg" class="mascot-svg">
      <defs>
        <radialGradient id="mfur" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#ffb74d"/><stop offset="1" stop-color="#ef8a2e"/></radialGradient>
        <linearGradient id="mhap" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3f7ae0"/><stop offset="1" stop-color="#2451a8"/></linearGradient>
      </defs>
      <!-- 身體 + 法被 -->
      <path d="M50 250 q0 -80 60 -86 q60 6 60 86z" fill="url(#mhap)"/>
      <path d="M110 168 l-26 82 h18 l8 -50 l8 50 h18z" fill="#fff8e1"/>
      <path d="M58 200 q10 -6 20 0 q10 6 20 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
      <path d="M124 214 q10 -6 20 0 q10 6 20 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
      <!-- 頭 -->
      <path d="M34 54 L48 6 L92 40z" fill="#ef8a2e" stroke="#c46a1b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M186 54 L172 6 L128 40z" fill="#ef8a2e" stroke="#c46a1b" stroke-width="3" stroke-linejoin="round"/>
      <path d="M48 46 L52 20 L76 40z" fill="#ffd7b0"/><path d="M172 46 L168 20 L144 40z" fill="#ffd7b0"/>
      <ellipse cx="110" cy="100" rx="82" ry="70" fill="url(#mfur)" stroke="#c46a1b" stroke-width="3"/>
      <path d="M44 118 q20 50 66 50 q46 0 66 -50 q-20 -20 -66 -18 q-46 -2 -66 18z" fill="#fff6e8"/>
      <ellipse cx="110" cy="116" rx="13" ry="9" fill="#3e2723"/>
      <ellipse cx="106" cy="113" rx="4" ry="2.5" fill="#fff" opacity=".7"/>
      ${eyes}${mouth}
      <ellipse cx="62" cy="124" rx="13" ry="8" fill="#ff8a80" opacity=".55"/>
      <ellipse cx="158" cy="124" rx="13" ry="8" fill="#ff8a80" opacity=".55"/>
      <!-- 頭巾 -->
      <path d="M32 74 q78 -34 156 0 l-4 16 q-74 -30 -148 0z" fill="#e53935" stroke="#b71c1c" stroke-width="2"/>
      <circle cx="110" cy="62" r="11" fill="#fff"/><text x="110" y="67" font-size="13" font-weight="900" text-anchor="middle" fill="#e53935">佳</text>
      <path d="M186 78 l20 -10 l-4 18z M186 80 l18 12 l-18 4z" fill="#e53935"/>
      <!-- 扇子 -->
      <g transform="translate(150 150) rotate(18)">
        <rect x="-3" y="20" width="6" height="40" rx="3" fill="#8d6e63"/>
        <circle cx="0" cy="0" r="30" fill="#ffca28" stroke="#e65100" stroke-width="3"/>
        <text x="0" y="-3" font-size="14" font-weight="900" text-anchor="middle" fill="#bf360c">學扶</text>
        <text x="0" y="14" font-size="11" font-weight="900" text-anchor="middle" fill="#bf360c">加油</text>
      </g>
      <ellipse cx="150" cy="178" rx="14" ry="12" fill="#ffd7b0" stroke="#c46a1b" stroke-width="2"/>
    </svg>`;
  };

  /* ---------- 首頁遊戲小圖 ---------- */
  A.icon = {
    mole: `<svg viewBox="0 0 120 110"><ellipse cx="60" cy="92" rx="50" ry="14" fill="#5d4037"/><ellipse cx="60" cy="88" rx="40" ry="10" fill="#3e2723"/>
      <path d="M30 90 q0 -56 30 -56 q30 0 30 56z" fill="#a1887f" stroke="#6d4c41" stroke-width="3"/><ellipse cx="60" cy="74" rx="18" ry="12" fill="#d7ccc8"/>
      <circle cx="50" cy="58" r="4" fill="#3e2723"/><circle cx="70" cy="58" r="4" fill="#3e2723"/><ellipse cx="60" cy="68" rx="6" ry="4" fill="#f06292"/>
      <path d="M36 30 h30 v-14 h-30z" fill="#e53935" transform="rotate(-25 50 22)"/><rect x="58" y="8" width="6" height="40" rx="3" fill="#8d6e63" transform="rotate(35 60 30)"/>
      <path d="M22 22 h36 v-16 h-36z" rx="4" fill="#ff7043" stroke="#bf360c" stroke-width="2" transform="rotate(-30 40 14)"/></svg>`,
    ring: `<svg viewBox="0 0 120 110"><rect x="10" y="80" width="100" height="22" rx="6" fill="#8d6e63"/>
      <path d="M30 80 v-30 q0 -8 6 -10 v-10 h8 v10 q6 2 6 10 v30z" fill="#4fc3f7" stroke="#0277bd" stroke-width="2"/>
      <path d="M58 80 v-38 q0 -8 6 -10 v-12 h8 v12 q6 2 6 10 v38z" fill="#ef5350" stroke="#b71c1c" stroke-width="2"/>
      <path d="M86 80 v-28 q0 -8 5 -9 v-9 h7 v9 q5 1 5 9 v28z" fill="#ffca28" stroke="#f57f17" stroke-width="2"/>
      <ellipse cx="68" cy="52" rx="22" ry="7" fill="none" stroke="#e91e63" stroke-width="6"/><ellipse cx="40" cy="20" rx="18" ry="6" fill="none" stroke="#ffeb3b" stroke-width="6" transform="rotate(-15 40 20)"/></svg>`,
    hoop: `<svg viewBox="0 0 120 110"><rect x="18" y="8" width="84" height="56" rx="8" fill="#fff" stroke="#1e88e5" stroke-width="4"/><rect x="44" y="30" width="32" height="22" fill="none" stroke="#e53935" stroke-width="3"/>
      <ellipse cx="60" cy="58" rx="20" ry="5" fill="none" stroke="#ff6d00" stroke-width="4"/><path d="M42 58 l6 22 h24 l6 -22" fill="none" stroke="#eee" stroke-width="2"/><path d="M48 60 l4 20 M56 60 l2 20 M64 60 l-2 20 M72 60 l-4 20" stroke="#ddd" stroke-width="1.5"/>
      <circle cx="88" cy="88" r="16" fill="#ff7043" stroke="#bf360c" stroke-width="2"/><path d="M72 88 h32 M88 72 v32 M77 77 q11 11 0 22 M99 77 q-11 11 0 22" stroke="#4e342e" stroke-width="1.8" fill="none"/></svg>`,
    balloon: `<svg viewBox="0 0 120 110"><path d="M30 60 q-20 -26 0 -46 q20 -10 28 10 q4 22 -28 36z" fill="#ef5350"/><path d="M30 60 l2 44" stroke="#9e9e9e"/>
      <ellipse cx="62" cy="38" rx="18" ry="22" fill="#42a5f5"/><path d="M62 60 l-2 44" stroke="#9e9e9e"/><ellipse cx="92" cy="48" rx="16" ry="20" fill="#ffca28"/><path d="M92 68 l2 36" stroke="#9e9e9e"/>
      <ellipse cx="56" cy="30" rx="5" ry="8" fill="#fff" opacity=".5"/><ellipse cx="86" cy="42" rx="4" ry="7" fill="#fff" opacity=".5"/>
      <path d="M14 100 l30 -20" stroke="#5d4037" stroke-width="3"/><path d="M44 80 l8 -4 l-4 8z" fill="#5d4037"/></svg>`,
    fish: `<svg viewBox="0 0 120 110"><ellipse cx="60" cy="74" rx="54" ry="28" fill="#4fc3f7" stroke="#0277bd" stroke-width="3"/><ellipse cx="60" cy="72" rx="46" ry="20" fill="#81d4fa"/>
      <g transform="translate(44 72)"><ellipse rx="16" ry="9" fill="#ff7043"/><path d="M14 0 l12 -8 v16z" fill="#ff7043"/><circle cx="-8" cy="-2" r="2.5" fill="#222"/></g>
      <g transform="translate(80 80) scale(-0.8 0.8)"><ellipse rx="16" ry="9" fill="#ffd54f"/><path d="M14 0 l12 -8 v16z" fill="#ffd54f"/><circle cx="-8" cy="-2" r="2.5" fill="#222"/></g>
      <circle cx="84" cy="30" r="16" fill="none" stroke="#e53935" stroke-width="4"/><path d="M72 32 l8 12 M80 18 l6 26 M92 22 l-6 22" stroke="#fff" stroke-width="1.5"/><rect x="94" y="0" width="6" height="34" rx="3" fill="#8d6e63" transform="rotate(30 97 17)"/></svg>`,
    claw: `<svg viewBox="0 0 120 110"><rect x="16" y="4" width="88" height="100" rx="10" fill="#f48fb1" stroke="#ad1457" stroke-width="3"/><rect x="24" y="16" width="72" height="60" rx="4" fill="#e1f5fe"/>
      <rect x="58" y="16" width="4" height="18" fill="#9e9e9e"/><path d="M52 34 h16 l6 12 M52 34 l-6 12" stroke="#757575" stroke-width="3" fill="none"/>
      <circle cx="40" cy="66" r="10" fill="#ffcc80"/><circle cx="62" cy="68" r="9" fill="#a5d6a7"/><circle cx="80" cy="66" r="10" fill="#ce93d8"/><circle cx="37" cy="64" r="1.6"/><circle cx="43" cy="64" r="1.6"/>
      <rect x="28" y="84" width="20" height="10" rx="3" fill="#ad1457"/><circle cx="80" cy="89" r="6" fill="#ffeb3b" stroke="#f57f17"/></svg>`,
  };

  /* ---------- 遊戲場景角色 ---------- */
  A.mole = (variant = 0) => {
    const furs = [['#b08968', '#7f5539'], ['#c9a27e', '#8a6a4b'], ['#a68a64', '#6f5a3c']];
    const [f1, f2] = furs[variant % 3];
    const acc = [
      '',
      `<path d="M30 30 q30 -26 60 0 z" fill="#ffca28" stroke="#f57f17" stroke-width="2"/><rect x="26" y="28" width="68" height="7" rx="3" fill="#f57f17"/>`,
      `<rect x="34" y="44" width="22" height="13" rx="5" fill="#212121"/><rect x="64" y="44" width="22" height="13" rx="5" fill="#212121"/><rect x="54" y="47" width="12" height="3" fill="#212121"/>`,
    ][variant % 3];
    return `<svg viewBox="0 0 120 110" class="mole-svg"><defs><radialGradient id="mg${variant}" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="${f1}"/><stop offset="1" stop-color="${f2}"/></radialGradient></defs>
      <path d="M14 110 q0 -96 46 -96 q46 0 46 96z" fill="url(#mg${variant})"/>
      <ellipse cx="60" cy="74" rx="24" ry="17" fill="#f1dcc4"/>
      <circle cx="45" cy="52" r="5.5" fill="#2b1d14"/><circle cx="75" cy="52" r="5.5" fill="#2b1d14"/><circle cx="47" cy="50" r="2" fill="#fff"/><circle cx="77" cy="50" r="2" fill="#fff"/>
      <ellipse cx="60" cy="66" rx="8" ry="5.5" fill="#e76f92"/><path d="M54 76 q6 6 12 0" stroke="#5d4037" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="36" cy="66" rx="7" ry="4" fill="#ff8a80" opacity=".5"/><ellipse cx="84" cy="66" rx="7" ry="4" fill="#ff8a80" opacity=".5"/>
      <path d="M18 100 q-6 -14 8 -14 q10 2 8 14 M102 100 q6 -14 -8 -14 q-10 2 -8 14" fill="#f1dcc4"/>
      ${acc}</svg>`;
  };
  A.hammer = `<svg viewBox="0 0 100 100"><rect x="44" y="30" width="12" height="66" rx="6" fill="#a1887f" stroke="#5d4037" stroke-width="2"/>
    <rect x="12" y="6" width="76" height="36" rx="12" fill="#ef5350" stroke="#b71c1c" stroke-width="3"/><rect x="12" y="6" width="14" height="36" rx="6" fill="#ffca28"/><rect x="74" y="6" width="14" height="36" rx="6" fill="#ffca28"/>
    <rect x="30" y="12" width="40" height="6" rx="3" fill="#fff" opacity=".45"/></svg>`;
  A.bottle = (c1, c2) => `<svg viewBox="0 0 60 130"><path d="M22 4 h16 v28 q14 10 14 30 v58 q0 8 -8 8 h-28 q-8 0 -8 -8 v-58 q0 -20 14 -30z" fill="${c1}" stroke="${c2}" stroke-width="3"/>
    <rect x="20" y="0" width="20" height="10" rx="3" fill="${c2}"/><rect x="14" y="40" width="8" height="70" rx="4" fill="#fff" opacity=".35"/></svg>`;
  A.ring = (c) => `<svg viewBox="0 0 100 40"><ellipse cx="50" cy="20" rx="44" ry="15" fill="none" stroke="${c}" stroke-width="8"/><ellipse cx="50" cy="17" rx="44" ry="15" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/></svg>`;
  A.hoop = `<svg viewBox="0 0 140 150"><rect x="6" y="4" width="128" height="86" rx="8" fill="#fff" stroke="#1e88e5" stroke-width="5"/><rect x="44" y="34" width="52" height="38" fill="none" stroke="#e53935" stroke-width="4"/>
    <ellipse cx="70" cy="86" rx="34" ry="8" fill="none" stroke="#ff6d00" stroke-width="6"/><path d="M38 88 l10 52 h44 l10 -52" fill="rgba(255,255,255,.25)" stroke="#fafafa" stroke-width="2.5"/>
    <path d="M48 90 l8 50 M60 92 l2 48 M80 92 l-2 48 M92 90 l-8 50 M42 108 h56 M46 124 h48" stroke="#eceff1" stroke-width="2"/></svg>`;
  A.ball = `<svg viewBox="0 0 60 60"><defs><radialGradient id="bb" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#ffab73"/><stop offset="1" stop-color="#e65100"/></radialGradient></defs><circle cx="30" cy="30" r="27" fill="url(#bb)" stroke="#8d3a00" stroke-width="2"/><path d="M3 30 h54 M30 3 v54 M11 11 q19 19 0 38 M49 11 q-19 19 0 38" stroke="#4e2400" stroke-width="2.2" fill="none"/></svg>`;
  A.balloon = (c, d) => `<svg viewBox="0 0 100 150"><defs><radialGradient id="bl${c.slice(1)}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs>
    <path d="M50 4 C10 4 4 50 22 78 C34 96 44 104 50 106 C56 104 66 96 78 78 C96 50 90 4 50 4z" fill="url(#bl${c.slice(1)})"/><path d="M44 106 h12 l-6 8z" fill="${d}"/><path d="M50 114 q-8 14 0 18 q8 4 0 18" stroke="#9e9e9e" stroke-width="2" fill="none"/></svg>`;
  A.fish = (c, d, v = 0) => `<svg viewBox="0 0 140 80"><path d="M110 40 l28 -22 q-6 22 0 44z" fill="${d}"/>
    <ellipse cx="64" cy="40" rx="54" ry="30" fill="${c}" stroke="${d}" stroke-width="3"/>
    <path d="M56 12 q14 -14 28 0" fill="${d}"/><path d="M60 68 q10 10 20 0" fill="${d}"/>
    <path d="M80 18 q10 22 0 44" stroke="${d}" stroke-width="3" fill="none" opacity=".6"/>
    <circle cx="32" cy="34" r="9" fill="#fff"/><circle cx="30" cy="34" r="5" fill="#212121"/><circle cx="28" cy="32" r="1.8" fill="#fff"/>
    <path d="M16 46 q6 5 12 1" stroke="#5d4037" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    ${v % 2 ? '<circle cx="58" cy="30" r="6" fill="#fff" opacity=".5"/><circle cx="70" cy="48" r="5" fill="#fff" opacity=".5"/>' : '<ellipse cx="50" cy="26" rx="12" ry="5" fill="#fff" opacity=".35"/>'}</svg>`;
  A.net = `<svg viewBox="0 0 120 140"><rect x="56" y="64" width="9" height="76" rx="4" fill="#a1887f" stroke="#5d4037" stroke-width="2"/><ellipse cx="60" cy="38" rx="44" ry="36" fill="rgba(255,255,255,.35)" stroke="#e53935" stroke-width="6"/>
    <path d="M24 30 q36 30 72 0 M20 46 q40 26 80 0 M40 6 q-6 40 4 68 M60 2 v72 M80 6 q6 40 -4 68" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"/></svg>`;
  A.dart = `<svg viewBox="0 0 120 30"><path d="M4 15 l22 -6 v12z" fill="#9e9e9e"/><rect x="24" y="11" width="64" height="8" rx="3" fill="#ffca28" stroke="#f57f17"/><path d="M86 15 l30 -14 l-8 14 l8 14z" fill="#e53935"/></svg>`;
  A.claw = `<svg viewBox="0 0 120 120"><rect x="54" y="0" width="12" height="40" fill="#b0bec5" stroke="#607d8b" stroke-width="2"/><rect x="40" y="36" width="40" height="18" rx="6" fill="#ffca28" stroke="#f57f17" stroke-width="3"/>
    <path class="claw-l" d="M46 52 q-26 20 -12 54 l8 -2 q-8 -26 12 -44z" fill="#90a4ae" stroke="#455a64" stroke-width="3"/>
    <path class="claw-r" d="M74 52 q26 20 12 54 l-8 -2 q8 -26 -12 -44z" fill="#90a4ae" stroke="#455a64" stroke-width="3"/></svg>`;
  A.gacha = `<svg viewBox="0 0 240 320" class="gacha-svg"><defs><radialGradient id="gdome" cx="40%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".6" stop-color="#e3f2fd" stop-opacity=".55"/><stop offset="1" stop-color="#90caf9" stop-opacity=".6"/></radialGradient>
    <linearGradient id="gbody" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff5c8a"/><stop offset="1" stop-color="#d81b60"/></linearGradient></defs>
    <rect x="40" y="296" width="160" height="18" rx="8" fill="#880e4f"/>
    <path d="M36 170 h168 l-10 130 h-148z" fill="url(#gbody)" stroke="#880e4f" stroke-width="4"/>
    <circle cx="120" cy="100" r="92" fill="url(#gdome)" stroke="#c2185b" stroke-width="5"/>
    <g class="gacha-balls">
      <circle cx="80" cy="140" r="22" fill="#ffca28"/><circle cx="124" cy="148" r="22" fill="#4fc3f7"/><circle cx="164" cy="136" r="22" fill="#81c784"/>
      <circle cx="96" cy="104" r="22" fill="#ba68c8"/><circle cx="146" cy="100" r="22" fill="#ff8a65"/><circle cx="120" cy="66" r="22" fill="#f06292"/>
      <circle cx="74" cy="96" r="18" fill="#aed581"/><circle cx="170" cy="94" r="18" fill="#ffd54f"/>
    </g>
    <ellipse cx="84" cy="54" rx="22" ry="12" fill="#fff" opacity=".7" transform="rotate(-30 84 54)"/>
    <rect x="60" y="190" width="120" height="34" rx="8" fill="#fff8e1" stroke="#880e4f" stroke-width="3"/><text x="120" y="214" text-anchor="middle" font-size="20" font-weight="900" fill="#ad1457">扭蛋機</text>
    <g class="gacha-knob"><circle cx="90" cy="258" r="22" fill="#fff59d" stroke="#f57f17" stroke-width="4"/><rect x="72" y="253" width="36" height="10" rx="4" fill="#f57f17"/></g>
    <rect x="136" y="240" width="44" height="40" rx="8" fill="#4a0d2a"/></svg>`;

  /* ---------- 100 種台灣、金門特色娃娃 ---------- */
  // [名稱, 圖示, 主色, 稀有度 N/R/SR/SSR, 介紹]
  const D = [
    ['珍奶熊', '🧋', '#c8a27a', 'N', '台灣之光珍珠奶茶，QQ 的珍珠最可愛。'],
    ['鳳梨酥兔', '🍍', '#ffd54f', 'N', '鳳梨酥是送禮首選，台語「旺來」好運到。'],
    ['小籠包仔', '🥟', '#fff3e0', 'N', '皮薄多汁，18 摺的小籠包。'],
    ['臭豆腐丸', '🟫', '#d7a86e', 'N', '聞起來臭、吃起來香，配泡菜最對味。'],
    ['大腸包小腸', '🌭', '#e57373', 'N', '園遊會人氣美食，糯米腸夾香腸。'],
    ['雞排胖胖', '🍗', '#ffb74d', 'N', '比臉還大的炸雞排！'],
    ['蚵仔煎寶', '🍳', '#a5d6a7', 'N', '鮮蚵、雞蛋加地瓜粉，淋上甜辣醬。'],
    ['滷肉飯糰', '🍚', '#a1887f', 'N', '一碗滷肉飯，是台灣人的家鄉味。'],
    ['牛肉麵麵', '🍜', '#ff8a65', 'N', '紅燒湯頭配大塊牛肉。'],
    ['芒果冰冰', '🥭', '#ffb300', 'R', '夏天最消暑的芒果雪花冰。'],
    ['豆花妹', '🍮', '#ffe0b2', 'N', '軟嫩豆花加花生、粉圓。'],
    ['地瓜球球', '🟠', '#ff9800', 'N', '外酥內空，越壓越膨。'],
    ['烤玉米', '🌽', '#fdd835', 'N', '刷上醬料烤得香噴噴。'],
    ['棉花糖雲', '🍭', '#f8bbd0', 'N', '像雲一樣的粉紅棉花糖。'],
    ['糖葫蘆', '🍡', '#e53935', 'N', '番茄夾蜜餞，外層裹糖衣。'],
    ['鹽酥雞', '🍤', '#ffa726', 'N', '九層塔一起炸最香。'],
    ['刈包虎', '🥪', '#efebe9', 'N', '又叫虎咬豬，尾牙必吃。'],
    ['肉圓圓', '🍘', '#ffccbc', 'N', '彰化、新竹各有特色的肉圓。'],
    ['太陽餅', '🌞', '#ffe082', 'R', '台中名產，層層酥皮。'],
    ['車輪餅', '🎡', '#d7ccc8', 'N', '紅豆、奶油、芋頭口味都有。'],
    ['九份芋圓', '🟣', '#b39ddb', 'N', 'Q 彈芋圓配上甜甜的湯。'],
    ['麻糬寶寶', '🍡', '#f1f8e9', 'N', '軟 Q 麻糬沾花生粉。'],
    ['擔仔麵', '🥢', '#bcaaa4', 'R', '台南百年小吃。'],
    ['割包仔', '🍔', '#fff8e1', 'N', '酸菜、花生粉、香菜一起夾。'],
    ['鳳梨', '🍍', '#ffeb3b', 'N', '台灣鳳梨又香又甜。'],
    ['芭樂', '🍐', '#aed581', 'N', '脆脆的芭樂沾梅子粉。'],
    ['蓮霧', '🔔', '#ef5350', 'N', '像小鈴鐺一樣的水果。'],
    ['釋迦頭', '🍈', '#9ccc65', 'R', '台東名產，長得像佛頭。'],
    ['西瓜', '🍉', '#66bb6a', 'N', '夏天就要吃大西瓜。'],
    ['愛文芒果', '🥭', '#ff7043', 'R', '台南玉井的芒果最有名。'],
    ['台灣黑熊', '🐻', '#424242', 'SR', '胸前有 V 字白毛，台灣特有亞種。'],
    ['石虎', '🐆', '#bcaaa4', 'SR', '台灣僅存的原生貓科動物，耳後有白斑。'],
    ['台灣藍鵲', '🐦', '#1e88e5', 'SR', '長尾巴的「長尾山娘」，台灣特有種。'],
    ['帝雉', '🦚', '#283593', 'SR', '印在千元鈔上的台灣特有鳥。'],
    ['櫻花鉤吻鮭', '🐟', '#f48fb1', 'SR', '冰河時期留下的國寶魚。'],
    ['梅花鹿', '🦌', '#d7a86e', 'R', '身上有白色斑點的可愛鹿。'],
    ['穿山甲', '🦔', '#8d6e63', 'R', '遇到危險會捲成一顆球。'],
    ['綠蠵龜', '🐢', '#4db6ac', 'R', '會回到澎湖望安產卵。'],
    ['中華白海豚', '🐬', '#f8bbd0', 'SR', '粉紅色的「媽祖魚」。'],
    ['黑面琵鷺', '🦢', '#fafafa', 'SR', '嘴巴像飯匙，冬天到台南過冬。'],
    ['台灣獼猴', '🐒', '#a1887f', 'R', '台灣唯一的原生猴子。'],
    ['五色鳥', '🐤', '#7cb342', 'R', '叫聲像敲木魚的「花和尚」。'],
    ['台灣水鹿', '🦌', '#6d4c41', 'R', '台灣體型最大的草食動物。'],
    ['山羌', '🐐', '#bf8b5a', 'R', '叫聲像狗吠的小鹿。'],
    ['紫斑蝶', '🦋', '#7e57c2', 'R', '冬天聚集在南台灣的蝴蝶谷。'],
    ['招潮蟹', '🦀', '#ff7043', 'N', '揮著大螯的招潮蟹。'],
    ['台北101', '🏙️', '#80cbc4', 'SR', '像竹節一樣節節高升的大樓。'],
    ['后庄藍花楹', 'img:assets/jacaranda.svg', '#c5b3ec', 'SSR', '后庄校園的藍花楹，開花時滿樹紫藍色，像下了一場紫色的花雨。'],
    ['阿里山小火車', '🚂', '#c62828', 'SR', '穿越森林的登山鐵道。'],
    ['日月潭', '🏞️', '#29b6f6', 'R', '日潭圓、月潭彎。'],
    ['玉山', '🏔️', '#90a4ae', 'SR', '東北亞第一高峰，3952 公尺。'],
    ['女王頭', '🗿', '#d7ccc8', 'R', '野柳地質公園的蕈狀岩。'],
    ['九份燈籠', '🏮', '#e53935', 'R', '山城老街的紅燈籠。'],
    ['平溪天燈', '🪔', '#ffcc80', 'R', '寫下願望放上天空。'],
    ['墾丁燈塔', '🗼', '#fafafa', 'R', '鵝鑾鼻燈塔照亮南方海域。'],
    ['太魯閣', '⛰️', '#78909c', 'SR', '大理石峽谷壯麗無比。'],
    ['后庄臘腸樹', 'img:assets/golden-shower.svg', '#fff3b0', 'SSR', '后庄的臘腸樹（阿勃勒）開滿一串串金黃花，長長的果莢就像一條條臘腸！'],
    ['大湖草莓', '🍓', '#e53935', 'R', '苗栗大湖的草莓又紅又甜。'],
    ['藍花楹花瓣雨', '💜', '#b39ddb', 'SR', '風一吹，藍花楹的紫色花瓣飄滿后庄的操場。'],
    ['媽祖娃娃', '👸', '#ec407a', 'SR', '海上守護神，遶境熱鬧滾滾。'],
    ['舞獅', '🦁', '#ffca28', 'SR', '過年舞獅迎好運。'],
    ['布袋戲偶', '🎎', '#8e24aa', 'SR', '台灣傳統掌中戲。'],
    ['歌仔戲', '🎭', '#f06292', 'R', '台灣本土戲曲。'],
    ['鞭炮', '🧨', '#d32f2f', 'N', '新年放鞭炮，劈哩啪啦！'],
    ['紅包', '🧧', '#e53935', 'N', '過年收紅包最開心。'],
    ['粽子', '🫔', '#7cb342', 'N', '端午節吃粽子划龍舟。'],
    ['月餅', '🥮', '#d4a373', 'N', '中秋節賞月吃月餅。'],
    ['柚子帽', '🍈', '#c5e1a5', 'N', '中秋把柚子皮戴頭上。'],
    ['元宵燈籠', '🏮', '#ff7043', 'N', '元宵節提燈籠猜燈謎。'],
    ['龍舟', '🐉', '#43a047', 'R', '端午節划龍舟比賽。'],
    ['陀螺', '🌀', '#a1887f', 'N', '傳統童玩打陀螺。'],
    ['扯鈴', '🪀', '#29b6f6', 'N', '民俗技藝扯鈴。'],
    ['竹蜻蜓', '🚁', '#9ccc65', 'N', '一搓就飛上天。'],
    ['園遊會彩旗', '🎏', '#f4ac3c', 'SR', '操場掛滿彩色三角旗，園遊會開始囉！'],
    ['后庄氣球寶寶', 'img:assets/mascot.svg', '#8fd3f0', 'SSR', '后庄園遊會的吉祥物，飛到哪裡，歡笑就帶到哪裡。'],
    ['機車寶寶', '🛵', '#ef5350', 'N', '台灣街頭最常見的交通工具。'],
    ['垃圾車音樂', '🎵', '#ffca28', 'R', '聽到「給愛麗絲」就要倒垃圾了！'],
    ['后庄男孩', 'img:assets/boy.png', '#d6e4ef', 'SSR', '最愛逛園遊會的后庄男孩，玩遊戲也愛學習！'],
    ['后庄女孩', 'img:assets/girl.png', '#ff1a1a', 'SSR', '綁著雙馬尾的后庄女孩，每個攤位都想玩！'],
    ['金門風獅爺', '🦁', '#d4a373', 'SSR', '金門的守護神，鎮風止煞保平安。'],
    ['金門貢糖', '🍬', '#f5deb3', 'SR', '花生與麥芽糖做成的金門名產。'],
    ['金門菜刀', '🔪', '#90a4ae', 'SR', '用砲彈鋼材打造的金門菜刀。'],
    ['莒光樓', '🏯', '#ef6c00', 'SSR', '金門地標，印在郵票上的城樓。'],
    ['金門一條根', '🌿', '#8bc34a', 'R', '金門特產藥用植物。'],
    ['歐亞水獺', '🦦', '#795548', 'SSR', '金門是台灣唯一還有野生水獺的地方。'],
    ['金門鱟', '🦂', '#6d4c41', 'SR', '活化石三棘鱟，金門海岸的珍寶。'],
    ['栗喉蜂虎', '🐦', '#26c6da', 'SR', '夏天飛到金門的「彩虹鳥」。'],
    ['戴勝', '🐓', '#ffb74d', 'SR', '金門縣鳥，頭上有扇形羽冠。'],
    ['金門石蚵', '🦪', '#b0bec5', 'R', '長在石頭上的金門小蚵仔。'],
    ['廣東粥', '🥣', '#fff8e1', 'R', '金門人最愛的早餐。'],
    ['蚵仔麵線', '🍜', '#a1887f', 'N', '滑溜麵線加蚵仔大腸。'],
    ['金門閩式古厝', '🏠', '#e57373', 'SR', '燕尾屋脊的傳統建築。'],
    ['翟山坑道', '🚤', '#546e7a', 'SR', '金門花崗岩中挖出的水道。'],
    ['金門高粱田', '🌾', '#c0a062', 'R', '金門一片片金黃的高粱田。'],
    ['烈嶼芋頭', '🍠', '#9575cd', 'R', '小金門的芋頭又香又鬆。'],
    ['燒餅', '🫓', '#d7a86e', 'N', '金門燒餅外酥內軟。'],
    ['馬祖藍眼淚', '💧', '#00b0ff', 'SR', '海上閃著藍光的夜光藻。'],
    ['澎湖雙心石滬', '💕', '#90a4ae', 'SR', '澎湖七美的愛心石滬。'],
    ['蘭嶼拼板舟', '🛶', '#e53935', 'SR', '達悟族的傳統拼板舟。'],
    ['學扶小學霸', '🎓', '#5c6bc0', 'SSR', '每天練習一點點，你就是小學霸！'],
  ];
  A.dolls = D.map((d, i) => ({ id: i + 1, name: d[0], icon: d[1], color: d[2], rare: d[3], desc: d[4] }));

  function shade(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map((x) => x + x).join('');
    const n = parseInt(c, 16);
    let r = (n >> 16) + amt, g = ((n >> 8) & 255) + amt, b = (n & 255) + amt;
    r = Math.max(0, Math.min(255, r)); g = Math.max(0, Math.min(255, g)); b = Math.max(0, Math.min(255, b));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }
  A.shade = shade;

  // 娃娃 SVG：麻糬造型身體 + 特色頭飾
  A.doll = (d, opts = {}) => {
    if (d.icon.startsWith('img:')) return `<div class="doll-photo"><img src="${d.icon.slice(4)}" alt="${d.name}" draggable="false"></div>`;
    const c = d.color, dk = shade(c, -50), lt = shade(c, 40);
    const isDark = parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16) < 300;
    const eye = isDark ? '#fff' : '#2b1d14';
    const style = d.id % 4;
    const ears = [
      `<circle cx="30" cy="40" r="14" fill="${c}" stroke="${dk}" stroke-width="3"/><circle cx="90" cy="40" r="14" fill="${c}" stroke="${dk}" stroke-width="3"/><circle cx="30" cy="40" r="7" fill="${lt}"/><circle cx="90" cy="40" r="7" fill="${lt}"/>`,
      `<path d="M28 50 L22 18 L48 38z" fill="${c}" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/><path d="M92 50 L98 18 L72 38z" fill="${c}" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/>`,
      `<ellipse cx="42" cy="22" rx="9" ry="22" fill="${c}" stroke="${dk}" stroke-width="3"/><ellipse cx="78" cy="22" rx="9" ry="22" fill="${c}" stroke="${dk}" stroke-width="3"/><ellipse cx="42" cy="24" rx="4" ry="14" fill="#ffcdd2"/><ellipse cx="78" cy="24" rx="4" ry="14" fill="#ffcdd2"/>`,
      ``,
    ][style];
    const grad = `dg${d.id}${opts.uid || ''}`;
    return `<svg viewBox="0 0 120 130" class="doll-svg"><defs><radialGradient id="${grad}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="${lt}"/><stop offset="1" stop-color="${c}"/></radialGradient></defs>
      <ellipse cx="60" cy="122" rx="38" ry="6" fill="#000" opacity=".15"/>
      ${ears}
      <path d="M14 82 q0 -50 46 -50 q46 0 46 50 q0 38 -46 38 q-46 0 -46 -38z" fill="url(#${grad})" stroke="${dk}" stroke-width="3"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#fff" opacity=".35"/>
      <ellipse cx="44" cy="76" rx="5" ry="6.5" fill="${eye}"/><ellipse cx="76" cy="76" rx="5" ry="6.5" fill="${eye}"/>
      <circle cx="46" cy="73" r="2" fill="${isDark ? '#333' : '#fff'}"/><circle cx="78" cy="73" r="2" fill="${isDark ? '#333' : '#fff'}"/>
      <path d="M54 88 q6 6 12 0" stroke="${eye}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="34" cy="88" rx="7" ry="4.5" fill="#ff8a80" opacity=".6"/><ellipse cx="86" cy="88" rx="7" ry="4.5" fill="#ff8a80" opacity=".6"/>
      <text x="60" y="${style === 3 ? 44 : 40}" font-size="${style === 3 ? 34 : 28}" text-anchor="middle" dominant-baseline="middle">${d.icon}</text>
    </svg>`;
  };

  /* ---------- 園遊會背景（山景＋三角旗） ---------- */
  A.skyline = `<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice" class="skyline">
    <path d="M0 220 Q120 120 240 180 T480 150 T720 170 T960 120 T1200 170 V300 H0z" fill="#2b2457"/>
    <path d="M0 250 Q150 180 300 230 T620 210 T900 230 T1200 200 V300 H0z" fill="#3a2f6b"/>
    <g fill="#1e1a3f">
      <rect x="60" y="210" width="60" height="90"/><rect x="130" y="190" width="40" height="110"/><rect x="180" y="226" width="70" height="74"/>
      <rect x="840" y="200" width="50" height="100"/><rect x="900" y="180" width="36" height="120"/><rect x="946" y="220" width="80" height="80"/><rect x="1040" y="196" width="46" height="104"/>
      <path d="M520 300 v-60 l60 -34 l60 34 v60z"/><rect x="566" y="250" width="28" height="50" fill="#ffcc80" opacity=".6"/>
    </g>
    <g fill="#ffe082" opacity=".75">
      <rect x="72" y="224" width="8" height="10"/><rect x="96" y="246" width="8" height="10"/><rect x="140" y="206" width="8" height="10"/><rect x="152" y="238" width="8" height="10"/>
      <rect x="196" y="240" width="8" height="10"/><rect x="226" y="262" width="8" height="10"/><rect x="852" y="216" width="8" height="10"/><rect x="910" y="200" width="8" height="10"/>
      <rect x="962" y="236" width="8" height="10"/><rect x="996" y="258" width="8" height="10"/><rect x="1052" y="214" width="8" height="10"/><rect x="1064" y="246" width="8" height="10"/>
    </g></svg>`;
  // 三角彩旗（原燈籠位置）
  A.lantern = (c = '#e53935') => `<svg viewBox="0 0 60 90"><rect x="0" y="0" width="60" height="5" rx="2" fill="#6d4c41"/>
    <path d="M4 4 H56 L30 80z" fill="${c}"/><path d="M4 4 H30 L30 80z" fill="#fff" opacity=".18"/><path d="M14 14 H46 L30 56z" fill="none" stroke="#fff" stroke-width="2.5" stroke-opacity=".7"/>
    <circle cx="30" cy="26" r="6" fill="#fff" opacity=".85"/></svg>`;
  // 掛在招牌旁的氣球
  A.balloonHang = (c1 = '#ff5252', c2 = '#b71c1c') => `<svg viewBox="0 0 60 110"><defs><radialGradient id="bhG" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
    <path d="M30 0 v4" stroke="#6d4c41" stroke-width="2"/><path d="M30 66 q-8 12 0 22 q8 10 0 22" stroke="#6d4c41" stroke-width="1.6" fill="none"/>
    <ellipse cx="30" cy="34" rx="26" ry="31" fill="url(#bhG)"/><path d="M26 64 h8 l-4 6z" fill="${c2}"/></svg>`;

  window.ART = A;
})();
