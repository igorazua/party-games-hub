// Prueba sin navegador: When I Dream recibe los jugadores de «¿Quién juega?» con avatar y color,
// se salta la pantalla de nombres y pinta las fichas.
// Uso: node scripts/prueba-whenidream.js
const fs = require("fs");
const dir = __dirname + "/../whenidream/js/";
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };

const store = {};
const localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const appEl = { innerHTML: "" };
const document = { getElementById: id => id === "app" ? appEl : ({ classList: { add() {}, remove() {} }, innerHTML: "", style: {} }), addEventListener() {}, querySelectorAll: () => [], querySelector: () => null };
const window = { addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 400, scrollTo() {} };
const location = { hostname: "juegos.ejemplo.com", href: "" };
const codigo = ["i18n.js", "words.js", "tips.js", "gameState.js", "timer.js", "scoring.js", "sounds.js", "screens.js", "app.js"]
  .map(f => fs.readFileSync(dir + f, "utf8")).join("\n;\n");
const exp = `return { get gs() { return gameState; }, rolesListHtml, renderRoleRevealScreen, setPlayers, avWid, leerJugadoresDeApp, confirmConfigAndNext, renderConfigScreen, enLaApp, navigateTo: (s) => { gameState.currentScreen = s; } };`;
const W = new Function("localStorage", "document", "window", "location", "console", "setTimeout", "Audio", "fetch",
  codigo.replace(/document\.addEventListener\('DOMContentLoaded'[\s\S]*?\n\}\);/, "") + "\n" + exp)(
  localStorage, document, window, location, { log() {}, warn() {} }, () => 0, function () { return { play() {}, load() {} }; }, () => Promise.reject());

// 1. Lee la lista que deja la app y la borra
const jugadores = ["Ana", "Luis", "Marta", "Igor", "Eva"].map((n, i) => ({ n, avatar: ["princesa", "mago", "gato", "robot", "pirata"][i], color: "#2b4c7e" }));
store.wid_desde_app = JSON.stringify({ jugadores, t: Date.now() });
const l = W.leerJugadoresDeApp();
ok(l && l.length === 5 && !("wid_desde_app" in store), "lee los jugadores de la app y borra el aviso");
store.wid_desde_app = JSON.stringify({ jugadores, t: Date.now() - 2 * 3600 * 1000 });
ok(W.leerJugadoresDeApp() === null, "una lista vieja (de hace horas) no se usa");
store.wid_desde_app = JSON.stringify({ jugadores: jugadores.slice(0, 3), t: Date.now() });
ok(W.leerJugadoresDeApp() === null, "con menos de 4 no se usa");

// 2. setPlayers con perfiles guarda avatar y color
W.setPlayers(["Ana", "Luis"], [{ avatar: "gato", color: "#e0592a" }, {}]);
ok(W.gs.players[0].avatar === "gato" && W.gs.players[0].color === "#e0592a", "el jugador guarda avatar y color de la app");
ok(W.gs.players[1].avatar === null && /^#/.test(W.gs.players[1].color), "sin perfil usa el color de siempre y no lleva avatar");
ok(/avatares\/gato\.webp/.test(W.avWid(W.gs.players[0], 40)) && W.avWid(W.gs.players[1], 40) === "", "la ficha sale solo con avatar");

// 3. Config con jugadores de la app: número fijo y se empieza sin pantalla de nombres
W.gs.desdeApp = l;
window.tempGameConfig = null;
W.renderConfigScreen();
ok(/wid-jugadores/.test(appEl.innerHTML) && !/updateConfigStep\('players'/.test(appEl.innerHTML), "config enseña las fichas y no deja cambiar el número");
W.confirmConfigAndNext();
ok(W.gs.totalRounds === 5, "por defecto una ronda por jugador (5)");
ok(W.gs.players.length === 5 && W.gs.players.every(p => p.avatar) && W.gs.players[2].name === "Marta", "empieza con los 5 jugadores de la app y sus avatares");
ok(W.gs.currentScreen === "dreamerAnnouncement", "se salta la pantalla de nombres y anuncia al soñador");
ok(/wid-av-big/.test(appEl.innerHTML) && /avatares\/princesa\.webp/.test(appEl.innerHTML), "el anuncio del soñador enseña su avatar");
{
  const r = W.gs.currentRound;
  W.renderRoleRevealScreen();
  const h = appEl.innerHTML;
  const otros = W.gs.players.filter(p => p.id !== r.dreamerId);
  ok(otros.every(p => h.includes(p.name)) && /assets\/roles\/(hada|duende|embaucador)\.webp/.test(h), "una sola pantalla con cada jugador y la ilustración de su papel");
  ok(!/assets\/roles\/sonador\.webp/.test(h), "en el reparto el soñador no sale en la lista");
}
ok(W.enLaApp() === true, "dentro de la app (no en el subdominio propio)");

console.log(fallos ? `\n${fallos} fallos` : "\nTodo bien");
process.exitCode = fallos ? 1 : 0;
