/* =====================================================================
   PATATA BOMBA · el móvil es la bomba
   Hace tic-tac y pasa de mano en mano. Para soltarlo hay que superar una mini prueba de 2 a 6 segundos.
   Nadie sabe cuándo explota: la mecha dura un tiempo secreto al azar y nunca se enseña lo que queda.
   Al que le explota pierde una vida y le toca una prenda. Gana el último con vidas.
   Las preguntas, palabras y prendas viven en patata-contenido.js. Las pruebas están en este archivo:
   cada una es un objeto con enunciado, html(), evento(e), tic(dt), buena() y mala().
   evento() y tic() devuelven "ok" (superada), "mal" (fallada) o null; los gestos, el movimiento y el micrófono
   solo llaman a Patata.entrada(...), así que todo se puede probar sin navegador.
   ===================================================================== */

const Patata = {
  CLAVE: "patata_prefs",
  DIFS: [["facil", "Fácil"], ["normal", "Normal"], ["dificil", "Difícil"]],   // solo cambia las pruebas, nunca la mecha
  SUBIDA: [15, 40],               // segundos que tarda el tic-tac en llegar a su máximo (al azar en cada mecha)
  MESETA_MAX: 30,                 // y luego aguanta al máximo entre 0 y 30 s, más a menudo poco que mucho
  ANTES: 0.06,                    // muy de vez en cuando (6 %) explota antes de llegar al máximo: el tramo lento tampoco es seguro
  // Pruebas tan rápidas que, al superarlas, piden «¡Una más!» de su misma familia antes de pasar
  CORTAS: { vf: 1, flecha: 1, vuelta: 1, gira: 1, primera: 1, mosca: 1, sobra: 1 },
  CORTAS_FACIL: { cuenta: 1, cable: 1, machaca: 1 },
  VIDAS: [1, 2, 3, 5],
  NIVELES: [["suave", "Suave"], ["normal", "Normal"], ["atrevido", "Atrevido"]],
  FAMILIAS: [["numeros", "Números"], ["trivia", "Trivia"], ["letras", "Letras"], ["reflejos", "Reflejos y dedos"], ["movimiento", "Movimiento"], ["voz", "Voz"], ["alta", "En voz alta"]],
  PESO: { trivia: 3 },            // la trivia sale más que las demás familias
  PASALA_MS: 1500,
  ALTA_MS: 2000,                  // en voz alta: «Hecho» se activa a los 2 segundos
  AVISO_PC: "Se juega con el móvil en la mano.",
  DURA: { una: "Solo ahora", ronda: "Hasta la siguiente ronda", explosion: "Hasta tu siguiente explosión" },
  COLORES: { rojo: "#c0392b", azul: "#1f5fa8", verde: "#2e8b57", amarillo: "#d4a017", naranja: "#e07b1a", morado: "#7b3fa0" },

  // ---------- Estado ----------
  fase: "prep",          // prep | mecha | quien | prenda | marcador | fin
  prefs: null,
  cfg: null,             // ajustes congelados al empezar la partida
  vidas: {},             // nombre -> vidas que le quedan
  ronda: 0,
  vigentes: [],          // prendas que duran: [{ nombre, t, dura, ronda, vida }]
  usadasPrenda: [],
  usadasQ: new Set(),    // preguntas ya vistas en esta partida
  cambios: {},           // nombre -> true si ya gastó su «Cambiar»
  prenda: null,          // { nombre, p } en pantalla
  explota: null,         // a quién le ha explotado (nombre)
  tiene: "",             // en corro: quién tiene el móvil
  mecha: null,           // { ini, fin } en milisegundos (secreto)
  reto: null, tipoActual: "", ultimoTipo: "",
  pasalaHasta: 0, flashHasta: 0, proxTic: 0, alt: false, ultT: 0,
  iv: null, encendiendo: false, ganador: "", resumen: "", apuntado: false,
  hw: { mov: false, mic: false, micDenegado: false, movDenegado: false },

  // ---------- Azar y utilidades ----------
  rand(n) { return Math.floor(Math.random() * Math.max(1, Math.floor(n))); },
  ent(a, b) { return a + this.rand(b - a + 1); },
  elegir(a) { return a[this.rand(a.length)]; },
  mezclar(a) {
    const r = a.slice();
    for (let i = r.length - 1; i > 0; i--) { const j = this.rand(i + 1); const t = r[i]; r[i] = r[j]; r[j] = t; }
    return r;
  },
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  norm(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase(); },
  nivel(dif) { return dif === "facil" ? 0 : dif === "normal" ? 1 : 2; },
  ahora() { return Date.now(); },
  ficha(n, o) {
    return typeof Jugadores !== "undefined" && Jugadores.ficha ? Jugadores.ficha(n, o) : `<span class="ficha"><span class="ficha-n">${this.esc(n)}</span></span>`;
  },
  sonar(m, a) { try { if (typeof window !== "undefined" && window.sound && window.sound[m]) window.sound[m](a); } catch (e) {} },
  vibrar(p) { try { if (typeof navigator !== "undefined" && navigator && typeof navigator.vibrate === "function") navigator.vibrate(p); } catch (e) {} },
  guardar() { try { if (typeof App !== "undefined" && App.persist) App.persist(); } catch (e) {} },
  aviso(titulo, texto) { if (typeof Dialogo !== "undefined" && Dialogo.aviso) Dialogo.aviso({ titulo, texto, arte: false }); },
  ajuste(k) { return typeof Ajustes !== "undefined" && Ajustes.get ? Ajustes.get("patata", k) : (k === "pase" ? "libre" : "con"); },
  jug() { return (typeof App !== "undefined" && App.friends ? App.friends : []).slice(0, 12); },
  raiz() { return typeof document !== "undefined" ? document.getElementById("patata-root") : null; },
  el(id) { return typeof document !== "undefined" ? document.getElementById(id) : null; },

  // ---------- Preferencias ----------
  porDefecto() {
    return { vidas: 3, dif: "normal", nivel: "normal", fams: { numeros: true, trivia: true, letras: true, reflejos: true, movimiento: true, voz: false, alta: true } };
  },
  limpiarPrefs(o) {
    const p = this.porDefecto();
    if (!o || typeof o !== "object") return p;
    if (this.VIDAS.includes(o.vidas)) p.vidas = o.vidas;
    if (this.DIFS.some(d => d[0] === o.dif)) p.dif = o.dif;
    if (this.NIVELES.some(d => d[0] === o.nivel)) p.nivel = o.nivel;
    if (o.fams && typeof o.fams === "object") {
      this.FAMILIAS.forEach(f => { if (typeof o.fams[f[0]] === "boolean") p.fams[f[0]] = o.fams[f[0]]; });
      if (!this.FAMILIAS.some(f => p.fams[f[0]])) p.fams = this.porDefecto().fams;
    }
    return p;
  },
  leerPrefs() {
    let o = null;
    try { o = JSON.parse(localStorage.getItem(this.CLAVE)); } catch (e) {}
    return this.limpiarPrefs(o);
  },
  guardarPrefs() { try { localStorage.setItem(this.CLAVE, JSON.stringify(this.prefs)); } catch (e) {} },

  // ---------- Ciclo de vida ----------
  fresh() { this.reiniciar(); },
  reiniciar() {
    this.limpiar();
    this.fase = "prep"; this.cfg = null; this.vidas = {}; this.ronda = 0; this.vigentes = []; this.usadasPrenda = [];
    this.usadasQ = new Set(); this.cambios = {}; this.prenda = null; this.explota = null; this.tiene = ""; this.mecha = null;
    this.reto = null; this.tipoActual = ""; this.ultimoTipo = ""; this.pasalaHasta = 0; this.flashHasta = 0; this.proxTic = 0;
    this.encendiendo = false; this.ganador = ""; this.resumen = ""; this.apuntado = false;
  },
  init() {
    if (!this._escucha && typeof document !== "undefined" && document.addEventListener) {
      this._escucha = true;
      document.addEventListener("visibilitychange", () => { this.alCambiarVisibilidad(); });
    }
    this.reiniciar();
    this.prefs = this.leerPrefs();
    this.pintar();
  },
  alCambiarJugadores() { if (this.fase === "prep") this.pintar(); },
  alCambiarAjustes() { if (this.fase === "prep") this.pintar(); },
  // La app sale del juego: nada puede seguir sonando, vibrando ni escuchando a escondidas
  limpiar() {
    if (this.fase === "mecha") { this.fase = "marcador"; this.ronda = Math.max(0, this.ronda - 1); this.resumen = "Se interrumpió la mecha. Nadie pierde vida."; this.reto = null; this.mecha = null; }
    this.pararReloj();
    this.cerrarMic();
    this.cerrarMovimiento();
    this.hw.mov = false; this.hw.mic = false;
  },

  // ---------- Sensores y micrófono (todo con guardas: sin sensor o sin permiso, esas pruebas no salen) ----------
  // iPhone, iPod y iPad (el iPad moderno se presenta como un Mac con pantalla táctil)
  esIOS() {
    if (typeof navigator === "undefined" || !navigator) return false;
    return /iP(hone|ad|od)/.test(String(navigator.userAgent || "")) || (/Mac/.test(String(navigator.platform || "")) && navigator.maxTouchPoints > 1);
  },
  // Se llama dentro del toque de «Encender la mecha», antes de cualquier espera: así iOS acepta pedir permiso
  pedirMovimiento() {
    if (this.hw.mov && this._alMov) return Promise.resolve(true);
    try {
      if (this.hw.movDenegado || typeof window === "undefined" || typeof DeviceMotionEvent === "undefined") return Promise.resolve(false);
      const pide = typeof DeviceMotionEvent.requestPermission === "function" ? DeviceMotionEvent.requestPermission() : Promise.resolve("granted");
      return Promise.resolve(pide).then(r => {
        if (r !== "granted") { this.hw.movDenegado = true; return false; }
        return this.sondearMovimiento();
      }).catch(() => { this.hw.movDenegado = true; return false; });
    } catch (e) { return Promise.resolve(false); }
  },
  // En un ordenador la API existe pero nunca da datos: se espera ~1 s a un dato real
  sondearMovimiento() {
    return new Promise(ok => {
      let visto = false;
      const al = ev => {
        const a = ev && ev.accelerationIncludingGravity;
        if (!a || a.x == null || a.y == null || a.z == null) return;
        const k = this.esIOS() ? -1 : 1;   // iOS da los ejes con el signo contrario
        if (!visto) { visto = true; ok(true); }
        this.sensor(a.x * k, a.y * k, a.z * k);
      };
      this._alMov = al;
      window.addEventListener("devicemotion", al);
      setTimeout(() => { if (!visto) { this.cerrarMovimiento(); ok(false); } }, 1100);
    });
  },
  cerrarMovimiento() {
    try { if (this._alMov && typeof window !== "undefined") window.removeEventListener("devicemotion", this._alMov); } catch (e) {}
    this._alMov = null;
    this.hw.mov = false;   // sin escucha no hay sensor: la próxima mecha vuelve a comprobarlo
  },
  pedirMicro() {
    try {
      if (this.hw.micDenegado || typeof navigator === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(false);
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(stream => {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) { stream.getTracks().forEach(t => t.stop()); return false; }
        const ctx = new AC();
        try { if (ctx.resume) ctx.resume(); } catch (e) {}
        const an = ctx.createAnalyser();
        an.fftSize = 1024;
        ctx.createMediaStreamSource(stream).connect(an);
        const buf = new Float32Array(an.fftSize);
        let ult = Date.now();
        const iv = setInterval(() => {
          an.getFloatTimeDomainData(buf);
          let s = 0;
          for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
          const ahora = Date.now(), dt = Math.min(200, ahora - ult);
          ult = ahora;
          this.voz(Math.min(1, Math.sqrt(s / buf.length) * 5), dt);
        }, 50);
        this._mic = { stream, ctx, iv };
        return true;
      }).catch(() => { this.hw.micDenegado = true; return false; });
    } catch (e) { return Promise.resolve(false); }
  },
  cerrarMic() {
    const m = this._mic;
    this._mic = null;
    if (!m) return;
    try { clearInterval(m.iv); } catch (e) {}
    try { m.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
    try { m.ctx.close(); } catch (e) {}
  },
  // Lo que llega de los sensores pasa a la prueba en curso, si es de su familia
  sensor(x, y, z) {
    const t = this.ahora(), dt = this._ultS ? Math.min(200, t - this._ultS) : 16;
    this._ultS = t;
    if (this.fase === "mecha" && this.reto && this.reto.fam === "movimiento" && !this.pasalaHasta) this.entrada({ k: "acel", x, y, z, dt });
  },
  voz(v, dt) {
    if (this.fase === "mecha" && this.reto && this.reto.fam === "voz" && !this.pasalaHasta) this.entrada({ k: "nivel", v, dt });
  },

  // ---------- Pantalla encendida durante la mecha ----------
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
  // Al esconderse la app la mecha se para (si no, explotaría con el móvil en el bolsillo)
  alCambiarVisibilidad() {
    if (typeof document === "undefined") return;
    if (document.visibilityState === "hidden") { this._oculto = this.ahora(); return; }
    if (this.fase === "mecha" && this._oculto && this.mecha) {
      const d = this.ahora() - this._oculto;
      this.mecha.fin += d; this.mecha.ini += d;
      if (this.pasalaHasta) this.pasalaHasta += d;
      this.ultT = this.ahora();
      if (this.iv) this.pedirPantalla();
    }
    this._oculto = 0;
  },

  // ---------- Jugadores y vidas ----------
  vivos() { return this.cfg ? this.cfg.jugadores.filter(n => this.vidas[n] > 0) : []; },
  // En corro el móvil pasa al siguiente vivo de la lista (el de la izquierda)
  siguienteDe(nombre) {
    const l = this.cfg.jugadores, v = this.vivos();
    if (!v.length) return "";
    let i = l.indexOf(nombre);
    for (let k = 0; k < l.length; k++) { i = (i + 1) % l.length; if (this.vidas[l[i]] > 0) return l[i]; }
    return v[0];
  },
  // En corro, quien empieza la mecha: el de la izquierda de quien explotó (o quien ya la tenía, si no hubo explosión)
  quienEmpieza() {
    if (!this.cfg) return "";
    if (this.explota) return this.siguienteDe(this.explota);
    return this.vidas[this.tiene] > 0 ? this.tiene : this.vivos()[0] || "";
  },
  puedeEncender() {
    return this.jug().length >= 3 && this.FAMILIAS.some(f => this.prefs.fams[f[0]]);
  },

  // ---------- Tipos disponibles y elección ----------
  tiposDisponibles(fams) {
    fams = fams || (this.cfg ? this.cfg.fams : this.prefs.fams);
    return Object.keys(this.TIPOS).filter(id => {
      const f = this.TIPOS[id].fam;
      if (!fams[f]) return false;
      if (f === "movimiento" && !this.hw.mov) return false;
      if (f === "voz" && !this.hw.mic) return false;
      return true;
    });
  },
  // Nunca el mismo tipo dos veces seguidas tras un acierto; la trivia pesa más que las demás familias
  elegirTipo(disp, ultimo) {
    let cand = disp.filter(id => id !== ultimo);
    if (!cand.length) cand = disp;
    const fams = [...new Set(cand.map(id => this.TIPOS[id].fam))];
    const total = fams.reduce((s, f) => s + (this.PESO[f] || 1), 0);
    let x = Math.random() * total, fam = fams[fams.length - 1];
    for (const f of fams) { x -= this.PESO[f] || 1; if (x < 0) { fam = f; break; } }
    return this.elegir(cand.filter(id => this.TIPOS[id].fam === fam));
  },
  // Una pregunta del banco que no se haya visto en esta partida
  dsDe(dif) { return dif === "facil" ? [1] : dif === "normal" ? [1, 2] : [2]; },
  pregunta(tipoBanco, dif) {
    const todas = PatataContenido.PREGUNTAS.filter(q => q.tipo === tipoBanco);
    const ok = this.dsDe(dif);
    let pool = todas.filter(q => ok.includes(q.d));
    if (pool.length < 8) pool = todas;
    let libres = pool.filter(q => !this.usadasQ.has(q.id));
    if (!libres.length) { pool.forEach(q => this.usadasQ.delete(q.id)); libres = pool; }
    const q = this.elegir(libres);
    this.usadasQ.add(q.id);
    return q;
  },

  // ---------- Mecha ----------
  // La misma mecha en todas las dificultades. El tic-tac se acelera durante la «subida» (15–40 s al azar)
  // y después se queda a toda velocidad una «meseta» al azar hasta explotar: a veces casi nada, a veces mucho.
  // Así un tic-tac rápido dice «lleva un rato encendida», no «está a punto de estallar».
  tiemposMecha() {
    const sub = this.SUBIDA[0] + Math.random() * (this.SUBIDA[1] - this.SUBIDA[0]);
    if (Math.random() < this.ANTES) return { sub, total: Math.max(8, sub * (0.4 + 0.55 * Math.random())) };
    const meseta = this.MESETA_MAX * Math.pow(Math.random(), 2);
    return { sub, total: sub + meseta };
  },
  // Quien pulsa «Encender la mecha» o «Otra mecha»: aquí se piden los permisos, dentro del gesto
  encender() {
    if (this.encendiendo) return Promise.resolve(false);
    if (this.fase === "prep") {
      if (!this.puedeEncender()) return Promise.resolve(false);
      this.sonar("playClick");
      this.guardarPrefs();
      this.cfg = {
        vidas: this.prefs.vidas, dif: this.prefs.dif, nivel: this.prefs.nivel, fams: Object.assign({}, this.prefs.fams),
        jugadores: this.jug(), pase: this.ajuste("pase") === "corro" ? "corro" : "libre", prendas: this.ajuste("prendas") === "sin" ? "sin" : "con"
      };
      this.vidas = {}; this.cfg.jugadores.forEach(n => { this.vidas[n] = this.cfg.vidas; });
      this.ronda = 0; this.vigentes = []; this.usadasPrenda = []; this.usadasQ = new Set(); this.cambios = {}; this.apuntado = false; this.ganador = "";
      this.tiene = this.elegir(this.cfg.jugadores);
    } else if (this.fase === "marcador") {
      this.sonar("playClick");
      if (this.cfg.pase === "corro") this.tiene = this.siguienteDe(this.tiene);   // empieza quien está a la izquierda de a quien le explotó
    } else return Promise.resolve(false);
    const f = this.cfg.fams;
    const pm = f.movimiento ? this.pedirMovimiento() : Promise.resolve(false);
    const pv = f.voz ? this.pedirMicro() : Promise.resolve(false);
    this.encendiendo = true;
    this.pintar();
    return Promise.all([pm, pv]).then(([mov, mic]) => {
      this.hw.mov = !!mov; this.hw.mic = !!mic;
      this.encendiendo = false;
      if (!this.tiposDisponibles().length) {
        this.cerrarMic();
        this.aviso("No hay pruebas posibles", "Con lo marcado y los permisos que hay, no sale ninguna prueba. Marca otra familia.");
        this.fase = this.ronda ? "marcador" : "prep";
        this.pintar();
        return false;
      }
      this.arrancarMecha();
      return true;
    });
  },
  arrancarMecha() {
    const t = this.ahora();
    this.ronda++;
    const tm = this.tiemposMecha();
    this.mecha = { ini: t, fin: t + tm.total * 1000, sub: tm.sub * 1000 };
    this.fase = "mecha";
    if (this.cfg.pase === "corro") this.tiene = this.quienEmpieza();   // nunca un frito con el móvil
    this.explota = null; this.prenda = null; this.resumen = "";
    this.pasalaHasta = 0; this.flashHasta = 0; this.proxTic = 0; this.alt = false; this.ultT = t;
    this.ultimoTipo = ""; this.tipoActual = ""; this.reto = null; this.unaMas = false;
    this.pintarBomba();
    this.nuevaPrueba(false);
    this.iniciarReloj();
    this.guardar();
  },
  iniciarReloj() {
    this.pararReloj();
    this.iv = setInterval(() => this.tic(), 50);
    this.pedirPantalla();
  },
  pararReloj() { if (this.iv) { clearInterval(this.iv); this.iv = null; } this.soltarPantalla(); },
  // El tic-tac se acelera con el tiempo que LLEVA encendida (no con el que le queda) y se queda al máximo
  // tras la subida; solo se oye, no se enseña ninguna cuenta atrás
  ticTac(t) {
    if (t < this.proxTic) return;
    const f = Math.max(0, Math.min(1, (t - this.mecha.ini) / (this.mecha.sub || 1)));
    const cada = 1000 - 830 * f;
    this.alt = !this.alt;
    this.sonar("playTictac", this.alt);
    this.vibrar(12 + Math.round(f * 40));
    this.proxTic = t + cada;
  },
  tic() {
    if (this.fase !== "mecha" || !this.mecha) return;
    const t = this.ahora();
    if (t >= this.mecha.fin) return this.explotar();
    this.ticTac(t);
    if (this.flashHasta && t >= this.flashHasta) { this.flashHasta = 0; this.flash(""); }
    if (this.pasalaHasta) {
      if (t >= this.pasalaHasta) { this.pasalaHasta = 0; this.ultT = t; this.nuevaPrueba(false); }
      return;
    }
    const r = this.reto;
    if (!r) return;
    const dt = Math.max(0, Math.min(100, t - this.ultT));
    this.ultT = t;
    const res = r.tic ? r.tic(dt) : null;
    if (res) return this.resolver(res);
    this.actualizar();
  },

  // ---------- Pruebas ----------
  nuevaPrueba(mismoTipo) {
    const disp = this.tiposDisponibles();
    if (!disp.length) return;
    let id;
    if (mismoTipo && this.tipoActual && disp.includes(this.tipoActual)) id = this.tipoActual;
    else id = this.elegirTipo(disp, this.ultimoTipo);
    this.crearReto(id);
  },
  crearReto(id) {
    this.tipoActual = id;
    this.reto = this.TIPOS[id].gen(this.cfg.dif);
    this.reto.id = id;
    this.reto.fam = this.TIPOS[id].fam;
    this.ultT = this.ahora();
    this.pintarPrueba();
  },
  // Todo lo que hace el jugador (toques, gestos, sensores, voz) entra por aquí
  entrada(e) {
    if (this.fase !== "mecha" || !this.reto || this.pasalaHasta) return null;
    const res = this.reto.evento(e);
    return this.resolver(res);
  },
  resolver(res) {
    if (res === "ok") this.acierto();
    else if (res === "mal") this.fallo();
    else if (this.reto && this.reto.repinta) this.pintarPrueba();
    else this.actualizar();
    return res || null;
  },
  esCorta(id) { return !!(this.CORTAS[id] || (this.cfg.dif === "facil" && this.CORTAS_FACIL[id])); },
  // Para «¡Una más!»: otra de la misma familia, mejor otra corta y nunca la misma (girar → dar la vuelta)
  tipoUnaMas() {
    const fam = this.TIPOS[this.tipoActual] && this.TIPOS[this.tipoActual].fam;
    const misma = this.tiposDisponibles().filter(id => id !== this.tipoActual && this.TIPOS[id].fam === fam);
    const cortas = misma.filter(id => this.esCorta(id));
    return (cortas.length ? this.elegir(cortas) : misma.length ? this.elegir(misma) : "") || "";
  },
  acierto() {
    this.sonar("playBip");
    this.vibrar(25);
    this.flash("ok", 350);
    this.ultimoTipo = this.tipoActual;
    if (!this.unaMas && this.esCorta(this.tipoActual)) {
      const otro = this.tipoUnaMas();
      if (otro) { this.unaMas = true; this.crearReto(otro); return; }
    }
    this.unaMas = false;
    if (this.cfg.pase === "corro") this.tiene = this.siguienteDe(this.tiene);
    this.pasalaHasta = this.ahora() + this.PASALA_MS;
    this.reto = null;
    this.pintarPasala();
  },
  // Fallo: otra del mismo tipo, y el tiempo sigue corriendo
  fallo() {
    this.sonar("playZumbido");
    this.vibrar([60, 40, 60]);
    this.flash("mal", 450);
    this.nuevaPrueba(true);
  },
  flash(c, ms) {
    this.flashHasta = c && ms ? this.ahora() + ms : 0;
    const b = this.el("pt-bomba");
    if (b && b.classList) { b.classList.remove("ok", "mal"); if (c) b.classList.add(c); }
  },
  actualizar() {
    const r = this.reto, el = this.el("pt-prueba");
    if (r && r.actualiza && el && el.querySelector) r.actualiza(el);
  },

  // ---------- Explosión, prenda y marcador ----------
  explotar() {
    if (this.fase !== "mecha") return;
    this.pararReloj();
    this.cerrarMic();
    this.flash("");
    this.reto = null; this.pasalaHasta = 0; this.mecha = null;
    this.fase = "quien";
    this.sonar("playEstallido");
    this.vibrar([500, 120, 400]);
    this.pintar();
    this.guardar();
  },
  // El grupo marca a quién le ha explotado
  marcar(nombre) {
    if (this.fase !== "quien" || !(this.vidas[nombre] > 0)) return;
    this.sonar("playClick");
    const R = this.ronda;
    // Terminan las prendas «hasta la siguiente ronda» de rondas anteriores y las «hasta tu siguiente explosión» de quien explota
    this.vigentes = this.vigentes.filter(v => !((v.dura === "ronda" && v.ronda < R) || (v.dura === "explosion" && v.nombre === nombre && v.ronda < R)));
    this.vidas[nombre]--;
    this.explota = nombre;
    this.tiene = nombre;
    if (this.vidas[nombre] <= 0) this.vigentes = this.vigentes.filter(v => v.nombre !== nombre);
    if (this.cfg.prendas === "con") {
      this.prenda = { nombre, p: this.elegirPrenda(nombre) };
      this.fase = "prenda";
      this.pintar();
      this.guardar();
    } else this.tras();
  },
  elegirPrenda(nombre, evita) {
    const niv = ["suave", "normal", "atrevido"], tope = niv.indexOf(this.cfg.nivel);
    const fuera = !(this.vidas[nombre] > 0);
    const todas = PatataContenido.PRENDAS.map((p, i) => ({ p, i })).filter(x => niv.indexOf(x.p.nivel) <= tope && (!fuera || x.p.dura === "una"));
    let libres = todas.filter(x => !this.usadasPrenda.includes(x.i) && x.i !== evita);
    if (!libres.length) {
      this.usadasPrenda = this.usadasPrenda.filter(i => !todas.some(x => x.i === i));
      libres = todas.filter(x => x.i !== evita);
    }
    const x = this.elegir(libres);
    this.usadasPrenda.push(x.i);
    return x.i;
  },
  cambiar() {
    if (this.fase !== "prenda" || !this.prenda || this.cambios[this.prenda.nombre]) return;
    this.sonar("playClick");
    this.cambios[this.prenda.nombre] = true;
    this.prenda.p = this.elegirPrenda(this.prenda.nombre, this.prenda.p);
    this.pintar();
    this.guardar();
  },
  cumplida() {
    if (this.fase !== "prenda" || !this.prenda) return;
    this.sonar("playClick");
    const p = PatataContenido.PRENDAS[this.prenda.p];
    if (p.dura !== "una" && this.vidas[this.prenda.nombre] > 0) this.vigentes.push({ nombre: this.prenda.nombre, t: p.t, dura: p.dura, ronda: this.ronda, vida: !!p.vida });
    this.prenda = null;
    this.tras();
  },
  // Tras la explosión (y la prenda): o queda uno, o otra mecha
  tras() {
    if (this.vivos().length <= 1) return this.acabar();
    this.fase = "marcador";
    this.pintar();
    this.guardar();
  },
  // «No puedes reírte; si te ríes, pierdes otra vida»
  perderVida(nombre) {
    if (this.fase !== "marcador" || !(this.vidas[nombre] > 0)) return;
    this.sonar("playBuzzer");
    this.vidas[nombre]--;
    if (this.vidas[nombre] <= 0) this.vigentes = this.vigentes.filter(v => v.nombre !== nombre);
    if (this.vivos().length <= 1) return this.acabar();
    this.pintar();
    this.guardar();
  },
  acabar() {
    this.fase = "fin";
    this.ganador = this.vivos()[0] || this.explota || "";
    const v = this.vidas[this.ganador] || 0;
    this.pintar();
    if (!this.apuntado) {
      this.apuntado = true;
      try { if (typeof Liga !== "undefined" && Liga.award) Liga.award("patata", [this.ganador], 1, `Gana con ${v} vida${v === 1 ? "" : "s"}`); } catch (e) {}
    }
    this.sonar("playFanfare");
    this.guardar();
  },
  otraPartida() {
    if (!this.cfg) return this.init();
    this.sonar("playClick");
    this.reiniciar();
    this.prefs = this.leerPrefs();
    return this.encenderConPrefs();
  },
  encenderConPrefs() { this.fase = "prep"; this.pintar(); return this.encender(); },
  cambiarAjustes() {
    this.sonar("playClick");
    this.reiniciar();
    this.prefs = this.leerPrefs();
    this.pintar();
    this.guardar();
  },

  // ---------- Preparación ----------
  setPref(k, v) { this.sonar("playClick"); this.prefs[k] = v; this.guardarPrefs(); this.pintar(); },
  alternarFamilia(f) {
    this.sonar("playClick");
    const on = !this.prefs.fams[f];
    if (!on && this.FAMILIAS.filter(x => this.prefs.fams[x[0]]).length <= 1) return;   // al menos una
    this.prefs.fams[f] = on;
    this.guardarPrefs(); this.pintar();
  },

  // ---------- Partida a medias ----------
  snapshot() {
    if (!this.cfg || this.fase === "prep" || this.fase === "fin") return null;
    return {
      fase: this.fase, cfg: this.cfg, vidas: this.vidas, ronda: this.ronda, vigentes: this.vigentes, usadasPrenda: this.usadasPrenda,
      usadasQ: [...this.usadasQ], cambios: this.cambios, prenda: this.prenda, explota: this.explota, tiene: this.tiene, resumen: this.resumen
    };
  },
  // En medio de una mecha no se sabe cuánto quedaba: se repite sin quitar vida a nadie
  restore(s) {
    this.reiniciar();
    this.prefs = this.leerPrefs();
    this.cfg = s.cfg; this.vidas = s.vidas; this.ronda = s.ronda || 0; this.vigentes = s.vigentes || []; this.usadasPrenda = s.usadasPrenda || [];
    this.usadasQ = new Set(s.usadasQ || []); this.cambios = s.cambios || {}; this.prenda = s.prenda || null; this.explota = s.explota || null;
    this.tiene = s.tiene || ""; this.resumen = s.resumen || "";
    if (s.fase === "mecha") {
      this.ronda = Math.max(0, this.ronda - 1);
      this.fase = "marcador";
      this.resumen = "Se interrumpió la mecha. Nadie pierde vida: encended otra.";
    } else if (s.fase === "prenda" && this.prenda) this.fase = "prenda";
    else if (s.fase === "quien") this.fase = "quien";
    else this.fase = "marcador";
    this.pintar();
  }
};

// ---------------------------------------------------------------------
// Pantallas
// ---------------------------------------------------------------------
Object.assign(Patata, {
  chip(txt, on, accion, dis) {
    return `<button type="button" class="hub-chip${on ? " on" : ""}" aria-pressed="${on}" ${dis ? "disabled" : ""} onclick="${accion}">${txt}</button>`;
  },
  corazon(on) {
    return `<svg class="pt-corazon ${on ? "on" : "off"}" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 34C5 24 6 10 14 9c3-.5 5 1.5 6 4 1-2.5 3-4.5 6-4 8 1 9 15-6 25z"/></svg>`;
  },
  corazones(n, total) {
    return `<span class="pt-corazones" role="img" aria-label="${n} de ${total} vidas">${Array.from({ length: total }, (_, i) => this.corazon(i < n)).join("")}</span>`;
  },
  // La bomba: cuerpo, tapa y una mecha de largo fijo con una chispa que chisporrotea (nunca se acorta: no enseña el tiempo)
  bombaSvg() {
    return `<svg class="pt-bomba-dib" viewBox="0 0 120 120" aria-hidden="true">
      <circle class="pt-b-cuerpo" cx="56" cy="74" r="38"/>
      <path class="pt-b-brillo" d="M36 58c4-9 12-13 21-13" fill="none"/>
      <rect class="pt-b-tapa" x="45" y="30" width="23" height="13" rx="3"/>
      <path class="pt-b-mecha" d="M62 30c2-11 12-14 19-22" fill="none"/>
      <g transform="translate(84 6)"><g class="pt-chispa"><path d="M0-9V9M-9 0H9M-6.4-6.4 6.4 6.4M6.4-6.4-6.4 6.4"/></g></g>
    </svg>`;
  },
  estallidoSvg() {
    const p = [];
    for (let i = 0; i < 32; i++) {
      const a = (Math.PI * 2 * i) / 32, r = i % 2 ? 34 : 58 + (i % 4 === 0 ? 8 : 0);
      p.push((100 + Math.cos(a) * r * 1.25).toFixed(1) + "," + (62 + Math.sin(a) * r).toFixed(1));
    }
    return `<svg class="pt-estallido" viewBox="0 0 200 124" aria-hidden="true"><polygon points="${p.join(" ")}"/></svg>`;
  },

  pintar() {
    const root = this.raiz();
    if (!root) return;
    let h;
    if (this.fase === "mecha") return;
    if (this.fase === "quien") h = this.quienHtml();
    else if (this.fase === "prenda") h = this.prendaHtml();
    else if (this.fase === "marcador") h = this.marcadorHtml();
    else if (this.fase === "fin") h = this.finHtml();
    else h = this.prepHtml();
    root.innerHTML = h;
    if (this.fase === "fin" && typeof App !== "undefined" && App.stamp) {
      const st = this.el("pt-sello");
      if (st) App.stamp(st, "¡Ganador!", { tone: "ok" });
    }
  },

  prepHtml() {
    const p = this.prefs, n = this.jug(), sin = this.ajuste("prendas") === "sin";
    const pocos = n.length < 3;
    return `<div class="pt pt-prep" data-fase="prep">
      <div class="pt-col">
        <p class="stage-kicker">Vidas</p>
        <div class="tab-chips pt-chips" role="group" aria-label="Vidas">${this.VIDAS.map(v => this.chip(String(v), p.vidas === v, `Patata.setPref('vidas',${v})`)).join("")}</div>
        <p class="stage-kicker">Dificultad</p>
        <div class="tab-chips pt-chips" role="group" aria-label="Dificultad">${this.DIFS.map(d => this.chip(d[1], p.dif === d[0], `Patata.setPref('dif','${d[0]}')`)).join("")}</div>
        <p class="stage-kicker">Pruebas que pueden salir</p>
        <div class="tab-chips pt-chips" role="group" aria-label="Pruebas que pueden salir">${this.FAMILIAS.map(f => this.chip(f[0] === "voz" ? "Voz (micrófono)" : f[1], !!p.fams[f[0]], `Patata.alternarFamilia('${f[0]}')`)).join("")}</div>
        <p class="pt-nota">Movimiento pide permiso al encender la mecha en iPhone. Voz usa el micrófono solo mientras dura la mecha.</p>
        <p class="stage-kicker">Prendas</p>
        ${sin
          ? `<p class="pt-nota">Jugáis sin prendas (se cambia en Ajustes): solo cuentan las vidas.</p>`
          : `<div class="tab-chips pt-chips" role="group" aria-label="Nivel de prendas">${this.NIVELES.map(d => this.chip(d[1], p.nivel === d[0], `Patata.setPref('nivel','${d[0]}')`)).join("")}</div>
             <p class="pt-nota">${p.nivel === "suave" ? "Suave: vale con niños." : p.nivel === "normal" ? "Normal: incluye también las suaves." : "Atrevido: algo de vergüenza ligera; incluye las demás."}</p>`}
      </div>
      <div class="pt-col pt-lado">
        <p class="stage-kicker">Juegan</p>
        ${pocos ? `<p class="tab-intro">Hacen falta al menos 3 jugadores. Añádelos en Ajustes.</p>`
          : `<div class="pt-jugs">${n.map(x => this.ficha(x, { tam: "m" })).join("")}</div>`}
        <p class="pt-pc-aviso">${this.AVISO_PC}</p>
        <button type="button" class="btn btn-primary pt-boton" ${this.puedeEncender() && !this.encendiendo ? "" : "disabled"} onclick="Patata.encender()">${this.encendiendo ? "Preparando…" : "Encender la mecha"}</button>
        <button type="button" class="link-btn pt-ajuste" onclick="Ajustes.open('patata')">Pasar: ${this.ajuste("pase") === "corro" ? "en corro" : "a quien quieras"} · cambiar en Ajustes</button>
        ${typeof Liga !== "undefined" && Liga.podioHtml ? Liga.podioHtml("patata") : ""}
      </div>
    </div>`;
  },

  // Pantalla completa durante la mecha: la prueba cambia dentro de #pt-prueba
  pintarBomba() {
    const root = this.raiz();
    if (!root) return;
    root.innerHTML = `<div class="pt-bomba" id="pt-bomba" data-fase="mecha">
      <div class="pt-cabeza">${this.bombaSvg()}${this.cfg.pase === "corro" ? `<div class="pt-tiene" id="pt-tiene"></div>` : ""}</div>
      <p class="pt-pc-aviso">${this.AVISO_PC}</p>
      <div class="pt-prueba" id="pt-prueba"></div>
    </div>`;
    this.pintarTiene();
    this.enlazar(this.el("pt-prueba"));
  },
  pintarTiene() {
    const t = this.el("pt-tiene");
    if (t && this.cfg && this.cfg.pase === "corro") t.innerHTML = `<span class="pt-tiene-t">La tiene</span>${this.ficha(this.tiene, { tam: "s" })}`;
  },
  pintarPrueba() {
    const el = this.el("pt-prueba"), r = this.reto;
    if (!el || !r) return;
    el.innerHTML = (this.unaMas ? `<p class="pt-unamas">¡Una más!</p>` : "") + r.html();
    this.pintarTiene();
    if (r.actualiza && el.querySelector) r.actualiza(el);
  },
  pintarPasala() {
    const el = this.el("pt-prueba");
    if (!el) return;
    el.innerHTML = `<div class="pt-pasala"><p class="pt-pasala-t">¡Pásala!</p>${this.cfg.pase === "corro" ? `<p class="pt-pasala-p">Para ${this.esc(this.tiene)}</p>` : ""}</div>`;
    this.pintarTiene();
  },

  quienHtml() {
    const corro = this.cfg.pase === "corro", prop = corro ? this.tiene : "";
    return `<div class="pt pt-quien" data-fase="quien">
      <div class="pt-llamas">${this.estallidoSvg()}</div>
      <h2 class="pt-bum">¡BUM!</h2>
      <p class="pt-quien-p">¿A quién le ha explotado?${corro ? " Le tocaba a quien sale marcado, pero decidís vosotros." : ""}</p>
      <div class="pt-vivos">${this.vivos().map(n => `<button type="button" class="pt-vivo${n === prop ? " propuesto" : ""}" onclick="Patata.marcar(${this.esc(JSON.stringify(n))})" aria-label="${this.esc(n)}">${this.ficha(n, { tam: "l" })}${n === prop ? `<span class="pt-le-tocaba">Le tocaba</span>` : ""}</button>`).join("")}</div>
    </div>`;
  },

  prendaHtml() {
    const pr = this.prenda, p = PatataContenido.PRENDAS[pr.p], n = pr.nombre;
    const gastado = !!this.cambios[n];
    return `<div class="pt pt-prenda" data-fase="prenda">
      <div class="pt-prenda-c">
        ${this.ficha(n, { tam: "xl", sinNombre: true })}
        <p class="stage-kicker">Prenda para ${this.esc(n)}${this.vidas[n] <= 0 ? " · ya está frito" : ""}</p>
        <p class="pt-prenda-t">${this.esc(p.t)}</p>
        <div class="pt-etiquetas"><span class="tag tag-soft">${this.DURA[p.dura]}</span><span class="tag tag-soft">${this.NIVELES.find(x => x[0] === p.nivel)[1]}</span></div>
        <button type="button" class="btn btn-primary pt-boton" onclick="Patata.cumplida()">Cumplida</button>
        <button type="button" class="btn btn-secondary pt-boton" ${gastado ? "disabled" : ""} onclick="Patata.cambiar()">${gastado ? "Ya has cambiado una" : "Cambiar"}</button>
      </div>
    </div>`;
  },

  marcadorHtml() {
    const c = this.cfg, quien = this.explota;
    const titulo = this.resumen || (quien ? `${this.esc(quien)} pierde una vida` : "Marcador");
    const vig = this.vigentes;
    const sig = c.pase === "corro" && this.vivos().length ? `Empieza ${this.esc(this.quienEmpieza())}` : "";
    return `<div class="pt pt-marc" data-fase="marcador">
      <p class="stage-kicker">Ronda ${this.ronda}</p>
      <h2 class="pt-marc-t">${this.resumen ? this.esc(this.resumen) : titulo}</h2>
      <ul class="pt-lista">${c.jugadores.map(n => {
        const v = this.vidas[n];
        return `<li class="pt-jug${v > 0 ? "" : " frito"}">${this.ficha(n, { tam: "m" })}${this.corazones(v, c.vidas)}${v > 0 ? "" : `<span class="pt-frito">Frito</span>`}</li>`;
      }).join("")}</ul>
      ${vig.length ? `<p class="stage-kicker">En vigor</p><ul class="pt-vigor">${vig.map((x, i) => `<li><strong>${this.esc(x.nombre)}:</strong> ${this.esc(x.t)} <em>(${this.DURA[x.dura].toLowerCase()})</em>${x.vida ? ` <button type="button" class="link-btn" onclick="Patata.perderVida(${this.esc(JSON.stringify(x.nombre))})">Se ha reído: pierde una vida</button>` : ""}</li>`).join("")}</ul>` : ""}
      ${sig ? `<p class="pt-nota">${sig}</p>` : ""}
      <button type="button" class="btn btn-primary pt-boton" ${this.encendiendo ? "disabled" : ""} onclick="Patata.encender()">${this.encendiendo ? "Preparando…" : "Otra mecha"}</button>
      <p class="pt-pc-aviso">${this.AVISO_PC}</p>
    </div>`;
  },

  finHtml() {
    const g = this.ganador, v = this.vidas[g] || 0;
    return `<div class="pt pt-fin" data-fase="fin">
      <div class="pt-fin-c">
        <div id="pt-sello" class="verdict-stamp"></div>
        ${this.ficha(g, { tam: "xl", sinNombre: true })}
        <h2 class="pt-fin-t">Gana ${this.esc(g)}</h2>
        <p class="pt-fin-p">Se queda con ${v} vida${v === 1 ? "" : "s"}.</p>
        <ul class="pt-lista">${this.cfg.jugadores.map(n => `<li class="pt-jug${this.vidas[n] > 0 ? "" : " frito"}">${this.ficha(n, { tam: "s" })}${this.corazones(this.vidas[n], this.cfg.vidas)}</li>`).join("")}</ul>
        <button type="button" class="btn btn-primary pt-boton" onclick="Patata.otraPartida()">Otra partida</button>
        <button type="button" class="btn btn-secondary pt-boton" onclick="Patata.cambiarAjustes()">Cambiar ajustes</button>
      </div>
    </div>`;
  },

  // Escuchas de la zona de la prueba (una vez por pantalla de mecha): toques, gestos con el dedo y deslizar
  enlazar(el) {
    if (!el || !el.addEventListener) return;
    const num = v => (v === undefined ? undefined : v !== "" && !isNaN(v) ? Number(v) : v);
    const dato = t => (t && t.closest ? t.closest("[data-k]") : null);
    const rel = (ev, z) => { const r = z.getBoundingClientRect(); return { x: ((ev.clientX - r.left) / r.width) * 100, y: ((ev.clientY - r.top) / r.height) * 100 }; };
    el.addEventListener("click", ev => {
      const b = dato(ev.target);
      if (!b || b.disabled || b.dataset.pd) return;
      this.entrada({ k: b.dataset.k, v: num(b.dataset.v) });
    });
    el.addEventListener("pointerdown", ev => {
      const b = dato(ev.target);
      if (b && b.dataset.pd) { ev.preventDefault(); this.entrada({ k: b.dataset.k, v: num(b.dataset.v) }); return; }
      const z = ev.target && ev.target.closest ? ev.target.closest("[data-ptr]") : null;
      if (!z) return;
      this._z = z; this._d = { x: ev.clientX, y: ev.clientY };
      try { z.setPointerCapture(ev.pointerId); } catch (e) {}
      if (z.dataset.ptr === "dedo") this.entrada(Object.assign({ k: "dedo", f: "abajo" }, rel(ev, z)));
      else if (z.dataset.ptr === "fondo") this.entrada({ k: "fondo" });
    });
    el.addEventListener("pointermove", ev => {
      const z = this._z;
      if (z && z.dataset.ptr === "dedo") this.entrada(Object.assign({ k: "dedo", f: "mueve" }, rel(ev, z)));
    });
    const fin = ev => {
      const z = this._z, d = this._d;
      this._z = null; this._d = null;
      if (!z) return;
      if (z.dataset.ptr === "dedo") this.entrada({ k: "dedo", f: "arriba" });
      else if (z.dataset.ptr === "swipe" && d && ev.type === "pointerup") {
        const dx = ev.clientX - d.x, dy = ev.clientY - d.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) >= 40) this.entrada({ k: "swipe", v: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "der" : "izq") : (dy > 0 ? "aba" : "arr") });
      }
    };
    el.addEventListener("pointerup", fin);
    el.addEventListener("pointercancel", fin);
  }
});

