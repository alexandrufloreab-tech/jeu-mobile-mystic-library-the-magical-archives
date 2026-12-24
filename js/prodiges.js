/* prodiges.js — ramassage continu, familiers utiles, et un prodige propre à chaque salle. */
{
const ML = window.ML, S = ML.S, G = ML.game, T = THREE, $ = id => document.getElementById(id), FLOOR = 0;
/* s : durée du bienfait en secondes, 0 pour un effet immédiat */
const PRO = {
  chaos: { k: 'wind', n: 'Vent des couloirs', d: 'Vous courez 40 % plus vite pendant 25 secondes.', i: 'dash', c: '#8fe0ff', s: 25 },
  'ch-serre': { k: 'pollen', n: 'Pollen d’or', d: 'Pendant 20 secondes, les livres proches viennent seuls dans vos bras.', i: 'leaf', c: '#ffe04a', s: 20 },
  'ch-abysse': { k: 'bubble', n: 'Grande bulle', d: 'Une bulle vous porte 16 secondes. Maintenez le saut pour monter.', i: 'orb', c: '#7af0ff', s: 16 },
  'ch-forge': { k: 'ember', n: 'Braise vive', d: 'Les pièces des livres rangés sont doublées pendant 40 secondes.', i: 'flame', c: '#ff8a3a', s: 40 },
  'ch-glace': { k: 'aurora', n: 'Aurore figée', d: 'L’élan et les commandes s’arrêtent de défiler pendant 40 secondes.', i: 'snow', c: '#8affd0', s: 40 },
  'ch-lampes': { k: 'genie', n: 'Génie de la lampe', d: 'Votre vœu est exaucé : 10 livres rejoignent leur étagère.', i: 'star', c: '#d88aff', s: 0 }
};
let bt; const beam = () => { if (bt) return bt; const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.55, 'rgba(255,255,255,.45)'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, 4, 128); return bt = new T.CanvasTexture(c); };
const glow = (c, s, o) => { const p = new T.Sprite(new T.SpriteMaterial({ map: ML.TX.glow, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); p.scale.setScalar(s); return p; };
Object.assign(ML.Chaos.prototype, {
  vInit() { this.pd = PRO[this.z] || PRO.chaos; this.pT = 50 + Math.random() * 25; this.hold = 0; this.fT = 8; this.buff = 0; },
  on(k) { return this.buff > 0 && this.pd.k === k; },
  vUp(dt) {
    /* bouton (ou touche E) maintenu : on ramasse et on range en marchant */
    if (G.keys.KeyE) { if (!this.kE) { this.kE = 1; this.hold = .4; } } else if (this.kE) { this.kE = 0; this.hold = 0; }
    if (this.hold > 0 && (this.hold -= dt) <= 0) { this.hold = .13; if (this.near()) this.place(); else if (this.nb?.st === FLOOR && this.bag.length < this.cap()) this.take(this.nb, 1); }
    this.petUp(dt); if (this.buff > 0) this.buffUp(dt); if (this.pr) this.proUp(dt); else if (!(this.buff > 0) && (this.nrow || S.ch.t >= 3) && this.nrow < this.R && (this.pT -= dt) < 0 && !this.proNew()) this.pT = 6;
  },
  /* familier : il part chercher un livre de la série choisie et vous l'envoie */
  petUp(dt) {
    const P = G.pet, f = this.pf; if (!P) { this.pf = null; return; } if (!f) { P.own = null; if ((this.fT -= dt) > 0) return; this.fT = 1; const c = this.cur; if (!c || this.bag.length >= this.cap()) return; let b = null, m = 1e9; for (let v = 0; v < 10; v++) { const q = this.books[c.s * 10 + v]; if (q.st !== FLOOR) continue; const d = q.p.distanceToSquared(G.pos); if (d < m) { m = d; b = q; } } if (!b) return; this.pf = { b, p: P.g.position.clone(), t: 0 }; if (P.fly) this.pf.p.y -= 1.35; P.own = this.pf.p; ML.audio.p('page'); return; }
    f.t += dt; const g = f.b ? f.b.p : G.pos, d = f.p.distanceTo(g), s = 9 * dt; if (f.b && (f.b.st !== FLOOR || this.bag.length >= this.cap())) { f.b = null; return; }
    if (d > s + .3 && f.t < 14) { f.p.lerp(g, s / d); return; }
    if (f.b) { if (f.t < 14 && this.take(f.b, 1)) { G.burst(f.b.p.clone(), '#ffd76a', 14, 1.6); S.stats.pet = (S.stats.pet || 0) + 1; if (!S.sp.pet) { S.sp.pet = 1; ML.ui.toast('Votre familier rapporte un livre', 'paw'); } } f.b = null; f.t = 0; return; }
    P.own = this.pf = null; this.fT = Math.max(9, 21 - 3 * (ML.item(S.look.pet)?.rar || 1));
  },
  /* prodige : une colonne de lumière à rejoindre */
  proNew() {
    let p = null; for (let t = 0; t < 40 && !p; t++) { const q = this.w.spot(Math.random, G.pos.y > 3), d = Math.hypot(q[0] - G.pos.x, q[2] - G.pos.z); if (d > 4.5 && d < 14 && Math.abs(q[1] - G.pos.y) < 1) p = q; } if (!p) return false;
    const q = this.pd, g = new T.Group(), m = (o, map = null) => new T.MeshBasicMaterial({ color: q.c, map, transparent: true, opacity: o, depthWrite: false, side: 2, fog: false }), a = new T.Mesh(new T.CylinderGeometry(.85, .85, 5, 24, 1, true), m(.34, beam())), b = new T.Mesh(new T.CylinderGeometry(.4, .55, 5, 18, 1, true), m(.45, beam())), r = new T.Mesh(new T.TorusGeometry(.95, .045, 6, 40), m(.9)), o = new T.Mesh(new T.OctahedronGeometry(.3, 0), new T.MeshStandardMaterial({ color: q.c, emissive: q.c, emissiveIntensity: .7, roughness: .2 })), h = glow(q.c, 1.7, .4); a.position.y = b.position.y = 2.5; r.rotation.x = Math.PI / 2; r.position.y = .06; o.position.y = h.position.y = 1.5; g.add(a, b, r, o, h); g.position.set(...p); this.g.add(g); this.pr = { g, p, t: 0, o, h, r }; ML.audio.p('portal'); ML.ui.toast(`Prodige : ${q.n}`, q.i); return true;
  },
  proOff() { const q = this.pr; if (!q) return; this.pr = null; this.g.remove(q.g); q.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); o.material?.dispose(); }); this.pT = 85 + Math.random() * 50; },
  proUp(dt) {
    const q = this.pr, t = q.t += dt, p = G.pos; q.g.scale.set(Math.min(1, t * 2, (45 - t) * 2 + .01), 1, Math.min(1, t * 2, (45 - t) * 2 + .01)); q.o.rotation.y = t * 2; q.o.position.y = q.h.position.y = 1.5 + Math.sin(t * 2.4) * .15; q.r.scale.setScalar(1 + Math.sin(t * 3) * .06);
    if (Math.hypot(q.p[0] - p.x, q.p[2] - p.z) < 1.15 && Math.abs(q.p[1] - p.y) < 2) this.proGet(); else if (t > 45) this.proOff();
  },
  proGet() {
    const q = this.pd; this.proOff(); S.stats.pro = (S.stats.pro || 0) + 1; ML.magic.circle(G.pos, q.c, 2.6, 1.4); ML.magic.wave(G.pos, q.c, 9, 1); G.burst(G.pos.clone().setY(G.pos.y + 1.2), q.c, 60, 4); ML.audio.p('win'); ML.buzz([30, 30, 60]); G.me.play('cast_up', .8); this.say(q.n, q.d, q.i, 4200); this.buff = q.s; ML.save();
    if (q.k === 'bubble') { ML.magic.flyT = Math.max(ML.magic.flyT, q.s); G.grounded = false; G.vel.y = 4; this.bub = new T.Mesh(new T.SphereGeometry(1.15, 24, 16), new T.MeshStandardMaterial({ color: '#c8faff', emissive: '#2a8aa0', emissiveIntensity: .25, transparent: true, opacity: .2, roughness: .05, metalness: .2, depthWrite: false })); this.g.add(this.bub); }
    if (q.k === 'genie') { this.n0 = 0; this.books.filter(b => b.st === FLOOR).sort((a, b) => a.p.distanceToSquared(G.pos) - b.p.distanceToSquared(G.pos)).slice(0, 10).forEach((b, i) => this.launch(b, .5 + i * .09)); } this.bHud();
  },
  bHud() { const e = $('chb'); if (!e) return; const on = this.buff > 0; e.classList.toggle('on', on); if (!on) return; if (!e.firstChild) { e.innerHTML = ML.svg(this.pd.i) + '<b></b>'; e.style.setProperty('--bc', this.pd.c); } e.lastChild.textContent = Math.ceil(this.buff); },
  buffUp(dt) {
    const s = Math.ceil(this.buff); this.buff -= dt; if (Math.ceil(this.buff) !== s) this.bHud(); if ((this.bz = (this.bz || 0) - dt) < 0) { this.bz = .1; ML.magic.sparks(G.v3.set(G.pos.x, G.pos.y + .5, G.pos.z).clone(), this.pd.c, 1, .5); }
    if (this.bub) { this.bub.position.set(G.pos.x, G.pos.y + .95 + Math.sin(this.t * 3) * .04, G.pos.z); if (this.buff <= 0 || ML.magic.flyT <= 0) { this.buff = Math.min(this.buff, 0); this.g.remove(this.bub); this.bub.geometry.dispose(); this.bub.material.dispose(); this.bub = null; G.burst(G.pos.clone().setY(G.pos.y + 1), this.pd.c, 24, 2.5); this.bHud(); } }
    if (this.on('pollen') && this.bag.length < this.cap() && (this.pz = (this.pz || 0) - dt) < 0) { this.pz = .16; const s = this.cur?.s; let b = null, m = 1e9; for (const q of this.books) { if (q.st !== FLOOR || Math.abs(q.p.y - G.pos.y) > 1.5) continue; const d = q.p.distanceToSquared(G.pos); if (d < 7.3 && d - (q.s === s ? 9 : 0) < m) { m = d - (q.s === s ? 9 : 0); b = q; } } if (b) this.take(b, 1); }
  }
});
/* pendant une course, le familier suit son propre point au lieu du joueur */
const up = ML.Pet.prototype.update; ML.Pet.prototype.update = function (dt, own, yaw, look) { return this.own ? up.call(this, dt, this.own, this.g.rotation.y, null) : up.call(this, dt, own, yaw, look); };
}
