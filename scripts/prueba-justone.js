// Prueba sin navegador del flujo de Just One: ningún secreto aparece antes de su puerta.
// Uso: node scripts/prueba-justone.js
const fs = require("fs");
const src = fs.readFileSync(__dirname + "/../app.js", "utf8");
const code = src.slice(src.indexOf("const JustOne = {"), src.indexOf("const MostLikely = {"));
const els = {};
const el = id => els[id] || (els[id] = { id, innerHTML: "", textContent: "", style: {}, dataset: {}, value: "", hidden: false,
  classList: { add() {}, remove() {} }, querySelector: () => null, offsetWidth: 0 });
const ctx = {
  document: { getElementById: el },
  window: { sound: new Proxy({}, { get: () => () => {} }), matchMedia: () => ({ matches: false }) },
  navigator: {}, App: { friends: ["Igor", "Ana", "Luis", "Marta"], persist() {}, ficha: (n, o) => `<span class="ficha ficha-${o.tam}">F:${n}</span>` },
  Memo: { pick: () => "ORQUÍDEA" }, GAMES_DATA: { justone: { words: [] } },
  Ajustes: { get: (g, k) => (k === "rondas" ? 13 : 0) }, Saved: { clear() {} },
  Reloj: { opcional() {} }, Dialogo: { aviso: o => { avisos.push(o.titulo); return Promise.resolve(); }, nota() {} }
};
const avisos = [];
const JustOne = new Function(...Object.keys(ctx), code + "\nreturn JustOne;")(...Object.values(ctx));
let fallos = 0;
const main = () => els["jo-main"].innerHTML;
const ok = (c, m) => { if (!c) { fallos++; console.log("FALLO:", m); } else console.log("ok  ", m); };
const sinPalabra = m => ok(!/ORQU/i.test(main()), m);

JustOne.init(); sinPalabra("inicio sin palabra");
JustOne.newRound(); ok(JustOne.fase === "puerta", "puerta del que adivina"); sinPalabra("la puerta no enseña la palabra");
ok(JustOne.ronda.adivina === "Igor" && JustOne.ronda.dan.join() === "Ana,Luis,Marta", "adivina Igor y dan pistas en orden de mesa");
ok(/F:Igor/.test(main()), "la puerta enseña la ficha de quien adivina");
JustOne.empezarPistas(); sinPalabra("puerta de Ana sin palabra");
ok(/F:Ana/.test(main()), "la puerta «Móvil para Ana» enseña su ficha");
const pistas = ["flor", "Flores", "jardín"];
pistas.forEach((p, i) => {
  ok(JustOne.fase === "pasar", `puerta antes de la pista ${i + 1}`);
  sinPalabra(`puerta ${i + 1} sin palabra`);
  pistas.slice(0, i).forEach(q => ok(!main().toUpperCase().includes(q.toUpperCase()), `puerta ${i + 1} no enseña «${q}»`));
  JustOne.verPalabra(); ok(/ORQU/.test(main()), `${JustOne.ronda.dan[i]} ve la palabra`);
  pistas.slice(0, i).forEach(q => ok(!main().toUpperCase().includes(q.toUpperCase()), `al escribir no se ve «${q}»`));
  el("jo-pista").value = p; JustOne.guardarPista();
});
ok(JustOne.fase === "revisar", "revisión al acabar las pistas");
ok(JustOne.ronda.anuladas.Ana && JustOne.ronda.anuladas.Luis && !JustOne.ronda.anuladas.Marta, "flor y Flores se anulan (plural)");
JustOne.ir("dar"); sinPalabra("puerta del que adivina sin palabra");
ok(!/FLOR/i.test(main()), "la puerta no enseña pistas");
JustOne.verPistas();
ok(/JARD/i.test(main()) && !/FLOR/i.test(main()) && !/ORQU/i.test(main()), "el que adivina ve solo la válida, ni anuladas ni palabra");
JustOne.resolver("fallo"); ok(JustOne.played === 2 && JustOne.score === 0, "fallar gasta esta carta y la siguiente");
ok(/ORQU/.test(main()) && /FLOR/i.test(main()), "solución: palabra y anuladas para todos");

// Una pista igual a la palabra no se acepta
JustOne.init(); JustOne.newRound(); JustOne.empezarPistas(); JustOne.verPalabra();
el("jo-pista").value = "orquidea"; JustOne.guardarPista();
ok(JustOne.fase === "escribir" && avisos.includes("Esa es la palabra"), "no deja poner la palabra secreta");
el("jo-pista").value = "dos palabras"; JustOne.guardarPista();
ok(JustOne.fase === "escribir" && avisos.includes("Solo una palabra"), "no deja poner dos palabras");

// Retomar nunca cae en un secreto
for (const f of ["escribir", "revisar", "adivinar"]) {
  const s = JustOne.snapshot(); s.fase = f; JustOne.restore(s);
  ok(!/ORQU/i.test(main()) && !/JARD|FLOR/i.test(main()), `retomar en «${f}» cae en una puerta (${JustOne.fase})`);
}
console.log(fallos ? `\n${fallos} fallos` : "\nTodo bien");
process.exit(fallos ? 1 : 0);
