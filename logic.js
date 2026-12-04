/* =====================================================================
   10. LÓGICA Y SERIES: secuencias (números, letras, patrones) y retos de lógica
   Cada reto: cat, diff, q (enunciado), opts (4 opciones), a (respuesta, debe estar en opts),
   hint (pista) y exp (explicación).
   ===================================================================== */
window.LOGIC_DATA = [
  // ---------- SERIES DE NÚMEROS ----------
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
  { cat: "patrones", diff: "Medio", q: "⬆️ ➡️ ⬇️ ⬅️ ⬆️ ➡️ <b>?</b>", opts: ["⬆️", "➡️", "⬇️", "⬅️"], a: "⬇️", hint: "La flecha va girando.", exp: "Gira 90° en el sentido de las agujas del reloj: después de ➡️ va ⬇️." },
  { cat: "patrones", diff: "Medio", q: "🕐 🕒 🕔 🕖 <b>?</b>", opts: ["🕗", "🕘", "🕙", "🕚"], a: "🕘", hint: "¿Cuántas horas pasan entre reloj y reloj?", exp: "Avanza 2 horas cada vez: 1, 3, 5, 7 y 9 → 🕘." },
  { cat: "patrones", diff: "Medio", q: "♠️ ♥️ ♣️ ♦️ ♠️ ♥️ <b>?</b>", opts: ["♠️", "♥️", "♣️", "♦️"], a: "♣️", hint: "Son 4 que se repiten.", exp: "El ciclo ♠️♥️♣️♦️ se repite: toca ♣️." },
  { cat: "patrones", diff: "Medio", q: "🔺 (3 lados), 🟥 (4 lados), ⬟ (5 lados), <b>?</b>", opts: ["Círculo", "Hexágono", "Octógono", "Triángulo"], a: "Hexágono", hint: "Cuenta los lados.", exp: "Cada figura tiene un lado más: después del pentágono va el hexágono (6 lados)." },
  { cat: "patrones", diff: "Medio", q: "🎲 En un dado normal, las caras opuestas siempre suman lo mismo. ¿Qué número está en la cara opuesta al <b>2</b>?", opts: ["3", "4", "5", "6"], a: "5", hint: "1 está enfrente del 6.", exp: "Las caras opuestas suman 7: 7 − 2 = 5." },
  { cat: "patrones", diff: "Difícil", q: "🔵 · 🔵🔵 · 🔵🔵🔵🔵 · 🔵🔵🔵🔵🔵🔵🔵🔵 · <b>?</b> ¿cuántas bolas tendrá el siguiente grupo?", opts: ["10", "12", "16", "32"], a: "16", hint: "Compara cada grupo con el anterior.", exp: "Cada grupo tiene el doble que el anterior: 8 × 2 = 16." },
  { cat: "patrones", diff: "Difícil", q: "🐟 = 2, 🐟🐟🐱 = 9. ¿Cuánto vale 🐱🐱?", opts: ["5", "7", "10", "14"], a: "10", hint: "Primero averigua cuánto vale un gato.", exp: "Dos peces son 4, así que el gato vale 9 − 4 = 5. Dos gatos: 10." },
  { cat: "patrones", diff: "Difícil", q: "🍕 + 🍕 = 10 · 🍕 + 🍔 = 12 · 🍔 + 🍟 = 10. ¿Cuánto vale 🍟?", opts: ["3", "4", "5", "7"], a: "3", hint: "Ve de una en una, empezando por la pizza.", exp: "🍕 = 5, así que 🍔 = 7 y 🍟 = 10 − 7 = 3." },

  // ---------- RETOS DE LÓGICA ----------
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
  { cat: "logica", diff: "Difícil", q: "Tres interruptores fuera de una habitación cerrada encienden una bombilla dentro. Solo puedes entrar una vez. ¿Qué tienes que comprobar al entrar para saber cuál es?", opts: ["Solo si está encendida", "La luz y el calor de la bombilla", "Nada, es imposible", "El sonido"], a: "La luz y el calor de la bombilla", hint: "Una bombilla encendida también calienta.", exp: "Enciende el 1 unos minutos, apágalo, enciende el 2 y entra. Si está encendida es el 2, si está apagada y caliente es el 1, y si está fría es el 3." },
  // ---------- NUEVOS DIFÍCILES: SERIES DE NÚMEROS ----------
  { cat: "numeros", diff: "Difícil", q: "1, 2, 6, 15, 31, <b>?</b>", opts: ["47", "52", "56", "62"], a: "56", hint: "Mira las diferencias: 1, 4, 9, 16…", exp: "Las diferencias son los cuadrados 1, 4, 9, 16 y ahora 25: 31 + 25 = 56." },
  { cat: "numeros", diff: "Difícil", q: "2, 3, 10, 15, 26, 35, <b>?</b>", opts: ["48", "49", "50", "51"], a: "50", hint: "Compáralos con 1, 4, 9, 16, 25, 36…", exp: "Cuadrados alternando +1 y −1: 1+1, 4−1, 9+1, 16−1, 25+1, 36−1 y ahora 49+1 = 50." },
  { cat: "numeros", diff: "Difícil", q: "1, 2, 5, 14, 41, <b>?</b>", opts: ["82", "121", "122", "123"], a: "122", hint: "Multiplica y ajusta.", exp: "Cada número es el anterior × 3 − 1: 41 × 3 − 1 = 122." },
  { cat: "numeros", diff: "Difícil", q: "2, 12, 36, 80, 150, <b>?</b>", opts: ["216", "242", "252", "300"], a: "252", hint: "Combina cubos y cuadrados.", exp: "Cada término es n³ + n²: 6³ + 6² = 216 + 36 = 252." },
  { cat: "numeros", diff: "Difícil", q: "4, 9, 25, 49, 121, <b>?</b>", opts: ["144", "169", "196", "225"], a: "169", hint: "Son cuadrados, pero no de cualquier número.", exp: "Cuadrados de los números primos: 2², 3², 5², 7², 11² y ahora 13² = 169." },
  { cat: "numeros", diff: "Difícil", q: "3, 4, 7, 11, 18, 29, <b>?</b>", opts: ["40", "45", "47", "58"], a: "47", hint: "Se parece a Fibonacci.", exp: "Cada número es la suma de los dos anteriores (números de Lucas): 18 + 29 = 47." },
  { cat: "numeros", diff: "Difícil", q: "8, 12, 10, 15, 13, <b>?</b>", opts: ["11", "18", "19,5", "20"], a: "19,5", hint: "Dos operaciones que se alternan, una de ellas multiplica.", exp: "Se alterna × 1,5 y − 2: 13 × 1,5 = 19,5." },
  { cat: "numeros", diff: "Experto", q: "1, 4, 27, 256, <b>?</b>", opts: ["625", "1024", "3125", "3375"], a: "3125", hint: "1¹, 2²…", exp: "Cada número elevado a sí mismo: 1¹, 2², 3³, 4⁴ y ahora 5⁵ = 3125." },
  { cat: "numeros", diff: "Difícil", q: "6, 24, 60, 120, 210, <b>?</b>", opts: ["300", "330", "336", "343"], a: "336", hint: "1×2×3, 2×3×4…", exp: "Producto de tres números seguidos: 6 × 7 × 8 = 336." },
  { cat: "numeros", diff: "Experto", q: "1, 2, 4, 8, 16, 23, 28, 38, 49, <b>?</b>", opts: ["58", "62", "64", "98"], a: "62", hint: "Después del 16 ya no se duplica. Fíjate en las cifras del número.", exp: "A cada número se le suma la suma de sus cifras: 16 + 7 = 23, 23 + 5 = 28… 49 + 13 = 62." },
  { cat: "numeros", diff: "Difícil", q: "31, 28, 31, 30, 31, 30, <b>?</b>", opts: ["28", "29", "30", "31"], a: "31", hint: "Lo ves en el calendario.", exp: "Días de cada mes: enero 31, febrero 28, marzo 31, abril 30, mayo 31, junio 30 y julio 31." },
  { cat: "numeros", diff: "Experto", q: "2, 6, 30, 210, <b>?</b>", opts: ["1890", "2100", "2310", "2730"], a: "2310", hint: "2, 2×3, 2×3×5…", exp: "Se multiplica por los números primos seguidos: 210 × 11 = 2310." },
  { cat: "numeros", diff: "Difícil", q: "1, 8, 9, 64, 25, 216, <b>?</b>", opts: ["36", "49", "343", "512"], a: "49", hint: "Hay dos series mezcladas: una de cuadrados y otra de cubos.", exp: "En las posiciones impares van los cuadrados de los impares (1, 9, 25, 49) y en las pares los cubos de los pares (8, 64, 216). Toca 7² = 49." },
  { cat: "numeros", diff: "Difícil", q: "120, 99, 80, 63, 48, <b>?</b>", opts: ["33", "35", "36", "37"], a: "35", hint: "Piensa en 121, 100, 81…", exp: "Cuadrados menos 1, bajando: 11²−1, 10²−1… y ahora 6² − 1 = 35." },
  { cat: "numeros", diff: "Experto", q: "Plazas de un aparcamiento: 16, 06, 68, 88, <b>?</b>, 98", opts: ["78", "87", "89", "96"], a: "87", hint: "Gira el móvil.", exp: "Si lo miras del revés son 86, 87, 88, 89, 90, 91. La que falta es «L8», es decir, 87." },
  { cat: "numeros", diff: "Difícil", q: "2, 5, 11, 23, 47, <b>?</b>", opts: ["71", "94", "95", "96"], a: "95", hint: "Cada número es casi el doble del anterior.", exp: "Cada número es el anterior × 2 + 1: 47 × 2 + 1 = 95." },
  { cat: "numeros", diff: "Difícil", q: "1, 3, 7, 13, 21, 31, <b>?</b>", opts: ["41", "42", "43", "45"], a: "43", hint: "Mira las diferencias.", exp: "Se suma +2, +4, +6, +8, +10 y ahora +12: 31 + 12 = 43." },
  { cat: "numeros", diff: "Experto", q: "1, 3, 2, 5, 3, 7, 4, <b>?</b>", opts: ["5", "8", "9", "11"], a: "9", hint: "Separa las posiciones pares de las impares.", exp: "Dos series mezcladas: 1, 2, 3, 4… y 3, 5, 7, 9… Toca la segunda: 9." },

  // ---------- NUEVOS DIFÍCILES: SERIES DE LETRAS ----------
  { cat: "letras", diff: "Difícil", q: "B, E, J, Q, <b>?</b> &nbsp;<small>(alfabeto sin Ñ)</small>", opts: ["V", "X", "Y", "Z"], a: "Z", hint: "Convierte cada letra en su posición: B = 2, E = 5…", exp: "Las posiciones son 2, 5, 10, 17, es decir, n² + 1. La siguiente es 26, la Z." },
  { cat: "letras", diff: "Difícil", q: "Z, W, S, N, <b>?</b> &nbsp;<small>(alfabeto sin Ñ)</small>", opts: ["G", "H", "I", "J"], a: "H", hint: "Va hacia atrás y cada vez salta más.", exp: "Retrocede 3, 4, 5 y ahora 6: N (14) − 6 = 8, la H." },
  { cat: "letras", diff: "Difícil", q: "A, C, F, J, O, <b>?</b> &nbsp;<small>(alfabeto sin Ñ)</small>", opts: ["S", "T", "U", "V"], a: "U", hint: "Cuenta los saltos entre letras.", exp: "Saltos de +2, +3, +4, +5 y ahora +6: O (15) + 6 = 21, la U." },
  { cat: "letras", diff: "Difícil", q: "P, S, T, C, Q, S, <b>?</b>", opts: ["O", "N", "S", "D"], a: "S", hint: "Piensa en el podio y más allá.", exp: "Ordinales: primero, segundo, tercero, cuarto, quinto, sexto, séptimo." },
  { cat: "letras", diff: "Difícil", q: "N, D, E, F, M, <b>?</b>", opts: ["A", "J", "M", "S"], a: "A", hint: "Empieza a final de año.", exp: "Meses desde noviembre: noviembre, diciembre, enero, febrero, marzo, abril." },
  { cat: "letras", diff: "Experto", q: "U, D, T, C, C, S, S, O, N, <b>?</b>", opts: ["D", "O", "U", "C"], a: "D", hint: "Cuenta en voz alta.", exp: "Iniciales de uno, dos, tres… ocho, nueve y diez." },

  // ---------- NUEVOS DIFÍCILES: PATRONES ----------
  { cat: "patrones", diff: "Difícil", q: "🍎 + 🍎 + 🍎 = 30 · 🍌 + 🍌 + 🍎 = 18 · 🍌 − 🥥 = 2. ¿Cuánto vale 🥥 + 🍎 + 🍌?", opts: ["14", "16", "18", "20"], a: "16", hint: "Empieza por la manzana.", exp: "🍎 = 10, así que 🍌 = 4 y 🥥 = 2. 2 + 10 + 4 = 16." },
  { cat: "patrones", diff: "Difícil", q: "🕒 3:00 → 90° · 🕕 6:00 → 180° · 🕤 9:30 → <b>?</b> (ángulo menor entre las agujas)", opts: ["90°", "95°", "100°", "105°"], a: "105°", hint: "A las 9:30 la aguja de las horas no está en el 9.", exp: "La de los minutos está en el 6. La de las horas está a mitad entre el 9 y el 10: 3,5 horas × 30° = 105°." },
  { cat: "patrones", diff: "Difícil", q: "🪞 Ves en un espejo un reloj de agujas sin números que parece marcar las 2:30. ¿Qué hora es en realidad?", opts: ["2:30", "8:30", "9:30", "10:30"], a: "9:30", hint: "En el espejo la izquierda y la derecha se cambian.", exp: "La hora reflejada y la real suman 12:00: 12:00 − 2:30 = 9:30." },
  { cat: "patrones", diff: "Difícil", q: "🧊 Pintas por fuera un cubo de 3×3×3 y lo cortas en 27 cubitos. ¿Cuántos cubitos tienen exactamente 2 caras pintadas?", opts: ["6", "8", "12", "24"], a: "12", hint: "Esquinas, aristas, centros…", exp: "Los de 2 caras están en el centro de cada arista, y un cubo tiene 12 aristas." },
  { cat: "patrones", diff: "Experto", q: "🧊 Pintas por fuera un cubo de 4×4×4 y lo cortas en 64 cubitos. ¿Cuántos no tienen ninguna cara pintada?", opts: ["4", "8", "16", "27"], a: "8", hint: "Quita la capa de fuera.", exp: "Los de dentro forman un cubo de 2×2×2 = 8." },

  // ---------- NUEVOS DIFÍCILES: LÓGICA ----------
  { cat: "logica", diff: "Experto", q: "Concurso: hay 3 puertas y detrás de una hay un coche. Eliges una. El presentador, que sabe dónde está, abre otra que tiene una cabra y te deja cambiar. ¿Qué te conviene?", opts: ["Cambiar", "No cambiar", "Da igual (50 %)", "Depende de la puerta"], a: "Cambiar", hint: "¿Qué probabilidad había de acertar a la primera?", exp: "Problema de Monty Hall. Aciertas a la primera 1 de cada 3 veces; las otras 2 de cada 3 el coche está en la puerta que queda. Cambiando ganas 2/3 de las veces." },
  { cat: "logica", diff: "Experto", q: "¿Cuántas personas tiene que haber en una sala para que sea más probable que no que dos cumplan años el mismo día?", opts: ["23", "52", "183", "366"], a: "23", hint: "Cuenta parejas, no personas.", exp: "Con 23 personas hay 253 parejas posibles y la probabilidad ya pasa del 50 % (≈ 50,7 %)." },
  { cat: "logica", diff: "Difícil", q: "Tienes 8 bolas iguales; una pesa un poco más. Con una balanza de dos platos, ¿cuántas pesadas necesitas como mínimo para encontrarla seguro?", opts: ["2", "3", "4", "7"], a: "2", hint: "No las pongas a pares: haz tres grupos.", exp: "Pesa 3 contra 3. Si equilibran, está en las 2 restantes (una pesada más). Si no, está en el grupo que baja: pesa 1 contra 1 y, si equilibran, es la tercera." },
  { cat: "logica", diff: "Difícil", q: "Tienes una jarra de 3 L y otra de 5 L, y un grifo. ¿Cuántas operaciones (llenar, vaciar o pasar agua) necesitas como mínimo para tener exactamente 4 L?", opts: ["4", "5", "6", "8"], a: "6", hint: "Empieza llenando la de 5.", exp: "Llena la de 5, pásala a la de 3 (quedan 2), vacía la de 3, pasa los 2 L, llena la de 5 y complétala en la de 3 (le cabe 1). Quedan 4 L: 6 operaciones." },
  { cat: "logica", diff: "Difícil", q: "Tienes dos mechas que tardan 1 hora cada una en quemarse, pero no a ritmo constante. ¿Cómo mides 45 minutos?", opts: ["Cortarlas por la mitad", "Encender una por los dos extremos y la otra por uno; al acabarse la primera, encender el otro extremo de la segunda", "Encender las dos por un extremo a la vez", "No se puede"], a: "Encender una por los dos extremos y la otra por uno; al acabarse la primera, encender el otro extremo de la segunda", hint: "Encender una mecha por los dos lados hace que dure la mitad.", exp: "La primera dura 30 min. A la segunda le quedan 30 min; si la enciendes también por el otro extremo, dura 15 más. Total: 45." },
  { cat: "logica", diff: "Experto", q: "Antes de ayer tenía 25 años y el año que viene cumpliré 28. ¿Qué día es hoy?", opts: ["31 de diciembre", "1 de enero", "29 de febrero", "Es imposible"], a: "1 de enero", hint: "Mi cumpleaños es el 31 de diciembre.", exp: "Hoy es 1 de enero. Antes de ayer (30 dic) tenía 25, el 31 dic cumplí 26, este año cumpliré 27 y el que viene 28." },
  { cat: "logica", diff: "Difícil", q: "Un tren de 1 km de largo va a 60 km/h y entra en un túnel de 1 km. ¿Cuánto tarda en pasar entero?", opts: ["1 minuto", "1,5 minutos", "2 minutos", "3 minutos"], a: "2 minutos", hint: "La cola del tren también tiene que salir.", exp: "El morro recorre 1 km del túnel más 1 km de tren hasta que sale la cola: 2 km a 1 km por minuto = 2 minutos." },
  { cat: "logica", diff: "Difícil", q: "Vas a un sitio a 30 km/h y vuelves por el mismo camino a 60 km/h. ¿Cuál ha sido tu velocidad media?", opts: ["40 km/h", "45 km/h", "50 km/h", "Depende de la distancia"], a: "40 km/h", hint: "Pon una distancia concreta, por ejemplo 60 km.", exp: "60 km de ida son 2 h y 60 de vuelta 1 h: 120 km en 3 h = 40 km/h." },
  { cat: "logica", diff: "Experto", q: "En una estantería hay 2 tomos en orden. Cada uno tiene 4 cm de páginas y tapas de 0,5 cm. Una polilla perfora desde la primera página del tomo 1 hasta la última del tomo 2. ¿Cuánto recorre?", opts: ["1 cm", "5 cm", "8 cm", "9 cm"], a: "1 cm", hint: "Imagina cómo se colocan los libros en la estantería: ¿dónde queda la primera página del tomo 1?", exp: "Con los libros colocados, la primera página del tomo 1 queda pegada al tomo 2, y la última del tomo 2 pegada al tomo 1. Solo atraviesa las dos tapas: 1 cm." },
  { cat: "logica", diff: "Experto", q: "En una sala hay 100 personas y el 99 % son hombres. ¿Cuántos hombres tienen que salir para que sean el 98 %?", opts: ["1", "2", "49", "50"], a: "50", hint: "La única mujer tiene que pasar a ser el 2 %.", exp: "Si la mujer es el 2 %, en la sala hay 50 personas, así que tienen que salir 50 hombres." },
  { cat: "logica", diff: "Experto", q: "Tienes 100 kg de patatas con un 99 % de agua. Se secan hasta tener un 98 % de agua. ¿Cuánto pesan ahora?", opts: ["99 kg", "98 kg", "90 kg", "50 kg"], a: "50 kg", hint: "La parte seca no cambia: 1 kg.", exp: "La materia seca (1 kg) pasa a ser el 2 % del total, así que el total es 50 kg." },
  { cat: "logica", diff: "Difícil", q: "Tres cajas: «Manzanas», «Naranjas» y «Mezcla». TODAS las etiquetas están mal. Puedes sacar una sola fruta de una caja. ¿De cuál la sacas para acertar todas?", opts: ["Manzanas", "Naranjas", "Mezcla", "No se puede"], a: "Mezcla", hint: "¿Qué caja seguro que no está mezclada?", exp: "La de «Mezcla» tiene solo un tipo. Si sacas una manzana, es la de manzanas; la etiquetada «Naranjas» no puede ser naranjas, así que es la mezcla, y la otra son naranjas." },
  { cat: "logica", diff: "Difícil", q: "Dos padres y dos hijos van de pesca. Pescan 3 peces, uno cada uno, y nadie se queda sin pez. ¿Cómo es posible?", opts: ["Uno pescó dos", "Son abuelo, padre e hijo", "Uno no pescó", "Es imposible"], a: "Son abuelo, padre e hijo", hint: "Una persona puede ser padre e hijo a la vez.", exp: "Son 3 personas: el abuelo y el padre son los dos padres, y el padre y el nieto son los dos hijos." },
  { cat: "logica", diff: "Experto", q: "¿Cuántas veces se superponen las agujas de las horas y los minutos en 24 horas?", opts: ["22", "23", "24", "48"], a: "22", hint: "Entre las 11 y la 1 solo coinciden una vez.", exp: "Coinciden 11 veces cada 12 horas (cada 65 minutos y pico), así que 22 veces al día." },
  { cat: "logica", diff: "Experto", q: "¿En cuántos ceros termina 100! (1 × 2 × 3 × … × 100)?", opts: ["20", "21", "24", "25"], a: "24", hint: "Cada cero sale de un 2 × 5, y hay muchos más 2 que 5.", exp: "Hay 20 múltiplos de 5 y 4 de 25 (que dan un 5 extra): 20 + 4 = 24 ceros." },
  { cat: "logica", diff: "Difícil", q: "En la isla de veraces (siempre dicen la verdad) y mentirosos (siempre mienten), A dice: «Al menos uno de nosotros dos es mentiroso». ¿Qué son A y B?", opts: ["Los dos veraces", "Los dos mentirosos", "A veraz y B mentiroso", "A mentiroso y B veraz"], a: "A veraz y B mentiroso", hint: "¿Podría A ser mentiroso?", exp: "Si A mintiera, la frase sería falsa y ninguno mentiría, lo que es contradictorio. Así que A es veraz, y como dice la verdad, B es mentiroso." },
  { cat: "logica", diff: "Difícil", q: "En la isla de veraces y mentirosos, A dice: «Los dos somos mentirosos». ¿Qué son A y B?", opts: ["Los dos veraces", "Los dos mentirosos", "A veraz y B mentiroso", "A mentiroso y B veraz"], a: "A mentiroso y B veraz", hint: "Un veraz nunca diría que es mentiroso.", exp: "A no puede ser veraz (diría que es mentiroso), así que miente. Entonces es falso que los dos sean mentirosos: B es veraz." },
  { cat: "logica", diff: "Experto", q: "Hay dos puertas, una a la libertad y otra a la muerte, con dos guardianes: uno siempre miente y otro siempre dice la verdad, y no sabes cuál es cuál. Puedes hacer una pregunta a uno. ¿Cuál?", opts: ["«¿Eres el que miente?»", "«¿Qué puerta me diría el otro guardián que es la buena?» y elegir la contraria", "«¿Cuál es la puerta buena?»", "«¿Cuánto es 2 + 2?»"], a: "«¿Qué puerta me diría el otro guardián que es la buena?» y elegir la contraria", hint: "Haz que la mentira pase por los dos guardianes.", exp: "Le preguntes a quien le preguntes, la respuesta pasa una vez por el mentiroso, así que siempre señala la puerta mala. Eliges la otra." },
  { cat: "logica", diff: "Experto", q: "Tienes 25 caballos y una pista con 5 calles, sin cronómetro: solo sabes el orden de llegada en cada carrera. ¿Cuántas carreras necesitas como mínimo para saber cuáles son los 3 más rápidos?", opts: ["5", "6", "7", "10"], a: "7", hint: "5 carreras de grupos, una de ganadores… y una más.", exp: "5 carreras para los grupos y 1 con los 5 ganadores. Solo pueden estar en el top 3 cinco caballos concretos (2.º y 3.º del grupo del campeón, 1.º y 2.º del grupo del segundo, y el tercero). Una 7.ª carrera con ellos lo resuelve." },
  { cat: "logica", diff: "Experto", q: "100 taquillas cerradas. La persona 1 abre todas; la 2 cambia cada 2.ª (la cierra si está abierta y al revés); la 3, cada 3.ª… hasta la persona 100. ¿Cuántas quedan abiertas?", opts: ["0", "10", "50", "100"], a: "10", hint: "Una taquilla cambia una vez por cada divisor de su número.", exp: "Solo quedan abiertas las que tienen un número impar de divisores: los cuadrados perfectos (1, 4, 9… 100). Son 10." },
  { cat: "logica", diff: "Difícil", q: "Subes una escalera de 10 escalones de uno en uno o de dos en dos. ¿De cuántas formas distintas puedes subirla?", opts: ["20", "55", "89", "1024"], a: "89", hint: "Para llegar al escalón n vienes del n−1 o del n−2.", exp: "Las formas siguen Fibonacci: 1, 2, 3, 5, 8, 13, 21, 34, 55, 89." },
  { cat: "logica", diff: "Difícil", q: "En una reunión de 10 personas, cada una da la mano una vez a todas las demás. ¿Cuántos apretones hay?", opts: ["45", "50", "90", "100"], a: "45", hint: "Cada apretón es entre dos personas.", exp: "10 × 9 / 2 = 45." },
  { cat: "logica", diff: "Difícil", q: "Una tableta de chocolate de 4 × 8 cuadritos. Cada corte parte UN trozo en dos. ¿Cuántos cortes necesitas como mínimo para tener todos los cuadritos sueltos?", opts: ["11", "24", "31", "32"], a: "31", hint: "Cada corte añade exactamente un trozo.", exp: "Empiezas con 1 trozo y quieres 32, y cada corte suma uno: 31 cortes, los hagas como los hagas." },
  { cat: "logica", diff: "Difícil", q: "En un torneo de tenis eliminatorio hay 100 jugadores (con pases directos si hace falta). ¿Cuántos partidos se juegan en total?", opts: ["50", "64", "99", "100"], a: "99", hint: "Cuenta los eliminados.", exp: "Cada partido elimina a un jugador y tienen que caer 99 para que quede el campeón: 99 partidos." },
  { cat: "logica", diff: "Difícil", q: "Un hombre mira un retrato y dice: «No tengo hermanos ni hermanas, pero el padre de ese hombre es el hijo de mi padre». ¿Quién es el del retrato?", opts: ["Él mismo", "Su padre", "Su hijo", "Su sobrino"], a: "Su hijo", hint: "¿Quién es «el hijo de mi padre» si no tiene hermanos?", exp: "«El hijo de mi padre» es él mismo, así que el padre del retratado es él: es su hijo." },
  { cat: "logica", diff: "Experto", q: "Lanzas dos monedas y te dicen que al menos una ha salido cara. ¿Qué probabilidad hay de que hayan salido dos caras?", opts: ["1/4", "1/3", "1/2", "2/3"], a: "1/3", hint: "Escribe los casos posibles: CC, CX, XC, XX.", exp: "Quitando XX quedan 3 casos igual de probables (CC, CX, XC) y solo uno es doble cara: 1/3." },
  { cat: "logica", diff: "Difícil", q: "Ana, Bea y Carla tienen un gato, un perro y un pez, una mascota cada una. Carla no tiene ni el gato ni el perro, y Ana no tiene el gato. ¿Quién tiene el perro?", opts: ["Ana", "Bea", "Carla", "No se puede saber"], a: "Ana", hint: "Empieza por Carla.", exp: "Carla tiene el pez. Ana no tiene el gato, así que tiene el perro, y Bea el gato." }
];

