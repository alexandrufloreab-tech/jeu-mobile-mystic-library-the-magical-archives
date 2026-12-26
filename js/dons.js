/* dons.js — à chaque bibliothèque achevée, un don à choisir parmi trois. Les dons valent jusqu'au prochain chaos de la salle. */
{
const ML = window.ML, S = ML.S, G = ML.game, $ = id => document.getElementById(id), FLOOR = 0, MAX = 3, REROLL = 2, P = ML.Chaos.prototype;
const DONS = ML.DONS = [
  { id: 'bag', n: 'Poches profondes', i: 'bag', c: '#c8862a', d: ['Portez 2 livres de plus.', 'Portez 4 livres de plus.', 'Portez 6 livres de plus.'] },
  { id: 'feet', n: 'Semelles légères', i: 'dash', c: '#2f9a9a', d: ['Vous courez 8 % plus vite.', 'Vous courez 16 % plus vite.', 'Vous courez 24 % plus vite.'] },
  { id: 'hand', n: 'Main aimantée', i: 'hand', c: '#c8508a', d: ['Prendre un livre attire un autre tome de sa série, à 7 m.', 'Prendre un livre attire deux autres tomes de sa série, à 7 m.', 'Prendre un livre attire trois autres tomes de sa série, à 7 m.'] },
  { id: 'echo', n: 'Écho des rangées', i: 'shelf', c: '#8a5ae0', d: ['Une rangée complète range 2 livres de la série la plus avancée.', 'Une rangée complète range 4 livres de la série la plus avancée.', 'Une rangée complète range 6 livres de la série la plus avancée.'] },
  { id: 'breath', n: 'Souffle long', i: 'flame', c: '#d0602a', d: ['L’élan dure 8 secondes de plus.', 'L’élan dure 16 secondes de plus.', 'L’élan dure 24 secondes de plus.'] },
  { id: 'gold', n: 'Doigts d’or', i: 'coin', c: '#d0a020', d: ['Chaque livre rangé rapporte 50 % de pièces en plus.', 'Chaque livre rangé rapporte deux fois plus de pièces.', 'Chaque livre rangé rapporte deux fois et demie plus de pièces.'] },
  { id: 'mind', n: 'Esprit vif', i: 'orb', c: '#3f7ae0', d: ['Vos compétences reviennent 15 % plus vite.', 'Vos compétences reviennent 30 % plus vite.', 'Vos compétences reviennent 45 % plus vite.'] },
  { id: 'luck', n: 'Bonne étoile', i: 'star', c: '#4a9a4a', d: ['Livres ailés, prodiges et commandes viennent 35 % plus vite.', 'Livres ailés, prodiges et commandes viennent 70 % plus vite.', 'Livres ailés, prodiges et commandes viennent deux fois plus vite.'] }
];
const { land, take, xUp, xRow } = P;
Object.assign(P, {
  /* rangés avec le numéro du chaos : un nouveau chaos repart de zéro */
  gifts() { const o = this.o; if (o.bn?.n !== o.n) o.bn = { n: o.n, k: 0, r: 0, l: {} }; return o.bn; },
  gift(id) { const q = this.o.bn; return q && q.n === this.o.n ? Math.min(MAX, q.l[id] || 0) : 0; },
  gWait() { if (!this.full || this.nrow >= this.R) return 0; const n = this.gifts().k; return Math.max(0, Math.min(DONS.length * MAX, this.full.filter(Boolean).length) - n); },
  /* le tirage dépend du chaos et du rang du don : fermer puis rouvrir ne le change pas */
  gOffer() { const q = this.gifts(); return ML.shuffle(DONS.filter(d => this.gift(d.id) < MAX), ML.rng(ML.hash(`${this.z}|${q.n}|${q.k}|${q.r}`))).slice(0, 3); },
  gTake(id) {
    const d = DONS.find(k => k.id === id), q = this.gifts(); if (!this.gWait() || !this.gOffer().includes(d)) return false; q.l[id] = this.gift(id) + 1; q.k++; S.stats.don = (S.stats.don || 0) + 1; ML.save();
    ML.audio.p('level'); ML.buzz([20, 30, 50]); ML.magic.circle(G.pos, d.c, 2.4, 1.3); ML.magic.wave(G.pos, d.c, 7, .9); G.burst(G.pos.clone().setY(G.pos.y + 1.2), d.c, 50, 3.6); G.me.play('win', 1.4); this.cards(); this.eHud(); this.gHud(); return true;
  },
  gHud() {
    const e = $('chg'); if (!e || !this.full) return; const n = this.gWait(), k = this.gifts().k, key = n + '|' + k; if (key === this.gKey) return; this.gKey = key; e.hidden = !n && !k; e.classList.toggle('on', n > 0); e.innerHTML = ML.svg('gem') + (n ? `<b>${n}</b>` : ''); e.setAttribute('aria-label', n ? `${n} don${n > 1 ? 's' : ''} à choisir` : 'Vos dons');
  },
  xRow(s, skill) {
    const w = this.gWait(); xRow.call(this, s, skill); this.gHud(); if (this.gWait() <= w) return;
    if (S.sp.don) return ML.ui.toast('Un don vous attend', 'gem'); let t = 0; const f = () => { if (G.chaos !== this || S.sp.don || !this.gWait()) return; if ((ML.ui.open || !G.playing) && t++ < 20) return setTimeout(f, 1500); if (!ML.ui.open) ML.ui.show('don'); }; setTimeout(f, skill ? 6800 : 3600); /* la première fois, le choix s'ouvre seul */
  },
  /* main aimantée : seulement pour un livre pris par le joueur, pas pour ceux qui le suivent */
  take(b, quiet) {
    const ok = take.call(this, b, quiet), n = this.gift('hand'); if (!ok || quiet === 1 || !n) return ok;
    this.books.slice(b.s * 10, b.s * 10 + 10).filter(q => q.st === FLOOR && q.p.distanceTo(G.pos) < 7).sort((x, y) => x.p.distanceToSquared(G.pos) - y.p.distanceToSquared(G.pos)).slice(0, n).forEach((q, i) => setTimeout(() => { if (G.chaos !== this || q.st !== FLOOR || this.bag.length >= this.cap()) return; ML.magic.beam(q.p, '#ff9adb'); this.take(q, 1); }, 110 + i * 90)); return ok;
  },
  /* écho : la rangée finie en fait avancer une autre, qui peut en finir une autre… */
  land(b) { const mate = b.rm, ec = b.ec || 0; b.ec = 0; land.call(this, b); if (!mate && this.cnt[b.s] === 10) this.echo(b, ec); },
  echo(b, ec) {
    if (ec) { S.stats.chain = Math.max(S.stats.chain || 0, ec + 1); const c = 30 * ec; ML.gain({ coins: c, xp: 10 * ec }); ML.audio.p('rune', Math.min(5, ec + 1)); G.shake = .3; ML.ui.toast(`Réaction en chaîne ×${ec + 1} : ${c} pièces`, 'shelf'); }
    let n = 2 * this.gift('echo'); if (!n || this.nrow >= this.R) return; const S0 = [...this.cnt.keys()].filter(s => this.cnt[s] < 10).sort((x, y) => this.cnt[y] - this.cnt[x]), L = [];
    for (const s of S0) { for (let v = 0; v < 10 && L.length < n; v++) { const q = this.books[s * 10 + v]; if (q.st === FLOOR) L.push(q); } if (L.length >= n) break; }
    const from = b.p.clone(); L.forEach((q, i) => { q.ec = ec + 1; ML.magic.sparks(q.p, '#c8a0ff', 6, .4); this.launch(q, .7 + i * .12); }); if (L.length) { ML.magic.wave(from, '#a878ff', 8, 1); ML.audio.p('cast', 0); }
  },
  xUp(dt) { const n = this.gift('luck'); if (n && G.playing && !ML.ui.open) { const k = dt * (n === 3 ? 1 : .35 * n); this.wT -= k; this.cT -= k; this.pT -= k; } xUp.call(this, dt); }
});
const pips = n => `<span class="pip">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
ML.ui.p_don = function () {
  const c = G.chaos, I = ML.svg; if (!c) return; const n = c.gWait(), L = n ? c.gOffer() : [], own = DONS.filter(d => c.gift(d.id));
  const B = this.win('don', n ? 'Choisissez un don' : 'Vos dons', `${n ? `<p class="note">Une bibliothèque achevée vous offre un don, valable jusqu’au prochain chaos de cette salle.${n > 1 ? ` Encore ${n} à choisir.` : ''}</p><div class="dons">${L.map((d, i) => { const v = c.gift(d.id); return `<button data-d="${d.id}" style="--k:${d.c};--i:${i}"><span class="dg">${I(d.i)}</span><span class="dt"><b>${d.n}</b><small>${d.d[v]}</small></span>${pips(v + 1)}</button>`; }).join('')}</div><div class="acts"><button class="btn alt" id="dre"${S.crys < REROLL ? ' disabled' : ''}>Autres dons, ${REROLL} cristaux</button></div>` : '<p class="note">Achevez une bibliothèque entière, soit quatre rangées, pour recevoir le prochain don.</p>'}${own.length ? `${n ? '<h3>Vos dons</h3>' : ''}<div class="path">${own.map(d => `<div class="sk ok"><span style="background:${d.c};color:#fff">${I(d.i)}</span><b>${d.n}</b><small>${d.d[c.gift(d.id) - 1]}</small><em>Niveau ${c.gift(d.id)} sur ${MAX}</em></div>`).join('')}</div>` : ''}`, { cash: 1 });
  if (n) S.sp.don = 1; this.on(B, '[data-d]', d => { if (!c.gTake(d.d)) return; const k = DONS.find(q => q.id === d.d); if (c.gWait()) this.p_don(); else { this.close(); this.toast(`${k.n}, niveau ${c.gift(k.id)}`, k.i); } });
  if ($('dre')) $('dre').onclick = () => { if (S.crys < REROLL) return; S.crys -= REROLL; c.gifts().r++; ML.save(); ML.ui.top(); ML.audio.p('page'); this.p_don(); };
};
const st = k => S.stats[k] || 0; ML.TROPHIES.push({ id: 'd1', i: 'gem', n: 'Comblé de dons', d: 'Choisir 12 dons', g: 12, f: () => st('don'), c: 100, k: 3 }, { id: 'd2', i: 'shelf', n: 'Effet domino', d: 'Atteindre une réaction en chaîne ×3', g: 3, f: () => st('chain'), c: 300, k: 8 });
}
