/* =====================================================================
   PRENDAS · un extra para acompañar a cualquier juego
   Se elige nivel, sale una prenda al azar y, al cumplirla, se pide otra. Sin jugadores, vidas ni marcador.
   Las prendas son las mismas de Patata bomba (patata-contenido.js): aquí sale solo el nivel elegido.
   ===================================================================== */
const Prendas = {
  fase: "inicio",        // inicio | carta
  nivel: "normal",
  actual: null,          // índice en PatataContenido.PRENDAS
  usadas: [],
  cuenta: 0,

  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  raiz() { return typeof document !== "undefined" ? document.getElementById("prendas-root") : null; },
  sonar(m) { try { if (typeof window !== "undefined" && window.sound && window.sound[m]) window.sound[m](); } catch (e) {} },
  niveles() { return PatataContenido.NIVELES_PRENDA; },
  nombreNivel(n) { const x = this.niveles().find(a => a[0] === n); return x ? x[1] : n; },

  init() {
    this.fase = "inicio"; this.actual = null; this.usadas = []; this.cuenta = 0;
    this.pintar();
  },

  // Las del nivel elegido. Fuera quedan las que hablan de vidas, que solo tienen sentido en Patata bomba
  mazo() {
    return PatataContenido.PRENDAS.map((p, i) => ({ p, i })).filter(x => x.p.nivel === this.nivel && !x.p.vida);
  },
  elegirNivel(n) {
    if (!this.niveles().some(a => a[0] === n)) return;
    if (n !== this.nivel) this.usadas = [];
    this.nivel = n;
    this.sacar();
  },
  sacar() {
    const mazo = this.mazo();
    if (!mazo.length) return;
    let libres = mazo.filter(x => !this.usadas.includes(x.i));
    if (!libres.length) { this.usadas = []; libres = mazo.filter(x => x.i !== this.actual); }
    const x = libres[Math.floor(Math.random() * libres.length)];
    this.usadas.push(x.i);
    this.actual = x.i;
    this.cuenta++;
    this.fase = "carta";
    this.sonar("playClick");
    this.pintar();
  },
  aNiveles() { this.sonar("playClick"); this.fase = "inicio"; this.pintar(); },

  pintar() {
    const root = this.raiz();
    if (!root) return;
    root.innerHTML = this.fase === "carta" ? this.cartaHtml() : this.inicioHtml();
    if (typeof window !== "undefined" && window.scrollTo) window.scrollTo(0, 0);
  },
  inicioHtml() {
    return `<div class="pr pr-inicio" data-fase="inicio">
      <p class="stage-kicker">Prendas</p>
      <h2 class="stage-title">¿Cuánto os atrevéis?</h2>
      <p class="stage-note">Para acompañar a cualquier juego: quien pierde saca una prenda y la cumple. Elegid nivel y sale la primera.</p>
      <div class="pr-niveles">${this.niveles().map((n, i) => `
        <button type="button" class="pr-nivel" data-n="${i + 1}" onclick="Prendas.elegirNivel('${n[0]}')">
          <span class="pr-nivel-n">${i + 1}</span>
          <span class="pr-nivel-t"><strong>${this.esc(n[1])}</strong><span>${this.esc(n[2])}</span></span>
        </button>`).join("")}</div>
      <p class="pr-nota">Si una prenda implica a otra persona, solo vale si esa persona quiere. Y siempre se puede pedir otra.</p>
    </div>`;
  },
  cartaHtml() {
    const p = PatataContenido.PRENDAS[this.actual];
    return `<div class="pr pr-carta" data-fase="carta">
      <div class="pr-etiquetas"><span class="tag tag-soft">${this.esc(this.nombreNivel(p.nivel))}</span><span class="tag tag-soft">${p.dura === "una" ? "Solo ahora" : "Hasta la siguiente prenda"}</span></div>
      <div class="pr-centro">
        <p class="stage-kicker">Prenda ${this.cuenta}</p>
        <p class="pr-texto">${this.esc(p.t)}</p>
      </div>
      <div class="pr-pie">
        <button type="button" class="btn btn-primary pr-boton" onclick="Prendas.sacar()">Otra prenda</button>
        <button type="button" class="btn btn-secondary pr-boton" onclick="Prendas.aNiveles()">Cambiar de nivel</button>
      </div>
    </div>`;
  }
};
if (typeof window !== "undefined") window.Prendas = Prendas;
if (typeof module !== "undefined") module.exports = Prendas;
