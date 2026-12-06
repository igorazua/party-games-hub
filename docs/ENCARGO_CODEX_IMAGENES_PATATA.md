# Encargo para Codex: láminas de dibujos de «Patata bomba»

Fecha: 6/12/2026. Lo pide Igor. Claude recorta, colorea y mete las imágenes en el juego después.

## Qué tienes que hacer

Generar **5 imágenes** con tu herramienta de generación de imágenes (la de ChatGPT) y guardarlas como PNG en:

```
C:\Users\igora\.gemini\antigravity\scratch\party-games-hub\marca\patata-laminas\
```

| Archivo | Qué es |
|---|---|
| `lamina-1.png` | 9 objetos sin color (el juego los colorea) |
| `lamina-2.png` | 9 objetos de tinta |
| `lamina-3.png` | 9 objetos de tinta |
| `lamina-4.png` | 9 piezas de la explosión, con color |
| `estallido.png` | La nube de la explosión, un solo dibujo grande |

Formato: cuadradas, de 1024 × 1024 px o más, PNG.

**No toques nada más del proyecto:** ni código, ni otras carpetas, ni commits. La carpeta `marca/patata-laminas/` no se sube a git.

## Para qué son

«Patata bomba» es un juego de la app Modo Avión: el móvil es una bomba que pasa de mano en mano y hay que superar mini pruebas para soltarla. Las pruebas colocan objetos sueltos al azar, así que hacen falta dibujos de objetos individuales. Para no generar decenas de imágenes, se piden **láminas de 3 × 3** (nueve dibujos en una imagen) y luego se recortan.

Referencia de estilo: `assets/juegos/patata.webp` (la portada del juego) y los retratos de `assets/avatares/`. Si tu herramienta admite imagen de referencia, usa la portada. Dibujos originales, nada copiado de personajes o libros conocidos.

## Las peticiones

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

## Comprueba cada imagen antes de darla por buena

Mírala y repítela (hasta 3 intentos) si falla algo de esto:

- En las láminas hay **exactamente 9 dibujos**, en 3 filas de 3, en el orden pedido, sin tocarse y sin cortarse por los bordes.
- El fondo es blanco liso, sin papel, sombras, marcos ni líneas entre casillas.
- No hay ningún texto, letra, número ni firma.
- Lámina 1: los objetos tienen el interior blanco y sin rayado, con las partes indicadas en gris.
- Láminas 2 y 3: solo tinta negra. La luna, la hoja, el rayo y la llave se ven distintos si se voltean de izquierda a derecha.
- Estallido: el centro está vacío.

Si tras 3 intentos algo sigue mal, deja la mejor versión y apúntalo en `marca/patata-laminas/NOTAS.md` (qué lámina, qué dibujo y qué falla).

## Al terminar

Di qué archivos has dejado y qué ha quedado apuntado en `NOTAS.md`. Lo demás lo hace Claude: recortar cada dibujo, quitar el fondo, pintar los de la lámina 1 con los colores del juego, pasarlos a WebP en `assets/patata/` y conectarlos en `patata.js`.
