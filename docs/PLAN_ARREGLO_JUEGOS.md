# Plan para arreglar de verdad todos los juegos

Fecha: 4/12/2026. Estado: **pendiente de que Igor apruebe las fichas** (paso 1) antes de tocar código.

## Por qué ha salido mal hasta ahora

Se ha trabajado por capas visuales (estilo grabado, ilustraciones, ajustes, reloj…) aplicadas a todos los juegos a la vez, sin haber escrito antes **cómo se juega cada juego con el aparato en la mano**: quién sujeta el móvil, quién no debe mirar, cuándo se pasa, qué ve cada uno. Sin eso, cada pantalla «funciona» pero el juego no.

Lo mismo con el ordenador: 9 de los 10 juegos de cartas no tienen diseño de escritorio propio. `App.buildShells()` (`app.js:606`) solo les pone una columna lateral (ilustración + reglas) al lado **de la misma tarjeta estrecha del móvil**.

## Reglas para todos los juegos

1. **Puerta antes de cada secreto.** Primero una pantalla que dice quién no mira o a quién se le pasa el móvil («Igor, no mires. Pásale el móvil a Ana»). El secreto solo aparece cuando esa persona toca «Soy Ana, enseñar». Nunca el aviso y el secreto en la misma pantalla.
2. **El secreto se tapa al seguir.** Al tocar «Listo», se oculta antes de pasar el móvil.
3. **Lo privado se escribe de uno en uno.** Si cada jugador tiene que escribir algo, el móvil pasa de mano y nadie ve lo de los anteriores.
4. **El adivinador solo ve lo que le toca.** Nada de enseñarle información que las reglas le ocultan, como las pistas anuladas.
5. **Todo dentro del móvil, nada de papel**, salvo en los juegos marcados como «En la mesa» (ver más abajo).
6. **Ordenador = pantalla compartida.** Cada ficha dice cómo se juega en el ordenador: quién se gira, qué se esconde y si se usa «mantén pulsado para ver». La zona de juego usa todo el ancho, con un diseño propio y no la tarjeta del móvil centrada.
7. **Turnos automáticos.** La app dice siempre a quién le toca y rota sola.

## Ficha de cada juego (la plantilla)

Para cada uno de los 13 juegos: El Espía, Impostor, Wavelength, Time's Up, Just One, Más probable, Smart 10, Acertijos, Black Stories, Lógica, 4 en raya, 3 en raya y When I Dream.

| Campo | Qué se escribe |
|---|---|
| Jugadores | mínimo, ideal y máximo |
| Tipo | «Todo en el móvil» o «En la mesa» (la app ayuda, se juega en físico) |
| Aparato | móvil que pasa de mano / móvil en el centro / ordenador como pantalla compartida |
| Fases | lista en orden |
| En cada fase | quién sujeta el aparato, quién no mira y qué ve |
| Puertas | dónde está cada «pásale el móvil a…» |
| Turnos | cómo rota, quién empieza |
| Puntos y final | cuándo se gana algo y cuándo acaba la partida |
| Ordenador | qué enseña la pantalla grande que el móvil no enseña, y cómo se reparte |

## Ganadores y récords en cada juego (aprobado el 6/12/2026)

