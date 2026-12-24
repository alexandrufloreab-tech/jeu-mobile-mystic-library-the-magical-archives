/* data.js — tout le contenu du jeu. Ajouter une zone, une série, un objet ou un événement = ajouter une ligne ici. */
window.ML = {};
{
const ML = window.ML;
ML.rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
ML.hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
ML.shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
ML.roman = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n] || String(n);
ML.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
ML.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* Symboles des collections, tracés sur une grille 24x24 */
ML.GLYPHS = {
  wave: 'M2 9c3-5 6-5 9 0s6 5 11 0M2 16c3-5 6-5 9 0s6 5 11 0', flame: 'M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 2-3 2-7 1-11z',
  flask: 'M9 2h6M10 2v7l-6 10a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-10V2M7 16h10', lyre: 'M6 3c-3 8 0 14 6 15 6-1 9-7 6-15M6 6h12M10 6v11M14 6v11M12 18v4M8 22h8',
  hourglass: 'M5 2h14M5 22h14M7 2c0 6 5 7 5 10s-5 4-5 10M17 2c0 6-5 7-5 10s5 4 5 10M9 19h6', star: 'M12 2l3 7 7 .6-5.400 4.700 1.700 7.200L12 17.500 5.700 21.500l1.700-7.200L2 9.600 9 9z',
  moon: 'M19 15A9 9 0 1 1 10 3a7 7 0 0 0 9 12z', paw: 'M12 12c3 0 6 4 5 7s-3 1-5 1-4 2-5-1 2-7 5-7zM5 10v1M9.500 5v2M14.500 5v2M19 10v1',
  eye: 'M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM12 8.500a3.500 3.500 0 1 0 .1 0', key: 'M8 3a5 5 0 1 0 .1 0M11 12l9 9M16 17l3-3M19 20l2-2',
  leaf: 'M4 20C3 9 9 3 21 3c0 12-6 18-15 15M4 21c3-6 7-10 12-13', crown: 'M3 19h18M3 16L2 6l6 5 4-8 4 8 6-5-1 10z',
  feather: 'M4 21L15 9M6 17C5 9 11 3 20 3c1 9-5 15-12 14M10 13h6', snow: 'M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9 3l3 3 3-3M9 21l3-3 3 3',
  sun: 'M12 7a5 5 0 1 0 .1 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2', mountain: 'M1 20L9 5l5 9 3-4 6 10zM6.500 10l2.500 2 2-2',
  shell: 'M12 21C3 17 1 9 5 5s10-4 14 0 2 12-7 16zM12 21V4M12 21L6 6M12 21l6-15', anchor: 'M12 2a2.500 2.500 0 1 0 .1 0M12 7v15M7 10h10M3 14c1 5 4 8 9 8s8-3 9-8',
  wing: 'M2 6c8-4 16-2 20 3-4 0-6 1-7 3-3 0-4 1-5 3-3 0-4 1-5 5C2 16 1 11 2 6zM5 9c4-1 7-1 10 0', compass: 'M12 2a10 10 0 1 0 .1 0M15.500 8.500l-2 5-5 2 2-5z',
  spiral: 'M12 12c0-2 3-2 3 1s-5 4-7 1 0-9 5-9 9 5 7 10-8 8-13 5', gem: 'M6 3h12l4 6-10 13L2 9zM2 9h20M9 9l3 13 3-13-3-6z',
  skull: 'M6 17c-6-5-3-15 6-15s12 10 6 15v4H6zM9 10v2M15 10v2M12 15v1M10 21v-2M14 21v-2', tree: 'M12 2l6 8h-3l5 7H4l5-7H6zM12 17v5'
};
ML.glyphNames = { wave: 'la vague', flame: 'la flamme', flask: 'la fiole', star: "l'étoile", moon: 'la lune', eye: "l'œil", key: 'la clé', leaf: 'la feuille', crown: 'la couronne', feather: 'la plume', snow: 'le flocon', sun: 'le soleil', gem: 'la gemme', hourglass: 'le sablier' };
ML.svg = (g, cls = '') => `<svg class="gl ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ML.GLYPHS[g] || ML.ICONS[g] || ''}"/></svg>`;
ML.ICONS = {
  bag: 'M4 9h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM8 9V6a4 4 0 0 1 8 0v3M4 14h16M11 13h2v3h-2z', pile: 'M4 17h15v4H4zM6 12h14v5H6zM4 7h13v5H4zM7 7v5M9 12v5M7 17v4', magnet: 'M4 3v9a8 8 0 0 0 16 0V3h-5v9a3 3 0 0 1-6 0V3zM4 7h5M15 7h5', dash: 'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8a3 3 0 1 1-3 3', wand: 'M3 21L15 9M17 2v5M14.500 4.500h5M21 10v4M19 12h4M9 3v3M7.500 4.500h3', book: 'M12 5C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1zM12 5v15',
  person: 'M12 2a5 5 0 1 0 .1 0M3 22c0-6 4-8 9-8s9 2 9 8z', map: 'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15M16 6v15', people: 'M8 4a3.500 3.500 0 1 0 .1 0M1 20c0-5 3-6 7-6s7 1 7 6M16 5a3 3 0 1 1 .1 6M18 14c3 0 5 2 5 6',
  gear: 'M12 8.500a3.500 3.500 0 1 0 .1 0M10 2h4l.6 3 2.400 1.200L20 5l2 3.500-2.200 2v3l2.200 2L20 19l-3-1.200-2.400 1.200-.6 3h-4l-.6-3L7 17.800 4 19l-2-3.500 2.200-2v-3L2 8.500 4 5l3 1.200L9.400 5z',
  quest: 'M6 2h12a2 2 0 0 1 2 2v3h-4v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2h9M16 7V4M6 2a2 2 0 0 0-2 2v14M7 8h6M7 12h6', shop: 'M3 9l2-6h14l2 6M3 9c0 4 4.500 4 4.500 0 0 4 4.500 4 4.500 0 0 4 4.500 4 4.500 0 0 4 4.500 4 4.500 0M5 12v10h14V12M10 22v-6h4v6',
  bell: 'M5 18V11a7 7 0 0 1 14 0v7l2 1H3zM10 22h4', hand: 'M7 13V5a1.500 1.500 0 0 1 3 0v6V3a1.500 1.500 0 0 1 3 0v8V4a1.500 1.500 0 0 1 3 0v8-5a1.500 1.500 0 0 1 3 0v8c0 5-3 7-7 7s-6-2-8-7l-1-3c-1-2 1-3 2-1z',
  jump: 'M12 3l7 7h-4v7H9v-7H5zM5 21h14', smile: 'M12 2a10 10 0 1 0 .1 0M8.500 9v1.500M15.500 9v1.500M7 14c2 4 8 4 10 0', camera: 'M3 7h4l2-3h6l2 3h4v13H3zM12 9.500a3.500 3.500 0 1 0 .1 0',
  close: 'M5 5l14 14M19 5L5 19', coin: 'M12 2a10 10 0 1 0 .1 0M12 6a6 6 0 1 0 .1 0M12 9v6', chat: 'M3 4h18v13H10l-5 4v-4H3zM8 9h8M8 13h5', back: 'M20 12H5M11 5l-7 7 7 7', lift: 'M5 21h14M7 17h10M12 14V3M8 7l4-4 4 4',
  door: 'M5 22V6c0-6 14-6 14 0v16zM15 13v1', check: 'M4 13l5 6L20 5', lock: 'M5 11h14v11H5zM8 11V7a4 4 0 0 1 8 0v4', trophy: 'M7 3h10v7a5 5 0 0 1-10 0zM7 5H3c0 4 1 6 4 6M17 5h4c0 4-1 6-4 6M12 15v4M7 22h10l-1-3H8z', shelf: 'M2 3v18M22 3v18M2 11h20M2 20h20M6 4v7M10 4v7M13 5l3 6M6 14v6M9 14v6M14 14v6M18 14v6'
};

