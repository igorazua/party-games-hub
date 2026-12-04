// Prueba sin navegador de 4 en raya y 3 en raya: elegir jugadores del grupo y color de las fichas.
// Uso: node scripts/prueba-tablero.js
const fs = require("fs");
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };
const store = {};
const els = {};
const mk = id => els[id] || (els[id] = { id, innerHTML: "", style: { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } }, classList: { add() {}, remove() {} }, addEventListener() {} });
const document = { getElementById: id => els[id] || null, createElement: () => mk("_m" + Math.random()), body: { appendChild(e) { els[e.id] = e; } } };
const window = { sound: { playClick() {} } };
const localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } };
const PERF = { Ana: 1, Luis: 1, Marta: 2 };
window.Jugadores = { COLORES: [{ hex: "#000001" }, { hex: "#e0592a" }, { hex: "#2f6b4f" }], perfil: n => ({ color: PERF[n] ?? 0, avatar: 0 }) };
const App = { roster: ["Ana", "Luis", "Marta"], ficha: (n) => `<span class="ficha">${n}</span>` };
mk("cuatro-root"); mk("tres-root");
const src = fs.readFileSync(__dirname + "/../tablero.js", "utf8");
const { Tablero, Cuatro } = new Function("window", "document", "localStorage", "App", src + "\nreturn { Tablero, Cuatro };")(window, document, localStorage, App);

Cuatro.opts = { mode: "dos", level: "medio" };
Cuatro.render();
ok(/tab-hueco/.test(els["cuatro-root"].innerHTML) && /Elegir jugador/.test(els["cuatro-root"].innerHTML), "sin elegir, salen dos huecos «Elegir jugador»");
Tablero.elegir("Cuatro", 1);
const hoja = Object.values(els).find(e => e.id === "modal-tab-elegir");
ok(hoja && ["Ana", "Luis", "Marta"].every(n => hoja.innerHTML.includes(n)), "la hoja enseña a todo el grupo");
Cuatro.setJugador(1, 0); Cuatro.setJugador(2, 2);
ok(Cuatro.opts.p1 === "Ana" && Cuatro.opts.p2 === "Marta", "se eligen Ana y Marta");
ok(els["cuatro-root"].style["--c-p1"] === "#e0592a" && els["cuatro-root"].style["--c-p2"] === "#2f6b4f", "las fichas toman el color del avatar de cada uno");
Cuatro.setJugador(2, 1);
ok(els["cuatro-root"].style["--c-p1"] === undefined && els["cuatro-root"].style["--c-p2"] === undefined, "si los dos tienen el mismo color, los dos de siempre");
Cuatro.setJugador(2, -1);
ok(els["cuatro-root"].style["--c-p1"] === undefined && els["cuatro-root"].style["--c-p2"] === undefined, "con uno solo elegido, los dos de siempre (nunca dos iguales)");
Cuatro.setJugador(2, 1);
Cuatro.setJugador(2, 0);
ok(Cuatro.opts.p2 === "Ana" && Cuatro.opts.p1 === "Luis", "elegir al que ya tenía el otro los cambia de sitio");
ok(Cuatro.names().amigos === true, "con los dos elegidos se apunta en Ganadores");
Cuatro.opts.mode = "cpu"; Cuatro.render();
ok(els["cuatro-root"].style["--c-p1"] === undefined, "contra el móvil, colores de siempre");
console.log(fallos ? `\n${fallos} fallos` : "\nTodo bien");
process.exitCode = fallos ? 1 : 0;
