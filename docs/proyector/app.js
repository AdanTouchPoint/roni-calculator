(() => {
  const video = document.getElementById('loop');

  // Autoplay silencioso; si el navegador lo frena, reintenta.
  const play = () => video.play().catch(() => setTimeout(play, 1000));
  play();

  // Si el video se atora o falla, lo recarga para que el loop no se quede congelado.
  const reload = () => { video.load(); play(); };
  video.addEventListener('error', () => setTimeout(reload, 2000));
  video.addEventListener('stalled', () => setTimeout(() => video.paused && reload(), 5000));
  document.addEventListener('visibilitychange', () => !document.hidden && play());

  // Evita que la pantalla se apague durante la presentación.
  let lock;
  const keepAwake = async () => {
    try { lock = await navigator.wakeLock?.request('screen'); } catch { /* sin soporte */ }
  };
  keepAwake();
  document.addEventListener('visibilitychange', () => !document.hidden && keepAwake());

  // F o doble clic: pantalla completa.
  const toggleFullscreen = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'f') toggleFullscreen(); });
  addEventListener('dblclick', toggleFullscreen);

  // Oculta el cursor tras 2 s sin moverlo.
  let timer;
  const wake = () => {
    document.body.classList.remove('idle');
    clearTimeout(timer);
    timer = setTimeout(() => document.body.classList.add('idle'), 2000);
  };
  addEventListener('mousemove', wake);
  wake();
})();