- **Juegos con ganador** (El Espía, El Impostor, Wavelength, Time's Up, Adivínalo, Patata bomba, Smart 10 con meta, When I Dream, 4 y 3 en raya): al acabar, se apunta en Ganadores (solo con nombres; los «Jugador N» no cuentan) y sale un aviso con «Ana lleva 5 victorias en …».
- **En la pantalla de ajustes de cada uno, debajo de empezar:** el podio de ese juego (los 3 que más ganan) y «Ver todo», que abre Ganadores en su apartado. Si aún no hay victorias, no se enseña nada.
- **When I Dream** vive en su propia página: apunta en el mismo historial, enseña el podio en su portada y «lleva N victorias» en la pantalla final.
- **Récords en vez de ganador:** Just One guarda el récord del grupo según el número de cartas (9 de 10 y 9 de 13 no se comparan); Lógica y Series ya tenía «Tu récord» por categoría.
- **Sin ganador ni récord:** ¿Quién es más probable?, Acertijos y Black Stories.

## Ejemplo hecho: Just One

### Fallos en el código actual
- **La palabra sale con el aviso** (`app.js:2247-2248`, `#justone-secret`): «Igor cierra los ojos» y la palabra salen a la vez.
- **Todas las pistas en una sola pantalla** (`openClueValidator`, `app.js:2251`). Si el móvil pasa de mano, cada uno ve las pistas de los anteriores y puede esquivar las repetidas, y entonces el juego pierde la gracia.
- **El adivinador ve las anuladas** (`processClues`, `app.js:2325`). La pantalla «Ya puedes mirar» le enseña las pistas tachadas, y en el juego real no las ve.
- **Ofrece jugar en papel**, cuando el juego tiene sentido justamente porque el móvil detecta las repetidas.
- **Falta «Pasar».** En el juego real, el adivinador puede pasar: pierde la carta, pero no la siguiente.
- **No hay diseño de escritorio**: solo la columna lateral genérica.

### Cómo debe ser (todo en el móvil, que pasa de mano)
1. **Inicio**: marcador (13 cartas), botón «Nueva ronda».
2. **Puerta del adivinador**: «Adivina Igor. Igor, no mires y pásale el móvil a Ana.» No sale la palabra.
3. **Ronda de pistas, una persona cada vez**:
   - Puerta: «Móvil para Ana».
   - Ana toca «Soy Ana»: ve la palabra y un campo para su pista.
   - «Guardar y tapar»: se oculta todo.
   - Puerta: «Pásale el móvil a Luis»… y así hasta el último. Se ve un contador «3 de 5 pistas» sin enseñar ninguna.
4. **Revisión sin el adivinador**: «Todos menos Igor». El móvil marca las repetidas solo, con las mismas normas que ahora (mayúsculas y acentos) más plural y singular. Los que dan pistas pueden tachar a mano las que no valgan (misma familia, la palabra traducida…).
5. **Puerta**: «Dadle el móvil a Igor».
6. **Adivinar**: Igor ve solo las pistas válidas y «2 pistas anuladas», sin enseñarlas. Reloj opcional. Botones: Acertó / Falló / Pasar.
7. **Solución para todos**: la palabra y las pistas anuladas. Se suma el punto y el adivinador rota.

### En el ordenador
- La pantalla grande es la mesa. A la izquierda, la lista de jugadores con su estado (escrita / pendiente / adivina). En el centro, la acción en grande: la puerta, la palabra o las pistas en cartas grandes. El marcador queda siempre a la vista.
- **Pendiente de que decida Igor**: ¿en el ordenador las pistas se escriben de una en una igual que en el móvil (el que escribe se acerca al teclado), o cada uno con su móvil? Lo segundo necesitaría conexión, y la app hoy funciona sin internet.

## Nueva idea: etiqueta «En la mesa» y ayudas para jugar en físico

Encaja bien con Modo Avión. Habría dos tipos de juego, con un filtro en la portada:
- **Todo en el móvil**: la app lleva el juego entero, como Just One, El Espía o Impostor.
- **En la mesa**: la app solo ayuda y se juega en físico. Ejemplos:
  - generador de palabras para Pictionary, con dificultad y temporizador;
  - mímica por categorías (películas, series, canciones, refranes, oficios);
  - «tabú» con las palabras prohibidas;
  - sorteo de equipos y de quién empieza;
  - marcador por equipos.

  Cada ayuda es una pantalla pequeña: «sacar palabra → reloj → acertado / pasar». Reutiliza el motor de mazos que ya existe (`Memo.pick`, sin repetir) y gasta poco.

**Orden**: primero arreglar los 13 juegos que ya existen y después añadir las ayudas. Si no, volvemos a lo de siempre: mucho nuevo y nada bien hecho.

## Pasos

1. **Fichas de los 13 juegos**, con la plantilla de arriba. Las corrige y aprueba Igor. Sin fichas aprobadas no se toca código.
2. **Revisión del código contra las fichas**: lista de fallos por juego, con archivo y línea. Es solo lectura y la puede hacer un agente de búsqueda.
3. **Just One como piloto**: se arregla entero (móvil y ordenador), se sube a la vista previa y lo prueba Igor. Ese resultado fija el nivel para los demás.
4. **Un juego por commit**, en este orden: los que tienen secretos primero (Impostor, El Espía, Wavelength, Time's Up, Black Stories), luego el resto (Smart 10, Más probable, Acertijos, Lógica, tableros, When I Dream).
5. **Pruebas sin navegador en cada juego**: un script que recorre las fases en orden y comprueba que ningún secreto aparece antes de su puerta y que el adivinador no recibe lo que no debe. Al final de cada juego se dice qué no se ha revisado a ojo.
6. **Ayudas «En la mesa»**: Pictionary, mímica, tabú, equipos.

## Nota sobre la captura del 4/12

El texto de la captura («Validador Digital de Pistas», «Palabra secreta:») no existe en el código publicado (`sw.js` v42). El ordenador estaba enseñando una versión vieja guardada en caché. Aun así, los fallos de arriba siguen en la versión actual.

---

# Fichas de los juegos (v1, 4/12/2026)

Igor ha dicho que construya Claude (Opus) en esta sesión. Decisión por defecto en el ordenador: **mismo flujo que el móvil, el aparato es la pantalla compartida**. Lo privado se hace por turnos («los demás, mirad a otro lado») y se tapa al seguir, porque la app funciona sin internet. Cualquier ficha se puede corregir; las marcadas con ⚑ son fallos del código actual.

## Juegos «Todo en el móvil»

### El Espía (3+ jugadores, móvil que pasa de mano)
1. Ajustes: duración y número de espías.
2. Reparto: «Pásale el móvil a Ana» → Ana toca y ve el lugar y su papel (o «Espía») → «Tapar y pasar».
3. Partida: el reloj corre y la app sortea **quién pregunta primero** ⚑ (no lo hace). «Ver los lugares» queda a mano para el espía.
4. Acusación ⚑ (falta): botón «Parar y acusar». Se elige a quién se acusa; si es el espía, ganan los demás. Botón «El espía se revela y dice el lugar»: acierta o falla.
5. Final: lugar y espía con sus sellos, y punto para quien gane.
- Ordenador: lugares en una cuadrícula grande siempre visible durante la partida, con el reloj grande arriba.

### Impostor (3+, móvil que pasa de mano)
1. Ajustes: número de infiltrados y Mr. White.
2. Reparto: puerta «Pásale el móvil a Ana» → palabra (o Mr. White) → tapar.
3. Rondas: la app dice el orden en que se habla (Mr. White nunca el primero). Votación y «Echar a…».
4. ⚑ **Si echan a Mr. White, el aviso enseña la palabra antes de que la diga** (`app.js`, `eliminatePlayer`). Debe ser: «Mr. White, di la palabra en voz alta» → botón «Ya la ha dicho» → entonces se enseña y se marca si acertó.
5. Final: tabla de roles y palabras.
- Ordenador: orden de palabra y jugadores vivos en grande; quién ha salido, tachado.

### Wavelength (2+, móvil en el centro)
Lo acaba de rehacer otro agente (nuevas pistas, girar ruleta, registro y abanico grande). Pendiente:
- ✔ (4/12) Hecha la **apuesta del equipo rival** («¿más a la izquierda o a la derecha?»), que da 1 punto en la versión por equipos.
- La puerta del psíquico ya existe con la cortinilla.

### Time's Up (4+, por equipos, móvil que pasa de mano)
1. Equipos, número de cartas, tiempo y pases.
2. ⚑ **No hay puerta antes del turno**: al tocar «Siguiente turno» arranca el reloj y sale la carta delante de todos. Debe ser: «Turno del equipo naranja. Pásale el móvil a Luis» → Luis toca «Empezar» → reloj y carta.
3. Turno: acierto, pasar, deshacer. Al acabar, repaso de lo acertado.
4. Tres rondas (describir, una palabra, mímica) con las mismas cartas.
- Ordenador: carta enorme, reloj grande y aciertos del turno al lado. Como lo ve todo el mundo, el que describe se pone delante y los demás no miran a la pantalla.

### Just One (3+, móvil que pasa de mano, cooperativo, 13 cartas)
Ver el ejemplo de arriba. Fases: puerta del adivinador → pistas de una en una, tapadas → revisión de repetidas sin el adivinador → puerta → adivinar (Acertó / Falló / Pasar) → solución para todos. Nada de papel.
- Puntos: acierto +1; pasar, la carta se pierde; fallo, se pierde esa carta y la siguiente (regla oficial).
- Ordenador: lista de jugadores con su estado a la izquierda y la acción en grande al centro; al adivinar, pistas en cartas grandes.

### ¿Quién es más probable…? (3+, móvil en el centro)
Pregunta, cuenta atrás y todos señalan. No hay secretos. ⚑ Falta poder apuntar a quién han señalado (opcional) para un resumen final («Igor: 5 votos»).
- Ordenador: pregunta enorme a pantalla completa.

### Smart 10 (2+, móvil que pasa de mano por turnos)
Tarjeta con 10 tapas. En su turno, cada jugador elige una tapa y dice la respuesta; se destapa y él mismo marca si acertó, o pasa para guardar lo ganado.
- ✔ (4/12) La respuesta no se ve antes de decirla en voz alta (destapar solo tras «Ya lo he dicho»). La tapa abierta ya no es naranja.
- Ordenador: las 10 tapas en círculo o en 2 filas de 5, marcador grande al lado y sin scroll.

### Black Stories (2+, un narrador con el móvil)
El narrador lee el enigma y responde sí, no o no importa; la solución solo la ve él.
- ✘ (4/12) Igor prefiere Black Stories como estaba (sin puerta ni narrador rotatorio): no tocar. Antes se pensó: «¿Quién narra? Que solo él mire» antes de poder abrir la solución. El narrador rota y se apunta quién lo resuelve.
- Ordenador: como lo ve todo el mundo, el enigma sale en grande y **la solución no se muestra en el ordenador** salvo que se mantenga pulsado «Ver solución (solo narrador)». Lo de mantener pulsado está por confirmar.

### Acertijos y TED-Ed (1+, móvil en el centro)
Se lee y se debate; pistas una a una; solución con confirmación. No hay secretos entre jugadores. ⚑ Pistas de una en una (ahora se ven todas).
- Ordenador: enunciado a dos columnas, con las pistas aparte.

### Lógica y Series (individual)
Correcto en lo esencial. Por turnos: puerta «Le toca a Ana» antes de enseñar el reto. Revisar.

### 4 en raya y 3 en raya infinito (2, o contra el móvil)
Sin secretos. Ordenador: tablero grande centrado, sin scroll, con jugadores y deshacer al lado.

### When I Dream (4+, app aparte en `whenidream/`)
Ya tiene puertas para los roles. Pendiente: quitar emojis de la interfaz (norma de la marca) y unificar el estilo con el resto.

## Herramientas «En la mesa» (nuevas)

Ficha completa, pendiente de aprobar: `docs/FICHA_EN_LA_MESA.md`.

La app ayuda y se juega en físico. Hay un filtro «En la mesa» en la portada. Todas comparten el mismo esquema: elegir categoría y dificultad → «Sacar» → reloj opcional → Acertado / Pasar → marcador por equipos opcional.
- **Pictionary (dibujar)**: palabras dibujables por dificultad.
- **Mímica**: películas, series, canciones, refranes, oficios, animales.
- **Tabú**: palabra y 5 prohibidas.
- **Equipos y quién empieza**: sorteo con los nombres del grupo.

La palabra sale tras la puerta «Que solo mire quien dibuja o actúa».