ML.CATS = {
  ocean: { n: 'Océan', g: 'wave', h: ['Le Chant', 'La Carte', 'Les Larmes', 'Le Murmure', 'Le Naufrage', 'Les Gardiens', "L'Écume", 'La Colère', 'Le Sommeil', 'Le Retour'], c: ['des Marées', 'du Corail', 'des Abysses', 'du Grand Large', 'des Sirènes'] },
  dragon: { n: 'Dragons', g: 'flame', h: ["L'Œuf", 'Le Souffle', "L'Écaille", 'Le Vol', 'Le Trésor', 'La Lignée', 'Le Serment', 'La Braise', 'Le Crépuscule', 'La Couronne'], c: ['du Dragon Rouge', 'des Cendres', 'du Volcan', 'des Anciens', 'de la Reine Ailée'] },
  alchimie: { n: 'Alchimie', g: 'flask', h: ['Le Mercure', 'Le Soufre', 'Le Sel', "L'Alambic", 'La Teinture', "L'Élixir", 'Le Creuset', 'La Distillation', "L'Œuvre", 'La Pierre'], c: ['du Maître', 'des Sept Métaux', 'de Cuivre', 'de Minuit', 'des Philosophes'] },
  mytho: { n: 'Mythologie', g: 'lyre', h: ['La Naissance', 'Le Banquet', 'La Ruse', "L'Exil", 'Le Procès', 'La Descente', 'Les Noces', "L'Oracle", 'Le Labyrinthe', 'Le Triomphe'], c: ['des Dieux', 'du Héros', 'des Titans', 'des Muses', 'de la Déesse'] },
  histoire: { n: 'Histoire', g: 'hourglass', h: ['La Fondation', 'Le Règne', 'Le Siège', 'La Peste', 'La Réforme', 'Le Traité', "L'Âge d'Or", 'La Chute', 'Les Ruines', 'La Mémoire'], c: ['du Royaume', 'des Neuf Tours', 'de la Cité', 'des Archivistes', "de l'Empire"] },
  magie: { n: 'Magie', g: 'star', h: ['Les Premiers Mots', 'La Baguette', 'Le Cercle', "L'Invocation", 'Le Miroir', 'La Rune', 'Le Contre-sort', 'La Métamorphose', 'Le Pacte', 'La Maîtrise'], c: ['du Novice', 'des Brumes', 'de Minuit', 'des Trois Voies', "de l'Académie"] },
  astro: { n: 'Astronomie', g: 'moon', h: ["L'Aube", 'La Comète', "L'Éclipse", 'Le Zodiaque', 'La Nébuleuse', "L'Orbite", 'Le Solstice', "L'Étoile Morte", 'La Voie', "L'Infini"], c: ['des Astres', 'du Septentrion', 'de Verre', "de l'Astronome", 'des Sphères'] },
  creature: { n: 'Créatures', g: 'paw', h: ['Le Terrier', 'La Trace', 'Le Pelage', 'La Meute', 'Le Nid', "L'Apprivoisement", 'La Migration', "L'Hibernation", 'Le Cri', 'La Légende'], c: ['du Griffon', 'des Bois', 'de la Licorne', 'des Lutins', 'du Renard Blanc'] },
  mystere: { n: 'Mystères', g: 'eye', h: ['La Lettre', 'La Serrure', "L'Empreinte", 'Le Faux Mur', 'Le Témoin', 'La Disparition', 'Le Double', "L'Aveu", 'La Treizième Heure', 'Le Dernier Nom'], c: ['du Conservateur', 'sans Visage', 'de la Rue Close', 'du Manoir', 'de Personne'] },
  secret: { n: 'Collections secrètes', g: 'key', h: ['Le Sceau', "L'Ombre", 'La Voix', 'La Porte', 'La Clé'], c: ['Oubliée', 'du Premier Mage', 'sous la Pierre', 'du Silence', 'de Minuit Passé'] }
};

