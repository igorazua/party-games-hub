/* =====================================================================
   EN LA MESA · Equipos y quién empieza
   Herramienta para cualquier juego de mesa: reparte equipos, saca quién empieza,
   ordena los turnos y tira el dado o la moneda. Nada es secreto aquí.
   Los jugadores son los de «¿Quién juega?» (App.friends).
   El último reparto se guarda en «mesa_equipos» y otras herramientas lo pueden leer:
     Equipos.ultimos()            -> { equipos: [[nombres], ...], fecha } o null
     Equipos.ultimosPara(nombres) -> lo mismo, solo si son exactamente esos jugadores
   ===================================================================== */

const Equipos = {
  CLAVE: "mesa_equipos",
  TABS: [["equipos", "Equipos"], ["empieza", "Quién empieza"], ["orden", "Orden de turno"], ["dado", "Dado"], ["moneda", "Moneda"]],
  COLORES: ["var(--blue)", "var(--orange)", "var(--accent-emerald)", "var(--accent-red)", "#7048a8", "#e6b02a"],
  CARAS: { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] },

  tab: "equipos",
  k: 2,              // número de equipos; 0 = por parejas
  kHecho: null,      // con qué opción se hizo el reparto que se ve
  equipos: null,     // [[nombres], ...]
  barajando: false,
  ocupado: false,
  giro: 0,           // grados acumulados de la ruleta
  ganador: null,
  orden: null,
  nDados: 1,
  dados: null,
  moneda: null,
  girando: false,
  nuevo: false,
  anterior: 0,
  _ids: [],

  // ---------- Azar ----------
  // Entero de 0 a n-1 sin sesgo (con crypto.getRandomValues si existe)
  rand(n) {
    n = Math.floor(n);
    if (!(n > 1)) return 0;
    const c = typeof crypto !== "undefined" && crypto && crypto.getRandomValues ? crypto
      : (typeof window !== "undefined" && window.crypto && window.crypto.getRandomValues ? window.crypto : null);
    if (c) {
      const lim = Math.floor(4294967296 / n) * n;
      const b = new Uint32Array(1);
      do { c.getRandomValues(b); } while (b[0] >= lim);
      return b[0] % n;
    }
    return Math.floor(Math.random() * n);
  },
  // Barajado de Fisher-Yates (copia; no toca la lista original)
  mezclar(lista) {
    const a = lista.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.rand(i + 1);
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  },

  // ---------- Lógica pura ----------
  // Reparte a todos en k equipos que se llevan, como mucho, uno de diferencia
  repartir(nombres, k) {
    const n = nombres.length;
    k = Math.max(1, Math.min(Math.floor(k) || 1, n || 1));
    const eq = Array.from({ length: k }, () => []);
    this.mezclar(nombres).forEach((x, i) => eq[i % k].push(x));
    return eq;
  },
  // Parejas al azar; si sois impares, un grupo de tres
  parejas(nombres) {
    const m = this.mezclar(nombres), g = [];
    for (let i = 0; i < m.length; i += 2) g.push(m.slice(i, i + 2));
    if (g.length > 1 && g[g.length - 1].length === 1) g[g.length - 2].push(g.pop()[0]);
    return g;
  },
  // Pasa a una persona al equipo `destino` (devuelve equipos nuevos; el original no cambia)
  mover(equipos, nombre, destino) {
    const eq = equipos.map(e => e.filter(x => x !== nombre));
    if (destino >= 0 && destino < eq.length && equipos.some(e => e.includes(nombre))) eq[destino].push(nombre);
    else return equipos.map(e => e.slice());
    return eq;
  },
  elegirEmpieza(nombres) { return nombres[this.rand(nombres.length)]; },
  ordenTurno(nombres) { return this.mezclar(nombres); },
  tirarDados(cuantos) { return Array.from({ length: cuantos === 2 ? 2 : 1 }, () => this.rand(6) + 1); },
  tirarMoneda() { return this.rand(2) === 0 ? "cara" : "cruz"; },
  // Grados finales de la ruleta para que el puntero (arriba) quede sobre la casilla `i` de `n`.
  // `desvio` mueve el punto de parada dentro de la casilla (menos de media casilla).
  anguloFinal(base, i, n, desvio, vueltas) {
    const seg = 360 / n;
    const falta = (((-(i * seg + desvio) - base) % 360) + 360) % 360;
    return base + vueltas * 360 + falta;
  },
  // Qué casilla queda bajo el puntero con un giro acumulado `grados`
  casillaEn(grados, n) {
    const seg = 360 / n;
    return Math.round((((-grados) % 360) + 360) % 360 / seg) % n;
  },

  // ---------- Último reparto (lo leen Dibujar, Mímica, Prohibido…) ----------
  guardar(equipos, k) {
    try { localStorage.setItem(this.CLAVE, JSON.stringify({ equipos, fecha: Date.now(), k: k === 0 ? 0 : (k || equipos.length) })); } catch (e) {}
  },
  leer() {
    try {
      const o = JSON.parse(localStorage.getItem(this.CLAVE));
      if (o && Array.isArray(o.equipos) && o.equipos.length && o.equipos.every(e => Array.isArray(e) && e.every(x => typeof x === "string"))) return o;
    } catch (e) {}
    return null;
  },
  ultimos() {
    const o = this.leer();
    return o ? { equipos: o.equipos, fecha: Number(o.fecha) || 0 } : null;
  },
  ultimosPara(nombres) {
    const u = this.ultimos();
    if (!u) return null;
    const todos = [].concat(...u.equipos);
    if (todos.length !== nombres.length || new Set(todos).size !== todos.length) return null;
    return todos.every(x => nombres.includes(x)) ? u : null;
  },

  // ---------- Estado ----------
  jug() { return (typeof App !== "undefined" && App.friends ? App.friends : []).slice(0, 12); },
  reducido() {
    return typeof window === "undefined" || !window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  },
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  ficha(n, o) {
    return typeof Jugadores !== "undefined" && Jugadores.ficha ? Jugadores.ficha(n, o) : `<span class="ficha"><span class="ficha-n">${this.esc(n)}</span></span>`;
  },
  limpiarTimers() {
    this._ids.forEach(id => { clearTimeout(id); clearInterval(id); });
    this._ids = [];
    this.barajando = false; this.ocupado = false; this.girando = false;
  },
  pronto(fn, ms) { const id = setTimeout(fn, ms); this._ids.push(id); return id; },
  sonar(m) { try { if (window.sound && window.sound[m]) window.sound[m](); } catch (e) {} },

  init() {
    this.limpiarTimers();
    const u = this.ultimosPara(this.jug());
    this.equipos = u ? u.equipos : null;
    const k = u ? this.leer().k : null;
    this.kHecho = u && (k === 0 || [2, 3, 4].includes(k)) ? k : null;
    if (this.kHecho !== null) this.k = this.kHecho;
    this.ganador = null; this.orden = null; this.giro = 0;
    this.pintar();
  },

  // La lista de jugadores ha cambiado
  alCambiarJugadores() {
    this.limpiarTimers();
    const u = this.ultimosPara(this.jug());
    this.equipos = u && this.equipos ? u.equipos : null;
    this.ganador = null; this.orden = null; this.giro = 0;
    this.pintar();
  },

  ir(tab) {
    if (tab === this.tab) return;
    this.sonar("playClick");
    this.limpiarTimers();
    this.tab = tab;
    this.pintar();
  },

  // ---------- Acciones ----------
  setK(k) {
    if (this.ocupado) return;
    this.sonar("playClick");
    this.k = k;
    this.pintar();
  },
  sortear() {
    const n = this.jug();
    if (n.length < 2 || this.ocupado) return;
    this.sonar("playClick");
    const fin = this.k === 0 ? this.parejas(n) : this.repartir(n, this.k);
    const k = this.k;
    if (this.reducido()) { this.poner(fin, k, false); return; }
    this.ocupado = true; this.barajando = true;
    this.pintar();
    const id = setInterval(() => {
      const z = document.getElementById("eq-baraja");
      if (z) z.innerHTML = this.mezclar(n).map((x, i) => `<span class="eq-ch" style="--d:${i % 4}">${this.ficha(x, { tam: "s" })}</span>`).join("");
      this.sonar("playTick");
    }, 110);
    this._ids.push(id);
    this.pronto(() => {
      clearInterval(id);
      this.ocupado = false; this.barajando = false;
      this.poner(fin, k, true);
    }, 1200);
  },
  poner(equipos, k, animar) {
    this.equipos = equipos;
    this.kHecho = k;
    this.guardar(equipos, k);
    this.nuevo = !!animar;
    this.pintar();
    this.nuevo = false;
    if (animar) this.sonar("playStamp");
  },
  // Toca a alguien: pasa al equipo siguiente
  tocar(e, j) {
    if (!this.equipos || this.ocupado) return;
    const nombre = (this.equipos[e] || [])[j];
    if (nombre === undefined || this.equipos.length < 2) return;
    this.sonar("playClick");
    this.equipos = this.mover(this.equipos, nombre, (e + 1) % this.equipos.length);
    this.guardar(this.equipos, this.kHecho);
    this.pintar();
  },

  girar() {
    const n = this.jug();
    if (n.length < 2 || this.ocupado) return;
    this.sonar("playClick");
    const nombre = this.elegirEmpieza(n), i = n.indexOf(nombre);
    const seg = 360 / n.length;
    const desvio = (this.rand(1000) / 1000 - 0.5) * seg * 0.7;
    this.anterior = this.giro;
    this.giro = this.anguloFinal(this.giro, i, n.length, desvio, 5 + this.rand(3));
    this.ganador = null;
    const rueda = document.getElementById("eq-rueda");
    const quedan = () => { this.ocupado = false; this.ganador = nombre; this.pintar(); this.sonar("playFanfare"); };
    if (this.reducido() || !rueda) { this.pintar(); quedan(); return; }
    this.ocupado = true;
    this.pintar(true);
    const r = document.getElementById("eq-rueda");
    // Un instante para que el navegador pinte la posición de partida y anime hasta la final
    this.pronto(() => { if (r) { void r.offsetWidth; r.style.transform = `rotate(${this.giro}deg)`; } }, 60);
    this.pronto(quedan, 4800);
  },

  barajar() {
    const n = this.jug();
    if (n.length < 2 || this.ocupado) return;
    this.sonar("playClick");
    this.orden = this.ordenTurno(n);
    this.nuevo = !this.reducido();
    this.pintar();
    this.nuevo = false;
    this.sonar("playStamp");
  },

  setDados(c) {
    if (this.ocupado) return;
    this.sonar("playClick");
    this.nDados = c;
    this.dados = null;
    this.pintar();
  },
  tirar() {
    if (this.ocupado) return;
    this.sonar("playClick");
    const fin = this.tirarDados(this.nDados);
    if (this.reducido()) { this.dados = fin; this.pintar(); return; }
    this.ocupado = true;
    this.pintar();
    const id = setInterval(() => {
      const z = document.getElementById("eq-dados");
      if (z) z.innerHTML = this.dadosHtml(this.tirarDados(this.nDados), true);
      this.sonar("playTick");
    }, 90);
    this._ids.push(id);
    this.pronto(() => {
      clearInterval(id);
      this.ocupado = false;
      this.dados = fin;
      this.pintar();
      this.sonar("playStamp");
    }, 800);
  },
  lanzar() {
    if (this.ocupado) return;
    this.sonar("playClick");
    const fin = this.tirarMoneda();
    if (this.reducido()) { this.moneda = fin; this.girando = false; this.pintar(); return; }
    this.moneda = fin; this.girando = true; this.ocupado = true;
    this.pintar();
    this.pronto(() => { this.ocupado = false; this.girando = false; this.pintar(); this.sonar("playStamp"); }, 1000);
  },

  // ---------- Pintado ----------
  fichasHtml() {
    const n = this.jug();
    return `<div class="eq-jug" aria-label="Jugadores">${n.map(x => this.ficha(x, { tam: "s" })).join("")}</div>`;
  },
  avisoHtml() {
    return `<div class="card eq-aviso">
      <p class="eq-grande-t">Faltan jugadores</p>
      <p class="tab-intro">Esta herramienta necesita al menos 2 jugadores. Añádelos en Ajustes. El dado y la moneda funcionan igualmente.</p>
      <button type="button" class="btn btn-primary" onclick="Ajustes.open(null)">Elegir jugadores</button>
    </div>`;
  },
  equiposHtml() {
    const n = this.jug();
    const ks = [2, 3, 4].map(k => `<button type="button" class="hub-chip${this.k === k ? " on" : ""}" aria-pressed="${this.k === k}" ${k > n.length ? "disabled" : ""} onclick="Equipos.setK(${k})">${k} equipos</button>`);
    ks.push(`<button type="button" class="hub-chip${this.k === 0 ? " on" : ""}" aria-pressed="${this.k === 0}" ${n.length < 4 ? "disabled" : ""} onclick="Equipos.setK(0)">Por parejas</button>`);
    const hecho = this.equipos && this.kHecho === this.k;
    let cuerpo = "";
    if (this.barajando) {
      cuerpo = `<div id="eq-baraja" class="eq-baraja" aria-live="polite">${n.map(x => `<span class="eq-ch">${this.ficha(x, { tam: "s" })}</span>`).join("")}</div>`;
    } else if (this.equipos) {
      const par = this.kHecho === 0;
      let c = 0;
      cuerpo = `<div class="eq-equipos">${this.equipos.map((e, i) => `
        <div class="card eq-equipo" style="--eqc:${this.COLORES[i % this.COLORES.length]}">
          <h4 class="eq-equipo-t">${par ? "Pareja" : "Equipo"} ${i + 1} <span class="eq-cuenta">${e.length}</span></h4>
          ${e.map((x, j) => `<button type="button" class="eq-j${this.nuevo ? " nuevo" : ""}" style="--d:${c++}" aria-label="${this.esc(x)}: pasar al equipo siguiente" onclick="Equipos.tocar(${i},${j})">${this.ficha(x, { tam: "m" })}</button>`).join("")}
        </div>`).join("")}</div>
        <p class="tab-intro eq-pista">Toca a alguien para pasarlo al equipo siguiente.</p>`;
    } else {
      cuerpo = `<p class="tab-intro eq-pista">Elige cuántos equipos y toca el botón: se reparte a todos al azar.</p>`;
    }
    return `<div class="tab-chips eq-opciones" role="group" aria-label="Número de equipos">${ks.join("")}</div>
      <button type="button" class="btn btn-primary eq-boton" ${this.ocupado ? "disabled" : ""} onclick="Equipos.sortear()">${hecho ? "Otra vez" : "Hacer equipos"}</button>
      ${cuerpo}`;
  },
  ruedaHtml(n, animar) {
    const seg = 360 / n.length;
    const col = i => {
      const pf = typeof Jugadores !== "undefined" && Jugadores.perfil ? Jugadores.perfil(n[i]) : null;
      return pf && Jugadores.COLORES[pf.color] ? Jugadores.COLORES[pf.color].hex : (i % 2 ? "#e0592a" : "#2b4c7e");
    };
    const trozos = n.map((x, i) => `${col(i)} ${(i * seg).toFixed(3)}deg ${((i + 1) * seg).toFixed(3)}deg`).join(", ");
    const av = n.length <= 6 ? 19 : n.length <= 9 ? 16 : 14;
    // Al empezar a girar se pinta en la posición anterior: el giro llega después, con transición
    const inicial = animar ? this.anterior || 0 : this.giro;
    return `<div class="eq-rueda-caja">
      <span class="eq-puntero" aria-hidden="true"></span>
      <div id="eq-rueda" class="eq-rueda" style="background: conic-gradient(from ${(-seg / 2).toFixed(3)}deg, ${trozos}); transform: rotate(${inicial}deg); --av:${av}%">
        ${n.map((x, i) => {
          const a = i * seg * Math.PI / 180;
          return `<span class="eq-rueda-av" style="left:${(50 + 36 * Math.sin(a)).toFixed(2)}%; top:${(50 - 36 * Math.cos(a)).toFixed(2)}%">${this.ficha(x, { tam: "m", sinNombre: true })}</span>`;
        }).join("")}
      </div>
      <span class="eq-eje" aria-hidden="true"></span>
    </div>`;
  },
  empiezaHtml(animar) {
    const n = this.jug();
    const res = this.ganador
      ? `<p class="eq-grande" role="status"><span class="eq-k">Empieza</span> <strong>${this.esc(this.ganador)}</strong></p><div class="eq-gan">${this.ficha(this.ganador, { tam: "l", sinNombre: true })}</div>`
      : `<p class="tab-intro eq-pista" role="status">${this.ocupado ? "Girando…" : "Toca el botón y la ruleta decide."}</p>`;
    return `<div class="eq-dos">
      ${this.ruedaHtml(n, animar)}
      <div class="eq-lado">
        ${res}
        <button type="button" class="btn btn-primary eq-boton" ${this.ocupado ? "disabled" : ""} onclick="Equipos.girar()">${this.ganador ? "Otra vez" : "Girar la ruleta"}</button>
      </div>
    </div>`;
  },
  ordenHtml() {
    const lista = this.orden && this.orden.length === this.jug().length ? this.orden : null;
    return `<button type="button" class="btn btn-primary eq-boton" onclick="Equipos.barajar()">${lista ? "Otra vez" : "Barajar el orden"}</button>
      ${lista ? `<ol class="eq-orden">${lista.map((x, i) => `<li class="${this.nuevo ? "nuevo" : ""}" style="--d:${i}"><span class="eq-num">${i + 1}</span>${this.ficha(x, { tam: "m" })}</li>`).join("")}</ol>`
        : `<p class="tab-intro eq-pista">Se baraja a todos y sale la lista de turnos, del 1 en adelante.</p>`}`;
  },
  dadosHtml(valores, rodando) {
    return valores.map(v => `<span class="eq-dado${rodando ? " rueda" : ""}" role="img" aria-label="Dado: ${v}">${Array.from({ length: 9 }, (_, i) => `<i${this.CARAS[v].includes(i) ? ' class="on"' : ""}></i>`).join("")}</span>`).join("");
  },
  dadoHtml() {
    const v = this.dados && this.dados.length === this.nDados ? this.dados : null;
    const total = v && v.length === 2 ? `<p class="eq-grande" role="status"><span class="eq-k">Suman</span> <strong>${v[0] + v[1]}</strong></p>` : "";
    return `<div class="tab-chips eq-opciones" role="group" aria-label="Cuántos dados">
        <button type="button" class="hub-chip${this.nDados === 1 ? " on" : ""}" aria-pressed="${this.nDados === 1}" onclick="Equipos.setDados(1)">1 dado</button>
        <button type="button" class="hub-chip${this.nDados === 2 ? " on" : ""}" aria-pressed="${this.nDados === 2}" onclick="Equipos.setDados(2)">2 dados</button>
      </div>
      <div id="eq-dados" class="eq-dados">${v ? this.dadosHtml(v, false) : this.ocupado ? this.dadosHtml(this.tirarDados(this.nDados), true) : `<p class="tab-intro eq-pista">Toca el botón para tirar.</p>`}</div>
      ${total}
      <button type="button" class="btn btn-primary eq-boton" ${this.ocupado ? "disabled" : ""} onclick="Equipos.tirar()">${v ? "Tirar otra vez" : "Tirar"}</button>`;
  },
  monedaHtml() {
    const m = this.moneda;
    const fin = m && !this.girando;
    return `<div class="eq-moneda-caja"><div class="eq-moneda${m ? " res-" + m : ""}${this.girando ? " gira" : ""}">
        <span class="eq-cara">CARA</span><span class="eq-cruz">CRUZ</span>
      </div></div>
      ${fin ? `<p class="eq-grande" role="status"><strong>${m === "cara" ? "Cara" : "Cruz"}</strong></p>` : `<p class="tab-intro eq-pista" role="status">${this.girando ? "Girando…" : "Toca el botón para lanzar."}</p>`}
      <button type="button" class="btn btn-primary eq-boton" ${this.ocupado ? "disabled" : ""} onclick="Equipos.lanzar()">${m ? "Lanzar otra vez" : "Lanzar la moneda"}</button>`;
  },

  pintar(animarRueda) {
    const root = document.getElementById("equipos-root");
    if (!root) return;
    const n = this.jug();
    const necesita = ["equipos", "empieza", "orden"].includes(this.tab);
    let panel;
    if (necesita && n.length < 2) panel = this.avisoHtml();
    else if (this.tab === "equipos") panel = this.equiposHtml();
    else if (this.tab === "empieza") panel = this.empiezaHtml(animarRueda);
    else if (this.tab === "orden") panel = this.ordenHtml();
    else if (this.tab === "dado") panel = this.dadoHtml();
    else panel = this.monedaHtml();
    root.innerHTML = `<div class="eq">
      <div class="eq-tabs" role="tablist" aria-label="Herramientas">${this.TABS.map(([id, t]) =>
        `<button type="button" role="tab" class="hub-chip${this.tab === id ? " on" : ""}" aria-selected="${this.tab === id}" onclick="Equipos.ir('${id}')">${t}</button>`).join("")}</div>
      ${necesita && n.length >= 2 ? this.fichasHtml() : ""}
      <div class="eq-panel eq-p-${this.tab}">${panel}</div>
    </div>`;
  }
};
