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