/* zones : nom de série | catégorie | symbole | volumes */
ML.ZONES = [
  { id: 'grand', n: 'La Grande Bibliothèque', en: 'The Grand Library', lvl: 1, d: 'Le cœur des Archives. Tous les apprentis commencent ici.', reward: 'Chapeau étoilé', scale: [0, 2, 4, 7, 9], root: 57, tempo: 1,
    th: { wall: '#4f6438', wood: '#8a4a26', dark: '#2e180d', floorA: '#b58a5c', floorB: '#7f5836', carpet: '#7a1524', trim: '#d9a441', fog: '#2a1a14', fogD: .012, sky: '#ffd9a0', sun: '#ffd49a', glow: '#ffb24d', books: ['#7a1f24', '#1f3a5f', '#2f5d46', '#8a5a20', '#4a2b5e', '#c2a574', '#33261d'] },
    lay: { type: 'hall', hx: 18, hz: 26, levels: 3, bridge: 1, stacks: 'rows', cosy: 1 },
    s: ['Océan|ocean|wave|5', 'Chroniques des Neuf Tours|histoire|hourglass|4', 'Premiers Sortilèges|magie|star|3', 'Les Lanternes|magie|flame|3', "L'Herbier Enchanté|creature|leaf|4", 'Contes du Phare|ocean|anchor|4', 'Rois et Archives|histoire|crown|5', 'La Plume Vagabonde|histoire|feather|5', 'Le Petit Bestiaire|creature|paw|4', 'Coquillages Parlants|ocean|shell|3', 'Boussoles|histoire|compass|6', 'Grammaire des Runes|magie|spiral|6', 'Marées Lointaines|ocean|moon|6', 'Gemmes du Savoir|magie|gem|7'], sec: 'Le Carnet du Fondateur' },
  { id: 'alchemy', n: "Les Archives d'Alchimie", en: 'The Alchemy Archives', lvl: 3, d: 'Potions, cornues et grimoires qui sentent le soufre.', scale: [0, 2, 3, 7, 8], root: 54, tempo: .9,
    th: { wall: '#31443a', wood: '#4d3a22', dark: '#16201a', floorA: '#6f7d6a', floorB: '#3a4a40', carpet: '#1f5a45', trim: '#c98b4a', fog: '#10201a', fogD: .02, sky: '#b9f0c8', sun: '#c8f2b0', glow: '#7dff9e', books: ['#1e5a45', '#7a5a1c', '#4a2b5e', '#2b4a3a', '#8a3a20', '#b9a26a'] },
    lay: { type: 'hall', hx: 15, hz: 20, levels: 2, bridge: 1, stacks: 'labs' },
    s: ['Mercure Vif|alchimie|flask|4', 'Herbes et Venins|alchimie|leaf|4', "L'Or Véritable|alchimie|sun|5", 'Cristallogenèse|alchimie|gem|5', 'Le Grand Œuvre|alchimie|spiral|7', 'Fumées et Vapeurs|alchimie|flame|3', 'Mécaniques Subtiles|histoire|compass|5', 'Élixirs de Lune|alchimie|moon|5', 'Le Serpent de Cuivre|creature|wave|4', 'Os et Poudres|mystere|skull|4', 'Formules Royales|magie|crown|6', 'Le Temps Distillé|alchimie|hourglass|6', "L'Œil du Laborantin|mystere|eye|5", 'Plumes de Phénix|creature|feather|6'], sec: 'La Recette Manquante' },
  { id: 'dragon', n: 'La Bibliothèque des Dragons', en: 'The Dragon Library', lvl: 5, d: 'Livres rouges, statues écailleuses et flammes qui ne brûlent pas.', scale: [0, 1, 4, 5, 7], root: 50, tempo: .95,
    th: { wall: '#4a211b', wood: '#3f1c14', dark: '#190b08', floorA: '#6a5a52', floorB: '#4a2a24', carpet: '#a3261c', trim: '#e0a030', fog: '#2a0d08', fogD: .018, sky: '#ffb080', sun: '#ff9a5a', glow: '#ff6a2a', books: ['#8a1c1c', '#5a1414', '#a8442a', '#3a1a1a', '#c08a30', '#2a2a2a'] },
    lay: { type: 'hall', hx: 17, hz: 24, levels: 2, bridge: 1, stacks: 'ring' },
    s: ['Dragons|dragon|flame|5', 'Ailes du Nord|dragon|wing|5', "La Reine d'Écailles|dragon|crown|6", 'Volcans Endormis|dragon|mountain|4', "Trésors et Serments|dragon|gem|6", 'Dents de Lait|dragon|skull|3', 'Langue Draconique|magie|spiral|7', 'Œufs de Pierre|dragon|shell|4', 'Dresseurs de Feu|histoire|sun|5', 'Le Vol de Nuit|dragon|moon|5', 'Dragons des Mers|dragon|wave|6', 'Le Dernier Wyrm|dragon|eye|7', 'Griffes et Traces|creature|paw|4', 'Forges Anciennes|histoire|anchor|5'], sec: "L'Œuf qui Rêve" },
  { id: 'celestial', n: 'Les Archives Célestes', en: 'The Celestial Archives', lvl: 8, d: 'Des îles suspendues dans la nuit, reliées par des ponts de lumière.', scale: [0, 2, 4, 6, 7], root: 62, tempo: .75,
    th: { wall: '#25306a', wood: '#2c2f63', dark: '#12153a', floorA: '#cdd5ff', floorB: '#4a559c', carpet: '#3b2f8a', trim: '#f0d68a', fog: '#0b0e2c', fogD: .008, sky: '#b8c4ff', sun: '#dfe4ff', glow: '#a8b8ff', books: ['#2b3a8a', '#5a3a9a', '#d8d0f0', '#1a2050', '#c8a850', '#3a7aa0'] },
    lay: { type: 'islands' },
    s: ['Cartes du Ciel|astro|compass|5', 'Comètes|astro|star|5', 'Les Douze Lunes|astro|moon|8', 'Dieux et Constellations|mytho|lyre|6', 'Le Char du Soleil|mytho|sun|5', 'Plumes d’Ange|mytho|feather|4', 'Spirales de Nuit|astro|spiral|7', "L'Horloge des Sphères|astro|hourglass|6", 'Poussières de Gemme|astro|gem|5', 'Ailes de Vent|creature|wing|5', "L'Œil du Cosmos|mystere|eye|6", 'Couronnes Boréales|astro|crown|7', 'Marées Stellaires|ocean|wave|6', "L'Arbre des Mondes|mytho|tree|8"], sec: "L'Étoile sans Nom" },
  { id: 'forgotten', n: 'La Bibliothèque Oubliée', en: 'The Forgotten Library', lvl: 11, d: 'Abandonnée, envahie de lierre, pleine de passages cachés.', scale: [0, 2, 3, 5, 7], root: 52, tempo: .7,
    th: { wall: '#4b4a3c', wood: '#4a3f2c', dark: '#1c1a12', floorA: '#8a8468', floorB: '#5c5a48', carpet: '#4a5a34', trim: '#9a8a58', fog: '#1c2218', fogD: .024, sky: '#c8d8a8', sun: '#e8f0b8', glow: '#c8e07a', books: ['#5a4a34', '#6a5a44', '#3a4a34', '#7a3a2a', '#8a7a5a', '#2a2a24'] },
    lay: { type: 'hall', hx: 19, hz: 24, levels: 2, bridge: 0, stacks: 'maze', ruin: 1 },
    s: ['Le Manoir Clos|mystere|key|6', 'Racines|creature|tree|5', 'Noms Effacés|mystere|eye|7', 'La Cité sous le Lierre|histoire|leaf|6', 'Ossuaires|mystere|skull|5', 'Le Roi sans Trône|histoire|crown|6', 'Sables du Temps|histoire|hourglass|8', "L'Orchestre Muet|mytho|lyre|5", 'Lettres au Vent|mystere|feather|7', 'La Boussole Brisée|mystere|compass|6', 'Échos Marins|ocean|shell|5', 'Bêtes Disparues|creature|paw|7', 'Feux Follets|mystere|flame|5', 'La Montagne Creuse|mytho|mountain|6'], sec: 'Le Plan des Passages' },
  { id: 'frozen', n: 'Les Archives Gelées', en: 'The Frozen Archives', lvl: 14, d: 'Des étagères de cristal, un silence de neige.', scale: [0, 2, 4, 7, 11], root: 64, tempo: .65,
    th: { wall: '#7fa6c4', wood: '#5f8db0', dark: '#2a4a66', floorA: '#e6f4ff', floorB: '#9cc4e0', carpet: '#3f78a8', trim: '#e6f6ff', fog: '#9cc0d8', fogD: .018, sky: '#e4f4ff', sun: '#ffffff', glow: '#9fe4ff', books: ['#2a5a8a', '#6a9ac0', '#dcecf8', '#3a7a9a', '#8a9ac0', '#b8d8e8'] },
    lay: { type: 'hall', hx: 16, hz: 25, levels: 2, bridge: 1, stacks: 'ice' },
    s: ['Flocons|astro|snow|6', 'Le Loup Blanc|creature|paw|6', 'Glaciers Chantants|mytho|mountain|5', 'La Reine du Gel|mytho|crown|7', 'Nuits Polaires|astro|moon|7', 'Pêcheurs de Banquise|ocean|anchor|5', 'Forêts de Givre|creature|tree|6', 'Cristaux Mémoire|magie|gem|8', 'Le Soleil Pâle|astro|sun|5', 'Vents du Nord|mytho|wing|6', 'Baleines de Lumière|ocean|wave|7', 'Sabliers de Glace|histoire|hourglass|6', 'La Flamme Bleue|magie|flame|7', 'Traîneaux et Légendes|histoire|star|5'], sec: 'Le Livre sous la Glace' },
  { id: 'shadow', n: "La Bibliothèque de l'Ombre", en: 'The Shadow Library', lvl: 18, d: 'Des livres interdits qui vous lisent en retour.', scale: [0, 1, 3, 6, 7], root: 47, tempo: .6,
    th: { wall: '#2a2140', wood: '#241a38', dark: '#0c0816', floorA: '#3a3054', floorB: '#1c1430', carpet: '#4a1a6a', trim: '#9a6ad0', fog: '#0c0718', fogD: .026, sky: '#a888e8', sun: '#8a70d8', glow: '#b06aff', books: ['#2a1a4a', '#4a1a5a', '#1a1a2a', '#5a1a3a', '#3a3a6a', '#14101c'] },
    lay: { type: 'hall', hx: 17, hz: 27, levels: 3, bridge: 1, stacks: 'maze' },
    s: ['Grimoires Interdits|magie|skull|7', 'Le Pacte|mystere|key|6', 'Mille Yeux|mystere|eye|8', "L'Heure Creuse|mystere|hourglass|7", 'Flammes Noires|magie|flame|6', 'Le Bal des Ombres|mytho|lyre|7', 'Lunes Mortes|astro|moon|8', 'La Spirale|mystere|spiral|9', 'Couronne de Nuit|histoire|crown|6', 'Plumes de Corbeau|creature|feather|7', 'Abysses|ocean|wave|8', 'Le Dragon Sans Ombre|dragon|wing|7', 'Racines Noires|creature|tree|6', 'La Gemme Maudite|magie|gem|9'], sec: 'Le Livre Qui Vous Lit' }
];

