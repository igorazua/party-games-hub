// Prueba sin navegador de «¿Quién es más probable que…?»: ningún voto aparece antes de su puerta,
// el recuento, los empates y el retomar una partida. Uso: node scripts/prueba-masprobable.js
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../app.js", "utf8");
const code = src.slice(src.indexOf("const MostLikely = {"), src.indexOf("const Smart10 = {"));
const els = {};
const el = id => els[id] || (els[id] = { id, innerHTML: "", textContent: "", style: {}, dataset: {}, value: "", hidden: false, disabled: false,
  classList: { add() {}, remove() {}, toggle() {} }, querySelector: () => null, offsetWidth: 0 });
const cfg = { modo: "senalando", cuenta: 3 };
const dialogos = { confirmar: true, textos: [] };
const ctx = {
  document: { getElementById: el },
  window: { sound: new Proxy({}, { get: () => () => {} }), matchMedia: () => ({ matches: false }) },
  navigator: {}, App: { friends: ["Igor", "Ana", "Luis", "Marta"], ficha: n => n, persist() {} },
  Memo: { order: (k, pool) => [...pool], mark() {}, count: () => 0 },
  GAMES_DATA: { mostlikely: [
    { text: "¿Quién es más probable que pierda el vuelo?", cat: "viaje" },
    { text: "¿Quién es más probable que acabe cantando en el karaoke?", cat: "fiesta" },
    { text: "¿Quién es más probable que llegue tarde?", cat: "amigos" }
  ] },
  Ajustes: { get: (g, k) => cfg[k], set: (g, k, v) => { cfg[k] = v; } },
  Dialogo: {
    aviso: o => { dialogos.textos.push(o.titulo); return Promise.resolve(); },
    confirmar: o => { dialogos.textos.push(o.titulo); return Promise.resolve(dialogos.confirmar); }
  }
};
const ML = new Function(...Object.keys(ctx), code + "\nreturn MostLikely;")(...Object.values(ctx));

let fallos = 0;
const main = () => els["ml-main"].innerHTML;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };
const Q = "pierda el vuelo";
const NOMBRES = ["Igor", "Ana", "Luis", "Marta"];
// Un voto "pendiente de elegir" no deja rastro: ni botón marcado ni la palabra «votó»
const sinMarcas = m => ok(!/ml-op sel/.test(main()) && !/aria-pressed="true"/.test(main()) && !/votó/i.test(main()), m);

