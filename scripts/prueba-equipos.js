// Prueba sin navegador de «Equipos y quién empieza»: el barajado es una permutación, el reparto cubre a todos
// una sola vez con equipos parejos, mover a alguien funciona, quién empieza sale de los jugadores,
// los dados dan 1-6 y el último reparto se puede leer con Equipos.ultimos().
// Uso: node scripts/prueba-equipos.js
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../equipos.js", "utf8");

let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };

// DOM mínimo
const nuevoDom = () => {
  const els = {};
  const el = id => els[id] || (els[id] = { id, innerHTML: "", textContent: "", style: {}, classList: { add() {}, remove() {} }, offsetWidth: 0 });
  return { els, el };
};
const store = {};
const cargar = (friends) => {
  const dom = nuevoDom();
  const ctx = {
    document: { getElementById: dom.el },
    window: { sound: new Proxy({}, { get: () => () => {} }) },
    App: { friends },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}
  };
  const E = new Function(...Object.keys(ctx), src + "\nreturn Equipos;")(...Object.values(ctx));
  return { E, dom, ctx };
};

const nombres = n => Array.from({ length: n }, (_, i) => "J" + (i + 1));
const aplana = eq => [].concat(...eq);
const mismos = (a, b) => a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|");
const unica = a => new Set(a).size === a.length;

