/* =====================================================================
   The brushes. Small 3D models turned on a lathe, drawn on their own
   canvas above the page. Bristles bend against the direction of travel
   and each brush drops a shadow that closes up as it touches down.
   ===================================================================== */
(() => {
const VS = `#version 300 es
in vec4 aA; in vec3 aB;       // t, angle, half-width, half-depth | part, slope, dome
uniform vec2 uView; uniform vec3 uPos,uAxis,uSide,uThird; uniform vec2 uBend,uShift;
uniform float uLen,uSize,uFerrule,uShadow,uScale;
out vec3 vN; out vec2 vT; flat out int vPart; out float vAng;
void main(){
  float t=aA.x, ca=cos(aA.y), sa=sin(aA.y); int part=int(aB.x+.5);
  float along = t*uLen;
  vec3 p = uAxis*along + uSide*(ca*aA.z*uSize) + uThird*(sa*aA.w*uSize);
  float bl=uFerrule*uLen, k=clamp(1.-along/bl,0.,1.);
  p.xy += uBend*(1.-k*k);
  p.z = max(p.z, 0.); 
  p*=uScale; p += uPos;
  vN = normalize(uSide*ca*aA.w + uThird*sa*aA.z - uAxis*aB.y*.6);
  vT = vec2(t, clamp(along/bl,0.,1.)); vPart=part; vAng=aA.y;
  vec2 q = p.xy;
  if(uShadow>0.){ q += vec2(.55,.62)*p.z*.5 + uShift*(1.2+p.z*.08); }
  gl_Position = vec4(q.x/uView.x*2.-1., 1.-q.y/uView.y*2., uShadow>0.?0.:-p.z/2400., 1.);
}`;
const FS = `#version 300 es
precision highp float;
in vec3 vN; in vec2 vT; flat in int vPart; in float vAng; out vec4 o;
uniform vec3 uPaint,uHandle,uTip,uHair; uniform float uShadow,uLoad,uAlpha;
float h1(float x){ return fract(sin(x*91.7)*43758.5); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
void main(){
  if(uShadow>0.){ o=vec4(vec3(.03,.03,.10)*uShadow,uShadow)*uAlpha; return; }
  vec3 n=normalize(vN), L=normalize(vec3(-.45,-.62,.72)), H=normalize(L+vec3(0,0,1));
  float d=max(dot(n,L),0.), s=max(dot(n,H),0.), rim=pow(1.-max(n.z,0.),2.5); vec3 c;
  if(vPart==0){
    float st=n1(vAng*14.)*.6+n1(vAng*37.+vT.x*8.)*.4;
    float lv=uLoad+.16*(n1(vAng*9.+3.)-.5);
    float m=smoothstep(lv+.05,lv-.05,vT.y);
    vec3 hair=uHair*(.62+.6*st)*(.45+.75*d);
    vec3 pt=uPaint*(.34+.85*d)*(.82+.32*st)+pow(s,38.)*.75+pow(s,8.)*.10;
    c=mix(hair*mix(1.,.72,smoothstep(.8,1.,vT.y)),pt,m);
  } else if(vPart==1){
    float r=n.x*.55+n.y*.75;
    float e=.42+.40*sin(r*5.2+1.1)+.35*smoothstep(.55,.75,-r)-.25*smoothstep(.35,.8,r);
    float ring=smoothstep(.0,.5,abs(fract(vT.x*46.)-.5));
    c=vec3(.93,.92,.90)*clamp(e,.12,1.15)*(.82+.18*ring)+pow(s,60.)*.8;
  } else {
    vec3 b=vPart==2?uHandle:(vPart==3?uTip:(vPart==4?vec3(.86,.68,.46):vec3(.12,.12,.14)));
    c=b*(.30+.80*d)+pow(s,70.)*.85+pow(s,10.)*.10+rim*vec3(.55,.62,.75)*.22;
  }
  o=vec4(c,1.)*uAlpha;
}`;

/* profiles: [t, half-width, half-depth, part]; half sizes are multiples of the brush size */
const flat = [
  [0, .40, .015, 0], [.02, .47, .05, 0], [.08, .52, .10, 0], [.16, .52, .135, 0], [.225, .49, .13, 0],
  [.225, .505, .145, 1], [.25, .50, .15, 1], [.31, .36, .17, 1], [.36, .20, .185, 1],
  [.36, .17, .17, 2], [.42, .185, .185, 2], [.50, .165, .165, 2], [.66, .115, .115, 2], [.84, .085, .085, 2], [.90, .082, .082, 2],
  [.90, .084, .084, 3], [.97, .078, .078, 3], [.992, .05, .05, 3], [1, 0, 0, 3]];
const round = [
  [0, .0, .0, 0], [.02, .16, .13, 0], [.07, .33, .28, 0], [.13, .43, .39, 0], [.19, .41, .39, 0], [.225, .36, .35, 0],
  [.225, .375, .375, 1], [.26, .365, .365, 1], [.37, .29, .29, 1],
  [.37, .26, .26, 2], [.45, .31, .31, 2], [.54, .27, .27, 2], [.70, .17, .17, 2], [.88, .11, .11, 2],
  [.88, .115, .115, 3], [.96, .10, .10, 3], [.99, .06, .06, 3], [1, 0, 0, 3]];
const wide = [
  [0, .47, .012, 0], [.03, .50, .035, 0], [.12, .515, .062, 0], [.24, .505, .07, 0], [.30, .495, .07, 0],
  [.30, .51, .082, 1], [.34, .51, .085, 1], [.41, .505, .085, 1],
  [.41, .49, .072, 2], [.47, .47, .075, 2], [.53, .32, .078, 2], [.59, .13, .078, 2], [.70, .095, .075, 2], [.86, .115, .075, 2],
  [.86, .118, .078, 3], [.96, .115, .072, 3], [.99, .08, .05, 3], [1, 0, 0, 3]];
const pencil = [
  [0, 0, 0, 5], [.03, .16, .16, 5], [.03, .16, .16, 4], [.105, .5, .5, 4], [.105, .5, .5, 2], [.90, .5, .5, 2],
  [.90, .52, .52, 1], [.95, .52, .52, 1], [.95, .48, .48, 3], [.99, .44, .44, 3], [1, 0, 0, 3]];
const KIND = { flat: [flat, .225, 28], round: [round, .225, 24], wide: [wide, .30, 28], pencil: [pencil, .03, 6] };

let gl, cv, prog, U = {}, w = 0, h = 0, dpr = 1; const mesh = {};
function build() {
  prog = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o));
    gl.attachShader(prog, o);
  }
  gl.bindAttribLocation(prog, 0, 'aA'); gl.bindAttribLocation(prog, 1, 'aB'); gl.linkProgram(prog); U = {};
  for (let i = 0; i < (gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) || 0); i++) { const n = gl.getActiveUniform(prog, i).name; U[n] = gl.getUniformLocation(prog, n); }
  for (const k in KIND) {
    const [pf, fer, seg] = KIND[k], v = [];
    for (let i = 0; i < pf.length - 1; i++) {
      const a = pf[i], b = pf[i + 1]; if (a[3] !== b[3] || a[0] === b[0] && a[1] === b[1]) continue;
      const sl = (b[1] - a[1]) / Math.max(.004, b[0] - a[0]) * .12;
      for (let s = 0; s < seg; s++) {
        const p = s / seg * Math.PI * 2, q = (s + 1) / seg * Math.PI * 2, V = (r, g) => v.push(r[0], g, r[1], r[2], a[3], sl, 0);
        V(a, p); V(b, p); V(a, q); V(a, q); V(b, p); V(b, q);
      }
    }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    mesh[k] = { buf, n: v.length / 7, fer };
  }
}
const rgb = c => Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };

