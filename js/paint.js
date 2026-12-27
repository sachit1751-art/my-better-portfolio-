/* =====================================================================
   The paint. One WebGL canvas sits behind the page. Every section owns a
   "Painting": a colour layer plus a thickness layer. Strokes are laid into
   both, and a lamp lights the thickness, which is what makes it look wet.
   ===================================================================== */
(() => {
const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float weave(vec2 p){ vec2 q=p*1.55+vec2(vn(p*.05),vn(p.yx*.05))*2.5;
  return (.5+.5*sin(q.x)*sin(q.y))*.7+.3*vn(p*vec2(.35,1.4)); }`;

const STROKE_VS = `#version 300 es
in vec2 aPos; in vec2 aUV; uniform vec2 uSize; out vec2 vP; out vec2 vUV;
void main(){ vP=aPos; vUV=aUV; gl_Position=vec4(aPos/uSize*2.-1.,0,1); }`;

const STROKE_FS = `#version 300 es
precision highp float;
in vec2 vP; in vec2 vUV;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oH;
uniform int uMode;            // 0 pigment, 1 picture, 2 pencil, 3 ribbon, 4 soft shadow, 5 flat fill
uniform float uW,uL,uSeed,uBody,uDry,uRag,uAlpha,uLod,uTime,uMaskOn,uClipRag;
uniform vec3 uC1,uC2,uC3; uniform vec3 uPal[6];
uniform vec4 uMaskRect,uSrcRect,uClip; uniform vec2 uFade;
uniform sampler2D uMask,uSrc;
${NOISE}
void main(){
  float a=1., u=vUV.x, v=vUV.y;
  if(uClip.z>0.){
    vec2 r=(vec2(vn(vP*.09+uSeed),vn(vP.yx*.09+7.))-.5)*uClipRag;
    vec2 q=vP+r, lo=q-uClip.xy, hi=uClip.xy+uClip.zw-q;
    a*=smoothstep(-.6,.6,min(min(lo.x,lo.y),min(hi.x,hi.y)));
  }
  if(uMode==4){
    vec2 c=uClip.xy, d=abs(vP-uSrcRect.xy-uSrcRect.zw*.5)-uSrcRect.zw*.5+uW;
    float s=length(max(d,0.))+min(max(d.x,d.y),0.);
    a=uAlpha*(1.-smoothstep(-uW*.4,uW,s)); oC=vec4(uC1*a,a); oH=vec4(0.); oH.a=0.; return;
  }
  if(uMode==5){ a*=uAlpha; oC=vec4(uC1*a,a); oH=vec4(uBody*a,uTime*a,0,a); return; }

  float px=v*uW*.5;
  float s1=vn(vec2(px*.42+uSeed*17.,u*.005+uSeed)), s2=vn(vec2(px*1.15+uSeed*5.,u*.011));
  float s3=vn(vec2(px*.11+uSeed*3.,u*.0035+uSeed*2.));
  float streak=s1*.55+s2*.45;

  if(uMode==2){
    vec2 q=(vP-uSrcRect.xy)/uSrcRect.zw; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) discard;
    float g=texture(uSrc,q).r; if(uFade.y>uFade.x) a*=1.-smoothstep(uFade.x,uFade.y,vP.y);
    a*=g*uAlpha*smoothstep(1.,.75,abs(v))*(.8+.35*s2);
    if(a<.01) discard;
    oC=vec4(uC1*a,a); oH=vec4(0.,0.,0.,0.); return;
  }

  // ragged sides and ends, bristle by bristle
  float sd=v<0.?9.:31.;
  float side=vn(vec2(u*.035,sd+uSeed))*.55+vn(vec2(u*.16,sd*2.+uSeed))*.45;
  float ew=1.-uRag*side;
  a*=smoothstep(ew,ew-min(.5,3./uW),abs(v));
  float e0=(.04+.5*vn(vec2(px*.3,uSeed*3.)))*uRag*uW*1.3, e1=(.02+.9*vn(vec2(px*.34+4.,uSeed*7.)))*uRag*uW*2.2;
  a*=smoothstep(e0-2.5,e0+2.5,u)*smoothstep(e1-3.,e1+3.,uL-u);
  // the brush runs out of paint
  float d=uDry*smoothstep(.3,1.,u/uL);
  float th=mix(-.25,.66,d);
  a*=smoothstep(th-.09,th+.09,streak*.82+weave(vP)*.18);
  if(uFade.y>uFade.x){
    float f=(vP.y-uFade.x)/(uFade.y-uFade.x);
    a*=1.-smoothstep(-.06,.06,f-(.15+.85*(vn(vec2(vP.x*.09,uSeed))*.55+vn(vec2(vP.x*.33,2.))*.45)));
  }
  if(uMaskOn>0.){
    vec2 j=(vec2(vn(vP*.35),vn(vP.yx*.35+3.))-.5)*1.7;
    a*=smoothstep(.35,.65,texture(uMask,(vP+j-uMaskRect.xy)/uMaskRect.zw).r);
  }
  vec3 c;
  if(uMode==1){
    vec2 q=vP+(vec2(s1,s2)-.5)*uLod*3.;
    vec2 uv=(q-uSrcRect.xy)/uSrcRect.zw;
    if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) discard;
    c=textureLod(uSrc,uv,uLod).rgb; a*=smoothstep(.3,.7,texture(uSrc,uv).a);
    c*=1.+(streak-.5)*(.06+.05*uLod);
  } else if(uMode==3){
    float t=clamp(u/uL,0.,.9999)*5.+(s1-.5)*.5+(s3-.5)*.35; t=clamp(t,0.,4.999); int i=int(t);
    c=mix(uPal[i],uPal[i+1],smoothstep(.25,.75,fract(t)));
    c=mix(c,vec3(1.),smoothstep(.68,.9,s1)*.16); c*=.9+.2*s2;
  } else {
    c=mix(uC1,uC2,smoothstep(.35,.72,s3*.6+s1*.4)); c=mix(c,uC3,smoothstep(.62,.86,s1*.7+s2*.3)*.75);
    c*=.93+.14*s2;
  }
  a*=uAlpha;
  if(a<.004) discard;
  float rim=smoothstep(.62,.93,abs(v)/ew)*(uMode==1?.10:.38), blob=exp(-(uL-u)/(uW*.22))*.35;
  float h=uBody*(.36+(s1-.45)*.62+(s2-.45)*.26+(s3-.5)*.4+rim+blob);
  oC=vec4(c*a,a); oH=vec4(max(h,0.02)*a,uTime*a,0.,a);
}`;

const VIEW_VS = `#version 300 es
in vec2 aPos; uniform vec4 uRect; uniform vec2 uView; out vec2 vL;
void main(){ vL=aPos*uRect.zw; vec2 p=(uRect.xy+vL)/uView*2.-1.; gl_Position=vec4(p.x,-p.y,0,1); }`;

const VIEW_FS = `#version 300 es
precision highp float;
in vec2 vL; out vec4 o;
uniform sampler2D uCol,uHgt; uniform vec2 uSize,uDoc; uniform vec3 uBase,uLamp; uniform float uTime,uHas,uPx;
${NOISE}
float H(vec2 p){ return texture(uHgt,p/uSize).r; }
void main(){
  vec2 p=vL, d=p+uDoc; float w=weave(d);
  vec3 lv=vec3(uLamp.xy-p,uLamp.z); vec3 L=normalize(lv);
  float e=.9; float wx=weave(d+vec2(e,0))-w, wy=weave(d+vec2(0,e))-w;
  vec3 base=uBase*(1.-.045*(1.-w));
  vec3 nb=normalize(vec3(-wx*.16,-wy*.16,1.));
  float vig=1.-.05*smoothstep(500.,1500.,length(lv.xy));
  vec3 col=base*mix(1.,dot(nb,L)/L.z,.55);
  if(uHas>0.){
    vec4 c=texture(uCol,p/uSize);
    vec2 ht=texture(uHgt,p/uSize).rg; float h=ht.r;
    float s=max(uPx,.5);
    float hl=H(p-vec2(s,0)),hr=H(p+vec2(s,0)),hu=H(p-vec2(0,s)),hd=H(p+vec2(0,s));
    vec2 g=vec2(hr-hl,hd-hu)/(2.*s)*2.3;
    vec3 n=normalize(vec3(-g+vec2(-wx,-wy)*.05,1.));
    float df=dot(n,L)/L.z;
    vec2 ld=normalize(lv.xy+1e-3);
    float occ=max(0.,H(p+ld*2.6)-h)*.55+max(0.,H(p+ld*5.5)-h)*.3;
    col*=1.-min(occ,.5)*.7;
    float ao=clamp(1.+(h-(hl+hr+hu+hd)*.25)*1.3,.75,1.15);
    vec3 pc=c.a>0.?c.rgb/c.a:vec3(0.);
    float lum=dot(pc,vec3(.3,.6,.1));
    vec3 lit=pc*(.40+.60*clamp(df,.2,1.7))*ao*(1.-min(occ,.4)*.5);
    vec3 hv=normalize(L+vec3(0,0,1)); float nh=max(dot(n,hv),0.);
    float age=c.a>.01?uTime-ht.g/max(c.a,.01):99., wet=.34+.66*exp(-max(age,0.)/3.5);
    float sp=pow(nh,70.)*.8+pow(nh,14.)*.09; sp*=smoothstep(.02,.2,h);
    lit+=vec3(1.,.985,.95)*sp*wet*(.75-.25*lum);
    col=mix(col,lit,c.a);
  }
  o=vec4(col*vig,1.);
}`;

const HEX = {};
const rgb = h => Array.isArray(h) ? h : HEX[h] || (HEX[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));

let gl, canvas, P1, P2, quad, ribbon, blank, maxAniso, pad = 0, viewW = 0, viewH = 0, ratio = 1, buf = new Float32Array(4096);
const paintings = [];
let dirty = true, lastWet = -9;
const lamp = { x: .3, y: .1, tx: .3, ty: .1 };

function program(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  }
  gl.bindAttribLocation(p, 0, 'aPos'); gl.bindAttribLocation(p, 1, 'aUV'); gl.linkProgram(p);
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); }
  return { p, u };
}

function texture(w, h, ifmt, fmt, type, data, mip) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  if (data) gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, fmt, type, data);
  else gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

function init(el) {
  canvas = el;
  gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return false;
  setup();
  return true;
}
function setup() {
  gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  P1 = program(STROKE_VS, STROKE_FS); P2 = program(VIEW_VS, VIEW_FS);
  quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  ribbon = gl.createBuffer();
  blank = texture(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
  images.clear();
}

/* pictures from js/pictures.js, uploaded the first time they are needed */
const images = new Map(), decoded = new Map();
async function decode(key, layer) {
  const id = key + ':' + layer;
  if (decoded.has(id)) return;
  const im = new Image(); im.src = window.PICTURES[key][layer]; await im.decode(); decoded.set(id, im);
}
function picture(key, layer) {
  const id = key + ':' + layer;
  if (!images.has(id)) {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    images.set(id, texture(0, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, decoded.get(id), true));
  }
  return images.get(id);
}
const maskFrom = cv => texture(0, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, cv);

const now = () => performance.now() / 1000;

class Painting {
  constructor(el, base) { this.el = el; this.base = rgb(base); this.measure(); paintings.push(this); }
  measure() {
    const r = this.el.getBoundingClientRect();
    this.x = r.left + scrollX; this.y = r.top + scrollY; this.w = r.width; this.h = r.height;
  }
  alloc() {
    if (this.fbo) return;
    const cap = 9e6;
    this.scale = Math.min(ratio, Math.sqrt(cap / (this.w * this.h)), gl.getParameter(gl.MAX_TEXTURE_SIZE) / this.h);
    this.tw = Math.round(this.w * this.scale); this.th = Math.round(this.h * this.scale);
    this.col = texture(this.tw, this.th, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE);
    this.hgt = texture(this.tw, this.th, gl.RG16F, gl.RG, gl.HALF_FLOAT);
    this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.col, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.hgt, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  }
  free() {
    if (this.fbo) { gl.deleteTexture(this.col); gl.deleteTexture(this.hgt); gl.deleteFramebuffer(this.fbo); }
    if (this.mask) gl.deleteTexture(this.mask);
    this.fbo = this.mask = null;
  }
}

/* A stroke: a path, a brush width and what the brush is carrying. */
let seedN = 1;
class Stroke {
  constructor(painting, pts, o) {
    this.pg = painting;
    this.o = Object.assign({ width: 40, mode: 0, c: ['#000000', '#000000', '#000000'], body: 1, dry: .25, rag: .16, alpha: 1, lod: 0, smooth: true, clipRag: 0 }, o);
    this.seed = (seedN = (seedN * 16807) % 2147483647) / 2147483647 * 40;
    this.u = 0; this.live = !!o.live;
    this.setPath(this.o.smooth ? curve(pts) : pts);
  }
  setPath(pts) {
    // even steps, so the ribbon bends smoothly
    const step = Math.max(2.5, Math.min(9, this.o.width * .12)), out = [pts[0]];
    let last = pts[0], left = step;
    for (let i = 1; i < pts.length; i++) {
      let a = pts[i - 1]; const b = pts[i]; let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (d >= left) { const t = left / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; out.push(a); d -= left; left = step; }
      left -= d; last = b;
    }
    if (out.length < 2) out.push([last[0] + .01, last[1]]);
    this.pts = out; this.step = step; this.len = (out.length - 1) * step; this.N = [];
    for (let i = 0; i < out.length; i++) this.N.push(this.normal(i));
  }
  normal(i) {
    const p = this.pts, r = Math.max(1, Math.round(this.o.width * .1 / this.step)), a = p[Math.max(0, i - r)], b = p[Math.min(p.length - 1, i + r)];
    const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l];
  }
  at(u) {
    const f = Math.max(0, Math.min(this.pts.length - 1.001, u / this.step)), i = f | 0, t = f - i, a = this.pts[i], b = this.pts[i + 1], n = this.N[i], m = this.N[i + 1];
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, nx: n[0] + (m[0] - n[0]) * t, ny: n[1] + (m[1] - n[1]) * t };
  }
  half(u) {
    const W = this.o.width, k = Math.min(1, u / (W * .3)), e = this.live ? 1 : Math.min(1, (this.len - u) / (W * .3));
    return W * .5 * (.8 + .2 * Math.sqrt(Math.max(0, Math.min(k, e)))) * (1 + .035 * Math.sin(u * .021 + this.seed));
  }
  paintTo(u1) {
    u1 = Math.min(u1, this.len);
    const u0 = this.u; if (u1 <= u0 + .01) return;
    const us = [u0]; for (let k = Math.floor(u0 / this.step) + 1; k * this.step < u1 - .01; k++) us.push(k * this.step); us.push(u1);
    if (us.length * 8 > buf.length) buf = new Float32Array(us.length * 16);
    let j = 0;
    for (const u of us) {
      const p = this.at(u), h = this.half(u);
      buf[j++] = p.x + p.nx * h; buf[j++] = p.y + p.ny * h; buf[j++] = u; buf[j++] = 1;
      buf[j++] = p.x - p.nx * h; buf[j++] = p.y - p.ny * h; buf[j++] = u; buf[j++] = -1;
    }
    this.u = u1; lay(this.pg, this.o, buf.subarray(0, j), j / 4, this.live ? 1e6 : this.len, this.seed);
  }
}

function lay(pg, o, data, count, len, seed) {
  pg.alloc();
  const { p, u } = P1;
  gl.useProgram(p); gl.bindFramebuffer(gl.FRAMEBUFFER, pg.fbo); gl.viewport(0, 0, pg.tw, pg.th);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.bindBuffer(gl.ARRAY_BUFFER, ribbon); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
  gl.uniform2f(u.uSize, pg.w, pg.h); gl.uniform1i(u.uMode, o.mode);
  gl.uniform1f(u.uW, o.width); gl.uniform1f(u.uL, len); gl.uniform1f(u.uSeed, seed); gl.uniform1f(u.uBody, o.body);
  gl.uniform1f(u.uDry, o.dry); gl.uniform1f(u.uRag, o.rag); gl.uniform1f(u.uAlpha, o.alpha); gl.uniform1f(u.uLod, o.lod); gl.uniform1f(u.uTime, now());
  gl.uniform3fv(u.uC1, rgb(o.c[0])); gl.uniform3fv(u.uC2, rgb(o.c[1] || o.c[0])); gl.uniform3fv(u.uC3, rgb(o.c[2] || o.c[0]));
  if (o.pal) gl.uniform3fv(u.uPal, o.pal.flatMap(rgb));
  gl.uniform4fv(u.uClip, o.clip || [0, 0, 0, 0]); gl.uniform1f(u.uClipRag, o.clipRag || 0);
  gl.uniform2fv(u.uFade, o.fade || [0, 0]); gl.uniform4fv(u.uSrcRect, o.rect || [0, 0, 1, 1]);
  gl.uniform1f(u.uMaskOn, o.masked && pg.mask ? 1 : 0); gl.uniform4fv(u.uMaskRect, pg.maskRect || [0, 0, 1, 1]);
  gl.uniform1i(u.uMask, 0); gl.uniform1i(u.uSrc, 1);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pg.mask || blank);
  const src = o.src ? picture(...o.src) : blank;
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, src);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, count);
  gl.activeTexture(gl.TEXTURE0);
  dirty = true; lastWet = now();
}

function box(pg, x, y, w, h, o) {
  const d = new Float32Array([x, y, 0, -1, x + w, y, w, -1, x, y + h, 0, 1, x + w, y + h, w, 1]);
  lay(pg, Object.assign({ width: 1, body: .1, dry: 0, rag: 0, alpha: 1, lod: 0, c: ['#ffffff'] }, o), d, 4, w, 1);
}
/* a soft shadow, laid a little at a time so it can fade in */
const shadow = (pg, x, y, w, h, blur, alpha, color = '#070B3A') =>
  box(pg, x - blur, y - blur, w + blur * 2, h + blur * 2, { mode: 4, width: blur, alpha, c: [color], rect: [x - blur * .2, y - blur * .2, w + blur * .4, h + blur * .4] });

/* Catmull-Rom through the given points */
function curve(p) {
  if (p.length < 3) return p;
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c, n = Math.max(4, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 8));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
    }
  }
  out.push(p[p.length - 1]); return out;
}

function resize() {
  viewW = document.documentElement.clientWidth; pad = Math.round(innerHeight * .16); viewH = innerHeight + pad * 2;
  ratio = Math.min(devicePixelRatio || 1, viewW < 700 ? 1.75 : 2);
  canvas.width = Math.round(viewW * ratio); canvas.height = Math.round(viewH * ratio);
  canvas.style.width = viewW + 'px'; canvas.style.height = viewH + 'px'; dirty = true;
}

/* The canvas is moved with the page, not fixed to the screen. That way the paint can
   never slip against the text, however fast somebody scrolls. */
let seenY = -1;
function render(force) {
  const t = now(), y = scrollY;
  lamp.x += (lamp.tx - lamp.x) * .06; lamp.y += (lamp.ty - lamp.y) * .06;
  const moving = Math.abs(lamp.tx - lamp.x) + Math.abs(lamp.ty - lamp.y) > .002;
  if (!force && !dirty && !moving && y === seenY && t - lastWet > 9) return;
  dirty = false; seenY = y;
  const top = Math.max(0, Math.min(y - pad, document.documentElement.scrollHeight - viewH));
  canvas.style.transform = `translate3d(0,${top}px,0)`;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
  gl.disable(gl.BLEND); gl.clearColor(.945, .95, .94, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  const L = [lamp.x * viewW, y + lamp.y * innerHeight];
  for (const pg of paintings) if (pg.y < top + viewH && pg.y + pg.h > top) view(pg, 0, pg.y - top, viewW, viewH, L[0] - pg.x, L[1] - pg.y, t);
}
function view(pg, ox, oy, vw, vh, lx, ly, t) {
  const { p, u } = P2; gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.uniform4f(u.uRect, pg.x + ox, oy, pg.w, pg.h); gl.uniform2f(u.uView, vw, vh); gl.uniform2f(u.uSize, pg.w, pg.h); gl.uniform2f(u.uDoc, pg.x, pg.y);
  gl.uniform3fv(u.uBase, pg.base); gl.uniform3f(u.uLamp, lx, ly, 520); gl.uniform1f(u.uTime, t); gl.uniform1f(u.uHas, pg.fbo ? 1 : 0);
  gl.uniform1f(u.uPx, pg.fbo ? 1 / pg.scale : 1); gl.uniform1i(u.uCol, 0); gl.uniform1i(u.uHgt, 1);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pg.hgt || blank);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pg.col || blank);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

/* Lit pixels of one part of a painting, as a normal 2D canvas (used by "Save it") */
function snapshot(pg, x, y, w, h, s = 2) {
  const W = Math.round(w * s), H = Math.round(h * s), t = texture(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE), f = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.viewport(0, 0, W, H); gl.disable(gl.BLEND);
  view(pg, -pg.x - x, -y, w, h, x + w * .2, y - 80, now());
  const px = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.deleteFramebuffer(f); gl.deleteTexture(t);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H);
  for (let r = 0; r < H; r++) im.data.set(px.subarray((H - 1 - r) * W * 4, (H - r) * W * 4), r * W * 4);
  c.putImageData(im, 0, 0); dirty = true; return cv;
}

window.Paint = {
  init, setup, resize, render, decode, maskFrom, box, shadow, snapshot, curve, now, Painting, Stroke, paintings, lamp,
  clear() { paintings.forEach(p => p.free()); paintings.length = 0; dirty = true; },
  touch() { dirty = true; },
  get lost() { return gl.isContextLost(); },
};
})();