ML.EVENTS = [
  { id: 'noel', n: 'Noël aux Archives', from: [12, 1], to: [1, 6], base: 'grand', th: { fog: '#16202e', glow: '#ffcf6a', carpet: '#a01828', books: ['#a01828', '#1f5a34', '#e8e0d0', '#c8a040'], sky: '#e4ecff', sun: '#dfe8ff' }, fx: 'snow', deco: 'fir', tok: 'Étoiles de givre', s: ['Contes de la Veillée|histoire|star|4', 'Rennes et Grelots|creature|paw|5', 'Le Sapin Millénaire|mytho|tree|6'], item: 'hat_noel' },
  { id: 'printemps', n: 'Printemps Magique', from: [3, 15], to: [4, 20], base: 'grand', th: { fog: '#3a4a34', glow: '#ffd0e0', carpet: '#5a8a4a', books: ['#d88aa8', '#7aa860', '#f0e0b0', '#8ab8d0'], sky: '#fff0f4', sun: '#fff4d0' }, fx: 'petal', deco: 'tree', tok: 'Pétales', s: ['Langage des Fleurs|creature|leaf|4', 'Nids et Chansons|creature|feather|5', 'Premier Soleil|mytho|sun|5'], item: 'hat_fleur' },
  { id: 'etoiles', n: 'Festival des Étoiles', from: [7, 1], to: [8, 15], base: 'celestial', th: { glow: '#ffe08a' }, fx: 'spark', deco: 'none', tok: 'Éclats filants', s: ['Vœux Exaucés|astro|star|4', 'La Nuit des Lanternes|mytho|flame|5', 'Pluie de Comètes|astro|gem|6'], item: 'hat_astre' },
  { id: 'dragons', n: 'Semaine des Dragons', from: [9, 10], to: [9, 30], base: 'dragon', th: { glow: '#ffa040' }, fx: 'ember', deco: 'none', tok: 'Écailles', s: ['Dragonneaux|dragon|shell|4', 'Le Grand Rassemblement|dragon|wing|5', 'Cœur de Braise|dragon|flame|6'], item: 'hat_cornes' },
  { id: 'halloween', n: 'Halloween', from: [10, 10], to: [11, 8], base: 'shadow', th: { glow: '#ff8a2a', carpet: '#8a3a10', trim: '#e08a30' }, fx: 'ember', deco: 'pumpkin', tok: 'Friandises', s: ['Citrouilles Bavardes|mystere|flame|4', 'Chats de Minuit|creature|paw|5', 'La Ronde des Squelettes|mystere|skull|6'], item: 'hat_citrouille' }
];
ML.activeEvent = (d = new Date()) => ML.EVENTS.find(e => { const k = (d.getMonth() + 1) * 100 + d.getDate(), a = e.from[0] * 100 + e.from[1], b = e.to[0] * 100 + e.to[1]; return a <= b ? k >= a && k <= b : k >= a || k <= b; });

