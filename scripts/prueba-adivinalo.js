// Prueba sin navegador de «Adivínalo»: las palabras (todas las de docs/LISTAS_MIMICA.md con su categoría y dificultad),
// la puerta (la palabra no existe en el HTML hasta tocar «Soy …: empezar»), los pases, acierto/paso/fallo (con y sin castigo),
// la corrección en el repaso, que no se repita ninguna palabra, la rotación de equipos y de jugadores, la meta, la partida a medias
// y el registro del juego en la app.
// Uso: node scripts/prueba-adivinalo.js
const fs = require("fs");
const raiz = __dirname + "/..";
const leer = f => fs.readFileSync(raiz + "/" + f, "utf8");
const srcEquipos = leer("equipos.js"), srcPalabras = leer("adivinalo-palabras.js"), srcJuego = leer("adivinalo.js");

let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };

// Azar repetible (para que las pruebas no dependan de la suerte)
let semilla = 12345;
Math.random = () => { semilla = (semilla * 1664525 + 1013904223) % 4294967296; return semilla / 4294967296; };

// data.js (las palabras de Personajes salen de la lista de Time's Up)
const win = {};
new Function("window", leer("data.js"))(win);
const GAMES_DATA = win.GAMES_DATA;

const NOMBRES = n => ["Ana", "Beto", "Carla", "Dani", "Eva", "Fran", "Gema", "Hugo", "Inés", "Jon", "Kira", "Leo"].slice(0, n);

const cargar = (n, o) => {
  o = o || {};
  const els = {};
  const el = id => els[id] || (els[id] = { id, innerHTML: "", textContent: "", style: {}, classList: { add() {}, remove() {} } });
  const store = {};
  const llamadas = { sonidos: [], vibra: [], liga: [], avisos: [], pantalla: [], persist: 0 };
  const ajustes = { fallo: o.fallo || "resta" };
  const ctx = {
    document: { getElementById: el },
    window: { sound: new Proxy({}, { get: (_, m) => () => llamadas.sonidos.push(m) }) },
    navigator: {
      vibrate: p => { llamadas.vibra.push(p); return true; },
      // Bloqueo de pantalla: la petición se resuelve en el acto para poder comprobarla sin esperar
      wakeLock: { request: t => { llamadas.pantalla.push("pide:" + t); return { then(f) { f({ release() { llamadas.pantalla.push("suelta"); }, addEventListener() {} }); return { catch() {} }; } }; } }
    },
    App: { friends: NOMBRES(n || 4), persist: () => { llamadas.persist++; }, stamp: () => {} },
    Ajustes: { get: (g, k) => ajustes[k] },
    Liga: { award: (...a) => llamadas.liga.push(a) },
    Dialogo: { aviso: a => llamadas.avisos.push(a) },
    GAMES_DATA,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 1, clearInterval() {}
  };
  const f = new Function(...Object.keys(ctx), srcEquipos + "\n" + srcPalabras + "\n" + srcJuego + "\nreturn { Equipos, AdivinaPalabras, Adivinalo };");
  const r = f(...Object.values(ctx));
  r.A = r.Adivinalo;
  r.html = () => el("adivinalo-root").innerHTML;
  r.el = el; r.store = store; r.ajustes = ajustes; r.llamadas = llamadas; r.ctx = ctx;
  r.A.init();
  return r;
};

// Prepara una partida: fija las preferencias y los equipos y empieza. Queda en la puerta del primer turno.
const partida = (r, o) => {
  const A = r.A;
  Object.assign(A.prefs, { forma: "mimica", cats: ["canciones", "peliculas", "animales", "objetos"], dif: "mezcla", seg: 60, pases: 1, meta: "p10" }, o.prefs || {});
  A.equipos = o.equipos || [[...r.ctx.App.friends].filter((_, i) => i % 2 === 0), [...r.ctx.App.friends].filter((_, i) => i % 2 === 1)];
  A.empezar();
  return A;
};
const jugar = (A, marcas) => { A.empezarTurno(); marcas.forEach(m => A[m]()); };
const cerrar = A => { A.acabarTurno(); A.siguiente(); };
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

