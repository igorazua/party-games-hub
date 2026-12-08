// Prueba sin navegador de las fichas de jugador y de «¿Quién juega?»:
// color y avatar automáticos, invitados, mínimo por juego, selección recordada y renombrar.
// Uso: node scripts/prueba-jugadores.js
const fs = require("fs");
const raiz = __dirname + "/../";
const jugSrc = fs.readFileSync(raiz + "jugadores.js", "utf8");
const appSrc = fs.readFileSync(raiz + "app.js", "utf8");
const appCode = appSrc.slice(appSrc.indexOf("const App = {"), appSrc.indexOf("const Memo = {"));

// ---- Stubs del navegador ----
const memoria = new Map();
const localStorage = {
  getItem: k => (memoria.has(k) ? memoria.get(k) : null),
  setItem: (k, v) => { memoria.set(k, String(v)); },
  removeItem: k => { memoria.delete(k); },
  key: i => [...memoria.keys()][i] || null,
  get length() { return memoria.size; }
};
const els = {};
const crear = id => ({
  id, innerHTML: "", textContent: "", style: {}, dataset: {}, value: "", hidden: false,
  classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, contains(c) { return this._s.has(c); }, toggle() {} },
  addEventListener() {}, appendChild() {}, querySelector: () => null, querySelectorAll: () => [], contains: () => false, focus() {}
});
const el = id => els[id] || (els[id] = crear(id));
const document = {
  getElementById: id => els[id] || null,
  createElement: () => crear(""),
  body: { appendChild: e => { if (e.id) els[e.id] = e; } },
  querySelectorAll: () => [], querySelector: () => null, addEventListener() {}
};
el("hub-jugadores");
const avisos = [];
let inits = 0;
const ctx = {
  localStorage, document,
  window: { sound: new Proxy({}, { get: () => () => {} }), matchMedia: () => ({ matches: false }) },
  Dialogo: { aviso: o => { avisos.push(o.titulo); return Promise.resolve(); }, confirmar: () => Promise.resolve(true), nota() {} },
  Ajustes: { _modo: "solo", get(g, k) { return g === "wavelength" && k === "mode" ? this._wm : g === "logic" ? this._modo : 0; }, _wm: "coop" },
  Saved: { get: () => null, put() {}, clear() {} },
  Liga: undefined,
  Spyfall: null, Undercover: null, Wavelength: null, TimesUp: null, MostLikely: null, Smart10: null, Riddles: null, BlackStories: null,
  JustOne: { init() { inits++; } }
};
ctx.window.Ajustes = ctx.Ajustes;
const { App, Jugadores } = new Function(...Object.keys(ctx), jugSrc + "\nconst Jugadores = window.Jugadores;\n" + appCode + "\nreturn { App, Jugadores };")(...Object.values(ctx));

let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nuevoMundo = () => { memoria.clear(); Jugadores.olvidarCache(); App.cargarGrupo(); };

// ---------- 1. Color y avatar automáticos ----------
nuevoMundo();
localStorage.setItem("party_hub_friends", JSON.stringify(["Igor", "Ana"]));
App.cargarGrupo();
ok(App.grupo && igual(App.roster, ["Igor", "Ana"]) && igual(App.friends, ["Igor", "Ana"]), "con grupo, los juegos leen el grupo mientras no hay partida");
const nombres = ["Luis", "Marta", "Pepe", "Lola", "Sara", "Dani", "Nuria", "Hugo"];
nombres.forEach(n => App.addFriendName(n));
const perf = App.roster.map(n => Jugadores.perfil(n));
ok(App.roster.length === 10, "10 personas en el grupo");
ok(new Set(perf.map(p => p.color)).size === 10, "los 10 primeros tienen 10 colores distintos");
ok(new Set(perf.map(p => p.avatar)).size === 10, "los 10 primeros tienen 10 avatares distintos");
App.addFriendName("Once");
const p11 = Jugadores.perfil("Once");
ok(p11.color >= 0 && p11.color < 10 && p11.avatar >= 0 && p11.avatar < 16, "el undécimo repite color pero sigue dentro de la paleta");
ok(Jugadores.COLORES.length === 10 && Jugadores.AVATARES.length === 16, "hay 10 colores y 16 avatares");
ok(new Set(Jugadores.COLORES.map(c => c.hex)).size === 10, "los 10 colores son distintos");
const guardado = JSON.parse(localStorage.getItem("party_hub_perfiles"));
ok(guardado.Igor && guardado.Igor.color === perf[0].color, "el perfil se guarda en localStorage");
Jugadores.olvidarCache();
ok(Jugadores.perfil("Ana").avatar === perf[1].avatar, "el perfil se recupera tras recargar");
Jugadores.poner("Ana", { color: 5, avatar: 7 });
ok(Jugadores.perfil("Ana").color === 5 && JSON.parse(localStorage.getItem("party_hub_perfiles")).Ana.avatar === 7, "cambiar color y avatar se guarda");
const f = Jugadores.ficha("Ana", { tam: "l" });
ok(f.includes(Jugadores.COLORES[5].hex) && f.includes("assets/avatares/" + Jugadores.AVATARES[7].id + ".webp") && f.includes(">Ana<"), "la ficha lleva su color, su avatar y el nombre");
ok(Jugadores.ficha("A & <b>").includes("A &amp; &lt;b&gt;") && !Jugadores.ficha("A & <b>").includes("<b>"), "el nombre va escapado");
ok(!Jugadores.ficha("Ana", { sinNombre: true }).includes("ficha-n"), "ficha sin nombre");
for (const a of Jugadores.AVATARES) ok(fs.existsSync(raiz + "assets/avatares/" + a.id + ".webp") && fs.statSync(raiz + "assets/avatares/" + a.id + ".webp").size < 30000, `avatar ${a.id}.webp existe y pesa menos de 30 KB`);

