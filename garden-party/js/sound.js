/* 音效與背景音樂：Web Audio 即時合成，不需要音檔 */
(function () {
  'use strict';
  let ctx = null, master = null, bgmGain = null, bgmTimer = null;
  const S = { sfx: true, bgm: true };

  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
      master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
      bgmGain = ctx.createGain(); bgmGain.gain.value = 0.16; bgmGain.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.3, when = 0, dest) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master);
    o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function slide(f1, f2, dur, type = 'sine', vol = 0.25) {
    const c = ac(); if (!c) return;
    const o = tone(f1, dur, type, vol);
    if (o) o.frequency.exponentialRampToValueAtTime(f2, c.currentTime + dur);
  }
  function noise(dur = 0.2, vol = 0.3, hp = 800) {
    const c = ac(); if (!c) return;
    const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(); s.buffer = b;
    const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
    const g = c.createGain(); g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start();
  }

  const SFX = {
    click: () => tone(880, 0.08, 'triangle', 0.18),
    correct: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.25, i * 0.07)); },
    wrong: () => { tone(220, 0.25, 'sawtooth', 0.12); tone(185, 0.3, 'sawtooth', 0.12, 0.12); },
    whack: () => { noise(0.12, 0.5, 300); tone(150, 0.12, 'square', 0.2); },
    pop: () => { noise(0.15, 0.6, 1500); slide(900, 200, 0.12, 'square', 0.12); },
    throw: () => slide(300, 900, 0.3, 'sine', 0.15),
    swish: () => noise(0.35, 0.25, 2500),
    splash: () => { noise(0.4, 0.35, 600); slide(600, 250, 0.25, 'sine', 0.1); },
    claw: () => { for (let i = 0; i < 6; i++) tone(200 + (i % 2) * 40, 0.08, 'square', 0.05, i * 0.1); },
    coin: () => { tone(988, 0.08, 'square', 0.12); tone(1319, 0.3, 'square', 0.12, 0.08); },
    gacha: () => { for (let i = 0; i < 10; i++) tone(300 + i * 60, 0.07, 'triangle', 0.15, i * 0.06); },
    fanfare: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? 0.6 : 0.16, 'triangle', 0.25, i * 0.13)); },
    tick: () => tone(1200, 0.04, 'square', 0.06),
    go: () => { tone(523, 0.15, 'triangle', 0.25); tone(784, 0.35, 'triangle', 0.25, 0.15); },
  };

  // 園遊會背景音樂：五聲音階小調輕快循環
  const scale = [392, 440, 523, 587, 659, 784, 880];
  const melody = [2, 3, 4, 5, 4, 3, 2, -1, 1, 2, 3, 2, 1, 0, 1, -1, 2, 3, 4, 6, 5, 4, 3, -1, 4, 3, 2, 1, 2, 0, -1, -1];
  const bass = [196, 196, 220, 220, 262, 262, 196, 196];
  function startBgm() {
    if (bgmTimer || !S.bgm) return;
    const c = ac(); if (!c) return;
    let step = 0;
    const beat = 0.22;
    bgmTimer = setInterval(() => {
      if (!S.bgm) return;
      const n = melody[step % melody.length];
      if (n >= 0) tone(scale[n], beat * 1.6, 'triangle', 0.22, 0, bgmGain);
      if (step % 4 === 0) tone(bass[(step / 4) % bass.length], beat * 3.5, 'sine', 0.35, 0, bgmGain);
      if (step % 2 === 1) { tone(2200, 0.03, 'square', 0.03, 0, bgmGain); }
      step++;
    }, beat * 1000);
  }
  function stopBgm() { clearInterval(bgmTimer); bgmTimer = null; }

  window.SND = {
    S,
    play(name) { if (S.sfx && SFX[name]) try { SFX[name](); } catch (e) {} },
    startBgm, stopBgm,
    unlock() { ac(); },
    say(text, lang = 'en-US') {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = 0.85;
      speechSynthesis.speak(u);
    },
  };
})();
