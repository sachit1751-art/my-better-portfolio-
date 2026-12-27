/* =====================================================================
   The sunset at the end. A tiny picture is worked out in code first; the
   swarm then looks at it, picks a colour and lays a stroke, big ones
   first. The strokes circle the sun and follow the hills.
   ===================================================================== */
window.sunsetPlan = (W, H) => {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const SKY = [[0, '#17218F'], [.2, '#3D33B4'], [.4, '#A33A9C'], [.58, '#EE4F6A'], [.76, '#FF7F35'], [.92, '#FFB52B'], [1, '#FFD751']].map(([t, c]) => [t, hex(c)]);
  const hz = H * .56, sun = { x: W * (W < 760 ? .7 : .73), y: hz - H * .05, r: Math.min(W * .16, H * .135) };
  const hills = [
    { y: x => hz - H * .035 * Math.sin(x / W * 5 + .4) + H * .012, c: ['#9A2F86', '#C43D77'] },
    { y: x => hz + H * .075 + H * .035 * Math.sin(x / W * 6.3 + 2.4), c: ['#5A2690', '#7C2C8E'] },
    { y: x => hz + H * .165 + H * .03 * Math.sin(x / W * 4.2 + 5), c: ['#262078', '#33269A'] },
  ];
  const layer = (x, y) => { let k = -1; hills.forEach((h, i) => { if (y > h.y(x)) k = i; }); return k; };
  const color = (x, y) => {
    const k = layer(x, y);
    if (k >= 0) {
      const h = hills[k], d = (y - h.y(x)) / H; let c = mix(hex(h.c[1]), hex(h.c[0]), sm(0, .05, d));
      if (k === 2) c = mix(c, hex('#0E1048'), sm(.03, .16, d));
      return mix(c, hex('#FF8A3C'), .5 * sm(.02, 0, d) * sm(W * .5, 0, Math.abs(x - sun.x)));
    }
    const d = Math.hypot(x - sun.x, y - sun.y);
    if (d < sun.r) return mix(hex('#FFF3B0'), hex('#FFCB1F'), sm(.1, .95, d / sun.r));
    const t = Math.max(0, Math.min(1, y / hz + .02 * Math.sin(x / 90))); let c = SKY[SKY.length - 1][1];
    for (let i = 0; i < SKY.length - 1; i++) if (t >= SKY[i][0] && t < SKY[i + 1][0]) c = mix(SKY[i][1], SKY[i + 1][1], (t - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]));
    return mix(c, hex('#FF9428'), .8 * Math.exp(-(d - sun.r) / (sun.r * .9)));
  };
  const angle = (x, y) => {
    const k = layer(x, y);
    if (k >= 0) { const f = hills[k].y; return Math.atan2(f(x + 6) - f(x - 6), 12); }
    const dx = x - sun.x, dy = y - sun.y, d = Math.hypot(dx, dy), ring = Math.atan2(dx, -dy);
    const wave = .34 * Math.sin(x / W * 7 + y / H * 9), m = Math.exp(-Math.max(0, d - sun.r) / (sun.r * 1.5));
    return Math.atan2(Math.sin(ring) * m + Math.sin(wave) * (1 - m), Math.cos(ring) * m + Math.cos(wave) * (1 - m) * (Math.cos(ring) < 0 ? -1 : 1));
  };
  const shade = (c, a) => c.map((v, i) => Math.max(0, Math.min(1, v * (1 + a) + (i === 0 ? .02 : 0) * a)));
  const one = (x, y, len, w, o = {}) => {
    const k = layer(x, y), pts = [[x, y]]; let px = x, py = y, was = null;
    for (let i = 0; i < 4; i++) { const a = o.level ? .13 * Math.sin(px / W * 6 + py / H * 7) : angle(px, py), f = was !== null && Math.cos(a - was) < 0 ? a + Math.PI : a; was = f; px += Math.cos(f) * len / 4; py += Math.sin(f) * len / 4; if (w < 60 && layer(px, py) !== k) break; pts.push([px, py]); }
    if (pts.length < 3) pts.push([px + 2, py + .5], [px + 5, py + 1]);
    const c = o.c || color(x + (px - x) / 2, y + (py - y) / 2), j = (rnd() - .5) * .16;
    return { pts, o: { width: w, c: [shade(c, j), shade(c, j + .13), shade(c, j - .16)], body: o.body ?? .9, dry: o.dry ?? .3, rag: .24 } };
  };
  const scatter = (gx, gy, f) => { const out = []; for (let y = gy * .3; y < H + gy * .5; y += gy) for (let x = -gx * .3; x < W + gx * .4; x += gx) out.push(f(x + (rnd() - .5) * gx * .8, y + (rnd() - .5) * gy * .8)); return out; };
  const k = Math.max(.62, Math.min(1.25, Math.sqrt(W * H) / 1140));
  // block-in: every other row first, so two wet strokes never fight over the same spot
  const base = [[], []]; for (let r = 0, y = 80 * k; y < H + 60 * k; r++, y += 62 * k) for (let x = -60 - rnd() * 260 * k; x < W; ) { const l = (330 + rnd() * 260) * k; base[r % 2].push(one(x, y + rnd() * 8, l + 80, 124 * k, { body: .5, dry: .02, level: true })); x += l; }
  const mid = scatter(82 * k, 27 * k, (x, y) => one(x - 50 * k, y, (110 + rnd() * 60) * k, (25 + rnd() * 15) * k)).filter(q => q.pts.every(p => p[1] > 34 * k));
  const top = [];
  for (let r = sun.r * .12; r < sun.r * 1.02; r += sun.r * .15) { const n = Math.max(3, Math.round(r / 11)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r; top.push(one(sun.x + Math.cos(a) * r, sun.y + Math.sin(a) * r, r * 1.1 + 14, sun.r * .19, { body: 1.5, dry: .1 })); } }
  for (let q = 0; q < 5; q++) { const r = sun.r * (1.22 + q * .27), n = Math.round(11 + q * 5); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + q * .3, x = sun.x + Math.cos(a) * r, y = sun.y + Math.sin(a) * r; if (layer(x, y) < 0) top.push(one(x, y, r * .42, (13 - q) * k, { c: hex(['#FFB01F', '#FFC93A', '#FF8F2A', '#FFA85A', '#F8709A'][q]), body: 1.35, dry: .35 })); } }
  // marigolds on the near hill
  for (let i = 0; i < 130 * k * Math.min(1, W / 900); i++) { const x = rnd() * W, y = hills[2].y(x) + H * (.004 + rnd() * rnd() * .075), s = (8 + (y - hills[2].y(x)) / H * 230) * k; top.push({ pts: [[x, y], [x + s * .5, y - s * .35], [x + s, y + 1]], o: { width: s * .95, c: [hex(['#FFC20E', '#FF8A12', '#FFDE45', '#FF6A3C'][i % 4]), hex('#FFDE45'), hex('#FF8A12')], body: 1.6, dry: .1, rag: .3 } }); }
  const near = a => a.sort((p, q) => (Math.round(p.pts[0][1] / (H / 7)) - Math.round(q.pts[0][1] / (H / 7))) || p.pts[0][0] - q.pts[0][0]);
  return { base, mid: near(mid), top, sun };
};
