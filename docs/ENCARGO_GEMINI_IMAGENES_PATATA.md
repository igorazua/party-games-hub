# Encargo para Gemini: dibujos de «Patata bomba»

Fecha: 6/12/2026. Lo pide Igor. Claude se encarga después de recortar, colorear, convertir y meter las imágenes en el juego.

## Qué tienes que hacer

Generar los dibujos de la lista de abajo y **guardarlos como archivos PNG** en esta carpeta del proyecto:

```
marca/patata-gemini/
```

Nada más. **No toques el código, no conviertas las imágenes y no hagas commit.** La carpeta no se sube a git.

## Versión rápida: 5 imágenes en vez de 96 (la buena)

Sirve para ChatGPT, Gemini o cualquier generador gratuito. En vez de un archivo por dibujo, se piden **láminas de 3 × 3**: nueve dibujos en una sola imagen, y Claude los recorta después. Son cuatro láminas y el estallido aparte, que va grande.

Guárdalas en `marca/patata-gemini/` como `lamina-1.png` … `lamina-4.png` y `estallido.png`. Si una lámina sale mal, se repite solo esa.

Empieza cada petición con este párrafo de estilo y añade debajo el de la lámina:

> Imagen cuadrada. Lámina de ilustraciones al estilo de un grabado antiguo a tinta negra: contorno grueso y seguro, algo de rayado cruzado, con humor y encanto. Fondo blanco puro y liso, sin textura de papel, sin sombras en el suelo, sin marcos ni líneas de separación. Nueve dibujos sueltos colocados en una cuadrícula de 3 × 3, cada uno centrado en su casilla, del mismo tamaño, con mucho aire alrededor y sin tocarse entre sí. Siluetas rotundas y poco detalle interior, porque se verán muy pequeños. Sin ningún texto, letra, número ni firma.

**Lámina 1** (los que el juego colorea):

> Los dibujos van SIN color: interior blanco liso sin rayado, contorno negro cerrado, y en gris claro liso las partes que indico. Fila 1: un paraguas abierto (mango gris), un sombrero de ala ancha (cinta gris), un globo de fiesta con cordel. Fila 2: una flor de cinco pétalos vista de frente (centro gris), un pez de perfil mirando a la izquierda, una casita con tejado a dos aguas (tejado y puerta grises). Fila 3: una taza con asa y vapor, una estrella de cinco puntas, un personaje de cuerpo entero con una camiseta lisa blanca muy grande (cara, manos, pelo y pantalones grises).

**Lámina 2** (tinta):

> Solo tinta negra. Fila 1: una patata con hoyuelos y sin cara, una luna en cuarto creciente con las puntas hacia la derecha, una hoja de árbol inclinada en diagonal con la punta arriba a la derecha. Fila 2: un corazón, una gota de agua, un rayo en zigzag que baja de arriba a la derecha hacia abajo a la izquierda. Fila 3: un ancla de barco, una llave antigua en diagonal con la cabeza arriba a la izquierda, una nube redondeada.

**Lámina 3** (tinta):

> Solo tinta negra. Fila 1: una cabeza de gato de frente con bigotes, una mosca vista desde arriba con las alas abiertas, un ratón de cuerpo entero de perfil mirando a la derecha. Fila 2: una cuña de queso con agujeros, un globo redondo y negro con una mecha arriba, un gato agazapado con cara de malo, de perfil. Fila 3: una patata convertida en bomba, con tapa metálica y una mecha hacia arriba a la derecha, sin fuego; la misma patata-bomba con cara de pánico y gotas de sudor; la misma patata-bomba ya explotada, chamuscada, con ojos en espiral y humo.

**Lámina 4** (piezas de la explosión, con color):

> Tinta negra con fuego naranja y amarillo. Fila 1: una chispa de mecha con rayos, una bocanada de humo negro y gris, otra bocanada de humo distinta. Fila 2: un trozo de patata chamuscada con bordes rotos, otro trozo de patata más alargado, una tapa metálica de bomba abollada. Fila 3: una llamarada pequeña, un tramo corto de mecha trenzada, un puñado de cascotes y astillas.

**Estallido** (imagen aparte, un solo dibujo que ocupe casi todo):

