/* Le jeu se joue couché : en portrait sur téléphone, on invite à tourner l'appareil.
   Au premier geste, plein écran et verrou paysage là où le navigateur le permet (pas sur iPhone). */
(() => {
  const touch = matchMedia('(pointer: coarse)');
  async function couche() {
    if (!touch.matches || Math.min(screen.width, screen.height) > 600) return;
    try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch {}
  }
  for (const id of ['play', 'multi', 'rooms', 'rot-go']) document.getElementById(id)?.addEventListener('click', couche);
  document.getElementById('rot-no')?.addEventListener('click', () => document.body.classList.add('portrait-ok'));
})();
/* si le jeu ne démarre pas, le dire au lieu de rester sur un bouton grisé */
(() => {
  const play = document.getElementById('play'); if (!play) return;
  const dire = t => { if (document.getElementById('panne')) return; const p = document.createElement('p'); p.id = 'panne'; p.setAttribute('role', 'alert'); p.textContent = t; document.getElementById('start').before(p); };
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) dire('Ce navigateur ne peut pas afficher le jeu en 3D. Mettez-le à jour, ou essayez Chrome ou Safari récent.');
  else gl.getExtension('WEBGL_lose_context')?.loseContext();
  setTimeout(() => { if (play.disabled) dire('Le chargement est anormalement long. Vérifiez la connexion, puis rechargez la page.'); else document.getElementById('panne')?.remove(); }, 25000);
})();
