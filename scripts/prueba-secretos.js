// Prueba sin navegador de Smart 10 y Wavelength: nada secreto se ve antes de su puerta,
// la respuesta de Smart 10 no se destapa antes de decirla y la apuesta del rival de Wavelength.
// Uso: node scripts/prueba-secretos.js
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../app.js", "utf8");
const trozo = (desde, hasta) => src.slice(src.indexOf(desde), src.indexOf(hasta));

let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };

// DOM mínimo
const nuevoDom = () => {
  const els = {};
  const el = id => els[id] || (els[id] = {
    id, innerHTML: "", textContent: "", style: {}, dataset: {}, value: "", hidden: false, disabled: false, parentElement: { hidden: false },
    classList: { add() {}, remove() {}, toggle() {} }, querySelector: () => null, appendChild() {}, replaceChildren() {},
    setAttribute() {}, addEventListener() {}, scrollIntoView() {}, offsetWidth: 0, tabIndex: 0
  });
  return { els, el };
};
const store = {};
const baseCtx = (dom, extra) => Object.assign({
  document: { getElementById: dom.el, querySelector: () => null, querySelectorAll: () => [], createElement: () => dom.el("_nuevo" + Math.random()) },
  window: { sound: new Proxy({}, { get: () => () => {} }), App: null, GAMES_DATA: null },
  navigator: {},
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  setTimeout: () => 0, clearTimeout() {},
  Memo: { pick: (k, pool) => pool[0], mark() {}, count: () => 0, forget() {} },
  Deck: { open: (k, pool, idOf) => ({ order: pool.map(idOf), pos: 0 }), save() {}, reset() {} },
  DeckGrid: { paint() {} },
  Reloj: { opcional() {} },
  Liga: { award() {} },
  Dialogo: { aviso: () => Promise.resolve(), confirmar: () => Promise.resolve(true), nota() {} },
  Saved: { clear() {} }
}, extra);
const cargar = (nombre, desde, hasta, ctx, sufijo = "") =>
  new Function(...Object.keys(ctx), trozo(desde, hasta) + sufijo + `\nreturn ${nombre};`)(...Object.values(ctx));

// ---------------- Smart 10 ----------------
{
  const dom = nuevoDom();
  const App = { friends: ["Igor", "Ana"], ficha: n => n, persist() {} };
  const GAMES_DATA = { smart10: { cards: [
    { question: "Capitales", category: "Geografía", type: "open", options: [
      { label: "Francia", answer: "PARÍS-SECRETO" }, { label: "Italia", answer: "Roma" }] }
  ] } };
  const ctx = baseCtx(dom, { App, GAMES_DATA, Ajustes: { get: () => 0 } });
  ctx.window.GAMES_DATA = GAMES_DATA;
  const S = cargar("Smart10", "const Smart10 = {", "/* =====", ctx);
  S.startCard();
  const tapas = () => dom.el("smart10-slots");
  // renderSlots crea elementos con createElement; guardamos el último HTML de cada tapa
  const html = () => Object.values(dom.els).filter(e => e.id.startsWith("_nuevo")).map(e => e.innerHTML).join(" ");
  ok(!html().includes("PARÍS-SECRETO"), "Smart 10: con la tarjeta tapada no se ve ninguna respuesta");
  S.selectSlot(0);
  ok(!html().includes("PARÍS-SECRETO") && /Ya lo he dicho/.test(html()), "Smart 10: al tocar una tapa abierta se pide decirlo antes de destapar");
  S.yaDicho();
  ok(html().includes("PARÍS-SECRETO") && /¿Acertó/.test(html()), "Smart 10: tras «Ya lo he dicho» se destapa y se pregunta si acertó");
  S.cancelSelection(); S.selectSlot(0);
  ok(S.dicho === false, "Smart 10: cerrar y volver a abrir la tapa vuelve a pedir que lo diga");
  S.yaDicho(); S.resolveSlot(0, true);
  ok(S.dicho === false && S.playerStatus.Igor.pot === 1, "Smart 10: acierto suma y la siguiente tapa vuelve a empezar tapada");
  ok(!/💥/.test(src.slice(src.indexOf("const Smart10 = {"), src.indexOf("const DeckGrid = {"))), "Smart 10: sin emojis en los textos");
  void tapas;
}

