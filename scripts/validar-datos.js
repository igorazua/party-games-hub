// Comprueba que data.js está sano: sin duplicados, sin vacíos y con la forma que esperan los juegos.
//   node scripts/validar-datos.js
const fs = require("fs");
const path = require("path");
global.window = {};
eval(fs.readFileSync(path.join(__dirname, "..", "data.js"), "utf8"));
const D = window.GAMES_DATA;

let fallos = 0;
const mal = msg => { fallos++; console.log("FALLO:", msg); };
const texto = v => typeof v === "string" && v.trim().length > 0;
function sinDuplicados(nombre, arr, clave) {
  const vistos = new Map();
  arr.forEach((x, i) => {
    const k = clave(x).trim().toLowerCase();
    if (vistos.has(k)) mal(`${nombre}: «${clave(x)}» repetido (posiciones ${vistos.get(k)} y ${i})`);
    else vistos.set(k, i);
  });
}

// El Espía
D.spyfall.locations.forEach(l => {
  if (!texto(l.name)) mal("spyfall: lugar sin nombre");
  if (!Array.isArray(l.roles) || l.roles.length < 6) mal(`spyfall: «${l.name}» tiene menos de 6 roles`);
  else sinDuplicados(`spyfall roles de ${l.name}`, l.roles, r => r);
});
sinDuplicados("spyfall", D.spyfall.locations, l => l.name);

// El Impostor
D.undercover.pairs.forEach(p => {
  if (!texto(p.civ) || !texto(p.und)) mal("undercover: pareja incompleta");
  else if (p.civ.toLowerCase() === p.und.toLowerCase()) mal(`undercover: «${p.civ}» igual en los dos lados`);
});
sinDuplicados("undercover", D.undercover.pairs, p => [p.civ, p.und].sort().join(" / "));

// Wavelength
D.wavelength.spectra.forEach(s => { if (!texto(s.left) || !texto(s.right)) mal("wavelength: escala sin un extremo"); });
sinDuplicados("wavelength", D.wavelength.spectra, s => s.left + " ↔ " + s.right);

// Time's Up y Just One
// Las cartas con las que se juega a Time's Up: cuatro montones parecidos y ninguna repetida entre ellos
const TU = require(path.join(__dirname, "..", "timesup-cartas.js"));
const tuTodas = TU.CATS.flatMap(c => TU[c]);
tuTodas.forEach(c => { if (!texto(c)) mal("timesup-cartas: tarjeta vacía"); });
sinDuplicados("timesup-cartas", tuTodas, c => c);
TU.CATS.forEach(c => { if (TU[c].length < 500) mal(`timesup-cartas: «${c}» tiene ${TU[c].length} cartas (menos de 500)`); });
if (tuTodas.length < 2000) mal(`timesup-cartas: ${tuTodas.length} cartas (menos de 2.000)`);
D.timesup.deck.forEach(c => { if (!texto(c)) mal("timesup: tarjeta vacía"); });
sinDuplicados("timesup", D.timesup.deck, c => c);
D.justone.words.forEach(w => {
  if (!texto(w)) mal("justone: palabra vacía");
  else if (w !== w.toUpperCase()) mal(`justone: «${w}» no está en mayúsculas`);
});
sinDuplicados("justone", D.justone.words, w => w);

// ¿Quién es más probable…?
const CATS = ["viaje", "divertido", "amigos", "fiesta"];
D.mostlikely.forEach(q => {
  if (!CATS.includes(q.cat)) mal(`mostlikely: categoría rara «${q.cat}»`);
  if (!/^¿Quién es más probable que .+\?$/.test(q.text)) mal(`mostlikely: formato raro «${q.text}»`);
});
sinDuplicados("mostlikely", D.mostlikely, q => q.text);

// Smart 10, acertijos y Black Stories: que no se repitan
if (D.smart10 && Array.isArray(D.smart10.cards)) sinDuplicados("smart10", D.smart10.cards, c => c.question || c.q || JSON.stringify(c));
sinDuplicados("riddles", D.riddles, r => r.title || r.question || JSON.stringify(r));
sinDuplicados("blackstories", D.blackstories, b => b.title || b.story || JSON.stringify(b));

const cuenta = {
  "El Espía": D.spyfall.locations.length, "El Impostor": D.undercover.pairs.length,
  "Wavelength": D.wavelength.spectra.length, "Time's Up": tuTodas.length,
  "Just One": D.justone.words.length, "Más probable": D.mostlikely.length,
  "Smart 10": D.smart10.cards.length, "Acertijos": D.riddles.length, "Black Stories": D.blackstories.length
};
console.log(cuenta);
console.log(fallos ? `\n${fallos} FALLOS` : "\nDATOS OK");
process.exit(fallos ? 1 : 0);
