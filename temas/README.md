# Temas de prueba

Cuatro propuestas para que Modo Avión se vea más amable sin perder las ilustraciones en grabado ni el aire de imprenta. No cambian nada de la lógica.

## Cómo verlos

- `?tema=1` … `?tema=4` en la dirección (p. ej. `https://…/?tema=2`). Se queda guardado en ese móvil.
- `?tema=0` lo quita y vuelve el estilo actual.
- Con un tema activo sale un selector pequeño abajo a la izquierda: toca el nombre y salen los botones 0 1 2 3 4 para cambiar al vuelo.

## Cómo están hechos

- `comun.css` es la capa común: quita las sombras duras desplazadas, los bordes de 2 px en negro y los bloques negros, y lo deja todo leyendo fichas `--t-*` (colores, grosor de borde, radios, sombras).
- Cada `tema-N.css` importa `comun.css`, da valor a las fichas y añade su personalidad. Se carga después de `style.css`.
- En los cuatro: la franja de Smart 10 (`.s10-shade`) deja de ser naranja a todo el ancho y pierde la barrita blanca; la barra «Le toca a» deja de ser un bloque negro; las tapas cerradas ya no llevan número en negro ni píldora naranja; el tablero de 4 en raya y la cortinilla de Wavelength dejan el negro y el degradado.
- Para quedarse con uno: copiar `comun.css` y el tema elegido al final de `style.css` (o fundirlos) y quitar el cargador de `index.html`.

---

## Tema 1 · Papel suave

**Idea.** El mismo papel, con tinta marrón en vez de negra. Sombras difusas, bordes de 1 px en beige, bermellón solo en detalles pequeños: filetes cortos, etiquetas y foco.

**Paleta.**

| Papel | Tarjeta | Hueco | Tinta | Tinta suave | Filete | Botón principal | Bermellón | Añil | Verde |
|---|---|---|---|---|---|---|---|---|---|
| `#f6efe3` | `#fffaf2` | `#f5ecdd` | `#3b2f25` | `#6f6052` | `#e8dcc8` | `#4a3a2c` | `#c8532a` | `#3d5a80` | `#3f7a5a` |

**Qué cambia respecto al actual.**
- Fuera el negro y las sombras duras: tarjetas y botones flotan con una sombra difusa marrón.
- El botón de acento pasa a ser melocotón claro con texto bermellón oscuro.
- Smart 10: cabecera de papel con un filete bermellón de 34 px arriba. La barra de turno es una tira de papel con filete a la izquierda.
- 4 en raya en madera clara (`#6b5544`). La cortinilla es añil plano con un rayado casi invisible.

**Para quién.** Es el paso más corto desde lo que hay: mantiene la marca y solo baja el volumen. Encaja si queréis el mismo carácter, pero más tranquilo.

## Tema 2 · Cuaderno de viaje

**Idea.** Un cuaderno de viaje con la página punteada. Las ilustraciones van pegadas como fotos y se inclinan medio grado. Etiquetas de equipaje con borde discontinuo, cinta adhesiva arriba de las tarjetas de juego, botones redondos y pasteles de cielo, melocotón, menta y mantequilla.

**Paleta.**

| Página | Tarjeta | Tinta pizarra | Tinta suave | Botón principal | Cielo | Melocotón | Menta | Mantequilla | Terracota | Cartulina |
|---|---|---|---|---|---|---|---|---|---|---|
| `#f2efe8` | `#fffdf8` | `#2f3a45` | `#5b6571` | `#34506e` | `#dceaf5` | `#fbe1d3` | `#e1f1e7` | `#f8e7a8` | `#9a4024` | `#efe2c8` |

**Qué cambia respecto al actual.**
- Fondo con rejilla de puntos en lugar del grano. Bordes de 1,5 px en lápiz y sombras de «papel levantado».
- Botones en forma de píldora. Los secundarios y las fichas de filtro llevan trazo discontinuo.
- Smart 10: la franja se convierte en una etiqueta de mantequilla pegada arriba, algo torcida. La barra de turno es un billete de menta con borde troquelado. Los números de las tapas van en círculos azul cielo.
- El expediente de El Espía parece una carpeta de cartulina. Las pistas de los mazos van sobre papel rayado.
- 4 en raya en azul cielo; 3 en raya con casillas de trazo discontinuo.