/* Generador de series de números aleatorias (categoría «Infinitas») */
window.LogicGen = {
  rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); },
  fmtSeq(arr) { return arr.join(", ") + ", <b>?</b>"; },
  makeOpts(ans, extra) {
    const set = new Set([ans]);
    const cands = [...extra, ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10];
    for (const c of cands) { if (set.size >= 4) break; if (Number.isFinite(c) && c !== ans) set.add(c); }
    return [...set].slice(0, 4).map(String);
  },
  types: [
    () => { const st = LogicGen.rnd(1, 4), k = LogicGen.rnd(-4, 6);
      const s = [0, 1, 2, 3, 4].map(i => (st + i) ** 3 + k), n = st + 5, ans = n ** 3 + k;
      return { diff: "Difícil", s, ans, extra: [ans + 1, s[4] + 2 * (s[4] - s[3]) - (s[3] - s[2])], hint: "Compáralos con los cubos 1, 8, 27, 64, 125…", exp: `Cada número es un cubo${k === 0 ? "" : (k > 0 ? " más " + k : " menos " + (-k))}: ${n}³${k === 0 ? "" : (k > 0 ? " + " + k : " − " + (-k))} = ${ans}.` }; },
    () => { const a = LogicGen.rnd(1, 15), d = LogicGen.rnd(1, 4);
      const s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] + d * 2 ** (i - 1)); const ans = s[5] + d * 32;
      return { diff: "Difícil", s, ans, extra: [s[5] + d * 16 + d * 8, s[5] * 2], hint: "Mira las diferencias entre números seguidos.", exp: `Las diferencias se duplican: +${d}, +${2 * d}, +${4 * d}… y ahora +${32 * d}: ${s[5]} + ${32 * d} = ${ans}.` }; },
    () => { const a = LogicGen.rnd(1, 6), r = LogicGen.rnd(2, 3), c = LogicGen.rnd(1, 5);
      const s = [a]; for (let i = 1; i < 6; i++) s.push(i % 2 ? s[i - 1] * r : s[i - 1] + c); const ans = s[5] + c;
      return { diff: "Difícil", s, ans, extra: [s[5] * r, s[5] + c + 1], hint: "Dos operaciones que se alternan: una multiplica y otra suma.", exp: `Se alterna × ${r} y + ${c}. Ahora toca sumar: ${s[5]} + ${c} = ${ans}.` }; },
    () => { const a = LogicGen.rnd(0, 3), b = LogicGen.rnd(1, 3), c = LogicGen.rnd(1, 4);
      const s = [a, b, c]; for (let i = 3; i < 7; i++) s.push(s[i - 1] + s[i - 2] + s[i - 3]); const ans = s[4] + s[5] + s[6];
      return { diff: "Experto", s, ans, extra: [s[5] + s[6], ans - s[4] + s[3]], hint: "Mira los TRES números anteriores.", exp: `Cada número es la suma de los tres anteriores: ${s[4]} + ${s[5]} + ${s[6]} = ${ans}.` }; },
    () => { const a = LogicGen.rnd(5, 30), p = LogicGen.rnd(3, 9), q = LogicGen.rnd(1, p - 1);
      const s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] + (i % 2 ? p : -q)); const ans = s[5] - q;
      return { diff: "Medio", s, ans, extra: [s[5] + p, s[5] + p - q], hint: "Son dos operaciones que se alternan.", exp: `Se alterna +${p} y −${q}. Ahora toca restar: ${s[5]} − ${q} = ${ans}.` }; },
    () => { const a = LogicGen.rnd(1, 9), d1 = LogicGen.rnd(2, 6), b = LogicGen.rnd(20, 60), d2 = LogicGen.rnd(2, 8);
      const s = []; for (let i = 0; i < 6; i++) s.push(i % 2 ? b - d2 * ((i - 1) / 2) : a + d1 * (i / 2)); const ans = a + d1 * 3;
      return { diff: "Difícil", s, ans, extra: [s[5] - d2, ans + d1], hint: "Hay dos series mezcladas.", exp: `En las posiciones impares se suma ${d1} (${a}, ${a + d1}, ${a + 2 * d1}…) y en las pares se resta ${d2}. Toca la impar: ${ans}.` }; },
    () => { const st = LogicGen.rnd(1, 6), k = LogicGen.rnd(-3, 5);
      const s = [0, 1, 2, 3, 4].map(i => (st + i) ** 2 + k), n = st + 5, ans = n * n + k;
      return { diff: "Medio", s, ans, extra: [ans + 2, ans - 2 * n + 1 + (s[4] - s[3])], hint: "Compáralos con los cuadrados 1, 4, 9, 16, 25…", exp: `Cada número es un cuadrado${k === 0 ? "" : (k > 0 ? " más " + k : " menos " + (-k))}: ${n}²${k === 0 ? "" : (k > 0 ? " + " + k : " − " + (-k))} = ${ans}.` }; },
    () => { const a = LogicGen.rnd(1, 6), b = LogicGen.rnd(1, 8);
      const s = [a, b]; for (let i = 2; i < 6; i++) s.push(s[i - 1] + s[i - 2]); const ans = s[4] + s[5];
      return { diff: "Medio", s, ans, extra: [s[5] + (s[5] - s[4]), s[5] * 2], hint: "Mira los dos números anteriores.", exp: `Cada número es la suma de los dos anteriores: ${s[4]} + ${s[5]} = ${ans}.` }; },
    () => { const a = LogicGen.rnd(1, 20), d = LogicGen.rnd(1, 5), inc = LogicGen.rnd(1, 4);
      const s = [a]; for (let i = 1; i < 6; i++) s.push(s[i - 1] + d + inc * (i - 1)); const last = d + inc * 5, ans = s[5] + last;
      return { diff: "Medio", s, ans, extra: [s[5] + last - inc, s[5] + last + inc], hint: "Mira las diferencias entre números seguidos.", exp: `Lo que se suma crece de ${inc} en ${inc}: +${d}, +${d + inc}, +${d + 2 * inc}… y ahora +${last}: ${s[5]} + ${last} = ${ans}.` }; },
    () => { const a = LogicGen.rnd(1, 5), r = LogicGen.rnd(2, 3), c = LogicGen.rnd(1, 4) * (Math.random() < 0.4 ? -1 : 1);
      const s = [a]; for (let i = 1; i < 5; i++) s.push(s[i - 1] * r + c); const ans = s[4] * r + c;
      if (s.some(x => x <= 0) || s[1] === s[0]) return null;
      return { diff: "Difícil", s, ans, extra: [s[4] * r, s[4] * r + 2 * c], hint: "Se multiplica y luego se suma o se resta algo.", exp: `Cada número es el anterior × ${r} ${c > 0 ? "+ " + c : "− " + (-c)}: ${s[4]} × ${r} ${c > 0 ? "+ " + c : "− " + (-c)} = ${ans}.` }; }
  ],
  make() {
    let g = null;
    while (!g) g = this.types[this.rnd(0, this.types.length - 1)]();
    return { cat: "infinitas", diff: g.diff, q: this.fmtSeq(g.s), opts: this.makeOpts(g.ans, g.extra), a: String(g.ans), hint: g.hint, exp: g.exp, gen: true };
  }
};