// ---------- 2. ¿Quién juega? con grupo ----------
nuevoMundo();
localStorage.setItem("party_hub_friends", JSON.stringify(["Igor", "Ana", "Luis", "Marta"]));
App.cargarGrupo();
ok(App.usaJugadores("justone") && !App.usaJugadores("riddles") && !App.usaJugadores("blackstories") && !App.usaJugadores("cuatro"), "Acertijos, Black Stories y tableros no preguntan");
ok(!App.usaJugadores("logic"), "Lógica en solitario no pregunta");
ctx.Ajustes._modo = "equipo";
ok(!App.usaJugadores("logic"), "Lógica es individual: aunque quede un modo antiguo guardado, no pregunta");
ctx.Ajustes._modo = "solo";

let q = Jugadores.quienConstruir("justone");
ok(q.items.length === 4 && q.items.every(i => i.on && !i.invitado), "primera vez: todos los del grupo marcados");
ok(q.min === 3, "mínimo de Just One = 3");
Jugadores.quienAlternar(3); Jugadores.quienAlternar(2);
let r = Jugadores.quienJugar();
ok(r.error && /Faltan 1/.test(r.error), "con 2 de 3 no deja empezar: " + r.error);
ok(!Jugadores.quienEstado().ok && Jugadores.quienEstado().falta === 1, "estado: falta 1");
Jugadores.quienAlternar(2);
// invitado, sin guardar en el grupo
Jugadores.quienNuevo();
r = Jugadores.quienAnadir(); ok(r.error, "invitado sin nombre: error");
q.nuevo.n = "ana"; r = Jugadores.quienAnadir(); ok(r.error && /ya está/.test(r.error), "invitado repetido (sin mayúsculas): error");
q.nuevo.n = "Tío Pepe"; q.nuevo.color = 8; q.nuevo.avatar = 3; q.nuevo.guardar = false;
r = Jugadores.quienAnadir(); ok(r.ok && q.items.length === 5 && q.items[4].invitado && q.items[4].on, "invitado añadido y marcado");
r = Jugadores.quienJugar();
ok(r.ok && igual(r.lista, ["Igor", "Ana", "Luis", "Tío Pepe"]), "la lista de la partida: grupo marcado + invitado");
ok(!App.roster.includes("Tío Pepe") && App.roster.length === 4, "el invitado no entra en el grupo si no se pide");
ok(Jugadores.perfil("Tío Pepe").color === 8 && Jugadores.perfil("Tío Pepe").avatar === 3, "el invitado conserva su color y avatar");
ok(igual(App.seleccion("justone"), ["Igor", "Ana", "Luis", "Tío Pepe"]), "se recuerda la selección de ese juego");

