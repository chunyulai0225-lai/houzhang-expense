/* =========================================================
   立體場景美術：打地鼠的洞、地鼠、鎚子，以及各遊戲的立體道具
   ========================================================= */
(function () {
  'use strict';
  const A = window.ART;

  /* ---------- 打地鼠 ---------- */
  A.defs3d = `<svg class="defs3d" width="0" height="0" aria-hidden="true" focusable="false"><defs>
    <radialGradient id="hlShadow" cx="50%" cy="50%" r="50%"><stop offset=".5" stop-color="#0b1a06" stop-opacity=".55"/><stop offset="1" stop-color="#0b1a06" stop-opacity="0"/></radialGradient>
    <radialGradient id="hlMound" cx="45%" cy="28%" r="78%"><stop offset="0" stop-color="#cf9a62"/><stop offset=".55" stop-color="#97632f"/><stop offset="1" stop-color="#5a3817"/></radialGradient>
    <radialGradient id="hlPit" cx="50%" cy="92%" r="85%"><stop offset="0" stop-color="#020100"/><stop offset=".5" stop-color="#120904"/><stop offset=".82" stop-color="#3a2110"/><stop offset="1" stop-color="#6a4421"/></radialGradient>
    <linearGradient id="hlLip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98146"/><stop offset=".45" stop-color="#8f5c2c"/><stop offset="1" stop-color="#5a3716"/></linearGradient>
    <linearGradient id="hlGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b5e07a"/><stop offset=".5" stop-color="#6aa83a"/><stop offset="1" stop-color="#2f5d17"/></linearGradient>
    <linearGradient id="m3ao" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#1a0d05" stop-opacity="0"/><stop offset="1" stop-color="#1a0d05" stop-opacity=".6"/></linearGradient>
    <radialGradient id="m3nose" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#ffb3c6"/><stop offset=".6" stop-color="#ec6f91"/><stop offset="1" stop-color="#b93a5c"/></radialGradient>
    <linearGradient id="m3hat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff59d"/><stop offset=".45" stop-color="#fdd835"/><stop offset="1" stop-color="#e69a00"/></linearGradient>
    <linearGradient id="m3gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d7fa6"/><stop offset=".45" stop-color="#1b2133"/><stop offset="1" stop-color="#000"/></linearGradient>
  </defs></svg>`;

  const tuft = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-8 0 C-9 -6 -10 -10 -14 -15 C-7 -11 -5 -6 -3.5 -2 C-4 -9 -2.5 -15 0 -21 C1.5 -14 2.5 -8 2.5 -2 C4.5 -8 8 -12 13 -14 C8.5 -9 6.5 -4 6.5 0 Z" fill="url(#hlGrass)"/>`;
  A.holeBack = `<svg class="hole-back" viewBox="0 0 200 70" aria-hidden="true">
    <ellipse cx="100" cy="44" rx="106" ry="30" fill="url(#hlShadow)"/>
    <ellipse cx="100" cy="35" rx="96" ry="31" fill="url(#hlMound)"/>
    <path d="M12 30 Q34 7 100 4.5 Q166 7 188 30" fill="none" stroke="#e8b67c" stroke-width="2.4" opacity=".6" stroke-linecap="round"/>
    <ellipse cx="100" cy="33" rx="74" ry="22" fill="url(#hlPit)"/>
    <path d="M27 31 A74 22 0 0 1 173 31" fill="none" stroke="#d29a5e" stroke-width="2" opacity=".7"/>
    ${tuft(16, 24, 0.8)}${tuft(184, 26, 0.7)}${tuft(58, 9, 0.55)}${tuft(146, 9, 0.5)}
    <circle cx="40" cy="15" r="2" fill="#6d4522"/><circle cx="160" cy="14" r="1.6" fill="#6d4522"/><circle cx="118" cy="7" r="1.4" fill="#e8b67c"/></svg>`;
  A.holeLip = `<svg class="hole-lip" viewBox="0 0 200 70" aria-hidden="true">
    <path d="M4 35 A96 31 0 0 0 196 35 L174 33 A74 22 0 0 1 26 33 Z" fill="url(#hlLip)"/>
    <path d="M26 33 A74 22 0 0 0 174 33" fill="none" stroke="#efbd84" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M28 45 Q100 67 172 45" fill="none" stroke="#4e2d12" stroke-width="1.4" opacity=".45"/>
    ${tuft(13, 47, 1)}${tuft(31, 59, 0.85)}${tuft(187, 47, 0.95)}${tuft(168, 60, 0.8)}${tuft(98, 70, 0.6)}
    <circle cx="70" cy="58" r="2.2" fill="#6b4220"/><circle cx="134" cy="60" r="1.8" fill="#6b4220"/></svg>`;

  const FUR = [['#cfa173', '#935f35', '#5b361a'], ['#dcb48b', '#a07249', '#674524'], ['#b78d63', '#7d5531', '#4a2e16'], ['#c9a37d', '#8d6644', '#573a1f']];
  A.moleFur = (v) => FUR[v % 4];
  A.mole3d = (v = 0) => {
    const [f1, f2, f3] = FUR[v % 4], id = 'm3v' + (v % 4);
    const acc = [
      '',
      `<g class="acc"><path d="M26 39 C26 13 94 13 94 39 Z" fill="url(#m3hat)"/><path d="M55 15.5 h10 v23 h-10z" fill="#f5c400"/><rect x="18" y="35" width="84" height="8.5" rx="4.2" fill="#f2a400" stroke="#b97700" stroke-width="1"/><ellipse cx="43" cy="24" rx="10" ry="4.5" fill="#fff" opacity=".6" transform="rotate(-24 43 24)"/></g>`,
      `<g class="acc acc-gl"><rect x="32" y="42" width="24" height="16" rx="6.5" fill="url(#m3gl)" stroke="#0d0d0d" stroke-width="1.6"/><rect x="64" y="42" width="24" height="16" rx="6.5" fill="url(#m3gl)" stroke="#0d0d0d" stroke-width="1.6"/><path d="M56 47.5 q4 -3.5 8 0" stroke="#0d0d0d" stroke-width="2.6" fill="none"/><path d="M36 47 l9 -2.5 M68 47 l9 -2.5" stroke="#fff" stroke-width="2.2" opacity=".65" stroke-linecap="round"/><path d="M32 46 l-8 -3 M88 46 l8 -3" stroke="#0d0d0d" stroke-width="2"/></g>`,
      `<g class="acc" transform="translate(82 31) rotate(18)"><path d="M0 0 L-14 -10 Q-19 0 -14 10 Z" fill="#e53935"/><path d="M0 0 L14 -10 Q19 0 14 10 Z" fill="#e53935"/><path d="M-3 -2 L-13 -8 Q-15 -3 -14 1 Z M3 -2 L13 -8 Q15 -3 14 1 Z" fill="#ff8a80" opacity=".7"/><circle r="4.4" fill="#b71c1c"/><circle cx="-1.2" cy="-1.4" r="1.4" fill="#fff" opacity=".6"/></g>`,
    ][v % 4];
    return `<svg viewBox="0 0 120 130" class="mole-svg" aria-hidden="true"><defs>
      <radialGradient id="${id}b" cx="36%" cy="26%" r="82%"><stop offset="0" stop-color="${f1}"/><stop offset=".55" stop-color="${f2}"/><stop offset="1" stop-color="${f3}"/></radialGradient>
      <radialGradient id="${id}m" cx="44%" cy="32%" r="72%"><stop offset="0" stop-color="#fff6e6"/><stop offset="1" stop-color="#dcb990"/></radialGradient></defs>
      <ellipse cx="26" cy="47" rx="9.5" ry="9" fill="${f3}"/><ellipse cx="26.5" cy="47.5" rx="5.2" ry="4.8" fill="#e3a49b"/>
      <ellipse cx="94" cy="47" rx="9.5" ry="9" fill="${f3}"/><ellipse cx="93.5" cy="47.5" rx="5.2" ry="4.8" fill="#e3a49b"/>
      <path d="M15 134 C13 72 27 22 60 22 C93 22 107 72 105 134 Z" fill="url(#${id}b)"/>
      <path d="M90 42 C98 60 101 90 100 130" stroke="#ffe6c4" stroke-opacity=".4" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M50 24 l2 -6 l3 6 M58 22 l2 -7 l3 7 M66 23 l3 -6 l2 6" stroke="${f3}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M15 134 C13 72 27 22 60 22 C93 22 107 72 105 134 Z" fill="url(#m3ao)"/>
      <ellipse cx="60" cy="72" rx="26" ry="19" fill="url(#${id}m)"/>
      <g class="eyes-n"><ellipse cx="45" cy="50" rx="6.2" ry="7.2" fill="#1b110b"/><ellipse cx="75" cy="50" rx="6.2" ry="7.2" fill="#1b110b"/>
        <circle cx="47.2" cy="47" r="2.4" fill="#fff"/><circle cx="77.2" cy="47" r="2.4" fill="#fff"/><circle cx="43.4" cy="53.4" r="1.1" fill="#fff" opacity=".7"/><circle cx="73.4" cy="53.4" r="1.1" fill="#fff" opacity=".7"/>
        <g class="lids"><ellipse cx="45" cy="50" rx="7.4" ry="8.4" fill="${f2}"/><ellipse cx="75" cy="50" rx="7.4" ry="8.4" fill="${f2}"/></g></g>
      <g class="eyes-x" stroke="#1b110b" stroke-width="3.2" stroke-linecap="round"><path d="M40 45 l10 10 M50 45 l-10 10 M70 45 l10 10 M80 45 l-10 10"/></g>
      <g class="eyes-l" stroke="#1b110b" stroke-width="3.2" stroke-linecap="round" fill="none"><path d="M39 52 q6 -8 12 0 M69 52 q6 -8 12 0"/></g>
      <ellipse cx="35" cy="65" rx="7" ry="4.2" fill="#ff8a80" opacity=".45"/><ellipse cx="85" cy="65" rx="7" ry="4.2" fill="#ff8a80" opacity=".45"/>
      <ellipse cx="60" cy="63" rx="9.2" ry="6.6" fill="url(#m3nose)"/><ellipse cx="57.2" cy="60.5" rx="3.3" ry="2" fill="#fff" opacity=".8"/>
      <g stroke="#4a2c16" stroke-width="1" opacity=".5" stroke-linecap="round"><path d="M37 68 l-17 -4 M37 72 l-18 1 M37 76 l-16 5 M83 68 l17 -4 M83 72 l18 1 M83 76 l16 5"/></g>
      <g class="mouth-n"><path d="M52 74 q8 7 16 0" stroke="#4a2c16" stroke-width="2.2" fill="none" stroke-linecap="round"/><rect x="56" y="75.6" width="3.8" height="5.6" rx="1.2" fill="#fff" stroke="#cdb79c" stroke-width=".6"/><rect x="60.2" y="75.6" width="3.8" height="5.6" rx="1.2" fill="#fff" stroke="#cdb79c" stroke-width=".6"/></g>
      <g class="mouth-l"><path d="M48 71 q12 19 24 0 z" fill="#5a1616"/><path d="M53 80 q7 6 14 0 q-7 -5 -14 0z" fill="#ff7b8f"/><rect x="56" y="71" width="3.8" height="4.2" rx="1" fill="#fff"/><rect x="60.2" y="71" width="3.8" height="4.2" rx="1" fill="#fff"/></g>
      <g class="mouth-o"><ellipse cx="60" cy="77" rx="4.4" ry="5.4" fill="#5a1616"/></g>
      ${acc}</svg>`;
  };

  A.hammer3d = `<svg viewBox="0 0 100 160" class="hammer-svg" aria-hidden="true"><defs>
    <linearGradient id="hmHead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9e94"/><stop offset=".2" stop-color="#ff5a50"/><stop offset=".5" stop-color="#e53935"/><stop offset=".82" stop-color="#a91616"/><stop offset="1" stop-color="#6d0000"/></linearGradient>
    <linearGradient id="hmBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8b0"/><stop offset=".28" stop-color="#ffd54f"/><stop offset=".78" stop-color="#f2a100"/><stop offset="1" stop-color="#a86a00"/></linearGradient>
    <radialGradient id="hmCap" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="#ffb0a8"/><stop offset=".6" stop-color="#e53935"/><stop offset="1" stop-color="#8e0f0f"/></radialGradient>
    <linearGradient id="hmWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e4424"/><stop offset=".35" stop-color="#e0ae72"/><stop offset=".62" stop-color="#b47b45"/><stop offset="1" stop-color="#55331a"/></linearGradient>
    <linearGradient id="hmGrip" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b3c8c"/><stop offset=".38" stop-color="#5fb4ff"/><stop offset="1" stop-color="#0a2e66"/></linearGradient></defs>
    <rect x="44" y="46" width="12" height="110" rx="6" fill="url(#hmWood)"/>
    <path d="M47.5 62 q2 28 0 56" stroke="#f6d8aa" stroke-width="1.2" fill="none" opacity=".7"/>
    <rect x="42.5" y="116" width="15" height="40" rx="6.5" fill="url(#hmGrip)"/>
    <path d="M43 123 l14 -4 M43 131 l14 -4 M43 139 l14 -4 M43 147 l14 -4" stroke="#072657" stroke-width="1.5" opacity=".6"/>
    <rect x="12" y="10" width="76" height="40" rx="5" fill="url(#hmHead)"/>
    <rect x="13" y="10" width="13" height="40" fill="url(#hmBand)"/><rect x="74" y="10" width="13" height="40" fill="url(#hmBand)"/>
    <ellipse cx="88" cy="30" rx="4.5" ry="20" fill="#7a0b0b"/>
    <ellipse cx="12" cy="30" rx="7.5" ry="20" fill="url(#hmCap)" stroke="#6d0000" stroke-width="1.2"/>
    <ellipse cx="10.4" cy="24" rx="2.6" ry="8" fill="#fff" opacity=".5"/>
    <rect x="22" y="14.5" width="56" height="5" rx="2.5" fill="#fff" opacity=".5"/>
    <ellipse cx="50" cy="50" rx="9" ry="3" fill="#3d0606" opacity=".5"/></svg>`;
  // 揮動時的殘影（以握把為圓心的弧線）
  A.hammerTrail = `<svg class="hm-trail" viewBox="-160 -160 320 320" aria-hidden="true"><defs><linearGradient id="hmTr" gradientUnits="userSpaceOnUse" x1="33" y1="-115" x2="-120" y2="6"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#ffe9c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity=".85"/></linearGradient></defs>
    <path d="M33.1 -115.4 A120 120 0 0 0 -119.8 6.3" fill="none" stroke="url(#hmTr)" stroke-width="58"/></svg>`;
  /* ---------- 套圈圈：玻璃汽水瓶、立體圈圈 ---------- */
  const hex = (c) => c.replace('#', '');
  A.bottle3d = (c1, c2) => {
    const id = 'bt' + hex(c1);
    return `<svg viewBox="-30 -138 60 142" class="bottle-svg" aria-hidden="true"><defs>
      <linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${c2}"/><stop offset=".2" stop-color="${c1}"/><stop offset=".38" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="${c1}"/><stop offset=".82" stop-color="${c2}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
      <linearGradient id="${id}n" x1="0" x2="1"><stop offset="0" stop-color="${c2}"/><stop offset=".35" stop-color="${c1}"/><stop offset=".55" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <path d="M-7 -130 h14 v24 q0 7 7 13 q11 10 11 28 v61 q0 6 -6 6 h-38 q-6 0 -6 -6 v-61 q0 -18 11 -28 q7 -6 7 -13z" fill="url(#${id})" fill-opacity=".9" stroke="${c2}" stroke-width="1.4"/>
      <rect x="-7" y="-130" width="14" height="24" fill="url(#${id}n)" opacity=".9"/>
      <rect x="-9" y="-137" width="18" height="8" rx="2.5" fill="${c2}"/><rect x="-9" y="-137" width="18" height="2.5" rx="1.2" fill="#fff" opacity=".45"/>
      <rect x="-18" y="-58" width="36" height="24" rx="3" fill="#fffaf0" opacity=".92"/><rect x="-18" y="-50" width="36" height="7" fill="${c1}" opacity=".75"/><path d="M-6 -44 l6 -10 l6 10z" fill="#fff" opacity=".9"/>
      <path d="M-14 -76 q-3 30 0 62" stroke="#fff" stroke-width="3.5" opacity=".55" stroke-linecap="round" fill="none"/><path d="M-3.5 -126 v17" stroke="#fff" stroke-width="2" opacity=".65" stroke-linecap="round"/>
      <ellipse cx="0" cy="-1" rx="18" ry="3.6" fill="${c2}" opacity=".55"/></svg>`;
  };
  A.ring3d = (c) => `<svg viewBox="-52 -22 104 44" class="ring-svg" aria-hidden="true"><ellipse cx="0" cy="1.5" rx="44" ry="15" fill="none" stroke="${A.shade(c, -60)}" stroke-width="9"/><ellipse cx="0" cy="0" rx="44" ry="15" fill="none" stroke="${c}" stroke-width="7.5"/><ellipse cx="0" cy="-2" rx="44" ry="15" fill="none" stroke="#fff" stroke-width="1.8" opacity=".65"/></svg>`;

  /* ---------- 投籃機：壓克力籃板、立體籃框 ---------- */
  A.hoop3d = `<svg viewBox="0 0 140 150" aria-hidden="true"><defs>
    <linearGradient id="hpGl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".45" stop-color="#d6ecff" stop-opacity=".75"/><stop offset="1" stop-color="#9cc8f0" stop-opacity=".8"/></linearGradient>
    <linearGradient id="hpRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb74d"/><stop offset=".5" stop-color="#ff6d00"/><stop offset="1" stop-color="#b33f00"/></linearGradient></defs>
    <rect x="9" y="7" width="128" height="86" rx="7" fill="#0d2350" opacity=".35"/>
    <rect x="5" y="3" width="128" height="86" rx="7" fill="url(#hpGl)" stroke="#fff" stroke-width="5"/>
    <rect x="5" y="3" width="128" height="86" rx="7" fill="none" stroke="#90b4d8" stroke-width="1.2"/>
    <path d="M14 10 L54 10 L22 80 L14 80Z" fill="#fff" opacity=".35"/>
    <rect x="44" y="33" width="52" height="38" fill="none" stroke="#e53935" stroke-width="4.5"/>
    <rect x="62" y="80" width="16" height="10" fill="#9e9e9e"/>
    <ellipse cx="70" cy="88" rx="34" ry="8" fill="none" stroke="#8a3000" stroke-width="6"/>
    <path d="M38 89 l10 52 h44 l10 -52" fill="rgba(255,255,255,.18)" stroke="#fafafa" stroke-width="2.4"/>
    <path d="M48 91 l8 50 M59 93 l3 48 M70 94 v47 M81 93 l-3 48 M92 91 l-8 50 M41 106 h58 M44 122 h52 M47 136 h46" stroke="#eceff1" stroke-width="1.8" opacity=".9"/>
    <path d="M36 88 A34 8 0 0 0 104 88" fill="none" stroke="url(#hpRim)" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M42 90.5 A30 6 0 0 0 98 90.5" fill="none" stroke="#ffe0b2" stroke-width="1.4" opacity=".8"/></svg>`;

  /* ---------- 射氣球：亮面氣球 ---------- */
  A.balloon = (c, d) => { const id = 'bl3' + hex(c); return `<svg viewBox="0 0 100 150" aria-hidden="true"><defs>
    <radialGradient id="${id}" cx="34%" cy="28%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".18" stop-color="${c}"/><stop offset=".78" stop-color="${d}"/><stop offset="1" stop-color="${A.shade(d, -40)}"/></radialGradient>
    <radialGradient id="${id}r" cx="70%" cy="80%" r="40%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <path d="M50 4 C10 4 4 50 22 78 C34 96 44 104 50 106 C56 104 66 96 78 78 C96 50 90 4 50 4z" fill="url(#${id})"/>
    <path d="M50 4 C10 4 4 50 22 78 C34 96 44 104 50 106 C56 104 66 96 78 78 C96 50 90 4 50 4z" fill="url(#${id}r)"/>
    <ellipse cx="33" cy="28" rx="9" ry="14" fill="#fff" opacity=".55" transform="rotate(-24 33 28)"/><circle cx="43" cy="17" r="3" fill="#fff" opacity=".8"/>
    <path d="M44 105 h12 l-3 7 h-6z" fill="${d}"/><path d="M50 112 q-8 14 0 18 q8 4 0 18" stroke="#cfcfcf" stroke-width="2" fill="none"/></svg>`; };

  /* ---------- 撈魚：有立體光影的金魚 ---------- */
  A.fish = (c, d, v = 0) => { const id = 'fs3' + hex(c); return `<svg viewBox="0 0 140 80" aria-hidden="true"><defs>
    <radialGradient id="${id}" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".22" stop-color="${c}"/><stop offset=".85" stop-color="${d}"/><stop offset="1" stop-color="${A.shade(d, -35)}"/></radialGradient>
    <linearGradient id="${id}t" x1="0" x2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${d}" stop-opacity=".55"/></linearGradient></defs>
    <path d="M108 40 C118 30 130 14 138 12 C132 28 132 52 138 68 C130 66 118 50 108 40Z" fill="url(#${id}t)" stroke="${d}" stroke-width="1.5"/>
    <path d="M116 38 l18 -18 M116 42 l18 18 M118 40 h16" stroke="${d}" stroke-width="1" opacity=".5"/>
    <path d="M52 14 C62 0 82 0 92 12 C80 12 66 13 52 14Z" fill="${d}" opacity=".85"/>
    <ellipse cx="64" cy="40" rx="52" ry="28" fill="url(#${id})" stroke="${d}" stroke-width="2"/>
    <ellipse cx="62" cy="54" rx="34" ry="10" fill="#fff" opacity=".25"/>
    <path d="M62 66 C70 78 84 78 90 66Z" fill="${d}" opacity=".8"/><path d="M58 44 C66 56 78 56 80 48 C72 48 64 46 58 44Z" fill="${A.shade(c, 25)}" opacity=".8"/>
    <path d="M46 20 q10 20 0 40" stroke="${A.shade(d, -20)}" stroke-width="2.4" fill="none" opacity=".6"/>
    ${v % 2 ? `<path d="M66 18 q8 22 0 44 M86 20 q8 20 0 40" stroke="#fff" stroke-width="5" opacity=".6" fill="none"/>` : `<path d="M62 30 q5 -4 10 0 M72 38 q5 -4 10 0 M62 46 q5 -4 10 0 M82 30 q5 -4 10 0 M82 46 q5 -4 10 0" stroke="${d}" stroke-width="1.4" fill="none" opacity=".5"/>`}
    <circle cx="30" cy="34" r="9.5" fill="#fff"/><circle cx="28.5" cy="34.5" r="5.8" fill="#1b1b1b"/><circle cx="26.5" cy="32" r="2.2" fill="#fff"/>
    <path d="M14 46 q6 5 12 1" stroke="#4e342e" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="44" cy="24" rx="14" ry="5" fill="#fff" opacity=".4" transform="rotate(-12 44 24)"/></svg>`; };
  A.net = `<svg viewBox="0 0 120 140" aria-hidden="true"><defs><linearGradient id="ntH" x1="0" x2="1"><stop offset="0" stop-color="#6d4424"/><stop offset=".4" stop-color="#d9a66b"/><stop offset="1" stop-color="#5d3a1a"/></linearGradient>
    <radialGradient id="ntM" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#e3f2fd" stop-opacity=".18"/></radialGradient></defs>
    <rect x="55.5" y="66" width="10" height="74" rx="5" fill="url(#ntH)"/>
    <ellipse cx="60" cy="38" rx="44" ry="36" fill="url(#ntM)"/>
    <path d="M24 30 q36 30 72 0 M20 46 q40 26 80 0 M40 6 q-6 40 4 68 M60 2 v72 M80 6 q6 40 -4 68" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"/>
    <ellipse cx="60" cy="38" rx="44" ry="36" fill="none" stroke="#b71c1c" stroke-width="7"/><ellipse cx="60" cy="38" rx="44" ry="36" fill="none" stroke="#ff5252" stroke-width="4"/><path d="M26 18 A44 36 0 0 1 80 4" stroke="#ffcdd2" stroke-width="2" fill="none"/></svg>`;

  /* ---------- 夾娃娃：金屬爪子 ---------- */
  A.claw = `<svg viewBox="0 0 120 120" aria-hidden="true"><defs>
    <linearGradient id="clM" x1="0" x2="1"><stop offset="0" stop-color="#607d8b"/><stop offset=".35" stop-color="#eceff1"/><stop offset=".6" stop-color="#b0bec5"/><stop offset="1" stop-color="#455a64"/></linearGradient>
    <linearGradient id="clY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff176"/><stop offset=".5" stop-color="#ffca28"/><stop offset="1" stop-color="#e08e00"/></linearGradient></defs>
    <rect x="54" y="0" width="12" height="40" fill="url(#clM)"/>
    <rect x="38" y="34" width="44" height="22" rx="8" fill="url(#clY)" stroke="#b36b00" stroke-width="2"/><rect x="44" y="38" width="32" height="4" rx="2" fill="#fff" opacity=".55"/>
    <path class="claw-l" d="M46 52 q-26 20 -12 54 l8 -2 q-8 -26 12 -44z" fill="url(#clM)" stroke="#37474f" stroke-width="2.2"/>
    <path class="claw-r" d="M74 52 q26 20 12 54 l-8 -2 q8 -26 -12 -44z" fill="url(#clM)" stroke="#37474f" stroke-width="2.2"/>
    <circle cx="60" cy="56" r="5" fill="url(#clM)" stroke="#37474f" stroke-width="1.5"/></svg>`;

  /* ---------- 套圈圈：前後兩半的圈（套進瓶子時，前半圈蓋在瓶身前面） ---------- */
  A.ringHalf = (c, front) => `<svg viewBox="-52 -22 104 44" class="ring-svg" aria-hidden="true">${front
    ? `<path d="M-44 1.5 A44 15 0 0 0 44 1.5" fill="none" stroke="${A.shade(c, -60)}" stroke-width="9" stroke-linecap="round"/><path d="M-44 0 A44 15 0 0 0 44 0" fill="none" stroke="${c}" stroke-width="7.5" stroke-linecap="round"/><path d="M-38 5 A44 15 0 0 0 38 5" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55"/>`
    : `<path d="M-44 1.5 A44 15 0 0 1 44 1.5" fill="none" stroke="${A.shade(c, -70)}" stroke-width="9"/><path d="M-44 0 A44 15 0 0 1 44 0" fill="none" stroke="${A.shade(c, -30)}" stroke-width="7.5"/>`}</svg>`;

  /* ---------- 投籃機：籃框拆成後層（籃板、後框）與前層（前框、籃網），球從中間穿過 ---------- */
  const hoopDefs = `<defs><linearGradient id="hpGl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".45" stop-color="#d6ecff" stop-opacity=".75"/><stop offset="1" stop-color="#9cc8f0" stop-opacity=".8"/></linearGradient>
    <linearGradient id="hpRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb74d"/><stop offset=".5" stop-color="#ff6d00"/><stop offset="1" stop-color="#b33f00"/></linearGradient></defs>`;
  A.hoopBack = `<svg viewBox="0 0 140 150" class="hp-b" aria-hidden="true">${hoopDefs}
    <rect x="9" y="7" width="128" height="86" rx="7" fill="#0d2350" opacity=".35"/>
    <rect x="5" y="3" width="128" height="86" rx="7" fill="url(#hpGl)" stroke="#fff" stroke-width="5"/>
    <rect x="5" y="3" width="128" height="86" rx="7" fill="none" stroke="#90b4d8" stroke-width="1.2"/>
    <path d="M14 10 L54 10 L22 80 L14 80Z" fill="#fff" opacity=".35"/>
    <rect x="44" y="33" width="52" height="38" fill="none" stroke="#e53935" stroke-width="4.5"/>
    <rect x="62" y="80" width="16" height="10" fill="#9e9e9e"/><rect x="62" y="80" width="16" height="3" fill="#e0e0e0"/>
    <path d="M36 88 A34 8 0 0 1 104 88" fill="none" stroke="#8a3000" stroke-width="6"/>
    <path d="M42 91 l9 48 M98 91 l-9 48" stroke="#cfd8dc" stroke-width="1.6" opacity=".7"/></svg>`;
  A.hoopFront = `<svg viewBox="0 0 140 150" class="hp-f" aria-hidden="true">${hoopDefs}
    <path d="M38 89 l10 52 h44 l10 -52" fill="rgba(255,255,255,.12)" stroke="#fafafa" stroke-width="2.4"/>
    <path d="M48 91 l8 50 M59 93 l3 48 M70 94 v47 M81 93 l-3 48 M92 91 l-8 50 M41 106 h58 M44 122 h52 M47 136 h46" stroke="#eceff1" stroke-width="1.8" opacity=".9"/>
    <path d="M36 88 A34 8 0 0 0 104 88" fill="none" stroke="url(#hpRim)" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M42 90.5 A30 6 0 0 0 98 90.5" fill="none" stroke="#ffe0b2" stroke-width="1.4" opacity=".8"/></svg>`;

  /* ---------- 籃球：球面光影與球線 ---------- */
  A.ball = `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><radialGradient id="bb3" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#ffc58f"/><stop offset=".42" stop-color="#f57c1f"/><stop offset=".85" stop-color="#bf4a05"/><stop offset="1" stop-color="#6e2900"/></radialGradient></defs>
    <circle cx="30" cy="30" r="28" fill="url(#bb3)"/>
    <path d="M2 30 h56 M30 2 v56 M9.5 11 q14 19 0 38 M50.5 11 q-14 19 0 38" stroke="#4a1c00" stroke-width="1.8" fill="none" opacity=".85"/>
    <ellipse cx="20" cy="16" rx="9" ry="5" fill="#fff" opacity=".38" transform="rotate(-32 20 16)"/>
    <circle cx="30" cy="30" r="28" fill="none" stroke="#5a2200" stroke-width="1.2"/></svg>`;

  /* ---------- 射氣球：金屬鏢頭的飛鏢（鏢頭朝右） ---------- */
  A.dart3d = `<svg viewBox="0 0 120 30" aria-hidden="true"><defs>
    <linearGradient id="dtM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fafafa"/><stop offset=".45" stop-color="#b0bec5"/><stop offset="1" stop-color="#455a64"/></linearGradient>
    <linearGradient id="dtB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff59d"/><stop offset=".45" stop-color="#ffb300"/><stop offset="1" stop-color="#c25100"/></linearGradient>
    <linearGradient id="dtF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a80"/><stop offset=".5" stop-color="#e53935"/><stop offset="1" stop-color="#8e0000"/></linearGradient></defs>
    <path d="M2 2 L24 12 L30 15 L24 18 L2 28 L10 15Z" fill="url(#dtF)" stroke="#7f0000" stroke-width="1"/>
    <path d="M6 6 L24 13" stroke="#fff" stroke-width="1.2" opacity=".6"/>
    <rect x="24" y="11" width="56" height="8" rx="4" fill="url(#dtB)" stroke="#9a4100" stroke-width="1"/>
    <rect x="28" y="12.2" width="48" height="2" rx="1" fill="#fff" opacity=".6"/>
    <path d="M36 11 v8 M44 11 v8 M52 11 v8" stroke="#9a4100" stroke-width="1" opacity=".5"/>
    <path d="M78 12 L118 15 L78 18Z" fill="url(#dtM)" stroke="#37474f" stroke-width=".8"/></svg>`;

  /* ---------- 撈魚：裝了水的小水桶 ---------- */
  A.bucket = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>
    <linearGradient id="bkB" x1="0" x2="1"><stop offset="0" stop-color="#0d47a1"/><stop offset=".3" stop-color="#64b5f6"/><stop offset=".55" stop-color="#1e88e5"/><stop offset="1" stop-color="#0b3a82"/></linearGradient>
    <linearGradient id="bkW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e1f5fe"/><stop offset="1" stop-color="#29b6f6"/></linearGradient></defs>
    <path d="M18 30 Q50 -10 82 30" fill="none" stroke="#78909c" stroke-width="3.2"/><path d="M18 30 Q50 -10 82 30" fill="none" stroke="#eceff1" stroke-width="1.2" opacity=".7"/>
    <path d="M13 32 L22 92 Q50 100 78 92 L87 32Z" fill="url(#bkB)"/>
    <ellipse cx="50" cy="32" rx="37" ry="10.5" fill="#0b3a82"/>
    <ellipse cx="50" cy="34.5" rx="32" ry="7.5" fill="url(#bkW)"/><ellipse cx="42" cy="33" rx="10" ry="2.4" fill="#fff" opacity=".6"/>
    <ellipse cx="50" cy="32" rx="37" ry="10.5" fill="none" stroke="#bbdefb" stroke-width="3.2"/>
    <path d="M22 42 L28 86" stroke="#fff" stroke-width="4.5" opacity=".35" stroke-linecap="round"/>
    <path d="M17 60 Q50 70 83 60" stroke="#0b3a82" stroke-width="2" fill="none" opacity=".5"/></svg>`;

  /* ---------- 撈魚：手拿撈網（網子和手分兩層，中間放撈到的魚） ---------- */
  // 網圈中心在 (60,50)，握把往右下延伸到手；整張圖 160×240
  A.netPoi = `<svg viewBox="0 0 160 240" class="nh-net" aria-hidden="true"><defs>
    <radialGradient id="nhM" cx="42%" cy="36%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#e3f2fd" stop-opacity=".16"/></radialGradient>
    <clipPath id="nhC"><ellipse cx="60" cy="50" rx="45" ry="33"/></clipPath></defs>
    <path d="M64 86 L126 200" stroke="#5d3a1a" stroke-width="11" stroke-linecap="round"/><path d="M64 86 L126 200" stroke="#b07a42" stroke-width="7.5" stroke-linecap="round"/><path d="M62 87 L123 199" stroke="#f0c48c" stroke-width="2.4" stroke-linecap="round" opacity=".85"/>
    <ellipse cx="60" cy="50" rx="46" ry="34" fill="url(#nhM)"/>
    <g clip-path="url(#nhC)" stroke="#fff" stroke-width="1.1" opacity=".7" fill="none"><path d="M16 8 V92"/><path d="M25 8 V92"/><path d="M34 8 V92"/><path d="M43 8 V92"/><path d="M52 8 V92"/><path d="M61 8 V92"/><path d="M70 8 V92"/><path d="M79 8 V92"/><path d="M88 8 V92"/><path d="M97 8 V92"/><path d="M106 8 V92"/><path d="M6 20 H114"/><path d="M6 28 H114"/><path d="M6 36 H114"/><path d="M6 44 H114"/><path d="M6 52 H114"/><path d="M6 60 H114"/><path d="M6 68 H114"/><path d="M6 76 H114"/><path d="M6 84 H114"/></g>
    <ellipse cx="60" cy="53" rx="48" ry="36" fill="none" stroke="#7f0000" stroke-width="6" opacity=".55"/>
    <ellipse cx="60" cy="50" rx="48" ry="36" fill="none" stroke="#b71c1c" stroke-width="7"/><ellipse cx="60" cy="50" rx="48" ry="36" fill="none" stroke="#ff5252" stroke-width="4"/>
    <path d="M18 38 A48 36 0 0 1 72 14.4" stroke="#ffcdd2" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  A.netArm = `<svg viewBox="0 0 160 240" class="nh-arm" aria-hidden="true"><defs>
    <radialGradient id="nhSk" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ffe6cc"/><stop offset=".55" stop-color="#f5bf92"/><stop offset="1" stop-color="#d08a58"/></radialGradient>
    <linearGradient id="nhSl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#90caf9"/><stop offset=".5" stop-color="#42a5f5"/><stop offset="1" stop-color="#1565c0"/></linearGradient></defs>
    <path d="M100 190 C112 212 124 230 134 246 L176 222 C164 204 150 188 130 166 Z" fill="url(#nhSk)"/><path d="M104 196 C114 212 124 228 132 240" stroke="#c98256" stroke-width="2" opacity=".35" fill="none"/>
    <path d="M128 226 L162 204 L442 560 L388 600 Z" fill="url(#nhSl)"/><path d="M150 230 L420 576" stroke="#0d47a1" stroke-width="3" opacity=".25"/><path d="M128 226 L162 204" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M135 238 L166 218" stroke="#1565c0" stroke-width="1.5" opacity=".5"/>
    <g transform="translate(113 180) rotate(-29)">
      <rect x="-15" y="-15" width="30" height="33" rx="13" fill="url(#nhSk)" stroke="#b8774a" stroke-width="1.4"/>
      <g fill="url(#nhSk)" stroke="#b8774a" stroke-width="1.3"><ellipse cx="-12" cy="-9" rx="8" ry="5.2"/><ellipse cx="-13" cy="-1" rx="8.4" ry="5.2"/><ellipse cx="-13" cy="7" rx="8.2" ry="5.2"/><ellipse cx="-11.5" cy="14.5" rx="7.2" ry="4.8"/></g>
      <path d="M-4 -16 C2 -22 12 -20 15 -13 C12 -9 4 -9 -2 -10 Z" fill="url(#nhSk)" stroke="#b8774a" stroke-width="1.3"/>
      <path d="M-6 -13 q8 -4 14 0" stroke="#fff" stroke-width="1.6" opacity=".55" fill="none" stroke-linecap="round"/>
      <path d="M-17 -6 q-2 3 0 6 M-17 2 q-2 3 0 6 M-16 10 q-2 3 0 5" stroke="#b8774a" stroke-width="1" fill="none" opacity=".6"/></g></svg>`;

  /* ---------- 撈魚池背景：各種不同的魚（頭都朝左） ---------- */
  const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x - r * 0.15}" cy="${y + r * 0.08}" r="${r * 0.62}" fill="#111"/><circle cx="${x - r * 0.4}" cy="${y - r * 0.3}" r="${r * 0.24}" fill="#fff"/>`;
  A.reef = {
    // 小丑魚：橘色身體、三條白帶
    clown: `<svg viewBox="0 0 120 70" aria-hidden="true"><defs>
      <radialGradient id="rfCl" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffd180"/><stop offset=".4" stop-color="#ff8f00"/><stop offset="1" stop-color="#d84315"/></radialGradient>
      <clipPath id="rfClC"><ellipse cx="56" cy="36" rx="44" ry="22"/></clipPath></defs>
      <path d="M94 36 C104 26 112 16 118 16 C114 28 114 44 118 56 C112 56 104 46 94 36Z" fill="#ff8f00" stroke="#1a1a1a" stroke-width="2.4"/>
      <path d="M40 16 C48 4 70 4 80 15Z" fill="#ff8f00" stroke="#1a1a1a" stroke-width="2.4"/><path d="M50 56 C56 66 68 66 72 56Z" fill="#ff8f00" stroke="#1a1a1a" stroke-width="2.2"/>
      <ellipse cx="56" cy="36" rx="44" ry="22" fill="url(#rfCl)"/>
      <g clip-path="url(#rfClC)" stroke="#1a1a1a" stroke-width="2"><path d="M30 6 C22 26 24 48 32 66 L42 66 C34 48 32 26 40 6Z" fill="#fff"/><path d="M58 6 C52 24 52 48 58 66 L70 66 C64 48 64 24 70 6Z" fill="#fff"/><path d="M88 8 C84 24 84 48 88 64 L96 64 C92 48 92 24 96 8Z" fill="#fff"/></g>
      <ellipse cx="56" cy="36" rx="44" ry="22" fill="none" stroke="#1a1a1a" stroke-width="2"/>
      <ellipse cx="46" cy="24" rx="18" ry="5" fill="#fff" opacity=".35"/>${eye(22, 32, 5.5)}</svg>`,
    // 藍倒吊：藍身體、黑花紋、黃尾巴
    tang: `<svg viewBox="0 0 120 80" aria-hidden="true"><defs>
      <radialGradient id="rfTg" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#82b1ff"/><stop offset=".45" stop-color="#2962ff"/><stop offset="1" stop-color="#0d2a8a"/></radialGradient></defs>
      <path d="M94 40 L118 20 C112 34 112 46 118 60Z" fill="#ffd600" stroke="#c49000" stroke-width="1.5"/>
      <path d="M20 26 C34 6 76 4 96 30 C100 36 100 44 96 50 C76 76 34 74 20 54 C14 46 14 34 20 26Z" fill="url(#rfTg)" stroke="#0d2a8a" stroke-width="2"/>
      <path d="M34 22 C52 14 76 16 92 34 C80 30 70 36 62 46 C56 54 44 56 36 50 C48 46 54 38 50 30 C46 26 40 24 34 22Z" fill="#0a1033" opacity=".9"/>
      <path d="M28 18 C50 2 80 6 96 28" stroke="#0a1033" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M42 50 C46 60 56 62 60 56" stroke="#ffd600" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="40" cy="28" rx="14" ry="4" fill="#fff" opacity=".3"/>${eye(26, 36, 5)}</svg>`,
    // 神仙魚：高高的三角形、長長的鰭和直條紋
    angel: `<svg viewBox="0 0 100 120" aria-hidden="true"><defs>
      <linearGradient id="rfAn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffde7"/><stop offset=".5" stop-color="#ffe082"/><stop offset="1" stop-color="#bcaaa4"/></linearGradient>
      <clipPath id="rfAnC"><path d="M10 60 C24 34 50 28 70 44 C78 52 78 68 70 76 C50 92 24 86 10 60Z"/></clipPath></defs>
      <path d="M40 36 C52 14 66 4 82 2 C74 18 72 34 70 46Z" fill="url(#rfAn)" stroke="#8d6e63" stroke-width="1.5"/>
      <path d="M40 84 C52 106 66 116 82 118 C74 102 72 86 70 74Z" fill="url(#rfAn)" stroke="#8d6e63" stroke-width="1.5"/>
      <path d="M68 60 L92 46 C88 56 88 64 92 74Z" fill="#ffe082" stroke="#8d6e63" stroke-width="1.5"/>
      <path d="M30 76 C30 94 26 108 20 116" stroke="#ffcc80" stroke-width="2" fill="none"/>
      <path d="M10 60 C24 34 50 28 70 44 C78 52 78 68 70 76 C50 92 24 86 10 60Z" fill="url(#rfAn)" stroke="#8d6e63" stroke-width="2"/>
      <g clip-path="url(#rfAnC)" fill="#3e2723" opacity=".75"><rect x="28" y="20" width="5" height="80"/><rect x="46" y="20" width="6" height="80"/><rect x="62" y="20" width="5" height="80"/></g>
      <path d="M46 6 C54 2 60 2 66 8" stroke="#3e2723" stroke-width="3" opacity=".6" fill="none"/>
      <ellipse cx="32" cy="50" rx="12" ry="4" fill="#fff" opacity=".45"/>${eye(22, 58, 5)}</svg>`,
    // 河豚：圓圓的黃色身體，有小刺和斑點
    puffer: `<svg viewBox="0 0 100 90" aria-hidden="true"><defs>
      <radialGradient id="rfPf" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#fffde7"/><stop offset=".45" stop-color="#ffd54f"/><stop offset="1" stop-color="#c79100"/></radialGradient></defs>
      <path d="M78 46 L96 34 C93 42 93 50 96 58Z" fill="#ffca28" stroke="#9c6d00" stroke-width="1.5"/>
      <g stroke="#9c6d00" stroke-width="2" stroke-linecap="round"><path d="M44 10 l-2 -7 M60 12 l3 -7 M28 18 l-5 -5 M74 22 l6 -5 M20 34 l-7 -3 M18 54 l-7 3 M28 72 l-5 6 M46 80 l-1 7 M62 78 l3 7 M76 66 l6 5"/></g>
      <circle cx="46" cy="45" r="34" fill="url(#rfPf)" stroke="#9c6d00" stroke-width="2"/>
      <path d="M18 56 C30 76 62 80 76 60 C66 70 36 72 18 56Z" fill="#fff8e1" opacity=".8"/>
      <g fill="#8d6e00" opacity=".55"><circle cx="50" cy="24" r="2.5"/><circle cx="62" cy="32" r="2.5"/><circle cx="58" cy="46" r="2.5"/><circle cx="68" cy="50" r="2"/><circle cx="42" cy="34" r="2"/></g>
      <path d="M70 40 C78 36 80 46 72 48" fill="#ffca28" stroke="#9c6d00" stroke-width="1.4"/>
      <ellipse cx="36" cy="24" rx="12" ry="6" fill="#fff" opacity=".5" transform="rotate(-25 36 24)"/>
      ${eye(26, 40, 7)}<ellipse cx="14.5" cy="52" rx="3.5" ry="2.6" fill="#e65100"/></svg>`,
    // 錦鯉：白底紅斑、長長的尾巴
    koi: `<svg viewBox="0 0 160 60" aria-hidden="true"><defs>
      <linearGradient id="rfKo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#eceff1"/><stop offset="1" stop-color="#b0bec5"/></linearGradient>
      <clipPath id="rfKoC"><path d="M8 30 C14 14 40 8 70 12 C96 16 112 24 122 30 C112 36 96 44 70 48 C40 52 14 46 8 30Z"/></clipPath></defs>
      <path d="M118 30 C130 18 146 8 158 8 C150 20 148 26 140 30 C148 34 150 40 158 52 C146 52 130 42 118 30Z" fill="#fff" opacity=".85" stroke="#cfd8dc" stroke-width="1.2"/>
      <path d="M50 12 C60 0 84 2 94 15Z" fill="#fff" opacity=".8"/><path d="M40 46 C38 56 50 60 56 50Z M84 44 C86 54 96 56 98 46Z" fill="#fff" opacity=".8"/>
      <path d="M8 30 C14 14 40 8 70 12 C96 16 112 24 122 30 C112 36 96 44 70 48 C40 52 14 46 8 30Z" fill="url(#rfKo)" stroke="#cfd8dc" stroke-width="1.4"/>
      <g clip-path="url(#rfKoC)" fill="#e53935"><path d="M20 6 C34 18 44 22 52 10 C58 20 50 30 36 30 C24 30 18 20 20 6Z"/><path d="M64 4 C80 14 94 12 104 6 L108 30 C96 26 84 30 72 26 C66 20 62 12 64 4Z"/><ellipse cx="92" cy="40" rx="10" ry="6"/></g>
      <path d="M10 34 q-6 4 -4 10 M12 36 q-2 6 2 10" stroke="#ef9a9a" stroke-width="1.4" fill="none"/>
      <ellipse cx="60" cy="20" rx="26" ry="4" fill="#fff" opacity=".6"/>${eye(20, 26, 3.8)}</svg>`,
    // 鬥魚：紫紅色，大大飄逸的尾鰭
    betta: `<svg viewBox="0 0 130 100" aria-hidden="true"><defs>
      <radialGradient id="rfBt" cx="35%" cy="35%" r="75%"><stop offset="0" stop-color="#f48fb1"/><stop offset=".5" stop-color="#c2185b"/><stop offset="1" stop-color="#4a148c"/></radialGradient>
      <linearGradient id="rfBtF" x1="0" x2="1"><stop offset="0" stop-color="#ad1457" stop-opacity=".95"/><stop offset="1" stop-color="#7c4dff" stop-opacity=".55"/></linearGradient></defs>
      <path d="M70 46 C90 20 112 6 128 10 C120 26 126 44 120 50 C126 60 122 80 128 94 C110 96 88 80 70 54Z" fill="url(#rfBtF)"/>
      <path d="M78 46 l40 -26 M80 50 l42 0 M78 54 l40 26" stroke="#fce4ec" stroke-width="1" opacity=".5"/>
      <path d="M38 34 C46 14 66 12 78 30 C66 30 50 32 38 34Z" fill="url(#rfBtF)"/>
      <path d="M36 60 C40 84 62 96 80 94 C72 80 70 66 72 56Z" fill="url(#rfBtF)"/>
      <path d="M10 48 C18 34 44 32 66 40 C78 44 80 54 66 58 C44 66 18 62 10 48Z" fill="url(#rfBt)" stroke="#4a148c" stroke-width="1.6"/>
      <path d="M34 56 C30 66 24 72 18 76 C26 74 34 68 38 58Z" fill="#e040fb" opacity=".8"/>
      <ellipse cx="34" cy="42" rx="12" ry="3.5" fill="#fff" opacity=".4"/>${eye(20, 46, 4.2)}</svg>`,
    // 一小群斑馬魚一起游
    school: `<svg viewBox="0 0 160 80" aria-hidden="true"><defs>
      <linearGradient id="rfSc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3f2fd"/><stop offset=".5" stop-color="#b0bec5"/><stop offset="1" stop-color="#78909c"/></linearGradient>
      <g id="rfOne"><path d="M26 6 L36 0 C34 4 34 8 36 12Z" fill="#90a4ae"/><path d="M0 6 C6 0 20 0 28 6 C20 12 6 12 0 6Z" fill="url(#rfSc)"/><path d="M5 6 H25" stroke="#1565c0" stroke-width="1.6"/><path d="M6 8.4 H22" stroke="#1565c0" stroke-width="1" opacity=".7"/><circle cx="5" cy="5" r="1.4" fill="#111"/></g></defs>
      <use href="#rfOne" x="6" y="10"/><use href="#rfOne" x="40" y="4"/><use href="#rfOne" x="30" y="30"/><use href="#rfOne" x="74" y="18"/><use href="#rfOne" x="66" y="46"/><use href="#rfOne" x="108" y="34"/><use href="#rfOne" x="20" y="56"/><use href="#rfOne" x="104" y="62"/></svg>`,
  };

  A.pow = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2 L60 30 L90 14 L72 42 L98 52 L70 60 L84 90 L56 72 L48 98 L40 70 L10 86 L26 58 L2 48 L30 40 L14 12 L42 28Z" fill="#ffeb3b" stroke="#e65100" stroke-width="4" stroke-linejoin="round"/></svg>`;
})();