/* Construction du catalogue */
ML.SERIES = {};
const addSeries = (raw, i, zone, prefix, extra) => {
  const [n, cat, g, v] = raw.split('|'), id = prefix + i, r = ML.rng(ML.hash(id + n)), C = ML.CATS[cat];
  const hue = n === 'Océan' ? 208 : (i * 137.5 + ML.hash(prefix) % 360) % 360, L = 27 + (i % 3) * 7;
  const comp = C.c[Math.floor(r() * C.c.length)], heads = ML.shuffle(C.h, r).slice(0, +v);
  const rar = +v >= 8 ? 4 : +v >= 7 ? 3 : +v >= 6 ? 2 : +v >= 5 ? 1 : 0;
  ML.SERIES[id] = { id, n, cat, g, v: +v, zone, col: `hsl(${hue.toFixed(0)},${50 + (i % 2) * 15}%,${L}%)`, hue, titles: heads.map(h => h + ' ' + comp), rar, ...extra };
};
ML.ZONES.forEach(z => { z.s.forEach((s, i) => addSeries(s, i, z.id, z.id + '-')); addSeries(`${z.sec}|secret|key|5`, 99, z.id, z.id + '-', { secret: 1, rar: 4 }); });
ML.EVENTS.forEach(e => e.s.forEach((s, i) => addSeries(s, i, 'ev-' + e.id, 'ev-' + e.id + '-', { event: e.id, rar: 3 })));
ML.zone = id => { const z = ML.ZONES.find(z => z.id === id); if (z) return z; const e = ML.EVENTS.find(e => 'ev-' + e.id === id); if (e) { const b = ML.zone(e.base); return { ...b, id, n: e.n, en: 'Événement', lvl: 1, d: 'Zone temporaire. Livres et récompenses exclusifs.', th: { ...b.th, ...e.th }, ev: e }; }
  if (id === 'chaos') { const b = ML.ZONES[0]; return { ...b, id, n: 'La Bibliothèque en Chaos', en: '1200 livres, 120 rangées', lvl: 1, d: 'Tous les livres sont par terre. Complétez les rangées pour débloquer vos compétences.', th: { ...b.th, wall: '#66803a', wood: '#a0562c', floorA: '#97633f', floorB: '#7c4b30', trim: '#e0a03c', fog: '#4a2414', fogD: .007, sky: '#ffd49a', sun: '#ffc070' }, lay: { type: 'chaos', hx: 11, hz: 15, cosy: 1 } }; }
  if (id === 'home') { const b = ML.ZONES[0]; return { ...b, id, n: 'Mon Cabinet', en: 'Private Study', lvl: 1, d: 'Vos collections restaurées, exposées chez vous.', lay: { type: 'home' } }; } return ML.ZONES[0]; };