> Imagen cuadrada, grabado antiguo a tinta. Una nube de explosión de cómic antiguo vista de frente: estrella irregular con muchos picos, fuego naranja y amarillo dentro y contorno negro grueso. El centro vacío, sin letras. Fondo blanco puro y liso, sin texto ni firma.

Lo que sigue en este documento es la versión larga (un archivo por dibujo), por si algún día se quieren a más calidad.

## Para qué son

«Patata bomba» es un juego de la app Modo Avión: el móvil es una bomba que pasa de mano en mano y, para soltarla, hay que superar mini pruebas de pocos segundos. Hoy los dibujos de esas pruebas están hechos en código y quedan pobres. Hay que sustituirlos por dibujos con el estilo del resto de la app.

Las pruebas eligen objetos, colores y posiciones al azar en cada ronda. Por eso **cada imagen lleva un solo objeto suelto**, no una escena: el juego coloca los objetos donde hagan falta.

## Estilo

- Referencia de estilo y de personaje: `assets/juegos/patata.webp` (la portada del juego) y los retratos de `assets/avatares/`.
- **Grabado antiguo a tinta negra**: línea de contorno gruesa y segura, algo de rayado cruzado para dar volumen, con humor y encanto. Como una ilustración de libro viejo.
- Los objetos se ven **muy pequeños** en el móvil (del tamaño de una uña). Por eso: silueta rotunda que se reconozca al instante, poco detalle interior y nada de líneas finísimas.
- Dibujos originales. Nada copiado de libros, juegos o personajes conocidos.

## Formato de cada archivo

| Dato | Valor |
|---|---|
| Tipo | PNG |
| Tamaño | 1024 × 1024 px (cuadrado) |
| Contenido | **Un solo objeto**, centrado, entero (sin cortar) |
| Margen | Alrededor de un 12 % libre por cada lado; **nada en las esquinas** (ahí cae la marca de agua y se recorta) |
| Fondo | **Blanco puro y liso** (`#FFFFFF`): sin textura de papel, sin sombra en el suelo, sin viñeta, sin marco |
| Texto | Ninguno: ni letras, ni números, ni firma |
| Variantes | **3 por dibujo**, para que Igor elija |

### Nombres de archivo

`<nombre>_v1.png`, `<nombre>_v2.png`, `<nombre>_v3.png`, con el nombre exacto de las tablas, en minúsculas y sin tildes. Ejemplo: `paraguas_v1.png`, `paraguas_v2.png`, `paraguas_v3.png`.

## Lista de dibujos

### A. Objetos que el juego colorea (9)

El juego pregunta «¿de qué color es el paraguas?» y pinta cada objeto de rojo, azul, verde, amarillo, naranja o morado. Para que eso funcione, estos van **sin color y con el interior en blanco liso**:

- contorno negro grueso y cerrado (sin huecos por los que «se escape» el relleno);
- **interior blanco liso, sin rayado ni sombreado** encima de la zona que se colorea;
- solo unas pocas líneas negras de detalle (las varillas del paraguas, la cinta del sombrero…);
- las partes que **no** se colorean van en **gris claro liso** (`#CCCCCC`), nunca en blanco: así se distinguen de la zona que sí se pinta. Están indicadas en la tabla.

| Archivo | Dibujo |
|---|---|
| `paraguas` | Paraguas abierto con mango curvo. La tela en blanco; el mango, en gris |
| `sombrero` | Sombrero de ala ancha con cinta. Todo en blanco; la cinta, en gris |
| `globo` | Globo de fiesta con su cordel |
| `flor` | Flor de cinco pétalos, vista de frente, sin tallo. Los pétalos en blanco; el centro, en gris |
| `pez` | Pez de perfil mirando a la izquierda. Todo en blanco, con el ojo negro |
| `casa` | Casita con tejado a dos aguas y puerta. Las paredes en blanco; el tejado y la puerta, en gris |
| `taza` | Taza con asa y dos hilos de vapor |
| `estrella` | Estrella de cinco puntas |
| `persona` | Personaje de cuerpo entero y de frente, simpático, con una camiseta lisa bien grande. La camiseta en blanco; la cara, las manos, el pelo y los pantalones, en gris |

