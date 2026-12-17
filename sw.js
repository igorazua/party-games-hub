const CACHE_NAME = 'party-games-hub-v91';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './sound.js',
  './dialogo.js',
  './ajustes.js',
  './jugadores.js',
  './og-juegos.js',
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
  './timesup-cartas.js',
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
  './assets/juegos/prendas.webp',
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
  './assets/juegos/ico/prendas.webp',
  './assets/juegos/ico/undercover.webp',
  './assets/juegos/ico/wavelength.webp',
  './assets/juegos/ico/whenidream.webp',
  './assets/patata/ancla.webp',
  './assets/patata/bomba-susto.webp',
  './assets/patata/bomba.webp',
  './assets/patata/casa-amarillo.webp',
  './assets/patata/casa-azul.webp',
  './assets/patata/casa-morado.webp',
  './assets/patata/casa-naranja.webp',
  './assets/patata/casa-rojo.webp',
  './assets/patata/casa-verde.webp',
  './assets/patata/casa.webp',
  './assets/patata/cascotes.webp',
  './assets/patata/chispa.webp',
  './assets/patata/corazon.webp',
  './assets/patata/estallido.webp',
  './assets/patata/estrella-amarillo.webp',
  './assets/patata/estrella-azul.webp',
  './assets/patata/estrella-morado.webp',
  './assets/patata/estrella-naranja.webp',
  './assets/patata/estrella-rojo.webp',
  './assets/patata/estrella-verde.webp',
  './assets/patata/estrella.webp',
  './assets/patata/flor-amarillo.webp',
  './assets/patata/flor-azul.webp',
  './assets/patata/flor-morado.webp',
  './assets/patata/flor-naranja.webp',
  './assets/patata/flor-rojo.webp',
  './assets/patata/flor-verde.webp',
  './assets/patata/flor.webp',
  './assets/patata/gato-acecho.webp',
  './assets/patata/gato.webp',
  './assets/patata/globo-amarillo.webp',
  './assets/patata/globo-azul.webp',
  './assets/patata/globo-mecha.webp',
  './assets/patata/globo-morado.webp',
  './assets/patata/globo-naranja.webp',
  './assets/patata/globo-rojo.webp',
  './assets/patata/globo-verde.webp',
  './assets/patata/globo.webp',
  './assets/patata/gota.webp',
  './assets/patata/hoja.webp',
  './assets/patata/humo-1.webp',
  './assets/patata/humo-2.webp',
  './assets/patata/llama.webp',
  './assets/patata/llave.webp',
  './assets/patata/luna.webp',
  './assets/patata/mecha.webp',
  './assets/patata/mosca.webp',
  './assets/patata/nube.webp',
  './assets/patata/paraguas-amarillo.webp',
  './assets/patata/paraguas-azul.webp',
  './assets/patata/paraguas-morado.webp',
  './assets/patata/paraguas-naranja.webp',
  './assets/patata/paraguas-rojo.webp',
  './assets/patata/paraguas-verde.webp',
  './assets/patata/paraguas.webp',
  './assets/patata/patata-frita.webp',
  './assets/patata/patata.webp',
  './assets/patata/persona-amarillo.webp',
  './assets/patata/persona-azul.webp',
  './assets/patata/persona-morado.webp',
  './assets/patata/persona-naranja.webp',
  './assets/patata/persona-rojo.webp',
  './assets/patata/persona-verde.webp',
  './assets/patata/persona.webp',
  './assets/patata/pez-amarillo.webp',
  './assets/patata/pez-azul.webp',
  './assets/patata/pez-morado.webp',
  './assets/patata/pez-naranja.webp',
  './assets/patata/pez-rojo.webp',
  './assets/patata/pez-verde.webp',
  './assets/patata/pez.webp',
  './assets/patata/queso.webp',
  './assets/patata/raton.webp',
  './assets/patata/rayo.webp',
  './assets/patata/sombrero-amarillo.webp',
  './assets/patata/sombrero-azul.webp',
  './assets/patata/sombrero-morado.webp',
  './assets/patata/sombrero-naranja.webp',
  './assets/patata/sombrero-rojo.webp',
  './assets/patata/sombrero-verde.webp',
  './assets/patata/sombrero.webp',
  './assets/patata/tapa.webp',
  './assets/patata/taza-amarillo.webp',
  './assets/patata/taza-azul.webp',
  './assets/patata/taza-morado.webp',
  './assets/patata/taza-naranja.webp',
  './assets/patata/taza-rojo.webp',
  './assets/patata/taza-verde.webp',
  './assets/patata/taza.webp',
  './assets/patata/trozo-1.webp',
  './assets/patata/trozo-2.webp',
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
  './prendas.js',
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