const Logic = {
  CATS: { all: "Todas", numeros: "Números", letras: "Letras", patrones: "Patrones", logica: "Lógica", infinitas: "Series infinitas" },
  cat: "all",
  mode: "solo",
  streak: 0,
  bestStreakGame: 0,
  roundSize: 10,
  deck: [],
  idx: 0,
  answered: false,
  hintUsed: false,
  scores: {},
  teamScore: 0,
  turn: 0,
  puerta: false,

  init() {
    if (this.reloj) this.reloj.parar();
    this.mode = Ajustes.get("logic", "mode") || "solo";
    this.roundSize = parseInt(Ajustes.get("logic", "size"), 10) || 10;
    this.show("setup");
    this.renderCats();
    this.renderRecord();
  },

  // Partida a medias: se sigue por el reto siguiente al último contestado
  snapshot() {
    if (this.part !== "play") return null;
    const idx = this.answered ? this.idx + 1 : this.idx;
    if (idx >= this.deck.length) return null;
    return { deck: this.deck, idx, streak: this.streak, bestStreakGame: this.bestStreakGame, teamScore: this.teamScore,
             turn: this.answered ? this.turn + 1 : this.turn, scores: this.scores, mode: this.mode, cat: this.cat, roundSize: this.roundSize };
  },

  restore(s) {
    Object.assign(this, s);
    this.show("play");
    this.render();
  },

  show(part) {
    this.part = part;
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
      const n = k === "all" ? LOGIC_DATA.length : k === "infinitas" ? "∞" : LOGIC_DATA.filter(r => r.cat === k).length;
      const b = document.createElement("button");
      b.className = "logic-chip" + (k === this.cat ? " on" : "");
      b.textContent = `${label} · ${n}`;
      b.onclick = () => { window.sound.playClick(); this.cat = k; this.renderCats(); this.renderRecord(); };
      box.appendChild(b);
    });
  },

  recordKey() { return `logic_record_${this.mode === "turnos" ? "equipo" : this.mode}_${this.cat}_${this.roundSize}`; },

  store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  },

  getSeen() { try { return new Set(JSON.parse(this.store("logic_seen") || "[]")); } catch (e) { return new Set(); } },

  renderRecord() {
    const el = document.getElementById("logic-record");
    if (!el) return;
    if (this.mode === "turnos") { el.innerHTML = ""; return; }
    const rec = this.store(this.recordKey());
    const best = this.store("logic_best_streak");
    const seen = this.getSeen().size;
    const who = this.mode === "solo" ? "Tu récord" : "Récord del equipo";
    el.innerHTML = [
      rec ? `${who} (${this.CATS[this.cat]}, ${this.roundSize} retos): <b>${rec} pts</b>` : `${who}: todavía sin partidas en esta modalidad`,
      best ? `Mejor racha: <b>${best}</b> seguidos` : "",
      `Retos vistos: ${Math.min(seen, LOGIC_DATA.length)} / ${LOGIC_DATA.length}${seen ? ' · <a href="#" onclick="Logic.resetSeen();return false;">empezar de cero</a>' : ""}`
    ].filter(Boolean).join("<br>");
  },

  resetSeen() { this.store("logic_seen", "[]"); window.sound.playClick(); this.renderRecord(); },

  setOption(key, val) {
    this[key] = key === "roundSize" ? parseInt(val, 10) : val;
    this.renderRecord();
  },

  alCambiarAjustes(key, val) {
    if (key === "mode" && this.part !== "play") { this.setOption("mode", val); this.preguntarJugadores(); }
    if (key === "size" && this.part !== "play") this.setOption("roundSize", val);
    if (key === "timer" && this.part === "play" && !this.answered && !this.puerta) Reloj.opcional(this, "logic", document.getElementById("logic-reloj"), "");
  },

  // Al pasar de «Solo» a un modo con varios jugadores se pregunta quién juega, igual que al abrir el juego
  preguntarJugadores() {
    if (!window.Jugadores) return;
    if (!App.usaJugadores("logic")) { if (App.enPartida) App.salirPartida(); return; }
    if (App.enPartida) return;
    App.salirPartida();
    Jugadores.quien("logic", lista => App.comenzar("logic", lista));
  },

  // Se acaba el tiempo de la pregunta: cuenta como fallo
  _relojFin() { if (this.part === "play" && !this.answered && !this.puerta) this.answer(null, null); },

  start() {
    window.sound.playClick();
    if (this.cat === "infinitas") {
      this.deck = Array.from({ length: this.roundSize }, () => LogicGen.make());
    } else {
      const pool = this.cat === "all" ? [...LOGIC_DATA] : LOGIC_DATA.filter(r => r.cat === this.cat);
      let seen = this.getSeen();
      let fresh = pool.filter(r => !seen.has(r.q));
      if (!fresh.length) { // ya los has visto todos: se empieza de nuevo
        pool.forEach(r => seen.delete(r.q));
        this.store("logic_seen", JSON.stringify([...seen]));
        fresh = [...pool];
      }
      const old = pool.filter(r => !fresh.includes(r));
      this.deck = [...App.shuffle(fresh), ...App.shuffle(old)].slice(0, Math.min(this.roundSize, pool.length));
      // En «Todas», si faltan retos, se completa con series infinitas
      if (this.cat === "all") while (this.deck.length < this.roundSize) this.deck.push(LogicGen.make());
    }
    this.streak = 0;
    this.bestStreakGame = 0;
    this.idx = 0;
    this.teamScore = 0;
    this.turn = 0;
    this.scores = {};
    this.puerta = false;
    App.friends.forEach(f => { this.scores[f] = 0; });
    this.show("play");
    this.render();
  },

  currentPlayer() { return App.friends[this.turn % App.friends.length]; },

  renderStatus() {
    const el = document.getElementById("logic-turn");
    if (this.mode === "turnos") el.textContent = `Responde ${this.currentPlayer()}`;
    else el.textContent = `${this.fmt(this.teamScore)} pts${this.streak >= 2 ? ` · racha de ${this.streak}` : ""}`;
  },

  render() {
    const r = this.deck[this.idx];
    this.answered = false;
    this.hintUsed = false;
    document.getElementById("logic-progress").textContent = `${this.idx + 1} / ${this.deck.length}`;
    document.getElementById("logic-progress-bar").style.width = `${(this.idx / this.deck.length) * 100}%`;
    document.getElementById("logic-cat").textContent = this.CATS[r.cat];
    document.getElementById("logic-diff").textContent = r.diff;
    document.getElementById("logic-diff").dataset.diff = r.diff;
    this.renderStatus();
    const qEl = document.getElementById("logic-q");
    // Por turnos: antes de cada reto, pantalla para pasar el móvil; el reto no está en la página hasta pulsar el botón
    if (this.mode === "turnos") return this.pintarPuerta();
    this.mostrarReto();
  },

  pintarPuerta() {
    this.puerta = true;
    if (this.reloj) this.reloj.parar();
    const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const nombre = this.currentPlayer();
    const q = document.getElementById("logic-q");
    q.innerHTML = "";
    q.classList.remove("long");
    document.getElementById("logic-opts").innerHTML = "";
    document.getElementById("logic-hint").style.display = "none";
    document.getElementById("logic-hint-btn").style.display = "none";
    document.getElementById("logic-feedback").style.display = "none";
    document.getElementById("logic-next").style.display = "none";
    const rel = document.getElementById("logic-reloj");
    if (rel) rel.hidden = true;
    const g = document.getElementById("logic-gate");
    g.innerHTML = `${App.ficha(nombre, { tam: "l" })}
      <h3 class="logic-gate-title">Le toca a ${esc(nombre)}. Pásale el móvil</h3>
      <button type="button" class="btn btn-primary logic-gate-btn" onclick="Logic.verReto()">Soy ${esc(nombre)}: ver el reto</button>`;
    g.hidden = false;
  },

  verReto() {
    if (!this.puerta) return;
    window.sound.playClick();
    this.mostrarReto();
  },

  mostrarReto() {
    const r = this.deck[this.idx];
    this.puerta = false;
    const g = document.getElementById("logic-gate");
    if (g) { g.hidden = true; g.innerHTML = ""; }
    const qEl = document.getElementById("logic-q");
    qEl.innerHTML = r.q;
    qEl.classList.toggle("long", r.q.length > 110);
    const hintEl = document.getElementById("logic-hint");
    hintEl.style.display = "none";
    hintEl.textContent = `Pista: ${r.hint}`;
    const hintBtn = document.getElementById("logic-hint-btn");
    hintBtn.style.display = "block";
    hintBtn.disabled = false;
    document.getElementById("logic-feedback").style.display = "none";
    document.getElementById("logic-next").style.display = "none";

    const opts = App.shuffle([...r.opts]);
    const box = document.getElementById("logic-opts");
    box.innerHTML = "";
    box.classList.toggle("long", opts.some(o => o.length > 16));
    opts.forEach(o => {
      const b = document.createElement("button");
      b.className = "logic-opt";
      b.textContent = o;
      b.onclick = () => this.answer(o, b);
      box.appendChild(b);
    });
    Reloj.opcional(this, "logic", document.getElementById("logic-reloj"), "");
  },

  showHint() {
    if (this.answered || this.hintUsed || this.puerta) return;
    window.sound.playClick();
    this.hintUsed = true;
    document.getElementById("logic-hint").style.display = "block";
    document.getElementById("logic-hint-btn").disabled = true;
  },

  fmt(n) { return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ","); },

  answer(choice, btn) {
    if (this.answered || this.puerta) return;
    this.answered = true;
    if (this.reloj) this.reloj.parar();
    const r = this.deck[this.idx];
    const ok = choice === r.a;
    const pts = ok ? (this.hintUsed ? 0.5 : 1) : 0;
    if (this.mode === "turnos") this.scores[this.currentPlayer()] += pts;
    else this.teamScore += pts;

    document.querySelectorAll("#logic-opts .logic-opt").forEach(b => {
      b.disabled = true;
      if (b.textContent === r.a) b.classList.add("ok");
    });
    if (!ok && btn) btn.classList.add("ko");

    if (ok) { window.sound.playCorrect(); if (navigator.vibrate) navigator.vibrate(50); }
    else { window.sound.playBuzzer(); if (navigator.vibrate) navigator.vibrate([90, 40, 90]); }

    const fb = document.getElementById("logic-feedback");
    fb.className = "logic-feedback " + (ok ? "ok" : "ko");
    fb.innerHTML = `<div class="logic-fb-title">${ok ? (this.hintUsed ? "¡Correcto! (+0,5 con pista)" : "¡Correcto! +1") : choice === null ? `Se acabó el tiempo. Era: ${r.a}` : `Era: ${r.a}`}</div><div>${r.exp}</div>`;
    fb.style.display = "block";
    document.getElementById("logic-hint-btn").style.display = "none";

    const next = document.getElementById("logic-next");
    next.textContent = this.idx + 1 >= this.deck.length ? "Ver resultado" : "Siguiente reto →";
    next.style.display = "block";
    // racha y retos vistos
    this.streak = ok ? this.streak + 1 : 0;
    this.bestStreakGame = Math.max(this.bestStreakGame, this.streak);
    if (this.mode !== "turnos") {
      const best = parseInt(this.store("logic_best_streak"), 10) || 0;
      if (this.streak > best) this.store("logic_best_streak", String(this.streak));
    }
    if (!r.gen) { const seen = this.getSeen(); seen.add(r.q); this.store("logic_seen", JSON.stringify([...seen])); }
    this.renderStatus();
  },

  next() {
    window.sound.playClick();
    this.idx++;
    this.turn++;
    if (this.idx >= this.deck.length) return this.finish();
    this.render();
  },

  finish() {
    if (this.reloj) this.reloj.parar();
    window.sound.playFanfare();
    const body = document.getElementById("logic-result-body");
    const total = this.deck.length;
    if (this.mode === "turnos") {
      const ranking = Object.entries(this.scores).sort((a, b) => b[1] - a[1]);
      const best = ranking.length ? ranking[0][1] : 0;
      if (best > 0 && window.Liga) Liga.award("logic", ranking.filter(r => r[1] === best).map(r => r[0]), 2, `${this.fmt(best)} puntos en Lógica`);
      body.innerHTML = ranking.map(([name, s], i) => `
        <div class="logic-rank${i === 0 && s > 0 ? " top" : ""}">
          <span>${i + 1}. ${name}</span><strong>${this.fmt(s)} pts</strong>
        </div>`).join("");
    } else {
      const rec = parseFloat((this.store(this.recordKey()) || "0").replace(",", ".")) || 0;
      const isRecord = this.teamScore > rec;
      if (isRecord) this.store(this.recordKey(), this.fmt(this.teamScore));
      const pct = this.teamScore / total;
      const solo = this.mode === "solo";
      const msg = pct >= 0.9 ? (solo ? "¡Cerebro de élite!" : "¡Cerebros de élite!") : pct >= 0.6 ? (solo ? "¡Muy bien!" : "¡Muy bien, equipo!") : pct >= 0.3 ? "No está mal. ¿Revancha?" : "Hoy el cerebro está de vacaciones.";
      const stampBox = document.getElementById("logic-result-stamp");
      stampBox.replaceChildren();
      clearTimeout(this._stampTimer);
      this._stampTimer = setTimeout(() => App.stamp(stampBox, isRecord ? "Récord" : pct >= 0.6 ? "Aprobado" : "Revancha",
        { tone: isRecord || pct >= 0.6 ? "ok" : "bad" }), 700);
      body.innerHTML = `
        <div class="logic-big">${this.fmt(this.teamScore)} <span>/ ${total}</span></div>
        <p class="logic-msg">${msg}</p>
        ${this.bestStreakGame >= 2 ? `<p class="logic-msg">Mejor racha: ${this.bestStreakGame} seguidos</p>` : ""}
        ${isRecord ? `<p class="logic-new-record">¡Nuevo récord!${rec ? ` (antes ${this.fmt(rec)})` : ""}</p>` : `<p class="logic-msg" style="color:var(--text-muted)">Récord: ${this.fmt(rec)} pts</p>`}`;
    }
    document.getElementById("logic-progress-bar").style.width = "100%";
    this.show("result");
  }
};
