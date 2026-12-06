// Prueba sin navegador de «Patata bomba»: el contenido (preguntas, palabras, prendas), cada tipo de prueba (se genera, se supera, se falla),
// el teclado propio, la mecha secreta, el orden de las pruebas, los permisos de movimiento y micrófono, las vidas, las prendas
// y el registro del juego en la app.
// Uso: node scripts/prueba-patata.js
const fs = require("fs");
const raiz = __dirname + "/..";
const leer = f => fs.readFileSync(raiz + "/" + f, "utf8");
const srcContenido = leer("patata-contenido.js"), srcJuego = leer("patata.js");

let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };

// Azar repetible (para que las pruebas no dependan de la suerte)
let semilla = 20261205;
Math.random = () => { semilla = (semilla * 1664525 + 1013904223) % 4294967296; return semilla / 4294967296; };

const NOMBRES = n => ["Ana", "Beto", "Carla", "Dani", "Eva", "Fran", "Gema", "Hugo", "Inés", "Jon", "Kira", "Leo"].slice(0, n);

// Un elemento de pantalla de mentira (aguanta cualquier cosa que le haga la prueba)
const elFalso = id => {
  const clases = new Set();
  const e = {
    id, innerHTML: "", textContent: "", style: {}, dataset: {}, disabled: false, clases,
    classList: { add: c => clases.add(c), remove: c => clases.delete(c), toggle: (c, on) => { if (on === undefined ? !clases.has(c) : on) clases.add(c); else clases.delete(c); }, contains: c => clases.has(c) },
    querySelector: () => elFalso("q"), querySelectorAll: () => [elFalso("q")], addEventListener() {}, closest: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }), setPointerCapture() {}
  };
  return e;
};

// Carga el juego con un entorno de mentira.
// o.mov: "datos" (el sensor da datos) | "sin" (existe pero no da datos) | "denegado" | "ausente"
const cargar = (n, o) => {
  o = o || {};
  const els = {};
  const el = id => els[id] || (els[id] = elFalso(id));
  const store = {};
  const reloj = { t: 1000000 };
  const L = { sonidos: [], vibra: [], liga: [], avisos: [], pantalla: [], persist: 0, permisos: 0, micro: 0, pistasParadas: 0, ctxCerrado: 0, intervalos: new Set(), escuchas: [] };
  let idIv = 100;
  const ajustes = { pase: o.pase || "libre", prendas: o.prendas || "con" };
  const handlers = {};
  const sensorDeMovimiento = o.mov === "ausente" ? undefined : { requestPermission: o.mov === "denegado" ? () => { L.permisos++; return Promise.resolve("denied"); } : o.sinPedir ? undefined : () => { L.permisos++; return Promise.resolve("granted"); } };
  const ctx = {
    document: { getElementById: el, addEventListener: (t, f) => { handlers[t] = f; }, visibilityState: "visible" },
    window: {
      sound: new Proxy({}, { get: (_, m) => (...a) => L.sonidos.push(m) }),
      addEventListener: (t, f) => {
        L.escuchas.push(t);
        if (t === "devicemotion" && (o.mov || "datos") === "datos") Promise.resolve().then(() => f({ accelerationIncludingGravity: { x: 0, y: 0, z: 9.8 } }));
      },
      removeEventListener: t => { L.escuchas = L.escuchas.filter(x => x !== t); },
      AudioContext: function () {
        return { createAnalyser: () => ({ fftSize: 0, getFloatTimeDomainData() {} }), createMediaStreamSource: () => ({ connect() {} }), close: () => { L.ctxCerrado++; } };
      }
    },
    navigator: {
      userAgent: "Mozilla/5.0 (Linux; Android 14)",
      vibrate: p => { L.vibra.push(p); return true; },
      wakeLock: { request: t => { L.pantalla.push("pide"); return Promise.resolve({ release() { L.pantalla.push("suelta"); }, addEventListener() {} }); } },
      mediaDevices: { getUserMedia: () => { L.micro++; return o.micro === "denegado" ? Promise.reject(new Error("no")) : Promise.resolve({ getTracks: () => [{ stop: () => { L.pistasParadas++; } }] }); } }
    },
    DeviceMotionEvent: sensorDeMovimiento,
    App: { friends: NOMBRES(n || 4), persist: () => { L.persist++; }, stamp: () => {} },
    Ajustes: { get: (g, k) => ajustes[k] },
    Liga: { award: (...a) => L.liga.push(a) },
    Dialogo: { aviso: a => L.avisos.push(a) },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    setTimeout: f => { Promise.resolve().then(f); return 1; }, clearTimeout() {},
    setInterval: () => { const i = ++idIv; L.intervalos.add(i); return i; }, clearInterval: i => { L.intervalos.delete(i); }
  };
  const f = new Function(...Object.keys(ctx), srcContenido + "\n" + srcJuego + "\nreturn { Patata, PatataContenido };");
  const r = f(...Object.values(ctx));
  r.P = r.Patata; r.C = r.PatataContenido;
  r.P.ahora = () => reloj.t;
  r.reloj = reloj; r.L = L; r.ajustes = ajustes; r.store = store; r.el = el; r.ctx = ctx; r.vis = handlers;
  r.html = () => el("patata-root").innerHTML;
  r.avanza = ms => { reloj.t += ms; r.P.tic(); };
  r.P.init();
  return r;
};

// Enciende la mecha con las preferencias dadas (async: espera a los permisos)
const encender = async (r, prefs) => {
  Object.assign(r.P.prefs, prefs || {});
  if (prefs && prefs.fams) r.P.prefs.fams = Object.assign({}, r.P.porDefecto().fams, prefs.fams);
  return r.P.encender();
};
// Fuerza la explosión sin esperar: la mecha es secreta, así que se pone el reloj en su fin
const explota = r => { r.reloj.t = r.P.mecha.fin + 1; r.P.tic(); };
// Una ronda completa: explosión, a quién, y la prenda cumplida
const ronda = async (r, nombre) => {
  if (r.P.fase === "prep") await r.P.encender(); else await r.P.encender();
  explota(r);
  r.P.marcar(nombre);
  if (r.P.fase === "prenda") r.P.cumplida();
};

