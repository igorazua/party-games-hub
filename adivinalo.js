/* =====================================================================
   ADIVÍNALO · generador de palabras con reloj y marcador
   Saca palabras, lleva el reloj y apunta los puntos. Cómo se hacen adivinar lo decide el grupo:
   mímica, dibujando, describiendo, tarareando, libre, o una mezcla (cada palabra trae su forma).
   Especificación: docs/FICHA_GENERADOR_PALABRAS.md. Las palabras viven en adivinalo-palabras.js.

   Estado de la partida: lista de turnos y, en cada turno, las palabras con su estado
   (acierto | paso | fallo | tiempo | pendiente). Los puntos NUNCA se llevan en un contador:
   se calculan sumando los turnos, así corregir una palabra en el repaso cambia el marcador solo.
   La palabra sale de la lista únicamente cuando se toca «Soy …: empezar», nunca antes.
   ===================================================================== */

const Adivinalo = {
  CLAVE: "adivinalo_prefs",
  FORMAS: [["mimica", "Mímica"], ["dibujar", "Dibujar"], ["describir", "Describir"], ["tararear", "Tararear"], ["libre", "Libre"], ["mezcla", "Mezcla"]],
  // Categorías que cada forma premarca (se pueden cambiar)
  CATS_DE: {
    mimica: ["peliculas", "series", "canciones", "refranes", "personajes"],
    dibujar: ["objetos", "animales", "acciones"],
    describir: ["objetos", "comida", "lugares", "conceptos"],
    tararear: ["canciones"],
    libre: ["peliculas", "series", "personajes", "objetos", "animales", "comida", "lugares"],
    mezcla: ["peliculas", "series", "canciones", "refranes", "personajes", "oficios", "animales", "acciones", "objetos", "comida", "lugares", "conceptos"]
  },
  // En «Mezcla»: con qué formas se puede hacer adivinar cada categoría
  FORMAS_DE_CAT: {
    peliculas: ["mimica", "describir"], series: ["mimica", "describir"], personajes: ["mimica", "describir"],
    canciones: ["tararear", "mimica", "describir"], refranes: ["mimica", "describir"],
    oficios: ["mimica", "dibujar", "describir"], animales: ["mimica", "dibujar", "describir"], acciones: ["mimica", "dibujar", "describir"],
    objetos: ["dibujar", "describir", "mimica"], comida: ["dibujar", "describir", "mimica"], lugares: ["dibujar", "describir", "mimica"],
    conceptos: ["dibujar", "describir"]
  },
  DIFS: [["facil", "Fácil"], ["media", "Media"], ["dificil", "Difícil"], ["mezcla", "Mezcla"]],
  SEGUNDOS: [30, 45, 60, 90, 120],
  PASES: [0, 1, 2, 3, 99],
  METAS_PUNTOS: [5, 10, 15, 20, 30],
  METAS_RONDAS: [2, 3, 5],
  EQUIPOS: ["azul", "naranja", "verde", "rojo"],
  COLORES: ["var(--blue)", "var(--orange)", "var(--accent-emerald)", "var(--accent-red)"],

  CHULETA: {
    mimica: "Sin hablar ni hacer ruidos. Usad los gestos de categoría y de número de palabras.",
    dibujar: "Ni letras ni números. Sin hablar ni hacer gestos. Se permiten rayas para las sílabas.",
    describir: "Sin decir la palabra ni partes de ella, y sin traducirla.",
    tararear: "Solo melodía, sin letra. Va con canciones.",
    libre: "Sin chuleta: las reglas las ponéis vosotros."
  },
  GESTOS: [
    ["Película", "dar vueltas a la manivela de una cámara antigua."],
    ["Serie", "dibujar un rectángulo en el aire (la tele) y luego enseñar varios dedos (capítulos)."],
    ["Canción", "cantar sin sonido, con la mano en el pecho."],
    ["Refrán", "hacer comillas con los dedos."],
    ["Oficio", "hacer como que te pones un mono de trabajo."],
    ["Animal", "ponerse a cuatro patas un momento."],
    ["Acción", "correr sin moverse del sitio."],
    ["Personaje", "señalarse a uno mismo y luego dibujar una silueta."],
    ["Número de palabras", "enseñar los dedos; después, con los dedos, decir cuál de ellas se va a representar."]
  ],
  AVISO_PC: "Se juega con el móvil en la mano; el ordenador hace de reloj y marcador.",

  // ---------- Estado ----------
  fase: "prep",            // prep | puerta | turno | repaso | fin
  prefs: null,
  equipos: [],             // reparto que se ve en la preparación: [[nombres], ...]
  cfg: null,               // ajustes congelados al empezar la partida
  mazo: [],                // palabras barajadas de la partida
  idx: 0,                  // siguiente palabra del mazo
  turnos: [],              // [{ n, equipo, jugador, castigo, palabras: [{ t, cat, dif, forma, estado }] }]
  turnoN: 0,               // turnos jugados (el equipo y quien hace adivinar salen de aquí)
  turno: null,             // turno en curso o en repaso
  palabra: null,           // palabra en pantalla
  pasesUsados: 0,
  total: 0, resta: 0, fin: 0, pausado: false, iv: null,
  ganadores: null,         // [índices de equipo] al terminar
  apuntado: false,
  resumen: "",

  // ---------- Azar ----------
  rand(n) {
    if (typeof Equipos !== "undefined" && Equipos.rand) return Equipos.rand(n);
    return Math.floor(Math.random() * Math.max(1, Math.floor(n)));
  },
  mezclar(a) {
    if (typeof Equipos !== "undefined" && Equipos.mezclar) return Equipos.mezclar(a);
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = this.rand(i + 1); const t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  },

  // ---------- Preferencias ----------
  porDefecto() {
    return { forma: "mimica", cats: this.CATS_DE.mimica.slice(), dif: "mezcla", seg: 60, pases: 1, k: 2, meta: "p10" };
  },
  limpiarPrefs(o) {
    const p = this.porDefecto();
    if (!o || typeof o !== "object") return p;
    if (this.FORMAS.some(f => f[0] === o.forma)) p.forma = o.forma;
    p.cats = this.CATS_DE[p.forma].slice();
    if (Array.isArray(o.cats)) {
      const ok = o.cats.filter(c => AdivinaPalabras.CATS.some(x => x.id === c));
      if (ok.length) p.cats = ok;
    }
    if (this.DIFS.some(d => d[0] === o.dif)) p.dif = o.dif;
    if (this.SEGUNDOS.includes(o.seg)) p.seg = o.seg;
    if (this.PASES.includes(o.pases)) p.pases = o.pases;
    if ([2, 3, 4].includes(o.k)) p.k = o.k;
    if (this.metaDe(o.meta)) p.meta = o.meta;
    return p;
  },
  leerPrefs() {
    let o = null;
    try { o = JSON.parse(localStorage.getItem(this.CLAVE)); } catch (e) {}
    return this.limpiarPrefs(o);
  },
  guardarPrefs() { try { localStorage.setItem(this.CLAVE, JSON.stringify(this.prefs)); } catch (e) {} },
  // «p10» -> { tipo: "puntos", valor: 10 }; «r3» -> { tipo: "rondas", valor: 3 }; otra cosa -> null
  metaDe(m) {
    const r = /^([pr])(\d+)$/.exec(String(m || ""));
    if (!r) return null;
    const v = Number(r[2]);
    if (r[1] === "p") return this.METAS_PUNTOS.includes(v) ? { tipo: "puntos", valor: v } : null;
    return this.METAS_RONDAS.includes(v) ? { tipo: "rondas", valor: v } : null;
  },

  // ---------- Jugadores y equipos ----------
  jug() { return (typeof App !== "undefined" && App.friends ? App.friends : []).slice(0, 12); },
  // Cuántos equipos caben: cada uno con al menos 2 personas, de 2 a 4
  kMax(n) { return Math.max(0, Math.min(4, Math.floor(n / 2))); },
  repartoValido(eq, n) {
    return Array.isArray(eq) && eq.length >= 2 && eq.length <= this.kMax(n) && eq.every(e => e.length >= 2);
  },
  // Reparto de la preparación: el último de «Equipos y quién empieza» si encaja; si no, uno nuevo
  repartir() {
    const n = this.jug();
    if (n.length < 4) { this.equipos = []; return; }
    const u = typeof Equipos !== "undefined" && Equipos.ultimosPara ? Equipos.ultimosPara(n) : null;
    if (u && this.repartoValido(u.equipos, n.length)) {
      this.equipos = u.equipos.map(e => e.slice());
      this.prefs.k = this.equipos.length;
      return;
    }
    this.prefs.k = Math.min(this.prefs.k, this.kMax(n.length));
    this.equipos = this.repartirK(n, this.prefs.k);
  },
  repartirK(nombres, k) {
    const eq = Array.from({ length: k }, () => []);
    this.mezclar(nombres).forEach((x, i) => eq[i % k].push(x));
    return eq;
  },
  moverA(nombre, destino) {
    return this.equipos.map((e, i) => i === destino ? e.concat(nombre) : e.filter(x => x !== nombre));
  },

  // ---------- Palabras ----------
  norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, ""); },
  // Todas las palabras de esas categorías y esa dificultad, sin repetir ninguna (aunque estén en dos listas)
  reunir(cats, dif) {
    const vistas = new Set(), r = [];
    cats.forEach(c => AdivinaPalabras.lista(c).forEach(w => {
      if (dif !== "mezcla" && w.dif !== dif) return;
      const k = this.norm(w.t);
      if (!k || vistas.has(k)) return;
      vistas.add(k);
      r.push(w);
    }));
    return r;
  },
  formaPara(w) {
    if (this.cfg.forma !== "mezcla") return this.cfg.forma;
    const l = this.FORMAS_DE_CAT[w.cat] || ["describir"];
    return l[this.rand(l.length)];
  },

  // ---------- Puntos (siempre calculados) ----------
  puntosPalabra(p, castigo) { return p.estado === "acierto" ? 1 : p.estado === "fallo" ? -castigo : 0; },
  puntosTurno(t) { return t.palabras.reduce((s, p) => s + this.puntosPalabra(p, t.castigo), 0); },
  marcador() {
    const k = this.cfg ? this.cfg.k : 0;
    const m = Array.from({ length: k }, () => 0);
    this.turnos.forEach(t => { m[t.equipo] += this.puntosTurno(t); });
    return m;
  },
  castigoActual() {
    const v = typeof Ajustes !== "undefined" && Ajustes.get ? Ajustes.get("adivinalo", "fallo") : "resta";
    return v === "nada" ? 0 : 1;
  },

  // ---------- Quién juega ----------
  equipoDe(n) { return n % this.cfg.k; },
  // Quien hace adivinar: dentro de cada equipo se rota, uno por cada vuelta completa de equipos
  jugadorDe(n) {
    const k = this.cfg.k, e = n % k, eq = this.cfg.equipos[e];
    return eq[Math.floor(n / k) % eq.length];
  },
  ronda(n) { return Math.floor(n / this.cfg.k) + 1; },
  nombreEq(i) { return this.EQUIPOS[i] || String(i + 1); },

  // ---------- Utilidades ----------
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  ficha(n, o) {
    return typeof Jugadores !== "undefined" && Jugadores.ficha ? Jugadores.ficha(n, o) : `<span class="ficha"><span class="ficha-n">${this.esc(n)}</span></span>`;
  },
  sonar(m) { try { if (typeof window !== "undefined" && window.sound && window.sound[m]) window.sound[m](); } catch (e) {} },
  vibrar(p) { try { if (typeof navigator !== "undefined" && navigator && typeof navigator.vibrate === "function") navigator.vibrate(p); } catch (e) {} },
  guardar() { try { if (typeof App !== "undefined" && App.persist) App.persist(); } catch (e) {} },
  aviso(titulo, texto) {
    if (typeof Dialogo !== "undefined" && Dialogo.aviso) Dialogo.aviso({ titulo, texto, arte: false });
  },
  fmt(s) { s = Math.max(0, Math.ceil(s)); return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : String(s); },
  pts(n) { return n < 0 ? "−" + Math.abs(n) : String(n); },
  nombreForma(f) { const x = this.FORMAS.find(a => a[0] === f); return x ? x[1] : f; },

  // ---------- Ciclo de vida ----------
  fresh() { this.reiniciar(); },
  reiniciar() {
    this.limpiar();
    this.fase = "prep"; this.cfg = null; this.mazo = []; this.idx = 0; this.turnos = []; this.turnoN = 0;
    this.turno = null; this.palabra = null; this.pasesUsados = 0; this.ganadores = null; this.apuntado = false; this.resumen = "";
    this.pausado = false; this.resta = 0; this.total = 0;
  },
  init() {
    if (!this._escucha && typeof document !== "undefined" && document.addEventListener) {
      this._escucha = true;
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") this.alVolver(); });
    }
    this.reiniciar();
    this.prefs = this.leerPrefs();
    this.repartir();
    this.pintar();
  },
  alCambiarJugadores() {
    if (this.fase !== "prep") return;
    this.repartir();
    this.pintar();
  },
  alCambiarAjustes() { if (this.fase === "prep") this.pintar(); },
  // La app sale del juego: el reloj no puede seguir corriendo a escondidas
  limpiar() {
    if (this.fase === "turno" && !this.pausado) this.pausar(true);
    this.pararReloj();
  },

  // ---------- Preparación ----------
  setForma(f) {
    if (!this.FORMAS.some(x => x[0] === f)) return;
    this.sonar("playClick");
    this.prefs.forma = f;
    this.prefs.cats = this.CATS_DE[f].slice();
    this.guardarPrefs(); this.cerrarFila(); this.pintar();
  },
  alternarCat(c) {
    this.sonar("playClick");
    const i = this.prefs.cats.indexOf(c);
    if (i >= 0) this.prefs.cats.splice(i, 1); else this.prefs.cats.push(c);
    this.guardarPrefs(); this.pintar();
  },
  setPref(k, v) {
    this.sonar("playClick");
    this.prefs[k] = v;
    this.guardarPrefs(); this.cerrarFila(); this.pintar();
  },
  setK(k) {
    const n = this.jug().length;
    if (k > this.kMax(n)) return;
    this.sonar("playClick");
    this.prefs.k = k;
    this.equipos = this.repartirK(this.jug(), k);
    this.guardarPrefs(); this.pintar();
  },
  barajarEquipos() {
    this.sonar("playClick");
    this.equipos = this.repartirK(this.jug(), this.prefs.k);
    this.pintar();
  },
  // Toca a alguien: pasa al equipo siguiente (cada equipo conserva al menos 2)
  tocar(e, j) {
    const nombre = (this.equipos[e] || [])[j];
    if (nombre === undefined || this.equipos.length < 2) return;
    if (this.equipos[e].length <= 2) return this.aviso("Cada equipo necesita al menos 2", "Pasa antes a alguien de otro equipo.");
    this.sonar("playClick");
    this.equipos = this.moverA(nombre, (e + 1) % this.equipos.length);
    this.pintar();
  },
  numPalabras() { return this.reunir(this.prefs.cats, this.prefs.dif).length; },
  puedeEmpezar() {
    return this.jug().length >= 4 && this.repartoValido(this.equipos, this.jug().length) && this.numPalabras() > 0;
  },

  empezar() {
    if (this.fase !== "prep" || !this.puedeEmpezar()) return;
    this.sonar("playClick");
    this.arrancar();
  },
  // Partida nueva con la configuración que hay (y con los mismos equipos)
  arrancar(equipos) {
    const p = this.prefs;
    this.cfg = {
      forma: p.forma, cats: p.cats.slice(), dif: p.dif, seg: p.seg, pases: p.pases,
      k: (equipos || this.equipos).length, meta: this.metaDe(p.meta),
      equipos: (equipos || this.equipos).map(e => e.slice())
    };
    this.mazo = this.mezclar(this.reunir(this.cfg.cats, this.cfg.dif));
    this.idx = 0; this.turnos = []; this.turnoN = 0; this.turno = null; this.palabra = null;
    this.ganadores = null; this.apuntado = false; this.resumen = "";
    this.guardarPrefs();
    this.irPuerta();
  },
  otraPartida() {
    if (!this.cfg) return this.init();
    this.sonar("playClick");
    this.arrancar(this.cfg.equipos);
  },
  cambiarAjustes() {
    this.sonar("playClick");
    this.reiniciar();
    this.prefs = this.leerPrefs();
    this.repartir();
    this.pintar();
    this.guardar();
  },

  // ---------- Turno ----------
  irPuerta() {
    this.pararReloj();
    this.fase = "puerta";
    this.palabra = null;
    this.pintar();
    this.guardar();
  },
  // «Soy Ana: empezar»: aquí y solo aquí sale la primera palabra
  empezarTurno() {
    if (this.fase !== "puerta") return;
    if (this.idx >= this.mazo.length) return this.acabarPartida({ ganadores: this.mejores(), agotado: true });
    this.sonar("playClick");
    const n = this.turnoN;
    this.turno = { n, equipo: this.equipoDe(n), jugador: this.jugadorDe(n), castigo: this.castigoActual(), palabras: [] };
    this.turnos.push(this.turno);
    this.pasesUsados = 0;
    this.fase = "turno";
    this.sacar();
    if (this.fase !== "turno") return;
    this.iniciarReloj(this.cfg.seg);
    this.pintar();
    this.guardar();
  },
  // Saca la siguiente palabra del mazo; si no queda ninguna, cierra el turno
  sacar() {
    if (this.idx >= this.mazo.length) { this.palabra = null; this.cerrarTurno(false, "Se han acabado las palabras."); return; }
    const w = this.mazo[this.idx++];
    this.palabra = { t: w.t, cat: w.cat, dif: w.dif, forma: this.formaPara(w), estado: "pendiente" };
    this.turno.palabras.push(this.palabra);
  },
  puedePasar() { return this.cfg.pases >= 99 || this.pasesUsados < this.cfg.pases; },
  enJuego() { return this.fase === "turno" && !!this.palabra && !this.pausado; },
  marcar(estado) {
    this.palabra.estado = estado;
    this.palabra = null;
    this.sacar();
    if (this.fase === "turno") { this.pintar(); this.guardar(); }
  },
  acierto() {
    if (!this.enJuego()) return;
    this.sonar("playCorrect");
    this.marcar("acierto");
  },
  paso() {
    if (!this.enJuego() || !this.puedePasar()) return;
    this.sonar("playClick");
    this.pasesUsados++;
    this.marcar("paso");
  },
  fallo() {
    if (!this.enJuego()) return;
    this.sonar("playBuzzer");
    this.marcar("fallo");
  },
  // Se acabó el tiempo: suena, vibra y la palabra en pantalla no cuenta
  acabarTiempo() { this.cerrarTurno(true); },
  acabarTurno() { if (this.enJuego()) this.cerrarTurno(false); },
  cerrarTurno(alarma, motivo) {
    if (this.fase !== "turno") return;
    this.pararReloj();
    if (this.palabra && this.palabra.estado === "pendiente") this.palabra.estado = "tiempo";
    this.palabra = null;
    this.pausado = false;
    this.resta = 0;
    this.fase = "repaso";
    this.resumen = motivo || (alarma ? "¡Se acabó el tiempo!" : "Fin del turno");
    if (alarma) { this.sonar("playTimeUp"); this.vibrar([250, 120, 250]); }
    this.pintar();
    this.guardar();
  },

  // ---------- Reloj ----------
  iniciarReloj(seg) {
    this.pararReloj();
    this.total = seg; this.resta = seg; this.pausado = false;
    this.fin = Date.now() + seg * 1000;
    this.iv = setInterval(() => this.tic(), 200);
    this.pedirPantalla();
  },
  pararReloj() { if (this.iv) { clearInterval(this.iv); this.iv = null; } this.soltarPantalla(); },
  // La pantalla no debe apagarse a mitad de turno (en Dibujar nadie toca el móvil durante un minuto)
  pedirPantalla() {
    this._quiere = true;
    try {
      if (typeof navigator === "undefined" || !navigator.wakeLock || this._wake) return;
      navigator.wakeLock.request("screen").then(w => {
        if (!this._quiere || this._wake) { try { w.release(); } catch (e) {} return; }
        this._wake = w;
        if (w.addEventListener) w.addEventListener("release", () => { if (this._wake === w) this._wake = null; });
      }).catch(() => {});
    } catch (e) {}
  },
  soltarPantalla() {
    this._quiere = false;
    const w = this._wake;
    this._wake = null;
    try { if (w) w.release(); } catch (e) {}
  },
  // Al volver a la pestaña el sistema suelta el bloqueo: se pide otra vez si el reloj sigue corriendo
  alVolver() { if (this.fase === "turno" && !this.pausado && this.iv) this.pedirPantalla(); },
  tic() {
    if (this.fase !== "turno" || this.pausado) return;
    this.resta = Math.max(0, (this.fin - Date.now()) / 1000);
    this.pintarReloj();
    if (this.resta <= 0) this.acabarTiempo();
  },
  pausar(sinPintar) {
    if (this.fase !== "turno" || this.pausado) return;
    this.resta = Math.max(0, (this.fin - Date.now()) / 1000);
    this.pararReloj();
    this.pausado = true;
    if (!sinPintar) this.pintar();
  },
  reanudar() {
    if (this.fase !== "turno" || !this.pausado) return;
    this.fin = Date.now() + this.resta * 1000;
    this.pausado = false;
    this.iv = setInterval(() => this.tic(), 200);
    this.pedirPantalla();
    this.pintar();
  },
  alternarPausa() { this.sonar("playClick"); if (this.pausado) this.reanudar(); else this.pausar(); },

  // ---------- Repaso y final ----------
  CICLO: { acierto: "paso", paso: "fallo", fallo: "acierto", tiempo: "acierto" },
  // Tocar una palabra del repaso cambia su estado; el marcador se recalcula solo
  corregir(i) {
    if (this.fase !== "repaso" || !this.turno) return;
    const p = this.turno.palabras[i];
    if (!p) return;
    this.sonar("playTick");
    p.estado = this.CICLO[p.estado] || "acierto";
    this.pintar();
    this.guardar();
  },
  mejores() {
    const m = this.marcador(), top = Math.max(...m);
    return m.map((v, i) => v === top ? i : -1).filter(i => i >= 0);
  },
  // ¿Acaba aquí la partida? Solo se mira tras confirmar el repaso, porque corregir puede cambiar quién llega
  comprobarFin() {
    const m = this.cfg.meta, k = this.cfg.k, pts = this.marcador();
    if (m.tipo === "puntos") {
      if (pts[this.turno.equipo] >= m.valor) return { ganadores: [this.turno.equipo] };
    } else {
      const hechos = this.turnoN + 1;
      if (hechos % k === 0 && hechos / k >= m.valor) return { ganadores: this.mejores() };
    }
    if (this.idx >= this.mazo.length) return { ganadores: this.mejores(), agotado: true };
    return null;
  },
  siguiente() {
    if (this.fase !== "repaso") return;
    this.sonar("playClick");
    const fin = this.comprobarFin();
    if (fin) return this.acabarPartida(fin);
    this.turnoN++;
    this.irPuerta();
  },
  acabarPartida(fin) {
    this.pararReloj();
    this.fase = "fin";
    this.ganadores = fin.ganadores;
    this.resumen = fin.agotado ? "Se han acabado las palabras." : "";
    const m = this.marcador();
    this.pintar();
    if (!this.apuntado) {
      this.apuntado = true;
      const nombres = [].concat(...this.ganadores.map(e => this.cfg.equipos[e]));
      const unico = this.ganadores.length === 1;
      const texto = unico ? `Gana el equipo ${this.nombreEq(this.ganadores[0])} ${m.join("-")}` : `Empate ${m.join("-")}`;
      try { if (typeof Liga !== "undefined" && Liga.award) Liga.award("adivinalo", nombres, 1, texto); } catch (e) {}
    }
    this.sonar("playFanfare");
    this.guardar();
  },

  // ---------- Partida a medias ----------
  snapshot() {
    if (!this.cfg || this.fase === "prep" || this.fase === "fin") return null;
    return { fase: this.fase, cfg: this.cfg, mazo: this.mazo, idx: this.idx, turnos: this.turnos, turnoN: this.turnoN, resumen: this.resumen };
  },
  // En medio de un turno no se sabe cuánto tiempo pasó: se pasa al repaso con la palabra en pantalla sin contar
  restore(s) {
    this.reiniciar();
    this.prefs = this.leerPrefs();
    this.cfg = s.cfg; this.mazo = s.mazo; this.idx = s.idx; this.turnos = s.turnos; this.turnoN = s.turnoN;
    this.turno = this.turnos[this.turnos.length - 1] || null;
    if (s.fase === "turno" || s.fase === "repaso") {
      if (!this.turno) { this.irPuerta(); return; }
      this.turno.palabras.forEach(p => { if (p.estado === "pendiente") p.estado = "tiempo"; });
      this.fase = "repaso";
      this.resumen = "Se interrumpió el turno. Repasad las palabras.";
      this.pintar();
    } else {
      this.irPuerta();
    }
  },

  // ---------- Pintado ----------
  chip(txt, on, accion, dis) {
    return `<button type="button" class="hub-chip${on ? " on" : ""}" aria-pressed="${on}" ${dis ? "disabled" : ""} onclick="${accion}">${txt}</button>`;
  },
  chuletaHtml(forma, abierta) {
    const regla = f => `<p class="ad-regla"><strong>${this.nombreForma(f)}.</strong> ${this.CHULETA[f]}</p>`;
    const gestos = `<ul class="ad-gestos">${this.GESTOS.map(g => `<li><strong>${g[0]}:</strong> ${g[1]}</li>`).join("")}</ul>`;
    let cuerpo;
    if (forma === "libre") cuerpo = regla("libre");
    else if (forma === "mezcla") cuerpo = ["mimica", "dibujar", "describir", "tararear"].map(regla).join("") + `<p class="ad-regla">Cada palabra dice con qué forma se hace adivinar.</p>` + `<p class="ad-gestos-t">Gestos de mímica</p>` + gestos;
    else cuerpo = regla(forma) + (forma === "mimica" ? `<p class="ad-gestos-t">Gestos de categoría</p>` + gestos : "");
    return `<details class="ad-chuleta"${abierta ? " open" : ""}><summary>Chuleta de reglas · ${this.nombreForma(forma)}</summary>${cuerpo}</details>`;
  },
  textoMeta(m) { return m.tipo === "puntos" ? `${m.valor} puntos` : `${m.valor} rondas`; },
  textoPases(p) { return p === 0 ? "Sin pases" : p >= 99 ? "Pases sin límite" : `${p} pase${p > 1 ? "s" : ""} por turno`; },
  marcadorHtml(opts) {
    opts = opts || {};
    const m = this.marcador(), k = this.cfg ? this.cfg.k : 0;
    const activo = opts.activo;
    return `<div class="ad-marcador" role="group" aria-label="Marcador">${Array.from({ length: k }, (_, i) => `
      <div class="ad-marca${activo === i ? " activa" : ""}${this.ganadores && this.ganadores.includes(i) ? " gana" : ""}" style="--eqc:${this.COLORES[i]}">
        <span class="ad-marca-n">Equipo ${this.nombreEq(i)}</span>
        <strong class="ad-marca-p">${this.pts(m[i])}</strong>
        ${opts.fichas ? `<span class="ad-marca-j">${this.cfg.equipos[i].map(x => this.ficha(x, { tam: "s", sinNombre: true })).join("")}</span>` : ""}
      </div>`).join("")}</div>`;
  },

  // Opción plegada de la preparación (Fila vive en ajustes.js; sin ella, se pinta abierta)
  fila(id, label, valor, cuerpo) {
    if (typeof Fila !== "undefined") return Fila.html({ id, label, valor, cuerpo });
    return `<div class="fila-op abierta"><p class="stage-kicker">${label}</p><div class="fila-op-cuerpo">${cuerpo}</div></div>`;
  },
  cerrarFila() { if (typeof Fila !== "undefined") Fila.abierta = null; },

  prepHtml() {
    const p = this.prefs, n = this.jug(), cats = AdivinaPalabras.CATS;
    const nCats = cats.filter(c => p.cats.includes(c.id)).length;
    const metaTxt = `${String(p.meta).slice(1)} ${String(p.meta)[0] === "r" ? "rondas" : "puntos"}`;
    const hay = this.numPalabras();
    const pocos = n.length < 4;
    const kMax = this.kMax(n.length);
    const estadoPool = hay === 0
      ? `<p class="ad-aviso-pool" role="status">Con esas categorías y esa dificultad no queda ninguna palabra. Cambia alguna.</p>`
      : `<p class="ad-pool" role="status">${hay} palabras para sacar${hay < 40 ? ". Son pocas: pueden acabarse." : "."}</p>`;
    const equiposHtml = pocos
      ? `<p class="tab-intro">Hacen falta al menos 4 jugadores (2 equipos de 2). Añádelos en Ajustes.</p>`
      : `<div class="ad-eqs">${this.equipos.map((e, i) => `
        <div class="ad-eq" style="--eqc:${this.COLORES[i]}">
          <h4 class="ad-eq-t">Equipo ${this.nombreEq(i)} <span class="ad-eq-n">${e.length}</span></h4>
          ${e.map((x, j) => `<button type="button" class="ad-j" aria-label="${this.esc(x)}: pasar al equipo siguiente" onclick="Adivinalo.tocar(${i},${j})">${this.ficha(x, { tam: "m" })}</button>`).join("")}
        </div>`).join("")}</div>
        <p class="tab-intro ad-pista">Toca a alguien para pasarlo al equipo siguiente.</p>`;
    return `<div class="ad ad-prep" data-fase="prep">
      <div class="ad-col ad-opts">
        <div class="filas">
        ${this.fila("ad-forma", "Forma de jugar", this.nombreForma(p.forma),
          `<div class="tab-chips ad-chips" role="group" aria-label="Forma de jugar">${this.FORMAS.map(f => this.chip(f[1], p.forma === f[0], `Adivinalo.setForma('${f[0]}')`)).join("")}</div>`)}
        ${this.fila("ad-cats", "Categorías", nCats === cats.length ? "Todas" : `${nCats} de ${cats.length}`,
          `<div class="tab-chips ad-chips" role="group" aria-label="Categorías">${cats.map(c => this.chip(c.nombre, p.cats.includes(c.id), `Adivinalo.alternarCat('${c.id}')`)).join("")}</div>`)}
        ${this.fila("ad-dif", "Dificultad", (this.DIFS.find(d => d[0] === p.dif) || ["", ""])[1],
          `<div class="tab-chips ad-chips" role="group" aria-label="Dificultad">${this.DIFS.map(d => this.chip(d[1], p.dif === d[0], `Adivinalo.setPref('dif','${d[0]}')`)).join("")}</div>`)}
        ${this.fila("ad-seg", "Tiempo por turno", `${p.seg} s`,
          `<div class="tab-chips ad-chips" role="group" aria-label="Tiempo por turno">${this.SEGUNDOS.map(s => this.chip(`${s} s`, p.seg === s, `Adivinalo.setPref('seg',${s})`)).join("")}</div>`)}
        ${this.fila("ad-pases", "Pases por turno", p.pases === 0 ? "Ninguno" : p.pases >= 99 ? "Sin límite" : String(p.pases),
          `<div class="tab-chips ad-chips" role="group" aria-label="Pases por turno">${this.PASES.map(s => this.chip(s === 0 ? "Ninguno" : s >= 99 ? "Sin límite" : String(s), p.pases === s, `Adivinalo.setPref('pases',${s})`)).join("")}</div>`)}
        ${this.fila("ad-meta", "Meta", metaTxt,
          `<div class="tab-chips ad-chips" role="group" aria-label="Meta">${this.METAS_PUNTOS.map(v => this.chip(`${v} puntos`, p.meta === "p" + v, `Adivinalo.setPref('meta','p${v}')`)).join("")}${this.METAS_RONDAS.map(v => this.chip(`${v} rondas`, p.meta === "r" + v, `Adivinalo.setPref('meta','r${v}')`)).join("")}</div>`)}
        </div>
        ${estadoPool}
        ${this.chuletaHtml(p.forma, false)}
      </div>
      <div class="ad-col ad-lado">
        <p class="stage-kicker">Equipos</p>
        <div class="tab-chips ad-chips" role="group" aria-label="Número de equipos">${[2, 3, 4].map(k => this.chip(`${k} equipos`, p.k === k, `Adivinalo.setK(${k})`, k > kMax)).join("")}
          <button type="button" class="hub-chip" ${pocos ? "disabled" : ""} onclick="Adivinalo.barajarEquipos()">Barajar</button></div>
        ${equiposHtml}
        <p class="ad-pc-aviso">${this.AVISO_PC}</p>
        <button type="button" class="btn btn-primary ad-boton" ${this.puedeEmpezar() ? "" : "disabled"} onclick="Adivinalo.empezar()">Empezar</button>
        <button type="button" class="link-btn ad-ajuste" onclick="Ajustes.open('adivinalo')">Fallo: ${this.castigoActual() ? "resta 1 punto" : "sin castigo"} · cambiar en Ajustes</button>
        ${typeof Liga !== "undefined" && Liga.podioHtml ? Liga.podioHtml("adivinalo") : ""}
      </div>
    </div>`;
  },

  puertaHtml() {
    const n = this.turnoN, e = this.equipoDe(n), j = this.jugadorDe(n), c = this.cfg;
    const eq = c.equipos[e], otros = eq.filter(x => x !== j);
    const rondaTxt = c.meta.tipo === "rondas" ? `Ronda ${this.ronda(n)} de ${c.meta.valor}` : `Ronda ${this.ronda(n)}`;
    const forma = c.forma === "mezcla" ? "Cada palabra trae su forma" : this.nombreForma(c.forma);
    return `<div class="ad ad-puerta" data-fase="puerta">
      <div class="ad-puerta-c">
        <div class="ad-etiquetas"><span class="tag tag-soft">${rondaTxt}</span><span class="tag tag-soft">${forma}</span></div>
        <p class="ad-turno-eq" style="--eqc:${this.COLORES[e]}">Turno del equipo ${this.nombreEq(e)}</p>
        <div class="ad-puerta-av">${this.ficha(j, { tam: "xl", sinNombre: true })}</div>
        <h2 class="ad-puerta-t">Le toca a ${this.esc(j)}. Pásale el móvil</h2>
        <p class="ad-puerta-p">${otros.length ? this.esc(otros.join(", ")) + " adivina" + (otros.length > 1 ? "n" : "") : "Su equipo adivina"}. Los demás, sin mirar la pantalla. El reloj empieza al tocar el botón.</p>
        ${this.chuletaHtml(c.forma, false)}
        <button type="button" class="btn btn-primary ad-boton" onclick="Adivinalo.empezarTurno()">Soy ${this.esc(j)}: empezar</button>
        <p class="ad-pc-aviso">${this.AVISO_PC}</p>
      </div>
      <div class="ad-lateral">
        <p class="stage-kicker">Marcador · meta ${this.textoMeta(c.meta)}</p>
        ${this.marcadorHtml({ activo: e, fichas: true })}
      </div>
    </div>`;
  },

  turnoHtml() {
    const c = this.cfg, t = this.turno, w = this.palabra, e = t.equipo;
    const pasar = this.puedePasar();
    const quedan = c.pases >= 99 ? "" : ` · quedan ${Math.max(0, c.pases - this.pasesUsados)}`;
    const regla = w && w.forma !== "libre" ? this.CHULETA[w.forma] : "";
    const dis = this.pausado || !w;
    const cuerpo = this.pausado
      ? `<p class="ad-pausa" role="status">En pausa</p>`
      : `<p class="ad-cat">${AdivinaPalabras.nombre(w.cat)}${c.forma === "mezcla" ? ` · <strong>${this.nombreForma(w.forma)}</strong>` : ""}</p>
         <h2 class="ad-palabra" id="ad-palabra">${this.esc(w.t)}</h2>
         ${c.forma === "mezcla" && regla ? `<p class="ad-regla-corta">${regla}</p>` : ""}`;
    return `<div class="ad ad-turno" data-fase="turno">
      <div class="ad-lateral">
        <p class="ad-turno-eq" style="--eqc:${this.COLORES[e]}">Equipo ${this.nombreEq(e)} · ${this.esc(t.jugador)}</p>
        <div class="ad-reloj${this.resta <= 10 ? " urgente" : ""}${this.pausado ? " pausado" : ""}" id="ad-reloj">
          <span class="ad-reloj-num" id="ad-reloj-num" role="timer" aria-live="off">${this.fmt(this.resta)}</span>
          <span class="ad-barra" aria-hidden="true"><span id="ad-barra" style="width:${this.total ? Math.round(100 * this.resta / this.total) : 0}%"></span></span>
        </div>
        <button type="button" class="btn btn-secondary btn-sm ad-pausa-btn" onclick="Adivinalo.alternarPausa()">${this.pausado ? "Seguir" : "Pausar"}</button>
        ${this.marcadorHtml({ activo: e })}
        <p class="ad-pc-aviso">${this.AVISO_PC}</p>
      </div>
      <div class="ad-principal">
        <div class="ad-tarjeta">${cuerpo}</div>
        <div class="ad-botones">
          <button type="button" class="btn answer-yes ad-b" ${dis ? "disabled" : ""} onclick="Adivinalo.acierto()">Acierto <span class="ad-b-p">+1</span></button>
          <button type="button" class="btn ad-b ad-b-paso" ${dis || !pasar ? "disabled" : ""} onclick="Adivinalo.paso()">${pasar ? "Paso" + quedan : "Sin pases"}</button>
          <button type="button" class="btn answer-no ad-b" ${dis ? "disabled" : ""} onclick="Adivinalo.fallo()">Fallo <span class="ad-b-p">${t.castigo ? "−1" : "sin castigo"}</span></button>
        </div>
        <button type="button" class="link-btn ad-acabar" ${dis ? "disabled" : ""} onclick="Adivinalo.acabarTurno()">Acabar el turno</button>
      </div>
    </div>`;
  },

  repasoHtml() {
    const c = this.cfg, t = this.turno, e = t.equipo, m = this.marcador();
    const ult = this.turnoN + 1, k = c.k;
    const ultimo = c.meta.tipo === "rondas" && ult % k === 0 && ult / k >= c.meta.valor;
    const prox = this.equipoDe(this.turnoN + 1);
    const etq = { acierto: "Acierto", paso: "Paso", fallo: "Fallo", tiempo: "Sin contar" };
    const num = p => p.estado === "acierto" ? "+1" : p.estado === "fallo" ? (t.castigo ? "−1" : "0") : "0";
    const sig = ultimo ? "Ver el resultado" : `Siguiente: equipo ${this.nombreEq(prox)}`;
    return `<div class="ad ad-repaso" data-fase="repaso">
      <div class="ad-principal">
        <p class="stage-kicker">Repaso del turno · equipo ${this.nombreEq(e)} · ${this.esc(t.jugador)}</p>
        <h2 class="ad-repaso-t">${this.esc(this.resumen || "Fin del turno")}</h2>
        <p class="ad-repaso-p">Toca una palabra para cambiar su estado antes de sumar.</p>
        <ul class="ad-lista">${t.palabras.length ? t.palabras.map((p, i) => `
          <li><button type="button" class="ad-r ad-r-${p.estado}" onclick="Adivinalo.corregir(${i})" aria-label="${this.esc(p.t)}: ${etq[p.estado]}. Toca para cambiarlo">
            <span class="ad-r-t">${this.esc(p.t)}</span><span class="ad-r-e">${etq[p.estado]}</span><span class="ad-r-n">${num(p)}</span></button></li>`).join("")
          : `<li class="ad-vacio">Ninguna palabra en este turno.</li>`}</ul>
        <p class="ad-total">Este turno: <strong>${this.pts(this.puntosTurno(t))}</strong></p>
      </div>
      <div class="ad-lateral">
        <p class="stage-kicker">Marcador · meta ${this.textoMeta(c.meta)}</p>
        ${this.marcadorHtml({ activo: e })}
        <button type="button" class="btn btn-primary ad-boton" onclick="Adivinalo.siguiente()">${sig}</button>
      </div>
    </div>`;
  },

  finHtml() {
    const c = this.cfg, g = this.ganadores || [];
    const unico = g.length === 1;
    const titulo = unico ? `Gana el equipo ${this.nombreEq(g[0])}` : "Empate";
    const nombres = unico ? this.cfg.equipos[g[0]].join(", ") : g.map(i => this.nombreEq(i)).join(" y ");
    return `<div class="ad ad-fin" data-fase="fin">
      <div class="ad-principal ad-fin-c">
        <div id="ad-sello" class="verdict-stamp"></div>
        <h2 class="ad-fin-t">${titulo}</h2>
        <p class="ad-fin-p">${this.esc(nombres)}${this.resumen ? ". " + this.esc(this.resumen) : ""}</p>
        <button type="button" class="btn btn-primary ad-boton" onclick="Adivinalo.otraPartida()">Otra partida</button>
        <button type="button" class="btn btn-secondary ad-boton" onclick="Adivinalo.cambiarAjustes()">Cambiar ajustes</button>
      </div>
      <div class="ad-lateral">
        <p class="stage-kicker">Marcador final</p>
        ${this.marcadorHtml({ fichas: true })}
      </div>
    </div>`;
  },

  pintarReloj() {
    if (typeof document === "undefined") return;
    const num = document.getElementById("ad-reloj-num"), barra = document.getElementById("ad-barra"), caja = document.getElementById("ad-reloj");
    if (num) num.textContent = this.fmt(this.resta);
    if (barra && this.total) barra.style.width = Math.round(100 * this.resta / this.total) + "%";
    if (caja && caja.classList) { if (this.resta <= 10) caja.classList.add("urgente"); else caja.classList.remove("urgente"); }
  },

  pintar() {
    const root = typeof document !== "undefined" ? document.getElementById("adivinalo-root") : null;
    if (!root) return;
    let h;
    if (this.fase === "puerta") h = this.puertaHtml();
    else if (this.fase === "turno") h = this.turnoHtml();
    else if (this.fase === "repaso") h = this.repasoHtml();
    else if (this.fase === "fin") h = this.finHtml();
    else h = this.prepHtml();
    root.innerHTML = h;
    if (this.fase === "fin" && typeof App !== "undefined" && App.stamp) {
      const st = document.getElementById("ad-sello");
      if (st) App.stamp(st, this.ganadores && this.ganadores.length === 1 ? "¡Ganadores!" : "Empate", { tone: "ok" });
    }
  }
};