// ---------------------------------------------------------------------
// Fábricas de pruebas
// ---------------------------------------------------------------------
Object.assign(Patata, {
  esVocal(c) { return /^[AEIOU]$/.test(this.norm(c)); },

  // Dibujos de tinta sencillos (caja de 40 × 40). Los usan «Cuenta los dibujos», «La que sobra» y «Parejas».
  FORMAS: {
    patata: `<path d="M7 22c-2-8 5-14 14-13 9 1 13 8 10 15-3 7-12 9-18 6-4-2-5-5-6-8z"/><circle class="f" cx="16" cy="18" r="1.4"/><circle class="f" cx="24" cy="23" r="1.4"/><path d="M18 28h3"/>`,
    estrella: `<path d="m20 5 4.6 10.5 11.4 1-8.7 7.5 2.7 11L20 29l-10 6 2.7-11L4 16.5l11.4-1z"/>`,
    luna: `<path d="M26 6a14 14 0 1 0 8 22A12 12 0 0 1 26 6z"/>`,
    hoja: `<path d="M8 32C8 14 18 7 33 7c0 15-7 25-25 25z"/><path d="M8 32 22 18"/>`,
    corazon: `<path d="M20 34C5 24 6 10 14 9c3-.5 5 1.5 6 4 1-2.5 3-4.5 6-4 8 1 9 15-6 25z"/>`,
    gota: `<path d="M20 5C13 15 9 21 9 26a11 11 0 0 0 22 0c0-5-4-11-11-21z"/>`,
    rayo: `<path d="M23 4 9 23h9l-3 13 16-21h-9z"/>`,
    casa: `<path d="M6 19 20 6l14 13"/><path d="M10 17v17h20V17"/><path d="M17 34V24h6v10"/>`,
    ancla: `<circle cx="20" cy="9" r="3"/><path d="M20 12v22M12 18h16M8 26c1 6 6 9 12 9s11-3 12-9"/>`,
    llave: `<circle cx="12" cy="14" r="6"/><path d="M17 18 33 34M27 28l4-4M31 32l3-3"/>`,
    nube: `<path d="M11 30a7 7 0 0 1-1-14 9 9 0 0 1 17-2 7 7 0 0 1 3 16z"/>`,
    flor: `<circle cx="20" cy="20" r="4"/><circle cx="20" cy="10" r="5"/><circle cx="30" cy="20" r="5"/><circle cx="20" cy="30" r="5"/><circle cx="10" cy="20" r="5"/>`
  },
  ASIMETRICAS: ["rayo", "llave", "hoja", "luna"],
  forma(id, cls) { return `<svg viewBox="0 0 40 40" class="pt-sv${cls ? " " + cls : ""}" aria-hidden="true">${this.FORMAS[id]}</svg>`; },
  // n posiciones distintas en una cuadrícula (cada una con un pequeño desvío)
  celdas(n, cols, rows) {
    return this.mezclar([...Array(cols * rows).keys()]).slice(0, n).map(i => ({
      x: 10 + ((i % cols) + 0.5) * (80 / cols) + (Math.random() - 0.5) * 4,
      y: 10 + (Math.floor(i / cols) + 0.5) * (80 / rows) + (Math.random() - 0.5) * 4
    }));
  },
  itemsHtml(items) {
    return items.map(it => `<button type="button" class="pt-it${it.cls ? " " + it.cls : ""}${it.hecho ? " hecho" : ""}" data-k="toca" data-v="${it.id}" data-pd="1" aria-label="${this.esc(it.aria || String(it.id))}" style="left:${it.x}%;top:${it.y}%">${it.html === undefined ? it.id : it.html}</button>`).join("");
  },
  // Pone cada botón de la zona en su sitio (para pruebas que se mueven)
  posItems(el, items) {
    if (!el || !el.querySelectorAll) return;
    const bs = el.querySelectorAll(".pt-it");
    for (let i = 0; i < bs.length; i++) {
      const b = bs[i], it = items.find(x => String(x.id) === String(b.dataset.v));
      if (!it) continue;
      b.style.left = it.x + "%"; b.style.top = it.y + "%";
      if (b.classList) b.classList.toggle("hecho", !!it.hecho);
    }
  },
  // Distancia de un punto a un tramo y dónde cae (0..1)
  distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2)) : 0;
    return { d: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t };
  },
  // Distancia a una línea quebrada y a qué altura de su longitud cae el punto más cercano
  proyPol(pts, x, y, cerrada) {
    let mejor = { d: Infinity, along: 0 }, acum = 0;
    const n = cerrada ? pts.length : pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b.x - a.x, b.y - a.y);
      const s = this.distSeg(x, y, a.x, a.y, b.x, b.y);
      if (s.d < mejor.d) mejor = { d: s.d, along: acum + s.t * l };
      acum += l;
    }
    return mejor;
  },

  // ---------- Base común ----------
  // t: tiempo que lleva la prueba (ms); limite: tiempo máximo antes de darla por fallada (0 = sin límite)
  base(tipo, o) {
    return Object.assign({
      tipo, t: 0, limite: 0,
      tic(dt) { this.t += dt; return this.limite && this.t > this.limite ? "mal" : null; }
    }, o);
  },

  // Botones grandes: trivia, cables, letra que falta, chispas, la que sobra…
  opciones(tipo, o) {
    const P = this;
    const r = this.base(tipo, { kind: "opc", enun: o.enun, enunCss: o.enunCss || "", sub: o.sub || "", previo: o.previo || "", ops: o.ops, c: o.c, estilo: o.estilo || "", qid: o.qid, repinta: false });
    r.evento = function (e) { return e.k === "opc" ? (e.v === this.c ? "ok" : "mal") : null; };
    r.buena = function () { return this.evento({ k: "opc", v: this.c }); };
    r.mala = function () { return this.evento({ k: "opc", v: (this.c + 1) % this.ops.length }); };
    r.html = function () {
      return `<p class="pt-enun"${this.enunCss ? ` style="${this.enunCss}"` : ""}>${P.esc(this.enun)}</p>${this.sub ? `<p class="pt-sub">${P.esc(this.sub)}</p>` : ""}${this.previo}` +
        `<div class="pt-ops pt-ops-${this.ops.length}${this.estilo ? " pt-" + this.estilo : ""}">${this.ops.map((x, i) => `<button type="button" class="pt-op" data-k="opc" data-v="${i}"${x.aria ? ` aria-label="${P.esc(x.aria)}"` : ""}>${x.html !== undefined ? x.html : P.esc(x.t)}</button>`).join("")}</div>`;
    };
    return r;
  },
  // Opciones de texto de una pregunta del banco, barajadas (o en su orden si fijo)
  opcionesDe(tipo, q, fijo) {
    let ops = q.o.map((t, i) => ({ t, ok: i === q.c }));
    if (!fijo) ops = this.mezclar(ops);
    return this.opciones(tipo, { enun: q.t, ops, c: ops.findIndex(x => x.ok), qid: q.id });
  },

  // Teclado propio de tinta (nunca el del móvil). Acepta solo al teclear el número correcto; «Aceptar» comprueba lo escrito.
  teclado(tipo, o) {
    const P = this, sol = String(o.sol);
    const r = this.base(tipo, { kind: "tec", enun: o.enun, expr: o.expr || "", exprHtml: o.exprHtml || "", sol, buf: "", ver: o.ver || 0, revuelto: !!o.revuelto, repinta: false });
    if (o.revuelto) { const d = this.mezclar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); r.teclas = d.slice(0, 9).concat(["b", d[9], "a"]); }
    else r.teclas = [1, 2, 3, 4, 5, 6, 7, 8, 9, "b", 0, "a"];
    r.viendo = function () { return this.ver > 0 && this.t < this.ver; };
    r.evento = function (e) {
      if (this.viendo()) return null;
      if (e.k === "tec") { if (this.buf.length < Math.max(6, this.sol.length + 1)) this.buf += String(e.v); return this.buf === this.sol ? "ok" : null; }
      if (e.k === "borra") { this.buf = this.buf.slice(0, -1); return null; }
      if (e.k === "acepta") return !this.buf ? null : this.buf === this.sol ? "ok" : "mal";
      return null;
    };
    r.buena = function () { if (this.ver) this.t = this.ver; this.buf = ""; let x = null; for (const ch of this.sol) x = this.evento({ k: "tec", v: ch }); return x; };
    r.mala = function () { if (this.ver) this.t = this.ver; this.buf = ""; this.evento({ k: "tec", v: (Number(this.sol[0]) + 1) % 10 }); return this.evento({ k: "acepta" }); };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p>` +
        (this.exprHtml ? `<div class="pt-expr pt-expr-dib" id="pt-expr">${this.exprHtml}</div>` : `<p class="pt-expr" id="pt-expr">${P.esc(this.expr)}</p>`) +
        `<div class="pt-visor" id="pt-visor" role="status">&nbsp;</div>` +
        `<div class="pt-teclado" id="pt-teclado">${this.teclas.map(k => k === "b" ? `<button type="button" class="pt-tecla pt-tecla-f" data-k="borra">Borrar</button>` : k === "a" ? `<button type="button" class="pt-tecla pt-tecla-f pt-tecla-ok" data-k="acepta">Aceptar</button>` : `<button type="button" class="pt-tecla" data-k="tec" data-v="${k}">${k}</button>`).join("")}</div>`;
    };
    r.actualiza = function (el) {
      const v = el.querySelector("#pt-visor"), x = el.querySelector("#pt-expr"), t = el.querySelector("#pt-teclado");
      if (v) v.textContent = this.viendo() ? "Memoriza" : (this.buf || " ");
      if (x && this.ver) x.style.visibility = this.viendo() ? "visible" : "hidden";
      if (t && t.classList) t.classList.toggle("off", this.viendo());
    };
    return r;
  },

  // Fichas de letras para tocar: «orden» (en el orden de meta) o «vocales» (todas las vocales, en cualquier orden)
  fichas(tipo, o) {
    const P = this;
    const r = this.base(tipo, { kind: "fic", enun: o.enun, sub: o.sub || "", fichas: o.letras.map(t => ({ t, hecha: false })), meta: o.meta || [], modo: o.modo, pos: 0, repinta: true });
    r.evento = function (e) {
      if (e.k !== "ficha") return null;
      const f = this.fichas[e.v];
      if (!f || f.hecha) return null;
      if (this.modo === "orden") {
        if (f.t !== this.meta[this.pos]) return "mal";
        f.hecha = true; this.pos++;
        return this.pos >= this.meta.length ? "ok" : null;
      }
      if (!P.esVocal(f.t)) return "mal";
      f.hecha = true;
      return this.fichas.every(x => !P.esVocal(x.t) || x.hecha) ? "ok" : null;
    };
    r.buena = function () {
      let x = null;
      if (this.modo === "orden") this.meta.forEach(ch => { x = this.evento({ k: "ficha", v: this.fichas.findIndex(f => !f.hecha && f.t === ch) }); });
      else this.fichas.forEach((f, i) => { if (P.esVocal(f.t)) x = this.evento({ k: "ficha", v: i }); });
      return x;
    };
    r.mala = function () {
      const i = this.modo === "orden" ? this.fichas.findIndex(f => !f.hecha && f.t !== this.meta[this.pos]) : this.fichas.findIndex(f => !P.esVocal(f.t));
      return this.evento({ k: "ficha", v: i });
    };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p>${this.sub ? `<p class="pt-sub">${P.esc(this.sub)}</p>` : ""}` +
        (this.modo === "orden" ? `<div class="pt-visor">${P.esc(this.meta.slice(0, this.pos).join("")) || "&nbsp;"}</div>` : "") +
        `<div class="pt-fichas">${this.fichas.map((f, i) => `<button type="button" class="pt-ficha${f.hecha ? " hecha" : ""}" data-k="ficha" data-v="${i}" ${f.hecha ? "disabled" : ""}>${P.esc(f.t)}</button>`).join("")}</div>`;
    };
    return r;
  },

  // Zona de dedo, movimiento y voz comparten esto: la prueba devuelve "ok" | "mal" | null
  mov(tipo, o) {
    const r = this.base(tipo, Object.assign({ kind: "mov", caida: 0, limite: 12000, repinta: false }, o));
    // Si el móvil se suelta (caída libre) se da por fallada: «no lo sueltes»
    r.evento = function (e) {
      if (e.k !== "acel") return null;
      const m = Math.hypot(e.x, e.y, e.z);
      if (m < 1.6) { this.caida += e.dt; if (this.caida > 350) return "mal"; } else this.caida = 0;
      return this.paso(e, m);
    };
    r.mala = function () { let x = null; for (let i = 0; i < 5; i++) x = this.evento({ k: "acel", x: 0, y: 0, z: 0, dt: 100 }); return x; };
    return r;
  },
  vozb(tipo, o) {
    const r = this.base(tipo, Object.assign({ kind: "voz", limite: 8000, repinta: false }, o));
    r.evento = function (e) { return e.k === "nivel" ? this.paso(e) : null; };
    r.mala = function () { return this.tic(this.limite + 1); };
    return r;
  },
  alta(tipo, enun, sub) {
    const P = this;
    const r = this.base(tipo, { kind: "alta", enun, sub: sub || "", repinta: false });
    r.evento = function (e) {
      if (this.t < P.ALTA_MS) return null;
      return e.k === "hecho" ? "ok" : e.k === "novale" ? "mal" : null;
    };
    r.buena = function () { this.t = P.ALTA_MS; return this.evento({ k: "hecho" }); };
    r.mala = function () { this.t = P.ALTA_MS; return this.evento({ k: "novale" }); };
    r.html = function () {
      return `<p class="pt-enun pt-enun-g">${P.esc(this.enun)}</p>${this.sub ? `<p class="pt-sub">${P.esc(this.sub)}</p>` : ""}<p class="pt-nota">El grupo hace de juez.</p>` +
        `<div class="pt-dos"><button type="button" class="btn answer-yes pt-b" data-k="hecho" disabled>Hecho</button><button type="button" class="btn answer-no pt-b" data-k="novale" disabled>No vale</button></div>`;
    };
    r.actualiza = function (el) {
      if (!el.querySelectorAll) return;
      const bs = el.querySelectorAll("button");
      for (let i = 0; i < bs.length; i++) bs[i].disabled = this.t < P.ALTA_MS;
    };
    return r;
  }
});

