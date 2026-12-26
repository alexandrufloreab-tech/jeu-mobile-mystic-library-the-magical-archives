/* post.js — finition de l'image : ombrage de contact, halo des lumières, étalonnage par salle. */
{
const ML = window.ML, T = THREE, G = ML.game, S = ML.S;
/* étalonnage : contraste, saturation, teinte des ombres, teinte des lumières, force du halo, vignette */
const LOOK = {
  def: [1.14, 1.08, '#1a1230', '#fff8ea', .4, .28],
  chaos: [1.14, 1.05, '#241038', '#fff4de', .42, .32], 'ch-serre': [1.18, 1.12, '#0c2c3a', '#fffcf2', .28, .2], 'ch-abysse': [1.18, 1.1, '#06264a', '#f0fffb', .4, .3],
  'ch-forge': [1.12, 1.08, '#1c0c34', '#ffeed6', .6, .34], 'ch-glace': [1.3, 1.16, '#14205a', '#f6fbff', .24, .28], 'ch-lampes': [1.18, 1.1, '#2a1040', '#fff3dc', .4, .28]
};
const VS = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const mat = (fs, un, o = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'precision highp float; varying vec2 u;\n' + fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false, ...o });
const P = ML.post = {
  ok: null, on: true, ao: true,
  init() {
    const r = G.r, gl = r.getContext(); this.ok = r.capabilities.isWebGL2 && !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); if (!this.ok) return;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene(); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc.add(this.quad);
    const rt = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o }); this.A = rt({ depthBuffer: true, samples: 4 }); this.A.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
    this.O = [rt({ type: T.UnsignedByteType }), rt({ type: T.UnsignedByteType })]; this.B = Array.from({ length: 5 }, () => rt()); this.C = Array.from({ length: 4 }, () => rt()); const v2 = () => new T.Vector2();
    /* occlusion : normale tirée de la profondeur, échantillons en spirale tournée par pixel */
    this.mA = mat(`uniform sampler2D z; uniform vec2 px, pr; uniform float n, f, R;
float D(vec2 p) { float d = texture2D(z, p).x * 2. - 1.; return 2. * n * f / (f + n - d * (f - n)); }
vec2 sn(vec2 p) { return (floor(p / px - .25) + .5) * px; }
vec3 V(vec2 p) { float d = D(p); return vec3((p * 2. - 1.) * pr * d, -d); }
void main() { vec2 e = sn(u); vec3 c = V(e); if (-c.z > 45.) { gl_FragColor = vec4(1.); return; }
vec3 r = V(e + vec2(px.x, 0.)), l = V(e - vec2(px.x, 0.)), t = V(e + vec2(0., px.y)), b = V(e - vec2(0., px.y));
vec3 dx = abs(r.z - c.z) < abs(c.z - l.z) ? r - c : c - l, dy = abs(t.z - c.z) < abs(c.z - b.z) ? t - c : c - b, N = normalize(cross(dx, dy));
float a = 6.283 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))), o = 0.; vec2 s = R / (pr * -c.z) * .5; s *= min(1., .14 / max(s.x, s.y));
for (int i = 0; i < SN; i++) { float k = (float(i) + .5) / float(SN); a += 2.39996; vec3 q = V(sn(e + vec2(cos(a), sin(a)) * s * sqrt(k))) - c; float L = dot(q, q); o += max(0., dot(q, N) - .012 + c.z * .0015) / (L + .02) * max(0., 1. - L / (R * R)); }
gl_FragColor = vec4(vec3(clamp(1. - o * 1.6 / float(SN), 0., 1.)), 1.); }`, { z: null, px: v2(), pr: v2(), n: .1, f: 100, R: .6 }, { defines: { SN: G.q >= 2 ? 12 : 8 } });
    this.mL = mat(`uniform sampler2D t, z; uniform vec2 d; uniform float n, f; float D(vec2 p) { float d = texture2D(z, p).x * 2. - 1.; return 2. * n * f / (f + n - d * (f - n)); }
void main() { float c = D(u), s = 0., w = 0.; for (int i = -3; i <= 3; i++) { vec2 p = u + d * float(i); float k = exp(-abs(D(p) - c) * 9. / (1. + c * .15)) * (1. - abs(float(i)) * .2); s += texture2D(t, p).x * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.); }`, { t: null, z: null, d: v2(), n: .1, f: 100 });
    /* halo : seuil doux, réductions puis agrandissements successifs */
    this.mT = mat(`uniform sampler2D t; uniform vec2 d; vec3 g(vec2 o) { vec3 c = min(texture2D(t, u + o * d).rgb, vec3(12.)); return c / (1. + max(c.r, max(c.g, c.b))); }
void main() { vec3 c = (g(vec2(-1.)) + g(vec2(1.)) + g(vec2(-1., 1.)) + g(vec2(1., -1.))) * .25; c = c / max(1. - max(c.r, max(c.g, c.b)), .08); float m = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.85, 2.1, m), 1.); }`, { t: null, d: v2() });
    this.mD = mat(`uniform sampler2D t; uniform vec2 d; void main() { vec3 c = texture2D(t, u).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.); c += texture2D(t, u + o * d).rgb; } gl_FragColor = vec4(c / 8., 1.); }`, { t: null, d: v2() });
    this.mU = mat(`uniform sampler2D t, b; uniform vec2 d; void main() { vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.); c += texture2D(t, u + o * d).rgb * 2.; c += texture2D(t, u + (i < 2 ? vec2(o.y, 0.) : vec2(0., o.y)) * d * 2.).rgb; } gl_FragColor = vec4(c / 12. * .8 + texture2D(b, u).rgb, 1.); }`, { t: null, b: null, d: v2() });
    this.mF = mat(`uniform sampler2D t, o, b; uniform float ex, ct, sa, bl, vg, as, ao; uniform vec3 lo, hi;
vec3 F(vec3 v) { vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .432951) + .238081; return a / b; }
void main() { vec3 c = texture2D(t, u).rgb; float k = mix(1., texture2D(o, u).x, ao); float m = max(c.r, max(c.g, c.b)); k = mix(k, 1., smoothstep(1.2, 3., m)); c *= mix(lo * .55, vec3(1.), k); c += texture2D(b, u).rgb * bl;
c *= ex / .6; c = mat3(.59719, .076, .0284, .35458, .90834, .13383, .04823, .01566, .83777) * c; c = F(c); c = clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.);
c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c));
float y = dot(c, vec3(.299, .587, .114)); c = mix(vec3(y), c, sa); c = mix(c, c * c * (3. - 2. * c), ct - 1.) ; c = mix(c, c * hi, smoothstep(.35, 1., y)); c += lo * .16 * (1. - smoothstep(0., .45, y)) * (1. - y);
vec2 q = (u - .5) * vec2(min(as, 1.35), min(1. / as, 1.35)); c *= 1. - vg * smoothstep(.18, 1.15, dot(q, q) * 2.4);
c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(c, 1.); }`, { t: null, o: null, b: null, ex: 1, ct: 1, sa: 1, bl: .5, vg: .3, as: 1, ao: 1, lo: new T.Color(), hi: new T.Color() });
    this.white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.white.needsUpdate = true;
  },
  /* prépare les programmes pour la cible réellement utilisée, sans à-coup à l'entrée d'une salle */
  compile(sc, cam) { if (this.ok === null) this.init(); const r = G.r; r.setRenderTarget(this.ok && this.on && G.q ? this.A : null); r.compile(sc, cam); r.setRenderTarget(null); },
  size(w, h) { if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.A.setSize(w, h); const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1); this.O.forEach(o => o.setSize(a, b)); this.B.forEach((o, i) => o.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1))); this.C.forEach((o, i) => o.setSize(Math.max(2, w >> i + 1), Math.max(2, h >> i + 1))); },
  pass(m, to, un) { for (const k in un) { const q = m.uniforms[k]; if (Array.isArray(un[k])) q.value.set(...un[k]); else q.value = un[k]; } this.quad.material = m; G.r.setRenderTarget(to); G.r.render(this.sc, this.cam); },
  look(id) { if (this.id === id) return; this.id = id; const L = LOOK[id] || LOOK.def, q = this.mF.uniforms; q.ct.value = L[0]; q.sa.value = L[1]; /* valeurs d'affichage, sans conversion */ const hex = (c, s) => c.setRGB(...[1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255), T.LinearSRGBColorSpace); hex(q.lo.value, L[2]); hex(q.hi.value, L[3]); q.bl.value = L[4]; q.vg.value = L[5]; },
  render(sc, cam) {
    const r = G.r; if (this.ok === null) this.init(); if (!this.ok || !this.on || G.q < 1) { r.setRenderTarget(null); r.render(sc, cam); return; }
    const s = r.getDrawingBufferSize(this.v ||= new T.Vector2()), w = s.x, h = s.y; this.size(w, h); this.look(G.world?.id); const A = this.A, z = A.depthTexture, th = Math.tan(cam.fov * Math.PI / 360), n = cam.near, f = cam.far;
    r.setRenderTarget(A); r.render(sc, cam); const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; let o = this.white;
    if (this.ao) { const [a, b] = this.O; this.pass(this.mA, a, { z, px: [1 / w, 1 / h], pr: [th * cam.aspect, th], n, f }); this.pass(this.mL, b, { t: a.texture, z, d: [2 / w, 0], n, f }); this.pass(this.mL, a, { t: b.texture, z, d: [0, 2 / h], n, f }); o = a.texture; }
    const B = this.B, C = this.C, d = t => [1 / t.width, 1 / t.height]; this.pass(this.mT, B[0], { t: A.texture, d: d(A) }); for (let i = 1; i < 5; i++) this.pass(this.mD, B[i], { t: B[i - 1].texture, d: d(B[i - 1]) }); let up = B[4]; for (let i = 3; i >= 0; i--) { this.pass(this.mU, C[i], { t: up.texture, b: B[i].texture, d: d(up) }); up = C[i]; }
    this.pass(this.mF, null, { t: A.texture, o, b: up.texture, ex: r.toneMappingExposure * 1.06, as: w / h }); r.shadowMap.autoUpdate = sh;
  }
};
/* relief du décor : joints des pierres, lames du parquet et veines du bois accrochent la lumière */
ML.relief = (w, q) => { if (q < 1 || !w.m) return; for (const [k, v] of [['floor', .03], ['stone', .05], ['wood', q > 1 ? .022 : 0], ['carpet', q > 1 ? .02 : 0]]) { const m = w.m[k]; if (v && m?.map && !m.bumpMap) { m.bumpMap = m.map; m.bumpScale = v; m.needsUpdate = true; } } };
}