(async () => {
  const base = cargar(4);
  const P0 = base.P, C0 = base.C;

  // ============ 1. Contenido: recuentos y validez ============
  {
    const C = C0, Q = C.PREGUNTAS;
    const por = {};
    Q.forEach(q => { por[q.tipo] = (por[q.tipo] || 0) + 1; });
    ok(Q.length >= 400, `Hay al menos 400 preguntas de trivia (${Q.length}): ${JSON.stringify(por)}`);
    ok(["vf", "capital", "mas", "quien", "intruso", "sigloO", "sigloN", "anio", "cuantos"].every(t => por[t] >= 30), "Cada tipo de pregunta tiene al menos 30");
    ok(new Set(Q.map(q => q.id)).size === Q.length, "Los id de las preguntas son únicos");
    ok(Q.every(q => q.d === 1 || q.d === 2), "Todas las preguntas llevan dificultad 1 o 2");
    ok(Q.every(q => typeof q.t === "string" && q.t.trim().length > 5), "Ninguna pregunta tiene el texto vacío");
    const claves = Q.map(q => q.tipo + "|" + q.t.toLowerCase() + (q.tipo === "intruso" ? "|" + q.o.slice().sort().join() : ""));
    ok(new Set(claves).size === claves.length, "No hay dos preguntas iguales del mismo tipo");

    const conOpciones = Q.filter(q => q.o);
    const malas = [];
    conOpciones.forEach(q => {
      const lim = q.tipo === "vf" || q.tipo === "mas" ? 2 : q.tipo === "sigloO" ? 3 : 4;
      const n = q.o.map(x => String(x).trim().toLowerCase());
      if (!Array.isArray(q.o) || q.o.length < 2 || q.o.length > 4) malas.push(q.id + " nº de opciones");
      if (q.o.length !== lim) malas.push(q.id + " debía tener " + lim);
      if (new Set(n).size !== n.length) malas.push(q.id + " opciones repetidas");
      if (!Number.isInteger(q.c) || q.c < 0 || q.c >= q.o.length) malas.push(q.id + " índice fuera de rango");
      if (q.o.some(x => typeof x !== "string" || !x.trim())) malas.push(q.id + " opción vacía");
    });
    ok(malas.length === 0, "Preguntas con opciones: 2 a 4, sin repetidas, índice correcto en rango" + (malas.length ? " -> " + malas.slice(0, 5).join("; ") : ""));
    const posiciones = {};
    conOpciones.filter(q => q.o.length === 4).forEach(q => { posiciones[q.c] = (posiciones[q.c] || 0) + 1; });
    ok(Object.keys(posiciones).length === 4 && Math.max(...Object.values(posiciones)) < Q.length * 0.5, "La respuesta correcta cae en todas las posiciones (no siempre en la misma): " + JSON.stringify(posiciones));
    const vf = Q.filter(q => q.tipo === "vf");
    ok(vf.every(q => q.o[0] === "Verdadero" && q.o[1] === "Falso") && vf.some(q => q.c === 0) && vf.some(q => q.c === 1), "Verdadero o falso: opciones fijas y hay verdaderas y falsas");
    const intr = Q.filter(q => q.tipo === "intruso");
    ok(intr.every(q => q.o.length === 4), "Intruso: siempre cuatro cosas");

    const num = Q.filter(q => q.n !== undefined);
    ok(num.length > 100 && num.every(q => Number.isInteger(q.n) && q.n >= 0), `Numéricas: todas enteras y no negativas (${num.length})`);
    ok(num.filter(q => q.tipo === "sigloN").every(q => q.n >= 1 && q.n <= 21), "Siglos con teclado: entre 1 y 21");
    ok(num.filter(q => q.tipo === "anio").every(q => q.n >= 400 && q.n <= 2026), "Años: entre 400 y 2026");
    // El siglo se calcula del año: no pueden contradecirse
    const eventos = C.EVENTOS.map(e => ({ que: e[0], anio: e[1] }));
    const incoherentes = [];
    Q.filter(q => q.tipo === "sigloN").forEach(q => {
      const ev = eventos.find(e => q.t.includes(e.que + "?"));
      if (!ev || q.n !== Math.floor((ev.anio - 1) / 100) + 1) incoherentes.push(q.id);
    });
    Q.filter(q => q.tipo === "sigloO").forEach(q => {
      const ev = eventos.find(e => q.t.includes(e.que + "?"));
      if (!ev || q.o[q.c] !== C.romano(Math.floor((ev.anio - 1) / 100) + 1)) incoherentes.push(q.id);
    });
    ok(incoherentes.length === 0, "Siglos coherentes con el año del hecho" + (incoherentes.length ? " -> " + incoherentes.join(",") : ""));
    ok(C.romano(15) === "XV" && C.romano(9) === "IX" && C.romano(21) === "XXI" && C.siglo(1492) === 15 && C.siglo(1900) === 19 && C.siglo(1901) === 20, "Números romanos y siglos de ejemplo (1492 es el XV)");
    ok(Q.some(q => q.tipo === "cuantos" && /araña/.test(q.t) && q.n === 8) && Q.some(q => q.tipo === "anio" && /Luna/.test(q.t) && q.n === 1969), "Salen los ejemplos de la ficha (patas de araña, Luna)");

    // Palabras y retos
    const pal = C.PALABRAS;
    ok(pal.length >= 90, `Palabras para las pruebas de letras (${pal.length})`);
    ok(pal.every(w => /^[A-ZÁÉÍÓÚÜÑ]+$/.test(w[0]) && w[0].length >= 4 && w[1]), "Palabras en mayúsculas, de 4 letras o más y con pista");
    ok(new Set(pal.map(w => w[0])).size === pal.length, "No hay palabras repetidas");
    ok(pal.every(w => w[0].split("").some((c, i) => i >= 1 && /[AEIOUÁÉÍÓÚÜ]/.test(c))), "Todas las palabras tienen una vocal que no es la primera letra (para «Letra que falta»)");
    ok(pal.length + C.TRES_COSAS.length + C.PALABRA_CON.length + C.TRABALENGUAS.length + C.CUENTA_ATRAS.length >= 150, `Palabras y retos en total: ${pal.length + C.TRES_COSAS.length + C.PALABRA_CON.length + C.TRABALENGUAS.length + C.CUENTA_ATRAS.length} (unos 150)`);
    ok(C.PALABRA_CON.every(s => /^[A-Z]{2,3}$/.test(s)) && C.TRABALENGUAS.length >= 10 && C.TRES_COSAS.length >= 20, "Retos de voz alta: sílabas, trabalenguas y categorías");

    // Prendas
    const pr = C.PRENDAS;
    const nivs = { suave: 0, normal: 0, atrevido: 0 };
    pr.forEach(p => { nivs[p.nivel]++; });
    ok(pr.length === 120, `120 prendas en total (${pr.length}): ${JSON.stringify(nivs)}`);
    ok(nivs.suave >= 30 && nivs.normal >= 30 && nivs.atrevido >= 30, "Cada nivel tiene al menos 30 prendas");
    ok(pr.every(p => ["una", "ronda", "explosion"].includes(p.dura) && typeof p.t === "string" && p.t.length > 10), "Prendas bien formadas (duración conocida y texto)");
    ok(new Set(pr.map(p => p.t)).size === pr.length, "No hay prendas repetidas");
    ok(["suave", "normal", "atrevido"].every(n => ["una", "ronda", "explosion"].every(d => pr.some(p => p.nivel === n && p.dura === d))), "Cada nivel tiene prendas de una vez y que duran (hasta la ronda y hasta la explosión)");
    const prohibido = /alcohol|cerveza|vino\b|beber|beber|bebid|bebe |bebes |chupito|copa\b|borrach|brindis|whisky|ron\b|cigarr|fumar|droga|desnud|quítate|quitate|ropa interior|sexy|sexual|beso|besa|besar|erót|euros?\b|dinero|pagar|paga\b|compra|invita|gasta|salta desde|cuchillo|fuego|enciende|lanza|trepa|ventana|balcón|escalera|cocina/i;
    const raras = pr.filter(p => prohibido.test(p.t)).map(p => p.t);
    ok(raras.length === 0, "Ninguna prenda habla de alcohol, peligro, sexo ni gasto" + (raras.length ? " -> " + raras.join(" | ") : ""));
    ok(pr.filter(p => p.vida).length === 1 && pr.find(p => p.vida).nivel === "atrevido", "Solo hay una prenda «si te ríes, pierdes otra vida» y es atrevida");
    ok(pr.some(p => /WhatsApp/.test(p.t)) && pr.some(p => /momento más vergonzoso/.test(p.t)) && pr.some(p => /animal/.test(p.t) && p.nivel === "suave"), "Salen las prendas de ejemplo de la ficha");
  }

  // ============ 2. Los tipos de prueba: 7 familias, unos 45 ============
  {
    const P = P0;
    const fam = {};
    Object.values(P.TIPOS).forEach(t => { fam[t.fam] = (fam[t.fam] || 0) + 1; });
    const esperado = { numeros: 11, trivia: 8, letras: 6, reflejos: 29, movimiento: 6, voz: 3, alta: 4 };
    ok(Object.keys(P.TIPOS).length >= 65, `Hay al menos 65 tipos de prueba (${Object.keys(P.TIPOS).length})`);
    ok(JSON.stringify(Object.keys(esperado).sort().map(k => fam[k])) === JSON.stringify(Object.keys(esperado).sort().map(k => esperado[k])), "Tipos por familia como en la ficha: " + JSON.stringify(fam));
    ok(P.FAMILIAS.length === 7 && P.FAMILIAS.every(f => fam[f[0]] > 0), "Las 7 familias tienen pruebas");
    ok(P.porDefecto().fams.voz === false && Object.keys(P.porDefecto().fams).filter(k => P.porDefecto().fams[k]).length === 6, "Por defecto todas las familias marcadas salvo voz");
    ok(P.porDefecto().vidas === 3 && P.VIDAS.join() === "1,2,3,5", "Vidas: 1, 2, 3 o 5 (3 por defecto)");
  }

  // Cada tipo, en cada dificultad: se genera, se supera, se falla
  {
    const r = cargar(4), P = r.P;
    const errores = [], sinHtml = [], noSupera = [], noFalla = [], inputs = [];
    const vistos = {};
    for (const id of Object.keys(P.TIPOS)) {
      for (const dif of ["facil", "normal", "dificil"]) {
        for (let k = 0; k < 40; k++) {
          try {
            const a = P.TIPOS[id].gen(dif), b = P.TIPOS[id].gen(dif);
            const h = a.html();
            if (typeof h !== "string" || h.length < 10) sinHtml.push(id + "/" + dif);
            if (/<input|<textarea|contenteditable/i.test(h)) inputs.push(id);
            if (a.actualiza) a.actualiza(elFalso("pt-prueba"));
            if (a.buena() !== "ok") noSupera.push(id + "/" + dif);
            if (b.mala() !== "mal") noFalla.push(id + "/" + dif);
            vistos[id + "/" + dif] = true;
          } catch (e) { errores.push(id + "/" + dif + ": " + e.message); }
        }
      }
    }
    ok(errores.length === 0, "Todos los tipos se generan sin errores en las 3 dificultades" + (errores.length ? " -> " + [...new Set(errores)].slice(0, 5).join(" | ") : ""));
    ok(sinHtml.length === 0, "Todos los tipos pintan algo");
    ok(Object.keys(vistos).length === Object.keys(P.TIPOS).length * 3, `Se han probado ${Object.keys(P.TIPOS).length} tipos x 3 dificultades`);
    ok(noSupera.length === 0, "Todos los tipos se pueden superar (buena() da ok)" + (noSupera.length ? " -> " + [...new Set(noSupera)].slice(0, 8).join(", ") : ""));
    ok(noFalla.length === 0, "Todos los tipos se pueden fallar (mala() da mal)" + (noFalla.length ? " -> " + [...new Set(noFalla)].slice(0, 8).join(", ") : ""));
    ok(inputs.length === 0, "Ninguna prueba usa el teclado del móvil (nada de input ni textarea)");
  }

  // Los tipos de botones: exactamente una respuesta correcta, y cualquier otra falla
  {
    const r = cargar(4), P = r.P;
    let revisadas = 0;
    const mal = [];
    for (const id of Object.keys(P.TIPOS)) {
      for (const dif of ["facil", "normal", "dificil"]) {
        for (let k = 0; k < 30; k++) {
          const q = P.TIPOS[id].gen(dif);
          if (q.kind !== "opc") continue;
          revisadas++;
          const n = q.ops.length;
          q.t = q.bloqueo || 0;
          const buenas = q.ops.map((_, i) => q.evento({ k: "opc", v: i })).filter(x => x === "ok").length;
          if (n < 2 || n > 6 || buenas !== 1 || q.ops.filter(x => x.ok).length !== 1 || q.ops[q.c].ok !== true) mal.push(id + "/" + dif);
          const textos = q.ops.map(x => (x.t !== undefined ? x.t : x.aria || x.html));
          if (new Set(textos).size !== textos.length && id !== "sobra") mal.push(id + " opciones repetidas");
        }
      }
    }
    ok(revisadas > 900 && mal.length === 0, `Pruebas de botones: una sola correcta y sin opciones repetidas (${revisadas} revisadas)` + (mal.length ? " -> " + [...new Set(mal)].slice(0, 6).join(", ") : ""));
    // Trivia: 2 a 4 opciones
    const ops = {};
    for (const id of ["vf", "capital", "mas", "siglo_op", "quien", "intruso"]) {
      ops[id] = new Set();
      for (let k = 0; k < 200; k++) ops[id].add(P.TIPOS[id].gen(["facil", "normal", "dificil"][k % 3]).ops.length);
    }
    ok([...ops.vf].join() === "2" && [...ops.mas].join() === "2" && [...ops.siglo_op].join() === "3" && [...ops.capital].join() === "4" && [...ops.quien].join() === "4" && [...ops.intruso].join() === "4", "Trivia con 2, 3 o 4 opciones según el tipo: " + JSON.stringify(Object.fromEntries(Object.entries(ops).map(([k, v]) => [k, [...v].join()]))));
    // La palabra «ROJO» escrita en azul: hay que tocar el color de la tinta
    let tinta = true, visto = { tinta: 0, palabra: 0 };
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.colores.gen(["facil", "normal", "dificil"][k % 3]);
      const m = q.previo.match(/color:(#[0-9a-f]{6})">([A-ZÁÉÍÓÚ]+)</i);
      const nombreTinta = Object.keys(P.COLORES).find(c => P.COLORES[c] === m[1]).toUpperCase();
      const pedido = q.modo === "tinta" ? nombreTinta : m[2];
      visto[q.modo]++;
      const textos = q.ops.map(x => x.t);
      if (!m || nombreTinta === m[2] || q.ops[q.c].t !== pedido || !textos.includes(nombreTinta) || !textos.includes(m[2])) tinta = false;
      if (q.modo === "tinta" ? !/¿De qué color está escrita\?/.test(q.enun) : !/¿Qué color dice\?/.test(q.enun)) tinta = false;
    }
    ok(tinta && visto.tinta > 80 && visto.palabra > 80, "Colores trampa en las dos direcciones: «¿De qué color está escrita?» (la tinta) y «¿Qué color dice?» (la palabra); la palabra nunca coincide con la tinta, el enunciado lo deja claro y las dos opciones que despistan siempre salen (" + visto.tinta + " y " + visto.palabra + ")");
    // Corta el cable: en difícil el texto despista con otro color
    let cable = true;
    for (let k = 0; k < 60; k++) {
      const q = P.TIPOS.cable.gen("dificil"), f = P.TIPOS.cable.gen("facil");
      if (!/color:#/.test(q.enunCss) || q.ops.length !== 6 || f.ops.length !== 3 || f.enunCss) cable = false;
    }
    ok(cable, "Corta el cable: 3 cables en fácil y 6 en difícil, con el texto despistando en difícil");
    // Letra que falta: solo encaja una letra
    let falta = true;
    for (let k = 0; k < 200; k++) {
      const q = P.TIPOS.falta.gen(["facil", "normal", "dificil"][k % 3]);
      const correcta = q.ops[q.c].t, otras = q.ops.filter((_, i) => i !== q.c).map(x => x.t);
      if (!/^[AEIOUÁÉÍÓÚÜ]$/.test(correcta) || otras.some(x => /[AEIOUÁÉÍÓÚÜ]/.test(x))) falta = false;
    }
    ok(falta, "Letra que falta: la correcta es la única vocal entre las opciones");
    // Primera letra: solo una palabra empieza por esa letra
    let prim = true;
    for (let k = 0; k < 100; k++) {
      const q = P.TIPOS.primera.gen(["facil", "normal", "dificil"][k % 3]);
      const L = q.enun.match(/«(.)»/)[1];
      if (q.ops.filter(x => P.norm(x.t)[0] === L).length !== 1) prim = false;
    }
    ok(prim, "Primera letra: una sola palabra empieza por la letra pedida");
  }

  // ============ 3. Teclado propio ============
  {
    const r = cargar(4), P = r.P;
    const t = P.teclado("cuenta", { enun: "x", expr: "7 + 8 = ?", sol: 15 });
    ok(t.evento({ k: "tec", v: 1 }) === null && t.buf === "1", "El teclado no acepta con un 1 (la respuesta es 15)");
    ok(t.evento({ k: "tec", v: 5 }) === "ok", "Se acepta solo al teclear el número correcto, sin pulsar Aceptar");
    const u = P.teclado("cuenta", { enun: "x", expr: "x", sol: 56 });
    ok(u.evento({ k: "tec", v: 5 }) === null && u.evento({ k: "tec", v: 7 }) === "mal" && u.buf === "", "Al escribir tantas cifras como la respuesta sin acertar (57 en vez de 56): fallo y se borra");
    const w = P.teclado("cuenta", { enun: "x", expr: "x", sol: 156 });
    w.evento({ k: "tec", v: 1 }); w.evento({ k: "tec", v: 5 }); w.evento({ k: "tec", v: 9 });
    ok(w.buf === "" , "Con tres cifras y 159 en vez de 156 también falla");
    w.evento({ k: "tec", v: 1 }); w.evento({ k: "tec", v: 4 }); w.evento({ k: "borra" });
    ok(w.buf === "1" && w.evento({ k: "tec", v: 5 }) === null && w.evento({ k: "tec", v: 6 }) === "ok", "Borrar corrige el último dígito");
    ok(P.teclado("c", { enun: "x", expr: "x", sol: 5 }).evento({ k: "acepta" }) === null, "El teclado normal no tiene «Aceptar»: pulsarlo no hace nada");
    const largo = P.teclado("c", { enun: "x", expr: "x", sol: 12 });
    for (let i = 0; i < 20; i++) largo.evento({ k: "tec", v: 9 });
    ok(largo.buf.length <= 6, "No se puede escribir un número interminable");
    // Teclas
    const h = P.teclado("c", { enun: "x", expr: "x", sol: 5 }).html();
    ok(/data-k="tec" data-v="0"/.test(h) && /data-k="tec" data-v="9"/.test(h) && /data-k="borra"/.test(h) && !/data-k="acepta"/.test(h) && !/Aceptar|Probar/.test(h) && !/<input/.test(h), "El teclado dibujado tiene del 0 al 9 y borrar, sin «Aceptar» (y ningún input)");
    const normal = P.teclado("c", { enun: "x", expr: "x", sol: 5 }).teclas.join();
    ok(normal === "1,2,3,4,5,6,7,8,9,,0,b", "Teclado normal en su orden de siempre");
    let distinto = 0, completo = true;
    for (let k = 0; k < 30; k++) {
      const v = P.TIPOS.revuelto.gen("dificil");
      const dig = v.teclas.filter(x => typeof x === "number").slice().sort().join("");
      if (dig !== "0123456789" || v.teclas.length !== 12 || !v.revuelto) completo = false;
      if (v.teclas.join() !== normal) distinto++;
    }
    ok(completo && distinto >= 25, "Teclado revuelto: las 10 cifras desordenadas y siempre en difícil");
    // Copia el código: se ve 2 segundos y luego se esconde
    const c = P.TIPOS.codigo.gen("normal");
    ok(c.viendo() && c.evento({ k: "tec", v: c.sol[0] }) === null && c.buf === "", "Copia el código: mientras se ve, el teclado no escribe");
    c.t = 2500;
    ok(!c.viendo(), "Copia el código: a los pocos segundos se esconde");
    ok(P.TIPOS.codigo.gen("facil").sol.length === 3 && P.TIPOS.codigo.gen("normal").sol.length === 4 && P.TIPOS.codigo.gen("dificil").sol.length === 6, "Códigos de 3, 4 y 6 cifras (4 por defecto, 6 en difícil)");
    const el = elFalso("pt-prueba");
    c.actualiza(el);
    // Cuentas: resultado correcto y sin negativos
    let cuentas = true;
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.cuenta.gen(["facil", "normal", "dificil"][k % 3]);
      const m = q.expr.match(/^(\d+) ([+−×]) (\d+) = \?$/);
      const a = Number(m[1]), b = Number(m[3]), s = m[2] === "+" ? a + b : m[2] === "−" ? a - b : a * b;
      if (s !== Number(q.sol) || s < 0) cuentas = false;
    }
    ok(cuentas, "Cuenta rápida: el resultado siempre es correcto y no sale negativo");
    ok([...Array(100)].some(() => /×/.test(P.TIPOS.cuenta.gen("dificil").expr)), "Cuenta rápida difícil incluye multiplicaciones");
    // Series
    let series = true;
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.serie.gen(["facil", "normal", "dificil"][k % 3]);
      if (!/^[\d, …]+$/.test(q.expr) || !Number.isInteger(Number(q.sol))) series = false;
    }
    ok(series, "Serie: números enteros y respuesta entera");
  }

  // ============ 4. Mecha secreta ============
  {
    const r = cargar(4), P = r.P;
    let subOk = true, totOk = true, minSub = 1e9, maxSub = 0, mes = [], antes = 0, mechasLargas = 0;
    for (let k = 0; k < 5000; k++) {
      const m = P.tiemposMecha();
      if (m.sub < 15 || m.sub > 60 || (m.larga && m.sub < 30) || (!m.larga && m.sub > 40)) subOk = false;
      if (m.larga) mechasLargas++;
      if (m.total < m.sub) { antes++; if (m.total < 8) totOk = false; continue; }
      if (m.total > m.sub + 30) totOk = false;
      minSub = Math.min(minSub, m.sub); maxSub = Math.max(maxSub, m.sub); mes.push(m.total - m.sub);
    }
    ok(antes > 5000 * 0.03 && antes < 5000 * 0.10, `Muy de vez en cuando explota antes de llegar al máximo (${(antes / 50).toFixed(1)} % de las mechas), nunca antes de 8 s`);
    ok(subOk && minSub < 17 && maxSub > 58, "La subida del tic-tac dura entre 15 y 40 s al azar y recorre todo el tramo (las largas, entre 30 y 60)");
    ok(mechasLargas > 5000 * 0.17 && mechasLargas < 5000 * 0.23, `1 de cada 5 mechas es larga, con una subida de 30 a 60 s (${(mechasLargas / 50).toFixed(1)} %)`);
    const cortas = mes.filter(x => x < 7.5).length / mes.length, largas = mes.filter(x => x > 20).length / mes.length;
    ok(totOk && cortas > 0.4 && largas > 0.05 && largas < 0.3, `Tras la subida aguanta al máximo entre 0 y 30 s, más a menudo poco que mucho (${Math.round(cortas * 100)} % menos de 7,5 s, ${Math.round(largas * 100)} % más de 20 s)`);
    const durs = {};
    for (const d of ["facil", "normal", "dificil"]) {
      const q = cargar(4);
      await encender(q, { dif: d });
      const sub = q.P.mecha.sub / 1000, dur = (q.P.mecha.fin - q.P.mecha.ini) / 1000;
      durs[d] = q.P.fase === "mecha" && sub >= 15 && sub <= 60 && dur >= 8 && dur <= sub + 30;
    }
    ok(Object.values(durs).every(Boolean), "La mecha funciona igual en fácil, normal y difícil");
  }
  // Nunca se ve el tiempo restante
  {
    const r = cargar(4), P = r.P;
    await encender(r, {});
    const bomba = r.html();
    const todo = bomba + P.reto.html() + r.el("pt-prueba").innerHTML;
    ok(!/countdown|cuenta atr[aá]s visible|restan|quedan|<progress|id="pt-tiempo"/i.test(bomba) && !/pt-mecha-barra|pt-reloj/.test(bomba + Object.values(r.el("pt-bomba")).join("")), "La pantalla de la mecha no enseña tiempo restante");
    ok(!/[0-9]+\s*(s|seg|segundos)\b/.test(bomba), "No aparece ningún número de segundos en la bomba");
    // Se avanza hasta el 90 % de la mecha (sin tocar la prueba): lo que hay en pantalla no puede haber cambiado por el tiempo
    const htmlIni = r.html(), cabezaIni = r.el("pt-tiene").innerHTML;
    P.reto.tic = () => null;
    const dur = P.mecha.fin - P.mecha.ini;
    for (let ms = 0; ms < dur * 0.9; ms += 250) { r.reloj.t = P.mecha.ini + ms; P.tic(); }
    ok(P.fase === "mecha" && r.html() === htmlIni && r.el("pt-tiene").innerHTML === cabezaIni, "La bomba tiene el mismo HTML al encenderla y al 90 % de la mecha: el tiempo no se pinta");
    ok(Object.keys(P.mecha).sort().join() === "fin,ini,sub" && !/mecha|resta|queda|tiempo/i.test(htmlIni.replace(/<[^>]*>/g, "")), "La mecha es solo un par de instantes internos y su HTML no menciona tiempo");
  }
  // El tic-tac se acelera
  {
    const r = cargar(4), P = r.P;
    await encender(r, { dif: "normal" });
    const marcas = [];
    const sonar0 = P.sonar.bind(P);
    P.sonar = (m, a) => { if (m === "playTictac") marcas.push(r.reloj.t); sonar0(m, a); };
    // Para que no explote ni se resuelva nada: se amplía la mecha y no se toca la prueba
    P.mecha.fin = P.mecha.ini + 40000;
    P.reto.limite = 0; P.reto.tic = () => null;
    const ini = P.mecha.ini;
    for (let t = 0; t < 39000; t += 50) { r.reloj.t = ini + t; P.tic(); }
    const iv = marcas.slice(1).map((m, i) => m - marcas[i]);
    const primeros = iv.slice(0, 5).reduce((a, b) => a + b, 0) / 5, ultimos = iv.slice(-5).reduce((a, b) => a + b, 0) / 5;
    ok(marcas.length > 40 && ultimos < primeros * 0.5, `El tic-tac se acelera con el tiempo (intervalo medio ${Math.round(primeros)} ms al principio, ${Math.round(ultimos)} ms al final)`);
    // Tras la subida se queda al máximo: los intervalos del final son todos iguales y cortos
    const finales = marcas.filter(m => m - ini > P.mecha.sub + 300);
    const ivF = finales.slice(1).map((m, i) => m - finales[i]);
    ok(ivF.length < 3 || ivF.every(x => x <= 220), "Después de la subida el tic-tac va siempre a toda velocidad");
    ok(r.L.vibra.length > 10, "La mecha vibra mientras tictaquea");
  }

  // ============ 5. Orden de las pruebas, familias y permisos ============
  {
    const r = cargar(4), P = r.P;
    await encender(r, { fams: { voz: false } });
    ok(P.hw.mov === true && P.hw.mic === false, "Con permiso de movimiento y sin voz marcada: hay sensor y no hay micrófono");
    ok(r.L.permisos === 1, "El permiso de movimiento (requestPermission) se pide al encender la mecha, una vez");
    ok(r.L.micro === 0, "El micrófono no se pide si Voz no está marcada");
    // Sin repetir tipo dos veces seguidas tras un acierto
    r.P.mecha.fin = 1e15;
    const seq = [P.tipoActual];
    for (let i = 0; i < 400; i++) {
      const res = P.reto.buena();
      P.resolver(res);
      r.reloj.t = P.pasalaHasta + 1; P.tic();
      seq.push(P.tipoActual);
    }
    ok(seq.every((x, i) => !seq.slice(Math.max(0, i - 6), i).includes(x)), `Un tipo no vuelve a salir hasta que han salido otros 6 (${new Set(seq).size} tipos distintos en 400 pruebas)`);
    ok(new Set(seq).size >= 30, "Sale mucha variedad de tipos");
    // Familias: nunca voz, y movimiento sí
    const famsVistas = new Set(seq.map(id => P.TIPOS[id].fam));
    ok(!famsVistas.has("voz") && famsVistas.has("movimiento") && famsVistas.has("trivia") && famsVistas.has("alta"), "Con Voz desmarcada nunca sale voz; las demás sí");
    // Pesos
    const cuenta = {};
    const disp = P.tiposDisponibles();
    for (let i = 0; i < 9000; i++) { const id = P.elegirTipo(disp, ""); const f = P.TIPOS[id].fam; cuenta[f] = (cuenta[f] || 0) + 1; }
    const otras = Math.max(...Object.keys(cuenta).filter(f => f !== "trivia").map(f => cuenta[f]));
    ok(cuenta.trivia > otras * 1.8, `La trivia sale más a menudo que las demás familias (${cuenta.trivia} frente a ${otras} la siguiente)`);
    // Fallo: otra del mismo tipo
    const t0 = P.tipoActual, reto0 = P.reto;
    P.resolver(P.reto.mala());
    ok(P.tipoActual === t0 && P.reto !== reto0 && P.fase === "mecha", "Un fallo da otra prueba del mismo tipo y la mecha sigue");
    let mismo = true;
    for (let i = 0; i < 60; i++) { const t = P.tipoActual; P.resolver(P.reto.mala()); if (P.tipoActual !== t) mismo = false; }
    ok(mismo, "Varios fallos seguidos: siempre otra del mismo tipo");
    ok(P.pasalaHasta === 0, "Tras un fallo no sale «¡Pásala!»");
  }
  {
    // Desmarcadas o sin permiso nunca salen
    const r = cargar(4), P = r.P;
    const fams = { numeros: false, trivia: false, letras: false, reflejos: false, movimiento: true, voz: true, alta: false };
    P.hw.mov = false; P.hw.mic = false;
    ok(P.tiposDisponibles(fams).length === 0, "Movimiento y voz marcados pero sin permiso: no sale ninguna prueba");
    P.hw.mov = true;
    ok(P.tiposDisponibles(fams).every(id => P.TIPOS[id].fam === "movimiento") && P.tiposDisponibles(fams).length === 6, "Con permiso de movimiento salen las 6 pruebas de movimiento (con la bandeja) y ninguna de voz");
    P.hw.mic = true;
    ok(P.tiposDisponibles(fams).length === 9, "Con micrófono y movimiento: 6 + 3");
    const sin = Object.assign({}, fams, { movimiento: false });
    ok(P.tiposDisponibles(sin).every(id => P.TIPOS[id].fam === "voz"), "Desmarcado movimiento, nunca sale movimiento aunque haya sensor");
    P.hw.mov = false; P.hw.mic = false;
    ok(P.tiposDisponibles({ numeros: true, trivia: true, letras: true, reflejos: true, movimiento: true, voz: true, alta: true }).every(id => !["movimiento", "voz"].includes(P.TIPOS[id].fam)), "Sin sensor ni micrófono, aunque estén marcados, no salen");
  }
  // Permisos: denegado, sin sensor, sensor mudo (ordenador), micrófono
  {
    const a = cargar(4, { mov: "denegado" });
    await encender(a, {});
    ok(a.P.fase === "mecha" && a.P.hw.mov === false && a.P.hw.movDenegado, "Permiso de movimiento denegado: la partida sigue sin pruebas de movimiento");
    ok(a.P.tiposDisponibles().every(id => a.P.TIPOS[id].fam !== "movimiento"), "...y no salen pruebas de movimiento");
    explota(a); a.P.marcar("Ana"); if (a.P.fase === "prenda") a.P.cumplida();
    await a.P.encender();
    ok(a.L.permisos === 1, "Si lo han denegado, no se vuelve a preguntar en la siguiente mecha");

    const b = cargar(4, { mov: "ausente" });
    await encender(b, {});
    ok(b.P.fase === "mecha" && b.P.hw.mov === false, "Sin sensor de movimiento (ordenador): la partida arranca igualmente");

    const c = cargar(4, { mov: "sin", sinPedir: true });
    await encender(c, {});
    ok(c.P.fase === "mecha" && c.P.hw.mov === false && !c.L.escuchas.includes("devicemotion"), "Sensor que no da datos: se descarta y se deja de escuchar");

    const d = cargar(4, { mov: "datos", sinPedir: true });
    await encender(d, {});
    ok(d.P.fase === "mecha" && d.P.hw.mov === true && d.L.permisos === 0, "Android (sin requestPermission): basta con que haya datos");
    d.P.limpiar();
    ok(!d.L.escuchas.includes("devicemotion"), "Al salir se deja de escuchar el movimiento");

    const solo = cargar(4, { mov: "ausente" });
    await encender(solo, { fams: { numeros: false, trivia: false, letras: false, reflejos: false, movimiento: true, voz: false, alta: false } });
    ok(solo.P.fase === "prep" && solo.L.avisos.length === 1, "Solo movimiento y sin sensor: avisa y no arranca");
  }
  {
    const r = cargar(4);
    await encender(r, { fams: { voz: true } });
    ok(r.P.hw.mic === true && r.L.micro === 1, "Con Voz marcada se pide el micrófono (una vez)");
    ok(r.P.tiposDisponibles().some(id => r.P.TIPOS[id].fam === "voz"), "...y salen pruebas de voz");
    // Una prueba de voz se supera con la entrada del micrófono
    r.P.mecha.fin = 1e15;
    r.P.reto = r.P.TIPOS.bum.gen("normal"); r.P.reto.id = "bum"; r.P.reto.fam = "voz"; r.P.tipoActual = "bum";
    for (let i = 0; i < 20 && r.P.fase === "mecha" && !r.P.pasalaHasta; i++) r.P.voz(0.95, 100);
    ok(r.P.pasalaHasta > 0, "El nivel del micrófono llega a la prueba de voz y la supera");
    explota(r);
    ok(r.L.pistasParadas === 1 && r.L.ctxCerrado === 1, "Al explotar se apaga el micrófono (pista parada y audio cerrado)");

    const den = cargar(4, { micro: "denegado" });
    await encender(den, { fams: { voz: true } });
    ok(den.P.fase === "mecha" && den.P.hw.mic === false && den.P.hw.micDenegado, "Micrófono denegado: se juega sin pruebas de voz");
    ok(den.P.tiposDisponibles().every(id => den.P.TIPOS[id].fam !== "voz"), "...y no sale ninguna");

    const sal = cargar(4);
    await encender(sal, { fams: { voz: true } });
    sal.P.limpiar();
    ok(sal.L.pistasParadas === 1 && sal.P.fase === "marcador", "Salir del juego a mitad de mecha apaga el micrófono y no quita vida a nadie");
  }

  // ============ 6. Acierto, fallo, pantalla y sensores ============
  {
    const r = cargar(4), P = r.P;
    await encender(r, {});
    P.mecha.fin = 1e15;
    const bomba = r.el("pt-bomba");
    ok(r.L.pantalla.includes("pide"), "La pantalla se mantiene encendida durante la mecha (wakeLock)");
    P.resolver(P.reto.buena());
    ok(bomba.clases.has("ok") && r.L.sonidos.includes("playBip") && r.L.vibra.includes(25), "Acierto: parpadeo verde, bip y vibración corta");
    ok(/¡Pásala!/.test(r.el("pt-prueba").innerHTML) && P.pasalaHasta === r.reloj.t + 1500, "Aparece «¡Pásala!» durante un segundo y medio");
    const antes = P.tipoActual;
    r.reloj.t += 1000; P.tic();
    ok(P.pasalaHasta > 0 && /¡Pásala!/.test(r.el("pt-prueba").innerHTML), "A 1 s sigue el «¡Pásala!»");
    P.entrada({ k: "toca", v: 1 });
    ok(P.pasalaHasta > 0, "Durante el «¡Pásala!» no se puede tocar ninguna prueba");
    r.reloj.t += 600; P.tic();
    ok(P.pasalaHasta === 0 && P.reto && P.tipoActual !== antes, "Pasado el segundo y medio sale la siguiente prueba");
    r.reloj.t += 400; P.tic();
    ok(!bomba.clases.has("ok"), "El parpadeo verde se apaga solo");
    P.resolver(P.reto.mala());
    ok(bomba.clases.has("mal") && r.L.sonidos.includes("playZumbido"), "Fallo: parpadeo rojo y zumbido");
    // La mecha explota con el reloj
    r.L.sonidos.length = 0; r.L.vibra.length = 0;
    P.mecha.fin = r.reloj.t + 500;
    r.reloj.t += 600; P.tic();
    ok(P.fase === "quien" && r.L.sonidos.includes("playEstallido") && r.L.vibra.some(v => Array.isArray(v) && v[0] >= 400), "Al explotar: estallido y vibración larga");
    ok(r.L.pantalla.includes("suelta") && r.L.intervalos.size === 0, "Al explotar se suelta la pantalla y se para el reloj");
    ok(/¡BUM!/.test(r.html()) && /¿A quién le ha explotado\?/.test(r.html()), "Sale «¿A quién le ha explotado?»");
  }
  {
    // Sensores: agitar llega por entrada
    const r = cargar(4);
    await encender(r, { fams: { numeros: false, trivia: false, letras: false, reflejos: false, movimiento: true, voz: false, alta: false } });
    r.P.mecha.fin = 1e15;
    r.P.reto = r.P.TIPOS.agita.gen("facil"); r.P.reto.id = "agita"; r.P.reto.fam = "movimiento"; r.P.tipoActual = "agita";
    for (let i = 0; i < 60 && !r.P.pasalaHasta; i++) r.P.sensor(0, 0, 25);
    // sensor() calcula dt con la fecha: se avanza el reloj
    for (let i = 0; i < 100 && !r.P.pasalaHasta; i++) { r.reloj.t += 50; r.P.sensor(0, 0, 25); }
    ok(r.P.pasalaHasta > 0, "Agitar el móvil (datos del sensor) supera «Agita»");
    // Dejarlo caer falla
    r.reloj.t = r.P.pasalaHasta + 1; r.P.tic();
    r.P.reto = r.P.TIPOS.vuelta.gen("facil"); r.P.reto.id = "vuelta"; r.P.reto.fam = "movimiento"; r.P.tipoActual = "vuelta";
    const t0 = r.P.reto;
    for (let i = 0; i < 12; i++) { r.reloj.t += 100; r.P.sensor(0, 0, 0); }
    ok(r.P.reto !== t0 && r.P.pasalaHasta === 0, "Soltar el móvil (caída libre) cuenta como fallo");
  }
  {
    // Esconder la app para la mecha
    const r = cargar(4), P = r.P;
    await encender(r, {});
    const fin0 = P.mecha.fin;
    r.ctx.document.visibilityState = "hidden"; r.vis.visibilitychange();
    r.reloj.t += 30000;
    r.ctx.document.visibilityState = "visible"; r.vis.visibilitychange();
    ok(P.mecha.fin === fin0 + 30000 && P.fase === "mecha", "Si la app se esconde, la mecha no corre (no explota en el bolsillo)");
  }
  {
    // Pruebas con tiempo: si no se hace nada, fallan solas
    const r = cargar(4), P = r.P;
    let todas = true;
    for (const id of Object.keys(P.TIPOS)) {
      const q = P.TIPOS[id].gen("normal");
      if (!q.tic) todas = false;
    }
    ok(todas, "Todas las pruebas tienen reloj propio");
    const mac = P.TIPOS.machaca.gen("normal");
    mac.evento({ k: "toca" });
    ok(mac.tic(1300) === "mal", "Machaca: si te paras, falla");
    const mos = P.TIPOS.mosca.gen("facil");
    ok([...Array(300)].every(() => { const x = mos.tic(50); return x === null || mos.t > mos.limite; }), "La mosca se mueve y se mantiene dentro de la pantalla");
    ok(mos.items[0].x >= 10 && mos.items[0].x <= 90 && mos.items[0].y >= 10 && mos.items[0].y <= 90, "La mosca no se sale");
    const alta = P.TIPOS.tres.gen("normal");
    ok(alta.evento({ k: "hecho" }) === null && alta.tic(1000) === null && alta.evento({ k: "hecho" }) === null, "En voz alta: «Hecho» no vale antes de 2 segundos");
    alta.tic(1100);
    ok(alta.evento({ k: "hecho" }) === "ok", "En voz alta: «Hecho» vale a los 2 segundos");
    ok(/disabled/.test(P.TIPOS.tres.gen("normal").html()), "En voz alta: los botones salen desactivados");
    const dq = P.TIPOS.quieto.gen("facil");
    ok(dq.tic(10000) === "mal", "Dedo quieto: si no pones el dedo, falla");
    const sp = P.TIPOS.simon.gen("normal");
    ok(sp.evento({ k: "color", v: 0 }) === null, "Simón: mientras enseña la secuencia no se toca");
    const sue = P.TIPOS.suelta.gen("normal");
    sue.evento({ k: "dedo", f: "abajo" });
    ok(sue.evento({ k: "dedo", f: "arriba" }) === "mal", "Suelta a tiempo: soltar al instante, fuera de la franja, falla");
    const glo = P.TIPOS.globos.gen("normal");
    ok(glo.items.filter(i => i.mecha).length === 1 && glo.mala() === "mal", "Revienta globos: hay un solo globo con mecha y tocarlo falla");
    const ro = P.TIPOS.rojos.gen("normal");
    ok(ro.tic(100000) === "mal", "Solo los rojos: se acaba el tiempo");
    const sob = P.TIPOS.sobra.gen("dificil");
    ok(sob.ops.length === 4 && sob.ops.filter(x => x.ok).length === 1, "La que sobra: cuatro dibujos, uno distinto");
    const par = P.TIPOS.parejas.gen("facil");
    ok(par.cartas.length === 4, "Parejas: 4 cartas en fácil");
    const ord = P.TIPOS.orden.gen("dificil");
    ok(ord.k === 6 && P.TIPOS.orden.gen("facil").k === 4, "Números en orden: del 1 al 4 y al 6 en difícil");
    ok(ord.items.some(i => i.vx !== 0), "Números en orden difícil: los números se mueven");
    ok(P.TIPOS.machaca.gen("facil").meta === 14 && P.TIPOS.machaca.gen("normal").meta === 20 && P.TIPOS.machaca.gen("dificil").meta === 26, "Machaca: con más toques (14, 20 y 26)");
    ok(P.TIPOS.simon.gen("facil").seq.length === 3 && P.TIPOS.simon.gen("dificil").seq.length === 5, "Simón: 3 colores (5 en difícil)");
    ok(P.TIPOS.puntos.gen("facil").pts.length === 4 && P.TIPOS.puntos.gen("dificil").pts.length === 6, "Une los puntos: de 4 a 6 puntos");
    ok(P.TIPOS.globos.gen("facil").items.length === 6, "Revienta globos: 5 para reventar y el de la mecha");
    ok(P.TIPOS.pulso.gen("facil").meta === 2000, "Pulso de cirujano: 2 segundos quieto");
  }

  // ============ 7. Vidas, explosiones y fin de partida ============
  {
    const r = cargar(4), P = r.P;
    await encender(r, { vidas: 2, nivel: "normal" });
    ok(P.fase === "mecha" && P.ronda === 1 && Object.values(P.vidas).every(v => v === 2), "Se empieza con las vidas elegidas (2) cada uno");
    ok(r.store.patata_prefs && JSON.parse(r.store.patata_prefs).vidas === 2, "Las preferencias se guardan en el móvil");
    explota(r);
    ok(P.fase === "quien", "Explota: se pregunta a quién");
    P.marcar("Ana");
    ok(P.vidas.Ana === 1 && P.fase === "prenda" && P.prenda.nombre === "Ana", "Marcar a Ana: pierde una vida y le sale una prenda");
    P.cumplida();
    ok(P.fase === "marcador" && /Ana/.test(r.html()), "Cumplida la prenda: marcador");
    ok(/Otra mecha/.test(r.html()) && /móvil en la mano/.test(r.html()), "Marcador con «Otra mecha» y el aviso de que se juega con el móvil en la mano");
    P.marcar("Beto");
    ok(P.vidas.Beto === 2, "No se puede marcar a nadie fuera de la fase «quien»");
    await P.encender();
    ok(P.fase === "mecha" && P.ronda === 2, "«Otra mecha» arranca la ronda 2");
    explota(r); P.marcar("Ana"); P.cumplida();
    ok(P.vidas.Ana === 0 && P.vivos().join() === "Beto,Carla,Dani", "Ana se queda sin vidas: sale de los vivos");
    ok(/Frito/.test(r.html()), "Ana sale con el sello de «Frito» en el marcador");
    await P.encender(); explota(r);
    ok(!new RegExp('aria-label="Ana"').test(r.html()) && /aria-label="Beto"/.test(r.html()), "Quien está frito no sale entre las fichas de «¿A quién le ha explotado?»");
    P.marcar("Ana");
    ok(P.fase === "quien" && P.vidas.Ana === 0, "Marcar a un frito no hace nada");
    P.marcar("Beto"); P.cumplida();
    await P.encender(); explota(r); P.marcar("Beto"); P.cumplida();
    ok(P.vivos().length === 2 && P.fase === "marcador", "Quedan dos: sigue la partida");
    await P.encender(); explota(r); P.marcar("Carla"); P.cumplida();
    await P.encender(); explota(r); P.marcar("Carla");
    if (P.fase === "prenda") P.cumplida();
    ok(P.vidas.Carla === 0 && P.fase === "fin" && P.ganador === "Dani", "Gana el último que queda con vidas (Dani)");
    ok(/Gana Dani/.test(r.html()) && /Otra partida/.test(r.html()), "Final: ganador y «Otra partida»");
    ok(r.L.liga.length === 1 && r.L.liga[0][0] === "patata" && r.L.liga[0][1].join() === "Dani", "El ganador se apunta en Ganadores una sola vez");
    P.acabar();
    ok(r.L.liga.length === 1, "No se apunta dos veces");
    ok(P.snapshot() === null, "Terminada, no queda partida guardada");
    // Nunca vuelve a salir un frito
    ok(!P.vivos().includes("Ana") && !P.vivos().includes("Beto") && !P.vivos().includes("Carla"), "Los que quedan fuera no vuelven a salir");
    await P.otraPartida();
    ok(P.fase === "mecha" && Object.values(P.vidas).every(v => v === 2) && P.vivos().length === 4, "Otra partida: todos vuelven con sus vidas");
    ok(P.hw.mov === true && r.L.escuchas.includes("devicemotion"), "Otra partida: el sensor de movimiento vuelve a estar escuchando");
    P.mecha.fin = 1e15;
    P.reto = P.TIPOS.agita.gen("facil"); P.reto.id = "agita"; P.reto.fam = "movimiento"; P.tipoActual = "agita";
    for (let i = 0; i < 200 && !P.pasalaHasta; i++) { r.reloj.t += 50; P.sensor(0, 0, 25); }
    ok(P.pasalaHasta > 0, "Otra partida: una prueba de movimiento recibe datos y se supera");
  }
  {
    // Una vida cada uno: quien explota queda fuera
    const r = cargar(3), P = r.P;
    await encender(r, { vidas: 1 });
    explota(r); P.marcar("Beto");
    ok(P.vidas.Beto === 0 && P.fase === "prenda", "Con 1 vida, la primera explosión te deja frito");
    ok(P.prenda && PatataContenido_dura(r, P.prenda.p) === "una", "Una prenda de un frito siempre es de una vez");
  }
  {
    // Cada jugador puede estar en todas las partidas hasta 12
    const r = cargar(12), P = r.P;
    await encender(r, { vidas: 1 });
    ok(P.cfg.jugadores.length === 12 && P.fase === "mecha", "Hasta 12 jugadores");
    const m = cargar(2);
    ok(!m.P.puedeEncender(), "Con menos de 3 jugadores no se puede encender la mecha");
    ok(/al menos 3/.test(m.html()), "Se explica que hacen falta 3");
    ok(/Se juega con el móvil en la mano/.test(base.html()), "La preparación avisa: «Se juega con el móvil en la mano»");
  }
  // Fuera «¡Una más!»: nunca se encadenan dos pruebas distintas; al acertar, siempre «¡Pásala!»
  {
    const r = cargar(4), P = r.P;
    await encender(r, { dif: "facil" });
    P.mecha.fin = 1e15;
    let siempre = true;
    for (const id of ["vf", "flecha", "vuelta", "gira", "primera", "mosca", "sobra", "cuenta", "cable", "machaca", "simon"]) {
      P.crearReto(id);
      P.resolver(P.reto.buena());
      if (!(P.pasalaHasta > 0) || P.reto !== null) siempre = false;
      r.reloj.t = P.pasalaHasta + 1; P.tic();
    }
    ok(siempre, "Al acertar cualquiera de las pruebas antes «cortas» sale directamente «¡Pásala!»");
    ok(!/Una más|unaMas|CORTAS|tipoUnaMas|esCorta/.test(srcJuego) && P.unaMas === undefined && P.CORTAS === undefined, "No queda nada de «¡Una más!» en el juego");
  }
  // En corro
  {
    const r = cargar(4, { pase: "corro" }), P = r.P;
    await encender(r, { vidas: 2 });
    ok(P.cfg.pase === "corro" && P.vidas[P.tiene] > 0 && /La tiene/.test(r.el("pt-tiene").innerHTML) && r.el("pt-tiene").innerHTML.includes(P.tiene), "En corro: se enseña quién tiene el móvil");
    P.mecha.fin = 1e15;
    const q0 = P.tiene;
    P.resolver(P.reto.buena());
    ok(P.tiene === P.siguienteDe(q0) && P.tiene !== q0, "En corro, al acertar el móvil pasa al de la izquierda");
    ok(/Para /.test(r.el("pt-prueba").innerHTML), "En corro, el «¡Pásala!» dice a quién");
    // Saltarse a los fritos
    P.vidas = { Ana: 2, Beto: 0, Carla: 0, Dani: 2 };
    ok(P.siguienteDe("Ana") === "Dani" && P.siguienteDe("Dani") === "Ana", "En corro se salta a los que están fuera");
    P.tiene = "Dani"; explota(r);
    ok(new RegExp("propuesto").test(r.html()) && /Le tocaba/.test(r.html()), "En corro, la app propone a quien le tocaba");
    P.marcar("Ana"); P.cumplida();
    // Ana sigue viva: la siguiente mecha la empieza el de su izquierda, y el marcador y la bomba dicen lo mismo
    const dice = r.html().match(/Empieza ([^<]+)</);
    await P.encender();
    ok(dice && P.fase === "mecha" && P.tiene === dice[1] && r.el("pt-tiene").innerHTML.includes(dice[1]) && dice[1] === "Dani", "En corro, el marcador y la bomba nombran al mismo jugador (la izquierda de quien explotó): " + (dice && dice[1]));
    // Si quien explotó se queda fuera, el móvil nunca lo tiene un frito
    P.mecha.fin = 1e15; P.vidas = { Ana: 2, Beto: 2, Carla: 2, Dani: 2 };
    explota(r); P.marcar("Carla"); P.vidas.Carla = 0;
    if (P.fase === "prenda") P.cumplida();
    await P.encender();
    ok(P.vidas[P.tiene] > 0 && P.tiene !== "Carla" && P.tiene === P.siguienteDe("Carla"), "En corro, si quien explotó queda frito, el móvil lo tiene un jugador vivo");
  }

  // ============ 8. Prendas ============
  {
    const niv = ["suave", "normal", "atrevido"];
    for (const nivel of niv) {
      const r = cargar(4), P = r.P;
      await encender(r, { nivel });
      const vistos = new Set(), duras = new Set();
      let respeta = true;
      for (let i = 0; i < 400; i++) {
        const idx = P.elegirPrenda("Ana");
        const p = r.C.PRENDAS[idx];
        vistos.add(p.nivel); duras.add(p.dura);
        if (niv.indexOf(p.nivel) > niv.indexOf(nivel)) respeta = false;
      }
      ok(respeta, `Prendas en ${nivel}: nunca de un nivel superior`);
      ok(vistos.has(nivel) && vistos.has("suave") === true, `Prendas en ${nivel}: salen las de su nivel${nivel === "suave" ? "" : " y también las más suaves"}`);
      if (nivel !== "atrevido") ok(!vistos.has("atrevido"), `Prendas en ${nivel}: no sale ninguna atrevida`);
      ok(duras.has("una") && duras.has("ronda") && duras.has("explosion"), `Prendas en ${nivel}: hay de una vez y de las que duran`);
    }
    // Sin repetir hasta agotar
    const r = cargar(4), P = r.P;
    await encender(r, { nivel: "suave" });
    const n = r.C.PRENDAS.filter(p => p.nivel === "suave").length;
    const sal = [];
    for (let i = 0; i < n; i++) sal.push(P.elegirPrenda("Ana"));
    ok(new Set(sal).size === n, "No se repite ninguna prenda hasta agotar las del nivel");
    ok(r.C.PRENDAS[P.elegirPrenda("Ana")].nivel === "suave", "Agotadas, vuelven a empezar sin salirse del nivel");
  }
  {
    // Cambiar: uno por jugador y partida
    const r = cargar(4), P = r.P;
    await encender(r, { vidas: 5, nivel: "normal" });
    explota(r); P.marcar("Ana");
    const p0 = P.prenda.p;
    ok(/Cambiar/.test(r.html()) && !/Ya has cambiado/.test(r.html()), "La prenda ofrece «Cambiar»");
    P.cambiar();
    const p1 = P.prenda.p;
    ok(p1 !== p0 && P.cambios.Ana === true, "«Cambiar» da otra prenda y se gasta");
    ok(/Ya has cambiado una/.test(r.html()) && /disabled/.test(r.html().match(/<button[^>]*onclick="Patata.cambiar\(\)"[^>]*>/)[0]), "El botón queda desactivado");
    P.cambiar();
    ok(P.prenda.p === p1, "Un segundo «Cambiar» no hace nada");
    P.cumplida();
    await P.encender(); explota(r); P.marcar("Beto");
    ok(!P.cambios.Beto && !/Ya has cambiado/.test(r.html()), "Beto sí conserva su propio «Cambiar»");
    P.cambiar();
    ok(P.cambios.Beto === true, "Cada jugador tiene el suyo");
    P.cumplida();
    await P.encender(); explota(r); P.marcar("Ana");
    ok(P.cambios.Ana === true && /Ya has cambiado/.test(r.html()), "Ana lo gastó para toda la partida");
    P.cambiar();
    // Prendas que duran
    P.cumplida();
  }
  {
    // Prendas que duran
    const r = cargar(4), P = r.P;
    await encender(r, { vidas: 5, nivel: "atrevido" });
    const idxRonda = r.C.PRENDAS.findIndex(p => p.dura === "ronda" && !p.vida), idxExp = r.C.PRENDAS.findIndex(p => p.dura === "explosion"), idxVida = r.C.PRENDAS.findIndex(p => p.vida);
    explota(r); P.marcar("Ana"); P.prenda.p = idxRonda; P.cumplida();
    ok(P.vigentes.length === 1 && P.vigentes[0].dura === "ronda" && /En vigor/.test(r.html()), "Una prenda que dura queda «En vigor» en el marcador");
    await P.encender(); explota(r); P.marcar("Beto"); P.prenda.p = idxExp; P.cumplida();
    ok(P.vigentes.length === 1 && P.vigentes[0].nombre === "Beto", "Termina la prenda «hasta la siguiente ronda» de la ronda anterior");
    await P.encender(); explota(r); P.marcar("Carla"); P.prenda.p = idxVida; P.cumplida();
    ok(P.vigentes.some(v => v.vida) && /Se ha reído: pierde una vida/.test(r.html()), "«Si te ríes, pierdes otra vida»: sale el botón para quitarla");
    const antes = P.vidas.Carla;
    P.perderVida("Carla");
    ok(P.vidas.Carla === antes - 1, "El botón quita una vida a quien se ha reído");
    await P.encender(); explota(r); P.marcar("Beto");
    ok(!P.vigentes.some(v => v.nombre === "Beto"), "Al explotar otra vez, termina la prenda «hasta tu siguiente explosión»");
    P.cumplida();
  }
  {
    // Sin prendas
    const r = cargar(4, { prendas: "sin" }), P = r.P;
    await encender(r, { vidas: 3 });
    ok(/Jugáis sin prendas/.test(r.html()) || P.cfg.prendas === "sin", "Con «Sin prendas» se juega solo a vidas");
    explota(r); P.marcar("Ana");
    ok(P.fase === "marcador" && P.prenda === null && P.vidas.Ana === 2, "Sin prendas: tras marcar, directo al marcador");
    // Sin prendas llegando al final
    const q = cargar(3, { prendas: "sin" });
    await encender(q, { vidas: 1 });
    explota(q); q.P.marcar("Ana");
    await q.P.encender(); explota(q); q.P.marcar("Beto");
    ok(q.P.fase === "fin" && q.P.ganador === "Carla", "Sin prendas, el último que queda gana");
  }

  // ============ 9. Pantallas, partida a medias y salir ============
  {
    const r = cargar(5), P = r.P;
    await encender(r, { vidas: 3 });
    // Salir en plena mecha
    const antes = JSON.stringify(P.vidas);
    P.limpiar();
    ok(P.fase === "marcador" && JSON.stringify(P.vidas) === antes && r.L.intervalos.size === 0, "Salir a mitad de mecha: se para el reloj y nadie pierde vida");
    ok(r.L.pantalla.filter(x => x === "suelta").length >= 1, "...y se suelta la pantalla");
    // Guardado y recuperado
    await P.encender();
    explota(r);
    const s = JSON.parse(JSON.stringify(P.snapshot()));
    ok(s.fase === "quien" && s.vidas.Ana === 3, "Se guarda la partida a medias (se puede serializar)");
    const r2 = cargar(5);
    r2.P.restore(s);
    ok(r2.P.fase === "quien" && r2.P.vivos().length === 5 && /¡BUM!/.test(r2.html()), "Se retoma en «¿A quién le ha explotado?»");
    r2.P.marcar("Eva");
    const s2 = JSON.parse(JSON.stringify(r2.P.snapshot()));
    const r3 = cargar(5);
    r3.P.restore(s2);
    ok(r3.P.fase === "prenda" && r3.P.prenda.nombre === "Eva" && r3.P.vidas.Eva === 2, "Se retoma en la prenda, con la vida ya quitada");
    r3.P.cumplida();
    const s3 = JSON.parse(JSON.stringify(r3.P.snapshot()));
    s3.fase = "mecha";
    const r4 = cargar(5);
    r4.P.restore(s3);
    ok(r4.P.fase === "marcador" && r4.P.vidas.Eva === 2 && /Se interrumpió la mecha/.test(r4.html()), "Una mecha a medias no se puede retomar: se repite sin quitar vidas");
    await r4.P.encender();
    ok(r4.P.fase === "mecha", "...y se puede encender otra");
  }
  {
    // Preparación: preferencias
    const r = cargar(4), P = r.P;
    P.setPref("vidas", 5); P.setPref("dif", "dificil"); P.setPref("nivel", "atrevido");
    ok(JSON.parse(r.store.patata_prefs).vidas === 5 && JSON.parse(r.store.patata_prefs).dif === "dificil", "Vidas, dificultad y nivel de prendas se recuerdan");
    for (const f of P.FAMILIAS.map(x => x[0])) { P.prefs.fams[f] = false; }
    P.prefs.fams.trivia = true;
    P.alternarFamilia("trivia");
    ok(P.prefs.fams.trivia === true, "No se puede dejar sin ninguna familia marcada");
    P.alternarFamilia("voz"); P.alternarFamilia("voz");
    ok(P.prefs.fams.voz === false, "Las familias se marcan y desmarcan");
    P.init();
    ok(P.prefs.vidas === 5 && P.prefs.dif === "dificil", "Al volver a abrir, se recuerdan");
    ok(/Voz \(micrófono\)/.test(r.html()), "La preparación explica que Voz usa el micrófono");
    const basura = P.limpiarPrefs({ vidas: 99, dif: "x", nivel: 3, fams: { voz: "si", trivia: false } });
    ok(basura.vidas === 3 && basura.dif === "normal" && basura.nivel === "normal" && basura.fams.voz === false, "Preferencias estropeadas se limpian");
    const ninguna = P.limpiarPrefs({ fams: { numeros: false, trivia: false, letras: false, reflejos: false, movimiento: false, voz: false, alta: false } });
    ok(Object.values(ninguna.fams).some(Boolean), "Preferencias sin ninguna familia vuelven a las de siempre");
    // Todas las pantallas pintan sin romperse
    let pantallas = true;
    for (const fase of ["prep", "quien", "prenda", "marcador", "fin"]) {
      const q = cargar(4); await encender(q, {}); q.P.mecha.fin = 1e15;
      try {
        if (fase === "prep") { q.P.fase = "prep"; q.P.cfg = null; }
        if (fase === "quien") { explota(q); }
        if (fase === "prenda") { explota(q); q.P.marcar("Ana"); }
        if (fase === "marcador") { explota(q); q.P.marcar("Ana"); q.P.cumplida(); }
        if (fase === "fin") { q.P.vidas = { Ana: 0, Beto: 0, Carla: 1, Dani: 0 }; q.P.acabar(); }
        q.P.pintar();
        if (q.html().length < 50) pantallas = false;
      } catch (e) { pantallas = false; console.log("  ", fase, e.message); }
    }
    ok(pantallas, "Todas las pantallas (preparación, quién, prenda, marcador, final) se pintan");
    // Nombres con comillas o signos no rompen los botones
    const e = cargar(3);
    e.ctx.App.friends.splice(0, 3, 'Ana "la" X', "O'Neil", "<b>Z</b>");
    e.P.init();
    await encender(e, {});
    explota(e);
    const h = e.html();
    ok(!/<b>Z/.test(h) && /&lt;b&gt;/.test(h), "Los nombres raros se escapan en la pantalla");
  }

  // ============ 10. Integración en la app ============
  {
    const app = leer("app.js"), html = leer("index.html"), sw = leer("sw.js"), aj = leer("ajustes.js"), liga = leer("liga.js"), css = leer("style.css");
    ok(/patata: "Patata bomba"/.test(app) && /patata: typeof Patata !== "undefined" \? Patata : null/.test(app), "app.js: título y mapa del juego");
    ok(/MINIMOS:[^}]*patata: 3/.test(app) && /MAXIMOS:[^}]*patata: 12/.test(app), "app.js: mínimo 3 y máximo 12 jugadores");
    ok(/JUEGOS_CON_JUGADORES:[^\]]*"patata"/.test(app), "app.js: pregunta «¿Quién juega?»");
    ok(/Patata\.limpiar/.test(app), "app.js: stopTimers limpia la mecha");
    ok(/patata: \{\s*title: "Reglas: Patata bomba"/.test(app), "app.js: reglas del juego");
    ok(/class="game-item patata" data-cats="mesa grupo"/.test(html) && /assets\/juegos\/patata\.webp/.test(html), "index.html: tarjeta en «mesa» y «grupo» con su imagen");
    ok(/<section id="view-patata" class="view"><div id="patata-root"><\/div><\/section>/.test(html), "index.html: sección del juego");
    const iC = html.indexOf('<script src="patata-contenido.js">'), iJ = html.indexOf('<script src="patata.js">'), iA = html.indexOf('<script src="app.js">');
    ok(iC > 0 && iJ > iC && iA > iJ, "index.html: scripts del juego antes de app.js (y el contenido antes que el juego)");
    ok(/id="i-bomba"/.test(html), "index.html: icono propio de la bomba en el sprite");
    ok(/'\.\/patata-contenido\.js'/.test(sw) && /'\.\/patata\.js'/.test(sw), "sw.js: precachea los dos JS");
    ok(/assets\/juegos\/patata\.webp/.test(sw) && /assets\/juegos\/ico\/patata\.webp/.test(sw), "sw.js: precachea las imágenes de la tarjeta");
    const v = Number((sw.match(/party-games-hub-v(\d+)/) || [])[1]);
    ok(v >= 78, `sw.js: caché subida (v${v})`);
    ok(/patata: \[\s*\{ key: "pase"/.test(aj) && /key: "prendas"/.test(aj) && /En corro/.test(aj) && /Sin prendas/.test(aj), "ajustes.js: «en corro» y «Sin prendas»");
    ok(/patata: "Patata bomba"/.test(liga) && /"patata"/.test(liga.match(/ORDEN = \[[^\]]*\]/)[0]), "liga.js: Ganadores incluye Patata bomba");
    ok(/body\[data-game="patata"\]/.test(css) && /\.pt-bomba \{[^}]*position: fixed/.test(css), "style.css: estilos del juego y pantalla completa en la mecha");
    ok(/\.pt-bomba \{[^}]*safe-area-inset-bottom/.test(css), "style.css: respeta las zonas seguras del móvil");
    ok(/prefers-reduced-motion/.test(css.slice(css.indexOf("Patata bomba"))), "style.css: respeta «reducir movimiento»");
  }
  {
    // Estilo del repositorio: sin emojis y con CRLF
    const nuevos = ["patata.js", "patata-contenido.js", "scripts/prueba-patata.js", "docs/FICHA_PATATA_BOMBA.md"];
    const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{1F000}-\u{1F2FF}]/u;
    const css = leer("style.css"), parte = css.slice(css.indexOf("Patata bomba: el móvil es la bomba"));
    ok(!/pt-unamas|Una más/.test(css) && !/Una más/.test(leer("app.js")), "style.css y app.js: sin «¡Una más!»");
    ok(nuevos.every(f => !emoji.test(f === "docs/FICHA_PATATA_BOMBA.md" ? "" : leer(f))) && !emoji.test(parte), "Sin emojis en los archivos del juego");
    const sinCRLF = ["patata.js", "patata-contenido.js", "scripts/prueba-patata.js", "sound.js", "app.js", "index.html", "ajustes.js", "liga.js", "sw.js", "style.css"].filter(f => /(^|[^\r])\n/.test(leer(f)));
    ok(sinCRLF.length === 0, "Finales de línea CRLF conservados" + (sinCRLF.length ? " -> " + sinCRLF.join(", ") : ""));
    const sn = leer("sound.js");
    ok(["playTictac", "playBip", "playZumbido", "playEstallido"].every(m => new RegExp("\\b" + m + "\\(").test(sn)), "sound.js: tic-tac, bip, zumbido y estallido");
  }

  console.log(fallos ? `\n${fallos} fallo(s)` : "\nTodo bien");
  process.exitCode = fallos ? 1 : 0;
})();

// Duración de una prenda por su índice (ayuda para la prueba)
function PatataContenido_dura(r, i) { return r.C.PRENDAS[i].dura; }