### B. Objetos de tinta (15)

Estos sí llevan el grabado completo, con su rayado y su volumen, en negro sobre el fondo blanco.

Ojo con `luna`, `hoja`, `rayo` y `llave`: una prueba del juego los compara con su reflejo en un espejo, así que tienen que ser **claramente asimétricos de izquierda a derecha** (si se voltean, se tiene que notar).

| Archivo | Dibujo |
|---|---|
| `patata` | Una patata con un par de ojos de patata (los hoyuelos), sin cara |
| `luna` | Luna en cuarto creciente, con las puntas hacia la derecha |
| `hoja` | Hoja de árbol con su nervio central, inclinada en diagonal: el rabito abajo a la izquierda y la punta arriba a la derecha |
| `corazon` | Corazón |
| `gota` | Gota de agua |
| `rayo` | Rayo en zigzag, que baja de arriba a la derecha hacia abajo a la izquierda |
| `ancla` | Ancla de barco |
| `llave` | Llave antigua en diagonal: la cabeza arriba a la izquierda y los dientes abajo a la derecha |
| `nube` | Nube redondeada |
| `gato` | Cabeza de gato de frente, con bigotes |
| `mosca` | Mosca vista desde arriba, con las alas abiertas |
| `raton` | Ratón de cuerpo entero, de perfil, mirando a la derecha |
| `queso` | Cuña de queso con agujeros |
| `globo-mecha` | Globo redondo y negro con una mecha encendida arriba (un globo-bomba) |
| `gato-acecho` | Gato de cuerpo entero, agazapado y con cara de malo, de perfil |

### C. La bomba y la explosión (8)

Son las piezas de la animación de cuando explota. **Aquí sí hay color**: negro de tinta más naranja `#E0592A` y amarillo `#F2C94C` en el fuego. Fondo blanco puro igual que el resto.

| Archivo | Dibujo |
|---|---|
| `bomba` | La patata-bomba de la portada: una patata con una tapa metálica de bomba y una mecha que sale hacia arriba a la derecha. **Sin chispa ni fuego** en la punta (la chispa la anima el juego). Solo tinta negra |
| `bomba-susto` | La misma patata-bomba con cara de pánico, ojos como platos y gotas de sudor. Solo tinta negra |
| `estallido` | Nube de explosión de cómic antiguo, vista de frente: estrella irregular con picos, fuego naranja y amarillo dentro y contorno negro grueso. **El centro, vacío**: sin letras, ahí va el «¡BUM!» |
| `humo` | Una bocanada de humo redondeada, en tinta negra y gris, de las que deja una explosión |
| `chispa` | Chispa de mecha: destello pequeño con rayos, naranja y amarillo con contorno negro |
| `trozo-1` | Un trozo de patata chamuscada, roto, con bordes irregulares y algo de humo |
| `trozo-2` | Otro trozo distinto, más alargado |
| `trozo-3` | La tapa metálica de la bomba, abollada y volando |

### D. Si te sobran ganas (2, opcionales)

| Archivo | Dibujo |
|---|---|
| `patata-frita` | La patata-bomba ya explotada: chamuscada, con los ojos en espiral y humo saliendo. Para el jugador que se queda sin vidas |
| `mecha` | Un tramo de mecha trenzada, horizontal, que cruza la imagen de lado a lado |

## Resumen

- 32 dibujos obligatorios × 3 variantes = **96 archivos** (más 6 si haces los opcionales).
- Todos en `marca/patata-gemini/`, PNG de 1024 × 1024, un objeto por imagen, fondo blanco puro, sin texto.
- Si algún dibujo no te sale bien a la tercera, déjalo como esté y apúntalo en un archivo `marca/patata-gemini/NOTAS.md` con lo que ha fallado.

## Qué pasa después (lo hace Claude)

1. Igor elige una variante de cada dibujo en su móvil.
2. Claude quita el fondo y la marca de agua, pinta los objetos del grupo A con los seis colores exactos del juego, pasa todo a WebP pequeño en `assets/patata/` y lo conecta en `patata.js`.
3. Se anota el origen en `assets/ilustraciones/ORIGEN.md`.