// App.empezar abre la pantalla y, al jugar, los juegos leen la partida
inits = 0;
App.empezar("justone");
ok(ctx.document.getElementById("modal-quien").classList.contains("active") && App._eligiendo, "al abrir un juego sale «¿Quién juega?»");
const html = els["modal-quien"].innerHTML;
ok(/¿Quién juega\?/.test(html) && /qf-add/.test(html) && /Añadir/.test(html) && /mínimo 3/.test(html) && /Jugar/.test(html), "la pantalla enseña título, tarjeta + Añadir, mínimo y «Jugar»");
ok(inits === 0, "el juego no arranca hasta tocar «Jugar»");
const q2 = Jugadores.q;
ok(q2.items.map(i => i.on).join() === "true,true,true,false" || q2.items.some(i => !i.on), "la segunda vez recuerda quién jugó (Marta fuera)");
ok(q2.items.find(i => i.n === "Tío Pepe") && q2.items.find(i => i.n === "Tío Pepe").invitado, "el invitado de la última vez vuelve en la lista");
const res = Jugadores.quienJugar();
App.persist(); // no debe romper mientras se elige
q2.onJugar(res.lista);
ok(inits === 1 && igual(App.friends, ["Igor", "Ana", "Luis", "Tío Pepe"]) && App.enPartida, "Jugar arranca el juego y App.friends son los de la partida");
ok(igual(App.roster, ["Igor", "Ana", "Luis", "Marta"]), "el grupo se guarda aparte");
App.currentGame = "justone";
ok(App.comprobarMinimo("justone") === true, "3 o más: el mínimo se cumple");
App.salirPartida();
ok(igual(App.friends, App.roster) && !App.enPartida, "al volver a la portada, App.friends es el grupo otra vez");
App.usarSeleccion("justone");
ok(igual(App.friends, ["Igor", "Ana", "Luis", "Tío Pepe"]), "al retomar una partida guardada se usan sus jugadores, sin preguntar");
App.usarSeleccion("riddles");
ok(igual(App.friends, App.roster), "los juegos sin nombres usan el grupo");

// invitado que se guarda en el grupo
q = Jugadores.quienConstruir("spyfall");
Jugadores.quienNuevo(); q.nuevo.n = "Carmen"; q.nuevo.guardar = true;
ok(Jugadores.quienAnadir().ok, "invitado con «Guardar en el grupo»");
r = Jugadores.quienJugar();
ok(r.ok && App.roster.includes("Carmen") && JSON.parse(localStorage.getItem("party_hub_friends")).includes("Carmen"), "Carmen se guarda en el grupo");

// ---------- 3. Mínimos ----------
App.currentGame = "wavelength";
q = Jugadores.quienConstruir("wavelength");
ok(q.min === 2, "Wavelength en un equipo: mínimo 2");
ctx.Ajustes._wm = "teams";
ok(Jugadores.quienConstruir("wavelength").min === 4, "Wavelength por equipos: mínimo 4");
ctx.Ajustes._wm = "coop";
q = Jugadores.quienConstruir("adivinalo");
ok(q.min === 4, "Adivínalo: mínimo 4");
q.items.forEach((i, k) => { i.on = k < 3; });
ok(Jugadores.quienJugar().error, "Adivínalo con 3: no deja");
q.items[3].on = true;
ok(Jugadores.quienJugar().ok, "Adivínalo con 4: deja");
// Tope propio de When I Dream: 10
if (!App.maximo) App.maximo = id => (id === "whenidream" ? 10 : 0);
q = Jugadores.quienConstruir("whenidream");
while (q.items.length < 11) { Jugadores.quienNuevo(); q.nuevo.n = "W" + q.items.length; Jugadores.quienAnadir(); }
q.items.forEach((i, k) => { i.on = k < 11; });
ok(/como mucho/.test(Jugadores.quienJugar().error || ""), "When I Dream con 11: no deja");
q.items[10].on = false;
ok(Jugadores.quienJugar().ok, "When I Dream con 10: deja");
q = Jugadores.quienConstruir("smart10");
q.items.forEach(i => { i.on = false; });
ok(Jugadores.quienEstado().min === 2 && Jugadores.quienJugar().error, "ningún juego deja empezar con menos de 2");
q.items.forEach(i => { i.on = true; });
for (let k = 0; k < 10; k++) { Jugadores.quienNuevo(); q.nuevo.n = "X" + k; Jugadores.quienAnadir(); }
ok(q.items.length <= Jugadores.MAX_JUGADORES, "como mucho 12 jugadores");

