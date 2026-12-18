/* =========================================================
   遊戲引擎：一回合（Round）＝ 一個遊戲場景 + 一串題目
   單人模式與雙人 PK（左右各一個 Round）共用
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, p = document) => p.querySelector(s);
  // 點選答案：手指／滑鼠一按下就判定（pointerdown），不等放開。
  // 平板上的 click 要等手指離開才觸發，答案會移動的遊戲（撈魚、射氣球）可能已換成旁邊的目標，
  // 瀏覽器也會把點擊「吸附」到附近的按鈕；兩人同時點（PK）時 click 也容易互相干擾。
  const onTap = (el, fn) => {
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      fn();
    });
    el.addEventListener('click', (e) => { if (e.detail === 0) fn(); }); // 鍵盤 Enter／空白鍵
  };
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffleIdx = (n) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const T = (t) => window.QBANK.renderText(t);
  // 動畫保險：畫面暫停更新時（切換視窗等）也會在時間到後繼續
  const done = (anim, ms) => Promise.race([anim.finished.catch(() => {}), wait(ms + 400)]).then(() => { try { anim.finish(); } catch (e) {} });

  /* ---------- 共用特效 ---------- */
  function burst(host, x, y, kind = 'star') {
    const set = kind === 'star' ? ['⭐', '✨', '🌟', '💫'] : kind === 'confetti' ? ['🎉', '🎊', '✨', '⭐'] : ['💦', '💧'];
    for (let i = 0; i < 10; i++) {
      const p = h('div', 'particle', set[i % set.length]);
      p.style.left = x + 'px'; p.style.top = y + 'px';
      host.appendChild(p);
      const a = Math.random() * Math.PI * 2, d = rand(50, 120);
      p.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.1) rotate(${rand(-90, 90)}deg)`, opacity: 0 }], { duration: rand(600, 950), easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => p.remove();
    }
  }
  function popText(host, x, y, text, cls = '') {
    const p = h('div', 'pop-text ' + cls, text);
    p.style.left = x + 'px'; p.style.top = y + 'px';
    host.appendChild(p);
    p.animate([{ transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-20px) scale(1.15)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-70px) scale(1)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => p.remove();
  }
  function center(el, host) {
    const r = el.getBoundingClientRect(), hr = host.getBoundingClientRect();
    return { x: r.left - hr.left + r.width / 2, y: r.top - hr.top + r.height / 2, w: r.width, h: r.height };
  }
  // 拋物線飛行
  function fly(el, from, to, dur = 650, lift = 160, spin = 0, scaleTo = 1) {
    const frames = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t - lift * 4 * t * (1 - t);
      frames.push({ transform: `translate(${x}px, ${y}px) translate(-50%,-50%) rotate(${spin * t}deg) scale(${1 + (scaleTo - 1) * t})` });
    }
    return done(el.animate(frames, { duration: dur, easing: 'linear', fill: 'forwards' }), dur);
  }

  /* =========================================================
     六種遊戲
     ========================================================= */
  const ART = () => window.ART;
  const TYPES = {};

  /* ---------- 立體特效 ---------- */
  function shake(el, mag = 1) {
    el.animate([{ transform: 'none' }, { transform: `translate(${-5 * mag}px, ${4 * mag}px)` }, { transform: `translate(${4 * mag}px, ${-3 * mag}px)` }, { transform: `translate(${-2 * mag}px, ${2 * mag}px)` }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
  }
  function impactRing(host, x, y, s = 1) {
    const e = h('div', 'impact-ring');
    e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--s', s);
    host.appendChild(e);
    done(e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 0 }], { duration: 430, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }), 430).then(() => e.remove());
  }
  function powFx(host, x, y, s = 1, text = '砰！') {
    const e = h('div', 'pow', `${ART().pow}<b>${text}</b>`);
    e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--s', s);
    host.appendChild(e);
    done(e.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(-20deg)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(6deg)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-60%) scale(.9)', opacity: 0 }], { duration: 750, easing: 'ease-out', fill: 'forwards' }), 750).then(() => e.remove());
  }
  function dust(host, x, y, s = 1) {
    for (let k = 0; k < 10; k++) {
      const d = h('i', 'dust');
      d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.setProperty('--s', s * rand(0.6, 1.3));
      host.appendChild(d);
      const a = rand(-0.2, 1) * Math.PI * (Math.random() < 0.5 ? 1 : -1) + (Math.random() < 0.5 ? 0 : Math.PI), dist = rand(40, 95) * s;
      done(d.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0.9 }, { transform: `translate(calc(-50% + ${Math.cos(a) * dist}px), calc(-50% + ${Math.sin(a) * dist * 0.4 - 18 * s}px)) scale(1.4)`, opacity: 0 }], { duration: rand(450, 750), easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }), 750).then(() => d.remove());
    }
  }
  // 場景座標 → 特效層座標
  const toFx = (r, x, y) => { const a = r.arena.getBoundingClientRect(), f = r.fx.getBoundingClientRect(); return { x: a.left - f.left + x, y: a.top - f.top + y }; };

  /* ---------- 鎚子：滑鼠跟隨、揮動 ---------- */
  function makeHammer(r) {
    const a = r.arena;
    const hm = h('div', 'hammer', `<div class="hm-shadow"></div><div class="hm-aim"></div>${ART().hammerTrail}<div class="hm-arm">${ART().hammer3d}</div>`);
    a.appendChild(hm);
    const arm = $('.hm-arm', hm), trail = $('.hm-trail', hm), shadow = $('.hm-shadow', hm);
    const st = { x: 0, y: 0, s: 1, busy: false };
    const scaleAt = (y) => { const f = y / (a.clientHeight || 1); return Math.max(0.74, Math.min(1.04, 0.74 + ((f - 0.45) / 0.5) * 0.3)); };
    st.place = (x, y, s = scaleAt(y), dur = 0) => {
      Object.assign(st, { x, y, s });
      hm.style.transition = dur ? `transform ${dur}ms cubic-bezier(.3,.7,.4,1)` : 'none';
      hm.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    };
    st.swing = async (onImpact) => {
      st.busy = true;
      hm.classList.add('swinging');
      const T = 470, IMP = 0.56;
      arm.animate([
        { transform: 'rotate(-42deg)', easing: 'cubic-bezier(.25,.6,.4,1)' },
        { transform: 'rotate(18deg)', offset: 0.34, easing: 'cubic-bezier(.7,0,1,.5)' },
        { transform: 'rotate(-93deg)', offset: IMP, easing: 'ease-out' },
        { transform: 'rotate(-79deg)', offset: 0.66, easing: 'ease-in-out' },
        { transform: 'rotate(-90deg)', offset: 0.75, easing: 'ease-in-out' },
        { transform: 'rotate(-42deg)' },
      ], { duration: T });
      trail.animate([{ opacity: 0 }, { opacity: 0, offset: 0.36 }, { opacity: 1, offset: 0.52 }, { opacity: 0, offset: 0.64 }, { opacity: 0 }], { duration: T });
      shadow.animate([{ transform: 'translate(-50%,-50%) scale(1.5)', opacity: 0.18 }, { transform: 'translate(-50%,-50%) scale(1.8)', opacity: 0.12, offset: 0.34 }, { transform: 'translate(-50%,-50%) scale(.85)', opacity: 0.5, offset: IMP }, { transform: 'translate(-50%,-50%) scale(1.5)', opacity: 0.18 }], { duration: T });
      await wait(T * IMP);
      onImpact && onImpact();
      await wait(T * (1 - IMP));
      hm.classList.remove('swinging');
      st.busy = false;
    };
    // 滑鼠：鎚子跟著游標；觸控：點哪裡就敲哪裡
    a.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || st.busy) return;
      const rc = a.getBoundingClientRect();
      st.place(e.clientX - rc.left, e.clientY - rc.top);
      hm.classList.add('follow'); a.classList.add('aiming');
    });
    a.addEventListener('pointerleave', () => { hm.classList.remove('follow'); a.classList.remove('aiming'); });
    a.addEventListener('pointerdown', (e) => {
      if (st.busy || r.locked || e.target.closest('.mole')) return;
      const rc = a.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
      st.place(x, y);
      st.swing(() => { window.SND.play('whack'); const p = toFx(r, x, y); dust(r.fx, p.x, p.y, st.s * 0.8); });
    });
    return st;
  }

  /* ---------- 撈網：手拿著網子，滑鼠跟隨，答題時撈魚 ---------- */
  function makeNetHand(r) {
    const a = r.arena;
    const nh = h('div', 'net-hand', `<div class="nh-shadow"></div><div class="nh-rig">${ART().netPoi}<div class="nh-catch"></div><div class="nh-wet"></div>${ART().netArm}</div>`);
    a.appendChild(nh);
    const st = { x: 0, y: 0, s: 1, busy: false, el: nh, rig: $('.nh-rig', nh), catch: $('.nh-catch', nh) };
    const scaleAt = (y) => { const f = y / (a.clientHeight || 1); return Math.max(0.82, Math.min(1.06, 0.82 + f * 0.26)); };
    st.place = (x, y, dur = 0, s = scaleAt(y)) => {
      Object.assign(st, { x, y, s });
      nh.style.transition = dur ? `transform ${dur}ms cubic-bezier(.35,.1,.3,1)` : 'none';
      nh.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
      return wait(dur);
    };
    // 休息時停在右下角，網子和握著的手都要看得到
    st.rest = (dur = 0) => st.place(a.clientWidth * 0.86, a.clientHeight - (st.rig.offsetHeight || 0) * 0.74, dur);
    st.setBusy = (b) => { st.busy = b; nh.classList.toggle('busy', b); if (b) a.classList.remove('aiming'); };
    a.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || st.busy) return;
      const rc = a.getBoundingClientRect();
      st.place(e.clientX - rc.left, e.clientY - rc.top, 60);
      a.classList.add('aiming');
    });
    a.addEventListener('pointerleave', () => { a.classList.remove('aiming'); if (!st.busy) st.rest(450); });
    requestAnimationFrame(() => st.rest());
    return st;
  }

  /* ----- 1. 打地鼠 ----- */
  // 透視排列：後排遠而小、前排近而大，中間略成弧形
  const HOLE_POS = [[28, 55, 0.78], [50, 53, 0.78], [72, 55, 0.78], [16, 97, 1], [50, 99, 1], [84, 97, 1]];
  function lawnSVG() {
    const vpx = 500, k = 0.6; // 消失點在畫面上方很遠處
    let s = `<svg class="ms-lawn" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><defs>
      <linearGradient id="lawnDepth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08140a" stop-opacity=".62"/><stop offset=".35" stop-color="#08140a" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
      <radialGradient id="lawnLight" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#fff3c2" stop-opacity=".28"/><stop offset="1" stop-color="#fff3c2" stop-opacity="0"/></radialGradient></defs>
      <rect width="1000" height="600" fill="#5c9831"/>`;
    for (let x1 = -1300; x1 < 2300; x1 += 200) { const x2 = x1 + 100, t = (x) => vpx + (x - vpx) * k; s += `<polygon points="${t(x1)},0 ${t(x2)},0 ${x2},600 ${x1},600" fill="#6cab3c"/>`; }
    [70, 150, 245, 360, 480].forEach((y, i) => { s += `<rect x="0" y="${y}" width="1000" height="${10 + i * 7}" fill="#fff" opacity=".035"/>`; });
    return s + '<rect width="1000" height="600" fill="url(#lawnLight)"/><rect width="1000" height="600" fill="url(#lawnDepth)"/></svg>';
  }
  function stringLights(n = 16) {
    const bez = (p0, p1, p2, t) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;
    let bulbs = '';
    for (let i = 0; i < n; i++) {
      const sw = i < n / 2 ? 0 : 1, t = ((i % (n / 2)) + 0.5) / (n / 2);
      const x = bez(sw * 50, sw * 50 + 25, sw * 50 + 50, t), y = bez(8, 70, 8, t);
      bulbs += `<i style="left:${x}%;top:${y}%;--c:${['#ffe082', '#ff8a80', '#80d8ff', '#ccff90', '#ffd180'][i % 5]};animation-delay:${-rand(0, 3)}s"></i>`;
    }
    return `<svg class="sl-wire" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q25 74 50 4 Q75 74 100 4" stroke="#2a1a10" stroke-width="1.2" fill="none" vector-effect="non-scaling-stroke"/></svg>${bulbs}`;
  }
  TYPES.mole = {
    name: '打地鼠挑戰', short: '打地鼠', emoji: '🔨',
    setup(r) {
      const a = r.arena;
      a.innerHTML = `${ART().defs3d}<div class="mole-scene"><div class="ms-trees"></div><div class="ms-fence"></div><div class="ms-lights">${stringLights()}</div><div class="ms-bushes"></div>${lawnSVG()}<div class="ms-glow"></div></div><div class="mole-field"></div><div class="ms-vignette"></div>`;
      r.holes = [];
      const f = $('.mole-field', a);
      HOLE_POS.forEach(([x, y, s]) => {
        const hole = h('div', 'hole');
        hole.style.cssText = `left:${x}%;top:${y}%;--s:${s}`;
        hole.innerHTML = `${ART().holeBack}<div class="mole-wrap"></div>${ART().holeLip}`;
        f.appendChild(hole); r.holes.push(hole);
      });
      r.hammer = makeHammer(r);
    },
    show(r, q) {
      const slots = shuffleIdx(6).slice(0, 4);
      r.holes.forEach((hl) => { hl.querySelector('.mole-wrap').innerHTML = ''; hl.classList.remove('up', 'duck', 'sink'); });
      r.targets = q.opts.map((o, i) => {
        const hl = r.holes[slots[i]];
        const [p1, p2] = ART().moleFur(i);
        const m = h('button', 'mole target', `<div class="mole-body">${ART().mole3d(i)}<div class="dizzy-ring"><i>⭐</i><i>✨</i><i>⭐</i></div></div><span class="opt-label">${r.keyHint(i)}${T(o)}</span>`);
        m.style.cssText = `--p1:${p1};--p2:${p2}`;
        m.querySelector('.lids').style.animationDelay = -rand(0, 4) + 's';
        onTap(m, () => r.choose(i, m));
        hl.querySelector('.mole-wrap').appendChild(m);
        setTimeout(() => hl.classList.add('up'), 120 + i * 130);
        return m;
      });
      // 地鼠偶爾換洞（慢速，不影響閱讀）
      clearInterval(r.moleTimer);
      r.moleTimer = setInterval(() => {
        if (r.locked) return;
        const empty = r.holes.filter((hl) => !hl.querySelector('.mole'));
        const full = r.holes.filter((hl) => hl.querySelector('.mole'));
        if (!empty.length) return;
        const from = full[Math.floor(Math.random() * full.length)], to = empty[Math.floor(Math.random() * empty.length)];
        from.classList.remove('up');
        setTimeout(() => { if (r.locked) { from.classList.add('up'); return; } to.querySelector('.mole-wrap').appendChild(from.querySelector('.mole')); to.classList.add('up'); }, 380);
      }, 5200);
    },
    async resolve(r, i, ok, el) {
      clearInterval(r.moleTimer);
      const hole = el.closest('.hole'), body = el.querySelector('.mole-body');
      const s = parseFloat(hole.style.getPropertyValue('--s')) || 1;
      const ar = r.arena.getBoundingClientRect(), br = body.getBoundingClientRect(), hr = hole.getBoundingClientRect();
      // 答對：敲在地鼠頭頂；答錯：地鼠先躲進洞，鎚子敲到洞口
      const sx = br.left - ar.left + br.width / 2;
      const sy = ok ? br.top - ar.top + br.height * 0.14 : hr.bottom - ar.top - hr.width * 0.2;
      r.hammer.place(sx, sy, s, 110);
      await wait(120);
      if (!ok) setTimeout(() => { hole.classList.add('duck'); hole.classList.remove('up'); }, 120);
      await r.hammer.swing(() => {
        window.SND.play('whack');
        shake(r.arena, s);
        const p = toFx(r, sx, sy);
        if (ok) {
          el.classList.add('bonked', 'dizzy');
          impactRing(r.fx, p.x, p.y + br.height * 0.12, s);
          powFx(r.fx, p.x - br.width * 0.55, p.y - br.height * 0.05, s);
          burst(r.fx, p.x, p.y);
        } else {
          dust(r.fx, p.x, p.y, s);
          impactRing(r.fx, p.x, p.y, s * 0.8);
        }
      });
      if (ok) {
        await wait(260);
        hole.classList.add('sink'); hole.classList.remove('up');
        await wait(420);
      } else {
        await wait(150);
        hole.classList.remove('duck');
        el.classList.add('laugh'); hole.classList.add('up');
        await wait(650);
      }
    },
    cleanup(r) { clearInterval(r.moleTimer); },
  };

  /* ---------- 共用：透視地板、拋物線、碎片、水波 ---------- */
  // 透視地板：直線往遠方的消失點收斂，橫線越遠越密
  function floorSVG(base, line, cls = 'pf-floor', k = 0.55) {
    const vp = 500, t = (x) => vp + (x - vp) * k;
    let s = `<svg class="${cls}" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pfShade${cls}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".5" stop-color="#000" stop-opacity=".15"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect width="1000" height="600" fill="${base}"/>`;
    for (let x = -1000; x <= 2000; x += 125) s += `<line x1="${t(x)}" y1="0" x2="${x}" y2="600" stroke="${line}" stroke-width="3"/>`;
    [28, 70, 128, 205, 305, 435].forEach((y) => (s += `<line x1="0" y1="${y}" x2="1000" y2="${y}" stroke="${line}" stroke-width="${2 + y / 160}"/>`));
    return s + `<rect width="1000" height="600" fill="url(#pfShade${cls})"/></svg>`;
  }
  // 拋物線＋遠近縮放：s0→s1 模擬物體往遠處飛
  function arc(el, from, to, dur, lift, s0 = 1, s1 = 1, extra = () => '', easing = 'linear') {
    const frames = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18, x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t - lift * 4 * t * (1 - t);
      frames.push({ transform: `translate(${x}px, ${y}px) translate(-50%,-50%) scale(${s0 + (s1 - s0) * t}) ${extra(t)}` });
    }
    return done(el.animate(frames, { duration: dur, easing, fill: 'forwards' }), dur);
  }
  function shreds(host, x, y, col) {
    for (let k = 0; k < 10; k++) {
      const p = h('i', 'shred');
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = col;
      host.appendChild(p);
      const a = rand(0, Math.PI * 2), d = rand(40, 120);
      done(p.animate([{ transform: 'translate(-50%,-50%) rotate(0) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d * 0.7 + 70}px)) rotate(${rand(-500, 500)}deg) scale(.6)`, opacity: 0 }], { duration: rand(550, 850), easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' }), 850).then(() => p.remove());
    }
  }
  function ripple(host, x, y, n = 3, s = 1) {
    for (let k = 0; k < n; k++) {
      const e = h('i', 'ripple');
      e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.setProperty('--s', s);
      host.appendChild(e);
      done(e.animate([{ transform: 'scale(.2)', opacity: 0.9 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 900, delay: k * 160, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'both' }), 900 + k * 160).then(() => e.remove());
    }
  }
  const rel = (el, host) => { const a = el.getBoundingClientRect(), b = host.getBoundingClientRect(); return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2, w: a.width, h: a.height, top: a.top - b.top, bottom: a.bottom - b.top }; };

  /* ----- 2. 套圈圈 ----- */
  const bottleColors = [['#4fc3f7', '#0277bd'], ['#ef5350', '#b71c1c'], ['#ffca28', '#f57f17'], ['#81c784', '#2e7d32']];
  const ringCols = ['#e91e63', '#ffeb3b', '#00e5ff', '#76ff03', '#ff9100'];
  // 前排兩支近而大、後排兩支遠而小
  const RING_POS = [[18, 80, 1], [39, 63, 0.8], [61, 63, 0.8], [82, 80, 1]];
  TYPES.ring = {
    name: '套圈圈達人', short: '套圈圈', emoji: '⭕',
    setup(r) {
      const shelf = (arr) => `<div class="shelf"><div class="shelf-items">${arr.map((e) => `<span>${e}</span>`).join('')}</div><div class="shelf-board"></div></div>`;
      r.arena.innerHTML = `<div class="rg-scene">
        <div class="rg-wall">${shelf(['🧸', '🐼', '🦄', '🐥', '🚗', '🎁', '🐻', '🪀', '🐰'])}${shelf(['🍭', '🐳', '🦖', '🐯', '🎀', '🧃', '🐙', '🦊', '🐸'])}</div>
        <div class="ms-lights">${stringLights(14)}</div>
        <div class="rg-table">${floorSVG('#2f7d32', 'rgba(255,255,255,.16)', 'pf-ring')}</div>
        <div class="rg-skirt"></div><div class="ms-vignette"></div></div>
        <div class="ring-rows"></div>
        <div class="ring-hand"><div class="rh-shadow"></div><div class="rh-ring"></div></div>`;
      r.ringN = 0;
      $('.rh-ring', r.arena).innerHTML = ART().ring3d(ringCols[0]);
    },
    show(r, q) {
      const row = $('.ring-rows', r.arena);
      row.innerHTML = '';
      r.targets = q.opts.map((o, i) => {
        const [c1, c2] = bottleColors[i], [x, y, s] = RING_POS[i];
        const b = h('button', 'bottle target', `<div class="bottle-img"><div class="bt-shadow"></div>${ART().bottle3d(c1, c2)}</div><span class="opt-label">${r.keyHint(i)}${T(o)}</span>`);
        b.style.cssText = `left:${x}%;top:${y}%;--s:${s};animation-delay:${i * 0.08}s;z-index:${s === 1 ? 2 : 1}`;
        onTap(b, () => r.choose(i, b));
        row.appendChild(b);
        return b;
      });
    },
    async resolve(r, i, ok, el) {
      const hand = $('.ring-hand', r.arena), col = ringCols[r.ringN % ringCols.length];
      const ring = h('div', 'flying-ring', ART().ring3d(col));
      r.fx.appendChild(ring);
      const img = el.querySelector('.bottle-img'), bi = rel(img, r.fx), from = rel($('.rh-ring', r.arena), r.fx);
      const fit = (bi.w * 1.1) / ring.offsetWidth; // 圈要比瓶身寬一點才套得進去
      hand.classList.add('thrown');
      window.SND.play('throw');
      const side = Math.random() < 0.5 ? -1 : 1;
      const above = { x: bi.x + (ok ? 0 : side * bi.w * 0.5), y: bi.top - bi.h * 0.05 };
      await arc(ring, from, above, 640, 150, 1, fit, (t) => `rotate(${Math.sin(t * Math.PI * 2.5) * 12}deg)`);
      if (ok) {
        // 換成前後兩半的圈，前半圈蓋住瓶身，沿著瓶子往下掉
        ring.remove();
        const back = h('div', 'ring-on ro-back', ART().ringHalf(col, false)), front = h('div', 'ring-on ro-front', ART().ringHalf(col, true));
        img.prepend(back); img.appendChild(front);
        const kf = [{ top: '-3%', easing: 'cubic-bezier(.55,0,1,.45)' }, { top: '95%', offset: 0.62, easing: 'ease-out' }, { top: '88%', offset: 0.8, easing: 'ease-in' }, { top: '95%' }];
        const tilt = [{ rotate: '0deg' }, { rotate: '-7deg', offset: 0.62 }, { rotate: '4deg', offset: 0.8 }, { rotate: '0deg' }];
        await Promise.all([back, front].map((e) => { e.animate(tilt, { duration: 560, fill: 'forwards' }); return done(e.animate(kf, { duration: 560, fill: 'forwards' }), 560); }));
        window.SND.play('click');
        el.classList.add('ringed');
        burst(r.fx, bi.x, bi.top, 'confetti');
      } else {
        // 打到瓶口彈開，掉到桌上再彈一下
        window.SND.play('click');
        el.classList.add('clink');
        const land = { x: above.x + side * bi.w * 1.2, y: bi.bottom - bi.h * 0.02 };
        await arc(ring, above, land, 380, 40, fit, fit * 1.05, (t) => `rotate(${side * 50 * Math.sin(t * Math.PI)}deg)`);
        const land2 = { x: land.x + side * bi.w * 0.4, y: land.y + 2 };
        await arc(ring, land, land2, 260, 18, fit * 1.05, fit * 1.05, (t) => `rotate(${side * 14 * Math.sin(t * Math.PI)}deg) scaleY(${1 - 0.15 * Math.sin(t * Math.PI)})`);
        await done(ring.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 250, fill: 'forwards' }), 550);
      }
      ring.remove();
      r.ringN++;
      $('.rh-ring', r.arena).innerHTML = ART().ring3d(ringCols[r.ringN % ringCols.length]);
      hand.classList.remove('thrown');
    },
  };

  /* ----- 3. 投籃機 ----- */
  TYPES.hoop = {
    name: '投籃機高手', short: '投籃機', emoji: '🏀',
    setup(r) {
      r.arena.innerHTML = `<div class="hp-scene">
        <div class="hp-side l"></div><div class="hp-side r"></div>
        <div class="hp-back"><div class="hoop-lights"></div><div class="hp-score">后庄投籃機</div></div>
        <div class="hp-ramp">${floorSVG('#2c2350', 'rgba(255,255,255,.14)', 'pf-hoop', 0.62)}</div>
        <div class="hp-glow"></div></div>
        <div class="hoop-row"></div>
        <div class="ball-ready"><div class="ball-shadow"></div><div class="ball-spin">${ART().ball}</div></div>`;
      const lights = $('.hoop-lights', r.arena);
      for (let i = 0; i < 16; i++) lights.appendChild(h('i'));
    },
    show(r, q) {
      const row = $('.hoop-row', r.arena);
      row.innerHTML = '';
      r.targets = q.opts.map((o, i) => {
        const b = h('button', 'hoop target', `<span class="opt-label">${r.keyHint(i)}${T(o)}</span><div class="hoop-img">${ART().hoopBack}<div class="hoop-ball"></div>${ART().hoopFront}</div>`);
        b.style.animationDelay = -i * 0.7 + 's';
        onTap(b, () => r.choose(i, b));
        row.appendChild(b);
        return b;
      });
    },
    async resolve(r, i, ok, el) {
      const src = $('.ball-ready', r.arena), spin = $('.ball-spin', r.arena);
      el.style.animationPlayState = 'paused';
      const ball = h('div', 'flying-ball', ART().ball);
      r.fx.appendChild(ball);
      const from = rel(spin, r.fx), hi = el.querySelector('.hoop-img'), hp = rel(hi, r.fx);
      const rimY = hp.top + hp.h * (88 / 150), rimW = hp.w * (68 / 140), bw = ball.offsetWidth;
      const sEnd = Math.min(0.72, (rimW * 0.6) / bw); // 越遠越小，球要比籃框小
      src.classList.add('gone');
      window.SND.play('throw');
      const spinT = (t) => `rotate(${-600 * t}deg)`;
      if (ok) {
        const top = { x: hp.x, y: rimY - bw * sEnd * 0.55 };
        await arc(ball, from, top, 720, 210, 1, sEnd, spinT);
        // 球換到籃框前後兩層之間，從籃網穿過去
        ball.remove();
        const hb = el.querySelector('.hoop-ball');
        hb.innerHTML = ART().ball; hb.style.width = bw * sEnd + 'px';
        window.SND.play('swish');
        el.classList.add('swish');
        await done(hb.animate([{ transform: 'translate(-50%,-62%) rotate(-600deg)', opacity: 1 }, { transform: `translate(-50%, ${hi.offsetHeight * 0.34}px) rotate(-700deg)`, opacity: 1, offset: 0.7 }, { transform: `translate(-50%, ${hi.offsetHeight * 0.55}px) rotate(-740deg)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' }), 520);
        burst(r.fx, hp.x, rimY, 'star');
      } else {
        const side = Math.random() < 0.5 ? -1 : 1;
        const hit = { x: hp.x + side * rimW * 0.52, y: rimY - bw * sEnd * 0.4 };
        await arc(ball, from, hit, 720, 210, 1, sEnd, spinT);
        window.SND.play('click');
        el.classList.add('clank');
        const floor = { x: hit.x + side * rimW * 1.6, y: r.fx.clientHeight * 0.86 };
        // 彈出籃框後落到地板（越近越大），再小彈一下
        await arc(ball, hit, floor, 560, 60, sEnd, Math.min(1, sEnd * 1.5), (t) => `rotate(${-600 + side * 300 * t}deg)`, 'cubic-bezier(.3,0,.8,.6)');
        const floor2 = { x: floor.x + side * bw * 0.6, y: floor.y };
        await arc(ball, floor, floor2, 300, 26, Math.min(1, sEnd * 1.5), Math.min(1, sEnd * 1.5), (t) => `rotate(${-600 + side * (300 + 120 * t)}deg)`);
      }
      await wait(200);
      ball.remove();
      src.classList.remove('gone');
      spin.animate([{ transform: 'translateX(140%) rotate(260deg)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
      el.style.animationPlayState = '';
    },
  };

  /* ----- 4. 射氣球 ----- */
  const balloonCols = [['#ff5252', '#b71c1c'], ['#40c4ff', '#01579b'], ['#ffd740', '#ff8f00'], ['#b388ff', '#4527a0'], ['#69f0ae', '#1b5e20'], ['#ff80ab', '#ad1457']];
  TYPES.balloon = {
    name: '射氣球闖關', short: '射氣球', emoji: '🎈',
    setup(r) {
      r.arena.innerHTML = `<div class="bl-scene">
        <div class="bl-side l"></div><div class="bl-side r"></div>
        <div class="bl-board"><div class="board-deco"></div><div class="bl-stuck"></div></div>
        <div class="ms-lights">${stringLights(14)}</div>
        <div class="bl-counter"><div class="blc-top"></div><div class="blc-front"></div></div></div>
        <div class="balloon-row"></div>
        <div class="dart-ready">${ART().dart3d}</div>`;
      // 板子上掛滿小氣球（背景，不能點）
      const deco = $('.board-deco', r.arena);
      let s = '';
      for (let row = 0; row < 4; row++) for (let c = 0; c < 10; c++) {
        if (Math.random() < 0.18) continue;
        const [c1, c2] = balloonCols[(row * 3 + c) % 6];
        s += `<span style="left:${5 + c * 10 + rand(-2, 2)}%;top:${14 + row * 24 + rand(-3, 3)}%;rotate:${rand(-8, 8)}deg">${ART().balloon(c1, c2)}</span>`;
      }
      deco.innerHTML = s;
    },
    show(r, q) {
      const row = $('.balloon-row', r.arena);
      row.innerHTML = '';
      $('.bl-stuck', r.arena).innerHTML = '';
      const cols = balloonCols.slice().sort(() => Math.random() - 0.5);
      r.targets = q.opts.map((o, i) => {
        const b = h('button', 'balloon target', `<div class="balloon-img">${ART().balloon(cols[i][0], cols[i][1])}</div><span class="opt-label">${r.keyHint(i)}${T(o)}</span>`);
        b.dataset.c = cols[i][0];
        b.style.animationDelay = -rand(0, 3) + 's';
        b.style.animationDuration = rand(2.6, 3.6) + 's';
        onTap(b, () => r.choose(i, b));
        row.appendChild(b);
        return b;
      });
    },
    async resolve(r, i, ok, el) {
      const src = $('.dart-ready', r.arena), board = $('.bl-board', r.arena);
      el.style.animationPlayState = 'paused';
      const dart = h('div', 'flying-dart', ART().dart3d);
      r.fx.appendChild(dart);
      const from = rel(src, r.fx), bc = rel(el.querySelector('.balloon-img'), r.fx);
      const side = Math.random() < 0.5 ? -1 : 1;
      const tgt = ok ? { x: bc.x, y: bc.top + bc.h * 0.32 } : { x: bc.x + side * bc.w * 0.62, y: bc.top + bc.h * 0.2 };
      const ang = (Math.atan2(tgt.y - from.y, tgt.x - from.x) * 180) / Math.PI;
      src.classList.add('gone');
      window.SND.play('throw');
      // 飛鏢往板子飛：越飛越遠、越小，鏢身也因透視變短
      await arc(dart, from, tgt, 320, 26, 1, 0.55, (t) => `rotate(${ang - 8 * (1 - 2 * t)}deg) scaleX(${1 - 0.35 * t})`, 'cubic-bezier(.3,.1,.7,1)');
      dart.remove();
      const st = h('div', 'stuck-dart', ART().dart3d), br = rel(board, r.fx);
      st.style.left = tgt.x - (br.x - br.w / 2) + 'px'; st.style.top = tgt.y - (br.y - br.h / 2) + 'px'; st.style.setProperty('--ang', ang + 'deg');
      $('.bl-stuck', r.arena).appendChild(st);
      if (ok) {
        window.SND.play('pop');
        el.classList.add('popped');
        shreds(r.fx, bc.x, bc.top + bc.h * 0.32, el.dataset.c);
        powFx(r.fx, bc.x + bc.w * 0.3, bc.top + bc.h * 0.18, 0.75, '砰！');
        burst(r.fx, bc.x, bc.top + bc.h * 0.3, 'confetti');
      } else {
        window.SND.play('click');
        el.classList.add('wobble');
      }
      await wait(650);
      src.classList.remove('gone');
      src.animate([{ transform: 'translateX(-50%) translateY(60%) rotate(-78deg)', opacity: 0 }, { transform: 'translateX(-50%) rotate(-78deg)', opacity: 1 }], { duration: 300, easing: 'ease-out' });
      el.style.animationPlayState = '';
    },
  };

  /* ----- 5. 撈魚 ----- */
  const fishCols = [['#ff7043', '#bf360c'], ['#ffd54f', '#f57f17'], ['#f48fb1', '#ad1457'], ['#80deea', '#00838f'], ['#ce93d8', '#6a1b9a'], ['#aed581', '#33691e']];
  TYPES.fish = {
    name: '撈魚大作戰', short: '撈魚', emoji: '🐟',
    setup(r) {
      r.arena.innerHTML = `<div class="pool"><div class="pool-water">${floorSVG('#7cc9ee', 'rgba(255,255,255,.55)', 'pool-floor', 0.7)}
        <div class="pool-wall"></div><div class="caustic"></div><div class="reef"></div><div class="bubbles"></div><div class="fish-lanes"></div><div class="surface"></div><div class="ripples"></div></div></div>
        <div class="bucket">${ART().bucket}</div>`;
      // 背景：各種不同的魚在深水裡游（點不到，只是氣氛）
      const reef = $('.reef', r.arena), kinds = ['clown', 'tang', 'angel', 'puffer', 'koi', 'betta', 'school', 'clown', 'tang', 'school'];
      kinds.sort(() => Math.random() - 0.5).forEach((k, n) => {
        const far = n % 3 !== 0, dur = far ? rand(22, 34) : rand(15, 22);
        const f = h('div', `rf ${Math.random() < 0.5 ? 'l' : 'r'} ${far ? 'far' : 'mid'}`, `<div class="rf-b">${ART().reef[k]}</div>`);
        f.style.cssText = `top:${(8 + (n * 83) % 80).toFixed(1)}%;--w:${(far ? rand(8.5, 11.5) : rand(12, 15.5)) * (k === 'koi' || k === 'school' ? 1.5 : 1)}cqh;animation-duration:${dur}s;animation-delay:${-rand(0, dur)}s`;
        f.querySelector('.rf-b').style.animationDelay = -rand(0, 3) + 's';
        reef.appendChild(f);
      });
      r.net = makeNetHand(r);
      const bb = $('.bubbles', r.arena);
      for (let i = 0; i < 12; i++) { const b = h('i'); b.style.left = rand(2, 98) + '%'; b.style.animationDelay = -rand(0, 6) + 's'; b.style.animationDuration = rand(4, 8) + 's'; bb.appendChild(b); }
      clearInterval(r.rippleTimer);
      r.rippleTimer = setInterval(() => { const rp = $('.ripples', r.arena); if (rp && !document.hidden) ripple(rp, rand(0.1, 0.9) * rp.clientWidth, rand(0.1, 0.9) * rp.clientHeight, 1, 0.6); }, 1400);
    },
    show(r, q) {
      const lanes = $('.fish-lanes', r.arena);
      lanes.innerHTML = '';
      const cols = fishCols.slice().sort(() => Math.random() - 0.5);
      r.targets = q.opts.map((o, i) => {
        const lane = h('div', 'lane');
        const dir = i % 2 ? 'rtl' : 'ltr';
        const f = h('button', `fishy target ${dir}`, `<div class="fish-img"><div class="fish-shadow"></div>${ART().fish(cols[i][0], cols[i][1], i)}</div><span class="opt-label">${r.keyHint(i)}${T(o)}</span>`);
        f.style.animationDuration = rand(16, 22) + 's';
        f.style.animationDelay = -rand(0, 14) + 's';
        f.style.setProperty('--ds', [0.8, 0.88, 0.96, 1.04][i]); // 上面的魚遠、下面的魚近
        onTap(f, () => r.choose(i, f));
        lane.appendChild(f); lanes.appendChild(lane);
        return f;
      });
      if (!r.net.busy && !r.arena.classList.contains('aiming')) r.net.rest(300);
    },
    async resolve(r, i, ok, el) {
      const fi = el.querySelector('.fish-img'), svg = fi.querySelector('svg');
      el.style.animationPlayState = 'paused'; fi.style.animationPlayState = 'paused';
      const net = r.net, rig = net.rig, c = rel(svg, r.arena), rp = $('.ripples', r.arena), pc = rel(svg, rp);
      net.setBusy(true);
      // 1. 手把網子移到魚的正上方
      await net.place(c.x, c.y, 300);
      // 2. 網子壓進水裡
      rig.classList.add('dip'); net.el.classList.add('dipping');
      await wait(170);
      window.SND.play('splash');
      ripple(rp, pc.x, pc.y, 3, 1.2);
      const fp = rel(svg, r.fx);
      burst(r.fx, fp.x, fp.y, 'water');
      const flip = new DOMMatrix(getComputedStyle(fi).transform).a < 0 ? -1 : 1;
      if (ok) {
        net.catch.innerHTML = svg.outerHTML;
        net.catch.style.setProperty('--flip', flip);
        el.classList.add('caught');
      } else {
        el.classList.add('escape');
      }
      await wait(200);
      // 3. 撈起來，網子滴水
      rig.classList.remove('dip'); net.el.classList.remove('dipping');
      await net.place(c.x, c.y - c.h * 0.55, 260, net.s * 1.06);
      const np = toFx(r, net.x, net.y + 10);
      burst(r.fx, np.x, np.y, 'water');
      if (ok) {
        // 4. 移到水桶上方，把魚倒進去
        await wait(120);
        const bk = rel($('.bucket svg', r.arena), r.arena);
        await net.place(bk.x - bk.w * 0.62, bk.top + bk.h * 0.05, 480, 0.94);
        rig.classList.add('dump');
        await wait(170);
        const cs = net.catch.querySelector('svg'), from = rel(cs, r.fx), bt = rel($('.bucket svg', r.arena), r.fx);
        const fly = h('div', 'fish-fly', cs.outerHTML);
        fly.style.width = from.w + 'px';
        r.fx.appendChild(fly);
        net.catch.innerHTML = '';
        await arc(fly, from, { x: bt.x, y: bt.top + bt.h * 0.32 }, 380, 60, 1, 0.55, (t) => `scaleX(${flip}) rotate(${-10 + 70 * t}deg)`, 'cubic-bezier(.4,0,.7,1)');
        fly.remove();
        const bucket = $('.bucket', r.arena);
        bucket.classList.remove('plop'); void bucket.offsetWidth; bucket.classList.add('plop');
        burst(r.fx, bt.x, bt.top + bt.h * 0.25, 'water');
        await wait(160);
        rig.classList.remove('dump');
      } else {
        // 魚溜走了：空網子甩一甩
        rig.classList.add('shake');
        await wait(620);
        rig.classList.remove('shake');
      }
      net.setBusy(false);
      net.rest(420);
    },
    cleanup(r) { clearInterval(r.rippleTimer); },
  };

  /* ----- 6. 夾娃娃 ----- */
  TYPES.claw = {
    name: '夾娃娃達人', short: '夾娃娃', emoji: '🧸',
    setup(r) {
      r.arena.innerHTML = `<div class="claw-machine">
        <div class="cm-marquee"><b>后庄夾娃娃</b></div>
        <div class="claw-glass">
          <div class="cg-back"></div><div class="cg-side l"></div><div class="cg-side r"></div><div class="cg-floor"></div>
          <div class="doll-pile"></div><div class="doll-row"></div><div class="claw-chute"><span>出口</span></div>
          <div class="claw-top"><div class="claw-rail"></div><div class="claw-carriage"><div class="cc-block"></div><div class="claw-cable"></div><div class="claw-head">${ART().claw}</div></div></div>
          <div class="cg-reflect"></div>
        </div></div>`;
      const pile = $('.doll-pile', r.arena);
      const ds = ART().dolls;
      for (let i = 0; i < 9; i++) { const d = ds[Math.floor(Math.random() * ds.length)]; const s = h('div', 'pile-doll', ART().doll(d, { uid: 'p' + i + r.side })); s.style.left = i * 9 + rand(-2, 2) + '%'; s.style.transform = `rotate(${rand(-25, 25)}deg)`; pile.appendChild(s); }
    },
    show(r, q) {
      const row = $('.doll-row', r.arena);
      row.innerHTML = '';
      const ds = ART().dolls;
      const car = $('.claw-carriage', r.arena);
      if (!car.style.left) car.style.left = '50%';
      $('.claw-cable', r.arena).style.height = '';
      r.targets = q.opts.map((o, i) => {
        const d = ds[Math.floor(Math.random() * ds.length)];
        const b = h('button', 'prize-doll target', `<div class="doll-img">${ART().doll(d, { uid: 'q' + i + r.side + r.i })}</div><span class="opt-label">${r.keyHint(i)}${T(o)}</span>`);
        onTap(b, () => r.choose(i, b));
        row.appendChild(b);
        return b;
      });
    },
    async resolve(r, i, ok, el) {
      const glass = $('.claw-glass', r.arena), car = $('.claw-carriage', r.arena), cable = $('.claw-cable', r.arena), head = $('.claw-head', r.arena);
      const di = el.querySelector('.doll-img'), d0 = rel(di, glass);
      window.SND.play('claw');
      // 1. 天車移到娃娃正上方，停下時爪子晃一晃
      car.style.transition = 'left .7s cubic-bezier(.45,0,.3,1)';
      car.style.left = d0.x + 'px';
      await wait(720);
      head.classList.remove('swing'); void head.offsetWidth; head.classList.add('swing');
      await wait(420);
      // 2. 放下爪子，爪尖到娃娃上半身
      const cr = rel($('.cc-block', car), glass), hh = head.getBoundingClientRect().height;
      const drop = Math.max(12, d0.top + d0.h * 0.42 - cr.bottom - hh * 0.86);
      cable.style.transition = 'height .75s cubic-bezier(.4,0,.6,1)'; cable.style.height = drop + 'px';
      await wait(780);
      head.classList.add('closed');
      window.SND.play('click');
      await wait(320);
      if (ok) {
        // 3. 夾起來、移到出口、放開
        el.classList.add('grabbed');
        const up = drop - 8;
        cable.style.transition = 'height .7s ease-in-out'; cable.style.height = '8px';
        di.style.transition = 'transform .7s ease-in-out'; di.style.transform = `translateY(${-up}px)`;
        await wait(720);
        const ch = rel($('.claw-chute', r.arena), glass);
        car.style.transition = 'left .8s cubic-bezier(.45,0,.3,1)'; car.style.left = ch.x + 'px';
        di.style.transition = 'transform .8s cubic-bezier(.45,0,.3,1)'; di.style.transform = `translate(${ch.x - d0.x}px, ${-up}px) rotate(-6deg)`;
        await wait(840);
        head.classList.remove('closed');
        di.style.transition = 'transform .42s cubic-bezier(.5,0,1,.5), opacity .42s .2s'; di.style.transform = `translate(${ch.x - d0.x}px, ${ch.y - d0.y + ch.h * 0.2}px) rotate(14deg) scale(.8)`; di.style.opacity = '0';
        await wait(440);
        burst(r.fx, rel($('.claw-chute', r.arena), r.fx).x, rel($('.claw-chute', r.arena), r.fx).top, 'confetti');
        window.SND.play('coin');
      } else {
        // 3. 拉到一半滑掉，娃娃掉回去彈一下
        const up = drop * 0.45;
        cable.style.transition = 'height .45s ease-in'; cable.style.height = Math.max(8, drop - up) + 'px';
        di.style.transition = 'transform .45s ease-in'; di.style.transform = `translateY(${-up}px) rotate(-8deg)`;
        await wait(470);
        head.classList.remove('closed');
        di.style.transition = 'none'; di.style.transform = '';
        await done(di.animate([{ transform: `translateY(${-up}px) rotate(-8deg)`, easing: 'cubic-bezier(.5,0,1,.5)' }, { transform: 'translateY(0) rotate(6deg)', offset: 0.55, easing: 'ease-out' }, { transform: `translateY(${-up * 0.2}px) rotate(-3deg)`, offset: 0.78, easing: 'ease-in' }, { transform: 'none' }], { duration: 620 }), 620);
        cable.style.transition = 'height .45s ease-in-out'; cable.style.height = '8px';
        await wait(300);
      }
      car.style.transition = 'left .6s ease-in-out'; car.style.left = '50%';
      cable.style.transition = 'height .4s ease-in-out'; cable.style.height = '8px';
    },
  };

  /* =========================================================
     Round
     ========================================================= */
  class Round {
    constructor(o) {
      Object.assign(this, { side: 'solo', perQuestionTime: 0, onAnswer: () => {}, onDone: () => {}, keys: null }, o);
      this.type = TYPES[this.typeKey];
      this.i = 0; this.score = 0; this.correct = 0; this.combo = 0; this.maxCombo = 0; this.locked = true; this.log = [];
      this.build();
    }
    keyHint(i) { return this.keys ? `<kbd>${this.keys[i].toUpperCase()}</kbd>` : ''; }
    build() {
      const pk = this.side !== 'solo';
      this.el = h('div', `stage stage-${this.typeKey} ${pk ? 'pk pk-' + this.side : ''}`);
      this.el.innerHTML = `
        <div class="stage-bg"></div>
        <div class="hud">
          ${pk ? `<div class="hud-team">${this.teamName}</div>` : ''}
          <div class="hud-box"><small>得分</small><b class="v-score">0</b></div>
          <div class="hud-box"><small>答對</small><b class="v-correct">0</b></div>
          <div class="hud-box combo"><small>連擊</small><b class="v-combo">0</b></div>
          <div class="hud-timer"><div class="hud-timer-fill"></div></div>
          <div class="hud-box"><small>題目</small><b class="v-prog">0/${this.questions.length}</b></div>
          ${pk ? '' : '<button class="hud-btn btn-music" title="音樂">♪</button><button class="hud-btn btn-quit" title="離開">✕</button>'}
        </div>
        <div class="qcard"><div class="qtag"></div><div class="qbody"><div class="qtext"></div><div class="qfig" title="點一下放大"></div></div><button class="say-btn" title="念題目" hidden>🔊</button></div>
        <div class="arena"></div>
        <div class="fx"></div>
        <div class="feedback" hidden></div>
        <div class="countdown"></div>`;
      this.host.appendChild(this.el);
      this.arena = $('.arena', this.el);
      this.fx = $('.fx', this.el);
      this.type.setup(this);
      const btnQ = $('.btn-quit', this.el);
      if (btnQ) btnQ.onclick = () => this.onQuit && this.onQuit();
      const btnM = $('.btn-music', this.el);
      if (btnM) { btnM.classList.toggle('off', !window.SND.S.bgm); btnM.onclick = () => { window.SND.S.bgm = !window.SND.S.bgm; btnM.classList.toggle('off', !window.SND.S.bgm); window.SND.S.bgm ? window.SND.startBgm() : window.SND.stopBgm(); this.onSettingsChange && this.onSettingsChange(); }; }
      $('.qfig', this.el).onclick = () => { const f = this.cur && this.cur.fig; if (f) window.APP.zoom(f); };
      $('.say-btn', this.el).onclick = () => this.cur && this.cur.say && window.SND.say(this.cur.say);
    }
    async start() {
      const cd = $('.countdown', this.el);
      for (const t of ['3', '2', '1', 'GO!']) {
        cd.textContent = t; cd.classList.remove('show'); void cd.offsetWidth; cd.classList.add('show');
        window.SND.play(t === 'GO!' ? 'go' : 'tick');
        await wait(t === 'GO!' ? 650 : 700);
        if (this.dead) return;
      }
      cd.classList.remove('show'); cd.textContent = '';
      this.next();
    }
    next() {
      if (this.dead) return;
      if (this.i >= this.questions.length) return this.finish();
      const src = this.questions[this.i];
      const perm = shuffleIdx(src.opts.length);
      this.cur = { ...src, opts: perm.map((k) => src.opts[k]), ans: perm.indexOf(src.ans), src };
      const q = this.cur;
      $('.qtag', this.el).textContent = `${q.subj === '英語' ? '英語' : q.domain}${q.grade ? '・' + q.grade + '年級' : ''}`;
      const qt = $('.qtext', this.el);
      qt.innerHTML = T(q.q);
      qt.className = 'qtext' + (q.q.length > 46 ? ' long' : q.q.length > 30 ? ' mid' : '');
      const qf = $('.qfig', this.el);
      qf.innerHTML = q.fig ? q.fig + '<span class="zoom-hint">🔍</span>' : '';
      qf.hidden = !q.fig;
      $('.say-btn', this.el).hidden = !q.say;
      $('.v-prog', this.el).textContent = `${this.i + 1}/${this.questions.length}`;
      this.type.show(this, q);
      window.APP && window.APP.applyZhuyin(this.el, q);
      this.locked = false;
      this.t0 = performance.now();
      this.startTimer();
    }
    startTimer() {
      const fill = $('.hud-timer-fill', this.el);
      cancelAnimationFrame(this.raf);
      const limit = this.perQuestionTime * 1000 || 20000; // 不限時時，20 秒內作答有時間加分
      const tick = () => {
        if (this.locked || this.dead) return;
        const el = performance.now() - this.t0, p = Math.max(0, 1 - el / limit);
        fill.style.width = p * 100 + '%';
        fill.classList.toggle('low', p < 0.3);
        if (this.perQuestionTime && el >= limit) return this.choose(-1, null);
        this.raf = requestAnimationFrame(tick);
      };
      tick();
    }
    async choose(k, el) {
      if (this.locked || this.dead) return;
      this.locked = true;
      cancelAnimationFrame(this.raf);
      const q = this.cur, ok = k === q.ans;
      const secs = (performance.now() - this.t0) / 1000;
      let gain = 0;
      if (ok) {
        this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); this.correct++;
        const timeBonus = Math.max(0, Math.round(50 * (1 - secs / 20)));
        gain = Math.round((100 + timeBonus) * Math.min(2, 1 + (this.combo - 1) * 0.1));
        this.score += gain;
      } else this.combo = 0;
      this.log.push({ q: q.src, chosen: k >= 0 ? q.opts[k] : '（超時）', ok, secs: +secs.toFixed(1) });
      this.onAnswer(q.src, ok, k >= 0 ? q.opts[k] : '（超時）');
      this.targets.forEach((t) => t.classList.add('disabled'));
      if (el) await this.type.resolve(this, k, ok, el);
      else window.SND.play('wrong');
      if (this.dead) return;
      // 正確答案標示
      this.targets[q.ans] && this.targets[q.ans].classList.add('is-answer');
      if (!ok && el) el.classList.add('is-wrong');
      window.SND.play(ok ? 'correct' : 'wrong');
      const c = el ? center(el, this.fx) : { x: this.fx.clientWidth / 2, y: this.fx.clientHeight / 2 };
      if (ok) popText(this.fx, c.x, c.y - 40, `+${gain}`, 'gain');
      this.updateHud();
      await this.feedback(ok, q);
      if (this.dead) return;
      this.i++;
      this.next();
    }
    async feedback(ok, q) {
      const fb = $('.feedback', this.el);
      const ansText = T(q.opts[q.ans]);
      const pk = this.side !== 'solo';
      fb.className = 'feedback ' + (ok ? 'ok' : 'ng');
      fb.innerHTML = `<img class="fb-kid" src="assets/${ok ? 'boy' : 'girl'}.png" alt="">` + (ok
        ? `<div class="fb-title">${['答對了！', '太厲害了！', '好棒！', '漂亮！'][Math.floor(Math.random() * 4)]}${this.combo > 1 ? ` <span class="fb-combo">${this.combo} 連擊</span>` : ''}</div>`
        : `<div class="fb-q">${T(q.q)}</div><div class="fb-title">再想想看～</div><div class="fb-ans">正確答案：<b>${ansText}</b></div>${q.exp ? `<div class="fb-exp">💡 ${T(q.exp)}</div>` : ''}${pk ? '' : '<button class="fb-next">下一題 ▶</button>'}`);
      fb.hidden = false;
      window.APP && window.APP.applyZhuyin(fb, q);
      if (ok) { await wait(pk ? 900 : 1100); }
      else if (pk) { await wait(2600); }
      else {
        await new Promise((res) => {
          const btn = $('.fb-next', fb);
          const tmr = setTimeout(res, 9000);
          btn.onclick = () => { clearTimeout(tmr); res(); };
          this._skipFb = () => { clearTimeout(tmr); res(); };
        });
      }
      fb.hidden = true;
      this._skipFb = null;
    }
    updateHud() {
      $('.v-score', this.el).textContent = this.score;
      $('.v-correct', this.el).textContent = this.correct;
      const cb = $('.v-combo', this.el);
      cb.textContent = this.combo;
      cb.parentElement.classList.toggle('hot', this.combo >= 3);
    }
    key(k) {
      if (this._skipFb && (k === 'enter' || k === ' ')) return this._skipFb();
      if (!this.keys || this.locked) return;
      const i = this.keys.indexOf(k);
      if (i >= 0 && this.targets[i]) this.choose(i, this.targets[i]);
    }
    finish() {
      if (this.finished) return;
      this.finished = true; this.locked = true;
      this.type.cleanup && this.type.cleanup(this);
      this.onDone(this);
    }
    destroy() {
      this.dead = true; this.locked = true;
      cancelAnimationFrame(this.raf);
      this.type.cleanup && this.type.cleanup(this);
      this.el.remove();
    }
  }

  window.GAMES = { TYPES, Round, burst, popText };
})();
