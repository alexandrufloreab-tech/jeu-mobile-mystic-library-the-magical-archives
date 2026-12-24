/* save.js — SaveSystem : sauvegarde locale immédiate + copie cloud privée par joueur, progression, missions. */
{
const ML = window.ML, KEY = 'mystic-library-v1', DAYMS = 864e5;
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const weekKey = () => { const d = new Date(), t = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (d.getDay() + 6) % 7); return dayKey(t); };
const monthKey = () => dayKey().slice(0, 7);
ML.weekKey = weekKey; ML.monthKey = monthKey;
const fresh = () => ({ v: 1, name: '', xp: 0, coins: 150, crys: 5, tok: {}, done: {}, sec: {}, own: {}, chars: { c_apprenti: 1 }, look: ML.defaultLook(), stats: { books: 0, series: 0, rooms: 0, secrets: 0, wins: 0, zones: {} }, q: {}, wk: { k: '', p: 0 }, mo: { k: '', p: 0 }, friends: {}, blocked: {}, guild: '', decor: [], room: null, tut: 0, sp: {}, lo: {}, ch: {}, cr: {}, cs: {}, cm: '', tr: {}, inbox: [], set: { m: .6, s: .8, sens: 1, q: -1, inv: 0, fp: 0, ghost: 1 }, at: 0 });
const merge = (d, s) => { for (const k in d) if (!(k in s)) s[k] = d[k]; else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && s[k] && typeof s[k] === 'object') for (const j in d[k]) if (!(j in s[k])) s[k][j] = d[k][j]; return s; };
let S = fresh(); try { const j = JSON.parse(localStorage.getItem(KEY)); if (j?.v === 1) S = merge(fresh(), j); } catch {}
/* le nouveau personnage remplace l'ancienne apparence une seule fois, les objets restent acquis */
const renew = s => { if (!s.lk2) { s.lk2 = 1; s.look = { ...ML.defaultLook(), cloth: s.look?.cloth || 0, pet: s.look?.pet || 'p_non', back: s.look?.back || 'b_non', aura: s.look?.aura || 'a_non' }; } return s; }; renew(S);
ML.S = S; ML.xpFor = l => 60 + 40 * l;
ML.level = (xp = S.xp) => { let l = 1; while (xp >= ML.xpFor(l)) { xp -= ML.xpFor(l); l++; } return l; };
ML.levelInfo = (xp = S.xp) => { let l = 1; while (xp >= ML.xpFor(l)) { xp -= ML.xpFor(l); l++; } return { l, cur: xp, max: ML.xpFor(l) }; };
let lt, ct; const save = ML.save = () => { S.at = Date.now(); clearTimeout(lt); lt = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }, 150); clearTimeout(ct); ct = setTimeout(() => ML.net?.pushSave(), 4000); };
ML.flush = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }; addEventListener('pagehide', ML.flush);
/* fusion cloud : on garde la partie la plus avancée, et on réunit collections et objets */
ML.adopt = c => { if (!c || c.v !== 1) return false; c = renew(merge(fresh(), JSON.parse(JSON.stringify(c)))); const ahead = c.xp > S.xp || (c.xp === S.xp && c.at > S.at); if (!ahead) { for (const k of ['done', 'own', 'chars', 'friends', 'sec', 'tr']) for (const j in c[k]) if (!(j in S[k])) S[k][j] = c[k][j]; return false; } for (const k of ['done', 'own', 'chars', 'friends', 'sec', 'tr']) for (const j in S[k]) if (!(j in c[k])) c[k][j] = S[k][j]; const set = S.set; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, c); S.set = set; ML.flush(); return true; };
ML.owns = id => { const i = ML.item(id); return !!i && (i.p === 0 || !!S.own[id]); };
ML.bagCap = () => Math.min(16, 8 + Math.floor((ML.level() - 1) / 2));

/* gains */
ML.gain = (r, why) => { const l0 = ML.level(); if (r.xp) { S.xp += r.xp; if (S.wk.k !== weekKey()) S.wk = { k: weekKey(), p: 0 }; if (S.mo.k !== monthKey()) S.mo = { k: monthKey(), p: 0 }; S.wk.p += r.xp; S.mo.p += r.xp; } if (r.coins) S.coins += r.coins; if (r.crys) S.crys += r.crys; if (r.tok) { const e = ML.activeEvent(); if (e) S.tok[e.id] = (S.tok[e.id] || 0) + r.tok; } const l1 = ML.level(); if (l1 > l0) { for (let l = l0 + 1; l <= l1; l++) { S.coins += 60 + l * 10; S.crys += l % 5 === 0 ? 15 : 3; } ML.ui?.levelUp(l1, ML.ZONES.filter(z => z.lvl > l0 && z.lvl <= l1)); } save(); ML.ui?.top(); };
/* missions : tirage du jour déterministe, compteurs remis à zéro à la date locale */
const Q = ML.quests = { roll() { const d = dayKey(), w = weekKey(); if (S.q.d !== d) { const r = ML.rng(ML.hash(d)); S.q.d = d; S.q.day = ML.shuffle(ML.DAILY.map((_, i) => i), r).slice(0, 4).map(i => ({ i, p: 0, ok: 0 })); S.q.seen = {}; } if (S.q.w !== w) { S.q.w = w; S.q.week = ML.WEEKLY.map((_, i) => ({ i, p: 0, ok: 0 })); } },
  add(k, n = 1, val) { this.roll(); if (k === 'zones') { if (S.q.seen[val]) return; S.q.seen[val] = 1; } for (const [L, D] of [[S.q.day, ML.DAILY], [S.q.week, ML.WEEKLY]]) for (const q of L) { const [kk, goal] = D[q.i]; if (kk !== k || q.p >= goal) continue; q.p = k === 'combo' ? Math.max(q.p, n) : q.p + n; if (q.p >= goal) { q.p = goal; ML.ui?.notify('Mission prête : ' + D[q.i][2], 'quest'); } } save(); },
  claim(week, j) { const L = week ? S.q.week : S.q.day, D = week ? ML.WEEKLY : ML.DAILY, q = L[j]; if (!q || q.ok || q.p < D[q.i][1]) return; q.ok = 1; ML.audio.p('coin'); ML.gain(week ? { xp: 200, coins: 250, crys: 8, tok: 10 } : { xp: 50, coins: 60, crys: 1, tok: 4 }); },
  ready() { this.roll(); return S.q.day.some(q => !q.ok && q.p >= ML.DAILY[q.i][1]) || S.q.week.some(q => !q.ok && q.p >= ML.WEEKLY[q.i][1]); } };
Q.roll();
}
