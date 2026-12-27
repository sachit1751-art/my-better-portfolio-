/* The sound of bristles on canvas, made from filtered noise. Off until you turn it on. */
window.Sound = (() => {
  let ctx, gain, band, on = false;
  function start() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let last = 0;
    for (let i = 0; i < n; i++) { last = last * .82 + (Math.random() * 2 - 1) * .18; d[i] = last * 3; }
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = true;
    band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 2200; band.Q.value = .7; gain = ctx.createGain(); gain.gain.value = 0;
    s.connect(band).connect(gain).connect(ctx.destination); s.start();
  }
  return {
    toggle() { if (!ctx) start(); on = !on; ctx.resume(); return on; },
    update(a, t) {
      if (!ctx) return;
      const swish = .55 + .45 * Math.sin(t * 9) * Math.sin(t * 3.7 + 1);
      gain.gain.setTargetAtTime(on ? a * swish * .22 : 0, ctx.currentTime, .05); band.frequency.setTargetAtTime(1500 + 1800 * a * swish, ctx.currentTime, .06);
    },
  };
})();