// ---------------- Wavelength ----------------
{
  const dom = nuevoDom();
  const App = { friends: ["Igor", "Ana", "Luis", "Marta"], ficha: n => n, persist() {}, comprobarMinimo() {} };
  const cfg = { mode: "teams", win: 10, timer: 0 };
  const GAMES_DATA = { wavelength: { spectra: [{ left: "Frío", right: "Caliente" }] } };
  const ctx = baseCtx(dom, { App, GAMES_DATA, Ajustes: { get: (g, k) => cfg[k], set: (g, k, v) => { cfg[k] = v; } } });
  const W = cargar("Wavelength", "const Wavelength = {", "const WaveDial = {", ctx,
    "\nconst WaveDial ={ render() {}, posFromEvent: () => 50 };");

  // Regla de la apuesta, sin DOM
  ok(W.puntoApuesta("izq", 60, 40, 0) === 1, "Wavelength: diana a la izquierda y apuesta izquierda → +1");
  ok(W.puntoApuesta("der", 60, 40, 0) === 0, "Wavelength: apuesta al lado equivocado → 0");
  ok(W.puntoApuesta("der", 40, 70, 2) === 1, "Wavelength: diana a la derecha y apuesta derecha → +1");
  ok(W.puntoApuesta("izq", 50, 49, 4) === 0, "Wavelength: si el equipo clava la diana (4), la apuesta no suma");
  ok(W.puntoApuesta(null, 60, 40, 0) === 0, "Wavelength: sin apuesta no hay punto");

  W.init();
  W.newRound();
  const psiquico = W.activeTeam;
  W.targetPos = 30; W.guessPos = 70;
  W.lockGuess();
  ok(W.apostando && W.phase === "play", "Wavelength por equipos: al fijar la aguja apuesta el rival antes de destapar");
  ok(!dom.el("wave-apuesta").hidden && dom.el("wave-lock-btn").hidden && dom.el("wave-curtain-btn").hidden, "Wavelength: solo se ven los botones de la apuesta");
  ok(/naranja/.test(dom.el("wave-apuesta-q").textContent), "Wavelength: la pregunta nombra al equipo rival");
  W.curtainOpen = true; W.drawPlay();
  ok(dom.el("wave-apuesta").hidden === false, "Wavelength: durante la apuesta la cortinilla no se puede abrir");
  W.updateGuess(10);
  ok(W.guessPos === 70, "Wavelength: durante la apuesta la aguja no se mueve");
  const snap = W.snapshot();
  ok(snap.apostando === true, "Wavelength: la apuesta pendiente se guarda al salir");
  W.apostar("izq");
  ok(!W.apostando && W.phase === "result", "Wavelength: tras apostar se destapa");
  ok(W.teamScores[psiquico] === 0 && W.teamScores[psiquico === "a" ? "b" : "a"] === 1, "Wavelength: el rival suma 1 por acertar el lado");
  ok(/acierta: \+1/.test(dom.el("wave-res-extra").textContent), "Wavelength: el resultado explica la apuesta");

  // Retomar a mitad de la apuesta
  W.restore(snap);
  ok(W.apostando && W.phase === "play" && !dom.el("wave-apuesta").hidden, "Wavelength: al retomar se vuelve a la apuesta pendiente");

  // Un solo equipo: no hay apuesta
  cfg.mode = "coop"; W.mode = "coop"; W.resetScore(true); W.newRound();
  W.targetPos = 50; W.guessPos = 50; W.lockGuess();
  ok(!W.apostando && W.phase === "result" && W.score === 4, "Wavelength en un equipo: se destapa directamente, sin apuesta");
}

console.log(fallos ? `\n${fallos} fallos` : "\nTodo bien");
process.exitCode = fallos ? 1 : 0;
