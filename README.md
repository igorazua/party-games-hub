# Party Games Hub

Juegos de fiesta y viaje (El Espía, Impostor, Wavelength, Time's Up, Just One, ¿Quién es más probable?, Smart 10, Acertijos & TED-Ed, Black Stories) y compartidor de gastos del viaje.

- Web: https://juegos.canteraslife.com
- HTML/CSS/JS estático, sin build. Funciona offline con service worker (`sw.js`).
- **When I Dream** vive aparte en `whenidream/` (app propia, ES/EN). Sus archivos van con `?v=…` en `whenidream/index.html` e `i18n.js`: súbelo junto a `CACHE_NAME` cuando lo cambies.
- Contenido de los juegos: `data.js`. Lógica: `app.js`. Gastos: `gastos.js` + `gastos.css` (datos en Supabase vía RPC).

## Al publicar cambios
Sube `CACHE_NAME` en `sw.js` (p. ej. `v11` → `v12`) para que los móviles descarguen la versión nueva.

Cada push a `main` se publica automáticamente en Vercel.
