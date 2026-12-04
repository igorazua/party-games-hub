// Prueba sin navegador de El Espía e Impostor: reparto, «Ver roles», votación hablada y en secreto
// (con empate), última oportunidad del espía y partida a medias. Comprueba que ningún secreto ni voto
// aparece en pantalla antes de su puerta.
// Uso: node scripts/prueba-espia-impostor.js
const fs = require("fs");
const raiz = __dirname + "/..";
const src = fs.readFileSync(raiz + "/app.js", "utf8");
const code = src.slice(src.indexOf("const escHtml"), src.indexOf("const Wavelength = {"));
const win = {};
new Function("window", fs.readFileSync(raiz + "/data.js", "utf8"))(win);
const GAMES_DATA = win.GAMES_DATA;

// ---- Stubs mínimos del navegador ----
const els = {};
const el = id => els[id] || (els[id] = {
  id, innerHTML: "", textContent: "", style: {}, dataset: {}, value: "", className: "",
  _activa: false,
  classList: { add(c) { if (c === "active") els[id]._activa = true; }, remove(c) { if (c === "active") els[id]._activa = false; }, toggle() {} },
  replaceChildren() { this.innerHTML = ""; this.textContent = ""; }, querySelector: () => null, offsetWidth: 0
});
let semilla = 7;
const MathSemilla = Object.assign(Object.create(Math), { random: () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; } });
const ajustes = {}; // "juego.clave" -> valor
const registro = { liga: [], sellos: [], avisos: [], confirmar: [] };
class Reloj {
  constructor(o) { this.o = o; this.corriendo = false; this.queda = 0; }
  iniciar(s, pausado) { this.queda = s; this.corriendo = !pausado; }
  reanudar() { if (this.queda > 0) this.corriendo = true; }
  pausar() { this.corriendo = false; }
  parar() { this.corriendo = false; }
  restante() { return this.queda; }
  static opcional(dueno, juego, e, aviso, pausado) { if (!dueno.reloj) dueno.reloj = new Reloj({ el: e }); dueno.reloj.iniciar(60, !!pausado); return dueno.reloj; }
  static pausarTodos() {}
}
const ctx = {
  document: { getElementById: el, querySelector: sel => (/spyfall-spies/.test(sel) ? { value: String(ajustes.espias || 1) } : null) },
  window: { sound: new Proxy({}, { get: () => () => {} }), matchMedia: () => ({ matches: false }) },
  navigator: {}, Math: MathSemilla, GAMES_DATA,
  App: {
    friends: ["Ana", "Luis", "Marta", "Igor", "Eva", "Pablo", "Sara"], grupo: true, ficha: n => n, persist() {},
    shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(MathSemilla.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    stamp(t, texto, o) { registro.sellos.push(texto); }, game: id => (id === "spyfall" ? ctx._S : ctx._U)
  },
  Memo: { pick: (g, lista) => lista[0] },
  Ajustes: { get: (g, k) => (k === "voto" ? ajustes.voto : k === "timer" ? 60 : k === "mrwhite" ? "yes" : k === "infiltrados" ? 1 : undefined) },
  Saved: { clear() {} }, Reloj,
  Liga: { award: (juego, quienes, pts, texto) => registro.liga.push({ juego, quienes: [...quienes], texto }) },
  Dialogo: {
    aviso: o => { registro.avisos.push(o); return Promise.resolve(); },
    confirmar: o => { registro.avisos.push(o); return Promise.resolve(registro.confirmar.length ? registro.confirmar.shift() : false); },
    nota() {}
  }
};
const E = new Function(...Object.keys(ctx), code + "\nreturn { VerRoles, Votacion, Spyfall, Undercover };")(...Object.values(ctx));
ctx._S = E.Spyfall; ctx._U = E.Undercover;
const { VerRoles, Votacion, Spyfall, Undercover } = E;

// ---- Ayudas ----
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };
// Todo el texto que hay ahora mismo en pantalla, salvo las listas de lugares (enseñan todos a propósito)
const pantalla = () => Object.keys(els).filter(k => !["spyfall-locs-aside", "locations-list-body"].includes(k))
  .map(k => els[k].innerHTML + " " + els[k].textContent).join(" | ");
const contiene = (txt, lista) => lista.filter(x => x && txt.includes(x));
const html = id => els[id].innerHTML;

const LUGAR = GAMES_DATA.spyfall.locations[0];
const PAR = GAMES_DATA.undercover.pairs[0];
const secretosEspia = () => [LUGAR.name, ...LUGAR.roles, "dossier-stamp"];
const secretosImpostor = () => [PAR.civ, PAR.und, "dossier-stamp"];
const S = Votacion;
const vs = () => S.i.spyfall, vu = () => S.i.undercover;

