window.GameModules = window.GameModules || {};

window.GameModules.Audio = (() => {
  let ctx = null;
  let muted = false;
  let volume = 0.5;
  let ambientTimer = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
  }

  function setConfig(m, v) {
    muted = !!m;
    volume = Math.max(0, Math.min(1, Number(v) || 0.5));
  }

  function playTone(freq, dur = 0.12, type = "sine", gainVal = 0.25, slideTo = null) {
    if (muted) return;
    ensureCtx();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
      gain.gain.setValueAtTime(gainVal * volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (_) {}
  }

  function playCast() { playTone(320, 0.22, "triangle", 0.22, 680); }
  function playSplash() { playTone(180, 0.18, "sine", 0.28, 70); }
  function playBite() {
    playTone(660, 0.1, "square", 0.25);
    setTimeout(() => playTone(880, 0.16, "square", 0.28), 90);
  }
  function playReelTick() { playTone(240 + Math.random() * 80, 0.04, "triangle", 0.12); }
  function playSnap() { playTone(150, 0.35, "sawtooth", 0.35, 55); }
  function playVictory(rare = false) {
    const notes = rare ? [523, 659, 784, 1046] : [440, 554, 659];
    notes.forEach((n, i) => setTimeout(() => playTone(n, 0.2, "triangle", 0.25), i * 95));
  }
  function playClick() { playTone(520, 0.05, "sine", 0.12); }

  function startAmbient(zoneIdx = 0) {
    if (ambientTimer) clearInterval(ambientTimer);
    const scales = [
      [261, 293, 329, 392],
      [220, 261, 329, 392],
      [196, 246, 293, 349]
    ];
    ambientTimer = setInterval(() => {
      if (muted || !ctx || ctx.state !== "running") return;
      const sc = scales[zoneIdx % scales.length];
      const f = sc[Math.floor(Math.random() * sc.length)];
      playTone(f, 0.7, "sine", 0.04);
    }, 3200);
  }

  return { ensureCtx, setConfig, playCast, playSplash, playBite, playReelTick, playSnap, playVictory, playClick, startAmbient };
})();