// ---------------------------------------------------------------------
// Las pruebas: unas 49 en 7 familias. Cada una se registra con T(id, familia, nombre, gen(dificultad)).
// ---------------------------------------------------------------------
Patata.TIPOS = {};
(function () {
  const P = Patata, C = PatataContenido;
  const T = (id, fam, nombre, gen) => { P.TIPOS[id] = { id, fam, nombre, gen }; };
  const COL = Object.keys(P.COLORES);
  const ART = { rojo: "el rojo", azul: "el azul", verde: "el verde", amarillo: "el amarillo", naranja: "el naranja", morado: "el morado" };

  // ===== 1. Números (teclado propio) =====
  T("cuenta", "numeros", "Cuenta rápida", dif => {
    const n = P.nivel(dif);
    let a, b, e, s;
    if (n === 0) {
      a = P.ent(2, 9); b = P.ent(2, 9);
      if (P.rand(2)) { e = `${a} + ${b}`; s = a + b; } else { if (a < b) [a, b] = [b, a]; e = `${a} − ${b}`; s = a - b; }
    } else if (n === 1) {
      a = P.ent(40, 99); b = P.ent(11, 39);
      if (P.rand(2)) { e = `${a} + ${b}`; s = a + b; } else { e = `${a} − ${b}`; s = a - b; }
    } else if (P.rand(2)) { a = P.ent(3, 9); b = P.ent(6, 9); e = `${a} × ${b}`; s = a * b; }
    else { a = P.ent(60, 99); b = P.ent(21, 48); e = `${a} − ${b}`; s = a - b; }
    return P.teclado("cuenta", { enun: "Cuenta rápida", expr: e + " = ?", sol: s });
  });
  const serie = n => {
    const f = P.elegir(n === 0 ? ["ar"] : n === 1 ? ["ar", "g2", "cu"] : ["fib", "tri", "g3", "cre", "g2"]);
    let t;
    if (f === "ar") { const p = n === 0 ? P.ent(2, 5) : P.ent(6, 12), a = P.ent(1, 12); t = [0, 1, 2, 3, 4].map(i => a + p * i); }
    else if (f === "g2") { const a = P.ent(1, 3); t = [0, 1, 2, 3, 4].map(i => a * Math.pow(2, i)); }
    else if (f === "g3") t = [1, 3, 9, 27, 81];
    else if (f === "cu") { const a = P.ent(1, 4); t = [0, 1, 2, 3, 4].map(i => (a + i) * (a + i)); }
    else if (f === "fib") t = P.elegir([[1, 1, 2, 3, 5, 8], [2, 2, 4, 6, 10, 16], [1, 2, 3, 5, 8, 13]]);
    else if (f === "tri") t = P.elegir([[1, 3, 6, 10, 15, 21], [3, 6, 10, 15, 21, 28]]);
    else t = [1, 2, 4, 7, 11, 16];
    return { vistos: t.slice(0, t.length - 1), sol: t[t.length - 1] };
  };
  T("serie", "numeros", "Serie", dif => {
    const s = serie(P.nivel(dif));
    return P.teclado("serie", { enun: "¿Qué número sigue?", expr: s.vistos.join(", ") + ", …", sol: s.sol });
  });
  T("codigo", "numeros", "Copia el código", dif => {
    const n = P.nivel(dif), k = [3, 4, 6][n];
    let c = String(P.ent(1, 9));
    while (c.length < k) c += P.rand(10);
    return P.teclado("codigo", { enun: "Memoriza el código y cópialo", expr: c, sol: c, ver: n === 0 ? 2500 : 2000 });
  });
  T("siglo", "numeros", "¿En qué siglo?", dif => {
    const q = P.pregunta("sigloN", dif);
    return P.teclado("siglo", { enun: q.t, sol: q.n });
  });
  T("anio", "numeros", "¿En qué año?", dif => {
    const q = P.pregunta("anio", dif);
    return P.teclado("anio", { enun: q.t, sol: q.n });
  });
  T("cuantos", "numeros", "¿Cuántos?", dif => {
    const q = P.pregunta("cuantos", dif);
    return P.teclado("cuantos", { enun: q.t, sol: q.n });
  });
  // Un dibujo con n patatas (en difícil, mezcladas con otras cosas)
  const dibujos = dif => {
    const n = P.nivel(dif), k = [P.ent(3, 7), P.ent(5, 10), P.ent(8, 14)][n], otras = [0, 3, 8][n];
    const pos = P.celdas(k + otras, 6, 5);
    const resto = Object.keys(P.FORMAS).filter(x => x !== "patata");
    const g = pos.map((p, i) => `<g transform="translate(${(p.x - 6).toFixed(1)} ${(p.y * 0.8 - 6).toFixed(1)}) scale(.3)">${P.FORMAS[i < k ? "patata" : P.elegir(resto)]}</g>`).join("");
    return { k, html: `<svg viewBox="0 0 100 80" class="pt-sv pt-sv-dib" role="img" aria-label="Dibujos">${g}</svg>` };
  };
  T("dibujos", "numeros", "Cuenta los dibujos", dif => {
    const d = dibujos(dif);
    return P.teclado("dibujos", { enun: "¿Cuántas patatas hay?", exprHtml: d.html, sol: d.k });
  });
  // Cualquier prueba de número con las teclas desordenadas (siempre en difícil)
  T("revuelto", "numeros", "Teclado revuelto", () => {
    const f = P.elegir(["cuenta", "serie", "cuantos"]);
    const q = P.TIPOS[f].gen("dificil");
    return P.teclado("revuelto", { enun: q.enun + " · teclas desordenadas", expr: q.expr, sol: q.sol, revuelto: true });
  });

  // ===== 2. Trivia =====
  T("vf", "trivia", "Verdadero o falso", dif => {
    const q = P.pregunta("vf", dif);
    const r = P.opcionesDe("vf", q, true);
    r.sub = "¿Verdadero o falso?";
    return r;
  });
  T("capital", "trivia", "Capital", dif => P.opcionesDe("capital", P.pregunta("capital", dif)));
  T("mas", "trivia", "¿Cuál es más…?", dif => P.opcionesDe("mas", P.pregunta("mas", dif), true));
  T("siglo_op", "trivia", "¿Qué siglo?", dif => {
    const r = P.opcionesDe("siglo_op", P.pregunta("sigloO", dif), true);
    r.sub = "Siglo en números romanos";
    return r;
  });
  T("quien", "trivia", "¿Quién lo dijo o hizo?", dif => P.opcionesDe("quien", P.pregunta("quien", dif)));
  T("intruso", "trivia", "Intruso", dif => {
    const r = P.opcionesDe("intruso", P.pregunta("intruso", dif));
    r.sub = "Toca el que no encaja con los demás";
    return r;
  });
  // La palabra «ROJO» escrita en azul: hay que tocar el color de la tinta
  T("colores", "trivia", "Colores trampa", dif => {
    const n = P.nivel(dif), k = n === 0 ? 3 : 4;
    const palabra = P.elegir(COL), tinta = P.elegir(COL.filter(c => c !== palabra));
    const otros = P.mezclar(COL.filter(c => c !== tinta)).slice(0, k - 1);
    const ops = P.mezclar([tinta].concat(otros)).map(c => ({ t: c.toUpperCase(), ok: c === tinta }));
    const r = P.opciones("colores", { enun: "Toca el color de la tinta, no lo que dice", previo: `<p class="pt-colorpal" style="color:${P.COLORES[tinta]}">${palabra.toUpperCase()}</p>`, ops, c: ops.findIndex(x => x.ok) });
    return r;
  });

  // ===== 3. Letras =====
  const palabra = (min, max) => {
    const todas = C.PALABRAS.filter(w => w[0].length >= min && w[0].length <= max);
    return P.elegir(todas.length ? todas : C.PALABRAS);
  };
  const barajada = (letras, noIgual) => {
    let x = P.mezclar(letras);
    for (let i = 0; i < 20 && x.join("") === noIgual; i++) x = P.mezclar(letras);
    return x;
  };
  T("ordena", "letras", "Ordena las letras", dif => {
    const n = P.nivel(dif), w = palabra(...[[4, 5], [5, 7], [7, 11]][n]);
    const l = w[0].split("");
    return P.fichas("ordena", { enun: "Toca las letras en orden para formar la palabra", sub: "Pista: " + w[1], letras: barajada(l, w[0]), meta: l, modo: "orden" });
  });
  T("falta", "letras", "Letra que falta", dif => {
    const n = P.nivel(dif);
    let w, pos;
    for (let i = 0; i < 30; i++) {
      w = palabra(...[[4, 6], [5, 8], [7, 11]][n]);
      const cand = w[0].split("").map((c, j) => (j >= 1 && P.esVocal(c) ? j : -1)).filter(j => j >= 0);
      if (cand.length) { pos = P.elegir(cand); break; }
    }
    const letras = w[0].split(""), buena = letras[pos];
    // Si falta una vocal, las otras opciones son consonantes: así solo una letra encaja
    const cons = P.mezclar("BCDFGLMNPRSTVZ".split("").filter(c => c !== buena)).slice(0, n === 0 ? 2 : 3);
    const ops = P.mezclar([buena].concat(cons)).map(c => ({ t: c, ok: c === buena }));
    const mostrada = letras.map((c, j) => (j === pos ? "_" : c)).join(" ");
    return P.opciones("falta", { enun: "¿Qué letra falta?", sub: "Pista: " + w[1], previo: `<p class="pt-palabra">${P.esc(mostrada)}</p>`, ops, c: ops.findIndex(x => x.ok), estilo: "letras" });
  });
  T("vocales", "letras", "Toca las vocales", dif => {
    const n = P.nivel(dif), w = palabra(...[[4, 6], [6, 8], [8, 11]][n]);
    return P.fichas("vocales", { enun: `Toca solo las vocales de «${w[0]}»`, letras: w[0].split(""), modo: "vocales" });
  });
  T("alreves", "letras", "Al revés", dif => {
    const n = P.nivel(dif), w = palabra(...[[3, 5], [5, 7], [7, 9]][n]);
    const l = w[0].split(""), meta = l.slice().reverse();
    return P.fichas("alreves", { enun: `Toca las letras de ${w[0]} al revés`, letras: n === 0 ? l : barajada(l, ""), meta, modo: "orden" });
  });
  // Toca el dibujo que empieza por la letra: solo dibujos con un nombre claro y de iniciales distintas en cada tanda
  const NOMBRES_DIBUJO = { patata: "Patata", estrella: "Estrella", luna: "Luna", hoja: "Hoja", corazon: "Corazón", gota: "Gota", casa: "Casa", ancla: "Ancla", llave: "Llave", nube: "Nube", flor: "Flor" };
  T("primera", "letras", "Primera letra", dif => {
    const n = P.nivel(dif), k = n === 0 ? 3 : 4;
    const tomados = [];
    P.mezclar(Object.keys(NOMBRES_DIBUJO)).forEach(id => { if (tomados.length < k && !tomados.some(x => P.norm(NOMBRES_DIBUJO[x])[0] === P.norm(NOMBRES_DIBUJO[id])[0])) tomados.push(id); });
    const objetivo = P.elegir(tomados), L = P.norm(NOMBRES_DIBUJO[objetivo])[0];
    const ops = tomados.map(id => ({ t: NOMBRES_DIBUJO[id], html: P.forma(id), aria: NOMBRES_DIBUJO[id], ok: id === objetivo }));
    return P.opciones("primera", { enun: `Toca el dibujo que empieza por «${L}»`, ops, c: ops.findIndex(x => x.ok), estilo: "dibujos" });
  });

  // ===== 4. Reflejos y dedos =====
  const cableSvg = hex => `<svg viewBox="0 0 120 26" class="pt-cable" aria-hidden="true"><path d="M3 13C28 2 48 24 76 13S106 5 117 13" fill="none" stroke="#1c1917" stroke-width="10" stroke-linecap="round"/><path d="M3 13C28 2 48 24 76 13S106 5 117 13" fill="none" stroke="${hex}" stroke-width="6" stroke-linecap="round"/></svg>`;
  T("cable", "reflejos", "Corta el cable", dif => {
    const n = P.nivel(dif), k = [3, 4, 6][n];
    const cols = P.mezclar(COL).slice(0, k), objetivo = P.elegir(cols);
    const ops = cols.map(c => ({ html: cableSvg(P.COLORES[c]), aria: "Cable " + c, ok: c === objetivo }));
    const otra = P.elegir(COL.filter(c => c !== objetivo));
    return P.opciones("cable", { enun: `Corta ${ART[objetivo]}`, enunCss: n === 2 ? `color:${P.COLORES[otra]}` : "", ops, c: ops.findIndex(x => x.ok), estilo: "cables" });
  });

  T("orden", "reflejos", "Números en orden", dif => {
    const n = P.nivel(dif), k = [4, 5, 6][n];
    const cel = P.celdas(k, 4, 4);
    const items = P.mezclar([...Array(k).keys()]).map((v, i) => ({ id: v + 1, x: cel[i].x, y: cel[i].y, vx: 0, vy: 0 }));
    if (n === 2) items.forEach(it => { const a = Math.random() * 6.28; it.vx = Math.cos(a) * 0.012; it.vy = Math.sin(a) * 0.012; });
    const r = P.base("orden", { kind: "lienzo", enun: `Toca del 1 al ${k}`, items, next: 1, k, limite: n === 2 ? 12000 : 9000, repinta: false });
    r.evento = function (e) {
      if (e.k !== "toca") return null;
      const it = this.items.find(i => i.id === e.v);
      if (!it || it.hecho) return null;
      if (it.id !== this.next) return "mal";
      it.hecho = true; this.next++;
      return this.next > this.k ? "ok" : null;
    };
    r.tic = function (dt) {
      this.t += dt;
      this.items.forEach(it => {
        if (!it.vx) return;
        it.x += it.vx * dt; it.y += it.vy * dt;
        if (it.x < 8 || it.x > 92) { it.vx = -it.vx; it.x = Math.max(8, Math.min(92, it.x)); }
        if (it.y < 8 || it.y > 92) { it.vy = -it.vy; it.y = Math.max(8, Math.min(92, it.y)); }
      });
      return this.t > this.limite ? "mal" : null;
    };
    r.buena = function () { let x = null; for (let i = 1; i <= this.k; i++) x = this.evento({ k: "toca", v: i }); return x; };
    r.mala = function () { return this.evento({ k: "toca", v: 2 }); };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo">${P.itemsHtml(this.items)}</div>`; };
    r.actualiza = function (el) { P.posItems(el, this.items); };
    return r;
  });

  T("machaca", "reflejos", "Machaca", dif => {
    const n = P.nivel(dif), meta = [8, 12, 15][n], hueco = [1500, 1200, 1000][n];
    const r = P.base("machaca", { kind: "boton", enun: "¡Machaca el botón!", meta, hueco, n: 0, ult: 0, limite: 6000, repinta: false });
    r.evento = function (e) {
      if (e.k !== "toca") return null;
      this.n++; this.ult = this.t;
      return this.n >= this.meta ? "ok" : null;
    };
    r.tic = function (dt) {
      this.t += dt;
      if (this.n === 0) return this.t > this.limite ? "mal" : null;
      return this.t - this.ult > this.hueco ? "mal" : null;   // si te paras, falla
    };
    r.buena = function () { let x = null; for (let i = 0; i < this.meta; i++) x = this.evento({ k: "toca" }); return x; };
    r.mala = function () { this.evento({ k: "toca" }); return this.tic(this.hueco + 10); };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub" id="pt-cuenta">${this.n} de ${this.meta}</p><button type="button" class="pt-gordo" data-k="toca" data-pd="1">Toca</button>`; };
    r.actualiza = function (el) { const c = el.querySelector("#pt-cuenta"); if (c) c.textContent = `${this.n} de ${this.meta}`; };
    return r;
  });

  const DIRS = ["arr", "der", "aba", "izq"], GRADOS = { arr: 0, der: 90, aba: 180, izq: 270 };
  T("flecha", "reflejos", "Flecha", dif => {
    const n = P.nivel(dif), dir = P.elegir(DIRS), roja = Math.random() < [0, 0.3, 0.5][n];
    const esperada = roja ? DIRS[(DIRS.indexOf(dir) + 2) % 4] : dir;
    const r = P.base("flecha", { kind: "gesto", enun: roja ? "Flecha roja: desliza al revés" : "Desliza hacia donde apunta", dir, roja, esperada, limite: 8000, repinta: false });
    r.evento = function (e) { return e.k === "swipe" ? (e.v === this.esperada ? "ok" : "mal") : null; };
    r.buena = function () { return this.evento({ k: "swipe", v: this.esperada }); };
    r.mala = function () { return this.evento({ k: "swipe", v: DIRS[(DIRS.indexOf(this.esperada) + 1) % 4] }); };
    r.html = function () {
      return `<p class="pt-enun"${this.roja ? ` style="color:#b4231a"` : ""}>${P.esc(this.enun)}</p><div class="pt-lienzo" data-ptr="swipe"><svg viewBox="0 0 40 40" class="pt-flecha" style="transform:rotate(${GRADOS[this.dir]}deg);color:${this.roja ? "#b4231a" : "#1c1917"}" aria-hidden="true"><path d="M20 35V8M9 19 20 7l11 12"/></svg></div>`;
    };
    return r;
  });

  T("suelta", "reflejos", "Suelta a tiempo", dif => {
    const n = P.nivel(dif), vel = [0.0007, 0.0009, 0.0012][n], zw = [0.3, 0.22, 0.15][n], zi = 0.3 + Math.random() * (0.6 - zw);
    const r = P.base("suelta", { kind: "pulso", enun: "Mantén pulsado y suelta con la aguja en el verde", vel, zi, zw, mant: false, tm: 0, repinta: false });
    r.pos = function (tm) { const p = (tm * this.vel) % 2; return p > 1 ? 2 - p : p; };
    r.enZona = function () { const p = this.pos(this.tm); return p >= this.zi && p <= this.zi + this.zw; };
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "abajo") { this.mant = true; this.tm = 0; return null; }
      if (e.f === "arriba" && this.mant) { this.mant = false; return this.enZona() ? "ok" : "mal"; }
      return null;
    };
    r.tic = function (dt) { this.t += dt; if (this.mant) this.tm += dt; return null; };
    r.buena = function () {
      this.evento({ k: "dedo", f: "abajo" });
      for (let ms = 0; ms < 6000; ms += 10) if ((this.tm = ms, this.enZona())) break;
      return this.evento({ k: "dedo", f: "arriba" });
    };
    r.mala = function () { this.evento({ k: "dedo", f: "abajo" }); this.tm = 0; return this.evento({ k: "dedo", f: "arriba" }); };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-barra"><span class="pt-zona" style="left:${this.zi * 100}%;width:${this.zw * 100}%"></span><span class="pt-aguja" id="pt-aguja"></span></div><div class="pt-gordo" data-ptr="dedo">Mantén</div>`;
    };
    r.actualiza = function (el) { const a = el.querySelector("#pt-aguja"); if (a) a.style.left = this.pos(this.tm) * 100 + "%"; };
    return r;
  });

  T("trazo", "reflejos", "Sigue el trazo", dif => {
    const n = P.nivel(dif), k = [4, 5, 6][n], tol = [12, 10, 7][n];
    const pts = Array.from({ length: k }, (_, i) => ({ x: 12 + (76 * i) / (k - 1), y: i % 2 ? P.ent(55, 80) : P.ent(20, 45) }));
    let largo = 0;
    for (let i = 1; i < k; i++) largo += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    const r = P.base("trazo", { kind: "lienzo", enun: "Pasa el dedo por el camino sin salirte", pts, tol, largo, activo: false, max: 0, limite: 12000, repinta: false });
    r.cerca = function (x, y) { return Math.hypot(x - this.pts[0].x, y - this.pts[0].y) <= 12; };
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") { const era = this.activo; this.activo = false; return era ? "mal" : null; }
      if (!this.activo) { if (this.cerca(e.x, e.y)) this.activo = true; return null; }
      const p = P.proyPol(this.pts, e.x, e.y, false);
      if (p.d > this.tol) { this.activo = false; return "mal"; }
      this.max = Math.max(this.max, p.along);
      return this.max >= this.largo - 3 && Math.hypot(e.x - this.pts[k - 1].x, e.y - this.pts[k - 1].y) <= 10 ? "ok" : null;
    };
    r.buena = function () {
      this.evento({ k: "dedo", f: "abajo", x: pts[0].x, y: pts[0].y });
      let x = null;
      for (let i = 1; i < k; i++) for (let s = 1; s <= 8; s++) x = this.evento({ k: "dedo", f: "mueve", x: pts[i - 1].x + ((pts[i].x - pts[i - 1].x) * s) / 8, y: pts[i - 1].y + ((pts[i].y - pts[i - 1].y) * s) / 8 }) || x;
      return x;
    };
    r.mala = function () { this.evento({ k: "dedo", f: "abajo", x: pts[0].x, y: pts[0].y }); return this.evento({ k: "dedo", f: "mueve", x: 50, y: 98 }); };
    r.html = function () {
      const d = this.pts.map((p, i) => (i ? "L" : "M") + p.x + " " + p.y).join(" ");
      return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo" data-ptr="dedo"><svg viewBox="0 0 100 100" class="pt-trazo" aria-hidden="true"><path d="${d}" fill="none" stroke="#1c1917" stroke-width="${this.tol * 2 + 2}" stroke-linecap="round" stroke-linejoin="round" opacity=".18"/><path d="${d}" fill="none" stroke="#1c1917" stroke-width="1.6" stroke-dasharray="3 3"/><circle cx="${this.pts[0].x}" cy="${this.pts[0].y}" r="5" fill="#2f6b4f"/><circle cx="${this.pts[k - 1].x}" cy="${this.pts[k - 1].y}" r="5" fill="#b4231a"/></svg></div>`;
    };
    return r;
  });

  T("mosca", "reflejos", "Atrapa la mosca", dif => {
    const n = P.nivel(dif), vel = [0.02, 0.035, 0.055][n];
    const a = Math.random() * 6.28;
    const it = { id: 1, x: P.ent(25, 75), y: P.ent(25, 75), vx: Math.cos(a) * vel, vy: Math.sin(a) * vel, html: `<svg viewBox="0 0 40 40" class="pt-sv pt-mosca" aria-hidden="true"><ellipse cx="20" cy="22" rx="6" ry="9"/><ellipse class="f" cx="20" cy="13" rx="4" ry="3.5"/><ellipse cx="11" cy="17" rx="7" ry="4" transform="rotate(-30 11 17)"/><ellipse cx="29" cy="17" rx="7" ry="4" transform="rotate(30 29 17)"/></svg>`, aria: "Mosca", cls: "pt-it-mosca" };
    const r = P.base("mosca", { kind: "lienzo", enun: "¡Toca la mosca!", items: [it], vel, cambio: 0, limite: 9000, repinta: false });
    r.evento = function (e) { return e.k === "toca" ? "ok" : e.k === "fondo" ? "mal" : null; };
    r.tic = function (dt) {
      this.t += dt;
      const m = this.items[0];
      this.cambio -= dt;
      if (this.cambio <= 0) { const b = Math.random() * 6.28, v = this.vel * (0.6 + Math.random() * 0.8); m.vx = Math.cos(b) * v; m.vy = Math.sin(b) * v; this.cambio = 250 + Math.random() * 400; }
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.x < 10 || m.x > 90) { m.vx = -m.vx; m.x = Math.max(10, Math.min(90, m.x)); }
      if (m.y < 10 || m.y > 90) { m.vy = -m.vy; m.y = Math.max(10, Math.min(90, m.y)); }
      return this.t > this.limite ? "mal" : null;
    };
    r.buena = function () { return this.evento({ k: "toca", v: 1 }); };
    r.mala = function () { return this.evento({ k: "fondo" }); };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo" data-ptr="fondo">${P.itemsHtml(this.items)}</div>`; };
    r.actualiza = function (el) { P.posItems(el, this.items); };
    return r;
  });

  T("globos", "reflejos", "Revienta globos", dif => {
    const n = P.nivel(dif), k = [6, 7, 8][n];   // 5, 6 o 7 para reventar, más el de la mecha
    const cel = P.celdas(k, 3, 3), mecha = P.rand(k);
    const items = cel.map((c, i) => ({
      id: i + 1, x: c.x, y: c.y, mecha: i === mecha, aria: i === mecha ? "Globo con mecha" : "Globo", cls: i === mecha ? "pt-it-mecha" : "",
      html: `<svg viewBox="0 -6 40 56" class="pt-sv pt-globo" aria-hidden="true"><ellipse cx="20" cy="20" rx="13" ry="16"${i === mecha ? ` class="f"` : ""}/><path d="M20 36l-3 5h6zM20 41c-3 4 3 6 0 8"/>${i === mecha ? `<path d="M20 4c1-4 4-6 7-7"/><path d="M28-4l3-3M28-4l4 1M28-4v-4"/>` : ""}</svg>`
    }));
    const r = P.base("globos", { kind: "lienzo", enun: `Revienta los ${k - 1} globos, pero no el de la mecha`, items, k, limite: 12000, repinta: false });
    r.evento = function (e) {
      if (e.k !== "toca") return null;
      const it = this.items.find(i => i.id === e.v);
      if (!it || it.hecho) return null;
      if (it.mecha) return "mal";
      it.hecho = true;
      return this.items.every(i => i.mecha || i.hecho) ? "ok" : null;
    };
    r.buena = function () { let x = null; this.items.forEach(i => { if (!i.mecha) x = this.evento({ k: "toca", v: i.id }); }); return x; };
    r.mala = function () { return this.evento({ k: "toca", v: this.items.find(i => i.mecha).id }); };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo">${P.itemsHtml(this.items)}</div>`; };
    r.actualiza = function (el) { P.posItems(el, this.items); };
    return r;
  });

  T("rojos", "reflejos", "Solo los rojos", dif => {
    const n = P.nivel(dif), meta = [4, 5, 6][n], vida = [1700, 1300, 1000][n], cada = [750, 600, 480][n], pRojo = [0.6, 0.5, 0.4][n];
    const r = P.base("rojos", { kind: "lienzo", enun: `Toca solo los rojos (${meta})`, items: [], meta, hechos: 0, vida, cada, pRojo, sp: 200, seq: 0, firma: "", limite: 20000, repinta: false });
    r.nuevo = function () {
      const c = Math.random() < this.pRojo ? "rojo" : P.elegir(["azul", "verde"]);
      const cel = P.celdas(1, 4, 4)[0];
      this.items.push({ id: ++this.seq, x: cel.x, y: cel.y, color: c, resta: this.vida, cls: "pt-it-" + c, html: "", aria: "Círculo " + c });
    };
    r.evento = function (e) {
      if (e.k !== "toca") return null;
      const i = this.items.findIndex(x => x.id === e.v);
      if (i < 0) return null;
      const it = this.items[i];
      if (it.color !== "rojo") return "mal";
      this.items.splice(i, 1); this.hechos++;
      return this.hechos >= this.meta ? "ok" : null;
    };
    r.tic = function (dt) {
      this.t += dt;
      this.items.forEach(x => { x.resta -= dt; });
      this.items = this.items.filter(x => x.resta > 0);
      this.sp -= dt;
      if (this.sp <= 0 && this.items.length < 4) { this.nuevo(); this.sp = this.cada * (0.7 + Math.random() * 0.6); }
      return this.t > this.limite ? "mal" : null;
    };
    r.buena = function () {
      for (let i = 0; i < 4000; i++) {
        const it = this.items.find(x => x.color === "rojo");
        if (it) { const x = this.evento({ k: "toca", v: it.id }); if (x) return x; } else { const x = this.tic(50); if (x) return x; }
      }
      return null;
    };
    r.mala = function () {
      for (let i = 0; i < 4000; i++) {
        const it = this.items.find(x => x.color !== "rojo");
        if (it) return this.evento({ k: "toca", v: it.id });
        const x = this.tic(50); if (x) return x;
      }
      return null;
    };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo" id="pt-lienzo"></div>`; };
    r.actualiza = function (el) {
      const firma = this.items.map(i => i.id).join(",");
      if (firma === this.firma) return;
      this.firma = firma;
      const z = el.querySelector("#pt-lienzo");
      if (z) z.innerHTML = P.itemsHtml(this.items);
    };
    return r;
  });

  const SIMON = [["rojo", "#c0392b"], ["azul", "#1f5fa8"], ["verde", "#2e8b57"], ["amarillo", "#d4a017"]];
  T("simon", "reflejos", "Simón", dif => {
    const n = P.nivel(dif), k = [3, 4, 5][n], paso = [800, 650, 500][n], ini = 600;
    const seq = Array.from({ length: k }, () => P.rand(4));
    const r = P.base("simon", { kind: "lienzo", enun: "Mira la secuencia", seq, paso, ini, pos: 0, limite: 30000, repinta: false });
    r.mirando = function () { return this.t < this.ini + this.seq.length * this.paso; };
    r.luz = function () {
      if (!this.mirando() || this.t < this.ini) return -1;
      const i = Math.floor((this.t - this.ini) / this.paso);
      return (this.t - this.ini) % this.paso < this.paso * 0.7 ? this.seq[i] : -1;
    };
    r.evento = function (e) {
      if (e.k !== "color" || this.mirando()) return null;
      if (this.seq[this.pos] !== e.v) return "mal";
      this.pos++;
      return this.pos >= this.seq.length ? "ok" : null;
    };
    r.buena = function () { this.t = this.ini + this.seq.length * this.paso + 1; let x = null; this.seq.forEach(c => { x = this.evento({ k: "color", v: c }); }); return x; };
    r.mala = function () { this.t = this.ini + this.seq.length * this.paso + 1; return this.evento({ k: "color", v: (this.seq[0] + 1) % 4 }); };
    r.html = function () {
      return `<p class="pt-enun" id="pt-simon-t">${P.esc(this.enun)}</p><div class="pt-simon">${SIMON.map((c, i) => `<button type="button" class="pt-color" data-k="color" data-v="${i}" aria-label="${c[0]}" style="background:${c[1]}"></button>`).join("")}</div>`;
    };
    r.actualiza = function (el) {
      const t = el.querySelector("#pt-simon-t");
      if (t) t.textContent = this.mirando() ? "Mira la secuencia" : "Ahora repítela";
      const l = this.luz(), bs = el.querySelectorAll(".pt-color");
      for (let i = 0; i < bs.length; i++) if (bs[i].classList) bs[i].classList.toggle("luz", i === l);
    };
    return r;
  });

  T("parejas", "reflejos", "Parejas", dif => {
    const n = P.nivel(dif), k = [4, 6, 8][n], maxMal = [2, 3, 4][n];
    const ids = P.mezclar(Object.keys(P.FORMAS)).slice(0, k - 1);
    const cartas = P.mezclar(ids.concat([ids[0]])).map(s => ({ s, up: false }));
    const r = P.base("parejas", { kind: "cartas", enun: "Encuentra la pareja", cartas, abiertas: [], bloq: 0, mal: 0, maxMal, limite: 20000, repinta: false });
    r.evento = function (e) {
      if (e.k !== "toca" || this.bloq > 0) return null;
      const c = this.cartas[e.v];
      if (!c || c.up) return null;
      c.up = true; this.abiertas.push(e.v);
      if (this.abiertas.length < 2) return null;
      const [a, b] = this.abiertas;
      if (this.cartas[a].s === this.cartas[b].s) return "ok";
      this.mal++;
      if (this.mal > this.maxMal) return "mal";
      this.bloq = 700;
      return null;
    };
    r.tic = function (dt) {
      this.t += dt;
      if (this.bloq > 0) { this.bloq -= dt; if (this.bloq <= 0) { this.abiertas.forEach(i => { this.cartas[i].up = false; }); this.abiertas = []; this.bloq = 0; } }
      return this.t > this.limite ? "mal" : null;
    };
    r.buena = function () {
      const i = this.cartas.findIndex((c, x) => this.cartas.findIndex((d, y) => y !== x && d.s === c.s) >= 0);
      const j = this.cartas.findIndex((c, y) => y !== i && c.s === this.cartas[i].s);
      this.evento({ k: "toca", v: i });
      return this.evento({ k: "toca", v: j });
    };
    r.mala = function () {
      let x = null;
      for (let v = 0; v < 20 && x !== "mal"; v++) {
        const a = this.cartas.findIndex(c => !c.up);
        const b = this.cartas.findIndex((c, y) => !c.up && c.s !== this.cartas[a].s);
        this.evento({ k: "toca", v: a });
        x = this.evento({ k: "toca", v: b });
        this.tic(800);
      }
      return x;
    };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-cartas pt-cartas-${this.cartas.length}">${this.cartas.map((c, i) => `<button type="button" class="pt-carta" data-k="toca" data-v="${i}" aria-label="Carta ${i + 1}"><span class="pt-dorso"></span>${P.forma(c.s, "pt-cara")}</button>`).join("")}</div>`;
    };
    r.actualiza = function (el) {
      const bs = el.querySelectorAll(".pt-carta");
      for (let i = 0; i < bs.length; i++) if (bs[i].classList && this.cartas[i]) bs[i].classList.toggle("up", this.cartas[i].up);
    };
    return r;
  });

  T("grifo", "reflejos", "Cierra el grifo", dif => {
    const n = P.nivel(dif), meta = [360, 450, 540][n];
    const r = P.base("grifo", { kind: "lienzo", enun: "Gira la rueda con el dedo, como las agujas del reloj", meta, prog: 0, prev: null, limite: 14000, repinta: false });
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") { this.prev = null; return null; }
      if (Math.hypot(e.x - 50, e.y - 50) < 8) return null;
      const a = (Math.atan2(e.y - 50, e.x - 50) * 180) / Math.PI;
      if (e.f === "abajo" || this.prev === null) { this.prev = a; return null; }
      let d = a - this.prev;
      while (d > 180) d -= 360;
      while (d < -180) d += 360;
      this.prev = a; this.prog += d;
      if (this.prog < -120) return "mal";
      return this.prog >= this.meta ? "ok" : null;
    };
    const punto = a => ({ x: 50 + 40 * Math.cos((a * Math.PI) / 180), y: 50 + 40 * Math.sin((a * Math.PI) / 180) });
    r.buena = function () {
      this.evento(Object.assign({ k: "dedo", f: "abajo" }, punto(0)));
      let x = null;
      for (let a = 10; a <= this.meta + 40 && !x; a += 10) x = this.evento(Object.assign({ k: "dedo", f: "mueve" }, punto(a)));
      return x;
    };
    r.mala = function () {
      this.evento(Object.assign({ k: "dedo", f: "abajo" }, punto(0)));
      let x = null;
      for (let a = -10; a >= -200 && !x; a -= 10) x = this.evento(Object.assign({ k: "dedo", f: "mueve" }, punto(a)));
      return x;
    };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo" data-ptr="dedo"><svg viewBox="0 0 100 100" class="pt-grifo" aria-hidden="true"><circle cx="50" cy="50" r="38" fill="none" stroke="#1c1917" stroke-width="3" opacity=".25"/><circle id="pt-g-prog" cx="50" cy="50" r="38" fill="none" stroke="#2f6b4f" stroke-width="6" stroke-dasharray="238.76" stroke-dashoffset="238.76" transform="rotate(-90 50 50)"/><path d="M50 8v14M50 78v14M8 50h14M78 50h14" stroke="#1c1917" stroke-width="5" stroke-linecap="round"/><path d="M62 16 76 22 70 36" fill="none" stroke="#1c1917" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
    };
    r.actualiza = function (el) { const g = el.querySelector("#pt-g-prog"); if (g) g.style.strokeDashoffset = String(238.76 * (1 - Math.max(0, Math.min(1, this.prog / this.meta)))); };
    return r;
  });

  T("puntos", "reflejos", "Une los puntos", dif => {
    const n = P.nivel(dif), k = [4, 5, 6][n], tol = [11, 9, 7][n];
    const pts = Array.from({ length: k }, (_, i) => {
      const a = ((i * 360) / k + (Math.random() - 0.5) * 14 - 90) * Math.PI / 180, rad = P.ent(26, 40);
      return { x: 50 + Math.cos(a) * rad, y: 50 + Math.sin(a) * rad };
    });
    const r = P.base("puntos", { kind: "lienzo", enun: "Une los puntos de un solo trazo, en orden, y vuelve al 1", pts, tol, activo: false, i: 1, limite: 15000, repinta: false });
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") { const era = this.activo; this.activo = false; return era ? "mal" : null; }
      if (!this.activo) { if (Math.hypot(e.x - this.pts[0].x, e.y - this.pts[0].y) <= 10) this.activo = true; return null; }
      if (P.proyPol(this.pts, e.x, e.y, true).d > this.tol) { this.activo = false; return "mal"; }
      const dest = this.pts[this.i < this.pts.length ? this.i : 0];
      if (Math.hypot(e.x - dest.x, e.y - dest.y) <= 8) { this.i++; if (this.i > this.pts.length) return "ok"; }
      return null;
    };
    r.buena = function () {
      this.evento({ k: "dedo", f: "abajo", x: pts[0].x, y: pts[0].y });
      let x = null;
      for (let j = 1; j <= k; j++) {
        const a = pts[j - 1], b = pts[j % k];
        for (let s = 1; s <= 8; s++) x = this.evento({ k: "dedo", f: "mueve", x: a.x + ((b.x - a.x) * s) / 8, y: a.y + ((b.y - a.y) * s) / 8 }) || x;
      }
      return x;
    };
    r.mala = function () { this.evento({ k: "dedo", f: "abajo", x: pts[0].x, y: pts[0].y }); return this.evento({ k: "dedo", f: "mueve", x: 2, y: 2 }); };
    r.html = function () {
      const d = this.pts.map((p, i) => (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" ") + "Z";
      return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo" data-ptr="dedo"><svg viewBox="0 0 100 100" class="pt-trazo" aria-hidden="true"><path d="${d}" fill="none" stroke="#1c1917" stroke-width="1.6" stroke-dasharray="3 3"/>${this.pts.map((p, i) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="#fbf0db" stroke="#1c1917" stroke-width="1.6"/><text x="${p.x.toFixed(1)}" y="${(p.y + 2.6).toFixed(1)}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#1c1917">${i + 1}</text>`).join("")}</svg></div>`;
    };
    return r;
  });

  T("cerrojo", "reflejos", "Desliza el cerrojo", dif => {
    const n = P.nivel(dif), maxMs = [0, 3000, 1800][n];
    const r = P.base("cerrojo", { kind: "lienzo", enun: "Arrastra el cerrojo hasta el final sin soltar", activo: false, p: 0, maxMs, t0: 0, limite: 10000, repinta: false });
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") { const era = this.activo; this.activo = false; return era ? "mal" : null; }
      if (!this.activo) { if (e.x <= 24 && Math.abs(e.y - 50) < 40) { this.activo = true; this.t0 = this.t; } return null; }
      if (Math.abs(e.y - 50) > 42) { this.activo = false; return "mal"; }
      this.p = Math.max(this.p, Math.max(0, Math.min(1, (e.x - 10) / 80)));
      return this.p >= 0.97 ? "ok" : null;
    };
    r.tic = function (dt) {
      this.t += dt;
      if (this.activo && this.maxMs && this.t - this.t0 > this.maxMs) { this.activo = false; return "mal"; }
      return !this.activo && this.p === 0 && this.t > this.limite ? "mal" : null;
    };
    r.buena = function () { this.evento({ k: "dedo", f: "abajo", x: 10, y: 50 }); this.evento({ k: "dedo", f: "mueve", x: 50, y: 50 }); return this.evento({ k: "dedo", f: "mueve", x: 96, y: 50 }); };
    r.mala = function () { this.evento({ k: "dedo", f: "abajo", x: 10, y: 50 }); return this.evento({ k: "dedo", f: "arriba" }); };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo pt-ancho" data-ptr="dedo"><span class="pt-carril"></span><span class="pt-perilla" id="pt-perilla"></span></div>`;
    };
    r.actualiza = function (el) { const b = el.querySelector("#pt-perilla"); if (b) b.style.left = 10 + this.p * 80 + "%"; };
    return r;
  });

  T("quieto", "reflejos", "Dedo quieto", dif => {
    const n = P.nivel(dif), dur = [2000, 2000, 2500][n], radio = [22, 18, 14][n], w = [0.0011, 0.0016, 0.0022][n];
    const r = P.base("quieto", { kind: "lienzo", enun: "Mantén el dedo dentro del círculo mientras se mueve", dur, radio, w, down: false, fx: 0, fy: 0, started: false, acum: 0, limite: 9000, repinta: false });
    r.centro = function (t) { return { x: 50 + 24 * Math.sin(t * this.w), y: 50 + 18 * Math.sin(t * this.w * 1.37 + 1) }; };
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") { this.down = false; return null; }
      this.down = true; this.fx = e.x; this.fy = e.y;
      return null;
    };
    r.tic = function (dt) {
      this.t += dt;
      const c = this.centro(this.t), dentro = this.down && Math.hypot(this.fx - c.x, this.fy - c.y) <= this.radio;
      if (!this.started) { if (dentro) { this.started = true; this.acum = 0; return null; } return this.t > this.limite ? "mal" : null; }
      if (!dentro) return "mal";
      this.acum += dt;
      return this.acum >= this.dur ? "ok" : null;
    };
    r.buena = function () {
      const c0 = this.centro(0);
      this.evento({ k: "dedo", f: "abajo", x: c0.x, y: c0.y });
      let x = null;
      for (let i = 0; i < 200 && !x; i++) { const c = this.centro(this.t + 50); this.evento({ k: "dedo", f: "mueve", x: c.x, y: c.y }); x = this.tic(50); }
      return x;
    };
    r.mala = function () {
      const c0 = this.centro(0);
      this.evento({ k: "dedo", f: "abajo", x: c0.x, y: c0.y });
      this.tic(50);
      this.evento({ k: "dedo", f: "mueve", x: 2, y: 2 });
      return this.tic(50);
    };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo" data-ptr="dedo"><span class="pt-movil" id="pt-movil" style="width:${this.radio * 2}%;height:${this.radio * 2}%"></span></div>`;
    };
    r.actualiza = function (el) { const m = el.querySelector("#pt-movil"), c = this.centro(this.t); if (m) { m.style.left = c.x + "%"; m.style.top = c.y + "%"; } };
    return r;
  });

  T("chispas", "reflejos", "Cuenta chispas", dif => {
    const n = P.nivel(dif), k = [P.ent(2, 4), P.ent(3, 6), P.ent(5, 9)][n];
    const ops = P.mezclar([-2, -1, 1, 2, 3].map(d => k + d).filter(x => x >= 1)).slice(0, 3).concat([k]);
    const lista = P.mezclar(ops).map(v => ({ t: String(v), ok: v === k }));
    const pos = P.celdas(k, 4, 4);
    const r = P.base("chispas", { kind: "lienzo", enun: "Fíjate en las chispas", k, pos, ops: lista, c: lista.findIndex(x => x.ok), viendo: 900, fase: "muestra", limite: 9000, repinta: false });
    r.mirando = function () { return this.t < this.viendo; };
    r.evento = function (e) { return e.k === "opc" && !this.mirando() ? (e.v === this.c ? "ok" : "mal") : null; };
    r.buena = function () { this.t = this.viendo; return this.evento({ k: "opc", v: this.c }); };
    r.mala = function () { this.t = this.viendo; return this.evento({ k: "opc", v: (this.c + 1) % this.ops.length }); };
    r.cuerpo = function () {
      return this.mirando()
        ? `<div class="pt-lienzo">${this.pos.map(p => `<svg viewBox="0 0 20 20" class="pt-chispita" style="left:${p.x}%;top:${p.y}%" aria-hidden="true"><path d="M10 1v18M1 10h18M4 4l12 12M16 4 4 16"/></svg>`).join("")}</div>`
        : `<div class="pt-ops pt-ops-4">${this.ops.map((x, i) => `<button type="button" class="pt-op" data-k="opc" data-v="${i}">${P.esc(x.t)}</button>`).join("")}</div>`;
    };
    r.html = function () { this.fase = this.mirando() ? "muestra" : "opc"; return `<p class="pt-enun" id="pt-ch-t">${this.mirando() ? "Fíjate en las chispas" : "¿Cuántas había?"}</p><div id="pt-ch-c">${this.cuerpo()}</div>`; };
    r.actualiza = function (el) {
      const f = this.mirando() ? "muestra" : "opc";
      if (f === this.fase) return;
      this.fase = f;
      const c = el.querySelector("#pt-ch-c"), t = el.querySelector("#pt-ch-t");
      if (c) c.innerHTML = this.cuerpo();
      if (t) t.textContent = "¿Cuántas había?";
    };
    return r;
  });

  T("sobra", "reflejos", "La que sobra", dif => {
    const n = P.nivel(dif);
    const ids = Object.keys(P.FORMAS), asim = P.ASIMETRICAS;
    let base, raro, cls3 = "", clsR = "";
    if (n === 0) { const d = P.mezclar(ids).slice(0, 2); base = d[0]; raro = d[1]; }
    else if (n === 1) { base = P.elegir(ids.filter(x => x !== "flor")); raro = base; clsR = "relleno"; }
    else { base = P.elegir(asim); raro = base; clsR = "espejo"; }
    const idx = P.rand(4);
    const ops = [0, 1, 2, 3].map(i => ({ html: P.forma(i === idx ? raro : base, i === idx ? clsR : cls3), aria: "Dibujo " + (i + 1), ok: i === idx }));
    return P.opciones("sobra", { enun: "Toca el dibujo que es distinto", ops, c: idx, estilo: "dibujos" });
  });

  // ===== 5. Movimiento (acelerómetro) =====
  T("agita", "movimiento", "Agita", dif => {
    const n = P.nivel(dif), meta = [100, 160, 240][n];
    const r = P.mov("agita", { enun: "¡Agita el móvil!", meta, e: 0 });
    r.paso = function (e, m) { const dev = Math.abs(m - 9.81); if (dev > 3) this.e += ((dev - 3) * e.dt) / 100; return this.e >= this.meta ? "ok" : null; };
    r.buena = function () { let x = null; for (let i = 0; i < 400 && !x; i++) x = this.evento({ k: "acel", x: 0, y: 0, z: 25, dt: 50 }); return x; };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-barra"><span class="pt-llena" id="pt-llena"></span></div>`; };
    r.actualiza = function (el) { const b = el.querySelector("#pt-llena"); if (b) b.style.width = Math.min(100, (this.e / this.meta) * 100) + "%"; };
    return r;
  });
  T("vuelta", "movimiento", "Dale la vuelta", dif => {
    const r = P.mov("vuelta", { enun: "Ponlo boca abajo y otra vez boca arriba", s0: 0, fase: 0 });
    r.paso = function (e) {
      if (!this.s0) { if (Math.abs(e.z) > 5) this.s0 = Math.sign(e.z); return null; }
      const z = e.z * this.s0;
      if (this.fase === 0 && z < -6) this.fase = 1;
      else if (this.fase === 1 && z > 6) return "ok";
      return null;
    };
    r.buena = function () { let x = null; [9.8, 9.8, -9.8, -9.8, 9.8].forEach(z => { x = this.evento({ k: "acel", x: 0, y: 0, z, dt: 100 }); }); return x; };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">Sujétalo bien: si lo sueltas, falla.</p>`; };
    return r;
  });
  T("bola", "movimiento", "Bola al agujero", dif => {
    const n = P.nivel(dif), rad = [11, 9, 7][n];
    const a = Math.random() * 6.28, d = 34 + Math.random() * 6;
    const agujero = { x: 50 + Math.cos(a) * d, y: 50 + Math.sin(a) * d, r: rad };
    const trampa = n === 2 ? { x: 100 - agujero.x, y: 100 - agujero.y, r: rad } : null;
    const r = P.mov("bola", { enun: "Inclina el móvil para llevar la bola al agujero", ag: agujero, tr: trampa, bx: 50, by: 50, vx: 0, vy: 0, limite: 20000 });
    r.paso = function (e) {
      const dt = Math.min(0.1, e.dt / 1000);
      this.vx += -e.x * 10 * dt; this.vy += e.y * 10 * dt;
      this.vx *= Math.max(0, 1 - 1.2 * dt); this.vy *= Math.max(0, 1 - 1.2 * dt);
      this.bx += this.vx * dt; this.by += this.vy * dt;
      if (this.bx < 6 || this.bx > 94) { this.vx *= -0.3; this.bx = Math.max(6, Math.min(94, this.bx)); }
      if (this.by < 6 || this.by > 94) { this.vy *= -0.3; this.by = Math.max(6, Math.min(94, this.by)); }
      if (this.tr && Math.hypot(this.bx - this.tr.x, this.by - this.tr.y) < this.tr.r * 0.8) return "mal";
      return Math.hypot(this.bx - this.ag.x, this.by - this.ag.y) < this.ag.r * 0.8 ? "ok" : null;
    };
    r.buena = function () {
      let x = null;
      for (let i = 0; i < 900 && !x; i++) {
        const ax = Math.max(-90, Math.min(90, 12 * (this.ag.x - this.bx) - 7 * this.vx)), ay = Math.max(-90, Math.min(90, 12 * (this.ag.y - this.by) - 7 * this.vy));
        x = this.evento({ k: "acel", x: -ax / 10, y: ay / 10, z: 5, dt: 33 });
      }
      return x;
    };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-lienzo"><span class="pt-agujero" style="left:${this.ag.x}%;top:${this.ag.y}%;width:${this.ag.r * 2}%;height:${this.ag.r * 2}%"></span>${this.tr ? `<span class="pt-agujero pt-trampa" style="left:${this.tr.x}%;top:${this.tr.y}%;width:${this.tr.r * 2}%;height:${this.tr.r * 2}%"></span>` : ""}<span class="pt-bola" id="pt-bola"></span></div>`;
    };
    r.actualiza = function (el) { const b = el.querySelector("#pt-bola"); if (b) { b.style.left = this.bx + "%"; b.style.top = this.by + "%"; } };
    return r;
  });
  T("pulso", "movimiento", "Pulso de cirujano", dif => {
    const n = P.nivel(dif), meta = [2000, 2500, 3000][n];
    const r = P.mov("pulso", { enun: "Mantén el móvil plano y quieto", meta, q: 0, bx: 0, by: 0, limite: 15000 });
    r.paso = function (e, m) {
      this.bx = e.x; this.by = e.y;
      const quieto = Math.abs(e.x) < 1.5 && Math.abs(e.y) < 1.5 && Math.abs(m - 9.81) < 0.7;
      this.q = quieto ? this.q + e.dt : 0;
      return this.q >= this.meta ? "ok" : null;
    };
    r.buena = function () { let x = null; for (let i = 0; i < 100 && !x; i++) x = this.evento({ k: "acel", x: 0, y: 0, z: 9.81, dt: 100 }); return x; };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><div class="pt-nivel"><span class="pt-burbuja" id="pt-burbuja"></span></div>`; };
    r.actualiza = function (el) { const b = el.querySelector("#pt-burbuja"); if (b) { b.style.left = 50 - Math.max(-5, Math.min(5, this.bx)) * 8 + "%"; b.style.top = 50 + Math.max(-5, Math.min(5, this.by)) * 8 + "%"; } };
    return r;
  });
  T("gira", "movimiento", "Gira", dif => {
    const r = P.mov("gira", { enun: "Gira el móvil de lado y vuelve a ponerlo recto", fase: 0 });
    r.paso = function (e) {
      if (this.fase === 0 && Math.abs(e.y) > 6) this.fase = 1;
      else if (this.fase === 1 && Math.abs(e.x) > 6.5) this.fase = 2;
      else if (this.fase === 2 && Math.abs(e.y) > 6 && Math.abs(e.x) < 3) return "ok";
      return null;
    };
    r.buena = function () { let x = null; [[0, 9.8], [9.8, 0], [0, 9.8]].forEach(a => { x = this.evento({ k: "acel", x: a[0], y: a[1], z: 0.5, dt: 100 }); }); return x; };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">Cualquier lado vale.</p>`; };
    return r;
  });

  // ===== 6. Voz (micrófono; sale desmarcada) =====
  const llena = (r, txt) => {
    r.enun = txt;
    r.html = function () { return `<p class="pt-enun">${P.esc(txt)}</p><div class="pt-barra"><span class="pt-llena" id="pt-llena"></span></div>`; };
    r.actualiza = function (el) { const b = el.querySelector("#pt-llena"); if (b) b.style.width = Math.min(100, ((this.acum || 0) / this.meta) * 100) + "%"; };
    return r;
  };
  T("sopla", "voz", "Sopla", dif => {
    const n = P.nivel(dif), r = P.vozb("sopla", { meta: [700, 900, 1200][n], acum: 0 });
    r.paso = function (e) { if (e.v > 0.35) this.acum += e.dt; return this.acum >= this.meta ? "ok" : null; };
    r.buena = function () { let x = null; for (let i = 0; i < 30 && !x; i++) x = this.evento({ k: "nivel", v: 0.9, dt: 100 }); return x; };
    return llena(r, "Sopla al micrófono para apagar la mecha un momento");
  });
  T("bum", "voz", "¡BUM!", dif => {
    const n = P.nivel(dif), r = P.vozb("bum", { meta: [600, 800, 1000][n], acum: 0 });
    r.paso = function (e) { if (e.v > 0.6) this.acum += e.dt; return this.acum >= this.meta ? "ok" : null; };
    r.buena = function () { let x = null; for (let i = 0; i < 30 && !x; i++) x = this.evento({ k: "nivel", v: 0.95, dt: 100 }); return x; };
    return llena(r, "¡Grita BUM fuerte hasta llenar la barra!");
  });
  T("silencio", "voz", "Silencio", dif => {
    const n = P.nivel(dif), meta = [2000, 2500, 3000][n];
    const r = P.vozb("silencio", { meta, cal: 0, base: 0, q: 0, limite: 12000 });
    r.paso = function (e) {
      if (this.cal < 500) { this.cal += e.dt; this.base = Math.max(this.base, e.v); return null; }
      if (e.v > Math.max(0.08, this.base * 2.2)) return "mal";
      this.q += e.dt;
      return this.q >= this.meta ? "ok" : null;
    };
    r.buena = function () { let x = null; for (let i = 0; i < 60 && !x; i++) x = this.evento({ k: "nivel", v: 0.01, dt: 100 }); return x; };
    r.mala = function () { for (let i = 0; i < 6; i++) this.evento({ k: "nivel", v: 0.01, dt: 100 }); return this.evento({ k: "nivel", v: 0.9, dt: 100 }); };
    r.enun = "Que la mesa entera esté callada";
    r.html = function () { return `<p class="pt-enun">Que la mesa entera esté callada</p><p class="pt-sub">${meta / 1000} segundos, ni un ruido</p>`; };
    return r;
  });

  // ===== 7. En voz alta (el grupo hace de juez) =====
  T("tres", "alta", "Tres cosas", dif => {
    const n = P.nivel(dif), k = n === 2 ? 5 : 3;
    return P.alta("tres", `Di ${k} ${P.elegir(C.TRES_COSAS)}`, "Sin pensarlo mucho");
  });
  T("palabracon", "alta", "Palabra con", dif => {
    const n = P.nivel(dif), s = P.elegir(C.PALABRA_CON);
    return P.alta("palabracon", n === 2 ? `Di 3 palabras con «-${s}-»` : `Di una palabra con «-${s}-»`, "");
  });
  T("trabalenguas", "alta", "Trabalenguas", dif => {
    const n = P.nivel(dif), v = n === 2 ? "tres veces seguidas" : "una vez";
    return P.alta("trabalenguas", `Dilo ${v}, sin trabarte`, P.elegir(C.TRABALENGUAS));
  });
  T("cuentaatras", "alta", "Cuenta atrás", dif => {
    const n = P.nivel(dif), idioma = P.elegir(C.CUENTA_ATRAS);
    return P.alta("cuentaatras", `Cuenta del ${n === 0 ? 5 : 10} al 1 en ${idioma}`, "");
  });
})();