// Cada onclick que se pinta apunta a algo que existe
const objetos = { Spyfall, Undercover, VerRoles, Votacion };
const existeOnclick = (txt, m) => {
  const malos = [];
  for (const mm of txt.matchAll(/onclick="([\w.]+)\(/g)) {
    const partes = mm[1].split(".");
    let o = objetos[partes[0]];
    for (const p of partes.slice(1)) o = o && o[p];
    if (typeof o !== "function") malos.push(mm[1]);
  }
  ok(!malos.length, `${m}: todos los botones llaman a algo que existe${malos.length ? " (" + malos.join(", ") + ")" : ""}`);
};

(async () => {
  // ======================= índice: los botones de la página existen =======================
  const index = fs.readFileSync(raiz + "/index.html", "utf8");
  const malosIdx = [...index.matchAll(/(Spyfall|Undercover|VerRoles)\.(\w+)\(/g)].filter(m => typeof objetos[m[1]][m[2]] !== "function").map(m => m[0]);
  ok(!malosIdx.length, "index.html: todos los botones de El Espía, Impostor y Ver roles existen" + (malosIdx.length ? " (" + malosIdx.join(", ") + ")" : ""));
  ["spyfall-voto", "spyfall-voto-main", "spyfall-res-win", "spyfall-res-why", "undercover-voto", "undercover-voto-main", "modal-verroles", "verroles-body"]
    .forEach(id => ok(index.includes(`id="${id}"`), `index.html tiene #${id}`));
  ok(/Ver roles/.test(index) && /Soy el espía: digo el lugar/.test(index), "index.html: botones «Ver roles» y «Soy el espía: digo el lugar»");

  // ======================= EL ESPÍA =======================
  console.log("\n--- El Espía: reparto y Ver roles ---");
  ajustes.voto = "hablado"; ajustes.espias = 1;
  Spyfall.init();
  Spyfall.startReveal();
  ok(Spyfall.phase === "reveal" && Spyfall.espias().length === 1, "reparto con 1 espía");
  ok(!contiene(pantalla(), secretosEspia()).length, "el reparto no enseña lugar ni rol antes de abrir la carta");
  Spyfall.toggleCard();
  const quien0 = Spyfall.players[0];
  ok(contiene(html("spyfall-role-content"), secretosEspia()).length > 0, `${quien0} ve su papel al abrir la carta`);
  Spyfall.toggleCard();
  ok(!contiene(pantalla(), secretosEspia()).length, "al tapar la carta no queda el papel en pantalla");
  Spyfall.toggleCard(); Spyfall.nextPlayer();
  ok(!contiene(pantalla(), secretosEspia()).length, "al pasar al siguiente no queda el papel anterior");
  ok(Spyfall.enCurso(), "Ajustes ofrece «Ver roles» durante el reparto");

  // Ver roles en pleno reparto, con la carta abierta del jugador 2: se tapa y se vuelve donde se estaba
  Spyfall.toggleCard();
  const indice = Spyfall.currentIndex;
  Spyfall.verRoles();
  ok(els["modal-verroles"]._activa, "Ver roles abre la hoja");
  ok(!contiene(pantalla(), secretosEspia()).length, "la lista de nombres no enseña ningún papel");
  ok(Spyfall.players.every(n => html("verroles-body").includes(n)), "la lista tiene a todos los jugadores");
  existeOnclick(html("verroles-body"), "Ver roles (lista)");
  const ana = (ctx.App.friends).filter(n => Spyfall.players.includes(n)).indexOf("Marta");
  VerRoles.elegir(ana);
  ok(/Solo Marta mira la pantalla/.test(html("verroles-body")) && /Soy Marta: ver/.test(html("verroles-body")), "puerta «Solo Marta mira la pantalla» + «Soy Marta: ver»");
  ok(!contiene(pantalla(), secretosEspia()).length, "la puerta de Ver roles no enseña el papel");
  VerRoles.ver();
  const papelMarta = Spyfall.roles["Marta"].isSpy ? ["dossier-stamp"] : [LUGAR.name, Spyfall.roles["Marta"].role];
  ok(contiene(html("verroles-body"), papelMarta).length === papelMarta.length, "Marta ve su papel (lugar y rol, o Espía)");
  VerRoles.tapar();
  ok(!contiene(pantalla(), secretosEspia()).length, "«Tapar» devuelve a la lista sin papel en pantalla");
  VerRoles.cerrar();
  ok(!els["modal-verroles"]._activa && html("verroles-body") === "", "al cerrar no queda nada en la hoja");
  ok(Spyfall.phase === "reveal" && Spyfall.currentIndex === indice, "se vuelve exactamente al turno del reparto");

  // Terminar el reparto
  while (Spyfall.phase === "reveal") { Spyfall.toggleCard(); Spyfall.toggleCard(); Spyfall.toggleCard(); Spyfall.nextPlayer(); }
  ok(Spyfall.phase === "play", "tras el último papel empieza la ronda");
  Spyfall.reloj.reanudar();
  ok(Spyfall.reloj.corriendo, "el reloj corre");

  console.log("\n--- El Espía: Ver roles pausa el reloj ---");
  Spyfall.verRoles();
  ok(!Spyfall.reloj.corriendo, "el reloj se pausa mientras se mira");
  VerRoles.elegir(0); VerRoles.ver(); VerRoles.tapar();
  ok(!Spyfall.reloj.corriendo, "sigue pausado al tapar");
  VerRoles.cerrar();
  ok(Spyfall.reloj.corriendo && Spyfall.phase === "play", "al cerrar el reloj sigue y se vuelve a la partida");
  // Si estaba pausado, se queda pausado
  Spyfall.reloj.pausar(); Spyfall.verRoles(); VerRoles.cerrar();
  ok(!Spyfall.reloj.corriendo, "un reloj que estaba pausado no se arranca solo");
  Spyfall.reloj.reanudar();

  console.log("\n--- El Espía: votación hablada, acusando a un inocente ---");
  Spyfall.irAVotar();
  ok(Spyfall.phase === "vote" && !Spyfall.reloj.corriendo, "se pasa a la votación y se para el reloj");
  ok(/¿A quién acusáis\?/.test(html("spyfall-voto-main")), "pantalla «¿A quién acusáis?»");
  ok(!contiene(pantalla(), secretosEspia()).length, "la votación no enseña lugar ni roles");
  existeOnclick(html("spyfall-voto-main"), "votación hablada");
  ok(/disabled/.test(html("spyfall-voto-main")), "«Confirmar acusación» no se puede tocar sin elegir a nadie");
  const inocente = Spyfall.players.findIndex(n => !Spyfall.roles[n].isSpy);
  vs().elegir(inocente);
  ok(/Confirmar acusación: /.test(html("spyfall-voto-main")) && !/disabled/.test(html("spyfall-voto-main")), "al elegir a alguien se puede confirmar");
  registro.liga.length = 0; registro.sellos.length = 0;
  vs().confirmar();
  ok(Spyfall.phase === "done", "acusar a un inocente cierra la ronda");
  ok(registro.liga.length === 1 && registro.liga[0].quienes.join() === Spyfall.espias().join(), "gana el espía y se apunta en Ganadores");
  ok(/no era el espía/.test(html("spyfall-res-why") + els["spyfall-res-why"].textContent), "el resultado explica por qué");

  console.log("\n--- El Espía: acusar al espía → última oportunidad ---");
  const preparar = (esp, modo) => { ajustes.espias = esp; ajustes.voto = modo; Spyfall.init(); Spyfall.startReveal(); while (Spyfall.phase === "reveal") { Spyfall.toggleCard(); Spyfall.toggleCard(); Spyfall.nextPlayer(); } Spyfall.reloj.reanudar(); };
  preparar(1, "hablado");
  Spyfall.irAVotar();
  vs().elegir(Spyfall.players.findIndex(n => Spyfall.roles[n].isSpy)); registro.liga.length = 0;
  vs().confirmar();
  ok(Spyfall.phase === "ultima" && /Espía, di el lugar en voz alta/.test(html("spyfall-voto-main")), "puerta «Espía, di el lugar en voz alta»");
  ok(/Ya lo ha dicho/.test(html("spyfall-voto-main")), "botón «Ya lo ha dicho»");
  ok(!contiene(pantalla(), [LUGAR.name, ...LUGAR.roles]).length, "antes de «Ya lo ha dicho» no se enseña el lugar");
  ok(!registro.liga.length, "todavía no se ha dado la victoria al grupo");
  existeOnclick(html("spyfall-voto-main"), "última oportunidad (puerta)");
  Spyfall.yaLoHaDicho();
  ok(html("spyfall-voto-main").includes(LUGAR.name) && /¿Lo ha dicho bien/.test(html("spyfall-voto-main")), "después se enseña el lugar y se pregunta si acertó");
  existeOnclick(html("spyfall-voto-main"), "última oportunidad (lugar)");
  Spyfall.resolverUltima(true);
  ok(Spyfall.phase === "done" && registro.liga[0].quienes.join() === Spyfall.espias().join(), "si el espía acierta, gana el espía");
  // y si falla
  preparar(1, "hablado"); Spyfall.irAVotar();
  vs().elegir(Spyfall.players.findIndex(n => Spyfall.roles[n].isSpy)); vs().confirmar(); Spyfall.yaLoHaDicho(); registro.liga.length = 0;
  Spyfall.resolverUltima(false);
  ok(Spyfall.phase === "done" && registro.liga.length === 1 && !registro.liga[0].quienes.includes(Spyfall.espias()[0]) && registro.liga[0].quienes.length === 6, "si el espía falla, ganan los demás");

  console.log("\n--- El Espía: «Soy el espía: digo el lugar» ---");
  preparar(1, "hablado");
  Spyfall.declararEspia();
  ok(!Spyfall.reloj.corriendo && Spyfall.phase === "ultima", "se para el reloj");
  ok(/Espía, di el lugar en voz alta/.test(html("spyfall-voto-main")) && !contiene(pantalla(), [LUGAR.name, ...LUGAR.roles]).length, "puerta primero, sin lugar");
  Spyfall.yaLoHaDicho(); ok(html("spyfall-voto-main").includes(LUGAR.name), "se enseña el lugar");
  registro.liga.length = 0; Spyfall.resolverUltima(false);
  ok(registro.liga.length === 1 && registro.liga[0].quienes.length === 6, "si no acierta, ganan los demás");
  preparar(1, "hablado"); Spyfall.declararEspia(); Spyfall.yaLoHaDicho(); registro.liga.length = 0; Spyfall.resolverUltima(true);
  ok(registro.liga[0].quienes.join() === Spyfall.espias().join(), "si acierta, gana el espía");
  preparar(1, "hablado"); Spyfall.declararEspia(); Spyfall.volverAJugar();
  ok(Spyfall.phase === "play" && Spyfall.reloj.corriendo, "«Mejor sigo jugando» vuelve a la partida con el reloj en marcha");

  console.log("\n--- El Espía: el reloj a 0 pasa a la votación ---");
  preparar(1, "hablado");
  Spyfall.reloj.queda = 0; Spyfall.reloj.corriendo = false;
  Spyfall.reloj.o.onEnd();
  ok(Spyfall.phase === "vote" && /¿A quién acusáis\?/.test(html("spyfall-voto-main")), "con el reloj a 0 se abre la votación, no la revelación");
  ok(!/Volver a la partida/.test(html("spyfall-voto-main")), "sin tiempo no se ofrece volver a la partida");

  console.log("\n--- El Espía: votación en secreto con empate ---");
  preparar(1, "secreto");
  Spyfall.irAVotar();
  const P = Spyfall.players, n = P.length; // 7
  ok(/Móvil para /.test(html("spyfall-voto-main")) && html("spyfall-voto-main").includes(P[0]), `puerta «Móvil para ${P[0]}»`);
  ok(!/vt-nom|vt-recuento/.test(html("spyfall-voto-main")), "la puerta no enseña ninguna lista de votos");
  ok(!contiene(pantalla(), secretosEspia()).length, "la votación secreta no enseña lugar ni roles");
  // Votos: P0→P1, P1→P0, P2→P1, P3→P0, P4→P2, P5→P3, P6→P4  => empatan P0 y P1 a 2
  const plan = [[0, 1], [1, 0], [2, 1], [3, 0], [4, 2], [5, 3], [6, 4]];
  for (let t = 0; t < n; t++) {
    ok(/Móvil para /.test(html("spyfall-voto-main")) && html("spyfall-voto-main").includes(P[t]) && !/Votan:|Elegido|vt-fila/.test(html("spyfall-voto-main")), `puerta del voto ${t + 1} sin votos anteriores`);
    if (t === 2) { // retomar justo en la puerta
      const snap = JSON.parse(JSON.stringify(Spyfall.snapshot()));
      ok(snap.voto.fase === "pasar", "la partida a medias se guarda en la puerta del voto");
    }
    vs().ver();
    const lista = html("spyfall-voto-main");
    ok(!lista.includes(`>${P[t]}</button>`), `${P[t]} no puede votarse a sí mismo`);
    ok(!/Elegido| on"/.test(lista.replace(/vt-nom/g, "")) && !/class="vt-nom on"/.test(lista), `${P[t]} no ve votos de otros`);
    if (t === 3) { // partida a medias con un voto sin guardar: se retoma en la puerta, sin ese voto
      vs().elegir(0);
      const snap = JSON.parse(JSON.stringify(Spyfall.snapshot()));
      ok(snap.voto.fase === "pasar" && snap.voto.sel === null && !(P[t] in snap.voto.votos), "un voto sin guardar no se guarda");
      const fases = []; Spyfall.init(); Spyfall.restore(snap);
      ok(Spyfall.phase === "vote" && vs().e.fase === "pasar" && /Móvil para /.test(html("spyfall-voto-main")) && !/vt-nom|Votan:/.test(html("spyfall-voto-main")), "al retomar se cae en la puerta, sin votos a la vista");
      vs().ver();
    }
    const cand = vs().lista();
    vs().elegir(cand.indexOf(P[plan[t][1]]));
    ok(/class="vt-nom on"/.test(html("spyfall-voto-main")), `${P[t]} elige a ${P[plan[t][1]]}`);
    vs().guardar();
  }
  ok(vs().e.fase === "listo" && /Ya han votado todos/.test(html("spyfall-voto-main")) && !/Votan:/.test(html("spyfall-voto-main")), "al acabar hay una puerta antes del recuento");
  { const snap = JSON.parse(JSON.stringify(Spyfall.snapshot())); Spyfall.init(); Spyfall.restore(snap);
    ok(vs().e.fase === "listo" && !/Votan:/.test(html("spyfall-voto-main")), "retomar tras votar cae en la puerta del recuento"); }
  vs().verRecuento();
  let r = html("spyfall-voto-main");
  ok(/Empate a 2 entre/.test(r) && r.includes(P[0]) && r.includes(P[1]) && /Votan: /.test(r), "recuento con nombres y votos, y empate detectado");
  ok(/Votar otra vez entre los empatados/.test(r) && /Decidirlo hablando/.test(r), "se ofrece votar otra vez o decidirlo hablando");
  existeOnclick(r, "recuento con empate");
  { const snap = JSON.parse(JSON.stringify(Spyfall.snapshot())); ok(snap.voto.fase === "listo", "en el recuento se guarda la puerta, no los votos a la vista"); }
  // Segunda vuelta solo entre los empatados
  vs().revotar();
  ok(vs().e.ronda === 2 && vs().e.cand.join() === [P[0], P[1]].join() && /Móvil para /.test(html("spyfall-voto-main")), "segunda vuelta solo entre los empatados");
  const plan2 = [1, 0, 0, 0, 1, 0, 0]; // P0→P1, P1→P0, resto según plan2 (0 = primer empatado)
  for (let t = 0; t < n; t++) {
    vs().ver();
    const cand = vs().lista();
    ok(cand.every(x => [P[0], P[1]].includes(x)) && !cand.includes(P[t]), `voto ${t + 1} de la segunda vuelta: solo entre los empatados, sin votarse a uno mismo`);
    vs().elegir(Math.min(plan2[t], cand.length - 1) === 0 ? 0 : cand.length - 1);
    vs().guardar();
  }
  vs().verRecuento();
  r = html("spyfall-voto-main");
  ok(/Más votado: /.test(r), "la segunda vuelta desempata");
  // Decidirlo hablando
  preparar(1, "secreto"); Spyfall.irAVotar();
  const Q = Spyfall.players;
  for (let t = 0; t < n; t++) { vs().ver(); vs().elegir(vs().lista().indexOf(Q[(t + 1) % n])); vs().guardar(); }
  vs().verRecuento();
  ok(/Empate a 1/.test(html("spyfall-voto-main")), "todos votan a uno distinto: empate general");
  vs().hablando();
  ok(/¿A quién acusáis\?/.test(html("spyfall-voto-main")) && /Hay empate/.test(html("spyfall-voto-main")), "«Decidirlo hablando» abre la acusación entre los empatados");
  ok(!/Volver a la partida/.test(html("spyfall-voto-main")), "con un empate ya no se ofrece volver a la partida");
  // Resultado final de la votación secreta: más votado
  preparar(1, "secreto"); Spyfall.irAVotar();
  const espia = Spyfall.players.find(x => Spyfall.roles[x].isSpy);
  for (let t = 0; t < n; t++) { vs().ver(); const l = vs().lista(); vs().elegir(l.includes(espia) ? l.indexOf(espia) : 0); vs().guardar(); }
  vs().verRecuento();
  ok(new RegExp("Más votado: " + espia).test(html("spyfall-voto-main")) && /Acusar a /.test(html("spyfall-voto-main")), "recuento con un ganador claro y botón para acusarle");
  vs().resolver();
  ok(Spyfall.phase === "ultima" && !contiene(pantalla(), [LUGAR.name, ...LUGAR.roles]).length, "tras el recuento, el espía acusado va a su última oportunidad sin que se vea el lugar");

  console.log("\n--- El Espía: dos espías ---");
  preparar(2, "hablado");
  ok(Spyfall.espias().length === 2, "reparto con 2 espías");
  Spyfall.irAVotar();
  ok(/2 espías/.test(html("spyfall-voto-main")), "la pantalla de acusación explica la regla de 2 espías");
  vs().elegir(Spyfall.players.findIndex(x => !Spyfall.roles[x].isSpy)); registro.liga.length = 0; vs().confirmar();
  ok(Spyfall.phase === "done" && registro.liga[0].quienes.length === 2 && /Ganan los espías/.test(els["spyfall-res-why"].textContent), "acusar a un inocente: ganan los dos espías");
  preparar(2, "hablado"); Spyfall.irAVotar();
  vs().elegir(Spyfall.players.findIndex(x => Spyfall.roles[x].isSpy)); vs().confirmar(); Spyfall.yaLoHaDicho(); registro.liga.length = 0;
  Spyfall.resolverUltima(false);
  ok(registro.liga.length === 1 && registro.liga[0].quienes.length === 5, "pillado un espía que falla: ganan los demás");

  console.log("\n--- El Espía: partida a medias ---");
  preparar(1, "hablado");
  { const s = JSON.parse(JSON.stringify(Spyfall.snapshot())); Spyfall.init(); Spyfall.restore(s);
    ok(Spyfall.phase === "play" && !Spyfall.reloj.corriendo && !contiene(pantalla(), secretosEspia()).length, "retomar en la partida deja el reloj en pausa"); }
  Spyfall.irAVotar(); vs().elegir(0);
  { const s = JSON.parse(JSON.stringify(Spyfall.snapshot())); Spyfall.init(); Spyfall.restore(s);
    ok(Spyfall.phase === "vote" && /¿A quién acusáis\?/.test(html("spyfall-voto-main")), "retomar en la votación hablada vuelve a la lista de acusación");
    ok(/Volver a la partida/.test(html("spyfall-voto-main")), "y se puede volver a la partida");
    Spyfall.volverAJugar(); ok(Spyfall.phase === "play" && !Spyfall.reloj.corriendo, "volver tras retomar deja el reloj en pausa"); }
  preparar(1, "hablado"); Spyfall.irAVotar();
  vs().elegir(Spyfall.players.findIndex(x => Spyfall.roles[x].isSpy)); vs().confirmar(); Spyfall.yaLoHaDicho();
  { const s = JSON.parse(JSON.stringify(Spyfall.snapshot())); Spyfall.init(); Spyfall.restore(s);
    ok(Spyfall.phase === "ultima" && !contiene(pantalla(), [LUGAR.name, ...LUGAR.roles]).length && /Ya lo ha dicho/.test(html("spyfall-voto-main")), "retomar tras «Ya lo ha dicho» cae en la puerta, sin lugar"); }
  Spyfall.resolverUltima(false);
  ok(Spyfall.snapshot() === null, "terminada la ronda no hay nada que retomar");
  Spyfall.init(); Spyfall.startReveal();
  { const s = JSON.parse(JSON.stringify(Spyfall.snapshot())); Spyfall.toggleCard(); Spyfall.init(); Spyfall.restore(s);
    ok(Spyfall.phase === "reveal" && !contiene(pantalla(), secretosEspia()).length, "retomar en el reparto cae en la carta tapada"); }

  // ======================= EL IMPOSTOR =======================
  console.log("\n--- Impostor: reparto y Ver roles ---");
  ajustes.voto = "hablado";
  const prepararU = modo => { ajustes.voto = modo; Undercover.init(); registro.confirmar.length = 0; registro.avisos.length = 0; Undercover.startReveal(); while (Undercover.phase === "reveal") { Undercover.toggleCard(); Undercover.toggleCard(); Undercover.nextPlayer(); } };
  Undercover.init(); Undercover.startReveal();
  ok(Undercover.phase === "reveal" && !contiene(pantalla(), secretosImpostor()).length, "el reparto no enseña palabras antes de abrir la carta");
  Undercover.toggleCard();
  ok(contiene(html("undercover-word-content"), [PAR.civ, PAR.und, "dossier-stamp"]).length > 0, "se ve la palabra al abrir la carta");
  Undercover.toggleCard();
  ok(!contiene(pantalla(), secretosImpostor()).length, "al tapar no queda la palabra");
  Undercover.toggleCard(); Undercover.nextPlayer();
  ok(!contiene(pantalla(), secretosImpostor()).length, "al pasar al siguiente no queda la palabra anterior");
  Undercover.verRoles();
  ok(els["modal-verroles"]._activa && !contiene(pantalla(), secretosImpostor()).length, "Ver roles: lista sin palabras");
  const mw = Undercover.players.find(p => Undercover.roles[p].type === "mrwhite");
  const civ = Undercover.players.find(p => Undercover.roles[p].type === "civilian");
  const lista = (ctx.App.friends).filter(x => Undercover.activePlayers.includes(x));
  VerRoles.elegir(lista.indexOf(mw));
  ok(new RegExp(`Solo ${mw} mira la pantalla`).test(html("verroles-body")) && !contiene(pantalla(), secretosImpostor()).length, "puerta de Mr. White sin papel");
  VerRoles.ver();
  ok(/Mr\. White/.test(html("verroles-body")) && /No tienes palabra/.test(html("verroles-body")), "Mr. White ve que es Mr. White");
  VerRoles.tapar(); VerRoles.elegir(lista.indexOf(civ)); VerRoles.ver();
  ok(html("verroles-body").includes(Undercover.roles[civ].word), "un civil ve su palabra");
  VerRoles.tapar(); VerRoles.cerrar();
  ok(!contiene(pantalla(), secretosImpostor()).length && Undercover.phase === "reveal", "al cerrar no queda nada y se vuelve al reparto");
  Undercover.currentIndex = 0; Undercover.showPlayerReveal();
  while (Undercover.phase === "reveal") { Undercover.toggleCard(); Undercover.toggleCard(); Undercover.nextPlayer(); }
  ok(Undercover.phase === "play", "tras el reparto empieza la ronda");
  Undercover.reloj.reanudar();
  Undercover.verRoles();
  ok(!Undercover.reloj.corriendo, "Ver roles pausa el reloj");
  VerRoles.cerrar();
  ok(Undercover.reloj.corriendo && Undercover.phase === "play", "y lo reanuda al cerrar");

  console.log("\n--- Impostor: votación hablada ---");
  Undercover.irAVotar();
  ok(Undercover.phase === "vote" && !Undercover.reloj.corriendo && /¿A quién acusáis\?/.test(html("undercover-voto-main")), "votación hablada con el reloj parado");
  ok(!contiene(pantalla(), secretosImpostor()).length, "la votación no enseña palabras");
  existeOnclick(html("undercover-voto-main"), "votación del Impostor");
  ok(/Volver a la partida/.test(html("undercover-voto-main")), "se puede volver a la partida");
  vu().volver();
  ok(Undercover.phase === "play" && Undercover.reloj.corriendo, "volver reanuda el reloj");
  Undercover.irAVotar();
  const civiles = () => Undercover.activePlayers.filter(p => Undercover.roles[p].type === "civilian");
  const elegido = civiles()[0];
  vu().elegir(vu().e.cand.indexOf(elegido));
  registro.avisos.length = 0;
  vu().confirmar();
  await new Promise(r => setTimeout(r, 0));
  ok(!Undercover.activePlayers.includes(elegido) && Undercover.phase === "play", "se echa al acusado y la partida sigue");
  ok(registro.avisos.some(a => /Civil/.test(a.sello && a.sello.texto)), "se revela el papel del echado");
  ok(/Votar a quién echar/.test(index), "botón «Votar a quién echar» en la página");

  console.log("\n--- Impostor: votación en secreto con empate ---");
  ajustes.voto = "secreto";
  Undercover.irAVotar();
  const A = [...Undercover.activePlayers], m = A.length; // 6
  ok(/Móvil para /.test(html("undercover-voto-main")) && html("undercover-voto-main").includes(A[0]), "puerta «Móvil para…»");
  const plan3 = [1, 0, 1, 0, 2, 3].slice(0, m); // A0→A1, A1→A0, A2→A1, A3→A0, A4→A2, A5→A3 => empate A0/A1
  for (let t = 0; t < m; t++) {
    ok(!/Votan:|vt-fila|Elegido/.test(html("undercover-voto-main")), `puerta ${t + 1} sin votos`);
    vu().ver(); const c = vu().lista();
    ok(!c.includes(A[t]) && c.length === m - 1, `${A[t]} no se vota a sí mismo`);
    vu().elegir(c.indexOf(A[plan3[t]])); vu().guardar();
  }
  vu().verRecuento();
  ok(/Empate a 2/.test(html("undercover-voto-main")), "recuento con empate");
  vu().revotar();
  ok(vu().e.cand.length === 2 && vu().e.ronda === 2, "segunda vuelta solo entre los empatados");
  // Decidirlo hablando desde el empate
  vu().e.fase = "listo"; vu().e.votos = { [A[0]]: A[1], [A[1]]: A[0] }; vu().e.vots = [A[0], A[1]]; vu().e.turno = 2; vu().verRecuento();
  ok(/Empate a 1/.test(html("undercover-voto-main")), "empate otra vez");
  vu().hablando();
  ok(/Hay empate/.test(html("undercover-voto-main")) && vu().e.cand.length === 2, "decidirlo hablando: solo los empatados");
  { const s = JSON.parse(JSON.stringify(Undercover.snapshot())); Undercover.init(); Undercover.restore(s);
    ok(Undercover.phase === "vote" && /¿A quién acusáis\?/.test(html("undercover-voto-main")), "retomar en la votación"); }

  console.log("\n--- Impostor: Mr. White y partida a medias ---");
  prepararU("hablado"); Undercover.reloj.reanudar();
  Undercover.irAVotar(); const w = Undercover.players.find(p => Undercover.roles[p].type === "mrwhite");
  vu().elegir(vu().e.cand.indexOf(w));
  registro.avisos.length = 0; registro.confirmar.push(false);
  vu().confirmar(); await new Promise(r => setTimeout(r, 0));
  const textos = registro.avisos.map(a => (a.titulo || "") + " " + (a.texto || ""));
  const iPuerta = textos.findIndex(t => /última oportunidad/.test(t)), iConf = textos.findIndex(t => /¿Ha acertado Mr\. White/.test(t));
  ok(iPuerta >= 0 && iConf > iPuerta, "primero la puerta de Mr. White y después la pregunta");
  const palabraCiv = Undercover.roles[Undercover.players.find(p => Undercover.roles[p].type === "civilian")].word;
  ok(!textos.slice(0, iConf).some(t => t.includes(palabraCiv)) && textos[iConf].includes(palabraCiv), "la palabra de los civiles solo sale después de «Ya la ha dicho»");
  ok(Undercover.phase === "play", "si no acierta, la partida sigue");
  prepararU("hablado"); Undercover.irAVotar();
  vu().elegir(vu().e.cand.indexOf(Undercover.players.find(p => Undercover.roles[p].type === "mrwhite")));
  registro.confirmar.push(true); registro.liga.length = 0; vu().confirmar(); await new Promise(r => setTimeout(r, 0));
  ok(Undercover.phase === "done" && registro.liga.length === 1 && /Mr\. White/.test(registro.liga[0].texto), "si Mr. White acierta, gana y se apunta");
  // Ganan los civiles echando a todos los impostores
  prepararU("hablado");
  for (const p of Undercover.players.filter(x => Undercover.roles[x].type === "undercover")) { Undercover.irAVotar(); vu().elegir(vu().e.cand.indexOf(p)); vu().confirmar(); await new Promise(r => setTimeout(r, 0)); }
  const mw2 = Undercover.players.find(x => Undercover.roles[x].type === "mrwhite");
  if (Undercover.phase !== "done") { registro.confirmar.push(false); Undercover.irAVotar(); vu().elegir(vu().e.cand.indexOf(mw2)); registro.liga.length = 0; vu().confirmar(); await new Promise(r => setTimeout(r, 0)); }
  ok(Undercover.phase === "done" && registro.liga.length >= 1, "ganan los civiles y se apunta en Ganadores");
  prepararU("secreto");
  { const s = JSON.parse(JSON.stringify(Undercover.snapshot())); ok(s.phase === "play" && !s.voto, "snapshot en la partida"); }
  Undercover.irAVotar(); vu().ver(); vu().elegir(0);
  { const s = JSON.parse(JSON.stringify(Undercover.snapshot())); Undercover.init(); Undercover.restore(s);
    ok(Undercover.phase === "vote" && vu().e.fase === "pasar" && /Móvil para /.test(html("undercover-voto-main")) && !/vt-nom/.test(html("undercover-voto-main")), "retomar un voto a medias cae en la puerta"); }
  Undercover.init(); Undercover.startReveal();
  { const s = JSON.parse(JSON.stringify(Undercover.snapshot())); Undercover.toggleCard(); Undercover.init(); Undercover.restore(s);
    ok(Undercover.phase === "reveal" && !contiene(pantalla(), secretosImpostor()).length, "retomar en el reparto cae en la carta tapada"); }

  console.log(fallos ? `\n${fallos} fallos` : "\nTodo bien");
  process.exit(fallos ? 1 : 0);
})().catch(e => { console.log("ERROR:", e); process.exit(1); });