(async () => {
  // --- Inicio ---
  ML.init();
  ok(ML.fase === "pregunta" && main().includes("ml-text"), "init deja la pregunta en pantalla");
  ok(/señalad/.test(main()) && !/Votar en secreto/.test(main()), "modo Señalando por defecto: cuenta atrás, sin voto secreto");
  ML.setModo("secreto");
  ok(cfg.modo === "secreto" && /Votar en secreto/.test(main()) && !/señalad/.test(main()), "el modo se cambia en la pantalla y se guarda en los ajustes");
  ML.setModo("senalando"); ML.setModo("secreto");

  // --- Votación en secreto: puerta antes de cada voto ---
  ML.show(ctx.GAMES_DATA.mostlikely[0]);
  ML.empezarSecreto();
  const votos = { Igor: "Ana", Ana: "Ana", Luis: "Marta", Marta: "Ana" };
  for (let i = 0; i < NOMBRES.length; i++) {
    const n = NOMBRES[i];
    ok(ML.fase === "pasar", `puerta antes del voto ${i + 1}`);
    ok(new RegExp(`Móvil para ${n}`).test(main()), `la puerta dice «Móvil para ${n}» (orden de la mesa)`);
    ok(!main().includes(Q), `puerta de ${n}: la pregunta no se ve`);
    NOMBRES.filter(x => x !== n).forEach(x => ok(!main().includes(x), `puerta de ${n}: no sale el nombre de ${x}`));
    sinMarcas(`puerta de ${n}: ningún voto marcado`);
    ML.verVoto();
    ok(ML.fase === "votar" && main().includes(Q), `${n} toca «Soy ${n}» y ve la pregunta`);
    ok(NOMBRES.every(x => main().includes(x)), `${n} ve la lista completa, también a sí mismo`);
    sinMarcas(`${n}: empieza sin ningún voto marcado`);
    ok(/disabled[^>]*onclick="MostLikely.guardarVoto/.test(main()) || /<button class="btn btn-primary ml-btn" disabled/.test(main()), `${n}: «Votar y tapar» desactivado sin elegir`);
    ML.guardarVoto();
    ok(ML.fase === "votar" && ML.ronda.turno === i, `${n}: sin elegir no avanza`);
    ML.elegir(NOMBRES.indexOf(votos[n]));
    ok((main().match(/ml-op sel/g) || []).length === 1, `${n}: solo hay un voto marcado`);
    ML.guardarVoto();
  }

  // --- Resultado ---
  ok(ML.fase === "resultado", "tras el último voto sale el resultado");
  ok(/Gana Ana con 3 votos/.test(main()), "Gana Ana con 3 votos");
  ok(main().indexOf("Ana") < main().indexOf("Marta") && main().indexOf("Marta") < main().indexOf("Igor"), "orden de más a menos votos");
  ok(/1 voto</.test(main()) && /0 votos</.test(main()), "cada uno con su número de votos (1 voto, 0 votos)");
  ok(!/votó/i.test(main().replace("¿Quién votó a quién?", "")) && !/ml-lista-votos/.test(main()), "el resultado no dice quién votó a quién");
  ok(/ml-barra gana/.test(main()), "el ganador va destacado");
  ok(ML.victorias.Ana === 1 && !ML.victorias.Igor, "el marcador de la sesión suma una a Ana");

  // --- «¿Quién votó a quién?» pide confirmación ---
  dialogos.confirmar = false;
  await ML.verQuienVoto();
  ok(ML.fase === "resultado" && /Revelar/.test(dialogos.textos.join("|")), "al decir que no, sigue sin revelarse");
  dialogos.confirmar = true;
  await ML.verQuienVoto();
  ok(ML.fase === "quien" && /Igor<\/span><span[^>]*>votó a<\/span><strong>Ana/.test(main()), "con confirmación se enseña quién votó a quién");
  ML.ir("resultado");

  // --- Empate ---
  ML.nextCard();
  ML.setModo("secreto");
  ML.empezarSecreto();
  const v2 = { Igor: "Ana", Ana: "Igor", Luis: "Ana", Marta: "Igor" };
  for (const n of NOMBRES) { ML.verVoto(); ML.elegir(NOMBRES.indexOf(v2[n])); ML.guardarVoto(); }
  ok(/Empate entre Igor y Ana con 2 votos cada uno/.test(main()), "con empate se dice «Empate entre Igor y Ana…»");
  ok(ML.victorias.Ana === 2 && ML.victorias.Igor === 1, "en un empate suman todos los empatados");
  const r3 = ML.recuento({ a: "A", b: "B", c: "C" }, ["A", "B", "C"]);
  ok(ML.veredicto(r3.ganadores, r3.max) === "Empate entre A, B y C con 1 voto cada uno", "empate a tres: «A, B y C»");
  const r0 = ML.recuento({}, ["A", "B"]);
  ok(r0.ganadores.length === 0, "sin votos no gana nadie");

  // --- Resumen ---
  ML.verResumen();
  ok(ML.fase === "resumen" && /2 veces/.test(main()) && /1 vez</.test(main()), "el resumen cuenta las veces que ha ganado cada uno");
  ML.cerrarResumen();
  ok(ML.fase === "resultado", "cerrar el resumen vuelve a donde estabas");

  // --- Retomar: siempre en una puerta, nunca en un voto ajeno ---
  ML.nextCard();
  ML.empezarSecreto();
  ML.verVoto(); ML.elegir(1); ML.guardarVoto();           // vota Igor
  ML.verVoto(); ML.elegir(2);                              // Ana a medias, sin guardar
  ok(ML.fase === "votar", "(partida a medias) Ana está votando");
  const snap = JSON.parse(JSON.stringify(ML.snapshot()));
  ok(!JSON.stringify(snap).includes('"eleccion"'), "el voto sin guardar no entra en la partida guardada");
  ML.restore(snap);
  ok(ML.fase === "pasar" && /Móvil para Ana/.test(main()), "al retomar vuelve a la puerta de Ana");
  sinMarcas("al retomar no hay ningún voto marcado");
  ok(!main().includes(Q), "al retomar la puerta no enseña la pregunta");
  ok(ML.victorias.Ana === 2, "el marcador de la sesión se conserva al retomar");
  for (const f of ["votar", "quien", "apuntar", "resumen"]) {
    const s = JSON.parse(JSON.stringify(ML.snapshot())); s.fase = f; ML.restore(s);
    ok(ML.fase !== "votar" && ML.fase !== "quien" && !/ml-op sel/.test(main()), `retomar en «${f}» no cae en un voto (${ML.fase})`);
  }
  const s2 = JSON.parse(JSON.stringify(ML.snapshot())); s2.fase = "pasar"; s2.ronda = null; ML.restore(s2);
  ok(ML.fase === "pregunta", "sin ronda se vuelve a la pregunta");

  // --- Si cambian los jugadores a mitad de votar, se anula esa votación ---
  ML.nextCard(); ML.empezarSecreto(); ML.verVoto();
  ctx.App.friends.pop();
  ML.alCambiarJugadores();
  ok(ML.fase === "pregunta" && !ML.ronda, "si cambian los jugadores a mitad de votación, se anula");
  ctx.App.friends.push("Marta");

  // --- Modo Señalando: apuntar a quién han señalado más (opcional) ---
  ML.setModo("senalando");
  ML.nextCard();
  const antes = JSON.stringify(ML.victorias);
  ok(/señalad/.test(main()) && /Apuntar a quién han señalado más/.test(main()), "Señalando ofrece apuntar a quién han señalado más");
  ok(JSON.stringify(ML.victorias) === antes, "apuntar es opcional: no se suma nada solo");
  ML.abrirApuntar();
  ok(ML.fase === "apuntar" && /disabled[^>]*onclick="MostLikely.apuntar/.test(main()), "apuntar sin elegir a nadie está desactivado");
  ML.marcar(2);
  ML.apuntar();
  ok(ML.victorias.Luis === 1 && ML.fase === "pregunta" && /Apuntado: <strong>Luis/.test(main()), "se apunta a Luis");
  ML.abrirApuntar(); ML.marcar(3); ML.apuntar();
  ok(ML.victorias.Luis === 1 && ML.victorias.Marta === 1, "corregir y empatar a dos: sin sumar dos veces a Luis");
  ML.abrirApuntar(); ML.marcar(3); ML.apuntar();
  ok(ML.victorias.Luis === 1 && ML.victorias.Marta === 0, "quitar a uno del empate le resta su punto");

  console.log(fallos ? `\n${fallos} fallos` : "\nTodo bien");
  process.exit(fallos ? 1 : 0);
})();
