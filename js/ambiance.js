/* ambiance.js — ce qui fait vivre chaque salle : lumière animée au sol, particules autour du héros, rayons. */
{
const ML = window.ML, T = THREE, G = ML.game, TAU = Math.PI * 2;
const U = { value: 0 };
/* un effet = du GLSL qui retouche la couleur du sol (diffuseColor) ou sa lumière propre (totalEmissiveRadiance) ; vW = position dans la salle */
const FLOOR = {
  chaos: `float s = smoothstep(.44, .78, fbm(vW.xz * .3 + vec2(uT * .02, 0.))); diffuseColor.rgb *= mix(vec3(.74, .66, .68), vec3(1.04, 1., .94), s); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .72, .36) * s * .22;`,
  'ch-serre': `float n = fbm(vW.xz * .8 + vec2(sin(uT * .5 + vW.z * .3), cos(uT * .4 + vW.x * .25)) * .16); float lit = smoothstep(.43, .58, n); diffuseColor.rgb *= mix(vec3(.34, .5, .46), vec3(.97, .93, .8), lit); totalEmissiveRadiance += diffuseColor.rgb * vec3(.16, .11, .02) * lit;`,
  'ch-abysse': `float k = caus(vW.xz * 1.15, uT * .55); diffuseColor.rgb *= mix(vec3(.4, .62, .74), vec3(.95), smoothstep(0., .5, k)); totalEmissiveRadiance += vec3(.3, .95, .9) * k * .7;`,
  'ch-glace': `float a = sin(vW.x * .24 + uT * .22 + sin(vW.z * .19 + uT * .13) * 2.4), b = sin(vW.z * .31 - uT * .17 + sin(vW.x * .16) * 2.); float ga = smoothstep(.3, 1., a), vb = smoothstep(.35, 1., b); diffuseColor.rgb *= mix(vec3(.82, .86, .96), vec3(.7, 1.2, 1.02), ga) * mix(vec3(1.), vec3(1.14, .78, 1.15), vb); totalEmissiveRadiance += vec3(.04, .42, .28) * ga * .2 + vec3(.3, .1, .6) * vb * .14;
    vec2 c = floor(vW.xz * 11.); float h = hs(c); float dot1 = 1. - smoothstep(.1, .45, length(fract(vW.xz * 11.) - .5)); totalEmissiveRadiance += dot1 * vec3(.9, .97, 1.) * step(.99, h) * pow(max(0., sin(uT * 2.2 + h * 4000.)), 10.) * 2.4;`,
  'ch-forge': `float l = dot(diffuseColor.rgb, vec3(.3, .6, .1)), seam = 1. - smoothstep(.012, .045, l); float p = fbm(vW.xz * .32 + vec2(uT * .05, -uT * .09)); float hot = smoothstep(.36, .68, p) * (.85 + .15 * sin(uT * 2.3 + vW.x + vW.z)); diffuseColor.rgb *= mix(vec3(.62, .56, .6), vec3(1.), hot); totalEmissiveRadiance += vec3(2.6, .55, .03) * seam * hot + vec3(.16, .03, 0.) * hot;`,
  'ch-lampes': `vec2 g = vW.xz / 4.2, i = floor(g); vec3 sum = vec3(0.); float cover = 0.; for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) { vec2 c = i + vec2(float(x), float(y)); float h = hs(c), d = length(g - c - .25 - .5 * vec2(h, hs(c + 7.3))); vec3 col = h < .25 ? vec3(1., .5, .08) : h < .5 ? vec3(1., .12, .45) : h < .75 ? vec3(.05, .7, .9) : vec3(.5, .2, 1.); float e = exp(-d * d * 8.) * (.88 + .12 * sin(uT * 3. + h * 40.)); sum += col * e; cover += e; } diffuseColor.rgb *= vec3(.36, .27, .46) + sum * 1.25 + min(cover, 1.) * .12; totalEmissiveRadiance += sum * .06;`,
  /* archives classiques */
  grand: `vec2 q = vec2(vW.x + vW.z * .35, vW.z * .42); float pane = smoothstep(.55, .72, sin(q.x * .9) * .5 + .5) * smoothstep(.3, .75, fbm(vW.xz * .14 + uT * .012)); diffuseColor.rgb *= mix(vec3(.8, .72, .72), vec3(1.05, 1., .93), pane); totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .7, .32) * pane * .42;`,
  alchemy: `float k = caus(vW.xz * .7, uT * .25), m = smoothstep(.46, .76, fbm(vW.xz * .4 + vec2(uT * .04, -uT * .03))); diffuseColor.rgb *= mix(vec3(.82, .86, .84), vec3(1.), m); totalEmissiveRadiance += vec3(.05, .65, .25) * (k * .24 + m * .07);`,
  celestial: `float n = fbm(vW.xz * .22 + vec2(uT * .018, uT * .011)); diffuseColor.rgb *= mix(vec3(.46, .5, .86), vec3(.92, .82, 1.02), smoothstep(.34, .7, n)); totalEmissiveRadiance += vec3(.26, .1, .55) * smoothstep(.55, .82, n) * .2;
    vec2 c = floor(vW.xz * 6.); float h = hs(c), d = 1. - smoothstep(.04, .3, length(fract(vW.xz * 6.) - .5)); totalEmissiveRadiance += vec3(.95, .93, 1.) * d * step(.965, h) * (.35 + .65 * pow(max(0., sin(uT * 1.7 + h * 900.)), 4.)) * 1.5;`,
  dragon: `float n = fbm(vW.xz * .8), v = 1. - smoothstep(.0, .022, abs(n - .5)); float hot = smoothstep(.45, .72, fbm(vW.xz * .2 + vec2(uT * .04, -uT * .06))); diffuseColor.rgb *= mix(vec3(.7, .62, .64), vec3(1.), hot); totalEmissiveRadiance += vec3(2.2, .5, .04) * v * hot + vec3(.12, .025, 0.) * hot;`,
  forgotten: `float n = fbm(vW.xz * .9 + vec2(sin(uT * .45 + vW.z * .3), cos(uT * .35 + vW.x * .2)) * .15), lit = smoothstep(.46, .62, n); diffuseColor.rgb *= mix(vec3(.55, .62, .52), vec3(1.14, 1.08, .86), lit); float moss = smoothstep(.56, .72, fbm(vW.xz * .5 + 31.)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.62, 1.12, .48), moss); totalEmissiveRadiance += diffuseColor.rgb * vec3(.22, .2, .04) * lit;`,
  frozen: `float a = sin(vW.x * .22 + uT * .2 + sin(vW.z * .2 + uT * .12) * 2.2); diffuseColor.rgb *= mix(vec3(.66, .76, .94), vec3(.82, 1.02, .98), smoothstep(.2, 1., a)); totalEmissiveRadiance += vec3(.03, .26, .34) * smoothstep(.5, 1., a) * .18;
    vec2 c = floor(vW.xz * 10.); float h = hs(c), d = 1. - smoothstep(.1, .45, length(fract(vW.xz * 10.) - .5)); totalEmissiveRadiance += vec3(.85, .95, 1.) * d * step(.988, h) * pow(max(0., sin(uT * 2. + h * 4000.)), 10.) * 2.;`,
  shadow: `vec2 p = vW.xz * .3; float n = fbm(p + fbm(p + vec2(uT * .05, -uT * .04)) * 2.2); float veil = smoothstep(.5, .78, n); diffuseColor.rgb *= mix(vec3(.82, .78, .9), vec3(1.2, 1.05, 1.35), veil); totalEmissiveRadiance += vec3(.3, .05, .62) * veil * .28;`,
  home: `float f = .85 + .15 * sin(uT * 7.) * sin(uT * 3.1), d = length(vW.xz - vec2(0., -3.)); float glow = exp(-d * d * .035) * f; diffuseColor.rgb *= mix(vec3(.72, .64, .66), vec3(1.08, 1., .9), glow); totalEmissiveRadiance += diffuseColor.rgb * vec3(.55, .28, .06) * glow * .5;`
};
const LIB = `uniform float uT; varying vec3 vW;
float hs(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
float fbm(vec2 p) { return ns(p) * .55 + ns(p * 2.13 + 5.1) * .3 + ns(p * 4.3 + 9.7) * .15; }
float caus(vec2 uv, float t) { vec2 p = mod(uv, 6.2831853) - 250., i = p; float c = 1.; for (int n = 0; n < 4; n++) { float tt = t * (1. - 3.5 / float(n + 1)); i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x)); c += 1. / length(vec2(p.x / (sin(i.x + tt) / .005), p.y / (cos(i.y + tt) / .005))); } c = 1.17 - pow(c / 4., 1.4); return clamp(pow(abs(c), 8.), 0., 1.); }`;
const light = (w, code) => {
  const m = w.m?.floor; if (!m || !code) return;
  m.onBeforeCompile = q => { q.uniforms.uT = U; q.vertexShader = q.vertexShader.replace('void main() {', 'varying vec3 vW;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;'); q.fragmentShader = q.fragmentShader.replace('void main() {', LIB + '\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ ' + code + ' }'); };
  m.customProgramCacheKey = () => 'amb-' + w.id; m.needsUpdate = true;
};

/* ---- particules : une boîte qui accompagne le héros, chaque grain y revient par le côté opposé ---- */
const tex = {}; const sprite = k => tex[k] || (tex[k] = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  if (k === 'bubble') { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 25, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(23, 22, 7, 4, -.7, 0, TAU); g.fill(); }
  else if (k === 'petal') { g.translate(32, 32); g.rotate(.6); const q = g.createLinearGradient(0, -26, 0, 26); q.addColorStop(0, '#fff'); q.addColorStop(1, '#ff8fc0'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-28, 4, -20, -26, -5, -22); g.lineTo(0, -15); g.lineTo(5, -22); g.bezierCurveTo(20, -26, 28, 4, 0, 26); g.fill(); }
  else if (k === 'flake') { g.strokeStyle = '#fff'; g.lineWidth = 5; g.lineCap = 'round'; g.translate(32, 32); for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -25); g.moveTo(0, -14); g.lineTo(-8, -22); g.moveTo(0, -14); g.lineTo(8, -22); g.stroke(); } }
  else { const q = g.createRadialGradient(32, 32, 0, 32, 32, 30); q.addColorStop(0, '#fff'); q.addColorStop(.25, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
  const t = new T.CanvasTexture(c); t.userData.keep = 1; return t;
})());
/* forme, couleurs, taille, vitesse verticale, balancement, addition de lumière */
const AIR = {
  chaos: ['dot', ['#ffd878', '#fff2c8'], .13, .12, .25, 1], 'ch-serre': ['petal', ['#ffffff', '#ffd0e4'], .28, -.45, .7, 0], 'ch-abysse': ['bubble', ['#d8ffff', '#a8ecff'], .24, .55, .2, 0],
  'ch-glace': ['flake', ['#ffffff', '#cfeaff'], .2, -.4, .45, 0], 'ch-forge': ['dot', ['#ff9a2a', '#ffd060'], .17, .75, .35, 1], 'ch-lampes': ['dot', ['#ffd060', '#ff8ac8', '#7ae8ff'], .2, .16, .5, 1]
};
const air = (w, q) => {
  const A = AIR[w.id]; if (!A) return; const [shape, cols, size, vy, sway, add] = A, n = [0, 110, 200][q]; if (!n) return; const X = 18, H = 7, a = new Float32Array(n * 3), c = new Float32Array(n * 3), s = [], col = new T.Color();
  for (let i = 0; i < n; i++) { s.push([Math.random() * X, Math.random() * H, Math.random() * X, Math.random() * TAU, .6 + Math.random() * .8]); col.set(cols[i % cols.length]); c.set([col.r, col.g, col.b], i * 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
  const m = new T.PointsMaterial({ map: sprite(shape), size, vertexColors: true, transparent: true, opacity: .9, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, alphaTest: .02 });
  /* rien ne doit passer en gros plan devant l'objectif */
  m.onBeforeCompile = p => { p.vertexShader = p.vertexShader.replace('void main() {', 'varying float vN;\nvoid main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\nvN = smoothstep(1.6, 4.5, -mvPosition.z);'); p.fragmentShader = p.fragmentShader.replace('void main() {', 'varying float vN;\nvoid main() {').replace('#include <premultiplied_alpha_fragment>', 'gl_FragColor.a *= vN;\n#include <premultiplied_alpha_fragment>'); }; m.customProgramCacheKey = () => 'amb-air';
  const pts = new T.Points(g, m); pts.frustumCulled = false; w.g.add(pts);
  const wrap = (v, c0, L) => c0 - L / 2 + ((v - c0 + L / 2) % L + L) % L;
  w.fx.push(t => { const p = G.pos, base = Math.max(0, p.y - 1.5); for (let i = 0; i < n; i++) { const [x, y, z, ph, k] = s[i]; a[i * 3] = wrap(x + Math.sin(t * .6 * k + ph) * sway, p.x, X); a[i * 3 + 1] = base + ((y + t * vy * k) % H + H) % H; a[i * 3 + 2] = wrap(z + Math.cos(t * .45 * k + ph) * sway, p.z, X); } g.attributes.position.needsUpdate = true; });
};

/* ---- rayons de soleil (serre) et lances de lumière dans l'eau (abysses) ---- */
const RAYS = { 'ch-serre': ['#ffe08a', .24], 'ch-abysse': ['#6affe8', .26], 'ch-glace': ['#8ab8ff', .14] };
const rays = (w, q) => {
  const R = RAYS[w.id]; if (!R || q < 1 || w.sm) return; const m = new T.MeshBasicMaterial({ map: ML.TX.shaft, color: R[0], transparent: true, opacity: R[1], blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
  m.onBeforeCompile = p => { p.vertexShader = p.vertexShader.replace('void main() {', 'varying float vN;\nvoid main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\nvN = smoothstep(2., 8., -mvPosition.z);'); p.fragmentShader = p.fragmentShader.replace('void main() {', 'varying float vN;\nvoid main() {').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a *= vN;'); }; m.customProgramCacheKey = () => 'amb-ray';
  /* toutes les lames réunies en une seule pièce : un seul appel de dessin */
  const P = [], Uv = [], I = [], r = ML.rng(ML.hash('rayons-' + w.id)), geo = new T.PlaneGeometry(1, 1), o = new T.Object3D(), v = new T.Vector3();
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r(), d = 4 + r() * 7, x = Math.cos(a) * d, z = Math.sin(a) * d, W = 1.2 + r() * 2; for (const ry of [0, Math.PI / 2]) { o.scale.set(W, 11, 1); o.position.set(x, 4.8, z); o.rotation.set(0, ry + a, .28, 'YXZ'); o.updateMatrix(); const base = P.length / 3; for (let k = 0; k < 4; k++) { v.fromBufferAttribute(geo.attributes.position, k).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z); Uv.push(geo.attributes.uv.getX(k), geo.attributes.uv.getY(k)); } for (let k = 0; k < 6; k++) I.push(base + geo.index.getX(k)); } }
  geo.dispose(); const all = new T.BufferGeometry(); all.setAttribute('position', new T.Float32BufferAttribute(P, 3)); all.setAttribute('uv', new T.Float32BufferAttribute(Uv, 2)); all.setIndex(I); const mesh = new T.Mesh(all, m); w.g.add(mesh); w.sm = mesh; w.fx.push(t => { m.opacity = R[1] * (.8 + .2 * Math.sin(t * .7)); });
};

ML.ambiance = (w, q) => { w.fx.push(t => { U.value = t % 600; }); if (q > 0) light(w, FLOOR[w.id]); air(w, q); rays(w, q); };
}
