// Prueba sin navegador de Acertijos (pistas de una en una) y Lógica (puerta por turnos y «¿Quién juega?» al cambiar de modo).
// Uso: node scripts/prueba-acertijos-logica.js
const fs = require("fs");
const app = fs.readFileSync(__dirname + "/../app.js", "utf8");
const logicSrc = fs.readFileSync(__dirname + "/../logic.js", "utf8");

let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };

const nuevoDom = () => {
  const els = {};
  const el = id => els[id] || (els[id] = {
    id, _h: "", get innerHTML() { return this._h; }, set innerHTML(v) { this._h = v; this.children = []; }, textContent: "", style: {}, dataset: {}, value: "", hidden: false, disabled: false, children: [],
    classList: { add() {}, remove() {}, toggle() {} }, querySelector: () => null,
    appendChild(c) { this.children.push(c); }, replaceChildren() {}, setAttribute() {}, scrollIntoView() {}
  });
  return { els, el };
};
const store = {};
const baseCtx = (dom, extra) => Object.assign({
  document: { getElementById: dom.el, querySelector: () => null, querySelectorAll: () => [], createElement: () => dom.el("_n" + Math.random()) },
  window: { sound: new Proxy({}, { get: () => () => {} }), GAMES_DATA: null, scrollTo() {} },
  navigator: {},
  localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
  setTimeout: () => 0, clearTimeout() {},
  Memo: { mark() {}, count: () => 0 },
  Deck: { open: (k, pool, idOf) => ({ order: pool.map(idOf), pos: 0 }), save() {}, reset() {} },
  DeckGrid: { paint() {} },
  Reloj: { opcional() {} },
  Dialogo: { aviso: () => Promise.resolve(), confirmar: () => Promise.resolve(true), nota() {} }
}, extra);

// ---------------- Acertijos ----------------
{
  const dom = nuevoDom();
  const GAMES_DATA = { riddles: [
    { title: "Uno", premise: "p1", solution: "s1", hints: ["H1-uno", "H2-uno", "H3-uno"] },
    { title: "Dos", premise: "p2", solution: "s2", hints: ["H1-dos", "H2-dos"] }
  ] };
  const ctx = baseCtx(dom, { GAMES_DATA });
  ctx.window.GAMES_DATA = GAMES_DATA;
  const ini = app.indexOf("const Riddles = {");
  const trozo = app.slice(ini, app.indexOf("\nconst ", ini + 10));
  const R = new Function(...Object.keys(ctx), trozo + "\nreturn Riddles;")(...Object.values(ctx));
  R.init();
  const lista = () => dom.el("riddle-hints-list");
  const texto = () => lista().children.map(c => c.innerHTML).join(" | ");
  const botones = () => lista().children.filter(c => c.type === "button");
  ok(botones().length === 1 && /Ver pista 1/.test(botones()[0].innerHTML), "Acertijos: al empezar solo hay un botón «Ver pista 1»");
  ok(!/H1-uno/.test(texto()), "Acertijos: sin pistas visibles al empezar");
  botones()[0].onclick();
  ok(/H1-uno/.test(texto()) && !/H2-uno/.test(texto()), "Acertijos: tras el primer toque se ve la pista 1 y no la 2");
  ok(botones().length === 1 && /Ver pista 2/.test(botones()[0].innerHTML), "Acertijos: el botón pasa a «Ver pista 2»");
  botones()[0].onclick();
  ok(/H1-uno/.test(texto()) && /H2-uno/.test(texto()) && !/H3-uno/.test(texto()), "Acertijos: las pistas ya vistas siguen visibles");
  botones()[0].onclick();
  ok(/H3-uno/.test(texto()) && botones().length === 0, "Acertijos: con todas las pistas vistas ya no hay botón");
  R.currentIndex = 1; R.renderCurrentRiddle();
  ok(!/H1-dos/.test(texto()) && botones().length === 1 && /Ver pista 1/.test(botones()[0].innerHTML), "Acertijos: al pasar de acertijo vuelve a no haber pistas");
}

// ---------------- Lógica (solo individual) ----------------
{
  const dom = nuevoDom();
  const llamadas = { quien: [] };
  const App = { friends: ["Ana", "Luis"], roster: ["Ana", "Luis"], enPartida: false, shuffle: a => a, ficha: n => n };
  const ajustes = { mode: "turnos", size: 10 };   // un ajuste viejo guardado no debe cambiar nada
  const Ajustes = { get: (g, k) => ajustes[k] };
  const Jugadores = { quien(id, cb) { llamadas.quien.push(id); cb(["Ana", "Luis"]); } };
  const ctx = baseCtx(dom, { App, Ajustes, Jugadores });
  ctx.window.Jugadores = Jugadores;
  const L = new Function(...Object.keys(ctx), logicSrc + "\nreturn Logic;")(...Object.values(ctx));
  globalThis.LOGIC_DATA = ctx.window.LOGIC_DATA; globalThis.LogicGen = ctx.window.LogicGen;
  L.init();
  ok(L.mode === "solo", "Lógica: siempre es individual, aunque quede guardado un modo antiguo");
  L.start();
  ok(dom.el("logic-q").innerHTML !== "" && dom.el("logic-opts").children.length === 4, "Lógica: el reto sale directamente, sin puerta de turnos");
  L.answer(L.deck[0].a, null);
  ok(L.teamScore === 1, "Lógica: el acierto suma a tu marcador");
  L.alCambiarAjustes("mode", "equipo");
  ok(llamadas.quien.length === 0 && L.mode === "solo", "Lógica: no pregunta «¿Quién juega?» ni cambia de modo");
  ok(typeof L.pintarPuerta === "undefined" && typeof L.preguntarJugadores === "undefined", "Lógica: ya no hay código de turnos ni de jugadores");
}

console.log(fallos ? `\n${fallos} fallos` : "\nTodo bien");
process.exit(fallos ? 1 : 0);