ML.zoneSeries = id => Object.values(ML.SERIES).filter(s => s.zone === id && !s.secret);
ML.RAR = [['Commun', '#c9c2b0'], ['Rare', '#6fb4ff'], ['Épique', '#c78bff'], ['Légendaire', '#ffc24d'], ['Mythique', '#ff7a90']];

/* Difficulté : k séries, longueur max, étiquettes d'étagère, volumes effacés */
ML.TIERS = [
  { n: 'Débutant', k: 2, max: 4, label: 'symbol', erase: 0, high: 0 }, { n: 'Apprenti', k: 3, max: 5, label: 'symbol', erase: 0, high: .3 },
  { n: 'Intermédiaire', k: 4, max: 6, label: 'riddle', erase: 0, high: .4 }, { n: 'Avancé', k: 5, max: 8, label: 'free', erase: 0, high: .5 }, { n: 'Expert', k: 5, max: 9, label: 'free', erase: .35, high: .55 }
];
ML.RIDDLES = { wave: 'Je monte et descends sans jamais marcher.', flame: 'Je danse et je dévore, l’eau me fait mourir.', flask: 'Mon ventre est de verre, mes secrets bouillonnent.', lyre: 'On me pince et les dieux écoutent.', hourglass: 'Retournez-moi, je recommence à mourir.', star: 'Vieille lumière, je guide ceux qui se perdent.', moon: 'Je change de visage sans changer de nom.', paw: 'Je suis ce que la bête laisse à la neige.', eye: 'Fermé, je rêve. Ouvert, je juge.', key: 'Petite, je commande aux grandes portes.', leaf: 'Verte au printemps, je m’envole en automne.', crown: 'Lourde sur la tête, légère pour les fous.', feather: 'J’ai volé, puis j’ai écrit.', snow: 'Six bras, et aucune sœur jumelle.', sun: 'Nul ne me regarde en face.', mountain: 'Je touche le ciel sans quitter la terre.', shell: 'À l’oreille, je répète la mer.', anchor: 'On me jette quand on veut rester.', wing: 'Seule je ne sers à rien, à deux j’efface le sol.', compass: 'Je tremble, mais je dis toujours le Nord.', spiral: 'Je tourne vers mon centre sans l’atteindre.', gem: 'Née sous la terre, je vis de lumière.', skull: 'Je souris encore quand tout est fini.', tree: 'Un pied sous terre, mille bras au vent.' };