{
  const { E } = cargar(nombres(6));

  // ---- Barajado ----
  let perm = true, cambia = false;
  for (let t = 0; t < 300; t++) {
    const n = 1 + (t % 12), base = nombres(n), m = E.mezclar(base);
    if (!mismos(m, base) || !unica(m)) perm = false;
    if (n > 3 && m.join() !== base.join()) cambia = true;
    if (base.join() !== nombres(n).join()) perm = false; // no toca la lista original
  }
  ok(perm, "El barajado es una permutación (mismos elementos, sin repetir) y no toca la lista original");
  ok(cambia, "El barajado cambia el orden");

  // Sin sesgo: con 3 elementos cada una de las 6 ordenaciones sale unas 1/6 de las veces
  const cuenta = {};
  const N = 30000;
  for (let i = 0; i < N; i++) { const k = E.mezclar(["a", "b", "c"]).join(""); cuenta[k] = (cuenta[k] || 0) + 1; }
  const ks = Object.keys(cuenta);
  ok(ks.length === 6 && ks.every(k => Math.abs(cuenta[k] / N - 1 / 6) < 0.02), "El barajado es imparcial (6 ordenaciones de 3 casi igual de frecuentes)");
  let enRango = true;
  for (let i = 0; i < 2000; i++) { const r = E.rand(7); if (!Number.isInteger(r) || r < 0 || r > 6) enRango = false; }
  ok(enRango, "rand(7) siempre da un entero de 0 a 6");

  // ---- Equipos ----
  for (const k of [2, 3, 4]) {
    let bien = true;
    for (let n = k; n <= 12; n++) {
      for (let rep = 0; rep < 30; rep++) {
        const base = nombres(n), eq = E.repartir(base, k);
        const tam = eq.map(e => e.length);
        if (eq.length !== k || !mismos(aplana(eq), base) || !unica(aplana(eq)) || Math.max(...tam) - Math.min(...tam) > 1 || Math.min(...tam) < 1) bien = false;
      }
    }
    ok(bien, `${k} equipos: todos exactamente una vez, tamaños con diferencia de 1 como mucho (2 a 12 jugadores)`);
  }
  {
    let bien = true;
    for (let n = 2; n <= 12; n++) {
      for (let rep = 0; rep < 30; rep++) {
        const base = nombres(n), g = E.parejas(base);
        const tam = g.map(e => e.length);
        const treses = tam.filter(x => x === 3).length;
        const okTam = tam.every(x => x === 2 || x === 3) && treses === n % 2 && g.length === Math.floor(n / 2);
        if (!mismos(aplana(g), base) || !unica(aplana(g)) || !okTam) bien = false;
      }
    }
    ok(bien, "Por parejas: grupos de 2, y un solo grupo de 3 si sois impares; todos una vez");
  }
  ok(E.repartir(nombres(2), 4).length === 2, "Con 2 jugadores no salen más equipos que personas");

  // ---- Mover a mano ----
  {
    const eq = [["A", "B"], ["C", "D"], ["E"]];
    const m = E.mover(eq, "B", 2);
    ok(JSON.stringify(m) === JSON.stringify([["A"], ["C", "D"], ["E", "B"]]), "Mover a B al equipo 3 lo saca del 1 y lo mete en el 3");
    ok(JSON.stringify(eq) === JSON.stringify([["A", "B"], ["C", "D"], ["E"]]), "Mover no cambia el reparto original");
    ok(mismos(aplana(m), aplana(eq)) && unica(aplana(m)), "Tras mover siguen estando todos una sola vez");
    ok(JSON.stringify(E.mover(eq, "Z", 1)) === JSON.stringify(eq), "Mover a alguien que no está no cambia nada");
    ok(JSON.stringify(E.mover(eq, "A", 9)) === JSON.stringify(eq), "Mover a un equipo que no existe no cambia nada");
  }

  // ---- Quién empieza / orden ----
  {
    const base = nombres(5), vistos = new Set();
    let dentro = true;
    for (let i = 0; i < 400; i++) { const x = E.elegirEmpieza(base); if (!base.includes(x)) dentro = false; vistos.add(x); }
    ok(dentro, "Quién empieza siempre es uno de los jugadores");
    ok(vistos.size === 5, "Con muchas tiradas sale cada jugador alguna vez");
    ok(mismos(E.ordenTurno(base), base), "Orden de turno: todos una vez");
  }

  // ---- Ruleta: el ángulo final deja al elegido bajo el puntero ----
  {
    let bien = true;
    for (let n = 2; n <= 12; n++) {
      for (let i = 0; i < n; i++) {
        const base = E.rand(2000) / 3;
        const seg = 360 / n, desvio = (E.rand(1000) / 1000 - 0.5) * seg * 0.7;
        const f = E.anguloFinal(base, i, n, desvio, 6);
        if (E.casillaEn(f, n) !== i || f < base + 6 * 360 - 1e-6) bien = false;
      }
    }
    ok(bien, "El ángulo final de la ruleta cae siempre en la casilla del elegido y da al menos 6 vueltas");
  }

  // ---- Dados y moneda ----
  {
    let bien = true; const caras = new Set();
    for (let i = 0; i < 1000; i++) {
      for (const c of [1, 2]) {
        const d = E.tirarDados(c);
        if (d.length !== c || d.some(v => !Number.isInteger(v) || v < 1 || v > 6)) bien = false;
        d.forEach(v => caras.add(v));
      }
    }
    ok(bien, "Los dados (1 o 2) dan siempre enteros de 1 a 6");
    ok(caras.size === 6, "Salen las seis caras");
    const ms = new Set(Array.from({ length: 200 }, () => E.tirarMoneda()));
    ok(ms.size === 2 && ms.has("cara") && ms.has("cruz"), "La moneda da cara o cruz");
  }
}

