# De dónde salen las ilustraciones

Generadas con Magnific (modelo Nano Banana, referencia de estilo de las portadas de los juegos)
en el plan gratuito. Si hiciera falta licencia comercial, son las que habría que rehacer:

- `ganadores.webp`: amigos con trofeo (pantallas de resultado)
- `portada.webp`: avión con amigos jugando en las ventanillas (cabecera de la portada)
- `podio.webp`: podio en el pasillo del avión (Liga del viaje)
- `elegir.webp`: monstruos eligiendo juego en el tren (¿A qué jugamos?)
- `instalar.webp`: móvil en modo avión junto a la ventanilla (tarjeta de instalar)
- `../juegos/*.webp` e `../juegos/ico/*.webp`: portadas e iconos de cada juego
- `../sonidos/*.mp3`: efectos de sonido

Tratamiento: escala de grises, autocontraste, coloreado entre #1c1917 y #fbf0db, sin el sello
naranja de la esquina, recortado y en WebP.

## Avatares de jugador (`../avatares/*.webp`)

Diez retratos redondos generados con Magnific (modelo automático, plan gratuito; Igor autorizó usarlos sin
frenarse por licencia). Un prompt por personaje, del tipo «Vintage engraved ink illustration, round portrait avatar,
black ink crosshatching on cream paper, humorous and charming…»: princesa, futbolista, señor de mediana edad con
bigote, mago, cactus con gafas, lámpara de pie, pirata, astronauta, abuela rockera y perro salchicha
(`princesa`, `futbolista`, `bigote`, `mago`, `cactus`, `lampara`, `pirata`, `astronauta`, `abuela`, `salchicha`).
Mismo tratamiento que el resto: escala de grises, autocontraste, coloreado entre #1c1917 y #fbf0db, recorte
cuadrado centrado (se quita el 7,5 % del borde con la marca de agua), 256 px, WebP de 8 a 27 KB.

## Dibujos de Patata bomba (`../patata/*.webp`)

Cinco imágenes hechas con ChatGPT desde Codex el 6/12/2026 (encargo en `docs/ENCARGO_CODEX_IMAGENES_PATATA.md`):
cuatro láminas de 3 × 3 dibujos y el estallido aparte. Los originales están en `marca/patata-laminas/` (fuera de git).
`scripts/laminas-patata.py` recorta cada dibujo, quita el fondo blanco y lo pasa a WebP:

- lámina 1 (paraguas, sombrero, globo, flor, pez, casa, taza, estrella, persona): contorno con interior blanco, que
  el script pinta con los seis colores del juego (`nombre-color.webp`) y en papel (`nombre.webp`);
- láminas 2 y 3 (formas, animales, bombas): grabado en negro pasado a los tonos #1c1917 y #fbf0db;
- lámina 4 y estallido (chispa, humo, trozos, llama, mecha, cascotes): con su color, el blanco pasado a papel.

Sin usar todavía: `patata-frita`, `llama`, `mecha` y las versiones en papel de paraguas, sombrero, pez, taza y persona.

## Portada de Prendas (provisional)

`../juegos/prendas.webp` y `../juegos/ico/prendas.webp` son un recorte de `elegir.webp`, puesto el 8/12/2026 porque Magnific no tenía usos libres ese día. Hay que rehacerla con un dibujo propio (el que pierde, muerto de vergüenza, y un sombrero con papeletas).
