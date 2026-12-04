# Modo Avión (antes Party Games Hub)

Juegos de fiesta y viaje (El Espía, Impostor, Wavelength, Time's Up, Just One, ¿Quién es más probable?, Smart 10, Acertijos & TED-Ed, Black Stories, When I Dream, Lógica y Series, 4 en raya, 3 en raya infinito). La portada filtra por En grupo / Para dos / Solo.

- Web: https://juegos.canteraslife.com
- HTML/CSS/JS estático, sin build. Funciona offline con service worker (`sw.js`).
- **When I Dream** vive aparte en `whenidream/` (app propia, ES/EN). Sus archivos van con `?v=…` en `whenidream/index.html` e `i18n.js`: súbelo junto a `CACHE_NAME` cuando lo cambies.
- **4 en raya** y **3 en raya infinito** están en `tablero.js` (2 jugadores o contra el móvil en Fácil/Normal/Difícil, con deshacer).
- Contenido de los juegos: `data.js`. Lógica: `app.js`. Categorías de cada juego: atributo `data-cats` de su tarjeta en `index.html`.
- **Gastos** está aparte en `/gastos/` (`gastos/index.html` usa `gastos-base.css` (el estilo oscuro anterior, congelado) + `gastos.js` + `gastos.css` de la raíz; datos en Supabase vía RPC). Sigue en el mismo dominio para no perder los grupos guardados en cada móvil; los enlaces antiguos `/#gastos=código` redirigen solos.

## Jugadores, fichas y «¿Quién juega?»
- `App.roster` es el grupo (o «Jugador 1…N»); `App.friends` es lo que leen los juegos: los jugadores de la partida abierta o, fuera de una partida, el grupo entero. `App.enPartida` dice cuál de los dos es.
- `jugadores.js`: perfil `{ color, avatar }` por nombre (localStorage `party_hub_perfiles`), `App.ficha(nombre, { tam: "s|m|l|xl", sinNombre, vertical })`, hoja de avatar y color, y la pantalla «¿Quién juega?» que sale al abrir un juego con nombres (`App.JUEGOS_CON_JUGADORES`). La última selección de cada juego se guarda en `party_hub_sel_<juego>`.
- Avatares en `assets/avatares/` (origen en `assets/ilustraciones/ORIGEN.md`). Pruebas: `node scripts/prueba-jugadores.js` y `node scripts/prueba-justone.js`.
- Al publicar: añadir `jugadores.js` y `assets/avatares/*.webp` a `ASSETS_TO_CACHE` de `sw.js` y subir `CACHE_NAME`.

## Marca
**Modo Avión**: ventanilla de avión con la persiana naranja a medio bajar. Colores de Block Out (azul `#0a84e8`, naranja `#ff8a00`, tinta `#0f172a`; botón principal `#0877d6`; el naranja siempre con texto tinta). Letras Lilita One (títulos) y Nunito (texto y cifras), servidas desde `fonts/` para que funcionen sin internet (licencias en `fonts/LICENCIAS.txt`). Iconos: sprite SVG al principio de `index.html`, nada de emojis en la interfaz.
- Manual, logos y tokens: `marca/modo-avion/kit/A/` (PDF en `modo-avi-n-guidelines.pdf`). Lámina comparativa en `marca/modo-avion/`.
- Iconos de la app y favicon: `assets/brand/`.
- `marca/` y `supabase/` no se publican (`.vercelignore`).

## Supabase
`supabase/gastos_compartidos.sql` es la migración aplicada (con claves y RLS); `schema_gastos.sql` es una referencia sacada de la base de datos.

## Al publicar cambios
Sube `CACHE_NAME` en `sw.js` (p. ej. `v11` → `v12`) para que los móviles descarguen la versión nueva.

Cada push a `main` se publica automáticamente en Vercel; las demás ramas generan una vista previa.

Código en `C:/Users/igora/.gemini/antigravity/scratch/party-games-hub` (único sitio).