// ---- Guardado del último reparto ----
{
  const jug = ["Ana", "Luis", "Marta", "Pedro", "Eva"];
  const { E, dom } = cargar(jug);
  ok(E.ultimos() === null, "Sin reparto guardado, ultimos() es null");
  E.tab = "equipos"; E.k = 2;
  E.sortear(); // sin matchMedia no hay animación: se reparte al momento
  const u = E.ultimos();
  ok(u && Array.isArray(u.equipos) && u.equipos.length === 2 && typeof u.fecha === "number" && u.fecha > 0, "Tras sortear, ultimos() devuelve {equipos, fecha}");
  ok(u && mismos(aplana(u.equipos), jug), "El reparto guardado incluye a los cinco jugadores una vez");
  ok(JSON.stringify(E.equipos) === JSON.stringify(u.equipos), "Lo que se ve coincide con lo guardado");
  const html = dom.el("equipos-root").innerHTML;
  ok(jug.every(n => html.includes(n)) && html.includes("Equipo 1") && html.includes("Equipo 2"), "La pantalla enseña los dos equipos con todos los nombres");
  ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html.replace(/[✓✕]/g, "")), "La pantalla no lleva emojis");
  E.tocar(0, 0);
  const u2 = E.ultimos();
  ok(u2 && mismos(aplana(u2.equipos), jug) && JSON.stringify(u2.equipos) === JSON.stringify(E.equipos), "Mover a mano también se guarda");
  ok(E.ultimosPara(jug) && !E.ultimosPara(["Ana", "Luis"]) && !E.ultimosPara(["Ana", "Luis", "Marta", "Pedro", "Otro"]), "ultimosPara solo devuelve el reparto si los jugadores son los mismos");

  // Otra instancia (otra herramienta) lee lo mismo
  const otra = cargar(jug).E;
  ok(otra.ultimos() && mismos(aplana(otra.ultimos().equipos), jug), "Otra herramienta puede leer el último reparto");
  otra.init();
  ok(JSON.stringify(otra.equipos) === JSON.stringify(E.equipos), "Al volver a abrir se recupera el reparto de los mismos jugadores");

  // Por parejas con 5: un grupo de 3
  E.setK(0); E.sortear();
  ok(E.ultimos().equipos.map(e => e.length).sort().join() === "2,3", "Por parejas con 5 jugadores: un grupo de 2 y uno de 3");

  // Pantallas sin romper
  for (const tab of ["equipos", "empieza", "orden", "dado", "moneda"]) { E.tab = tab; E.pintar(); }
  E.tab = "empieza"; E.girar();
  ok(E.ganador && jug.includes(E.ganador) && /Empieza/.test(dom.el("equipos-root").innerHTML) && dom.el("equipos-root").innerHTML.includes(E.ganador), "Girar la ruleta enseña «Empieza» y el nombre elegido");
  E.tab = "orden"; E.barajar();
  ok(mismos(E.orden, jug) && />1</.test(dom.el("equipos-root").innerHTML) && />5</.test(dom.el("equipos-root").innerHTML), "Orden de turno: lista numerada de 1 a 5");
  E.tab = "dado"; E.setDados(2); E.tirar();
  ok(E.dados && E.dados.length === 2 && E.dados.every(v => v >= 1 && v <= 6), "Dos dados tirados desde la pantalla");
  E.tab = "moneda"; E.lanzar();
  ok(E.moneda === "cara" || E.moneda === "cruz", "Moneda lanzada desde la pantalla");
}

// ---- Con menos de 2 jugadores: aviso, pero dado y moneda funcionan ----
{
  delete store.mesa_equipos;
  const { E, dom } = cargar(["Solo"]);
  for (const tab of ["equipos", "empieza", "orden"]) {
    E.tab = tab; E.pintar();
    const h = dom.el("equipos-root").innerHTML;
    ok(/al menos 2 jugadores/.test(h) && !/onclick="Equipos\.(sortear|girar|barajar)/.test(h), `Con 1 jugador, «${tab}» avisa en lugar de ofrecer la herramienta`);
  }
  E.tab = "dado"; E.pintar();
  ok(/Equipos\.tirar\(\)/.test(dom.el("equipos-root").innerHTML), "Con 1 jugador el dado sigue disponible");
  E.tab = "moneda"; E.pintar();
  ok(/Equipos\.lanzar\(\)/.test(dom.el("equipos-root").innerHTML), "Con 1 jugador la moneda sigue disponible");
  E.sortear();
  ok(E.ultimos() === null, "Sortear con 1 jugador no hace nada");
}

// ---- Nombres con símbolos no rompen el HTML ----
{
  const { E, dom } = cargar(["<b>x</b>", "Ana"]);
  E.tab = "equipos"; E.k = 2; E.sortear();
  ok(!dom.el("equipos-root").innerHTML.includes("<b>x</b>"), "Los nombres se escapan en el HTML");
}

console.log(fallos ? `\n${fallos} fallo(s)` : "\nTodo bien");
process.exit(fallos ? 1 : 0);