/* Objets cosmétiques : id|nom|rareté|monnaie|prix|niveau */
const it = (slot, rows) => rows.map(r => { const [id, n, rar, cur, p, lvl] = r.split('|'); return { id, slot, n, rar: +rar, cur, p: +p, lvl: +lvl || 1 }; });
ML.ITEMS = [
  ...it('hair', ['h_court|Courts|0|c|0', 'h_meche|Mèche rebelle|0|c|0', 'h_long|Longs|0|c|0', 'h_boucle|Bouclés|0|c|120', 'h_couettes|Couettes|0|c|120', 'h_chignon|Chignon|1|c|200', 'h_pics|Pics|1|c|220|3', 'h_flamme|Chevelure de feu|3|g|30|8', 'h_galaxie|Chevelure galaxie|4|g|60|12', 'h_aucun|Crâne lisse|0|c|0']),
  ...it('outfit', ['o_mage|Manteau de sorcier|0|c|0', 'o_robe|Robe de magicien|0|c|0', 'o_acad|Uniforme d’académie|0|c|0', 'o_explo|Tenue d’explorateur|1|c|350|2', 'o_alch|Tablier d’alchimiste|1|c|450|3', 'o_royal|Costume royal|2|c|900|5', 'o_armure|Armure magique|3|g|40|7', 'o_dragon|Écailles de dragon|3|g|45|9', 'o_nuit|Manteau de la nuit|4|g|70|12', 'o_hiver|Tenue de fête|2|t|60']),
  ...it('hat', ['hat_non|Aucun|0|c|0', 'hat_sorcier|Chapeau de sorcier|0|c|0', 'hat_trefle|Chapeau au trèfle|0|c|120', 'hat_etoile|Chapeau étoilé|1|c|300|2', 'hat_lune|Chapeau lunaire|2|c|650|4', 'hat_beret|Béret d’archiviste|0|c|150', 'hat_couronne|Couronne|2|c|1200|6', 'hat_champi|Chapeau champignon|2|c|700|4', 'hat_aureole|Auréole|3|g|35|8', 'hat_noel|Bonnet de Noël|2|t|30', 'hat_fleur|Couronne de fleurs|2|t|30', 'hat_astre|Diadème astral|3|t|40', 'hat_cornes|Cornes de dragon|3|t|40', 'hat_citrouille|Tête de citrouille|3|t|40']),
  ...it('face', ['f_non|Aucun|0|c|0', 'f_lunettes|Lunettes rondes|0|c|100', 'f_monocle|Monocle|1|c|260|2', 'f_etoile|Étoile sur la joue|1|c|180', 'f_masque|Masque de bal|2|c|600|5']),
  ...it('back', ['b_non|Aucun|0|c|0', 'b_cape|Cape|0|c|0', 'b_sac|Sac à dos|0|c|180', 'b_grimoire|Grimoire géant|1|c|420|3', 'b_ailes|Ailes de fée|3|g|40|6', 'b_ailesd|Ailes de dragon|3|g|50|9', 'b_ailesa|Ailes astrales|4|g|80|13']),
  ...it('neck', ['n_non|Aucun|0|c|0', 'n_echarpe|Écharpe|0|c|90', 'n_noeud|Nœud papillon|0|c|90', 'n_amul|Amulette|2|c|500|4']),
  ...it('aura', ['a_non|Aucun|0|c|0', 'a_pages|Pages volantes|2|c|800|5', 'a_etoiles|Poussière d’étoiles|3|g|35|7', 'a_flammes|Braises|3|g|35|9']),
  ...it('pet', ['p_non|Aucun|0|c|0', 'p_hibou|Hibou magique|1|c|400|2', 'p_chat|Chat enchanté|1|c|500|3', 'p_fantome|Fantôme lumineux|2|c|900|5', 'p_papillon|Papillon cristallin|2|g|25|4', 'p_dragon|Petit dragon|3|g|50|6', 'p_golem|Mini-golem|3|c|1800|8', 'p_renard|Renard céleste|4|g|90|10']),
  ...it('emote', ['e_salut|Saluer|0|c|0', 'e_danse|Danser|0|c|0', 'e_rire|Rire|0|c|0', 'e_lire|Lire|0|c|0', 'e_sort|Lancer un sort|0|c|0', 'e_triste|Bouder|0|c|0', 'e_dodo|Dormir|0|c|150', 'e_tour|Tourbillon|1|c|300|3', 'e_medit|Lévitation|3|g|25|6']),
  ...it('decor', ['d_globe|Globe ancien|0|c|200', 'd_plante|Plante chantante|0|c|150', 'd_fauteuil|Fauteuil de velours|1|c|350', 'd_crane|Crâne philosophe|1|c|300', 'd_cristal|Cristal géant|2|g|15', 'd_telescope|Télescope|2|c|800', 'd_dragon|Statue de dragon|3|g|35', 'd_fontaine|Fontaine d’étoiles|4|g|60'])
];
ML.item = id => ML.ITEMS.find(i => i.id === id);
ML.SLOTS = { hair: 'Cheveux', outfit: 'Tenues', hat: 'Chapeaux', face: 'Visage', back: 'Dos', neck: 'Cou', aura: 'Auras', pet: 'Familiers', emote: 'Émotes', decor: 'Décor' };
ML.SKINS = ['#ffe0c8', '#f6c9a4', '#e0a478', '#b87848', '#8a5230', '#5a3420', '#b8e0c8', '#c8b8f0', '#fff6ec'];
ML.HAIRC = ['#2a1c18', '#5a3420', '#a8602a', '#e8c060', '#e8e4dc', '#c03a3a', '#e88ab0', '#6a4ac0', '#3a7ac8', '#3a9a6a'];
ML.EYEC = ['#0c0a10', '#23408a', '#1f6a46', '#6a3a1a', '#6a2a8a', '#8a1a2a'];
ML.CLOTHC = ['#2b3f8a', '#7a1f2e', '#1f6a4a', '#5a2f8a', '#2a2a34', '#c08a2a', '#b8567a', '#e6dcc4'];
ML.FACES = ['Ronde', 'Ovale', 'Joufflue'];