// ---------- 4. Renombrar conserva el perfil ----------
nuevoMundo();
localStorage.setItem("party_hub_friends", JSON.stringify(["Igor", "Ana", "Luis"]));
App.cargarGrupo();
Jugadores.poner("Ana", { color: 6, avatar: 9 });
Jugadores.quienConstruir("justone");
Jugadores.quienJugar();
App.comenzar("justone", ["Igor", "Ana", "Luis"]);
localStorage.setItem("save_justone", JSON.stringify({ v: 1, t: Date.now(), state: { ronda: { adivina: "Ana", dan: ["Igor", "Luis"] }, puntos: { Ana: 2 } } }));
ok(App.renameFriend("Ana", "Anita"), "renombrar funciona");
const pa = Jugadores.perfil("Anita");
ok(pa.color === 6 && pa.avatar === 9, "el perfil sigue a la persona: color y avatar iguales");
ok(!JSON.parse(localStorage.getItem("party_hub_perfiles")).Ana, "el perfil viejo ya no queda");
ok(igual(App.roster, ["Igor", "Anita", "Luis"]) && igual(App.friends, ["Igor", "Anita", "Luis"]), "grupo y partida cambian de nombre");
ok(igual(App.seleccion("justone"), ["Igor", "Anita", "Luis"]), "la última selección cambia de nombre");
const sv = JSON.parse(localStorage.getItem("save_justone"));
ok(sv.state.ronda.adivina === "Anita" && sv.state.puntos.Anita === 2, "la partida guardada cambia de nombre (swap)");
ok(!App.renameFriend("Luis", "igor") && avisos.includes("Ese nombre ya está"), "no deja repetir nombre");

// ---------- 5. Mientras se juega, el grupo se edita sin romper la partida ----------
App.comenzar("justone", ["Igor", "Anita"]);
App.addFriendName("Nuevo");
ok(App.roster.includes("Nuevo") && App.friends.includes("Nuevo"), "añadir a alguien en plena partida lo mete también en la partida");
App.removeFriend(App.roster.indexOf("Luis"));
ok(!App.roster.includes("Luis") && !App.friends.includes("Luis"), "quitar del grupo no deja huérfanos");
App.currentGame = "justone";
App.alCambiarJugadores();
ok(App.seleccion("justone").includes("Nuevo") && !App.seleccion("justone").includes("Luis"), "los cambios en plena partida se guardan en su selección");
App.salirPartida();
App.usarSeleccion("justone");
ok(App.friends.includes("Nuevo") && !App.friends.includes("Luis"), "retomar usa los jugadores como quedaron");
App.salirPartida();
App.currentGame = null;
// Quitar del grupo a quien jugaba: no vuelve como invitado
App.guardarSel("spyfall", ["Igor", "Anita", "Nuevo"]);
App.removeFriend(App.roster.indexOf("Nuevo"));
ok(!Jugadores.quienConstruir("spyfall").items.some(i => i.n === "Nuevo") && !Jugadores.quienConstruir("justone").items.some(i => i.n === "Nuevo"), "quitar del grupo lo borra también de las selecciones recordadas");

// ---------- 6. Sin grupo: nombres directamente ----------
nuevoMundo();
ok(!App.grupo && App.roster.length === 4 && App.roster[0] === "Jugador 1", "sin grupo: Jugador 1…4");
q = Jugadores.quienConstruir("spyfall");
ok(q.editable && q.items.length === 4 && q.items.every(i => i.on), "sin grupo: filas con nombre editable");
q.items[0].n = "Ana"; q.items[1].n = "Ana";
ok(/repetidos/.test(Jugadores.quienJugar().error), "nombres repetidos: error");
q.items[1].n = "Beto"; q.items[2].n = "  ";
ok(/nombre/.test(Jugadores.quienJugar().error), "nombre vacío: error");
q.items[2].n = "Cris";
Jugadores.quienFila();
ok(q.items.length === 5 && /^Jugador \d$/.test(q.items[4].n), "se puede añadir otra fila");
r = Jugadores.quienJugar();
ok(r.ok && r.lista[0] === "Ana" && r.lista[1] === "Beto", "sin grupo la partida usa los nombres escritos");
ok(!App.grupo, "escribir nombres sin grupo no crea un grupo");
ok(igual(App.seleccion("spyfall").slice(0, 3), ["Ana", "Beto", "Cris"]), "y se recuerdan para la próxima");
ok(Jugadores.quienConstruir("spyfall").items[0].n === "Ana", "la próxima vez salen los mismos nombres");

console.log(fallos ? `\n${fallos} fallos` : "\nTodo bien");
process.exit(fallos ? 1 : 0);
