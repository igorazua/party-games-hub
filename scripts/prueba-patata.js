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
    ok(pr.length >= 100, `Más de 100 prendas en total (${pr.length}): ${JSON.stringify(nivs)}`);
    ok(nivs.suave >= 30 && nivs.normal >= 30 && nivs.atrevido >= 30, "Cada nivel tiene al menos 30 prendas");
    ok(pr.every(p => ["una", "ronda", "explosion"].includes(p.dura) && typeof p.t === "string" && p.t.length > 10), "Prendas bien formadas (duración conocida y texto)");
    ok(new Set(pr.map(p => p.t)).size === pr.length, "No hay prendas repetidas");
    ok(["suave", "normal", "atrevido"].every(n => ["una", "ronda", "explosion"].every(d => pr.some(p => p.nivel === n && p.dura === d))), "Cada nivel tiene prendas de una vez y que duran (hasta la ronda y hasta la explosión)");
    // Son para adultos (pueden ser picantes), pero sin obligar a beber, sin desnudos, sin gasto y sin peligro
    const prohibido = /alcohol|cerveza|vino\b|beber|bebid|bebe |bebes |chupito|copa\b|borrach|brindis|whisky|\bron\b|cigarr|fumar|droga|desnud|quítate|quitate|ropa interior|euros?\b|dinero|pagar|paga\b|compra|invita|gasta|salta desde|cuchillo|fuego|trepa|ventana|balcón|escalera/i;
    const raras = pr.filter(p => prohibido.test(p.t)).map(p => p.t);
    ok(raras.length === 0, "Ninguna prenda obliga a beber, desnudarse, gastar ni hacer algo peligroso" + (raras.length ? " -> " + raras.join(" | ") : ""));
    ok(pr.filter(p => p.vida).length === 1 && pr.find(p => p.vida).nivel === "atrevido", "Solo hay una prenda «si te ríes, pierdes otra vida» y es atrevida");
    ok(pr.some(p => /último mensaje que has enviado/.test(p.t) && p.nivel === "suave") && pr.some(p => /le darías un beso/.test(p.t) && p.nivel === "normal") && pr.some(p => /historia de Instagram/.test(p.t) && p.nivel === "atrevido"), "Salen las prendas de ejemplo de la ficha, cada una en su nivel");
    ok(pr.every(p => !/siguiente ronda|siguiente explosión/.test(p.t) || p.vida), "El texto no dice hasta cuándo dura: lo pone la etiqueta");
    ok(C.NIVELES_PRENDA.length === 3 && C.NIVELES_PRENDA.map(n => n[0]).join() === "suave,normal,atrevido", "Tres niveles con nombre y descripción");
  }

  // ============ 2. Los tipos de prueba: 7 familias, unos 45 ============
  {
    const P = P0;
    const fam = {};
    Object.values(P.TIPOS).forEach(t => { fam[t.fam] = (fam[t.fam] || 0) + 1; });
    const esperado = { numeros: 15, trivia: 8, letras: 12, reflejos: 29, movimiento: 6, voz: 3, alta: 4 };
    ok(Object.keys(P.TIPOS).length >= 77, `Hay al menos 77 tipos de prueba (${Object.keys(P.TIPOS).length})`);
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
    // Fácil: la única vocal. Normal: todas vocales, nunca la última letra. Difícil: letras que se confunden (B/V, G/J, LL/Y, C/Z/S).
    // Siempre: la correcta forma una palabra del banco y ninguna otra forma una palabra conocida.
    const falta = { facil: true, normal: true, dificil: true, palabra: true, otra: true };
    const conocidas = P.conocidas(), banco = new Set(r.C.PALABRAS.map(w => w[0]));
    const ORTO = [["B", "V"], ["LL", "Y"], ["G", "J"], ["C", "Z", "S"], ["Z", "S"]];
    for (let k = 0; k < 600; k++) {
      const dif = ["facil", "normal", "dificil"][k % 3], q = P.TIPOS.falta.gen(dif);
      const pal = q.previo.replace(/<[^>]+>/g, "").replace(/ /g, "");
      const correcta = q.ops[q.c].t, otras = q.ops.filter((_, i) => i !== q.c).map(x => x.t);
      if (!banco.has(pal.replace("_", correcta))) falta.palabra = false;
      if (dif !== "facil" && otras.some(x => conocidas.has(P.norm(pal.replace("_", x))))) falta.otra = false;
      if (dif === "facil" && (!/^[AEIOUÁÉÍÓÚÜ]$/.test(correcta) || otras.some(x => /[AEIOUÁÉÍÓÚÜ]/.test(x)))) falta.facil = false;
      if (dif === "normal" && (![correcta].concat(otras).every(x => /^[AEIOU]$/.test(x)) || pal.endsWith("_") || q.ops.length < 3)) falta.normal = false;
      if (dif === "dificil" && !ORTO.some(g => g.includes(correcta) && otras.every(x => g.includes(x)))) falta.dificil = false;
    }
    ok(falta.facil, "Letra que falta (fácil): la correcta es la única vocal entre las opciones");
    ok(falta.normal, "Letra que falta (normal): todas las opciones son vocales, al menos 3, y nunca falta la última letra");
    ok(falta.dificil, "Letra que falta (difícil): las opciones son letras que se confunden al oído (B/V, G/J, LL/Y, C/Z/S)");
    ok(falta.palabra && falta.otra, "Letra que falta: la correcta forma la palabra y ninguna otra opción forma una palabra conocida");

    // ----- Pruebas de pensar unos segundos (v4) -----
    const texto = h => h.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, c => ({ "&amp;": "&", "&quot;": '"', "&#39;": "'", "&lt;": "<", "&gt;": ">" }[c] || c));
    const fraseDe = q => { const m = q.exprHtml.match(/<p class="pt-frase[^"]*">([^<]*)<\/p>/); return m ? texto(m[1]) : ""; };
    const difs = ["facil", "normal", "dificil"];
    // Cuenta la letra: la cuenta se hace a mano aquí (la Ñ no es N; las vocales, con tilde o sin ella) y nunca RR, LL, CH ni H
    let cl = true, clVistas = new Set();
    for (let k = 0; k < 600; k++) {
      const q = P.TIPOS.cuentaletra.gen(difs[k % 3]), L = q.enun.match(/letra ([A-ZÑ])\?/)[1], f = fraseDe(q);
      const tildes = { A: "AÁ", E: "EÉ", O: "OÓ" }[L] || L;
      const aMano = [...f.toUpperCase()].filter(c => tildes.includes(c)).length;
      clVistas.add(L);
      if (!f || aMano < 1 || String(aMano) !== q.sol || /[RLCH]/.test(L)) cl = false;
    }
    ok(cl && clVistas.size >= 6, "Cuenta la letra: la respuesta es la cuenta real en la frase, nunca 0 y sin letras dobles (" + [...clVistas].join("") + ")");
    // Cuenta las palabras y sustantivos
    let cp = true;
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.palabras.gen(difs[k % 3]), f = fraseDe(q);
      if (!f || /\d/.test(f) || String(f.trim().split(/\s+/).length) !== q.sol) cp = false;
    }
    ok(cp, "Cuenta las palabras: la respuesta es el número de palabras de la frase, y la frase no tiene cifras");
    const FR = r.C.FRASES;
    const enFrase = (f, w) => new RegExp("(^|[^a-záéíóúüñ])" + w + "([^a-záéíóúüñ]|$)", "i").test(f);
    ok(FR.length >= 40 && FR.every(([f, ns]) => ns.length >= 3 && ns.length <= 5 && new Set(ns).size === ns.length && ns.every(w => enFrase(f, w)) && !/\d/.test(f) && /^[A-ZÁÉÍÓÚ]/.test(f) && /\.$/.test(f)), `Frases de sustantivos (${FR.length}): de 3 a 5 cada una, todos aparecen tal cual en la frase y ninguno se repite`);
    ok(new Set(FR.map(f => f[0])).size === FR.length, "No hay frases repetidas");
    let cs = true; const csDif = { facil: new Set(), normal: new Set(), dificil: new Set() };
    for (let k = 0; k < 300; k++) {
      const dif = difs[k % 3], q = P.TIPOS.sustantivos.gen(dif), f = fraseDe(q), e = FR.find(x => x[0] === f);
      if (!e || String(e[1].length) !== q.sol) cs = false;
      csDif[dif].add(q.sol);
    }
    ok(cs && [...csDif.facil].join() === "3" && [...csDif.dificil].every(x => x >= 4), "¿Cuántos sustantivos?: la respuesta es la de la lista de la frase; 3 en fácil y 4 o 5 en difícil");
    // Cuentas en cadena: se rehacen los pasos y sale lo mismo
    let cc = true;
    for (let k = 0; k < 600; k++) {
      const dif = difs[k % 3], q = P.TIPOS.cadena.gen(dif), pasos = [...q.exprHtml.matchAll(/<li>([^<]*)<\/li>/g)].map(m => m[1]);
      let v = Number(pasos[0].match(/\d+/)[0]);
      for (const p of pasos.slice(1)) {
        const b = Number((p.match(/\d+/) || [0])[0]);
        if (/^suma/.test(p)) v += b; else if (/^resta/.test(p)) v -= b; else if (/^multiplica/.test(p)) v *= b; else if (/mitad/.test(p)) v /= 2; else cc = false;
      }
      if (String(v) !== q.sol || v < 1 || v > 150 || !Number.isInteger(v) || pasos.length !== [3, 4, 5][k % 3]) cc = false;
    }
    ok(cc, "Cuentas en cadena: rehaciendo los pasos sale la respuesta, siempre entera, de 1 a 150, con 2, 3 o 4 pasos");
    // ¿Cuántos son pares / múltiplos de 3?
    let cpar = true;
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.pares.gen(difs[k % 3]), nums = fraseDe(q).trim().split(/\s+/).map(Number), tres = /3/.test(q.enun);
      const c = nums.filter(x => (tres ? x % 3 === 0 : x % 2 === 0)).length;
      if (String(c) !== q.sol || c < 1 || c >= nums.length) cpar = false;
    }
    ok(cpar, "¿Cuántos son pares / múltiplos de 3?: la respuesta es la cuenta real, nunca 0 ni todos");
    // La vuelta
    let cv = true;
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.cambio.gen(difs[k % 3]), f = fraseDe(q);
      const precios = [...f.matchAll(/(\d+),(\d\d) €/g)].map(m => Number(m[1]) * 100 + Number(m[2])), paga = Number(f.match(/con (\d+) €/)[1]) * 100;
      const vuelta = paga - precios.reduce((a, b) => a + b, 0);
      if (String(vuelta) !== q.sol || vuelta <= 0) cv = false;
    }
    ok(cv, "La vuelta: los céntimos que se piden son el pago menos lo que cuesta, y siempre hay vuelta");
    // ¿Qué día será?
    const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
    let cd = true;
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.dias.gen(difs[k % 3]), m = q.enun.match(/Hoy es (\S+)\. ¿Qué día (será dentro de|fue hace) (\d+) días\?/);
      const hoy = DIAS.indexOf(m[1]), n = Number(m[3]) * (m[2] === "fue hace" ? -1 : 1);
      if (q.ops[q.c].t !== DIAS[((hoy + n) % 7 + 7) % 7] || q.ops.length !== 4) cd = false;
    }
    ok(cd, "¿Qué día será?: la buena es el día correcto, hacia delante y hacia atrás, entre 4 opciones");
    // La más larga, orden alfabético y léela al revés
    let lg = true, al = true, rv = true;
    const col = new Intl.Collator("es", { sensitivity: "base" });
    for (let k = 0; k < 300; k++) {
      const dif = difs[k % 3];
      const a = P.TIPOS.larga.gen(dif), ls = a.ops.map(x => x.t.length), m = Math.max(...ls);
      if (ls.filter(x => x === m).length !== 1 || a.ops[a.c].t.length !== m || m - Math.max(...ls.filter(x => x < m)) < [3, 2, 1][k % 3]) lg = false;
      const b = P.TIPOS.alfabetico.gen(dif), ws = b.fichas.map(f => f.t);
      if (b.meta.join() !== ws.slice().sort(col.compare).join() || ws.length !== [3, 4, 5][k % 3] || ws.join() === b.meta.join()) al = false;
      const c = P.TIPOS.leereves.gen(dif), al_reves = texto(c.previo).trim();
      if (c.ops[c.c].t.split("").reverse().join("") !== al_reves || c.ops.length !== 4) rv = false;
    }
    ok(lg, "La más larga: una sola palabra tiene más letras, y saca a las demás 3, 2 o 1 letras según la dificultad");
    ok(al, "Orden alfabético: 3, 4 o 5 palabras desordenadas y la meta es el orden alfabético");
    ok(rv, "Léela al revés: la buena es la palabra escrita al revés, entre 4 opciones");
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
    // Corta, media y larga: la misma forma con otra duración media
    const media = d => { let s = 0, min = 1e9, max = 0; for (let k = 0; k < 4000; k++) { const m = P.tiemposMecha(d); s += m.total; min = Math.min(min, m.total); max = Math.max(max, m.total); } return { m: s / 4000, min, max }; };
    const mc = media("corta"), mm = media("media"), ml = media("larga"), m0 = media();
    ok(mc.m > 20 && mc.m < 28 && mm.m > 36 && mm.m < 44 && ml.m > 62 && ml.m < 74, `Mecha corta, media y larga: unos ${Math.round(mc.m)}, ${Math.round(mm.m)} y ${Math.round(ml.m)} s de media`);
    ok(Math.abs(m0.m - mm.m) < 2 && mc.min >= 8 && mc.max - mc.min > 25 && ml.max - ml.min > 70, "La media es la de siempre y todas siguen siendo imprevisibles (ninguna explota antes de 8 s)");
    const ql = cargar(4);
    await encender(ql, { mecha: "larga" });
    ok(ql.P.cfg.mecha === "larga" && ql.P.mecha.sub / 1000 >= 15 * 1.7 - 0.01 && JSON.parse(ql.store.patata_prefs).mecha === "larga", "La duración elegida se usa al encender y se recuerda");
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
    ok(cuenta.trivia > otras * 1.3, `La trivia sale más a menudo que las demás familias (${cuenta.trivia} frente a ${otras} la siguiente)`);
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
    // La explosión a la vista solo adorna: sin pantalla de verdad no hace nada, y nunca rompe la partida
    const r = cargar(4), P = r.P;
    await encender(r, {});
    ok(P.estallar() === false && !P._boom, "Sin pantalla de verdad, la animación de la explosión no hace nada (y no rompe)");
    r.ctx.document.body = {};
    r.ctx.document.createElement = () => { throw new Error("pantalla rota"); };
    r.el("pt-bomba").cloneNode = () => ({}); r.el("pt-bomba").removeAttribute = () => {};
    r.ctx.document.body.appendChild = () => {};
    explota(r);
    ok(P.fase === "quien" && /¿A quién le ha explotado\?/.test(r.html()), "Aunque la animación falle, la explosión sigue su curso");
    P.marcar("Ana");
    ok(P.vidas.Ana === 2, "Y se puede marcar a quién le ha explotado");
    // Con una pantalla que sí deja: la capa se pone y se quita, y las piezas reciben su vuelo
    const r2 = cargar(4), Q = r2.P;
    await encender(r2, {});
    const puesto = [], hecho = () => { const e = r2.el("x" + puesto.length + Math.random()); e.style.setProperty = (k, v) => { e.style[k] = v; }; e.setAttribute = () => {}; e.appendChild = h => { (e.hijos = e.hijos || []).push(h); }; e.insertAdjacentHTML = (_, h) => { e.html = h; }; e.parentNode = null; return e; };
    r2.ctx.document.createElement = hecho;
    r2.ctx.document.body = { appendChild: c => { puesto.push(c); c.parentNode = r2.ctx.document.body; }, removeChild: c => { puesto.splice(puesto.indexOf(c), 1); c.parentNode = null; } };
    r2.ctx.window.innerWidth = 390; r2.ctx.window.innerHeight = 800;
    const bomba = r2.el("pt-bomba");
    const pieza = hecho(); pieza.matches = () => false; pieza.parentElement = null; pieza.getBoundingClientRect = () => ({ left: 20, top: 500, width: 100, height: 60 });
    bomba.cloneNode = () => hecho(); bomba.removeAttribute = () => {}; bomba.children = [];
    bomba.querySelector = () => null;
    bomba.querySelectorAll = sel => (/pt-op/.test(sel) ? [pieza] : []);
    ok(Q.estallar() === true && puesto.length === 1 && /pt-boom/.test(puesto[0].className), "Con pantalla, la explosión pone su capa por encima");
    ok(pieza.clases.has("pt-boom-p") && /px$/.test(pieza.style["--dx"]) && /deg$/.test(pieza.style["--rot"]), "Cada parte de la prueba recibe su vuelo (dirección y giro)");
    ok(/pt-boom-flash/.test(puesto[0].html) && /pt-boom-ch/.test(puesto[0].html) && /pt-boom-tr/.test(puesto[0].html), "Con fogonazo, chispas y trozos");
    Q.quitarEstallido();
    ok(puesto.length === 0 && !Q._boom, "La capa de la explosión se quita");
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
    const r = cargar(4), P = r.P;
    P.setPref("nivel", "sin");
    ok(/Sin prendas: solo cuentan las vidas/.test(r.html()) && JSON.parse(r.store.patata_prefs).nivel === "sin", "«Sin prendas» se elige en la preparación, junto a los tres niveles, y se recuerda");
    await encender(r, { vidas: 3 });
    ok(P.cfg.prendas === "sin", "Con «Sin prendas» se juega solo a vidas");
    explota(r); P.marcar("Ana");
    ok(P.fase === "marcador" && P.prenda === null && P.vidas.Ana === 2, "Sin prendas: tras marcar, directo al marcador");
    // Sin prendas llegando al final
    const q = cargar(3);
    await encender(q, { vidas: 1, nivel: "sin" });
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
    ok(/patata: \[\s*\{ key: "pase"/.test(aj) && !/key: "prendas"/.test(aj) && /En corro/.test(aj), "ajustes.js: «en corro» (las prendas se eligen al empezar)");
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

  // ============ 11. Cambios v3 (6/12/2026) ============
  // Reparto: un tipo no vuelve hasta que han salido otros 6, también con pocos tipos; el movimiento sale la mitad; se reparte dentro de la familia
  {
    const r = cargar(4), P = r.P;
    await encender(r, { fams: { numeros: false, trivia: false, letras: false, reflejos: false, movimiento: true, voz: false, alta: false } });
    P.mecha.fin = 1e15;
    const seq = [P.tipoActual];
    for (let i = 0; i < 150; i++) { P.resolver(P.reto.buena()); r.reloj.t = P.pasalaHasta + 1; P.tic(); seq.push(P.tipoActual); }
    ok(P.tiposDisponibles().length === 6 && seq.every((x, i) => !seq.slice(Math.max(0, i - 5), i).includes(x)), "Con solo 6 tipos disponibles no se repite ninguno hasta que han salido los otros 5 (el máximo posible)");
    const q = cargar(4);
    await encender(q, { fams: { numeros: false, trivia: false, letras: false, reflejos: false, movimiento: false, voz: false, alta: true } });
    q.P.mecha.fin = 1e15;
    const sq = [q.P.tipoActual];
    for (let i = 0; i < 100; i++) { q.P.resolver(q.P.reto.buena()); q.reloj.t = q.P.pasalaHasta + 1; q.P.tic(); sq.push(q.P.tipoActual); }
    ok(sq.every((x, i) => !sq.slice(Math.max(0, i - 3), i).includes(x)), "Con 4 tipos, ninguno se repite hasta que salen los otros 3");
    // Tras un fallo sigue saliendo otro del MISMO tipo y los reintentos no cuentan para el reparto
    const t0 = q.P.tipoActual, usos0 = q.P.usos[t0], rec0 = q.P.recientes.length;
    for (let i = 0; i < 5; i++) q.P.resolver(q.P.reto.mala());
    ok(q.P.tipoActual === t0 && q.P.usos[t0] === usos0 && q.P.recientes.length === rec0, "Tras fallar, otra del mismo tipo, y los reintentos no cuentan como pruebas nuevas");
    // La historia se mantiene entre mechas
    const antes = q.P.recientes.slice(-3);
    explota(q); q.P.marcar("Ana"); if (q.P.fase === "prenda") q.P.cumplida();
    await q.P.encender();
    ok(!antes.slice(-2).includes(q.P.tipoActual) || q.P.tiposDisponibles().length < 4, "El historial también vale entre una mecha y la siguiente");
  }
  {
    const r = cargar(4), P = r.P;
    await encender(r, {});
    const disp = P.tiposDisponibles(), cuenta = {};
    for (let i = 0; i < 12000; i++) { const f = P.TIPOS[P.elegirTipo(disp, "")].fam; cuenta[f] = (cuenta[f] || 0) + 1; }
    ok(P.PESO.movimiento === 0.5 && cuenta.movimiento / cuenta.reflejos > 0.4 && cuenta.movimiento / cuenta.reflejos < 0.62, `El movimiento sale la mitad que reflejos (${cuenta.movimiento} frente a ${cuenta.reflejos})`);
    ok(P.PESO.letras === 2 && P.PESO.numeros === 2 && ["letras", "numeros"].every(k => cuenta[k] / cuenta.reflejos > 1.7 && cuenta[k] / cuenta.reflejos < 2.3), `Letras y números salen el doble que reflejos (${cuenta.letras} y ${cuenta.numeros} frente a ${cuenta.reflejos})`);
    // Reparto dentro de cada familia: se elige siempre de los que menos han salido
    const q = cargar(4);
    await encender(q, {});
    const Q = q.P, d2 = Q.tiposDisponibles();
    Q.recientes = []; Q.usos = {};
    for (let i = 0; i < 1400; i++) { const id = Q.elegirTipo(d2, ""); Q.recientes.push(id); Q.usos[id] = (Q.usos[id] || 0) + 1; }
    const peor = {};
    Q.FAMILIAS.forEach(f => {
      const ids = d2.filter(id => Q.TIPOS[id].fam === f[0]);
      if (ids.length >= 3) peor[f[0]] = Math.max(...ids.map(id => Q.usos[id] || 0)) - Math.min(...ids.map(id => Q.usos[id] || 0));
    });
    ok(Object.values(peor).every(x => x <= 2), "Dentro de cada familia salen todos los tipos por igual (diferencia máxima de usos): " + JSON.stringify(peor));
    ok(d2.every(id => Q.usos[id] > 0), "Todos los tipos disponibles acaban saliendo");
  }
  // Preguntas con opciones: botones inactivos el primer segundo y bloqueados 2 s tras un fallo
  {
    const r = cargar(4), P = r.P;
    await encender(r, {});
    P.mecha.fin = 1e15;
    const todas = ["vf", "capital", "mas", "siglo_op", "quien", "intruso", "colores", "colorde", "cable", "falta", "primera", "sobra", "espejo"];
    let todasEspera = true;
    for (const id of todas) for (const dif of ["facil", "normal", "dificil"]) {
      const q = P.TIPOS[id].gen(dif);
      if (q.kind !== "opc" || q.bloqueo !== 1000 || !q.espera() || q.evento({ k: "opc", v: q.c }) !== null || !/ espera"/.test(q.html()) || !/disabled/.test(q.html())) todasEspera = false;
      q.tic(990);
      if (q.evento({ k: "opc", v: q.c }) !== null) todasEspera = false;
      q.tic(20);
      if (q.espera() || q.evento({ k: "opc", v: q.c }) !== "ok" || /disabled/.test(q.html()) || / espera"/.test(q.html())) todasEspera = false;
    }
    ok(todasEspera, "Verdadero o falso y todas las de opciones (" + todas.length + " tipos): botones que se ven y no responden el primer segundo, y luego sí");
    P.crearReto("vf");
    const q1 = P.reto;
    const elp = r.el("pt-prueba");
    ok(/pt-ops pt-ops-2 espera/.test(elp.innerHTML) && /disabled/.test(elp.innerHTML) && /--espera:1000ms/.test(elp.innerHTML), "En pantalla: botones deshabilitados con la tinta de espera de 1 s");
    // Con el reloj del juego
    P.entrada({ k: "opc", v: q1.c });
    ok(P.pasalaHasta === 0 && P.reto === q1, "Tocar la buena antes de tiempo no hace nada");
    for (let i = 0; i < 11; i++) { r.reloj.t += 100; P.tic(); }
    ok(!q1.espera(), "A la segunda ya responde");
    // Fallo: la siguiente pregunta del mismo tipo se bloquea 2 s y suena el zumbido
    r.L.sonidos.length = 0;
    P.entrada({ k: "opc", v: (q1.c + 1) % q1.ops.length });
    const q2 = P.reto;
    ok(q2 !== q1 && P.tipoActual === "vf" && q2.bloqueo === 2000 && q2.espera() && /--espera:2000ms/.test(r.el("pt-prueba").innerHTML) && r.L.sonidos.includes("playZumbido"), "Tras fallar: otra del mismo tipo con los botones bloqueados 2 s y zumbido");
    P.entrada({ k: "opc", v: q2.c });
    for (let i = 0; i < 15; i++) { r.reloj.t += 100; P.tic(); }
    ok(q2.espera() && P.pasalaHasta === 0, "A 1,5 s del fallo siguen bloqueados");
    for (let i = 0; i < 6; i++) { r.reloj.t += 100; P.tic(); }
    ok(!q2.espera() && P.entrada({ k: "opc", v: q2.c }) === "ok", "Pasados los 2 s ya se puede responder");
    // La siguiente pregunta nueva (tras acertar) vuelve al segundo normal; y un fallo en una de teclado no bloquea nada
    r.reloj.t = P.pasalaHasta + 1; P.tic();
    ok(!P.reto.bloqueo || P.reto.bloqueo === 1000, "Tras acertar, la siguiente pregunta vuelve a esperar solo 1 s");
    P.crearReto("cuenta");
    P.resolver(P.reto.mala());
    ok(P.tipoActual === "cuenta" && !P.reto.bloqueo, "Fallar en una prueba de teclado no bloquea nada");
  }
  // Más o menos
  {
    const r = cargar(4), P = r.P, C = r.C, B = C.MAS_O_MENOS;
    ok(B.length >= 80 && B.every(x => Number.isInteger(x[1]) && x[1] > 0 && typeof x[0] === "string" && /^¿.*\?$/.test(x[0])), `Banco de Más o menos: ${B.length} preguntas con cifras enteras`);
    ok(new Set(B.map(x => x[0])).size === B.length, "Más o menos: ninguna pregunta repetida");
    const normaliza = t => P.norm(t).replace(/[^A-Z0-9 ]/g, "");
    const cuantos = new Set(C.CUANTOS.map(x => normaliza(x[0])));
    ok(B.every(x => !cuantos.has(normaliza(x[0]))), "Más o menos: ninguna coincide con las de «¿Cuántos?»");
    const dato = (re) => { const x = B.find(y => re.test(y[0])); return x ? x[1] : null; };
    ok(dato(/huesos tiene el cuerpo de una persona adulta/) === 206 && dato(/ojos tiene una abeja/) === 5 && dato(/casillas blancas tiene un tablero de ajedrez/) === 32, "Cifras de ejemplo de la ficha: 206 huesos, 5 ojos de abeja, 32 casillas blancas");
    // Cifras que se pueden comprobar entre sí
    ok(dato(/minutos tiene un día/) === 24 * 60 && dato(/segundos tiene una hora/) === 3600 && dato(/horas tiene una semana/) === 168 && dato(/cuadrados de cualquier tamaño/) === [1, 2, 3, 4, 5, 6, 7, 8].reduce((a, n) => a + n * n, 0) &&
      dato(/2 elevado a 10/) === Math.pow(2, 10) && dato(/5 factorial/) === 120 && dato(/teclas blancas/) + dato(/teclas negras/) === 88 && dato(/casillas blancas/) * 2 === 8 * 8 &&
      dato(/ceros tiene un millón/) === String(1e6).length - 1 && dato(/días tiene un año bisiesto/) === 366 && dato(/diagonales tiene un hexágono/) === (6 * 3) / 2 && dato(/primos hay menores que 20/) === [2, 3, 5, 7, 11, 13, 17, 19].length, "Cifras que se comprueban entre sí: minutos, segundos, horas, cuadrados del tablero, potencias, factoriales, teclas, primos…");
    // Funcionamiento
    const q = P.TIPOS.masomenos.gen("normal"), sol = Number(q.sol);
    const teclea = (t, n) => String(n).split("").forEach(c => t.evento({ k: "tec", v: c }));
    ok(q.envia && q.sol === String(sol) && /Probar/.test(q.html()) && /data-k="acepta"/.test(q.html()), "Más o menos lleva un botón «Probar» (no se sabe cuántas cifras tiene la respuesta)");
    teclea(q, sol + 1);
    ok(q.buf === String(sol + 1), "El teclado no acepta ni falla al completar cifras en Más o menos");
    ok(q.evento({ k: "acepta" }) === null && q.pista && q.pista.d === "menos" && q.pista.g === sol + 1 && q.buf === "", "Un número más alto que la respuesta: la bomba contesta «menos» y sigue probando (no es un fallo)");
    teclea(q, Math.max(0, sol - 1));
    ok(q.evento({ k: "acepta" }) === null && q.pista.d === "mas" && q.pista.g === Math.max(0, sol - 1) + 0, "Un número más bajo: contesta «más»");
    const m = {}, pant = { querySelector: id => m[id] || (m[id] = elFalso(id)), querySelectorAll: () => [] };
    q.actualiza(pant);
    ok(/pt-mm-flecha mas/.test(m["#pt-pista"].innerHTML) && /MÁS/.test(m["#pt-pista"].innerHTML) && !/MENOS/.test(m["#pt-pista"].innerHTML), "Se dibuja una flecha grande hacia arriba con «MÁS»");
    teclea(q, sol + 3); q.evento({ k: "acepta" }); q.actualiza(pant);
    ok(/pt-mm-flecha menos/.test(m["#pt-pista"].innerHTML) && /MENOS/.test(m["#pt-pista"].innerHTML), "...y hacia abajo con «MENOS»");
    teclea(q, sol);
    ok(q.evento({ k: "acepta" }) === "ok", "Se acaba al dar con el número");
    ok(q.evento({ k: "acepta" }) === null, "Probar sin escribir nada no hace nada");
    // Acertar con «Probar» ante un 0 a la izquierda
    const z = P.TIPOS.masomenos.gen("facil"); teclea(z, "0" + z.sol);
    ok(z.evento({ k: "acepta" }) === "ok", "Un cero a la izquierda no estropea la respuesta");
    // Sin repetir hasta agotar el banco
    const rr = cargar(4), PP = rr.P;
    const vistas = new Set();
    for (let i = 0; i < B.length; i++) vistas.add(PP.TIPOS.masomenos.gen("normal").enun);
    ok(vistas.size === B.length, "Más o menos recorre todo el banco sin repetir ninguna");
    // Alarga el turno: tiene un tiempo máximo largo y falla al agotarlo
    ok(P.TIPOS.masomenos.gen("normal").limite >= 45000 && P.TIPOS.masomenos.gen("normal").mala() === "mal", "Más o menos es de las pruebas largas y falla si se agota su tiempo");
  }
  // Pruebas largas con repetición dentro: dar la vuelta 3 a 5 veces, girar 4 veces
  {
    const r = cargar(4), P = r.P;
    ok([P.TIPOS.vuelta.gen("facil").veces, P.TIPOS.vuelta.gen("normal").veces, P.TIPOS.vuelta.gen("dificil").veces].join() === "3,4,5" && P.TIPOS.gira.gen("normal").veces === 4, "Dale la vuelta 3, 4 o 5 veces según la dificultad; gira 4 veces");
    const v = P.TIPOS.vuelta.gen("normal");
    let x = null;
    [9.8, -9.8, -9.8, 9.8, -9.8, 9.8].forEach(z => { x = v.evento({ k: "acel", x: 0, y: 0, z, dt: 100 }); });
    ok(x === null && v.hechas === 2 && /Dale la vuelta al móvil 4 veces/.test(v.html()), "Con dos vueltas de cuatro todavía no se supera");
    const g = P.TIPOS.gira.gen("normal");
    [[0, 9.8], [9.8, 0], [0, 9.8], [9.8, 0], [0, 9.8]].forEach(a => { x = g.evento({ k: "acel", x: a[0], y: a[1], z: 0.5, dt: 100 }); });
    ok(x === null && g.hechas === 2, "Con dos giros de cuatro todavía no se supera");
  }
  // Cerrojos y palancas
  {
    const r = cargar(4), P = r.P;
    const visto = { n: new Set(), dir: new Set(), orden: 0, muelle: 0, palanca: 0 };
    let bien = true;
    for (let i = 0; i < 600; i++) {
      const q = P.TIPOS.cerrojo.gen(["facil", "normal", "dificil"][i % 3]);
      visto.n.add(q.cerr.length); q.cerr.forEach(b => visto.dir.add(b.dir));
      if (q.orden) visto.orden++;
      if (q.cerr.some(b => b.muelle)) visto.muelle++;
      if (q.cerr.some(b => b.palanca)) visto.palanca++;
      if (q.cerr.length < 1 || q.cerr.length > 3 || (q.orden && q.cerr.length < 2) || q.cerr.some(b => b.palanca && b.muelle) || !/pt-knob/.test(q.html())) bien = false;
      if (q.orden && new Set(q.cerr.map(b => b.orden)).size !== q.cerr.length) bien = false;
    }
    ok(bien && [...visto.n].sort().join() === "1,2,3" && [...visto.dir].sort().join() === "aba,arr,der,izq" && visto.orden > 20 && visto.muelle > 20 && visto.palanca > 20, `Cerrojos: de 1 a 3, en las cuatro direcciones, con orden (${visto.orden}), muelle (${visto.muelle}) y palancas (${visto.palanca})`);
    // Una prueba concreta de cada clase
    const busca = (f, dif) => { for (let i = 0; i < 4000; i++) { const q = P.TIPOS.cerrojo.gen(dif || "normal"); if (f(q)) return q; } return null; };
    const uno = busca(q => q.cerr.length === 1 && !q.cerr[0].muelle && !q.cerr[0].palanca, "facil");
    const b = uno.cerr[0], V = { der: [1, 0], izq: [-1, 0], arr: [0, -1], aba: [0, 1] }[b.dir];
    uno.evento({ k: "dedo", f: "abajo", x: b.x0, y: b.y0 });
    uno.evento({ k: "dedo", f: "mueve", x: b.x0 + (b.x1 - b.x0) / 2, y: b.y0 + (b.y1 - b.y0) / 2 });
    uno.evento({ k: "dedo", f: "arriba" });
    ok(Math.abs(b.p - 0.5) < 0.01 && /Arrastra el cerrojo/.test(uno.enun) && /flecha|aria|pt-knob/.test(uno.html()), "Un cerrojo sin muelle se queda donde lo sueltas (no falla) y el enunciado dice hacia dónde");
    uno.evento({ k: "dedo", f: "abajo", x: b.x0 + (b.x1 - b.x0) / 2, y: b.y0 + (b.y1 - b.y0) / 2 });
    ok(uno.evento({ k: "dedo", f: "mueve", x: b.x1, y: b.y1 }) === "ok", "...y se puede seguir hasta el final");
    const contra = busca(q => q.cerr.length === 1 && !q.cerr[0].palanca, "facil");
    const c = contra.cerr[0];
    contra.evento({ k: "dedo", f: "abajo", x: c.x0, y: c.y0 });
    ok(contra.evento({ k: "dedo", f: "mueve", x: c.x0 - (c.x1 - c.x0) / 2, y: c.y0 - (c.y1 - c.y0) / 2 }) === null && c.p === 0, "Tirar hacia el lado contrario no avanza");
    const lado = { x: c.x0 + (c.y1 !== c.y0 ? 30 : 0), y: c.y0 + (c.x1 !== c.x0 ? 30 : 0) };
    ok(contra.evento(Object.assign({ k: "dedo", f: "mueve" }, lado)) === "mal", "Salirse del carril del cerrojo falla");
    const mu = busca(q => q.cerr.some(b => b.muelle) && q.cerr.length === 1);
    const cm = mu.cerr[0];
    mu.evento({ k: "dedo", f: "abajo", x: cm.x0, y: cm.y0 });
    mu.evento({ k: "dedo", f: "mueve", x: cm.x0 + (cm.x1 - cm.x0) * 0.6, y: cm.y0 + (cm.y1 - cm.y0) * 0.6 });
    const medio = cm.p;
    ok(mu.evento({ k: "dedo", f: "arriba" }) === null && medio > 0.5 && cm.p === 0 && !cm.hecho, "Con muelle: si sueltas antes del final, vuelve atrás (y no falla)");
    const pa = busca(q => q.cerr.some(b => b.palanca) && q.cerr.length === 1);
    const cp = pa.cerr[0];
    pa.evento({ k: "dedo", f: "abajo", x: cp.x0, y: cp.y0 });
    pa.evento({ k: "dedo", f: "mueve", x: cp.x1, y: cp.y1 });
    ok(!cp.hecho && cp.etapa === 1 && /palanca/i.test(pa.enun), "Palanca: al bajarla del todo aún no está");
    ok(pa.evento({ k: "dedo", f: "mueve", x: cp.x0, y: cp.y0 }) === "ok" && cp.hecho, "...hay que volver a subirla");
    const orde = busca(q => q.orden && q.cerr.length >= 2);
    const segundo = orde.cerr.find(b => b.orden === 2);
    ok(orde.evento({ k: "dedo", f: "abajo", x: segundo.x0, y: segundo.y0 }) === "mal" && /orden/.test(orde.sub), "Tocar un cerrojo antes de su turno falla («Ábrelos en el orden de los números»)");
    const orde2 = busca(q => q.orden && q.cerr.length >= 2);
    ok(orde2.buena() === "ok" && orde2.cerr.every(b => b.hecho), "En orden se pueden abrir todos");
  }
  // Pruebas nuevas: una por una
  {
    const r = cargar(4), P = r.P, C = r.C;
    const NUEVAS = ["masomenos", "alambre", "laberinto", "raton", "hilo", "figura", "caja", "pesca", "rasca", "pitidos", "hora", "menor", "espejo", "sopa", "ruleta", "colorde", "donde", "bandeja"];
    ok(NUEVAS.every(id => P.TIPOS[id]) && P.TIPOS.colores && P.TIPOS.cerrojo, "Están todas las pruebas nuevas de la ficha");
    ok(P.TIPOS.bandeja.fam === "movimiento" && P.TIPOS.bandeja.gen("normal").kind === "mov", "La bandeja cuenta como movimiento");
    ok(["alambre", "laberinto", "raton", "hilo", "figura"].every(id => P.TIPOS[id].fam === "reflejos"), "Los 5 recorridos con el dedo");
    // Cada tipo nuevo: generado, superado y fallado en las tres dificultades (200 veces cada uno)
    const malos = [];
    for (const id of NUEVAS.concat(["cerrojo", "colores"])) for (const dif of ["facil", "normal", "dificil"]) for (let k = 0; k < 60; k++) {
      try {
        const a = P.TIPOS[id].gen(dif), b = P.TIPOS[id].gen(dif);
        if (a.buena() !== "ok") malos.push(id + "/" + dif + " no se supera");
        if (b.mala() !== "mal") malos.push(id + "/" + dif + " no se falla");
      } catch (e) { malos.push(id + "/" + dif + ": " + e.message); }
    }
    ok(malos.length === 0, "Cada prueba nueva se genera, se supera y se falla en las tres dificultades" + (malos.length ? " -> " + [...new Set(malos)].slice(0, 6).join(" | ") : ""));
    // Ninguna se supera sin hacer nada, y todas fallan solas si pasa el tiempo
    const solas = [];
    for (const id of NUEVAS.concat(["cerrojo"])) {
      const q = P.TIPOS[id].gen("normal");
      let res = null;
      for (let t = 0; t < 120000 && !res; t += 100) res = q.tic(100);
      if (res !== "mal" && !["pitidos", "hora", "espejo", "colorde"].includes(id)) solas.push(id);   // estas cuatro no tienen reloj propio (como la trivia): las acaba la mecha
    }
    ok(solas.length === 0, "Si no se hace nada, las pruebas nuevas acaban en fallo por tiempo" + (solas.length ? " -> " + solas.join(",") : ""));
    // Dibujos propios: nada de imágenes ni emojis
    const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{1F000}-\u{1F2FF}]/u;
    let limpio = true;
    for (const id of NUEVAS) { const h = P.TIPOS[id].gen("normal").html(); if (emoji.test(h) || /url\(|\.png|\.jpg|\.svg|http/i.test(h) || (h.match(/[\w\/.-]+\.webp/g) || []).some(u => !/^assets\/patata\/[a-z0-9-]+\.webp$/.test(u) || !fs.existsSync(raiz + "/" + u))) limpio = false; }
    ok(limpio, "Los dibujos son propios (SVG o imágenes de assets/patata que existen): sin emojis ni imágenes externas");
    // ¿De qué color es…?
    let color = true;
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.colorde.gen(["facil", "normal", "dificil"][k % 3]), o = q.objetivo;
      const n = (q.previo.match(/pt-dib/g) || []).length;
      if (n !== [3, 4, 5][k % 3] || q.ops.filter(x => x.ok).length !== 1 || q.ops[q.c].t !== o.color.toUpperCase() || !new RegExp(`¿De qué color es (el|la) ${r.P.ICONOS ? "[a-zé]+" : ""}\\?`).test(q.enun) || !q.ops.every(x => /background:#/.test(x.css))) color = false;
      if (!q.previo.includes(`${o.tipo}-${o.color}.webp`)) color = false;
    }
    ok(color, "¿De qué color es…?: un dibujo con 3 a 5 objetos, una sola respuesta correcta y botones de colores");
    // ¿Dónde está…?
    let donde = true, mas = { facil: 0, normal: 0, dificil: 0 };
    for (let k = 0; k < 300; k++) {
      const dif = ["facil", "normal", "dificil"][k % 3], q = P.TIPOS.donde.gen(dif);
      const iguales = q.items.filter(x => x.tipo === q.tipoObj && (!q.colObj || x.color === q.colObj));
      const repes = new Set(q.items.filter(x => x.tipo !== "persona").map(x => x.tipo + "|" + x.color)).size === q.items.filter(x => x.tipo !== "persona").length;
      mas[dif] = q.items.length;
      if (iguales.length !== 1 || !iguales[0].obj || !repes || q.items.some(x => x.x < 0 || x.x > 100 || x.y < 0 || x.y > 100) || !/^¿Dónde está (el|la) /.test(q.enun)) donde = false;
      if (q.items.filter(x => x.tipo === "persona").length !== [3, 6, 9][k % 3]) donde = false;
      if (new Set(q.items.map(x => x.id)).size !== q.items.length) donde = false;
    }
    ok(donde && mas.facil < mas.normal && mas.normal < mas.dificil && P.TIPOS.donde.gen("dificil").tam < P.TIPOS.donde.gen("facil").tam, `¿Dónde está…?: exactamente un objeto es el pedido; en difícil más gente y objetos más pequeños (${mas.facil}, ${mas.normal} y ${mas.dificil} objetos)`);
    const dd = P.TIPOS.donde.gen("normal");
    ok(/data-k="toca"/.test(dd.html()) && !/Harry|Wally|Waldo|Mortadelo|Pokémon|Mario/i.test(dd.html()) && dd.evento({ k: "toca", v: dd.items.find(x => !x.obj).id }) === "mal", "¿Dónde está…?: tocar otra cosa falla y la escena no cita nada conocido");
    // Espejo: una sola opción es el reflejo; las demás son giros (nunca un reflejo)
    let esp = true;
    const E = P.espejos;
    for (const id of Object.keys(E.FORMAS)) {
      const giros = []; let g = E.FORMAS[id];
      for (let i = 0; i < 4; i++) { giros.push(E.clave(g)); g = E.rot(g); }
      if (new Set(giros).size !== 4 || giros.includes(E.clave(E.espejoH(E.FORMAS[id])))) esp = false;   // sin simetría: el reflejo nunca es un giro
    }
    ok(esp, "Espejo: las 5 siluetas no tienen simetría, así que su reflejo nunca coincide con un giro");
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.espejo.gen(["facil", "normal", "dificil"][k % 3]);
      const refl = E.clave(E.espejoH(q.base)), giros = [0, 1, 2, 3].map(i => { let g = q.base; for (let j = 0; j < i; j++) g = E.rot(g); return E.clave(g); });
      const claves = q.ops.map(o => E.clave(o.cs));
      if (new Set(claves).size !== claves.length || claves.filter(c => c === refl).length !== 1 || claves.filter(c => c !== refl).some(c => !giros.includes(c)) || q.ops.length !== (k % 3 === 0 ? 3 : 4) || q.ops[q.c].ok !== true || E.clave(q.ops[q.c].cs) !== refl) esp = false;
    }
    ok(esp, "Espejo: una sola figura es el reflejo exacto y las otras son la misma figura girada");
    // Sopa de letras
    let sopa = true;
    const dic = new Set(C.SOPA.map(x => x[0]));
    const veces = { rev: 0, diag: 0 }, DIF = ["facil", "normal", "dificil"];
    for (let k = 0; k < 600; k++) {
      const dif = DIF[k % 3], q = P.TIPOS.sopa.gen(dif);
      let hay = 0;
      P.LINEAS_SOPA.forEach(L => { const t = L.map(([c, f]) => q.grid[f][c]).join(""); if (dic.has(t)) hay++; if (dic.has(t.split("").reverse().join(""))) hay++; });
      const texto = q.linea.map(([c, f]) => q.grid[f][c]).join("");
      const dentro = q.grid.length === 4 && q.grid.every(f => f.length === 4 && f.every(l => /^[A-Z]$/.test(l)));
      if (hay !== 1 || !dentro || (texto !== q.palabra && texto.split("").reverse().join("") !== q.palabra) || q.palabra.length !== 4) sopa = false;
      if (texto !== q.palabra) { veces.rev++; if (dif === "facil") sopa = false; }
      const diag = q.linea[0][0] !== q.linea[3][0] && q.linea[0][1] !== q.linea[3][1];
      if (diag) { veces.diag++; if (dif !== "dificil") sopa = false; }
      if (dif === "dificil" && /Busca la palabra [A-Z]{4}$/.test(q.enun)) sopa = false;
    }
    ok(sopa && veces.rev > 50 && veces.diag > 20 && C.SOPA.length >= 40 && C.SOPA.every(x => /^[A-Z]{4}$/.test(x[0]) && x[1]), `Sopa de letras: 4×4, la palabra sale una sola vez (ni otra del banco, ni al revés), al revés desde normal y en diagonal solo en difícil (${C.SOPA.length} palabras)`);
    const sq = P.TIPOS.sopa.gen("normal");
    const a = sq.linea[0], b = sq.linea[3];
    ok(sq.arrastra(a, a) === null && sq.arrastra([0, 0], [1, 0]) === null && sq.arrastra([0, 0], [3, 1]) === null, "Un toque suelto o una línea que no es de 4 letras en la sopa de letras no es un fallo");
    // Laberinto
    let lab = true;
    for (let k = 0; k < 150; k++) {
      const q = P.TIPOS.laberinto.gen(DIF[k % 3]), N = q.N;
      const a0 = q.camino[0], z = q.camino[q.camino.length - 1];
      if (N !== [5, 6, 7][k % 3] || a0.c !== 0 || a0.r !== 0 || z.c !== N - 1 || z.r !== N - 1) lab = false;
      for (let i = 1; i < q.camino.length; i++) {
        const p = q.camino[i - 1], c = q.camino[i], me = q.cel[p.r * N + p.c];
        const w = c.c > p.c ? "e" : c.c < p.c ? "o" : c.r > p.r ? "s" : "n";
        if (Math.abs(c.c - p.c) + Math.abs(c.r - p.r) !== 1 || me[w]) lab = false;
      }
      // Es un laberinto perfecto: tantas puertas como celdas menos una
      let puertas = 0;
      q.cel.forEach((c, i) => { if (!c.e && i % N < N - 1) puertas++; if (!c.s && Math.floor(i / N) < N - 1) puertas++; });
      if (puertas !== N * N - 1) lab = false;
    }
    ok(lab, "Laberinto: siempre tiene salida (camino libre de paredes de la entrada a la salida), 5×5, 6×6 o 7×7");
    const lb = P.TIPOS.laberinto.gen("normal");
    lb.evento({ k: "dedo", f: "abajo", x: lb.W / 2, y: lb.W / 2 });
    ok(lb.evento({ k: "dedo", f: "mueve", x: lb.W * 2.5, y: lb.W * 2.5 }) === "mal", "Laberinto: saltarse celdas o atravesar paredes falla");
    const lb2 = P.TIPOS.laberinto.gen("normal");
    lb2.evento({ k: "dedo", f: "abajo", x: lb2.W / 2, y: lb2.W / 2 });
    lb2.evento({ k: "dedo", f: "arriba" });
    ok(lb2.activo === false && lb2.cur === null, "Laberinto: soltar el dedo devuelve la chispa a la salida sin fallar");
    // Alambre y figuras
    const al = P.TIPOS.alambre.gen("normal");
    al.evento({ k: "dedo", f: "abajo", x: al.pts[0].x, y: al.pts[0].y });
    ok(al.evento({ k: "dedo", f: "mueve", x: 50, y: 99 }) === "mal", "Alambre: separarse del alambre falla");
    const al2 = P.TIPOS.alambre.gen("facil");
    al2.evento({ k: "dedo", f: "abajo", x: al2.pts[0].x, y: al2.pts[0].y });
    ok(al2.evento({ k: "dedo", f: "arriba" }) === "mal", "Alambre: soltar a medias falla");
    const quienes = { facil: new Set(), normal: new Set(), dificil: new Set() };
    for (let k = 0; k < 200; k++) quienes[DIF[k % 3]].add(P.TIPOS.figura.gen(DIF[k % 3]).figura);
    ok([...quienes.facil].join() === "circulo" && [...quienes.normal].every(x => ["circulo", "estrella"].includes(x)) && quienes.dificil.has("espiral") && quienes.dificil.has("estrella") && quienes.normal.size === 2, "Dibuja la figura: círculo, estrella y espiral según la dificultad");
    const catalogo = new Set();
    for (let k = 0; k < 100; k++) catalogo.add(P.TIPOS.figura.gen("dificil").pts.length);
    ok(catalogo.size >= 2, "Las figuras son de verdad distintas");
    // Ratón y queso
    const rt = P.TIPOS.raton.gen("normal");
    rt.evento({ k: "dedo", f: "abajo", x: 8, y: 92 });
    ok(rt.activo && rt.gatos.length === 3 && P.TIPOS.raton.gen("facil").gatos.length === 2, "Ratón y queso: 2 gatos en fácil y 3 después");
    const g0 = rt.gatos[0];
    rt.fx = rt.gx(g0); rt.fy = g0.y;
    ok(rt.tic(10) === "mal", "Si un gato se mueve y pilla al ratón, falla");
    const rt2 = P.TIPOS.raton.gen("normal");
    rt2.evento({ k: "dedo", f: "abajo", x: 8, y: 92 }); rt2.evento({ k: "dedo", f: "arriba" });
    ok(rt2.activo === false, "Soltar el dedo devuelve al ratón a su sitio, sin fallo");
    // Hilo y aguja
    const hl = P.TIPOS.hilo.gen("normal");
    hl.t = 0; hl.ph = 0;
    hl.evento({ k: "dedo", f: "abajo", x: 50, y: 90 });
    hl.evento({ k: "dedo", f: "mueve", x: 50, y: 40 });
    ok(hl.evento({ k: "dedo", f: "mueve", x: 50, y: 20 }) === "ok", "Hilo y aguja: por el hueco se pasa");
    const hl2 = P.TIPOS.hilo.gen("normal");
    hl2.t = 0; hl2.ph = 0;
    hl2.evento({ k: "dedo", f: "abajo", x: 30, y: 90 });
    hl2.evento({ k: "dedo", f: "mueve", x: 30, y: 40 });
    ok(hl2.evento({ k: "dedo", f: "mueve", x: 30, y: 20 }) === "mal", "Hilo y aguja: por la aguja no se pasa");
    const x1 = P.TIPOS.hilo.gen("normal"), nxs = []; for (let t = 0; t < 8000; t += 200) { x1.t = t; nxs.push(x1.nx()); }
    ok(Math.max(...nxs) - Math.min(...nxs) > 25, "La aguja se balancea");
    // Caja fuerte
    const cj = P.TIPOS.caja.gen("normal");
    ok(cj.comb.length === 3 && P.TIPOS.caja.gen("facil").comb.length === 2 && P.TIPOS.caja.gen("dificil").comb.length === 4 && cj.comb.every((n, i) => n >= 0 && n <= 9 && (!i || n !== cj.comb[i - 1])), "Caja fuerte: combinación de 2, 3 o 4 números");
    r.L.sonidos.length = 0;
    cj.llevarA(cj.comb[0]);
    ok(cj.paso === 1 && r.L.sonidos.filter(x => x === "playTick").length >= Math.min(3, cj.comb[0], 10 - cj.comb[0]), "Caja fuerte: suena un clic al pasar por cada número");
    ok(cj.llevarA((cj.comb[1] + 1) % 10) === "mal", "Caja fuerte: soltar en un número que no es falla");
    // Pesca
    const pe = P.TIPOS.pesca.gen("normal");
    r.L.sonidos.length = 0; r.L.vibra.length = 0;
    let t = 0;
    while (t < pe.hundir - 50) { pe.tic(50); t += 50; }
    ok(pe.evento({ k: "toca" }) === "mal", "Pesca: tocar antes de que se hunda el corcho es fallo");
    const pe2 = P.TIPOS.pesca.gen("normal");
    for (let tt = 0; tt < pe2.hundir + 20; tt += 20) pe2.tic(20);
    ok(pe2.hundido && r.L.sonidos.includes("playPlop") && r.L.vibra.some(v => Array.isArray(v)), "Pesca: al hundirse el corcho suena un plop y vibra");
    ok(pe2.evento({ k: "toca" }) === "ok", "...y tocar a tiempo supera la prueba");
    const pe3 = P.TIPOS.pesca.gen("dificil");
    let tarde = null;
    for (let tt = 0; tt < 9000 && !tarde; tt += 50) tarde = pe3.tic(50);
    ok(tarde === "mal", "Pesca: si dejas pasar el momento, se escapa");
    ok(P.TIPOS.pesca.gen("dificil").ventana < P.TIPOS.pesca.gen("facil").ventana, "Pesca: en difícil hay menos margen");
    // Rasca
    const ra = P.TIPOS.rasca.gen("normal");
    ok(ra.evento({ k: "opc", v: ra.c }) === null && ra.visto() === 0, "Rasca: sin rascar no se puede contestar");
    for (let x = 5; x < 100; x += 10) ra.evento({ k: "dedo", f: "mueve", x, y: 50 });
    ok(ra.visto() > 0.2 && ra.visto() < 1, "Rasca: al pasar el dedo se va descubriendo lo de debajo");
    ra.todo();
    ok(ra.evento({ k: "opc", v: (ra.c + 1) % 3 }) === "mal" && P.TIPOS.rasca.gen("dificil").texto.length === 4 && /^\d\d$/.test(P.TIPOS.rasca.gen("facil").texto), "Rasca: una vez descubierto, acertar o fallar (números en fácil y normal, palabras en difícil)");
    // Cuenta los pitidos
    const pi = P.TIPOS.pitidos.gen("normal");
    r.L.sonidos.length = 0;
    ok(pi.evento({ k: "tec", v: pi.sol }) === null && pi.buf === "", "Pitidos: mientras suenan no se puede teclear");
    for (let tt = 0; tt < pi.ver + 100; tt += 50) pi.tic(50);
    ok(r.L.sonidos.filter(x => x === "playPitido").length === Number(pi.sol) && !pi.viendo(), "Pitidos: suenan tantos como la respuesta (con WebAudio) y luego se puede contestar");
    ok(P.TIPOS.pitidos.sonido === true && (() => { r.ctx.window.sound = { enabled: false }; const sin = !P.tiposDisponibles({ numeros: true, trivia: false, letras: false, reflejos: false, movimiento: false, voz: false, alta: false }).includes("pitidos"); r.ctx.window.sound = { enabled: true }; const con = P.tiposDisponibles({ numeros: true, trivia: false, letras: false, reflejos: false, movimiento: false, voz: false, alta: false }).includes("pitidos"); return sin && con; })(), "Pitidos: no sale si el sonido está apagado");
    const rangos = [P.TIPOS.pitidos.gen("facil").sol, P.TIPOS.pitidos.gen("dificil").sol];
    ok(Number(rangos[0]) <= 4 && Number(rangos[1]) >= 5, "Pitidos: pocos en fácil y más en difícil");
    // ¿Qué hora es?
    let hora = true;
    for (let k = 0; k < 400; k++) {
      const dif = DIF[k % 3], q = P.TIPOS.hora.gen(dif);
      if (q.sol !== String(q.h) + String(q.m).padStart(2, "0") || q.h < 1 || q.h > 12 || q.m < 0 || q.m > 59 || (dif === "facil" && q.m % 15) || (dif === "normal" && q.m % 5) || !/pt-reloj/.test(q.html()) || !/315/.test(q.html())) hora = false;
      const hh = q.html().match(/<line x1="50" y1="50" x2="([\d.]+)" y2="([\d.]+)" stroke="#1c1917" stroke-width="5"/);
      if (!hh) hora = false;
      else { const ang = ((Math.atan2(Number(hh[1]) - 50, 50 - Number(hh[2])) * 180) / Math.PI + 360) % 360; if (Math.abs(ang - ((q.h % 12) + q.m / 60) * 30) > 0.8) hora = false; }
    }
    ok(hora, "¿Qué hora es?: la hora escrita (sin dos puntos) coincide con la aguja de las horas; en fácil solo cuartos y en normal de cinco en cinco");
    const hq = P.TIPOS.hora.gen("normal"); hq.sol = "315";
    hq.evento({ k: "tec", v: 3 }); hq.evento({ k: "tec", v: 1 });
    ok(hq.mostrado() === "31" && hq.evento({ k: "tec", v: 5 }) === "ok", "¿Qué hora es?: el teclado acepta solo al escribir 315");
    hq.buf = "315"; ok(hq.mostrado() === "3:15", "...y se ve como 3:15");
    const h4 = P.TIPOS.hora.gen("dificil"); h4.sol = "1240"; h4.buf = "124";
    ok(h4.mostrado() === "1:24" && h4.evento({ k: "tec", v: 1 }) === "mal", "Con 4 cifras, completar sin acertar falla");
    // Ordena
    let ord = true;
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.menor.gen(DIF[k % 3]);
      const vs = q.items.map(x => x.v);
      if (q.ordenado() || q.items.length < 3 || q.items.length > 5 || new Set(vs).size !== vs.length || new Set(q.items.map(x => x.t)).size !== vs.length) ord = false;
      if (q.evento({ k: "listo" }) !== "mal") ord = false;
    }
    ok(ord, "Ordena: siempre empieza desordenado, sin valores repetidos, y «Listo» desordenado falla");
    const oq = P.TIPOS.menor.gen("normal");
    oq.evento({ k: "dedo", f: "abajo", x: 50, y: 10 });
    const primero = oq.items[0];
    oq.evento({ k: "dedo", f: "mueve", x: 50, y: 90 });
    ok(oq.items[oq.items.length - 1] === primero && oq.sel === oq.items.length - 1, "Ordena: al arrastrar una cosa hasta otro sitio se cambia de lugar");
    oq.evento({ k: "dedo", f: "arriba" });
    ok(oq.sel === -1 && oq.buena() === "ok", "...y ordenada de menor a mayor, «Listo» la da por buena");
    const tipos = new Set();
    for (let k = 0; k < 300; k++) tipos.add(/más pequeño|pequeño al más grande|de menor a mayor|más antiguo|más corta|planeta/.test(P.TIPOS.menor.gen("normal").enun) ? P.TIPOS.menor.gen("normal").enun : "x");
    ok(tipos.size >= 3, "Ordena: animales por tamaño, números y fechas (y otras cosas)");
    ok(C.ORDENAR.every(l => l[1].every((x, i, a) => !i || a[i - 1][1] !== x[1]) && l[1].length >= 5), "Ordena: los valores de cada lista de cosas son todos distintos");
    // Ruleta
    let ru = true;
    for (let k = 0; k < 300; k++) {
      const q = P.TIPOS.ruleta.gen(DIF[k % 3]);
      if (q.cols.length !== [4, 5, 6][k % 3] || new Set(q.cols).size !== q.cols.length || !new RegExp("el " + q.cols[q.obj].toUpperCase()).test(q.enun)) ru = false;
      q.centrar(q.obj);
      if (q.sector() !== q.obj || q.evento({ k: "toca" }) !== "ok") ru = false;
      q.centrar((q.obj + 1) % q.cols.length);
      if (q.evento({ k: "toca" }) !== "mal") ru = false;
    }
    ok(ru && P.TIPOS.ruleta.gen("dificil").w > P.TIPOS.ruleta.gen("facil").w, "Ruleta: 4 a 6 colores distintos, acierta si la flecha está en el color pedido y gira más rápido en difícil");
    // Bandeja
    const bj = P.TIPOS.bandeja.gen("normal");
    ok(bj.mala() === "mal" && P.TIPOS.bandeja.gen("dificil").R < P.TIPOS.bandeja.gen("facil").R, "Bandeja: el vaso se cae si te pasas y la bandeja es más pequeña en difícil");
    const sinSensor = cargar(4, { mov: "ausente" });
    await encender(sinSensor, {});
    ok(!sinSensor.P.tiposDisponibles().includes("bandeja"), "Bandeja: sin sensor de movimiento no sale (mismas guardas que el resto del movimiento)");
  }
  {
    // Las nuevas se mezclan bien con las demás en una partida seguida
    const r = cargar(5), P = r.P;
    await encender(r, { fams: { voz: false } });
    P.mecha.fin = 1e15;
    const vistos = new Set();
    for (let i = 0; i < 700; i++) { vistos.add(P.tipoActual); P.resolver(P.reto.buena()); r.reloj.t = P.pasalaHasta + 1; P.tic(); }
    const nuevas = ["masomenos", "alambre", "laberinto", "raton", "hilo", "figura", "caja", "pesca", "rasca", "pitidos", "hora", "menor", "espejo", "sopa", "ruleta", "colorde", "donde", "bandeja"];
    ok(nuevas.every(id => vistos.has(id)), "En una partida larga salen todas las pruebas nuevas");
  }

  console.log(fallos ? `\n${fallos} fallo(s)` : "\nTodo bien");
  process.exitCode = fallos ? 1 : 0;
})();

// Duración de una prenda por su índice (ayuda para la prueba)
function PatataContenido_dura(r, i) { return r.C.PRENDAS[i].dura; }
