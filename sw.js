const CACHE_NAME = 'party-games-hub-v74';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './sound.js',
  './dialogo.js',
  './ajustes.js',
  './jugadores.js',
  './temas/comun.css',
  './temas/tema-1.css',
  './temas/tema-2.css',
  './temas/tema-3.css',
  './temas/tema-4.css',
  './assets/avatares/abuela.webp',
  './assets/avatares/astronauta.webp',
  './assets/avatares/bigote.webp',
  './assets/avatares/cactus.webp',
  './assets/avatares/futbolista.webp',
  './assets/avatares/lampara.webp',
  './assets/avatares/mago.webp',
  './assets/avatares/pirata.webp',
  './assets/avatares/princesa.webp',
  './assets/avatares/salchicha.webp',
  './assets/avatares/cocinera.webp',
  './assets/avatares/vaquera.webp',
  './assets/avatares/robot.webp',
  './assets/avatares/gato.webp',
  './assets/avatares/dinosaurio.webp',
  './assets/avatares/heroina.webp',
  './assets/ilustraciones/ganadores.webp',
  './assets/ilustraciones/portada.webp',
  './assets/ilustraciones/podio.webp',
  './assets/ilustraciones/elegir.webp',
  './assets/ilustraciones/instalar.webp',
  './liga.js',
  './data.js',
  './logic.js',
  './gastos.js',
  './gastos.css',
  './gastos-base.css',
  './fonts/fraunces.woff2',
  './fonts/work-sans.woff2',
  './assets/brand/symbol.svg',
  './assets/brand/icon.svg',
  './assets/brand/icon-192.png',
  './assets/brand/icon-512.png',
  './assets/brand/apple-touch-icon.png',
  // Ilustraciones de las fichas de la portada
  './assets/juegos/spyfall.webp',
  './assets/juegos/undercover.webp',
  './assets/juegos/wavelength.webp',
  './assets/juegos/timesup.webp',
  './assets/juegos/justone.webp',
  './assets/juegos/mostlikely.webp',
  './assets/juegos/smart10.webp',
  './assets/juegos/riddles.webp',
  './assets/juegos/blackstories.webp',
  './assets/juegos/cuatro.webp',
  './assets/juegos/tres.webp',
  './assets/juegos/equipos.webp',
  './assets/juegos/adivinalo.webp',
  './assets/juegos/patata.webp',
  './assets/juegos/whenidream.webp',
  './assets/juegos/ico/blackstories.webp',
  './assets/juegos/ico/cuatro.webp',
  './assets/juegos/ico/justone.webp',
  './assets/juegos/ico/logic.webp',
  './assets/juegos/ico/mostlikely.webp',
  './assets/juegos/ico/riddles.webp',
  './assets/juegos/ico/smart10.webp',
  './assets/juegos/ico/spyfall.webp',
  './assets/juegos/ico/timesup.webp',
  './assets/juegos/ico/tres.webp',
  './assets/juegos/ico/equipos.webp',
  './assets/juegos/ico/adivinalo.webp',
  './assets/juegos/ico/patata.webp',
  './assets/juegos/ico/undercover.webp',
  './assets/juegos/ico/wavelength.webp',
  './assets/juegos/ico/whenidream.webp',
  './assets/sonidos/click1.mp3',
  './assets/sonidos/click2.mp3',
  './assets/sonidos/tick.mp3',
  './assets/sonidos/secret.mp3',
  './assets/sonidos/correct.mp3',
  './assets/sonidos/buzzer.mp3',
  './assets/sonidos/fanfare.mp3',
  './assets/sonidos/stamp.mp3',
  './assets/sonidos/timeup.mp3',
  './assets/juegos/logic.webp',
  './tablero.js',
  './equipos.js',
  './adivinalo-palabras.js',
  './adivinalo.js',
  './patata-contenido.js',
  './patata.js',
  './app.js',
  './manifest.json',
  './gastos/',
  './gastos/index.html',
  // When I Dream (también sin internet)
  './assets/roles/sonador.webp',
  './assets/roles/hada.webp',
  './assets/roles/duende.webp',
  './assets/roles/embaucador.webp',
  './whenidream/',
  './whenidream/index.html',
  './whenidream/favicon.svg',
  './whenidream/css/styles.css',
  './whenidream/js/i18n.js',
  './whenidream/js/words.js',
  './whenidream/js/tips.js',
  './whenidream/js/gameState.js',
  './whenidream/js/timer.js',
  './whenidream/js/scoring.js',
  './whenidream/js/sounds.js',
  './whenidream/js/screens.js',
  './whenidream/js/app.js',
  './whenidream/locales/es.json',
  './whenidream/locales/en.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Solo se cachean los archivos de la propia web; las llamadas a la API de gastos van siempre a la red
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  // Primero la red (así cada versión nueva se ve a la primera) y se guarda una copia;
  // sin conexión, o si la red tarda más de 3 s, la copia guardada.
  const copia = () => caches.match(event.request, { ignoreSearch: true });
  event.respondWith(
    new Promise((resolve) => {
      let hecho = false;
      const usarCopia = () => copia().then((c) => { if (c && !hecho) { hecho = true; resolve(c); } });
      const t = setTimeout(usarCopia, 3000);
      fetch(event.request).then((networkResponse) => {
        clearTimeout(t);
        if (networkResponse && networkResponse.ok) {
          const clon = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clon)).catch(() => {});
        }
        if (!hecho) { hecho = true; resolve(networkResponse); }
      }).catch(() => {
        clearTimeout(t);
        copia().then((c) => { if (!hecho) { hecho = true; resolve(c || offline()); } });
      });
    })
  );
  function offline() {
    const path = new URL(event.request.url).pathname;
    if (path.includes('/gastos/')) return caches.match('./gastos/index.html');
    return path.includes('/whenidream/')
      ? caches.match('./whenidream/index.html')
      : caches.match('./index.html');
  }
});
