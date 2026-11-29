/* =====================================================================
   10. LÓGICA Y SERIES: secuencias (números, letras, patrones) y retos de lógica
   Cada reto: cat, diff, q (enunciado), opts (4 opciones), a (respuesta, debe estar en opts),
   hint (pista) y exp (explicación).
   ===================================================================== */
window.LOGIC_DATA = [
  // ---------- SERIES DE NÚMEROS ----------
  { cat: "numeros", diff: "Fácil", q: "2, 4, 6, 8, <b>?</b>", opts: ["9", "10", "11", "12"], a: "10", hint: "Mira cuánto sube cada vez.", exp: "Se suma 2 cada vez." },
  { cat: "numeros", diff: "Fácil", q: "3, 6, 12, 24, <b>?</b>", opts: ["30", "36", "42", "48"], a: "48", hint: "No se suma: se multiplica.", exp: "Cada número es el doble del anterior: 24 × 2 = 48." },
  { cat: "numeros", diff: "Fácil", q: "1, 4, 9, 16, 25, <b>?</b>", opts: ["30", "35", "36", "49"], a: "36", hint: "1×1, 2×2, 3×3…", exp: "Son los cuadrados: 6 × 6 = 36." },
  { cat: "numeros", diff: "Fácil", q: "81, 27, 9, 3, <b>?</b>", opts: ["0", "1", "2", "−3"], a: "1", hint: "Va bajando cada vez más despacio.", exp: "Se divide entre 3 cada vez: 3 ÷ 3 = 1." },
  { cat: "numeros", diff: "Fácil", q: "10, 9, 7, 4, <b>?</b>", opts: ["2", "1", "0", "−1"], a: "0", hint: "Fíjate en lo que se resta en cada paso.", exp: "Se resta 1, luego 2, luego 3, luego 4: 4 − 4 = 0." },
  { cat: "numeros", diff: "Medio", q: "1, 1, 2, 3, 5, 8, <b>?</b>", opts: ["11", "12", "13", "15"], a: "13", hint: "Mira los dos números anteriores.", exp: "Sucesión de Fibonacci: cada número es la suma de los dos anteriores (5 + 8 = 13)." },
  { cat: "numeros", diff: "Medio", q: "2, 3, 5, 7, 11, <b>?</b>", opts: ["12", "13", "14", "15"], a: "13", hint: "Solo se pueden dividir entre 1 y entre sí mismos.", exp: "Son los números primos. El siguiente después del 11 es el 13." },
  { cat: "numeros", diff: "Medio", q: "1, 8, 27, 64, <b>?</b>", opts: ["81", "100", "125", "216"], a: "125", hint: "1×1×1, 2×2×2…", exp: "Son los cubos: 5 × 5 × 5 = 125." },
  { cat: "numeros", diff: "Medio", q: "1, 3, 6, 10, 15, <b>?</b>", opts: ["20", "21", "22", "25"], a: "21", hint: "Lo que se suma va creciendo.", exp: "Se suma +2, +3, +4, +5 y ahora +6: 15 + 6 = 21 (números triangulares)." },
  { cat: "numeros", diff: "Medio", q: "7, 10, 8, 11, 9, <b>?</b>", opts: ["7", "10", "12", "13"], a: "12", hint: "Son dos pasos que se alternan.", exp: "Se alterna +3 y −2: 9 + 3 = 12." },
  { cat: "numeros", diff: "Medio", q: "5, 10, 9, 18, 17, <b>?</b>", opts: ["16", "33", "34", "35"], a: "34", hint: "Una operación de multiplicar y otra de restar, alternadas.", exp: "Se alterna ×2 y −1: 17 × 2 = 34." },
  { cat: "numeros", diff: "Medio", q: "2, 6, 12, 20, 30, <b>?</b>", opts: ["36", "40", "42", "44"], a: "42", hint: "1×2, 2×3, 3×4…", exp: "Cada término es n × (n+1): 6 × 7 = 42. (También: se suma +4, +6, +8, +10, +12.)" },
  { cat: "numeros", diff: "Medio", q: "0, 1, 3, 7, 15, <b>?</b>", opts: ["23", "29", "30", "31"], a: "31", hint: "Dobla y algo más.", exp: "Cada número es el doble del anterior más 1: 15 × 2 + 1 = 31." },
  { cat: "numeros", diff: "Medio", q: "2, 5, 10, 17, 26, <b>?</b>", opts: ["35", "36", "37", "38"], a: "37", hint: "Compáralos con los cuadrados 1, 4, 9, 16…", exp: "Cuadrados más uno: 6 × 6 + 1 = 37." },
  { cat: "numeros", diff: "Medio", q: "1, 2, 4, 7, 11, 16, <b>?</b>", opts: ["20", "21", "22", "23"], a: "22", hint: "Mira las diferencias entre números seguidos.", exp: "Se suma +1, +2, +3, +4, +5 y ahora +6: 16 + 6 = 22." },
  { cat: "numeros", diff: "Medio", q: "100, 50, 25, 12,5, <b>?</b>", opts: ["6", "6,25", "7,5", "10"], a: "6,25", hint: "Siempre la misma operación.", exp: "Se divide entre 2 cada vez: 12,5 ÷ 2 = 6,25." },
  { cat: "numeros", diff: "Difícil", q: "1, 2, 6, 24, 120, <b>?</b>", opts: ["240", "600", "720", "840"], a: "720", hint: "Multiplica por 2, luego por 3…", exp: "Factoriales: se multiplica por 2, 3, 4, 5 y ahora 6: 120 × 6 = 720." },
  { cat: "numeros", diff: "Difícil", q: "3, 5, 9, 17, 33, <b>?</b>", opts: ["49", "64", "65", "66"], a: "65", hint: "Las diferencias se duplican.", exp: "Cada número es el doble del anterior menos 1: 33 × 2 − 1 = 65." },
  { cat: "numeros", diff: "Difícil", q: "1, 4, 2, 8, 3, 12, <b>?</b>", opts: ["4", "5", "13", "16"], a: "4", hint: "Hay dos series mezcladas.", exp: "En las posiciones impares van 1, 2, 3… y en las pares 4, 8, 12… Toca una impar: 4." },
  { cat: "numeros", diff: "Difícil", q: "6, 11, 21, 36, 56, <b>?</b>", opts: ["76", "81", "86", "91"], a: "81", hint: "Las diferencias van de 5 en 5.", exp: "Se suma +5, +10, +15, +20 y ahora +25: 56 + 25 = 81." },
  { cat: "numeros", diff: "Difícil", q: "1, 2, 3, 6, 11, 20, <b>?</b>", opts: ["31", "37", "40", "41"], a: "37", hint: "Mira los TRES números anteriores.", exp: "Cada número es la suma de los tres anteriores: 6 + 11 + 20 = 37." },
  { cat: "numeros", diff: "Difícil", q: "1, 11, 21, 1211, 111221, <b>?</b>", opts: ["1112221", "211221", "312211", "1231"], a: "312211", hint: "Lee en voz alta el número anterior: ¿cuántos hay de cada cifra?", exp: "Cada término describe el anterior: 111221 es «tres 1, dos 2, un 1» → 312211." },
  { cat: "numeros", diff: "Difícil", q: "4, 6, 9, 13,5, <b>?</b>", opts: ["18", "19", "20,25", "27"], a: "20,25", hint: "Siempre se multiplica por lo mismo.", exp: "Se multiplica por 1,5 cada vez: 13,5 × 1,5 = 20,25." },

  // ---------- SERIES DE LETRAS Y PALABRAS ----------
  { cat: "letras", diff: "Fácil", q: "A, C, E, G, <b>?</b>", opts: ["H", "I", "J", "K"], a: "I", hint: "Se salta algo cada vez.", exp: "Se salta una letra: A (b) C (d) E (f) G (h) I." },
  { cat: "letras", diff: "Fácil", q: "A, E, I, O, <b>?</b>", opts: ["P", "Q", "U", "Y"], a: "U", hint: "Son letras muy especiales.", exp: "Son las vocales: A, E, I, O, U." },
  { cat: "letras", diff: "Fácil", q: "L, M, X, J, V, S, <b>?</b>", opts: ["D", "L", "M", "S"], a: "D", hint: "Lo usas todas las semanas.", exp: "Días de la semana: lunes, martes, miércoles, jueves, viernes, sábado, domingo." },
  { cat: "letras", diff: "Fácil", q: "Do, Re, Mi, Fa, <b>?</b>", opts: ["La", "Si", "Sol", "Do"], a: "Sol", hint: "Suena a música.", exp: "Notas musicales: do, re, mi, fa, sol, la, si." },
  { cat: "letras", diff: "Medio", q: "E, F, M, A, M, J, J, A, <b>?</b>", opts: ["N", "O", "S", "D"], a: "S", hint: "Hay 12 en total.", exp: "Iniciales de los meses: …julio, agosto, septiembre." },
  { cat: "letras", diff: "Medio", q: "U, D, T, C, C, S, S, <b>?</b>", opts: ["N", "O", "D", "S"], a: "O", hint: "Cuenta en voz alta.", exp: "Iniciales de los números: uno, dos, tres, cuatro, cinco, seis, siete, ocho." },
  { cat: "letras", diff: "Medio", q: "Z, X, V, T, <b>?</b>", opts: ["Q", "R", "S", "P"], a: "R", hint: "Alfabeto hacia atrás.", exp: "Alfabeto al revés saltando una letra: Z (y) X (w) V (u) T (s) R." },
  { cat: "letras", diff: "Medio", q: "A, B, D, G, <b>?</b>", opts: ["J", "K", "L", "H"], a: "K", hint: "Cuenta los saltos entre letras.", exp: "Saltos de +1, +2, +3 y ahora +4: G → H, I, J, K." },
  { cat: "letras", diff: "Medio", q: "AZ, BY, CX, <b>?</b>", opts: ["DV", "DW", "EW", "DY"], a: "DW", hint: "Una letra avanza desde el principio y otra retrocede desde el final.", exp: "La primera letra avanza (A, B, C, D) y la segunda retrocede desde la Z (Z, Y, X, W)." },
  { cat: "letras", diff: "Medio", q: "A, Z, B, Y, C, <b>?</b>", opts: ["D", "W", "X", "V"], a: "X", hint: "Dos series intercaladas.", exp: "Se alternan A, B, C… con Z, Y, X…" },
  { cat: "letras", diff: "Difícil", q: "M, V, T, M, J, S, <b>?</b>", opts: ["N", "P", "U", "T"], a: "U", hint: "Mira al cielo.", exp: "Planetas desde el Sol: Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano." },
  { cat: "letras", diff: "Difícil", q: "R, N, A, V, A, <b>?</b>", opts: ["M", "I", "R", "Z"], a: "I", hint: "Aparece después de una tormenta.", exp: "Colores del arcoíris: rojo, naranja, amarillo, verde, azul, índigo, violeta." },
  { cat: "letras", diff: "Difícil", q: "uno → 3, dos → 3, tres → 4, cuatro → 6, cinco → <b>?</b>", opts: ["4", "5", "6", "7"], a: "5", hint: "No es matemática: cuenta algo de la palabra.", exp: "Es el número de letras de cada palabra: «cinco» tiene 5." },

  // ---------- PATRONES ----------
  { cat: "patrones", diff: "Fácil", q: "🔴 🔵 🔴 🔵 🔴 <b>?</b>", opts: ["🔴", "🔵", "🟢", "🟡"], a: "🔵", hint: "Se repite de dos en dos.", exp: "Rojo y azul se alternan." },
  { cat: "patrones", diff: "Fácil", q: "🍎 🍎 🍌 🍎 🍎 🍌 🍎 🍎 <b>?</b>", opts: ["🍎", "🍌", "🍇", "🍊"], a: "🍌", hint: "Busca el bloque que se repite.", exp: "El bloque «🍎🍎🍌» se repite, así que toca 🍌." },
  { cat: "patrones", diff: "Fácil", q: "🟥 🟧 🟨 🟩 🟦 <b>?</b>", opts: ["🟥", "🟪", "⬛", "🟫"], a: "🟪", hint: "Piensa en el arcoíris.", exp: "Colores del arcoíris en orden: después del azul viene el morado." },
  { cat: "patrones", diff: "Fácil", q: "🌑 🌒 🌓 🌔 <b>?</b>", opts: ["🌕", "🌖", "🌘", "🌑"], a: "🌕", hint: "Cada vez hay más luz.", exp: "Fases de la Luna creciendo: después de 🌔 llega la luna llena 🌕." },
  { cat: "patrones", diff: "Medio", q: "⬆️ ➡️ ⬇️ ⬅️ ⬆️ ➡️ <b>?</b>", opts: ["⬆️", "➡️", "⬇️", "⬅️"], a: "⬇️", hint: "La flecha va girando.", exp: "Gira 90° en el sentido de las agujas del reloj: después de ➡️ va ⬇️." },
  { cat: "patrones", diff: "Medio", q: "🕐 🕒 🕔 🕖 <b>?</b>", opts: ["🕗", "🕘", "🕙", "🕚"], a: "🕘", hint: "¿Cuántas horas pasan entre reloj y reloj?", exp: "Avanza 2 horas cada vez: 1, 3, 5, 7 y 9 → 🕘." },
  { cat: "patrones", diff: "Medio", q: "♠️ ♥️ ♣️ ♦️ ♠️ ♥️ <b>?</b>", opts: ["♠️", "♥️", "♣️", "♦️"], a: "♣️", hint: "Son 4 que se repiten.", exp: "El ciclo ♠️♥️♣️♦️ se repite: toca ♣️." },
  { cat: "patrones", diff: "Medio", q: "🔺 (3 lados), 🟥 (4 lados), ⬟ (5 lados), <b>?</b>", opts: ["Círculo", "Hexágono", "Octógono", "Triángulo"], a: "Hexágono", hint: "Cuenta los lados.", exp: "Cada figura tiene un lado más: después del pentágono va el hexágono (6 lados)." },
  { cat: "patrones", diff: "Medio", q: "🎲 En un dado normal, las caras opuestas siempre suman lo mismo. ¿Qué número está en la cara opuesta al <b>2</b>?", opts: ["3", "4", "5", "6"], a: "5", hint: "1 está enfrente del 6.", exp: "Las caras opuestas suman 7: 7 − 2 = 5." },
  { cat: "patrones", diff: "Difícil", q: "🔵 · 🔵🔵 · 🔵🔵🔵🔵 · 🔵🔵🔵🔵🔵🔵🔵🔵 · <b>?</b> ¿cuántas bolas tendrá el siguiente grupo?", opts: ["10", "12", "16", "32"], a: "16", hint: "Compara cada grupo con el anterior.", exp: "Cada grupo tiene el doble que el anterior: 8 × 2 = 16." },
  { cat: "patrones", diff: "Difícil", q: "🐟 = 2, 🐟🐟🐱 = 9. ¿Cuánto vale 🐱🐱?", opts: ["5", "7", "10", "14"], a: "10", hint: "Primero averigua cuánto vale un gato.", exp: "Dos peces son 4, así que el gato vale 9 − 4 = 5. Dos gatos: 10." },
  { cat: "patrones", diff: "Difícil", q: "🍕 + 🍕 = 10 · 🍕 + 🍔 = 12 · 🍔 + 🍟 = 10. ¿Cuánto vale 🍟?", opts: ["3", "4", "5", "7"], a: "3", hint: "Ve de una en una, empezando por la pizza.", exp: "🍕 = 5, así que 🍔 = 7 y 🍟 = 10 − 7 = 3." },

  // ---------- RETOS DE LÓGICA ----------
  { cat: "logica", diff: "Fácil", q: "Ana es más alta que Bea. Bea es más alta que Carla. ¿Quién es la más baja?", opts: ["Ana", "Bea", "Carla", "No se sabe"], a: "Carla", hint: "Ordénalas de mayor a menor.", exp: "Ana > Bea > Carla, así que la más baja es Carla." },
  { cat: "logica", diff: "Fácil", q: "¿Cuántos meses del año tienen 28 días?", opts: ["1", "2", "6", "12"], a: "12", hint: "No pregunta cuántos tienen SOLO 28.", exp: "Todos los meses tienen al menos 28 días." },
  { cat: "logica", diff: "Fácil", q: "En una carrera adelantas al que va segundo. ¿En qué posición vas ahora?", opts: ["Primero", "Segundo", "Tercero", "Depende"], a: "Segundo", hint: "Ocupas exactamente su sitio.", exp: "Le quitas el puesto al segundo, así que vas segundo (el primero sigue delante)." },
  { cat: "logica", diff: "Fácil", q: "Un granjero tiene 17 ovejas. Se mueren todas menos 9. ¿Cuántas le quedan?", opts: ["0", "8", "9", "17"], a: "9", hint: "Lee bien: «todas menos 9».", exp: "Si mueren todas menos 9, quedan 9 vivas." },
  { cat: "logica", diff: "Fácil", q: "Hay 3 manzanas y te llevas 2. ¿Cuántas manzanas tienes tú?", opts: ["1", "2", "3", "0"], a: "2", hint: "¿Cuántas tienes TÚ?", exp: "Te has llevado 2, así que tienes 2." },
  { cat: "logica", diff: "Fácil", q: "El padre de María tiene 5 hijas: Lala, Lele, Lili, Lolo y… ¿?", opts: ["Lulu", "María", "Lala", "No se sabe"], a: "María", hint: "Relee el principio de la pregunta.", exp: "Es el padre de María, así que la quinta hija es María." },
  { cat: "logica", diff: "Medio", q: "Hoy es miércoles. ¿Qué día será dentro de 10 días?", opts: ["Viernes", "Sábado", "Domingo", "Lunes"], a: "Sábado", hint: "En 7 días vuelves a estar a miércoles.", exp: "10 = 7 + 3. Dentro de 7 días es miércoles otra vez, y 3 días después es sábado." },
  { cat: "logica", diff: "Medio", q: "El día de ayer de pasado mañana es jueves. ¿Qué día es hoy?", opts: ["Martes", "Miércoles", "Jueves", "Viernes"], a: "Miércoles", hint: "El día anterior a pasado mañana es… mañana.", exp: "«Ayer de pasado mañana» = mañana. Si mañana es jueves, hoy es miércoles." },
  { cat: "logica", diff: "Medio", q: "Un ladrillo pesa 1 kg más medio ladrillo. ¿Cuánto pesa un ladrillo?", opts: ["1 kg", "1,5 kg", "2 kg", "3 kg"], a: "2 kg", hint: "Si medio ladrillo pesa 1 kg…", exp: "Ladrillo = 1 + ladrillo/2, así que medio ladrillo pesa 1 kg y el ladrillo entero, 2 kg." },
  { cat: "logica", diff: "Medio", q: "Un bate y una pelota cuestan 1,10 € en total. El bate cuesta 1 € más que la pelota. ¿Cuánto cuesta la pelota?", opts: ["0,05 €", "0,10 €", "0,15 €", "1 €"], a: "0,05 €", hint: "Si la pelota costara 0,10 €, el bate costaría 1,10 €…", exp: "Pelota 0,05 € y bate 1,05 €: suman 1,10 € y el bate cuesta 1 € más." },
  { cat: "logica", diff: "Medio", q: "5 máquinas hacen 5 piezas en 5 minutos. ¿Cuánto tardan 100 máquinas en hacer 100 piezas?", opts: ["1 minuto", "5 minutos", "20 minutos", "100 minutos"], a: "5 minutos", hint: "¿Cuánto tarda UNA máquina en hacer UNA pieza?", exp: "Cada máquina hace 1 pieza en 5 minutos, así que 100 máquinas hacen 100 piezas en 5 minutos." },
  { cat: "logica", diff: "Medio", q: "Unos nenúfares doblan su tamaño cada día y tardan 48 días en cubrir todo el lago. ¿Cuántos días tardan en cubrir la mitad?", opts: ["12", "24", "36", "47"], a: "47", hint: "Piensa hacia atrás desde el último día.", exp: "Si se doblan cada día, el día anterior a estar llenos (el 47) cubrían la mitad." },
  { cat: "logica", diff: "Medio", q: "En un cajón a oscuras hay calcetines negros y blancos mezclados. ¿Cuántos tienes que sacar como mínimo para asegurarte un par del mismo color?", opts: ["2", "3", "4", "Más de 4"], a: "3", hint: "Solo hay dos colores.", exp: "Con 2 puedes tener uno de cada color, pero el tercero coincide seguro con uno de ellos." },
  { cat: "logica", diff: "Medio", q: "Si 3 gatos cazan 3 ratones en 3 minutos, ¿cuántos gatos hacen falta para cazar 100 ratones en 100 minutos?", opts: ["3", "33", "100", "300"], a: "3", hint: "¿Cuántos ratones caza un gato en 100 minutos?", exp: "Cada gato caza 1 ratón cada 3 minutos, es decir, ~33 en 100 minutos. Los mismos 3 gatos cazan 100." },
  { cat: "logica", diff: "Medio", q: "Un pastor tiene que cruzar un río con un lobo, una cabra y una col, pero en la barca solo cabe uno. Si los deja solos, el lobo se come a la cabra y la cabra se come la col. ¿Qué cruza primero?", opts: ["El lobo", "La cabra", "La col", "Nada, es imposible"], a: "La cabra", hint: "¿Qué pareja se puede quedar sola sin problema?", exp: "El lobo y la col pueden quedarse juntos, así que primero cruza la cabra." },
  { cat: "logica", diff: "Medio", q: "Todos los blups son raks y todos los raks son tins. ¿Todos los blups son tins?", opts: ["Sí", "No", "Solo algunos", "No se puede saber"], a: "Sí", hint: "Dibuja círculos uno dentro de otro.", exp: "Los blups están dentro de los raks y los raks dentro de los tins, así que todos los blups son tins." },
  { cat: "logica", diff: "Difícil", q: "Un caracol está en el fondo de un pozo de 10 m. Cada día sube 3 m y cada noche resbala 2 m. ¿Cuántos días tarda en salir?", opts: ["7", "8", "9", "10"], a: "8", hint: "El último día ya no resbala.", exp: "Avanza 1 m por día y noche. Tras 7 noches está a 7 m, y el día 8 sube 3 m y sale." },
  { cat: "logica", diff: "Difícil", q: "Soy un número de dos cifras. Mis cifras suman 9 y, si les doy la vuelta, aumento en 27. ¿Quién soy?", opts: ["18", "27", "36", "45"], a: "36", hint: "Prueba con las opciones.", exp: "3 + 6 = 9 y 63 − 36 = 27." },
  { cat: "logica", diff: "Difícil", q: "Divide 30 entre ½ y súmale 10. ¿Qué resultado sale?", opts: ["25", "35", "40", "70"], a: "70", hint: "Dividir entre ½ no es lo mismo que dividir por la mitad.", exp: "30 ÷ ½ = 60 (cuántas mitades caben en 30), y 60 + 10 = 70." },
  { cat: "logica", diff: "Difícil", q: "En una isla, los veraces siempre dicen la verdad y los mentirosos siempre mienten. A dice: «B es mentiroso». B dice: «A y yo somos del mismo tipo». ¿Qué es cada uno?", opts: ["Los dos veraces", "Los dos mentirosos", "A veraz y B mentiroso", "A mentiroso y B veraz"], a: "A veraz y B mentiroso", hint: "Supón que A miente y busca la contradicción.", exp: "Si A mintiera, B sería veraz, pero B diría que son iguales y no lo son: contradicción. Así que A es veraz y B mentiroso (y B miente al decir que son iguales)." },
  { cat: "logica", diff: "Difícil", q: "Tengo tantos hermanos como hermanas, pero cada una de mis hermanas tiene el doble de hermanos que de hermanas. ¿Cuántos hijos hay en la familia?", opts: ["5", "6", "7", "8"], a: "7", hint: "Prueba con 4 chicos.", exp: "4 chicos y 3 chicas. Un chico tiene 3 hermanos y 3 hermanas, y una chica tiene 4 hermanos y 2 hermanas." },
  { cat: "logica", diff: "Difícil", q: "Un reloj marca las 3:15. ¿Qué ángulo forman las agujas?", opts: ["0°", "7,5°", "15°", "90°"], a: "7,5°", hint: "La aguja de las horas no se queda quieta en el 3.", exp: "La de los minutos está en el 3, pero la de las horas ya ha avanzado ¼ de hora: ¼ × 30° = 7,5°." },
  { cat: "logica", diff: "Difícil", q: "Tres interruptores fuera de una habitación cerrada encienden una bombilla dentro. Solo puedes entrar una vez. ¿Qué tienes que comprobar al entrar para saber cuál es?", opts: ["Solo si está encendida", "La luz y el calor de la bombilla", "Nada, es imposible", "El sonido"], a: "La luz y el calor de la bombilla", hint: "Una bombilla encendida también calienta.", exp: "Enciende el 1 unos minutos, apágalo, enciende el 2 y entra. Si está encendida es el 2, si está apagada y caliente es el 1, y si está fría es el 3." }
];