**Para quién.** Es el más cálido y el más «de viaje». Funciona bien con familias y grupos que juegan sin prisa. Tiene más decoración que los demás.

## Tema 3 · Noche cálida

**Idea.** Modo oscuro de cabina, con la luz de lectura encendida. El fondo es marrón muy oscuro, nunca negro puro. El texto va en crema, el ámbar marca lo que se toca y el coral los avisos. Las ilustraciones se montan como láminas sobre un paspartú crema y un poco atenuadas, para que no deslumbren.

**Paleta.**

| Fondo | Tarjeta | Hueco | Texto | Texto suave | Filete | Ámbar (principal) | Coral (acento) | Azul noche | Verde | Paspartú |
|---|---|---|---|---|---|---|---|---|---|---|
| `#1d1814` | `#28211b` | `#312820` | `#f2e7d5` | `#bcab94` | `#3e3329` | `#e8c27e` | `#e07a52` | `#8fb0d9` | `#7cc49b` | `#fbf0db` |

**Qué cambia respecto al actual.**
- Todo pasa a oscuro. Los colores de las barras del móvil también se oscurecen (`theme-color`).
- Las portadas de los juegos van con un margen de 8 px y esquinas redondas. Las ilustraciones de ganadores, sobre una lámina crema, sin la mezcla «multiplicar», que en oscuro las ennegrecía.
- Smart 10: la categoría sale en ámbar y no hay franja. El turno lleva un filete ámbar y el nombre en ámbar.
- 4 en raya en madera oscura con huecos casi negros. La cortinilla es azul noche.

**Para quién.** Para jugar de noche, en el avión con la luz apagada o en el coche. Cansa menos la vista con poca luz. Es el cambio más grande respecto a lo que hay.

## Tema 4 · Imprenta limpia

**Idea.** La página blanca de un libro bien compuesto: filetes de 1 px, casi sin sombras, titulares finos y etiquetas en versalitas espaciadas. El color va solo en lo que se toca (botones, ficha elegida, foco, cortinilla) y lo demás en tinta y grises. Las ilustraciones quedan como las únicas manchas de color, como láminas en un libro.

**Paleta.**

| Fondo | Tarjeta | Hueco | Tinta | Gris texto | Filete | Filete fuerte | Añil (interactivo) | Bermellón (acento) | Verde | Rojo |
|---|---|---|---|---|---|---|---|---|---|---|
| `#f7f6f3` | `#ffffff` | `#f6f4f0` | `#1c1a18` | `#615a53` | `#e7e3dc` | `#cdc6bb` | `#2b4c7e` | `#c4471b` | `#2f6b4f` | `#b23c17` |

**Qué cambia respecto al actual.**
- Sin papel crema ni grano: fondo casi blanco y tarjetas blancas con filete gris. Los botones no se mueven al pulsar, solo se oscurecen.
- Las etiquetas «Nuevo», los turnos y los resaltes informativos van en tinta y filete, sin relleno de color.
- Smart 10: cabecera como la de una página de libro. Los números de las tapas van en hueco y la píldora «Tapa» en añil, porque es lo que se toca.
- Sellos de trazo fino, sin mancha de tinta. 4 en raya en gris claro. La cortinilla es añil plano.

**Para quién.** Para quien quiera la app más sobria y moderna, con más aire. Es el que mejor aguanta pantallas grandes y el que más resalta las ilustraciones. Pierde algo del encanto de imprenta antigua.

---

## Comprobado y pendiente

- Contraste AA (4,5:1) calculado para 61 parejas de texto y fondo en cada tema: todas pasan.
- Los selectores de `style.css` con bordes negros, sombras duras, fondos negros o naranjas y degradados están cubiertos con el mismo selector o uno más fuerte (también los de `@media` de 720 y 1000 px y los de `body[data-en]`).
- Llaves de los CSS cuadradas.
- **No se ha revisado a ojo** en el navegador: falta mirarlos en el móvil.
- Just One no tiene clases `jo-*` en el código: usa `.score-strip`, `.clue-*`, `.dossier` y el reloj, que sí están cubiertos.
- When I Dream (`whenidream/`) y Gastos (`gastos/`) tienen sus propios estilos y no cargan estos temas.
