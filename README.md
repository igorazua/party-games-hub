# Party Games Hub

Juegos de fiesta y viaje (El Espía, Impostor, Wavelength, Time's Up, Just One, ¿Quién es más probable?, Smart 10, Acertijos & TED-Ed, Black Stories, When I Dream, Lógica y Series, 4 en raya, 3 en raya infinito). La portada filtra por En grupo / Para dos / Solo.

- Web: https://juegos.canteraslife.com
- HTML/CSS/JS estático, sin build. Funciona offline con service worker (`sw.js`).
- **When I Dream** vive aparte en `whenidream/` (app propia, ES/EN). Sus archivos van con `?v=…` en `whenidream/index.html` e `i18n.js`: súbelo junto a `CACHE_NAME` cuando lo cambies.
- **4 en raya** y **3 en raya infinito** están en `tablero.js` (2 jugadores o contra el móvil en Fácil/Normal/Difícil, con deshacer).
- Contenido de los juegos: `data.js`. Lógica: `app.js`. Categorías de cada juego: atributo `data-cats` de su tarjeta en `index.html`.
- **Gastos** está aparte en `/gastos/` (`gastos/index.html` usa `gastos.js` + `gastos.css` de la raíz; datos en Supabase vía RPC). Sigue en el mismo dominio para no perder los grupos guardados en cada móvil; los enlaces antiguos `/#gastos=código` redirigen solos.

## Al publicar cambios
Sube `CACHE_NAME` en `sw.js` (p. ej. `v11` → `v12`) para que los móviles descarguen la versión nueva.

Cada push a `main` se publica automáticamente en Vercel.
