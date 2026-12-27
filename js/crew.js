/* =====================================================================
   The crew. Work is a list of tasks (a letter, a sun, a paragraph). A
   free brush picks the nearest task that is on screen and ready, flies
   over, does its strokes and looks for the next one.
   ===================================================================== */
(() => {
const { Stroke } = Paint;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const HANDLES = [['#B3201A', '#17161A'], ['#17161A', '#FFC20E'], ['#0B6B50', '#F4F2EA'], ['#D9A05B', '#B3201A'], ['#1C2FA8', '#FFC20E'], ['#E9E4D6', '#17161A'], ['#7A2A16', '#E5B24A'], ['#E8A300', '#17161A']];

const tasks = [], agents = [];
const state = { speed: 1, paused: false, still: false, activity: 0, press: 0 };

/* ---- steps ---------------------------------------------------------- */
const step = {
  // one brush stroke
  stroke: (pg, pts, o, speed) => ({ pg, make: () => new Stroke(pg, pts, o), speed, color: o.c ? o.c[0] : '#888888', width: o.width, press: o.press ?? 1 }),
  // carry on with a stroke that several tasks share
  part: (pg, holder, to, speed, color, width) => ({ pg, make: holder, to, speed, color, width, press: 1 }),
  // wash a piece of text onto the page
  wash: (el, color) => ({ wash: el, color }),
};

function add(o) {
  const t = Object.assign({ kind: 'brush', needs: [], order: 0, steps: [], done: false, busy: false }, o);
  tasks.push(t); return t;
}
/* something on screen is waiting for this, so do it even if it is out of view */
const want = t => { if (!t.done && !t.wanted) { t.wanted = true; t.needs.forEach(want); } };
const ready = t => !t.done && !t.busy && t.needs.every(n => n.done);
function complete(t) { t.done = true; t.busy = false; t.onDone && t.onDone(); Crew.changed && Crew.changed(); }

/* do the whole task at once: used after a resize, for reduced motion, and for anything scrolled past */
function instant(t) {
  if (t.done) return;
  t.needs.forEach(instant);
  if (t.run) { t.run(1, 1); return complete(t); }
  for (const s of t.steps) {
    if (s.wash) { washTo(s.wash, 1); continue; }
    const k = s.live = s.live || s.make(); k.paintTo(s.to ? s.to * k.len : k.len);
  }
  agents.forEach(a => a.task === t && a.drop());
  complete(t);
}
function washTo(el, f) {
  if (f >= 1) { el.classList.remove('wash'); el.classList.add('washed'); el.style.removeProperty('--w'); }
  else el.style.setProperty('--w', (f * 118).toFixed(1));
}

/* ---- one brush ------------------------------------------------------ */
let made = 0;
class Agent {
  constructor(kind, o = {}) {
    const i = made++, h = HANDLES[(i * 5 + 1) % HANDLES.length];
    this.i = i; this.want = kind; this.kind = kind === 'brush' ? (i % 3 === 1 ? 'round' : 'flat') : kind;
    this.handle = kind === 'pencil' ? '#FFC20E' : kind === 'wide' ? '#D9A668' : h[0]; this.tip = kind === 'pencil' ? '#E98E9C' : kind === 'wide' ? '#B3201A' : h[1];
    this.hair = kind === 'wide' ? '#E6D3AE' : ['#C08F55', '#8A5A30', '#E0C48E'][i % 3];
    this.paint = ['#1C2FD0', '#FFC20E', '#E5391B', '#0B7F5C'][i % 4]; this.load = .6; this.temp = !!o.temp;
    this.size = kind === 'pencil' ? 11 : kind === 'wide' ? 150 : 34; this.len = this.length(this.size);
    this.az = -.9 + (i % 5 - 2) * .09; this.az0 = this.az; this.tilt = .7; this.roll = .4; this.z = 60;
    this.bx = this.by = this.vx = this.vy = 0; this.home(); this.x = this.hx; this.y = this.hy + scrollY; this.state = 'idle'; this.wait = 0;
  }
  length(s) { return this.want === 'pencil' ? 210 : this.want === 'wide' ? clamp(s * 2.5, 260, 760) : clamp(120 + s * 2.35, 165, 640); }
  /* parked just off screen, spread around the edges */
  home() {
    const w = innerWidth, h = innerHeight, f = (this.i * .618 + .2) % 1, side = this.want === 'wide' ? 0 : this.i % 4;
    [this.hx, this.hy] = side === 0 ? [this.want === 'wide' ? -900 : -520, h * (.3 + f * .6)] : side === 1 ? [w + 140, h * f] : side === 2 ? [w * f, -170] : [w * f, h + 640];
  }
  take(t) { this.task = t; t.busy = true; this.n = -1; this.next(true); }
  /* the work got finished or wiped without this brush, so let go of it */
  drop() { this.task = this.s = this.k = null; this.state = 'idle'; this.wait = .02; }
  next(first) {
    const s = this.task.steps[++this.n];
    if (!s) { const t = this.task; this.task = this.s = null; this.state = 'idle'; this.wait = .02; complete(t); return; }
    this.s = s; let to;
    if (s.wash) {
      const r = s.wash.getBoundingClientRect(); this.box = { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; to = this.washAt(0);
      this.newSize = clamp(r.height * .5, 20, 46); this.dur = clamp(r.width / 1100, .3, .75) * (1 + clamp(r.height / 500, 0, .5));
    } else {
      this.k = s.live = s.live || s.make(); this.u = this.k.u; this.end = s.to ? s.to * this.k.len : this.k.len;
      const p = this.k.at(this.u); to = { x: p.x + s.pg.x, y: p.y + s.pg.y }; this.newSize = this.want === 'pencil' ? 11 : clamp(s.width * .84, 9, 330);
    }
    const d = Math.hypot(to.x - this.x, to.y - this.y);
    this.from = { x: this.x, y: this.y, z: this.z, size: this.size }; this.to = to; this.t = 0;
    this.fly = first ? clamp(d / 1900, .2, .62) : clamp(d / 3400, .03, .4); this.arc = first ? 90 + this.size * .5 : clamp(d * .35, 6, 80); this.bulge = (this.i % 2 ? 1 : -1) * d * (first ? .16 : .08);
    this.newPaint = s.color; this.state = 'fly';
  }
  washAt(f) { const b = this.box; return { x: b.x + b.w * f, y: b.y + b.h * (.5 + .42 * Math.sin(f * 17)) }; }
  update(dt, rate) {
    const px = this.x, py = this.y; let press = 0;
    if (this.state === 'fly') {
      this.t += dt * rate / this.fly; const t = clamp(this.t, 0, 1), e = ease(t), a = this.from, b = this.to;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = Math.sin(e * Math.PI) * this.bulge;
      this.x = a.x + dx * e - dy / d * k; this.y = a.y + dy * e + dx / d * k; this.z = a.z * (1 - e) + Math.sin(e * Math.PI) * this.arc;
      this.size = a.size + (this.newSize - a.size) * Math.min(1, e * 1.4); if (t > .3) { this.paint = this.newPaint; this.load = .72; }
      if (t >= 1) { this.state = 'work'; this.f = 0; this.z = 0; }
    } else if (this.state === 'work') {
      press = 1; state.press += this.want === 'wide' ? 3 : 1;
      if (this.s.wash) {
        this.f += dt * rate / this.dur; const p = this.washAt(clamp(this.f, 0, 1)); this.x = p.x; this.y = p.y; washTo(this.s.wash, clamp(this.f, 0, 1)); this.z = 3; press = .6;
        if (this.f >= 1) this.next();
      } else {
        const L = this.end, w = this.k.o.width, slow = clamp(Math.min(this.u + w * .25, L - this.u + w * .2) / (w * .9), .32, 1);
        this.u = Math.min(L, this.u + this.s.speed * slow * dt * rate); this.k.paintTo(this.u);
        const p = this.k.at(this.u); this.x = p.x + this.s.pg.x; this.y = p.y + this.s.pg.y; this.load = .74 - .4 * this.u / this.k.len; press = this.s.press;
        if (this.u >= L - .01) this.next();
      }
    } else {
      this.wait -= dt;
      if (this.wait < -.35) { // nothing to do: drift off the page
        const hy = this.hy + scrollY, k = 1 - Math.exp(-dt * 1.7); this.x += (this.hx - this.x) * k; this.y += (hy - this.y) * k; this.z += (80 - this.z) * k * 2;
      } else { this.z += (34 - this.z) * dt * 5; this.y -= 26 * dt; }
    }
    // lean, twist and bristle bend follow the motion
    const ix = 1 / Math.max(dt, .004), k = 1 - Math.exp(-dt * 16); this.vx += ((this.x - px) * ix - this.vx) * k; this.vy += ((this.y - py) * ix - this.vy) * k;
    const v = Math.hypot(this.vx, this.vy), B = this.len * .2 * press * clamp(v / 700, .15, 1);
    this.bx += ((v > 5 ? this.vx / v * B : 0) - this.bx) * k; this.by += ((v > 5 ? this.vy / v * B : 0) - this.by) * k;
    this.len += (this.length(this.size) - this.len) * Math.min(1, dt * 14);
    this.az += (this.az0 + clamp(this.vx / 2600, -.32, .32) - this.az) * k * .5; this.tilt += ((press ? .82 : .52) - this.tilt) * k * .5;
    if (v > 60 && press) { let r = Math.atan2(this.vy, this.vx), d = ((r - this.roll) % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2; this.roll += d * k * .7; }
  }
  get seen() { const y = this.y - scrollY; return this.x > -820 && this.x < innerWidth + 130 && y > -160 && y < innerHeight + 620; }
}

/* ---- every frame ---------------------------------------------------- */
let lastTop = 0, fastScroll = 0;
function update(dt) {
  if (state.paused) return;
  const top = scrollY, vh = innerHeight, end = top + vh >= document.documentElement.scrollHeight - 4; state.press = 0;
  const jump = Math.abs(top - lastTop); lastTop = top;
  if (jump > vh * 0.25) fastScroll = 0.65; else fastScroll = Math.max(0, fastScroll - dt);
  let quick = fastScroll > 0 ? 40 : 24;
  const open = [];
  for (const t of tasks) {
    if (t.done) continue;
    // Rapidly finish anything scrolled above the viewport so fast scrolls never stall behind off-screen queues
    if (t.bottom < top - 40 && quick > 0) { quick--; instant(t); continue; }
    // Staggered entrance: start painting just before content enters view
    if (!t.wanted && !end && t.top > top + vh * 1.02) continue;
    // Auto-complete off-screen dependencies so visible sections start painting immediately
    if (!ready(t)) {
      for (const n of t.needs) {
        if (!n.done && n.bottom < top - 40 && quick > 0) { quick--; instant(n); }
        else want(n);
      }
      if (!ready(t)) continue;
    }
    if (state.still) { if (quick-- > 0) instant(t); continue; }
    if (t.run) { t.age = (t.age || 0) + dt * state.speed * (fastScroll > 0 ? 2.4 : 1.2) / t.time; const f = Math.min(1, t.age), was = t.was || 0; t.run(f, f - was); t.was = f; if (f >= 1) complete(t); continue; }
    open.push(t);
  }
  // Prioritize what is actually in the viewport first, then paint order & top-to-bottom
  open.sort((a, b) => {
    const av = a.top < top + vh && a.bottom > top ? 0 : 1;
    const bv = b.top < top + vh && b.bottom > top ? 0 : 1;
    return av - bv || a.order - b.order || a.top - b.top;
  });
  const free = agents.filter(a => a.state === 'idle' && a.wait <= 0 && !a.leaving);
  for (const t of open) {
    let best, bd = 1e9;
    for (const a of free) if (a.want === t.kind && !a.task) { const d = Math.hypot(a.x - (t.x ?? innerWidth / 2), a.y - t.top); if (d < bd) { bd = d; best = a; } }
    if (best) best.take(t);
  }
  const boost = fastScroll > 0 ? 2.4 : (end ? 1.5 : 1.15);
  for (const a of agents) {
    const off = a.task && !a.task.swarm && (a.task.bottom < top || a.task.top > top + vh);
    a.update(dt, state.speed * (off ? 6 : boost));
  }
  for (let i = agents.length - 1; i >= 0; i--) if (agents[i].temp && agents[i].state === 'idle' && agents[i].wait < -3) agents.splice(i, 1);
  state.activity += (Math.min(1, state.press / 6) - state.activity) * Math.min(1, dt * 10);
}

window.Crew = {
  tasks, agents, state, step, add, instant, update, Agent, washTo,
  hire(kind, n, o) { for (let i = 0; i < n; i++) agents.push(new Agent(kind, o)); },
  reset() { tasks.length = 0; agents.length = 0; made = 0; },
  waiting: () => tasks.some(t => !t.done && t.top < scrollY + innerHeight * .8 && t.bottom > scrollY),
  progress: () => [tasks.filter(t => t.done).length, tasks.length],
};
})();