/* Personnages déblocables : un look complet et un effet exclusif, aucun avantage de jeu */
ML.CHARS = [
  ['c_apprenti', 'Milo, l’apprenti', 0, 'c', 0, 1, { cloth: 0 }], ['c_iris', 'Iris, l’archiviste', 0, 'c', 300, 1, { cloth: 6, face: 'f_lunettes', neck: 'n_noeud' }],
  ['c_oskar', 'Oskar, l’explorateur', 1, 'c', 700, 3, { cloth: 2, hat: 'hat_trefle', back: 'b_sac' }], ['c_vera', 'Véra, l’alchimiste', 1, 'c', 900, 4, { cloth: 5, outfit: 'o_alch', face: 'f_monocle' }],
  ['c_basile', 'Basile, prince des pages', 2, 'c', 2000, 6, { cloth: 7, outfit: 'o_royal', hat: 'hat_couronne', back: 'b_cape', aura: 'a_pages' }], ['c_nyx', 'Nyx, veilleuse de nuit', 2, 'g', 50, 8, { cloth: 3, hat: 'hat_lune', back: 'b_ailes' }],
  ['c_ignis', 'Ignis, sang de dragon', 3, 'g', 90, 10, { cloth: 1, back: 'b_ailesd', aura: 'a_flammes' }], ['c_astra', 'Astra, tisseuse d’étoiles', 4, 'g', 150, 14, { cloth: 0, outfit: 'o_nuit', hat: 'hat_etoile', back: 'b_ailesa', aura: 'a_etoiles' }]
].map(([id, n, rar, cur, p, lvl, look]) => ({ id, n, rar, cur, p, lvl, look: { skin: 8, hair: 'h_aucun', hairc: 1, eye: 0, outfit: 'o_mage', hat: 'hat_sorcier', ...look } }));

/* livres perdus par salle : 1200 en tout */
ML.LOOSE = { grand: 480, alchemy: 120, dragon: 120, forgotten: 120, frozen: 120, celestial: 120, shadow: 120 };
ML.DAILY = [['books', 10, 'Trouver 10 livres'], ['series', 1, 'Compléter une collection'], ['zones', 2, 'Visiter 2 salles différentes'], ['perfect', 1, 'Finir une salle sans erreur'], ['combo', 6, 'Ranger 6 livres d’affilée'], ['match', 1, 'Jouer une partie de défi'], ['emote', 3, 'Faire 3 émotes'], ['spell', 8, 'Lancer 8 sorts'], ['loose', 40, 'Ramener 40 livres perdus']];
ML.WEEKLY = [['series', 10, 'Compléter 10 collections'], ['secret', 3, 'Découvrir 3 passages secrets'], ['match', 5, 'Participer à 5 défis'], ['books', 80, 'Trouver 80 livres']];
ML.NPC = ['Un livre rangé est un livre qui respire.', 'Glissez un tome vers son emplacement : la silhouette vous répondra.', 'Les étagères sans symbole acceptent toute série de la bonne longueur.', 'On dit que quatre runes, dans le bon ordre, ouvrent un passage…', 'Votre familier sent les livres. Observez où il regarde.', 'Un tome effacé ? Lisez sa dernière ligne : il cite son voisin.', 'Le parchemin du lutrin parle des runes.', 'Chut. Le lustre écoute.'];
ML.QUICK = ['Bonjour !', 'Par ici !', 'J’ai trouvé un livre', 'On range ensemble ?', 'Bravo !', 'Merci !', 'Encore une partie ?', 'Au revoir'];
ML.THEMES_READY = true;
}