function draw(list) {
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  if (!list.length) return;
  gl.useProgram(prog); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.uniform2f(U.uView, w, h);
  const set = b => {
    const m = mesh[b.kind]; gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    const ct = Math.cos(b.tilt), ax = [Math.cos(b.az) * ct, Math.sin(b.az) * ct, Math.sin(b.tilt)];
    const pr = [-Math.sin(b.roll), Math.cos(b.roll), 0], dt = pr[0] * ax[0] + pr[1] * ax[1];
    const side = unit([pr[0] - ax[0] * dt, pr[1] - ax[1] * dt, -ax[2] * dt]);
    gl.uniform3f(U.uPos, b.x, b.y, b.z); gl.uniform3fv(U.uAxis, ax); gl.uniform3fv(U.uSide, side); gl.uniform3fv(U.uThird, cross(ax, side));
    gl.uniform2f(U.uBend, b.bx || 0, b.by || 0); gl.uniform1f(U.uLen, b.len); gl.uniform1f(U.uSize, b.size); gl.uniform1f(U.uFerrule, m.fer);
    gl.uniform1f(U.uScale, 1 + b.z / 1500); gl.uniform1f(U.uAlpha, b.alpha ?? 1); return m.n;
  };
  const soft = list.length > 26 ? 6 : 30;
  gl.disable(gl.DEPTH_TEST); gl.uniform1f(U.uShadow, .40 / soft);
  for (const b of list) { const n = set(b); for (let j = 0; j < soft; j++) { const a = j * 2.4, r = Math.sqrt((j + .5) / soft); gl.uniform2f(U.uShift, Math.cos(a) * r, Math.sin(a) * r); gl.drawArrays(gl.TRIANGLES, 0, n); } }
  gl.uniform1f(U.uShadow, 0); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  for (const b of list) {
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const n = set(b); gl.uniform3fv(U.uPaint, rgb(b.paint)); gl.uniform3fv(U.uHandle, rgb(b.handle)); gl.uniform3fv(U.uTip, rgb(b.tip)); gl.uniform3fv(U.uHair, rgb(b.hair || '#C89A62'));
    gl.uniform1f(U.uLoad, b.load ?? .62); gl.drawArrays(gl.TRIANGLES, 0, n);
  }
}

window.Brushes = {
  init(el) { cv = el; gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return false; build(); cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', build); return true; },
  resize() { w = document.documentElement.clientWidth; h = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = h * dpr; },
  draw,
};
})();