const Logic = {
  CATS: { all: "Todas", numeros: "🔢 Números", letras: "🔤 Letras", patrones: "🧩 Patrones", logica: "🧠 Lógica" },
  cat: "all",
  mode: "equipo",
  roundSize: 10,
  deck: [],
  idx: 0,
  answered: false,
  hintUsed: false,
  scores: {},
  teamScore: 0,
  turn: 0,

  init() {
    this.show("setup");
    this.renderCats();
    this.renderRecord();
  },

  show(part) {
    ["setup", "play", "result"].forEach(p => {
      const el = document.getElementById(`logic-${p}`);
      if (el) el.style.display = p === part ? "block" : "none";
    });
    window.scrollTo(0, 0);
  },

  renderCats() {
    const box = document.getElementById("logic-cats");
    box.innerHTML = "";
    Object.entries(this.CATS).forEach(([k, label]) => {
      const n = k === "all" ? LOGIC_DATA.length : LOGIC_DATA.filter(r => r.cat === k).length;
      const b = document.createElement("button");
      b.className = "logic-chip" + (k === this.cat ? " on" : "");
      b.textContent = `${label} · ${n}`;
      b.onclick = () => { window.sound.playClick(); this.cat = k; this.renderCats(); };
      box.appendChild(b);
    });
  },

  recordKey() { return `logic_record_${this.cat}_${this.roundSize}`; },

  renderRecord() {
    let rec = null;
    try { rec = localStorage.getItem(this.recordKey()); } catch (e) {}
    const el = document.getElementById("logic-record");
    if (el) el.textContent = rec ? `🏆 Récord en equipo (${this.CATS[this.cat]}, ${this.roundSize} retos): ${rec} pts` : "";
  },

  setOption(key, val) {
    this[key] = key === "roundSize" ? parseInt(val, 10) : val;
    this.renderRecord();
  },

  start() {
    window.sound.playClick();
    const pool = this.cat === "all" ? [...LOGIC_DATA] : LOGIC_DATA.filter(r => r.cat === this.cat);
    App.shuffle(pool);
    this.deck = pool.slice(0, Math.min(this.roundSize, pool.length));
    this.idx = 0;
    this.teamScore = 0;
    this.turn = 0;
    this.scores = {};
    App.friends.forEach(f => { this.scores[f] = 0; });
    this.show("play");
    this.render();
  },

  currentPlayer() { return App.friends[this.turn % App.friends.length]; },

  render() {
    const r = this.deck[this.idx];
    this.answered = false;
    this.hintUsed = false;
    document.getElementById("logic-progress").textContent = `${this.idx + 1} / ${this.deck.length}`;
    document.getElementById("logic-progress-bar").style.width = `${(this.idx / this.deck.length) * 100}%`;
    document.getElementById("logic-cat").textContent = this.CATS[r.cat];
    document.getElementById("logic-diff").textContent = r.diff;
    document.getElementById("logic-diff").dataset.diff = r.diff;
    document.getElementById("logic-turn").textContent = this.mode === "turnos"
      ? `🎯 Responde: ${this.currentPlayer()}`
      : `👥 En equipo · ${this.fmt(this.teamScore)} pts`;
    document.getElementById("logic-q").innerHTML = r.q;
    const hintEl = document.getElementById("logic-hint");
    hintEl.style.display = "none";
    hintEl.textContent = `💡 ${r.hint}`;
    const hintBtn = document.getElementById("logic-hint-btn");
    hintBtn.style.display = "block";
    hintBtn.disabled = false;
    document.getElementById("logic-feedback").style.display = "none";
    document.getElementById("logic-next").style.display = "none";

    const opts = App.shuffle([...r.opts]);
    const box = document.getElementById("logic-opts");
    box.innerHTML = "";
    opts.forEach(o => {
      const b = document.createElement("button");
      b.className = "logic-opt";
      b.textContent = o;
      b.onclick = () => this.answer(o, b);
      box.appendChild(b);
    });
  },

  showHint() {
    if (this.answered || this.hintUsed) return;
    window.sound.playClick();
    this.hintUsed = true;
    document.getElementById("logic-hint").style.display = "block";
    document.getElementById("logic-hint-btn").disabled = true;
  },

  fmt(n) { return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ","); },

  answer(choice, btn) {
    if (this.answered) return;
    this.answered = true;
    const r = this.deck[this.idx];
    const ok = choice === r.a;
    const pts = ok ? (this.hintUsed ? 0.5 : 1) : 0;
    if (this.mode === "turnos") this.scores[this.currentPlayer()] += pts;
    else this.teamScore += pts;

    document.querySelectorAll("#logic-opts .logic-opt").forEach(b => {
      b.disabled = true;
      if (b.textContent === r.a) b.classList.add("ok");
    });
    if (!ok) btn.classList.add("ko");

    if (ok) { window.sound.playCorrect(); if (navigator.vibrate) navigator.vibrate(50); }
    else { window.sound.playBuzzer(); if (navigator.vibrate) navigator.vibrate([90, 40, 90]); }

    const fb = document.getElementById("logic-feedback");
    fb.className = "logic-feedback " + (ok ? "ok" : "ko");
    fb.innerHTML = `<div class="logic-fb-title">${ok ? (this.hintUsed ? "¡Correcto! (+0,5 con pista)" : "¡Correcto! +1") : `Era: ${r.a}`}</div><div>${r.exp}</div>`;
    fb.style.display = "block";
    document.getElementById("logic-hint-btn").style.display = "none";

    const next = document.getElementById("logic-next");
    next.textContent = this.idx + 1 >= this.deck.length ? "Ver resultado 🏁" : "Siguiente reto ➔";
    next.style.display = "block";
    if (this.mode === "equipo") {
      document.getElementById("logic-turn").textContent = `👥 En equipo · ${this.fmt(this.teamScore)} pts`;
    }
  },

  next() {
    window.sound.playClick();
    this.idx++;
    this.turn++;
    if (this.idx >= this.deck.length) return this.finish();
    this.render();
  },

  finish() {
    window.sound.playFanfare();
    const body = document.getElementById("logic-result-body");
    const total = this.deck.length;
    if (this.mode === "turnos") {
      const ranking = Object.entries(this.scores).sort((a, b) => b[1] - a[1]);
      body.innerHTML = ranking.map(([name, s], i) => `
        <div class="logic-rank${i === 0 && s > 0 ? " top" : ""}">
          <span>${i === 0 && s > 0 ? "👑" : `${i + 1}.`} ${name}</span><strong>${this.fmt(s)} pts</strong>
        </div>`).join("");
    } else {
      let rec = 0, isRecord = false;
      try {
        rec = parseFloat(localStorage.getItem(this.recordKey())) || 0;
        if (this.teamScore > rec) { localStorage.setItem(this.recordKey(), this.fmt(this.teamScore)); isRecord = true; }
      } catch (e) {}
      const pct = this.teamScore / total;
      const msg = pct >= 0.9 ? "¡Cerebros de élite! 🧠✨" : pct >= 0.6 ? "¡Muy bien, equipo! 💪" : pct >= 0.3 ? "No está mal… ¡a por la revancha! 🔁" : "Hoy el cerebro está de vacaciones 🏖️";
      body.innerHTML = `
        <div class="logic-big">${this.fmt(this.teamScore)} <span>/ ${total}</span></div>
        <p class="logic-msg">${msg}</p>
        ${isRecord ? '<p class="logic-new-record">🏆 ¡Nuevo récord!</p>' : ""}`;
    }
    document.getElementById("logic-progress-bar").style.width = "100%";
    this.show("result");
  }
};