// ============ 1. Las palabras: todas las de LISTAS_MIMICA.md, tal cual ============
{
  const { AdivinaPalabras: P } = cargar(4);
  const md = leer("docs/LISTAS_MIMICA.md").split(/\r?\n/);
  const ids = { "Películas": "peliculas", "Series": "series", "Canciones": "canciones", "Refranes": "refranes", "Oficios": "oficios", "Animales": "animales", "Acciones": "acciones" };
  let cat = null, total = 0, faltan = [], malDif = [], catsVistas = 0;
  for (const l of md) {
    const h = l.match(/^## (.+?) \(\d+\)/);
    if (h) { cat = ids[h[1]]; if (cat) catsVistas++; continue; }
    const m = l.match(/^\*\*(Fácil|Media|Difícil):\*\* (.+)$/);
    if (!m || !cat) continue;
    const dif = { "Fácil": "facil", "Media": "media", "Difícil": "dificil" }[m[1]];
    const lista = P.lista(cat);
    m[2].split(" · ").map(s => s.trim()).forEach(t => {
      total++;
      const w = lista.find(x => x.t === t);
      if (!w) faltan.push(cat + ": " + t);
      else if (w.dif !== dif || w.cat !== cat) malDif.push(cat + ": " + t);
    });
  }
  ok(catsVistas === 7, "El documento tiene las 7 categorías de mímica");
  ok(total === 244, `Se han leído 244 entradas de LISTAS_MIMICA.md (el documento anuncia 243, pero Series trae 34): ${total}`);
  ok(faltan.length === 0, "Todas las entradas de LISTAS_MIMICA.md están, tal cual" + (faltan.length ? " (faltan: " + faltan.join(" | ") + ")" : ""));
  ok(malDif.length === 0, "Cada entrada conserva su categoría y su dificultad" + (malDif.length ? " (mal: " + malDif.join(" | ") + ")" : ""));
  const nuevas = ["objetos", "comida", "lugares", "conceptos"];
  ok(nuevas.every(c => P.lista(c).length === 36 && P.DIFS.every(d => P.lista(c).filter(w => w.dif === d).length === 12)), "Objetos, Comida, Lugares y Conceptos: 36 cada una, 12 por dificultad");
  ok(nuevas.every(c => new Set(P.lista(c).map(w => norm(w.t))).size === 36), "Las categorías nuevas no repiten palabras dentro de sí mismas");
  const pers = P.lista("personajes");
  ok(pers.length === GAMES_DATA.timesup.deck.length && pers.length > 100 && pers.every(w => w.dif === "media"), "Personajes: todos los de Time's Up, en dificultad media");
  ok(P.CATS.length === 12 && P.CATS.every(c => P.lista(c.id).length > 0), "Las 12 categorías tienen palabras");
  ok(P.CATS.every(c => P.lista(c.id).every(w => w.t && w.cat === c.id && ["facil", "media", "dificil"].includes(w.dif))), "Cada palabra lleva categoría y dificultad");
}

// ============ 2. La puerta: la palabra no existe hasta tocar «Soy …: empezar» ============
{
  const r = cargar(4), A = partida(r, {});
  ok(A.fase === "puerta", "Tras «Empezar» se llega a la puerta del primer turno");
  const antes = r.html();
  const proximas = A.mazo.slice(0, 40).map(w => w.t);
  ok(!proximas.some(t => antes.includes(r.A.esc(t))), "Antes de la puerta, ninguna de las próximas palabras está en el HTML");
  ok(/Turno del equipo azul/.test(antes) && /Le toca a Ana\. Pásale el móvil/.test(antes) && /Soy Ana: empezar/.test(antes), "La puerta dice equipo, quién es y «Soy Ana: empezar»");
  ok(A.palabra === null, "En la puerta no hay palabra en el estado");
  ok(/Se juega con el móvil en la mano; el ordenador hace de reloj y marcador/.test(antes), "El aviso del ordenador está en la página");
  A.empezarTurno();
  const w = A.palabra && A.palabra.t;
  ok(A.fase === "turno" && !!w && w === A.mazo[0].t, "Al tocar «Soy Ana: empezar» sale la primera palabra del mazo");
  ok(r.html().includes(A.esc(w)) && !antes.includes(A.esc(w)), "La palabra aparece en el HTML solo después de la puerta");
  A.pausar();
  ok(!r.html().includes(A.esc(w)) && /En pausa/.test(r.html()), "En pausa la palabra se esconde");
  A.reanudar();
  ok(r.html().includes(A.esc(w)), "Al seguir, la palabra vuelve");
}

// ============ 3. Pases ============
{
  for (const pases of [0, 1, 2, 3]) {
    const r = cargar(4), A = partida(r, { prefs: { pases } });
    A.empezarTurno();
    for (let i = 0; i < 10; i++) A.paso();
    const hechos = A.turno.palabras.filter(p => p.estado === "paso").length;
    ok(hechos === pases && A.pasesUsados === pases, `Con ${pases} pase(s) por turno se pasan exactamente ${pases}`);
    ok(!A.puedePasar() && /Sin pases/.test(r.html()) && /ad-b-paso" disabled/.test(r.html()), `Con ${pases}: el botón se apaga y dice «Sin pases»`);
    ok(A.palabra && A.palabra.estado === "pendiente", `Con ${pases}: sigue habiendo palabra en pantalla`);
  }
  const r = cargar(4), A = partida(r, { prefs: { pases: 99 } });
  A.empezarTurno();
  for (let i = 0; i < 25; i++) A.paso();
  ok(A.turno.palabras.filter(p => p.estado === "paso").length === 25 && A.puedePasar(), "Sin límite: se pasa cuantas veces se quiera");
  A.acierto();
  A.cerrarTurno(false); A.siguiente();
  A.empezarTurno();
  const r2 = cargar(4), B = partida(r2, { prefs: { pases: 2 } });
  B.empezarTurno(); B.paso(); B.paso(); B.cerrarTurno(false); B.siguiente(); B.empezarTurno();
  ok(B.pasesUsados === 0 && B.puedePasar(), "Los pases se recuperan en cada turno");
}

// ============ 4. Acierto, paso y fallo suman bien (y «sin castigo») ============
{
  const r = cargar(4), A = partida(r, { prefs: { pases: 3 } });
  jugar(A, ["acierto", "acierto", "acierto", "paso", "fallo", "fallo"]);
  ok(A.puntosTurno(A.turno) === 1, "3 aciertos, 1 paso y 2 fallos = 3 − 2 = 1 punto");
  ok(JSON.stringify(A.marcador()) === "[1,0]", "Solo suma el equipo que juega: marcador [1,0]");
  A.acabarTurno();
  ok(A.turno.palabras.map(p => p.estado).join() === "acierto,acierto,acierto,paso,fallo,fallo,tiempo", "Cada palabra queda marcada y la que estaba en pantalla queda «tiempo» (sin contar)");
  ok(JSON.stringify(A.marcador()) === "[1,0]", "La palabra sin contar no suma ni resta");
  A.siguiente();
  jugar(A, ["acierto", "fallo"]);
  ok(JSON.stringify(A.marcador()) === "[1,0]", "El otro equipo: 1 acierto y 1 fallo = 0");
  A.acabarTurno(); A.siguiente();
  jugar(A, ["fallo", "fallo"]);
  ok(A.marcador()[0] === -1, "Con más fallos que aciertos el marcador baja (puede quedar en negativo): 1 − 2 = −1");
  ok(/−1/.test(r.html()), "El negativo se ve con signo menos");

  const s = cargar(4, { fallo: "nada" }), B = partida(s, { prefs: { pases: 3 } });
  jugar(B, ["acierto", "acierto", "fallo", "fallo", "fallo"]);
  ok(B.puntosTurno(B.turno) === 2 && B.turno.castigo === 0, "Sin castigo: el fallo no resta (2 aciertos y 3 fallos = 2)");
  ok(/sin castigo/.test(s.html()), "El botón de fallo dice «sin castigo»");
  B.acabarTurno(); B.siguiente();
  s.ajustes.fallo = "resta";
  jugar(B, ["acierto", "fallo"]);
  ok(B.puntosTurno(B.turno) === 0 && B.turno.castigo === 1, "Si se cambia a «resta» a mitad de partida, vale desde el siguiente turno");
  ok(B.puntosTurno(B.turnos[0]) === 2, "…y el turno anterior no cambia de puntos");
}

// ============ 5. Se acaba el tiempo ============
{
  const r = cargar(4), A = partida(r, {});
  A.empezarTurno();
  A.acierto();
  const enPantalla = A.palabra.t;
  A.acabarTiempo();
  ok(A.fase === "repaso", "Al acabar el tiempo se pasa al repaso");
  ok(r.llamadas.sonidos.includes("playTimeUp") && r.llamadas.vibra.length === 1, "Suena y vibra al acabar el tiempo");
  const p = A.turno.palabras.find(x => x.t === enPantalla);
  ok(p.estado === "tiempo" && A.puntosTurno(A.turno) === 1, "La palabra que estaba en pantalla no cuenta");
  ok(A.enJuego() === false && (A.acierto(), A.puntosTurno(A.turno) === 1), "Ya no se puede puntuar fuera del turno");
  const q = cargar(4); q.ctx.navigator.vibrate = undefined;
  const B = partida(q, {}); B.empezarTurno();
  let sinFallo = true; try { B.acabarTiempo(); } catch (e) { sinFallo = false; }
  ok(sinFallo && B.fase === "repaso", "Sin vibración en el aparato no falla");
}

// ============ 6. Corregir en el repaso cambia el marcador ============
{
  const r = cargar(4), A = partida(r, { prefs: { pases: 3, meta: "p5" } });
  jugar(A, ["acierto", "acierto", "paso", "fallo"]);
  A.acabarTiempo();
  // palabras: acierto, acierto, paso, fallo, tiempo
  ok(A.marcador()[0] === 1, "Antes de corregir: 2 aciertos y un fallo = 1");
  A.corregir(0);   // acierto -> paso
  ok(A.turno.palabras[0].estado === "paso" && A.marcador()[0] === 0, "Tocar un acierto lo pasa a «paso»: el marcador baja");
  A.corregir(0);   // paso -> fallo
  ok(A.turno.palabras[0].estado === "fallo" && A.marcador()[0] === -1, "Otro toque lo pasa a «fallo»: baja otra vez");
  A.corregir(0);   // fallo -> acierto
  ok(A.turno.palabras[0].estado === "acierto" && A.marcador()[0] === 1, "Otro toque vuelve a «acierto»");
  A.corregir(2);   // paso -> fallo
  A.corregir(2);   // fallo -> acierto
  ok(A.marcador()[0] === 2, "Un paso corregido a acierto suma");
  A.corregir(4);   // tiempo -> acierto
  ok(A.turno.palabras[4].estado === "acierto" && A.marcador()[0] === 3, "La palabra sin contar se puede dar por buena en el repaso");
  ok(/ad-r-acierto/.test(r.html()) && /Este turno: <strong>3<\/strong>/.test(r.html()), "El repaso se repinta con el estado y el total del turno");
  ok(A.fase === "repaso", "Corregir no cierra el repaso");
  A.corregir(99);
  ok(A.fase === "repaso", "Corregir una posición que no existe no hace nada");
}

// ============ 7. La meta se mira al confirmar el repaso (no al acabar el tiempo) ============
{
  const r = cargar(4), A = partida(r, { prefs: { pases: 3, meta: "p5" } });
  A.empezarTurno();
  for (let i = 0; i < 5; i++) A.acierto();
  A.acabarTiempo();
  ok(A.fase === "repaso" && A.ganadores === null, "Con 5 puntos no se acaba al sonar el tiempo: primero el repaso");
  A.corregir(0);   // 5 -> 4
  A.siguiente();
  ok(A.fase === "puerta" && A.turnoN === 1, "Corregido a 4, el repaso confirmado no acaba la partida y sigue el otro equipo");
  A.acabarTurno(); A.siguiente();   // turno del otro equipo, vacío
  jugar(A, ["acierto"]);
  A.acabarTiempo();
  A.corregir(0); A.corregir(0); A.corregir(0);   // el acierto vuelve a acierto: sigue siendo 1 punto... y el equipo A tiene 4
  ok(A.marcador()[0] === 4, "El marcador del primer equipo sigue en 4");
  const r2 = cargar(4), B = partida(r2, { prefs: { pases: 3, meta: "p5" } });
  B.empezarTurno();
  for (let i = 0; i < 4; i++) B.acierto();
  B.acabarTiempo();
  B.corregir(4);   // la palabra sin contar pasa a acierto: 5
  B.siguiente();
  ok(B.fase === "fin" && JSON.stringify(B.ganadores) === "[0]", "Corrigiendo en el repaso se llega a la meta y gana ese equipo al confirmar");
  ok(r2.llamadas.liga.length === 1 && r2.llamadas.liga[0][0] === "adivinalo" && r2.llamadas.liga[0][1].join() === "Ana,Carla", "Se registra en Ganadores con los jugadores del equipo ganador");
  ok(/Gana el equipo azul/.test(r2.html()) && /Otra partida/.test(r2.html()), "La pantalla final dice quién gana y ofrece «Otra partida»");
  B.otraPartida();
  ok(B.fase === "puerta" && B.turnos.length === 0 && B.turnoN === 0 && B.cfg.equipos[0].join() === "Ana,Carla", "«Otra partida» empieza de cero con los mismos equipos");
  ok(r2.llamadas.liga.length === 1, "«Otra partida» no apunta nada nuevo");
}

// ============ 8. No se repiten palabras ============
{
  // Una categoría pequeña, sin límite de pases: se agota
  const r = cargar(4), A = partida(r, { prefs: { cats: ["canciones"], dif: "facil", pases: 99, meta: "r5" } });
  const n = A.mazo.length;
  ok(n === 11, "Canciones fáciles: 11 palabras en el mazo");
  A.empezarTurno();
  for (let i = 0; i < 40; i++) A.paso();
  const salidas = A.turnos.reduce((a, t) => a.concat(t.palabras.map(p => p.t)), []);
  ok(salidas.length === n && new Set(salidas).size === n, "Todas salen una vez y ninguna se repite (los pases tampoco vuelven)");
  ok(A.fase === "repaso" && /acabado las palabras/.test(r.html()), "Al agotarse el mazo el turno termina y lo dice");
  A.siguiente();
  ok(A.fase === "fin" && A.ganadores.length === 2 && /Empate/.test(r.html()), "Sin palabras, la partida termina (aquí en empate)");

  // Partida larga con muchas categorías: nunca una palabra dos veces
  const s = cargar(6), B = partida(s, { prefs: { cats: s.AdivinaPalabras.CATS.map(c => c.id), dif: "mezcla", pases: 99, meta: "r5", seg: 120 } });
  const total = B.mazo.length;
  let vueltas = 0;
  while (B.fase !== "fin" && vueltas++ < 600) {
    if (B.fase === "puerta") B.empezarTurno();
    if (B.fase === "turno") { for (let i = 0; i < 17 && B.fase === "turno"; i++) (i % 3 === 0 ? B.paso() : B.acierto()); if (B.fase === "turno") B.acabarTurno(); }
    if (B.fase === "repaso") B.siguiente();
  }
  const todas = B.turnos.reduce((a, t) => a.concat(t.palabras.map(p => norm(p.t))), []);
  ok(todas.length > 100 && new Set(todas).size === todas.length, `En una partida larga (${todas.length} palabras) no sale ninguna dos veces`);
  ok(B.fase === "fin" && B.turnoN + 1 >= 10, "La partida llega a su fin por rondas");
  ok(total === new Set(B.mazo.map(w => norm(w.t))).size, "El mazo no tiene palabras repetidas aunque estén en dos categorías");

  // Dos categorías que comparten palabras (Harry Potter, Spider-Man…)
  const c = cargar(4);
  const bruto = [].concat(c.AdivinaPalabras.lista("peliculas"), c.AdivinaPalabras.lista("personajes")).map(w => norm(w.t));
  const unico = c.A.reunir(["peliculas", "personajes"], "mezcla");
  ok(bruto.length > new Set(bruto).size && unico.length === new Set(bruto).size, "Películas y Personajes comparten palabras: en el mazo entran una sola vez");
}

// ============ 9. Rotación de equipos y de jugadores ============
{
  const r = cargar(4), A = partida(r, { prefs: { meta: "r5" } });
  const seq = [];
  for (let i = 0; i < 8; i++) {
    A.empezarTurno();
    seq.push(A.turno.equipo + ":" + A.turno.jugador);
    cerrar(A);
  }
  ok(seq.join(" ") === "0:Ana 1:Beto 0:Carla 1:Dani 0:Ana 1:Beto 0:Carla 1:Dani", "2 equipos de 2: los equipos se alternan y dentro de cada equipo rota quien hace adivinar (" + seq.join(" ") + ")");

  // 7 jugadores en 3 equipos desiguales
  const s = cargar(7), B = partida(s, { equipos: [["Ana", "Beto", "Carla"], ["Dani", "Eva"], ["Fran", "Gema"]], prefs: { meta: "r5" } });
  const sec = [];
  for (let i = 0; i < 12; i++) { B.empezarTurno(); sec.push(B.turno.equipo + B.turno.jugador); cerrar(B); }
  ok(sec.join(" ") === "0Ana 1Dani 2Fran 0Beto 1Eva 2Gema 0Carla 1Dani 2Fran 0Ana 1Eva 2Gema", "3 equipos (3, 2 y 2): cada equipo rota a su ritmo (" + sec.join(" ") + ")");
  const antes = cargar(4), C = partida(antes, {});
  ok(/Ronda 1/.test(antes.html()), "La puerta dice la ronda");
  C.empezarTurno(); cerrar(C);
  ok(!/Ronda 2/.test(antes.html()), "La ronda sigue en 1 mientras no han jugado todos los equipos");
  C.empezarTurno(); cerrar(C);
  ok(/Ronda 2/.test(antes.html()) && /Turno del equipo azul/.test(antes.html()) && /Le toca a Carla/.test(antes.html()), "Tras jugar todos los equipos empieza la ronda 2 y vuelve el azul con otra persona");
  ok(/Siguiente: equipo naranja/.test((() => { const x = cargar(4), D = partida(x, {}); D.empezarTurno(); D.acabarTurno(); return x.html(); })()), "El repaso ofrece «Siguiente: equipo naranja»");
}

// ============ 10. Por rondas ============
{
  const r = cargar(4), A = partida(r, { prefs: { meta: "r2", pases: 3 } });
  jugar(A, ["acierto", "acierto"]); cerrar(A);    // azul 2
  jugar(A, ["acierto"]); cerrar(A);               // naranja 1
  jugar(A, ["acierto"]); A.acabarTurno();         // azul 3
  A.siguiente();
  ok(A.fase === "puerta", "Con meta de 2 rondas no se acaba a mitad de la segunda ronda");
  jugar(A, ["fallo", "fallo", "fallo"]); A.acabarTurno();   // naranja 1 − 3 = −2
  ok(/Ver el resultado/.test(r.html()), "En el último turno el botón dice «Ver el resultado»");
  A.siguiente();
  ok(A.fase === "fin" && JSON.stringify(A.ganadores) === "[0]" && /Gana el equipo azul/.test(r.html()), "Al acabar las rondas gana el equipo con más puntos");
  ok(r.llamadas.liga[0][2] === 1 && /3-/.test(r.llamadas.liga[0][3]), "Ganadores guarda el marcador");
  const s = cargar(4), B = partida(s, { prefs: { meta: "r2" } });
  for (let i = 0; i < 4; i++) { B.empezarTurno(); cerrar(B); }
  ok(B.fase === "fin" && B.ganadores.length === 2 && s.llamadas.liga[0][1].length === 4, "Si empatan, empatan los dos y se apuntan todos");
}

// ============ 11. Preparación: preferencias, categorías, equipos y casos límite ============
{
  const r = cargar(6), A = r.A;
  ok(A.prefs.forma === "mimica" && A.prefs.cats.join() === "peliculas,series,canciones,refranes,personajes", "Por defecto: Mímica con sus categorías");
  A.setForma("dibujar");
  ok(A.prefs.cats.join() === "objetos,animales,acciones", "Cada forma premarca sus categorías (Dibujar: objetos, animales y acciones)");
  A.setForma("tararear");
  ok(A.prefs.cats.join() === "canciones", "Tararear va con canciones");
  A.alternarCat("peliculas"); A.alternarCat("canciones");
  ok(A.prefs.cats.join() === "peliculas", "Las categorías se pueden cambiar (varias a la vez)");
  A.alternarCat("series");
  A.setPref("dif", "dificil"); A.setPref("seg", 90); A.setPref("pases", 3); A.setPref("meta", "r3");
  const guardado = JSON.parse(r.store.adivinalo_prefs);
  ok(guardado.seg === 90 && guardado.pases === 3 && guardado.meta === "r3" && guardado.dif === "dificil" && guardado.cats.join() === "peliculas,series", "Todo se guarda en localStorage");
  // Otra «sesión» con los mismos datos guardados
  const r2 = cargar(6);
  Object.keys(r.store).forEach(k => { r2.store[k] = r.store[k]; });
  r2.A.init();
  ok(r2.A.prefs.seg === 90 && r2.A.prefs.pases === 3 && r2.A.prefs.meta === "r3" && r2.A.prefs.forma === "tararear" && r2.A.prefs.cats.join() === "peliculas,series", "La próxima vez se recuerdan los ajustes");
  r2.store.adivinalo_prefs = JSON.stringify({ forma: "x", seg: 7, pases: 9, meta: "p3", k: 8, cats: ["nada"] });
  r2.A.init();
  ok(r2.A.prefs.forma === "mimica" && r2.A.prefs.seg === 60 && r2.A.prefs.pases === 1 && r2.A.prefs.meta === "p10" && r2.A.prefs.cats.join() === r2.A.CATS_DE.mimica.join(), "Los ajustes guardados que no valen se ignoran");

  // Sin palabras: no se puede empezar
  const e = cargar(4);
  e.A.prefs.cats = ["personajes"]; e.A.prefs.dif = "facil"; e.A.pintar();
  ok(!e.A.puedeEmpezar() && /no queda ninguna palabra/.test(e.html()) && /class="btn btn-primary ad-boton" disabled/.test(e.html()), "Personajes en fácil no deja ninguna palabra: «Empezar» se apaga y lo explica");
  e.A.empezar();
  ok(e.A.fase === "prep", "Y «Empezar» no hace nada");
  e.A.prefs.cats = []; e.A.pintar();
  ok(!e.A.puedeEmpezar(), "Sin categorías tampoco se empieza");

  // Equipos
  const n = cargar(5);
  ok(n.A.kMax(5) === 2 && n.A.kMax(4) === 2 && n.A.kMax(6) === 3 && n.A.kMax(8) === 4 && n.A.kMax(12) === 4 && n.A.kMax(3) === 1, "Equipos posibles: de 2 a 4, siempre con 2 personas como mínimo");
  n.A.setK(4);
  ok(n.A.equipos.length === 2, "Con 5 jugadores no se pueden hacer 4 equipos");
  ok(n.A.equipos.every(x => x.length >= 2) && [].concat(...n.A.equipos).sort().join() === NOMBRES(5).sort().join(), "El reparto es de todos, cada uno una vez, equipos de al menos 2");
  n.A.equipos = [["Ana", "Beto"], ["Carla", "Dani", "Eva"]];
  n.A.tocar(0, 0);
  ok(n.A.equipos[0].length === 2 && n.llamadas.avisos.length === 1, "No se deja a un equipo con menos de 2");
  n.A.tocar(1, 2);
  ok(JSON.stringify(n.A.equipos) === JSON.stringify([["Ana", "Beto", "Eva"], ["Carla", "Dani"]]), "Tocar a alguien lo pasa al equipo siguiente");
  const m = cargar(8);
  m.A.setK(4);
  ok(m.A.equipos.length === 4 && m.A.equipos.every(x => x.length === 2), "8 jugadores en 4 equipos: 2 y 2 y 2 y 2");
  ok(/Equipo rojo/.test(m.html()) && /Equipo verde/.test(m.html()), "Los equipos se llaman azul, naranja, verde y rojo");
  // Reutiliza el último reparto de «Equipos y quién empieza»
  const u = cargar(6);
  u.Equipos.guardar([["Ana", "Beto"], ["Carla", "Dani"], ["Eva", "Fran"]], 3);
  u.A.init();
  ok(u.A.equipos.length === 3 && u.A.equipos[1].join() === "Carla,Dani" && u.A.prefs.k === 3, "Se reutiliza el último reparto de «Equipos y quién empieza»");
  u.Equipos.guardar([["Ana"], ["Beto"], ["Carla", "Dani", "Eva", "Fran"]], 3);
  u.A.init();
  ok(u.A.equipos.length === 2 && u.A.equipos.every(x => x.length >= 2), "Si ese reparto deja a alguien solo, no se usa y se hace uno nuevo");
  u.Equipos.guardar([["Ana", "Beto"], ["Carla", "Dani"]], 2);
  u.A.init();
  ok(u.A.equipos.length === 2 && [].concat(...u.A.equipos).length === 6, "Si el reparto guardado es de otros jugadores, tampoco");
  // Pocos jugadores
  const p = cargar(3);
  ok(!p.A.puedeEmpezar() && /al menos 4 jugadores/.test(p.html()), "Con 3 jugadores se avisa de que hacen falta 4");
  ok(cargar(12).A.jug().length === 12 && cargar(12).A.kMax(12) === 4, "Hasta 12 jugadores");
}

// ============ 12. Mezcla ============
{
  const r = cargar(4), A = partida(r, { prefs: { forma: "mezcla", cats: r.AdivinaPalabras.CATS.map(c => c.id), pases: 99 } });
  A.empezarTurno();
  const vistas = new Set();
  let bien = true;
  for (let i = 0; i < 300 && A.fase === "turno"; i++) {
    const p = A.palabra;
    vistas.add(p.forma);
    if (!A.FORMAS_DE_CAT[p.cat].includes(p.forma)) bien = false;
    if (p.forma === "tararear" && p.cat !== "canciones") bien = false;
    A.paso();
  }
  ok(bien && vistas.size >= 3, `En Mezcla cada palabra trae una forma que le encaja (salieron: ${[...vistas].join(", ")})`);
  const s = cargar(4), B = partida(s, { prefs: { forma: "mezcla" } });
  B.empezarTurno();
  ok(s.html().includes(B.nombreForma(B.palabra.forma)) && /ad-regla-corta/.test(s.html()), "En Mezcla la forma sorteada sale en pantalla, con su regla");
  const t = cargar(4), C = partida(t, { prefs: { forma: "dibujar", cats: ["objetos"] } });
  C.empezarTurno();
  ok(C.palabra.forma === "dibujar" && !/ad-regla-corta/.test(t.html()), "En una forma fija no se repite la regla en cada palabra");
}

// ============ 13. Chuleta ============
{
  const r = cargar(4), A = r.A;
  const mim = A.chuletaHtml("mimica", true);
  ok(/Sin hablar ni hacer ruidos/.test(mim) && /manivela de una cámara antigua/.test(mim) && /comillas con los dedos/.test(mim) && /cuatro patas/.test(mim) && /mono de trabajo/.test(mim) && /silueta/.test(mim) && /correr sin moverse del sitio/.test(mim) && /Número de palabras/.test(mim), "La chuleta de Mímica trae las reglas y los gestos de categoría");
  ok(/Ni letras ni números/.test(A.chuletaHtml("dibujar")) && /rayas para las sílabas/.test(A.chuletaHtml("dibujar")), "Dibujar: ni letras ni números, rayas para sílabas");
  ok(/sin traducirla/.test(A.chuletaHtml("describir")), "Describir: sin decir la palabra ni traducirla");
  ok(/solo melodía|Solo melodía/.test(A.chuletaHtml("tararear")), "Tararear: solo melodía");
  ok(/Sin chuleta/.test(A.chuletaHtml("libre")), "Libre: sin chuleta");
  ok(/Chuleta de reglas/.test(A.prepHtml()), "La chuleta sale en la preparación");
}

// ============ 14. Partida a medias y salida ============
{
  const r = cargar(4), A = partida(r, { prefs: { pases: 3 } });
  ok(A.snapshot() !== null && A.snapshot().fase === "puerta", "En la puerta ya se puede guardar la partida");
  jugar(A, ["acierto", "acierto", "paso"]);
  const quedaba = A.palabra.t;
  const snap = JSON.parse(JSON.stringify(A.snapshot()));
  const usadas = A.idx;
  const s = cargar(4);
  s.A.restore(snap);
  ok(s.A.fase === "repaso" && s.A.marcador()[0] === 2, "Al seguir una partida a medias del turno se vuelve al repaso, con los puntos que había");
  ok(s.A.turno.palabras.find(p => p.t === quedaba).estado === "tiempo", "La palabra que estaba en pantalla queda sin contar");
  s.A.siguiente();
  s.A.empezarTurno();
  ok(s.A.idx === usadas + 1 && !s.A.turnos[0].palabras.some(p => p.t === s.A.palabra.t), "Seguir la partida no repite palabras ya vistas");
  const p = cargar(4), B = partida(p, {});
  ok(p.A.snapshot() && B.snapshot().fase === "puerta", "Snapshot en la puerta");
  const q = cargar(4); q.A.restore(JSON.parse(JSON.stringify(B.snapshot())));
  ok(q.A.fase === "puerta" && q.A.palabra === null && !q.A.mazo.slice(0, 40).some(w => q.html().includes(q.A.esc(w.t))), "Restaurar en la puerta no enseña la palabra");
  const e = cargar(4);
  ok(e.A.snapshot() === null, "En la preparación no hay nada que guardar");
  A.acabarTurno(); A.limpiar();
  ok(A.iv === null, "Al salir no queda el reloj corriendo");
  const t = cargar(4), C = partida(t, {});
  C.empezarTurno();
  C.limpiar();
  ok(C.pausado && C.iv === null, "Si se sale a mitad de turno, el reloj queda en pausa");
}

// ============ 15. Reloj ============
{
  const r = cargar(4), A = partida(r, { prefs: { seg: 30 } });
  A.empezarTurno();
  ok(A.total === 30 && A.iv !== null && /role="timer"[^>]*>30</.test(r.html()), "El reloj arranca con el tiempo elegido");
  A.fin = Date.now() - 1;
  A.tic();
  ok(A.fase === "repaso" && A.iv === null, "Al llegar a cero el turno acaba y el reloj se para");
  const s = cargar(4), B = partida(s, { prefs: { seg: 90 } });
  B.empezarTurno();
  B.fin = Date.now() + 75000;
  B.tic();
  ok(s.el("ad-reloj-num").textContent === "1:15", "Pasados 15 s de 90 el reloj marca 1:15");
}

// ============ 15b. La pantalla no se apaga durante el turno ============
{
  const r = cargar(4), A = partida(r, {});
  ok(r.llamadas.pantalla.length === 0, "En la puerta no se bloquea la pantalla");
  A.empezarTurno();
  ok(r.llamadas.pantalla.join() === "pide:screen", "Al empezar el turno se pide mantener la pantalla encendida");
  A.pausar();
  ok(r.llamadas.pantalla.join() === "pide:screen,suelta", "En pausa se suelta");
  A.reanudar();
  ok(r.llamadas.pantalla.join() === "pide:screen,suelta,pide:screen", "Al seguir se vuelve a pedir");
  A.acabarTiempo();
  ok(r.llamadas.pantalla.join() === "pide:screen,suelta,pide:screen,suelta", "Al empezar el repaso se suelta");
  const s = cargar(4); s.ctx.navigator.wakeLock = undefined;
  const B = partida(s, {});
  let bien = true; try { B.empezarTurno(); B.acabarTiempo(); } catch (e) { bien = false; }
  ok(bien && B.fase === "repaso", "Sin bloqueo de pantalla en el aparato no falla");
}

// ============ 16. Seguridad del HTML ============
{
  const r = cargar(4);
  r.ctx.App.friends = ["<b>Ana</b>", "Beto", "C&rla", "Dani"];
  r.A.init();
  r.A.equipos = [["<b>Ana</b>", "Beto"], ["C&rla", "Dani"]];
  r.A.empezar();
  ok(!r.html().includes("<b>Ana</b>") && r.html().includes("&lt;b&gt;Ana&lt;/b&gt;"), "Los nombres se escapan en la puerta");
}

// ============ 17. Registro del juego en la app ============
{
  const idx = leer("index.html"), app = leer("app.js"), sw = leer("sw.js"), liga = leer("liga.js"), aj = leer("ajustes.js");
  ok(/class="game-item adivinalo"[^>]*data-cats="mesa grupo"[^>]*openGame\('adivinalo'\)/.test(idx), "La tarjeta del hub está registrada");
  ok(idx.includes('src="assets/juegos/adivinalo.webp"'), "La tarjeta apunta a assets/juegos/adivinalo.webp");
  ok(/<section id="view-adivinalo" class="view"><div id="adivinalo-root">/.test(idx), "Está la vista del juego");
  ok(idx.indexOf("adivinalo-palabras.js") > idx.indexOf("data.js") && idx.indexOf("adivinalo.js") > idx.indexOf("adivinalo-palabras.js") && idx.indexOf("adivinalo.js") < idx.indexOf('src="app.js"'), "Los scripts cargan en orden (datos, palabras, juego, app)");
  ok(/adivinalo: "Adivínalo"/.test(app) && /adivinalo: typeof Adivinalo/.test(app), "Título y controlador en app.js");
  ok(/MINIMOS: \{[^}]*adivinalo: 4/.test(app) && /MAXIMOS: \{[^}]*adivinalo: 12/.test(app), "Mínimo 4 y máximo 12 jugadores");
  ok(/JUEGOS_CON_JUGADORES: \[[^\]]*"adivinalo"/.test(app), "Pregunta «¿Quién juega?»");
  ok(/adivinalo: \{\s*title: "Reglas: Adivínalo"/.test(app), "Tiene reglas en la ayuda");
  ok(/adivinalo: "Adivínalo"/.test(liga), "Ganadores sabe cómo se llama");
  ok(/adivinalo: \[\s*\{ key: "fallo"/.test(aj), "Ajustes tiene la opción de fallo");
  ok(/CACHE_NAME = 'party-games-hub-v\d+'/.test(sw) && sw.includes("'./adivinalo.js'") && sw.includes("'./adivinalo-palabras.js'"), "Service worker: precachea los dos archivos nuevos");
  ok(sw.includes("'./assets/juegos/adivinalo.webp'") && sw.includes("'./assets/juegos/ico/adivinalo.webp'"), "Las imágenes de la tarjeta se precachean");
  ok(/body\[data-game="adivinalo"\]/.test(leer("style.css")) && /#view-adivinalo\.active/.test(leer("style.css")), "Hay estilos del juego y diseño propio de escritorio");
  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(leer("adivinalo.js") + leer("adivinalo-palabras.js")), "Sin emojis en la interfaz");
  const crlf = f => /\r\n/.test(leer(f)), lf = f => /(^|[^\r])\n/.test(leer(f));
  ok(["adivinalo.js", "adivinalo-palabras.js"].every(f => crlf("equipos.js") ? (crlf(f) && !lf(f)) : !crlf(f)), "Los archivos nuevos terminan las líneas igual que equipos.js");
}

console.log(fallos ? `\n${fallos} fallo(s)` : "\nTodo bien");
process.exit(fallos ? 1 : 0);
