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
  SUBIDA_LARGA: [30, 60],         // 1 de cada 5 mechas es «larga»: sube más despacio
  LARGA: 0.2,
  MESETA_MAX: 30,                 // y luego aguanta al máximo entre 0 y 30 s, más a menudo poco que mucho
  // Duración de la mecha: misma forma y mismo azar, con todos los tiempos multiplicados (la media es la de siempre)
  MECHAS: [["corta", "Corta", 0.6], ["media", "Media", 1], ["larga", "Larga", 1.7]],
  ANTES: 0.06,                    // muy de vez en cuando (6 %) explota antes de llegar al máximo: el tramo lento tampoco es seguro
  NO_REPETIR: 6,                  // un tipo de prueba no vuelve hasta que han salido al menos otros 6
  ESPERA_INI: 1000,               // preguntas con opciones: los botones no responden el primer segundo...
  ESPERA_FALLO: 2000,             // ...y tras un fallo, los 2 primeros segundos de la siguiente
  VIDAS: [1, 2, 3, 5],
  NIVELES: [["suave", "Vergüenza"], ["normal", "Picante"], ["atrevido", "Sin filtro"]],
  FAMILIAS: [["numeros", "Números"], ["trivia", "Trivia"], ["letras", "Letras"], ["reflejos", "Reflejos y dedos"], ["movimiento", "Movimiento"], ["voz", "Voz"], ["alta", "En voz alta"]],
  PESO: { trivia: 3, letras: 2, numeros: 2, movimiento: 0.5 },   // la trivia sale más; letras y números, el doble que reflejos (tienen las pruebas de pensar); el movimiento, la mitad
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
  recientes: [],         // tipos que han salido (sin contar los reintentos tras un fallo), para no repetirlos pronto
  usos: {},              // cuántas veces ha salido cada tipo en esta partida (para repartir dentro de cada familia)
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
    return { vidas: 3, dif: "normal", nivel: "normal", mecha: "media", fams: { numeros: true, trivia: true, letras: true, reflejos: true, movimiento: true, voz: false, alta: true } };
  },
  limpiarPrefs(o) {
    const p = this.porDefecto();
    if (!o || typeof o !== "object") return p;
    if (this.VIDAS.includes(o.vidas)) p.vidas = o.vidas;
    if (this.DIFS.some(d => d[0] === o.dif)) p.dif = o.dif;
    if (o.nivel === "sin" || this.NIVELES.some(d => d[0] === o.nivel)) p.nivel = o.nivel;   // "sin" = sin prendas
    if (this.MECHAS.some(d => d[0] === o.mecha)) p.mecha = o.mecha;
    if (o.fams && typeof o.fams === "object") {
      this.FAMILIAS.forEach(f => { if (typeof o.fams[f[0]] === "boolean") p.fams[f[0]] = o.fams[f[0]]; });
      if (!this.FAMILIAS.some(f => p.fams[f[0]])) p.fams = this.porDefecto().fams;
    }
    return p;
  },
  leerPrefs() {
    let o = null;
    try { o = JSON.parse(localStorage.getItem(this.CLAVE)); } catch (e) {}
    const p = this.limpiarPrefs(o);
    // «Sin prendas» estaba antes en Ajustes: quien lo tenía puesto lo conserva aquí
    try {
      const c = JSON.parse(localStorage.getItem("cfg_patata"));
      if (c && c.prendas) { if (c.prendas === "sin") { p.nivel = "sin"; localStorage.setItem(this.CLAVE, JSON.stringify(p)); } delete c.prendas; localStorage.setItem("cfg_patata", JSON.stringify(c)); }
    } catch (e) {}
    return p;
  },
  guardarPrefs() { try { localStorage.setItem(this.CLAVE, JSON.stringify(this.prefs)); } catch (e) {} },

  // ---------- Ciclo de vida ----------
  fresh() { this.reiniciar(); },
  reiniciar() {
    this.limpiar();
    this.fase = "prep"; this.cfg = null; this.vidas = {}; this.ronda = 0; this.vigentes = []; this.usadasPrenda = [];
    this.usadasQ = new Set(); this.cambios = {}; this.prenda = null; this.explota = null; this.tiene = ""; this.mecha = null;
    this.reto = null; this.tipoActual = ""; this.ultimoTipo = ""; this.recientes = []; this.usos = {}; this.pasalaHasta = 0; this.flashHasta = 0; this.proxTic = 0;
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
    this.quitarEstallido();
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
      if (this.TIPOS[id].sonido && !this.sonidoOk()) return false;
      return true;
    });
  },
  // Las pruebas que se oyen no salen si el sonido de la app está apagado (en el iPhone, el interruptor de silencio también las apaga)
  sonidoOk() { try { return !(typeof window !== "undefined" && window.sound && window.sound.enabled === false); } catch (e) { return true; } },
  // Un tipo no vuelve hasta que han salido al menos otros 6 (o, con menos tipos disponibles, el máximo posible);
  // la trivia pesa más y el movimiento la mitad; dentro de la familia sale el tipo que menos ha salido
  elegirTipo(disp, ultimo) {
    const v = Math.max(0, Math.min(this.NO_REPETIR, disp.length - 1));
    const fuera = new Set(v ? this.recientes.slice(-v) : []);
    if (ultimo) fuera.add(ultimo);
    let cand = disp.filter(id => !fuera.has(id));
    if (!cand.length) cand = disp.filter(id => id !== ultimo);
    if (!cand.length) cand = disp;
    const peso = f => (this.PESO[f] === undefined ? 1 : this.PESO[f]);
    const fams = [...new Set(cand.map(id => this.TIPOS[id].fam))];
    const total = fams.reduce((s, f) => s + peso(f), 0);
    let x = Math.random() * total, fam = fams[fams.length - 1];
    for (const f of fams) { x -= peso(f); if (x < 0) { fam = f; break; } }
    const deLaFamilia = cand.filter(id => this.TIPOS[id].fam === fam);
    const menos = Math.min(...deLaFamilia.map(id => this.usos[id] || 0));
    return this.elegir(deLaFamilia.filter(id => (this.usos[id] || 0) === menos));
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
  // «dur» (corta, media o larga) multiplica todos los tiempos: la media dura lo de siempre.
  factorMecha(dur) { const m = this.MECHAS.find(x => x[0] === dur); return m ? m[2] : 1; },
  tiemposMecha(dur) {
    const f = this.factorMecha(dur);
    const larga = Math.random() < this.LARGA, R = larga ? this.SUBIDA_LARGA : this.SUBIDA;
    const sub = (R[0] + Math.random() * (R[1] - R[0])) * f;
    if (Math.random() < this.ANTES) return { sub, larga, total: Math.max(8, sub * (0.4 + 0.55 * Math.random())) };
    const meseta = this.MESETA_MAX * f * Math.pow(Math.random(), 2);
    return { sub, larga, total: sub + meseta };
  },
  // Quien pulsa «Encender la mecha» o «Otra mecha»: aquí se piden los permisos, dentro del gesto
  encender() {
    if (this.encendiendo) return Promise.resolve(false);
    if (this.fase === "prep") {
      if (!this.puedeEncender()) return Promise.resolve(false);
      this.sonar("playClick");
      this.guardarPrefs();
      this.cfg = {
        vidas: this.prefs.vidas, dif: this.prefs.dif, nivel: this.prefs.nivel === "sin" ? "normal" : this.prefs.nivel, mecha: this.prefs.mecha,
        fams: Object.assign({}, this.prefs.fams),
        jugadores: this.jug(), pase: this.ajuste("pase") === "corro" ? "corro" : "libre", prendas: this.prefs.nivel === "sin" ? "sin" : "con"
      };
      this.vidas = {}; this.cfg.jugadores.forEach(n => { this.vidas[n] = this.cfg.vidas; });
      this.ronda = 0; this.vigentes = []; this.usadasPrenda = []; this.usadasQ = new Set(); this.cambios = {}; this.apuntado = false; this.ganador = "";
      this.recientes = []; this.usos = {};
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
    const tm = this.tiemposMecha(this.cfg && this.cfg.mecha);
    this.mecha = { ini: t, fin: t + tm.total * 1000, sub: tm.sub * 1000 };
    this.fase = "mecha";
    if (this.cfg.pase === "corro") this.tiene = this.quienEmpieza();   // nunca un frito con el móvil
    this.explota = null; this.prenda = null; this.resumen = "";
    this.pasalaHasta = 0; this.flashHasta = 0; this.proxTic = 0; this.alt = false; this.ultT = t;
    this.ultimoTipo = ""; this.tipoActual = ""; this.reto = null;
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
    // Con el tic-tac ya al máximo, a la patata se le pone cara de susto (no dice cuánto falta: puede aguantar mucho)
    if (f >= 1 && !this._susto) { this._susto = true; const b = this.el("pt-bomba"), d = b && b.querySelector ? b.querySelector(".pt-b-img") : null; if (d && d.setAttribute) d.setAttribute("src", this.IMG + "bomba-susto.webp"); }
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
  // mismoTipo: tras un fallo sale otra del mismo tipo (no cuenta como una prueba más para el reparto);
  // castigo: si el fallo fue en una pregunta con opciones, los botones de la siguiente se bloquean 2 s
  nuevaPrueba(mismoTipo, castigo) {
    const disp = this.tiposDisponibles();
    if (!disp.length) return;
    let id;
    if (mismoTipo && this.tipoActual && disp.includes(this.tipoActual)) id = this.tipoActual;
    else {
      id = this.elegirTipo(disp, this.ultimoTipo);
      this.recientes.push(id); if (this.recientes.length > 30) this.recientes.shift();
      this.usos[id] = (this.usos[id] || 0) + 1;
    }
    this.crearReto(id, castigo);
  },
  crearReto(id, castigo) {
    this.tipoActual = id;
    this.reto = this.TIPOS[id].gen(this.cfg.dif);
    if (castigo && this.reto.bloqueo) this.reto.bloqueo = this.ESPERA_FALLO;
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
  acierto() {
    this.sonar("playBip");
    this.vibrar(25);
    this.flash("ok", 350);
    this.ultimoTipo = this.tipoActual;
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
    this.nuevaPrueba(true, !!(this.reto && this.reto.bloqueo));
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
    this.estallar();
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
  setPref(k, v) { this.sonar("playClick"); this.prefs[k] = v; this.guardarPrefs(); this.cerrarFila(); this.pintar(); },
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
    // La lista de prendas puede haber cambiado desde que se guardó la partida
    const hay = PatataContenido.PRENDAS.length;
    this.usadasPrenda = this.usadasPrenda.filter(i => i >= 0 && i < hay);
    if (this.prenda && !PatataContenido.PRENDAS[this.prenda.p]) this.prenda = null;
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
  // Los dibujos del juego: imágenes propias en assets/patata/ (salen de scripts/laminas-patata.py)
  IMG: "assets/patata/",
  img(nombre, cls) { return `<img class="${cls || "pt-img"}" src="${this.IMG}${nombre}.webp" alt="" draggable="false">`; },
  // La bomba: una patata con mecha de largo fijo y una chispa que chisporrotea (nunca se acorta: no enseña el tiempo)
  bombaSvg() {
    return `<span class="pt-bomba-dib" aria-hidden="true">${this.img("bomba", "pt-b-img")}${this.img("chispa", "pt-chispa")}</span>`;
  },
  estallidoSvg() {
    const p = [];
    for (let i = 0; i < 32; i++) {
      const a = (Math.PI * 2 * i) / 32, r = i % 2 ? 34 : 58 + (i % 4 === 0 ? 8 : 0);
      p.push((100 + Math.cos(a) * r * 1.25).toFixed(1) + "," + (62 + Math.sin(a) * r).toFixed(1));
    }
    const q = p.map(xy => { const [x, y] = xy.split(",").map(Number); return (100 + (x - 100) * 0.62).toFixed(1) + "," + (62 + (y - 62) * 0.62).toFixed(1); });
    return `<svg class="pt-estallido" viewBox="0 0 200 124" aria-hidden="true"><polygon class="fuera" points="${p.join(" ")}"/><polygon class="dentro" points="${q.join(" ")}"/></svg>`;
  },
  // El dibujo de la explosión: una imagen si ya la hay (ARTE.estallido), y si no, el de código
  estallidoHtml() {
    return this.ARTE.estallido ? `<img class="pt-estallido pt-estallido-img" src="${this.esc(this.ARTE.estallido)}" alt="" draggable="false">` : this.estallidoSvg();
  },
  bumHtml() {
    return `<h2 class="pt-bum" aria-label="¡BUM!">${["¡", "B", "U", "M", "!"].map((l, i) => `<span aria-hidden="true" style="--i:${i};--g:${[-14, 9, -6, 12, -10][i]}deg">${l}</span>`).join("")}</h2>`;
  },
  ascuasHtml() {
    return `<div class="pt-ascuas" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<span class="pt-ascua" style="left:${8 + ((i * 37) % 84)}%;--t:${(1.8 + ((i * 7) % 5) * 0.35).toFixed(2)}s;--d:${(1.1 + ((i * 3) % 7) * 0.28).toFixed(2)}s;--x:${((i % 2 ? 1 : -1) * (6 + (i * 5) % 18))}px"></span>`).join("")}</div>`;
  },

  // ---------- La explosión, a la vista ----------
  // Solo adorna: la partida ya está en «¿A quién le ha explotado?». La pantalla de la prueba no se borra: pasa a una capa
  // por encima y cada parte (las palabras de la pregunta, los botones, las teclas, el dibujo hecho añicos) sale volando.
  // La capa tapa los toques mientras dura, para que el dedo que iba a responder no marque a nadie sin querer.
  // Imágenes de la explosión; si falta alguna, se usa el dibujo hecho en código
  ARTE: { estallido: "assets/patata/estallido.webp", humo: ["assets/patata/humo-1.webp", "assets/patata/humo-2.webp"], trozos: ["assets/patata/trozo-1.webp", "assets/patata/trozo-2.webp", "assets/patata/tapa.webp", "assets/patata/cascotes.webp"] },
  BOOM_MS: 1500,
  TROZOS: ["M6 14 17 5l14 6 4 14-11 10-15-3z", "M4 20 12 7l17 2 7 12-9 13-16-2z", "M8 9l20-3 7 13-6 15-18-2-6-12z"],
  quitarEstallido() {
    if (this._boomT) { try { clearTimeout(this._boomT); } catch (e) {} this._boomT = null; }
    const c = this._boom;
    this._boom = null;
    try { if (c && c.parentNode) c.parentNode.removeChild(c); } catch (e) {}
  },
  estallar() {
    try {
      if (typeof document === "undefined" || typeof window === "undefined" || !document.body || typeof document.createElement !== "function") return false;
      const bomba = this.el("pt-bomba");
      if (!bomba || typeof bomba.querySelectorAll !== "function" || typeof bomba.cloneNode !== "function" || typeof document.body.appendChild !== "function") return false;
      this.quitarEstallido();
      const calma = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      const W = window.innerWidth || 360, H = window.innerHeight || 640, ox = W / 2, oy = H * 0.42;
      const capa = document.createElement("div");
      capa.className = "pt-boom" + (calma ? " calma" : "");
      capa.setAttribute("aria-hidden", "true");
      capa.style.setProperty("--ox", ox.toFixed(0) + "px");
      capa.style.setProperty("--oy", oy.toFixed(0) + "px");
      if (!calma) {
        const anicos = this.trocear(bomba, ox, oy, W, H);
        // La pantalla de la prueba se muda a la capa tal cual (sin sus id: la siguiente mecha estrena los suyos)
        const prueba = bomba.querySelector(".pt-prueba");
        const sube = prueba ? prueba.scrollTop || 0 : 0;
        bomba.removeAttribute("id");
        bomba.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
        if (prueba && sube) prueba.style.translate = `0 ${-sube}px`;
        capa.appendChild(bomba);
        anicos.forEach(a => capa.appendChild(a));
      }
      capa.insertAdjacentHTML("beforeend", this.fuegosHtml(calma, W, H));
      document.body.appendChild(capa);
      this._boom = capa;
      this._boomT = setTimeout(() => { this._boomT = null; this.quitarEstallido(); }, calma ? 700 : this.BOOM_MS);
      return true;
    } catch (e) { return false; }
  },
  // Hacia dónde y cómo sale volando algo que está en (cx, cy): se aleja del centro de la explosión, girando
  vuelo(el, cx, cy, ox, oy, W, H) {
    const lejos = Math.hypot(cx - ox, cy - oy), M = Math.max(W, H);
    const a = (lejos < 10 ? Math.random() * Math.PI * 2 : Math.atan2(cy - oy, cx - ox)) + (Math.random() - 0.5) * 0.8;
    const f = M * (0.55 + Math.random() * 0.6);
    const st = el.style;
    st.setProperty("--dx", (Math.cos(a) * f).toFixed(0) + "px");
    st.setProperty("--dy", (Math.sin(a) * f + H * 0.12).toFixed(0) + "px");
    st.setProperty("--rot", ((Math.random() < 0.5 ? -1 : 1) * (140 + Math.random() * 460)).toFixed(0) + "deg");
    st.setProperty("--d", Math.min(110, (lejos / M) * 170).toFixed(0) + "ms");
    st.setProperty("--t", (760 + Math.random() * 480).toFixed(0) + "ms");
    el.classList.add("pt-boom-p");
  },
  // Parte un texto en palabras sueltas (o en letras, si son una o dos palabras) para que cada una vuele por su lado
  enPalabras(n) {
    const txt = String(n.textContent || "").trim();
    if (!txt) return;
    const letras = txt.split(/\s+/).length <= 2 && txt.length <= 16;
    const nodos = [], w = document.createTreeWalker(n, 4);
    while (w.nextNode()) nodos.push(w.currentNode);
    nodos.forEach(t => {
      if (!/\S/.test(t.nodeValue) || !t.parentNode) return;
      const f = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(tok => {
        if (!tok) return;
        if (!/\S/.test(tok)) { f.appendChild(document.createTextNode(tok)); return; }
        (letras ? Array.from(tok) : [tok]).forEach(x => { const s = document.createElement("span"); s.className = "pt-boom-w"; s.textContent = x; f.appendChild(s); });
      });
      t.parentNode.replaceChild(f, t);
    });
  },
  // Prepara cada parte de la pantalla para salir volando; devuelve los añicos de los dibujos grandes (copias recortadas)
  trocear(bomba, ox, oy, W, H) {
    const TEXTOS = ".pt-enun,.pt-sub,.pt-expr,.pt-palabra,.pt-colorpal,.pt-pasala-t,.pt-pasala-p,.pt-contador,.pt-tiene-t,.pt-comb";
    const PIEZAS = ".pt-boom-w,.pt-op,.pt-tecla,.pt-ficha,.pt-visor,.pt-carta,.pt-color,.pt-gordo,.pt-fila,.pt-barra,.pt-dib,.pt-altavoz,.pt-esp-fig,.pt-esp-t,.pt-mm-flecha,.pt-mm-t,.pt-bomba-dib,.pt-pc-aviso,.pt-tiene .ficha";
    const GRANDES = ".pt-lienzo,.pt-nivel,.pt-pesca,.pt-reloj,.pt-ord,.pt-sv-dib";
    const TODO = PIEZAS + "," + GRANDES;
    bomba.querySelectorAll(TEXTOS).forEach(n => { if (!n.closest(GRANDES)) this.enPalabras(n); });
    const sueltas = Array.from(bomba.querySelectorAll(TODO)).filter(n => !(n.parentElement && n.parentElement.closest(TODO)));
    // Lo que no está en ninguna lista también vuela, entero
    const sobras = (n, prof) => Array.from(n.children).forEach(h => {
      if (h.matches(TODO)) return;
      if (!h.querySelector(TODO)) sueltas.push(h);
      else if (prof < 4) sobras(h, prof + 1);
    });
    sobras(bomba, 0);
    const medidas = sueltas.map(n => ({ n, r: n.getBoundingClientRect(), grande: n.matches(GRANDES) })).filter(x => x.r.width > 0 && x.r.height > 0);
    const anicos = [];
    medidas.forEach(({ n, r, grande }) => {
      if (!grande) {
        if (window.getComputedStyle && window.getComputedStyle(n).display === "inline") n.style.display = "inline-block";
        this.vuelo(n, r.left + r.width / 2, r.top + r.height / 2, ox, oy, W, H);
        return;
      }
      // Un dibujo grande se rompe en seis añicos, como un cristal: seis copias, cada una recortada en un triángulo
      const j = () => 30 + Math.random() * 40;
      const c = [j(), j()], arriba = [j(), 0], abajo = [j(), 100];
      const borde = [[0, 0], arriba, [100, 0], [100, 100], abajo, [0, 100]];
      borde.forEach((a, i) => {
        const b = borde[(i + 1) % borde.length];
        const k = n.cloneNode(true);
        if (k.removeAttribute) k.removeAttribute("id");
        k.querySelectorAll("[id]").forEach(x => x.removeAttribute("id"));
        k.style.cssText += `;position:fixed;left:${r.left.toFixed(1)}px;top:${r.top.toFixed(1)}px;width:${r.width.toFixed(1)}px;height:${r.height.toFixed(1)}px;margin:0;max-width:none;max-height:none;aspect-ratio:auto;clip-path:polygon(${a[0].toFixed(1)}% ${a[1].toFixed(1)}%,${b[0].toFixed(1)}% ${b[1].toFixed(1)}%,${c[0].toFixed(1)}% ${c[1].toFixed(1)}%)`;
        k.classList.add("pt-boom-f");
        const mx = (a[0] + b[0] + c[0]) / 300, my = (a[1] + b[1] + c[1]) / 300;
        this.vuelo(k, r.left + r.width * mx, r.top + r.height * my, r.left + r.width * c[0] / 100, r.top + r.height * c[1] / 100, W, H);
        anicos.push(k);
      });
      n.style.visibility = "hidden";
    });
    return anicos;
  },
  // Fogonazo, ondas, bola de fuego, chispas, humo y trozos de patata
  fuegosHtml(calma, W, H) {
    if (calma) return `<span class="pt-boom-flash"></span>`;
    const M = Math.max(W, H), az = (a, b) => a + Math.random() * (b - a);
    let h = `<span class="pt-boom-onda"></span><span class="pt-boom-onda b"></span><div class="pt-boom-nube">${this.estallidoHtml()}</div>`;
    for (let i = 0; i < 7; i++) {
      const a = az(0, Math.PI * 2), d = az(0.12, 0.34) * M, w = az(0.3, 0.55) * Math.min(W, H);
      const dentro = this.ARTE.humo.length ? `<img src="${this.esc(this.ARTE.humo[i % this.ARTE.humo.length])}" alt="" draggable="false">` : "";
      h += `<span class="pt-boom-humo${dentro ? " img" : ""}" style="--w:${w.toFixed(0)}px;--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - M * 0.14).toFixed(0)}px;--t:${az(1100, 1450).toFixed(0)}ms;--d:${az(40, 220).toFixed(0)}ms">${dentro}</span>`;
    }
    for (let i = 0; i < 30; i++) {
      const a = (360 / 30) * i + az(-5, 5);
      h += `<span class="pt-boom-ch${i % 3 === 0 ? " n" : ""}" style="--a:${a.toFixed(0)}deg;--r:${(az(0.38, 0.8) * M).toFixed(0)}px;--l:${az(16, 46).toFixed(0)}px;--t:${az(430, 760).toFixed(0)}ms;--d:${az(0, 90).toFixed(0)}ms"></span>`;
    }
    for (let i = 0; i < 10; i++) {
      const a = az(0, Math.PI * 2), f = az(0.45, 0.95) * M, w = az(26, 58);
      const img = this.ARTE.trozos.length ? this.ARTE.trozos[i % this.ARTE.trozos.length] : "";
      const dib = img ? `<img src="${this.esc(img)}" alt="" draggable="false">` : `<svg viewBox="0 0 40 40"><path d="${this.TROZOS[i % this.TROZOS.length]}"/><circle cx="${14 + (i % 3) * 5}" cy="${15 + (i % 2) * 7}" r="1.6"/></svg>`;
      h += `<span class="pt-boom-tr pt-boom-p" style="--w:${w.toFixed(0)}px;--dx:${(Math.cos(a) * f).toFixed(0)}px;--dy:${(Math.sin(a) * f + H * 0.18).toFixed(0)}px;--rot:${((i % 2 ? 1 : -1) * az(200, 720)).toFixed(0)}deg;--t:${az(850, 1300).toFixed(0)}ms;--d:${az(0, 70).toFixed(0)}ms">${dib}</span>`;
    }
    return h + `<span class="pt-boom-flash"></span>`;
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

  // Opción plegada de la preparación (Fila vive en ajustes.js; sin ella, se pinta abierta)
  fila(id, label, valor, cuerpo) {
    if (typeof Fila !== "undefined") return Fila.html({ id, label, valor, cuerpo });
    return `<div class="fila-op abierta"><p class="stage-kicker">${label}</p><div class="fila-op-cuerpo">${cuerpo}</div></div>`;
  },
  cerrarFila() { if (typeof Fila !== "undefined") Fila.abierta = null; },

  prepHtml() {
    const p = this.prefs, n = this.jug(), sin = p.nivel === "sin";
    const pocos = n.length < 3;
    const fams = this.FAMILIAS.filter(f => p.fams[f[0]]).length;
    const nom = (lista, v) => (lista.find(x => x[0] === v) || ["", ""])[1];
    return `<div class="pt pt-prep" data-fase="prep">
      <div class="pt-col">
        <div class="filas">
        ${this.fila("pt-vidas", "Vidas", p.vidas,
          `<div class="tab-chips pt-chips" role="group" aria-label="Vidas">${this.VIDAS.map(v => this.chip(String(v), p.vidas === v, `Patata.setPref('vidas',${v})`)).join("")}</div>`)}
        ${this.fila("pt-dif", "Dificultad", nom(this.DIFS, p.dif),
          `<div class="tab-chips pt-chips" role="group" aria-label="Dificultad">${this.DIFS.map(d => this.chip(d[1], p.dif === d[0], `Patata.setPref('dif','${d[0]}')`)).join("")}</div>`)}
        ${this.fila("pt-fams", "Pruebas", fams === this.FAMILIAS.length ? "Todas" : `${fams} de ${this.FAMILIAS.length}`,
          `<div class="tab-chips pt-chips" role="group" aria-label="Pruebas que pueden salir">${this.FAMILIAS.map(f => this.chip(f[0] === "voz" ? "Voz (micrófono)" : f[1], !!p.fams[f[0]], `Patata.alternarFamilia('${f[0]}')`)).join("")}</div>
           <p class="pt-nota">Movimiento pide permiso al encender la mecha en iPhone. Voz usa el micrófono solo mientras dura la mecha.</p>`)}
        ${this.fila("pt-mecha", "Mecha", nom(this.MECHAS, p.mecha),
          `<div class="tab-chips pt-chips" role="group" aria-label="Duración de la mecha">${this.MECHAS.map(d => this.chip(d[1], p.mecha === d[0], `Patata.setPref('mecha','${d[0]}')`)).join("")}</div>
           <p class="pt-nota">${p.mecha === "corta" ? "Corta: rondas rápidas, de unos 25 segundos de media." : p.mecha === "larga" ? "Larga: da tiempo a más pruebas, algo más de un minuto de media." : "Media: unos 40 segundos de media."} Nunca se sabe cuándo explota.</p>`)}
        ${this.fila("pt-prendas", "Prendas", sin ? "Sin prendas" : nom(this.NIVELES, p.nivel),
          `<div class="tab-chips pt-chips" role="group" aria-label="Prendas">${this.chip("Sin prendas", sin, `Patata.setPref('nivel','sin')`)}${this.NIVELES.map(d => this.chip(d[1], p.nivel === d[0], `Patata.setPref('nivel','${d[0]}')`)).join("")}</div>
           <p class="pt-nota">${sin ? "Sin prendas: solo cuentan las vidas." : p.nivel === "suave" ? "Vergüenza: hacer el ridículo y enseñar el móvil." : p.nivel === "normal" ? "Picante: confesiones y ligoteo. Incluye las de vergüenza." : "Sin filtro: sin tabúes y con algo de contacto si la otra persona quiere. Incluye las demás."}${sin ? "" : " Las prendas son para adultos."}</p>`)}
        </div>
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
    this.quitarEstallido();
    this._susto = false;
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
    el.innerHTML = r.html();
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
      <div class="pt-llamas">${this.estallidoHtml()}${this.bumHtml()}${this.ascuasHtml()}</div>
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
  // Palabras que la app conoce (las de las pruebas, las frases y las cartas de Time's Up y Adivínalo si están cargadas),
  // normalizadas. «Letra que falta» no ofrece una opción que forme una de ellas, para que solo encaje una.
  // OTRAS_PALABRAS: palabras corrientes que salen al cambiar una letra de las de las pruebas y no están en ninguna lista.
  OTRAS_PALABRAS: ["CABELLO", "PIRAGUAS", "MOLÓN", "MALÓN", "PALPO", "MARCADO", "CERTERO", "PATITA", "CAMISITA", "FRISA", "CARACUL"],
  conocidas() {
    if (this._conocidas) return this._conocidas;
    const s = new Set(), P = this;
    const mete = x => {
      if (typeof x === "string") x.split(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/).forEach(p => { if (p.length >= 3) s.add(P.norm(p)); });
      else if (Array.isArray(x)) x.forEach(mete);
      else if (x && typeof x === "object") Object.values(x).forEach(mete);
    };
    mete(PatataContenido.PALABRAS); mete(PatataContenido.FRASES); mete(PatataContenido.VF); mete(this.OTRAS_PALABRAS);
    try { if (typeof TIMESUP_CARTAS !== "undefined") mete(TIMESUP_CARTAS); } catch (e) { /* sin Time's Up */ }
    try { if (typeof AdivinaPalabras !== "undefined") mete(AdivinaPalabras.DATOS); } catch (e) { /* sin Adivínalo */ }
    this._conocidas = s;
    return s;
  },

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
  forma(id, cls) { return this.img(id, "pt-sv-img" + (cls ? " " + cls : "")); },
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
    // bloqueo: milisegundos en los que los botones se ven pero no responden (se «entintan»); tras un fallo, el siguiente reto sube a 2 s
    const r = this.base(tipo, { kind: "opc", enun: o.enun, enunCss: o.enunCss || "", sub: o.sub || "", previo: o.previo || "", ops: o.ops, c: o.c, estilo: o.estilo || "", qid: o.qid, repinta: false, bloqueo: this.ESPERA_INI });
    r.espera = function () { return this.t < this.bloqueo; };
    r.evento = function (e) { return e.k === "opc" && !this.espera() ? (e.v === this.c ? "ok" : "mal") : null; };
    r.buena = function () { this.t = Math.max(this.t, this.bloqueo); return this.evento({ k: "opc", v: this.c }); };
    r.mala = function () { this.t = Math.max(this.t, this.bloqueo); return this.evento({ k: "opc", v: (this.c + 1) % this.ops.length }); };
    r.html = function () {
      const w = this.espera();
      return `<p class="pt-enun"${this.enunCss ? ` style="${this.enunCss}"` : ""}>${P.esc(this.enun)}</p>${this.sub ? `<p class="pt-sub">${P.esc(this.sub)}</p>` : ""}${this.previo}` +
        `<div class="pt-ops pt-ops-${this.ops.length}${this.estilo ? " pt-" + this.estilo : ""}${w ? " espera" : ""}" style="--espera:${this.bloqueo}ms">${this.ops.map((x, i) => `<button type="button" class="pt-op" data-k="opc" data-v="${i}"${w ? " disabled" : ""}${x.aria ? ` aria-label="${P.esc(x.aria)}"` : ""}${x.css ? ` style="${x.css}"` : ""}>${x.html !== undefined ? x.html : P.esc(x.t)}</button>`).join("")}</div>`;
    };
    r.actualiza = function (el) {
      if (!el.querySelector) return;
      const w = this.espera(), c = el.querySelector(".pt-ops");
      if (c && c.classList) c.classList.toggle("espera", w);
      const bs = el.querySelectorAll(".pt-op");
      for (let i = 0; i < bs.length; i++) bs[i].disabled = w;
    };
    return r;
  },
  // Opciones de texto de una pregunta del banco, barajadas (o en su orden si fijo)
  opcionesDe(tipo, q, fijo) {
    let ops = q.o.map((t, i) => ({ t, ok: i === q.c }));
    if (!fijo) ops = this.mezclar(ops);
    return this.opciones(tipo, { enun: q.t, ops, c: ops.findIndex(x => x.ok), qid: q.id });
  },

  // Teclado propio de tinta (nunca el del móvil), sin «Aceptar»: al teclear el número correcto se acepta solo y, si se completan
  // tantas cifras como tiene la respuesta sin acertar, es un fallo y se borra. Solo «Más o menos» (envia) lleva un botón «Probar»,
  // porque allí no se sabe cuántas cifras tiene la respuesta.
  teclado(tipo, o) {
    const P = this, sol = String(o.sol);
    const r = this.base(tipo, { kind: "tec", enun: o.enun, expr: o.expr || "", exprHtml: o.exprHtml || "", sol, buf: "", ver: o.ver || 0, verTxt: o.verTxt || "Memoriza", fmt: o.fmt || null, envia: !!o.envia, pista: null, limite: o.limite || 0, revuelto: !!o.revuelto, repinta: false });
    const hueco = o.envia ? "a" : "";
    if (o.revuelto) { const d = this.mezclar([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); r.teclas = d.slice(0, 9).concat([hueco, d[9], "b"]); }
    else r.teclas = [1, 2, 3, 4, 5, 6, 7, 8, 9, hueco, 0, "b"];
    r.viendo = function () { return this.ver > 0 && this.t < this.ver; };
    r.probar = function () {
      if (!this.buf) return null;
      const g = Number(this.buf), s = Number(this.sol);
      this.buf = "";
      if (g === s) return "ok";
      this.pista = { g, d: g < s ? "mas" : "menos" };
      return null;
    };
    r.evento = function (e) {
      if (this.viendo()) return null;
      if (e.k === "tec") {
        if (this.envia) { if (this.buf.length < 7) this.buf += String(e.v); return null; }
        if (this.buf.length >= this.sol.length) this.buf = "";
        this.buf += String(e.v);
        if (this.buf === this.sol) return "ok";
        if (this.buf.length >= this.sol.length) { this.buf = ""; return "mal"; }
        return null;
      }
      if (e.k === "borra") { this.buf = this.buf.slice(0, -1); return null; }
      if (e.k === "acepta" && this.envia) return this.probar();
      return null;
    };
    r.buena = function () {
      if (this.ver) this.t = this.ver;
      this.buf = "";
      let x = null;
      for (const ch of this.sol) x = this.evento({ k: "tec", v: ch });
      return this.envia ? this.evento({ k: "acepta" }) : x;
    };
    r.mala = function () {
      if (this.ver) this.t = this.ver;
      this.buf = "";
      if (this.envia) { this.t = (this.limite || 1) + 1; return this.tic(0); }
      let x = null;
      for (let i = 0; i < this.sol.length; i++) x = this.evento({ k: "tec", v: i === this.sol.length - 1 ? (Number(this.sol[i]) + 1) % 10 : this.sol[i] });
      return x;
    };
    r.mostrado = function () { return this.fmt ? this.fmt(this.buf) : this.buf; };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p>` +
        (this.exprHtml ? `<div class="pt-expr pt-expr-dib" id="pt-expr">${this.exprHtml}</div>` : this.expr ? `<p class="pt-expr" id="pt-expr">${P.esc(this.expr)}</p>` : "") +
        (this.envia ? `<div class="pt-pista" id="pt-pista"></div>` : "") +
        `<div class="pt-visor" id="pt-visor" role="status">&nbsp;</div>` +
        `<div class="pt-teclado" id="pt-teclado">${this.teclas.map(k => k === "b" ? `<button type="button" class="pt-tecla pt-tecla-f" data-k="borra">Borrar</button>` : k === "a" ? `<button type="button" class="pt-tecla pt-tecla-f pt-tecla-ok" data-k="acepta">Probar</button>` : k === "" ? `<span class="pt-tecla-v" aria-hidden="true"></span>` : `<button type="button" class="pt-tecla" data-k="tec" data-v="${k}">${k}</button>`).join("")}</div>`;
    };
    r.actualiza = function (el) {
      const v = el.querySelector("#pt-visor"), x = el.querySelector("#pt-expr"), t = el.querySelector("#pt-teclado");
      if (v) v.textContent = this.viendo() ? this.verTxt : (this.mostrado() || " ");
      if (x && this.ver && !this.exprVisible) x.style.visibility = this.viendo() ? "visible" : "hidden";
      if (t && t.classList) t.classList.toggle("off", this.viendo());
      const p = el.querySelector("#pt-pista");
      if (p && this.envia) {
        const k = this.pista ? this.pista.d + ":" + this.pista.g : "";
        if (p.dataset && p.dataset.firma !== k) {
          p.dataset.firma = k;
          p.innerHTML = this.pista
            ? `<svg viewBox="0 0 40 40" class="pt-mm-flecha ${this.pista.d}" aria-hidden="true"><path d="M20 35V8M9 19 20 7l11 12"/></svg><span class="pt-mm-t">${this.pista.d === "mas" ? "MÁS" : "MENOS"}</span><span class="pt-mm-g">que ${this.pista.g}</span>`
            : "";
        }
      }
    };
    return r;
  },

  // Fichas de letras para tocar: «orden» (en el orden de meta) o «vocales» (todas las vocales, en cualquier orden)
  fichas(tipo, o) {
    const P = this;
    const r = this.base(tipo, { kind: "fic", enun: o.enun, sub: o.sub || "", fichas: o.letras.map(t => ({ t, hecha: false })), meta: o.meta || [], modo: o.modo, pos: 0, sep: o.sep || "", repinta: true });   // sep: fichas de palabras enteras (se separan en el visor)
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
        (this.modo === "orden" ? `<div class="pt-visor${this.sep ? " pt-visor-pal" : ""}">${P.esc(this.meta.slice(0, this.pos).join(this.sep)) || "&nbsp;"}</div>` : "") +
        `<div class="pt-fichas${this.sep ? " pt-fichas-pal" : ""}">${this.fichas.map((f, i) => `<button type="button" class="pt-ficha${f.hecha ? " hecha" : ""}" data-k="ficha" data-v="${i}" ${f.hecha ? "disabled" : ""}>${P.esc(f.t)}</button>`).join("")}</div>`;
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
// Las pruebas: 77 tipos en 7 familias (v4: 10 nuevas de pensar unos segundos y «Letra que falta» más difícil). Cada una se registra con T(id, familia, nombre, gen(dificultad)).
// ---------------------------------------------------------------------
Patata.TIPOS = {};
(function () {
  const P = Patata, C = PatataContenido;
  const T = (id, fam, nombre, gen, extra) => { P.TIPOS[id] = Object.assign({ id, fam, nombre, gen }, extra); };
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
    const g = pos.map((p, i) => `<image href="${P.IMG}${i < k ? "patata" : P.elegir(resto)}.webp" x="${(p.x - 6.5).toFixed(1)}" y="${(p.y * 0.8 - 6.5).toFixed(1)}" width="13" height="13"/>`).join("");
    return { k, html: `<svg viewBox="0 0 100 80" class="pt-sv-dib" role="img" aria-label="Dibujos">${g}</svg>` };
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
  // --- Pruebas que piden pensar unos segundos (v4) ---
  // Cuentas en cadena: «Empieza en 7 · suma 5 · por 2 · resta 4». 2, 3 o 4 pasos; siempre enteros y sin pasar de 150
  T("cadena", "numeros", "Cuentas en cadena", dif => {
    const n = P.nivel(dif), pasos = [2, 3, 4][n];
    let v = P.ent(2, n ? 15 : 9);
    const lineas = [`Empieza en ${v}`];
    for (let i = 0; i < pasos; i++) {
      const ops = ["mas", "menos"];
      if (n >= 1 && v <= 30) ops.push("por");
      if (n === 2 && v % 2 === 0 && v >= 6) ops.push("mitad");
      let o = P.elegir(ops);
      if (o === "menos" && v <= 3) o = "mas";
      if (o === "mas") { const b = P.ent(2, n ? 15 : 9); v += b; lineas.push(`suma ${b}`); }
      else if (o === "menos") { const b = P.ent(1, Math.min(v - 1, n ? 15 : 9)); v -= b; lineas.push(`resta ${b}`); }
      else if (o === "por") { const b = v <= 12 ? P.ent(2, 3) : 2; v *= b; lineas.push(b === 2 ? "multiplica por 2" : "multiplica por 3"); }
      else { v /= 2; lineas.push("quédate con la mitad"); }
    }
    return P.teclado("cadena", { enun: "Haz las cuentas en orden", exprHtml: `<ol class="pt-pasos">${lineas.map(x => `<li>${P.esc(x)}</li>`).join("")}</ol>`, sol: v });
  });
  // ¿Cuántos son pares? Una fila de números; en difícil, múltiplos de 3
  T("pares", "numeros", "¿Cuántos son…?", dif => {
    const n = P.nivel(dif), k = [6, 8, 10][n], R = [[1, 20], [10, 99], [10, 99]][n];
    const tres = n === 2 && P.rand(2), cumple = x => (tres ? x % 3 === 0 : x % 2 === 0);
    let nums, c;
    do { nums = Array.from({ length: k }, () => P.ent(R[0], R[1])); c = nums.filter(cumple).length; } while (c < 1 || c > k - 1);
    return P.teclado("pares", { enun: tres ? "¿Cuántos son múltiplos de 3?" : "¿Cuántos números son pares?", exprHtml: `<p class="pt-frase pt-nums">${nums.join("  ")}</p>`, sol: c });
  });
  // La vuelta en céntimos: «Cuesta 3,40 €. Pagas con 5 €»; en difícil, dos cosas
  const euros = c => (c / 100).toFixed(2).replace(".", ",") + " €";
  T("cambio", "numeros", "La vuelta", dif => {
    const n = P.nivel(dif);
    let txt, sol;
    if (n === 0) { const p = P.ent(1, 9) * 50; txt = `Algo cuesta ${euros(p)} y pagas con 5 €.`; sol = 500 - p; }
    else if (n === 1) { const p = P.ent(11, 95) * 10; txt = `Algo cuesta ${euros(p)} y pagas con 10 €.`; sol = 1000 - p; }
    else {
      const p1 = P.ent(21, 90) * 5, p2 = P.ent(21, (900 - p1) / 5) * 5;   // entre los dos, como mucho 9 €
      txt = `Compras dos cosas: una de ${euros(p1)} y otra de ${euros(p2)}. Pagas con 10 €.`; sol = 1000 - p1 - p2;
    }
    return P.teclado("cambio", { enun: "¿Cuántos céntimos te devuelven?", exprHtml: `<p class="pt-frase">${P.esc(txt)}</p>`, sol });
  });
  // ¿Qué día será? «Hoy es martes. ¿Qué día será dentro de 10 días?»; en difícil, también hacia atrás
  const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
  T("dias", "numeros", "¿Qué día será?", dif => {
    const n = P.nivel(dif), hoy = P.rand(7);
    const k = [P.ent(2, 6), P.ent(8, 25), P.ent(15, 60)][n], atras = n === 2 && P.rand(2);
    const sol = ((hoy + (atras ? -k : k)) % 7 + 7) % 7;
    const otros = P.mezclar([0, 1, 2, 3, 4, 5, 6].filter(d => d !== sol)).slice(0, 3);
    const ops = [sol].concat(otros).sort((a, b) => a - b).map(d => ({ t: DIAS[d], ok: d === sol }));
    return P.opciones("dias", { enun: atras ? `Hoy es ${DIAS[hoy]}. ¿Qué día fue hace ${k} días?` : `Hoy es ${DIAS[hoy]}. ¿Qué día será dentro de ${k} días?`, ops, c: ops.findIndex(x => x.ok) });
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
  // La palabra «ROJO» escrita en azul. A veces se pide el color de la tinta y a veces lo que dice la palabra:
  // el enunciado lo deja claro y las dos cosas siempre salen entre las opciones
  T("colores", "trivia", "Colores trampa", dif => {
    const n = P.nivel(dif), k = n === 0 ? 3 : 4;
    const palabra = P.elegir(COL), tinta = P.elegir(COL.filter(c => c !== palabra));
    const modo = P.rand(2) ? "tinta" : "palabra", objetivo = modo === "tinta" ? tinta : palabra;
    const otros = P.mezclar(COL.filter(c => c !== tinta && c !== palabra)).slice(0, k - 2);
    const ops = P.mezclar([tinta, palabra].concat(otros)).map(c => ({ t: c.toUpperCase(), ok: c === objetivo }));
    const r = P.opciones("colores", { enun: modo === "tinta" ? "¿De qué color está escrita?" : "¿Qué color dice?", sub: modo === "tinta" ? "El color de la tinta, no lo que dice" : "Lo que dice, no el color de la tinta", previo: `<p class="pt-colorpal" style="color:${P.COLORES[tinta]}">${palabra.toUpperCase()}</p>`, ops, c: ops.findIndex(x => x.ok) });
    r.modo = modo; r.palabra = palabra; r.tinta = tinta;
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
  // Letra que falta.
  // Fácil: falta una vocal y las otras opciones son consonantes (solo encaja una).
  // Normal: falta una vocal sin tilde y las otras opciones también son vocales. Nunca la última letra (PATO/PATA)
  //   y nunca una vocal cuyo cambio forme otra palabra conocida.
  // Difícil: ortografía. Falta una letra que se confunde al oído (B/V, G/J, LL/Y, C/Z/S) y hay que saber cuál es.
  const ORTO = [
    [/B|V/, ["B", "V"]],
    [/LL|Y(?=[AEIOU])/, ["LL", "Y"]],
    [/[GJ](?=[EI])/, ["G", "J"]],
    [/C(?=[EI])|Z(?=[EI])/, ["C", "Z", "S"]],
    [/Z(?=[AOU])/, ["Z", "S"]]
  ];
  const huecos = w => {
    const res = [];
    for (let j = 1; j < w.length - 1; j++) {
      for (const [re, grupo] of ORTO) {
        const m = w.slice(j).match(re);
        if (m && m.index === 0 && grupo.includes(m[0])) { res.push({ j, l: m[0], grupo }); break; }
      }
    }
    return res.filter(h => !(h.l === "Y" && w.slice(h.j - 1, h.j) === "L"));
  };
  T("falta", "letras", "Letra que falta", dif => {
    const n = P.nivel(dif), conocidas = P.conocidas();
    const forma = (w, j, l, quita) => w.slice(0, j) + l + w.slice(j + quita);
    const pinta = (w, j, quita) => w.slice(0, j).split("").concat(["_"], w.slice(j + quita).split("")).join(" ");
    const fin = (w, j, quita, buena, otras, sub) => {
      const ops = P.mezclar([buena].concat(otras)).map(c => ({ t: c, ok: c === buena }));
      return P.opciones("falta", { enun: n === 2 ? "¿Qué letra falta? Ojo con la ortografía" : "¿Qué letra falta?", sub, previo: `<p class="pt-palabra">${P.esc(pinta(w, j, quita))}</p>`, ops, c: ops.findIndex(x => x.ok), estilo: "letras" });
    };
    if (n === 2) {
      for (let i = 0; i < 40; i++) {
        const w = palabra(5, 11), hs = huecos(w[0]);
        if (!hs.length) continue;
        const h = P.elegir(hs);
        const otras = h.grupo.filter(l => l !== h.l && !conocidas.has(P.norm(forma(w[0], h.j, l, h.l.length))));
        if (otras.length) return fin(w[0], h.j, h.l.length, h.l, otras, "Pista: " + w[1]);
      }
    }
    if (n >= 1) {
      for (let i = 0; i < 40; i++) {
        const w = palabra(5, 9), cand = [];
        for (let j = 1; j < w[0].length - 1; j++) if (/[AEIOU]/.test(w[0][j])) cand.push(j);
        if (!cand.length) continue;
        const j = P.elegir(cand), buena = w[0][j];
        const otras = P.mezclar("AEIOU".split("").filter(v => v !== buena && !conocidas.has(P.norm(forma(w[0], j, v, 1))))).slice(0, 3);
        if (otras.length >= 2) return fin(w[0], j, 1, buena, otras, "Pista: " + w[1]);
      }
    }
    let w, pos;
    for (let i = 0; i < 30; i++) {
      w = palabra(...[[4, 6], [5, 8], [7, 11]][n]);
      const cand = w[0].split("").map((c, j) => (j >= 1 && P.esVocal(c) ? j : -1)).filter(j => j >= 0);
      if (cand.length) { pos = P.elegir(cand); break; }
    }
    const buena = w[0][pos];
    const cons = P.mezclar("BCDFGLMNPRSTVZ".split("").filter(c => c !== buena)).slice(0, n === 0 ? 2 : 3);
    return fin(w[0], pos, 1, buena, cons, "Pista: " + w[1]);
  });

  // --- Pruebas que piden pensar unos segundos (v4): frases para leer y contar, y palabras para comparar ---
  // Frases donde contar: las del banco de sustantivos, las de verdadero o falso y los trabalenguas (sin cifras)
  const frasesContar = n => {
    const cortas = C.FRASES.map(f => f[0]);
    const largas = C.VF.map(v => v[0]).concat(C.TRABALENGUAS).filter(t => !/\d/.test(t) && t.length <= 110);
    return n === 0 ? cortas : n === 1 ? cortas.concat(largas.filter(t => t.length <= 70)) : largas.concat(cortas.filter(t => t.length >= 45));
  };
  // Las letras que se cuentan: ninguna que vaya en pareja (RR, LL, CH) ni la H, para que no haya discusión.
  // La Ñ no cuenta como N; las vocales cuentan con tilde o sin ella.
  const LETRAS_CONTAR = ["A", "E", "O", "S", "N", "T", "M", "P", "D"];
  P.cuentaLetra = (frase, L) => frase.toUpperCase().split("").filter(c => c === L || ("AEO".includes(L) && c !== "Ñ" && P.norm(c) === L)).length;
  T("cuentaletra", "letras", "Cuenta la letra", dif => {
    const n = P.nivel(dif), R = [[2, 5], [3, 8], [5, 12]][n], fs = frasesContar(n);
    let f, L, k;
    for (let i = 0; i < 60; i++) {
      f = P.elegir(fs); L = P.elegir(LETRAS_CONTAR); k = P.cuentaLetra(f, L);
      if (k >= R[0] && k <= R[1]) break;
    }
    if (k < 1) { L = "A"; k = P.cuentaLetra(f, L); }
    return P.teclado("cuentaletra", { enun: `¿Cuántas veces sale la letra ${L}?`, exprHtml: `<p class="pt-frase">${P.esc(f)}</p>${"AEO".includes(L) ? `<p class="pt-sub">Con tilde o sin ella</p>` : ""}`, sol: k });
  });
  P.cuentaPalabras = frase => frase.split(/\s+/).filter(x => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(x)).length;
  T("palabras", "letras", "Cuenta las palabras", dif => {
    const n = P.nivel(dif), fs = frasesContar(n).filter(t => P.cuentaPalabras(t) <= [10, 13, 18][n]);
    const f = P.elegir(fs.length ? fs : frasesContar(0));
    return P.teclado("palabras", { enun: "¿Cuántas palabras tiene la frase?", exprHtml: `<p class="pt-frase">${P.esc(f)}</p>`, sol: P.cuentaPalabras(f) });
  });
  T("sustantivos", "letras", "¿Cuántos sustantivos?", dif => {
    const n = P.nivel(dif), lim = [[3, 3], [3, 4], [4, 5]][n];
    const fs = C.FRASES.filter(f => f[1].length >= lim[0] && f[1].length <= lim[1]);
    const f = P.elegir(fs.length ? fs : C.FRASES);
    return P.teclado("sustantivos", { enun: "¿Cuántos sustantivos hay?", exprHtml: `<p class="pt-frase">${P.esc(f[0])}</p><p class="pt-sub">Personas, animales, cosas, sitios y momentos</p>`, sol: f[1].length });
  });
  // La palabra más larga: solo una tiene más letras que las demás (en difícil, por una sola letra)
  T("larga", "letras", "La más larga", dif => {
    const n = P.nivel(dif), dist = [3, 2, 1][n];
    let ws;
    for (let i = 0; i < 80; i++) {
      const larga = palabra(6, 10)[0], m = larga.length;
      const resto = P.mezclar(C.PALABRAS.map(w => w[0]).filter(w => w.length <= m - dist && w.length >= m - dist - (n === 2 ? 1 : 3)));
      if (resto.length >= 3) { ws = [larga].concat(resto.slice(0, 3)); break; }
    }
    if (!ws) ws = ["ELEFANTE", "PATO", "GATO", "VACA"];
    const ops = P.mezclar(ws).map((t, i) => ({ t, ok: t === ws[0] }));
    return P.opciones("larga", { enun: "Toca la palabra con más letras", ops, c: ops.findIndex(x => x.ok) });
  });
  // Orden alfabético: 3, 4 o 5 palabras; en difícil, varias empiezan por la misma letra
  const alfa = new Intl.Collator("es", { sensitivity: "base" });
  T("alfabetico", "letras", "Orden alfabético", dif => {
    const n = P.nivel(dif), k = [3, 4, 5][n], todas = C.PALABRAS.map(w => w[0]);
    let ws = [];
    if (n === 2) {
      const ini = P.elegir([...new Set(todas.map(w => P.norm(w)[0]))].filter(l => todas.filter(w => P.norm(w)[0] === l).length >= 3));
      ws = P.mezclar(todas.filter(w => P.norm(w)[0] === ini)).slice(0, 3);
    }
    for (const w of P.mezclar(todas)) {
      if (ws.length >= k) break;
      if (!ws.includes(w) && (n === 2 || !ws.some(x => P.norm(x)[0] === P.norm(w)[0]))) ws.push(w);
    }
    const meta = ws.slice().sort(alfa.compare);
    return P.fichas("alfabetico", { enun: "Toca las palabras en orden alfabético", sub: "De la A a la Z", letras: barajada(ws, meta.join("")), meta, modo: "orden", sep: " · " });
  });
  // Al revés: la palabra viene escrita al revés y hay que reconocerla (en difícil, opciones de su misma categoría y largo parecido)
  T("leereves", "letras", "Léela al revés", dif => {
    const n = P.nivel(dif), w = palabra(...[[4, 6], [6, 8], [7, 11]][n]);
    let pool = C.PALABRAS.filter(x => x[0] !== w[0]);
    if (n >= 1) pool = pool.filter(x => Math.abs(x[0].length - w[0].length) <= 1);
    if (n === 2) { const mismas = pool.filter(x => x[1] === w[1]); if (mismas.length >= 3) pool = mismas; }
    const otras = P.mezclar(pool).slice(0, 3).map(x => x[0]);
    const ops = P.mezclar([w[0]].concat(otras)).map(t => ({ t, ok: t === w[0] }));
    return P.opciones("leereves", { enun: "¿Qué palabra es?", sub: "Está escrita al revés", previo: `<p class="pt-palabra">${P.esc(w[0].split("").reverse().join(""))}</p>`, ops, c: ops.findIndex(x => x.ok) });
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
    const n = P.nivel(dif), meta = [14, 20, 26][n], hueco = [1500, 1200, 1000][n];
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
    const it = { id: 1, x: P.ent(25, 75), y: P.ent(25, 75), vx: Math.cos(a) * vel, vy: Math.sin(a) * vel, html: P.img("mosca", "pt-mosca"), aria: "Mosca", cls: "pt-it-mosca" };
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
      html: P.img(i === mecha ? "globo-mecha" : "globo-" + P.elegir(["rojo", "azul", "verde", "amarillo", "naranja", "morado"]), "pt-globo")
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

  // Cerrojos y palancas (sustituye a «Desliza el cerrojo»): de 1 a 3, cada uno con su dirección (flecha);
  // a veces hay que abrirlos en orden, a veces tienen muelle (si sueltas antes del final, vuelve atrás)
  // y las palancas se bajan y se vuelven a subir
  const VEC = { der: [1, 0], izq: [-1, 0], arr: [0, -1], aba: [0, 1] };
  const NOM_DIR = { der: "a la derecha", izq: "a la izquierda", arr: "hacia arriba", aba: "hacia abajo" };
  T("cerrojo", "reflejos", "Cerrojos y palancas", dif => {
    const n = P.nivel(dif), k = P.ent(...[[1, 2], [1, 3], [2, 3]][n]);
    const celdas = P.mezclar([0, 1, 2, 3]).slice(0, k);   // cuadrantes de 2 × 2 (con uno solo, todo el lienzo)
    const pOrden = [0, 0.35, 0.6][n], pMuelle = [0, 0.25, 0.4][n], pPalanca = [0.1, 0.25, 0.3][n];
    const orden = k > 1 && Math.random() < pOrden;
    const nums = P.mezclar([...Array(k).keys()]).map(i => i + 1);
    const cerr = celdas.map((c, i) => {
      const cx = k === 1 ? 50 : (c % 2 ? 75 : 25), cy = k === 1 ? 50 : (c < 2 ? 25 : 75), L = k === 1 ? 64 : 34;
      const palanca = Math.random() < pPalanca;
      const dir = palanca ? "aba" : P.elegir(["der", "izq", "arr", "aba"]), v = VEC[dir];
      return { dir, palanca, muelle: !palanca && Math.random() < pMuelle, orden: orden ? nums[i] : 0, L, p: 0, etapa: 0, hecho: false,
        x0: cx - (v[0] * L) / 2, y0: cy - (v[1] * L) / 2, x1: cx + (v[0] * L) / 2, y1: cy + (v[1] * L) / 2 };
    });
    const hay = f => cerr.some(f);
    const sub = [orden ? "Ábrelos en el orden de los números." : "", hay(b => b.muelle) ? "Los de muelle vuelven atrás si los sueltas." : "", hay(b => b.palanca) ? "La palanca se baja y se vuelve a subir." : ""].filter(Boolean).join(" ");
    const r = P.base("cerrojo", { kind: "lienzo", enun: k === 1 ? (cerr[0].palanca ? "Baja la palanca y súbela otra vez" : `Arrastra el cerrojo ${NOM_DIR[cerr[0].dir]}`) : "Abre todos los cerrojos", sub, cerr, orden, sig: 1, act: -1, limite: 7000 + 4000 * k, repinta: false });
    r.pos = function (b) { return { x: b.x0 + b.p * (b.x1 - b.x0), y: b.y0 + b.p * (b.y1 - b.y0) }; };
    // El primero que toca abrir (el que toca por orden, o cualquiera pendiente)
    r.primero = function () { return this.cerr.find(b => !b.hecho && (!this.orden || b.orden === this.sig)); };
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "abajo") {
        this.act = -1;
        const i = this.cerr.findIndex(b => { const p = this.pos(b); return !b.hecho && Math.hypot(e.x - p.x, e.y - p.y) <= 13; });
        if (i < 0) return null;
        if (this.orden && this.cerr[i].orden !== this.sig) return "mal";
        this.act = i;
        return null;
      }
      if (e.f === "arriba") { const b = this.cerr[this.act]; this.act = -1; if (b && b.muelle && !b.hecho) b.p = 0; return null; }
      if (this.act < 0) return null;
      const b = this.cerr[this.act], v = VEC[b.dir], dx = e.x - b.x0, dy = e.y - b.y0;
      const a = (dx * v[0] + dy * v[1]) / b.L, lado = Math.abs(dx * v[1] - dy * v[0]);
      if (lado > 15) { this.act = -1; if (b.muelle) b.p = 0; return "mal"; }
      b.p = Math.max(0, Math.min(1, a));
      if (b.palanca) {
        if (b.etapa === 0 && b.p >= 0.96) b.etapa = 1;
        else if (b.etapa === 1 && b.p <= 0.04) { b.hecho = true; b.p = 0; }
      } else if (b.p >= 0.96) { b.hecho = true; b.p = 1; }
      if (b.hecho) { this.act = -1; if (this.orden) this.sig++; P.sonar("playTick"); }
      return this.cerr.every(x => x.hecho) ? "ok" : null;
    };
    r.tic = function (dt) { this.t += dt; return this.t > this.limite ? "mal" : null; };
    r.buena = function () {
      const lista = this.cerr.slice().sort((a, b) => (a.orden || 0) - (b.orden || 0));
      let x = null;
      lista.forEach(b => {
        this.evento({ k: "dedo", f: "abajo", x: b.x0, y: b.y0 });
        const paso = (s) => this.evento({ k: "dedo", f: "mueve", x: b.x0 + ((b.x1 - b.x0) * s) / 10, y: b.y0 + ((b.y1 - b.y0) * s) / 10 });
        for (let s = 1; s <= 10; s++) x = paso(s) || x;
        if (b.palanca) for (let s = 9; s >= 0; s--) x = paso(s) || x;
        this.evento({ k: "dedo", f: "arriba" });
      });
      return x;
    };
    r.mala = function () {
      const b = this.primero(), v = VEC[b.dir];
      this.evento({ k: "dedo", f: "abajo", x: b.x0, y: b.y0 });
      return this.evento({ k: "dedo", f: "mueve", x: b.x0 + (v[1] ? 40 : 0), y: b.y0 + (v[0] ? 40 : 0) });
    };
    r.html = function () {
      const ranura = this.cerr.map(b => {
        const v = VEC[b.dir], px = -v[1], py = v[0], punta = (x, y, vx, vy) => `<path d="M${x + vx * 4} ${y + vy * 4} L${x - vx * 3 + vy * 4} ${y - vy * 3 + vx * 4} L${x - vx * 3 - vy * 4} ${y - vy * 3 - vx * 4}Z" fill="#1c1917"/>`;
        return `<line x1="${b.x0}" y1="${b.y0}" x2="${b.x1}" y2="${b.y1}" stroke="#1c1917" stroke-width="9" stroke-linecap="round" opacity=".2"/><line x1="${b.x0}" y1="${b.y0}" x2="${b.x1}" y2="${b.y1}" stroke="#1c1917" stroke-width="1.6" stroke-dasharray="2 3" stroke-linecap="round"/>` +
          punta(b.x1 + v[0] * 7, b.y1 + v[1] * 7, v[0], v[1]) + (b.palanca ? punta(b.x0 - v[0] * 7, b.y0 - v[1] * 7, -v[0], -v[1]) : "") + (b.muelle ? `<path d="M${b.x0 + px * 8} ${b.y0 + py * 8}l${v[0] * 4 + px * 3} ${v[1] * 4 + py * 3}l${-px * 6}${-py * 6}l${v[0] * 4 + px * 6} ${v[1] * 4 + py * 6}l${-px * 6}${-py * 6}" fill="none" stroke="#1c1917" stroke-width="1.4"/>` : "");
      }).join("");
      return `<p class="pt-enun">${P.esc(this.enun)}</p>${this.sub ? `<p class="pt-sub">${P.esc(this.sub)}</p>` : ""}<div class="pt-lienzo" data-ptr="dedo"><svg viewBox="0 0 100 100" class="pt-trazo" aria-hidden="true">${ranura}</svg>` +
        this.cerr.map((b, i) => `<span class="pt-knob${b.palanca ? " palanca" : ""}${b.muelle ? " muelle" : ""}" data-b="${i}" style="left:${b.x0}%;top:${b.y0}%">${b.orden || ""}</span>`).join("") + `</div>`;
    };
    r.actualiza = function (el) {
      if (!el.querySelectorAll) return;
      const bs = el.querySelectorAll(".pt-knob");
      for (let i = 0; i < bs.length && i < this.cerr.length; i++) {
        const b = this.cerr[i], p = this.pos(b);
        bs[i].style.left = p.x + "%"; bs[i].style.top = p.y + "%";
        if (bs[i].classList) bs[i].classList.toggle("hecha", b.hecho);
      }
    };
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
  // Las repeticiones van dentro de la propia prueba: dale la vuelta 3 a 5 veces y gira 4 veces
  const contador = (r, el) => { const c = el.querySelector("#pt-cuenta"); if (c) c.textContent = `${r.hechas} de ${r.veces}`; };
  T("vuelta", "movimiento", "Dale la vuelta", dif => {
    const veces = [3, 4, 5][P.nivel(dif)];
    const r = P.mov("vuelta", { enun: `Dale la vuelta al móvil ${veces} veces`, s0: 0, fase: 0, hechas: 0, veces, limite: 6000 + 3500 * veces });
    r.paso = function (e) {
      if (!this.s0) { if (Math.abs(e.z) > 5) this.s0 = Math.sign(e.z); return null; }
      const z = e.z * this.s0;
      if (this.fase === 0 && z < -6) this.fase = 1;
      else if (this.fase === 1 && z > 6) { this.hechas++; this.fase = 0; return this.hechas >= this.veces ? "ok" : null; }
      return null;
    };
    r.buena = function () { let x = this.evento({ k: "acel", x: 0, y: 0, z: 9.8, dt: 100 }); for (let i = 0; i < this.veces; i++) [-9.8, -9.8, 9.8].forEach(z => { x = this.evento({ k: "acel", x: 0, y: 0, z, dt: 100 }); }); return x; };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">Boca abajo y otra vez boca arriba. Sujétalo bien: si lo sueltas, falla.</p><p class="pt-contador" id="pt-cuenta">${this.hechas} de ${this.veces}</p>`; };
    r.actualiza = function (el) { contador(this, el); };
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
    const veces = 4;
    const r = P.mov("gira", { enun: `Gira el móvil de lado y vuélvelo a poner recto, ${veces} veces`, fase: 0, hechas: 0, veces, limite: 20000 });
    r.paso = function (e) {
      if (this.fase === 0 && Math.abs(e.y) > 6) this.fase = 1;
      else if (this.fase === 1 && Math.abs(e.x) > 6.5) this.fase = 2;
      else if (this.fase === 2 && Math.abs(e.y) > 6 && Math.abs(e.x) < 3) { this.hechas++; this.fase = 1; return this.hechas >= this.veces ? "ok" : null; }
      return null;
    };
    r.buena = function () { let x = this.evento({ k: "acel", x: 0, y: 9.8, z: 0.5, dt: 100 }); for (let i = 0; i < this.veces; i++) [[9.8, 0], [0, 9.8]].forEach(a => { x = this.evento({ k: "acel", x: a[0], y: a[1], z: 0.5, dt: 100 }); }); return x; };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">Cualquier lado vale.</p><p class="pt-contador" id="pt-cuenta">${this.hechas} de ${this.veces}</p>`; };
    r.actualiza = function (el) { contador(this, el); };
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

  // =====================================================================
  // Pruebas nuevas (v3). Dibujos propios de trazo de tinta, generados en código: nada de emojis ni de imágenes copiadas.
  // =====================================================================
  const TINTA = `stroke="#1c1917" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  // Objetos sencillos en una caja de 40 × 40; f = color de relleno
  const ICONOS = {
    paraguas: f => `<path d="M4 21C4 9 36 9 36 21c-3-3-5-3-8 0-3-3-5-3-8 0-3-3-5-3-8 0-3-3-5-3-8 0z" fill="${f}" ${TINTA}/><path d="M20 21v12c0 3-5 3-5 0" fill="none" ${TINTA}/>`,
    sombrero: f => `<ellipse cx="20" cy="28" rx="17" ry="5" fill="${f}" ${TINTA}/><path d="M10 28c0-14 20-14 20 0" fill="${f}" ${TINTA}/><path d="M11 24.5c5 2 13 2 18 0" fill="none" ${TINTA}/>`,
    globo: f => `<ellipse cx="20" cy="16" rx="12" ry="14" fill="${f}" ${TINTA}/><path d="M20 30l-3 4h6z" fill="${f}" ${TINTA}/><path d="M20 34c-3 3 3 4 0 6" fill="none" ${TINTA}/>`,
    flor: f => `<g fill="${f}" ${TINTA}><circle cx="20" cy="10" r="6"/><circle cx="29" cy="17" r="6"/><circle cx="26" cy="27" r="6"/><circle cx="14" cy="27" r="6"/><circle cx="11" cy="17" r="6"/></g><circle cx="20" cy="19" r="4" fill="#f2c94c" ${TINTA}/>`,
    pez: f => `<path d="M5 20c6-9 17-9 22 0-5 9-16 9-22 0z" fill="${f}" ${TINTA}/><path d="M27 20l9-7v14z" fill="${f}" ${TINTA}/><circle cx="12" cy="18" r="1.4" fill="#1c1917"/>`,
    casa: f => `<path d="M7 20h26v15H7z" fill="${f}" ${TINTA}/><path d="M4 21 20 6l16 15z" fill="#e8dcc0" ${TINTA}/><path d="M17 35V26h6v9" fill="#fbf0db" ${TINTA}/>`,
    taza: f => `<path d="M8 12h20v13a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z" fill="${f}" ${TINTA}/><path d="M28 16h3a4 4 0 0 1 0 9h-3" fill="none" ${TINTA}/><path d="M14 6c-2 2 2 3 0 5M20 6c-2 2 2 3 0 5" fill="none" ${TINTA}/>`,
    estrella: f => `<path d="m20 5 4.6 10.5 11.4 1-8.7 7.5 2.7 11L20 29l-10 6 2.7-11L4 16.5l11.4-1z" fill="${f}" ${TINTA}/>`,
    gato: () => `<path d="M9 22 7 7l8 6h10l8-6-2 15c0 8-6 12-11 12S9 30 9 22z" fill="#d9cfb8" ${TINTA}/><circle cx="15" cy="22" r="1.6" fill="#1c1917"/><circle cx="25" cy="22" r="1.6" fill="#1c1917"/><path d="M18.5 26.5h3l-1.5 2z" fill="#1c1917"/><path d="M4 25h8M4 29l8-2M36 25h-8M36 29l-8-2" fill="none" ${TINTA}/>`,
    llave: () => `<circle cx="12" cy="14" r="6" fill="#f2c94c" ${TINTA}/><path d="M17 18 33 34M27 28l4-4M31 32l3-3" fill="none" ${TINTA}/>`,
    persona: f => `<circle cx="20" cy="10" r="6" fill="#f3d9b1" ${TINTA}/><path d="M9 36c0-12 4-18 11-18s11 6 11 18z" fill="${f}" ${TINTA}/><path d="M12 24 6 30M28 24l6 6" fill="none" ${TINTA}/>`
  };
  // [artículo, nombre, femenino]
  const ART_ICO = { paraguas: ["el", "paraguas", 0], sombrero: ["el", "sombrero", 0], globo: ["el", "globo", 0], flor: ["la", "flor", 1], pez: ["el", "pez", 0], casa: ["la", "casa", 1], taza: ["la", "taza", 1], estrella: ["la", "estrella", 1], gato: ["el", "gato", 0], llave: ["la", "llave", 1] };
  const COLORABLES = ["paraguas", "sombrero", "globo", "flor", "pez", "casa", "taza", "estrella"];
  const ADJ = { rojo: ["rojo", "roja"], azul: ["azul", "azul"], verde: ["verde", "verde"], amarillo: ["amarillo", "amarilla"], naranja: ["naranja", "naranja"], morado: ["morado", "morada"] };
  const icono = (id, color, cls) => P.img(id + (color ? "-" + color : ""), "pt-dib" + (cls ? " " + cls : ""));
  P.ICONOS = ICONOS;
  // Una escena son datos: { fuente: { tipo: "svg" } o { tipo: "img", src: "…webp" }, objetos: [{ id, nombre, color, caja: { x, y, w, h } }] }
  // con las cajas en % del ancho y del alto. Para cambiar el dibujo provisional por una imagen basta con cambiar la fuente
  // (y las cajas de los objetos): el juego solo mira las cajas, nunca el dibujo.
  P.pintaEscena = (escena, cls) => {
    const f = escena.fuente;
    const fondo = f.tipo === "img"
      ? `<img class="pt-escena-img" src="${P.esc(f.src)}" alt="" draggable="false">`
      : `<svg viewBox="0 0 100 100" class="pt-escena-svg" aria-hidden="true">${escena.objetos.map(o => `<image href="${P.IMG}${o.nombre}${o.pinta ? "-" + o.pinta : ""}.webp" x="${o.caja.x.toFixed(1)}" y="${o.caja.y.toFixed(1)}" width="${o.caja.w.toFixed(1)}" height="${o.caja.h.toFixed(1)}"/>`).join("")}</svg>`;
    const cajas = escena.objetos.map(o => `<span class="pt-caja" data-k="toca" data-v="${o.id}" data-pd="1" role="button" aria-label="${P.esc(o.nombre + (o.color ? " " + o.color : ""))}" style="left:${o.caja.x.toFixed(1)}%;top:${o.caja.y.toFixed(1)}%;width:${o.caja.w.toFixed(1)}%;height:${o.caja.h.toFixed(1)}%"></span>`).join("");
    return `<div class="pt-lienzo pt-escena-g${cls ? " " + cls : ""}">${fondo}${cajas}</div>`;
  };

  // ----- ¿De qué color es…? -----
  T("colorde", "trivia", "¿De qué color es…?", dif => {
    const n = P.nivel(dif), k = [3, 4, 5][n];
    const tipos = P.mezclar(COLORABLES).slice(0, k), cols = P.mezclar(COL).slice(0, k);
    const obj = P.rand(k), [art, nom] = ART_ICO[tipos[obj]];
    const escena = `<div class="pt-escena">${tipos.map((t, i) => icono(t, cols[i])).join("")}</div>`;
    const otros = P.mezclar(COL.filter(c => c !== cols[obj])).slice(0, n === 0 ? 2 : 3);
    const ops = P.mezclar([cols[obj]].concat(otros)).map(c => ({ t: c.toUpperCase(), css: `background:${P.COLORES[c]};color:#fff`, ok: c === cols[obj] }));
    const r = P.opciones("colorde", { enun: `¿De qué color es ${art} ${nom}?`, previo: escena, ops, c: ops.findIndex(x => x.ok), estilo: "colores" });
    r.objetivo = { tipo: tipos[obj], color: cols[obj] };
    // La escena como datos (el dibujo es provisional): para usar una imagen basta con cambiar la fuente y las cajas
    r.escena = { fuente: { tipo: "svg" }, objetos: tipos.map((t, i) => ({ id: i + 1, nombre: t, color: cols[i], caja: { x: 0, y: 0, w: 0, h: 0 } })) };
    return r;
  });

  // ----- ¿Dónde está…? (escena abarrotada, original y generada) -----
  T("donde", "reflejos", "¿Dónde está…?", dif => {
    const n = P.nivel(dif), total = [10, 16, 24][n], tam = [17, 13, 10][n], gente = [3, 6, 9][n];
    const tiposTodos = COLORABLES.concat(["gato", "llave"]);
    const tipoObj = P.elegir(tiposTodos), conColor = COLORABLES.includes(tipoObj) && Math.random() < 0.6;
    const colObj = conColor ? P.elegir(COL) : "";
    const items = [{ tipo: tipoObj, color: colObj, obj: true, pinta: colObj || (COLORABLES.includes(tipoObj) ? P.elegir(COL) : "") }];
    const usados = new Set([tipoObj + "|" + colObj]);
    let guard = 0;
    while (items.length < total - gente && guard++ < 400) {
      const tipo = P.elegir(tiposTodos);
      if (!COLORABLES.includes(tipo)) { if (tipo === tipoObj || items.some(x => x.tipo === tipo)) continue; items.push({ tipo, color: "", pinta: "" }); continue; }
      const color = P.elegir(COL), clave = tipo + "|" + color;
      if (usados.has(clave)) continue;
      if (tipo === tipoObj && !conColor) continue;   // si piden «la flor», solo hay una
      usados.add(clave); items.push({ tipo, color, pinta: color });
    }
    for (let i = 0; i < gente; i++) { const c = P.elegir(COL); items.push({ tipo: "persona", color: c, pinta: c }); }
    // Posiciones: sin amontonarse del todo
    const pos = [];
    items.forEach(it => {
      let mejor = null;
      for (let t = 0; t < 60; t++) {
        const p = { x: tam / 2 + Math.random() * (100 - tam), y: tam / 2 + Math.random() * (100 - tam) };
        const d = pos.length ? Math.min(...pos.map(q => Math.hypot(q.x - p.x, q.y - p.y))) : 99;
        if (!mejor || d > mejor.d) mejor = { p, d };
        if (d >= tam * 0.9) break;
      }
      pos.push(mejor.p);
    });
    const orden = P.mezclar(items.map((_, i) => i));
    orden.forEach((i, z) => { items[i].id = i + 1; items[i].z = z; items[i].x = pos[i].x; items[i].y = pos[i].y; });
    const [art, nom, fem] = ART_ICO[tipoObj];
    const desc = `${art} ${nom}${colObj ? " " + ADJ[colObj][fem] : ""}`;
    const obj = items.find(x => x.obj);
    const escena = { fuente: { tipo: "svg" }, objetos: items.slice().sort((a, b) => a.z - b.z).map(it => ({ id: it.id, nombre: it.tipo, color: it.color, pinta: it.pinta || "", caja: { x: it.x - tam / 2, y: it.y - tam / 2, w: tam, h: tam } })) };
    const r = P.base("donde", { kind: "lienzo", enun: `¿Dónde está ${desc}?`, escena, items, tam, objetivo: obj.id, desc, tipoObj, colObj, limite: [14000, 17000, 20000][n], repinta: false });
    r.evento = function (e) { return e.k === "toca" ? (e.v === this.objetivo ? "ok" : "mal") : null; };
    r.buena = function () { return this.evento({ k: "toca", v: this.objetivo }); };
    r.mala = function () { return this.evento({ k: "toca", v: this.items.find(x => !x.obj).id }); };
    r.html = function () { return `<p class="pt-enun">${P.esc(this.enun)}</p>${P.pintaEscena(this.escena)}`; };
    return r;
  });

  // ----- Más o menos (banco de ~90 cifras exactas) -----
  T("masomenos", "numeros", "Más o menos", dif => {
    const todas = C.MAS_O_MENOS.map((q, i) => ({ q, id: "mm" + i }));
    let libres = todas.filter(x => !P.usadasQ.has(x.id));
    if (!libres.length) { todas.forEach(x => P.usadasQ.delete(x.id)); libres = todas; }
    const x = P.elegir(libres);
    P.usadasQ.add(x.id);
    return P.teclado("masomenos", { enun: x.q[0], sol: x.q[1], envia: true, limite: 60000 });
  });

  // ----- Recorridos con el dedo -----
  // Pasar el dedo por una línea guía sin separarse: sale de la marca verde y llega a la roja
  const recorrido = (tipo, o) => {
    const pts = o.pts, k = pts.length, fin = pts[k - 1], cerrada = Math.hypot(fin.x - pts[0].x, fin.y - pts[0].y) < 1;
    let largo = 0;
    for (let i = 1; i < k; i++) largo += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    const r = P.base(tipo, { kind: "lienzo", enun: o.enun, sub: o.sub || "", pts, tol: o.tol, largo, activo: false, max: 0, limite: o.limite || 15000, repinta: false });
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") { const era = this.activo; this.activo = false; return era ? "mal" : null; }
      if (!this.activo) { if (Math.hypot(e.x - this.pts[0].x, e.y - this.pts[0].y) <= 11) { this.activo = true; this.max = 0; } return null; }
      const p = P.proyPol(this.pts, e.x, e.y, false);
      if (p.d > this.tol) { this.activo = false; return "mal"; }
      if (p.along <= this.max + 22) this.max = Math.max(this.max, p.along);
      return this.max >= this.largo - 12 && Math.hypot(e.x - fin.x, e.y - fin.y) <= 9 ? "ok" : null;
    };
    r.buena = function () {
      this.evento({ k: "dedo", f: "abajo", x: pts[0].x, y: pts[0].y });
      let x = null;
      for (let i = 1; i < k; i++) for (let s = 1; s <= 4; s++) x = this.evento({ k: "dedo", f: "mueve", x: pts[i - 1].x + ((pts[i].x - pts[i - 1].x) * s) / 4, y: pts[i - 1].y + ((pts[i].y - pts[i - 1].y) * s) / 4 }) || x;
      return x;
    };
    r.mala = function () { this.evento({ k: "dedo", f: "abajo", x: pts[0].x, y: pts[0].y }); return this.evento({ k: "dedo", f: "mueve", x: 50, y: 99 }); };
    r.html = function () {
      const d = this.pts.map((p, i) => (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" ");
      return `<p class="pt-enun">${P.esc(this.enun)}</p>${this.sub ? `<p class="pt-sub">${P.esc(this.sub)}</p>` : ""}<div class="pt-lienzo" data-ptr="dedo"><svg viewBox="0 0 100 100" class="pt-trazo" aria-hidden="true">${o.fondo ? o.fondo(this) : `<path d="${d}" fill="none" stroke="#1c1917" stroke-width="${this.tol * 2}" stroke-linecap="round" stroke-linejoin="round" opacity=".12"/>`}<path d="${d}" fill="none" stroke="#1c1917" stroke-width="${o.grueso || 1.6}" ${o.grueso ? "" : `stroke-dasharray="3 3"`} stroke-linecap="round" stroke-linejoin="round"/><circle cx="${pts[0].x.toFixed(1)}" cy="${pts[0].y.toFixed(1)}" r="5" fill="#2f6b4f" stroke="#1c1917" stroke-width="1.5"/>${cerrada ? "" : `<circle cx="${fin.x.toFixed(1)}" cy="${fin.y.toFixed(1)}" r="4" fill="#b4231a" stroke="#1c1917" stroke-width="1.5"/>`}</svg></div>`;
    };
    return r;
  };

  T("alambre", "reflejos", "Alambre", dif => {
    const n = P.nivel(dif), ondas = [1.25, 1.75, 2.25][n], amp = P.ent(17, 24), fase = Math.random() * 6.28, tol = [9, 7.5, 6][n];
    const pts = Array.from({ length: 31 }, (_, i) => { const u = i / 30; return { x: 8 + 84 * u, y: 50 + amp * Math.sin(fase + ondas * 6.283 * u) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.6 + 0.2))) }; });
    pts[0].y = 50; pts[0].x = 8;
    return recorrido("alambre", { enun: "Lleva el aro por el alambre sin tocarlo", sub: "Del círculo verde al rojo", pts, tol, grueso: 3.2 });
  });

  T("figura", "reflejos", "Dibuja la figura", dif => {
    const n = P.nivel(dif), tol = [9, 7.5, 6.5][n];
    const quien = P.elegir([["circulo"], ["circulo", "estrella"], ["estrella", "espiral"]][n]);
    let pts, nombre;
    if (quien === "circulo") {
      nombre = "el círculo";
      pts = Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * 6.283 - 1.5708; return { x: 50 + 34 * Math.cos(a), y: 50 + 34 * Math.sin(a) }; });
    } else if (quien === "estrella") {
      nombre = "la estrella";
      pts = Array.from({ length: 11 }, (_, i) => { const a = (i % 10) * 0.6283 - 1.5708, rad = i % 2 ? 17 : 40; return { x: 50 + rad * Math.cos(a), y: 52 + rad * Math.sin(a) }; });
    } else {
      nombre = "la espiral";
      pts = Array.from({ length: 41 }, (_, i) => { const u = i / 40, a = u * 9.42 - 1.5708, rad = 8 + 33 * u; return { x: 50 + rad * Math.cos(a), y: 50 + rad * Math.sin(a) }; });
    }
    const r = recorrido("figura", { enun: `Repasa ${nombre} de un solo trazo`, sub: "Empieza en el círculo verde y sigue la línea", pts, tol, limite: 16000 });
    r.figura = quien;
    return r;
  });

  // ----- Laberinto mini: sacar una chispa sin rozar las paredes (siempre tiene salida) -----
  T("laberinto", "reflejos", "Laberinto mini", dif => {
    const n = P.nivel(dif), N = [5, 6, 7][n], W = 100 / N;
    const cel = Array.from({ length: N * N }, () => ({ n: true, s: true, e: true, o: true, vis: false }));
    const ix = (c, r) => r * N + c;
    const pila = [[0, 0]];
    cel[0].vis = true;
    while (pila.length) {
      const [c, r] = pila[pila.length - 1], vec = [];
      if (r > 0 && !cel[ix(c, r - 1)].vis) vec.push([c, r - 1, "n", "s"]);
      if (r < N - 1 && !cel[ix(c, r + 1)].vis) vec.push([c, r + 1, "s", "n"]);
      if (c > 0 && !cel[ix(c - 1, r)].vis) vec.push([c - 1, r, "o", "e"]);
      if (c < N - 1 && !cel[ix(c + 1, r)].vis) vec.push([c + 1, r, "e", "o"]);
      if (!vec.length) { pila.pop(); continue; }
      const [c2, r2, a, b] = P.elegir(vec);
      cel[ix(c, r)][a] = false; cel[ix(c2, r2)][b] = false; cel[ix(c2, r2)].vis = true;
      pila.push([c2, r2]);
    }
    // Camino de la entrada a la salida (el del propio recorrido del generador)
    const previo = { [ix(0, 0)]: -1 }, cola = [[0, 0]];
    while (cola.length) {
      const [c, r] = cola.shift(), me = cel[ix(c, r)];
      [["n", 0, -1], ["s", 0, 1], ["o", -1, 0], ["e", 1, 0]].forEach(([w, dc, dr]) => {
        const c2 = c + dc, r2 = r + dr;
        if (!me[w] && c2 >= 0 && r2 >= 0 && c2 < N && r2 < N && previo[ix(c2, r2)] === undefined) { previo[ix(c2, r2)] = ix(c, r); cola.push([c2, r2]); }
      });
    }
    const camino = [];
    for (let i = ix(N - 1, N - 1); i !== -1; i = previo[i]) camino.unshift({ c: i % N, r: Math.floor(i / N) });
    const r = P.base("laberinto", { kind: "lienzo", enun: "Saca la chispa del laberinto sin rozar las paredes", sub: "Empieza en el círculo verde", N, W, cel, camino, activo: false, cur: null, fx: 0, fy: 0, limite: 22000, repinta: false });
    r.celda = function (x, y) { return { c: Math.max(0, Math.min(N - 1, Math.floor(x / W))), r: Math.max(0, Math.min(N - 1, Math.floor(y / W))) }; };
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") { this.activo = false; this.cur = null; return null; }
      this.fx = e.x; this.fy = e.y;
      if (!this.activo) { if (Math.hypot(e.x - W / 2, e.y - W / 2) <= W * 0.8) { this.activo = true; this.cur = { c: 0, r: 0 }; } return null; }
      const q = this.celda(e.x, e.y), dc = q.c - this.cur.c, dr = q.r - this.cur.r;
      if (dc || dr) {
        const me = this.cel[ix(this.cur.c, this.cur.r)];
        if (Math.abs(dc) + Math.abs(dr) !== 1) return this.choca();
        if ((dc === 1 && me.e) || (dc === -1 && me.o) || (dr === 1 && me.s) || (dr === -1 && me.n)) return this.choca();
        this.cur = q;
      }
      const m = W * 0.12, lx = e.x - q.c * W, ly = e.y - q.r * W, ca = this.cel[ix(q.c, q.r)];
      if ((ca.n && ly < m) || (ca.s && ly > W - m) || (ca.o && lx < m) || (ca.e && lx > W - m)) return this.choca();
      return q.c === N - 1 && q.r === N - 1 ? "ok" : null;
    };
    r.choca = function () { this.activo = false; this.cur = null; return "mal"; };
    r.buena = function () {
      this.evento({ k: "dedo", f: "abajo", x: W / 2, y: W / 2 });
      let x = null;
      for (let i = 1; i < this.camino.length; i++) {
        const a = this.camino[i - 1], b = this.camino[i];
        for (let s = 1; s <= 4; s++) x = this.evento({ k: "dedo", f: "mueve", x: (a.c + 0.5 + ((b.c - a.c) * s) / 4) * W, y: (a.r + 0.5 + ((b.r - a.r) * s) / 4) * W }) || x;
      }
      return x;
    };
    r.mala = function () { this.evento({ k: "dedo", f: "abajo", x: W / 2, y: W / 2 }); return this.evento({ k: "dedo", f: "mueve", x: W / 2, y: 0.1 }); };
    r.html = function () {
      let l = `<path d="M0 0H100M0 0V100" fill="none" stroke="#1c1917" stroke-width="2.2" stroke-linecap="round"/>`;
      this.cel.forEach((c, i) => {
        const x = (i % N) * W, y = Math.floor(i / N) * W;
        if (c.s) l += `<path d="M${x.toFixed(1)} ${(y + W).toFixed(1)}h${W.toFixed(1)}" fill="none" stroke="#1c1917" stroke-width="2.2" stroke-linecap="round"/>`;
        if (c.e) l += `<path d="M${(x + W).toFixed(1)} ${y.toFixed(1)}v${W.toFixed(1)}" fill="none" stroke="#1c1917" stroke-width="2.2" stroke-linecap="round"/>`;
      });
      const sx = (N - 0.5) * W;
      return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">${P.esc(this.sub)}</p><div class="pt-lienzo" data-ptr="dedo"><svg viewBox="0 0 100 100" class="pt-trazo" aria-hidden="true">${l}<circle cx="${W / 2}" cy="${W / 2}" r="${W * 0.28}" fill="#2f6b4f" stroke="#1c1917" stroke-width="1.5"/><circle cx="${sx}" cy="${sx}" r="${W * 0.26}" fill="#b4231a" stroke="#1c1917" stroke-width="1.5"/></svg><span class="pt-chispa-m" id="pt-chispa-m" style="left:${W / 2}%;top:${W / 2}%"></span></div>`;
    };
    r.actualiza = function (el) { const c = el.querySelector("#pt-chispa-m"); if (c) { c.style.left = (this.activo ? this.fx : W / 2) + "%"; c.style.top = (this.activo ? this.fy : W / 2) + "%"; } };
    return r;
  });

  // ----- El ratón y el queso: guiar al ratón esquivando gatos que patrullan -----
  T("raton", "reflejos", "El ratón y el queso", dif => {
    const n = P.nivel(dif), filas = [[38, 62], [28, 50, 72], [28, 50, 72]][n], vel = [0.0011, 0.0015, 0.0021][n];
    const gatos = filas.map((y, i) => ({ y, ph: Math.random() * 6.28, w: vel * (0.8 + Math.random() * 0.5) * (i % 2 ? 1 : -1) }));
    const r = P.base("raton", { kind: "lienzo", enun: "Lleva al ratón hasta el queso sin que lo pille un gato", sub: "Empieza en el círculo verde", gatos, activo: false, fx: 8, fy: 92, limite: 22000, repinta: false });
    r.gx = function (g) { return 50 + 38 * Math.sin(g.ph + g.w * this.t); };
    r.pilla = function () { return this.gatos.some(g => Math.abs(this.fx - this.gx(g)) < 11 && Math.abs(this.fy - g.y) < 9); };
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") { this.activo = false; this.fx = 8; this.fy = 92; return null; }
      if (!this.activo) { if (Math.hypot(e.x - 8, e.y - 92) <= 14) { this.activo = true; this.fx = e.x; this.fy = e.y; } return null; }
      this.fx = e.x; this.fy = e.y;
      if (this.pilla()) { this.activo = false; this.fx = 8; this.fy = 92; return "mal"; }
      return Math.hypot(e.x - 90, e.y - 10) <= 10 ? "ok" : null;
    };
    r.tic = function (dt) {
      this.t += dt;
      if (this.activo && this.pilla()) { this.activo = false; this.fx = 8; this.fy = 92; return "mal"; }
      return this.t > this.limite ? "mal" : null;
    };
    r.buena = function () {
      // Espera a un momento en que ningún gato esté cerca del pasillo de la izquierda
      for (let t = this.t; t < this.t + 60000; t += 40) { this.t = t; if (this.gatos.every(g => this.gx(g) > 32)) break; }
      this.evento({ k: "dedo", f: "abajo", x: 8, y: 92 });
      let x = null;
      for (let s = 1; s <= 20; s++) x = this.evento({ k: "dedo", f: "mueve", x: 8, y: 92 - (82 * s) / 20 }) || x;
      for (let s = 1; s <= 16; s++) x = this.evento({ k: "dedo", f: "mueve", x: 8 + (82 * s) / 16, y: 10 }) || x;
      return x;
    };
    r.mala = function () {
      const g = this.gatos[0];
      this.t = 0; g.ph = 0; g.w = 0.0001;   // el gato se queda quieto en el centro de su fila
      this.evento({ k: "dedo", f: "abajo", x: 8, y: 92 });
      return this.evento({ k: "dedo", f: "mueve", x: this.gx(g), y: g.y });
    };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">${P.esc(this.sub)}</p><div class="pt-lienzo" data-ptr="dedo"><svg viewBox="0 0 100 100" class="pt-trazo" aria-hidden="true"><circle cx="8" cy="92" r="6" fill="#2f6b4f" stroke="#1c1917" stroke-width="1.5"/><image href="${P.IMG}queso.webp" x="78" y="3" width="19" height="19"/>` +
        this.gatos.map((g, i) => `<g class="pt-gato" data-g="${i}" transform="translate(${(this.gx(g) - 8).toFixed(1)} ${g.y - 8})"><image href="${P.IMG}gato-acecho.webp" x="-2" y="-2" width="20" height="20"/></g>`).join("") +
        `</svg><span class="pt-raton" id="pt-raton" style="left:8%;top:92%"></span></div>`;
    };
    r.actualiza = function (el) {
      const gs = el.querySelectorAll(".pt-gato");
      for (let i = 0; i < gs.length && i < this.gatos.length; i++) if (gs[i].setAttribute) gs[i].setAttribute("transform", `translate(${(this.gx(this.gatos[i]) - 8).toFixed(1)} ${this.gatos[i].y - 8})`);
      const m = el.querySelector("#pt-raton");
      if (m) { m.style.left = this.fx + "%"; m.style.top = this.fy + "%"; }
    };
    return r;
  });

  // ----- Hilo y aguja: pasar el hilo por el ojo de una aguja que se balancea -----
  T("hilo", "reflejos", "Hilo y aguja", dif => {
    const n = P.nivel(dif), ojo = [8, 6.5, 5][n], w = [0.0013, 0.0019, 0.0026][n];
    const r = P.base("hilo", { kind: "lienzo", enun: "Pasa el hilo por el ojo de la aguja", sub: "Sube con el dedo y cruza justo por el hueco", ojo, w, ph: Math.random() * 6.28, activo: false, px: 0, py: 0, fx: 50, fy: 96, limite: 20000, repinta: false });
    r.nx = function () { return 50 + 18 * Math.sin(this.ph + this.w * this.t); };
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") { this.activo = false; this.fx = 50; this.fy = 96; return null; }
      if (e.f === "abajo") { if (e.y > 50) { this.activo = true; this.px = e.x; this.py = e.y; this.fx = e.x; this.fy = e.y; } return null; }
      if (!this.activo) return null;
      const px = this.px, py = this.py;
      this.px = e.x; this.py = e.y; this.fx = e.x; this.fy = e.y;
      if (py > 30 && e.y <= 30) {
        const xc = px + ((e.x - px) * (py - 30)) / Math.max(0.001, py - e.y);
        if (Math.abs(xc - this.nx()) <= this.ojo) return "ok";
        this.activo = false; this.fx = 50; this.fy = 96;
        return "mal";
      }
      return null;
    };
    r.tic = function (dt) { this.t += dt; return this.t > this.limite ? "mal" : null; };
    r.buena = function () {
      // Se espera a que el ojo pase por el centro
      for (let t = this.t; t < this.t + 60000; t += 20) { this.t = t; if (Math.abs(this.nx() - 50) < this.ojo * 0.4) break; }
      this.evento({ k: "dedo", f: "abajo", x: 50, y: 90 });
      this.evento({ k: "dedo", f: "mueve", x: 50, y: 60 });
      this.evento({ k: "dedo", f: "mueve", x: 50, y: 40 });
      return this.evento({ k: "dedo", f: "mueve", x: 50, y: 20 });
    };
    r.mala = function () {
      this.t = 0; this.ph = 0;   // el ojo está en el centro: se cruza lejos de él
      this.evento({ k: "dedo", f: "abajo", x: 6, y: 90 });
      this.evento({ k: "dedo", f: "mueve", x: 6, y: 60 });
      return this.evento({ k: "dedo", f: "mueve", x: 6, y: 20 });
    };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">${P.esc(this.sub)}</p><div class="pt-lienzo" data-ptr="dedo"><svg viewBox="0 0 100 100" class="pt-trazo" aria-hidden="true"><g id="pt-aguja2" transform="translate(${this.nx().toFixed(1)} 0)"><path d="M-36 30H${-this.ojo - 3}M${this.ojo + 3} 30H36" stroke="#1c1917" stroke-width="5" stroke-linecap="round" fill="none"/><ellipse cx="0" cy="30" rx="${this.ojo + 2.5}" ry="6.5" fill="none" stroke="#1c1917" stroke-width="1.6"/></g><line id="pt-hilo-l" x1="50" y1="100" x2="50" y2="96" stroke="#b4231a" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="100" r="3" fill="#b4231a"/></svg></div>`;
    };
    r.actualiza = function (el) {
      const a = el.querySelector("#pt-aguja2"), l = el.querySelector("#pt-hilo-l");
      if (a && a.setAttribute) a.setAttribute("transform", `translate(${this.nx().toFixed(1)} 0)`);
      if (l && l.setAttribute) { l.setAttribute("x2", this.activo ? this.fx.toFixed(1) : "50"); l.setAttribute("y2", this.activo ? this.fy.toFixed(1) : "96"); }
    };
    return r;
  });

  // ----- Caja fuerte: girar la rueda hasta la combinación; al soltar en cada número se comprueba -----
  T("caja", "reflejos", "Caja fuerte", dif => {
    const n = P.nivel(dif), k = [2, 3, 4][n];
    const comb = [];
    while (comb.length < k) { const d = P.rand(10); if (!comb.length || comb[comb.length - 1] !== d) comb.push(d); }
    const r = P.base("caja", { kind: "lienzo", enun: "Abre la caja fuerte", sub: "Gira la rueda hasta cada número y suelta el dedo", comb, paso: 0, ang: 0, prev: null, ult: 0, limite: 18000, repinta: false });
    r.num = function () { return (((Math.round(-this.ang / 36) % 10) + 10) % 10); };
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "arriba") {
        this.prev = null;
        if (this.num() !== this.comb[this.paso]) return "mal";
        this.paso++;
        P.sonar("playTick");
        return this.paso >= this.comb.length ? "ok" : null;
      }
      if (Math.hypot(e.x - 50, e.y - 50) < 8) return null;
      const a = (Math.atan2(e.y - 50, e.x - 50) * 180) / Math.PI;
      if (e.f === "abajo" || this.prev === null) { this.prev = a; return null; }
      let d = a - this.prev;
      while (d > 180) d -= 360;
      while (d < -180) d += 360;
      this.prev = a; this.ang += d;
      const num = this.num();
      if (num !== this.ult) { this.ult = num; P.sonar("playTick"); P.vibrar(6); }   // un clic al pasar por cada número
      return null;
    };
    const punto = a => ({ x: 50 + 34 * Math.cos((a * Math.PI) / 180), y: 50 + 34 * Math.sin((a * Math.PI) / 180) });
    r.llevarA = function (n) {
      let d = ((-n * 36 - this.ang) % 360 + 540) % 360 - 180;   // el camino más corto, entre -180 y 180
      this.evento(Object.assign({ k: "dedo", f: "abajo" }, punto(0)));
      let a = 0;
      const pasos = Math.max(1, Math.ceil(Math.abs(d) / 9));
      for (let i = 1; i <= pasos; i++) { a = (d * i) / pasos; this.evento(Object.assign({ k: "dedo", f: "mueve" }, punto(a))); }
      return this.evento({ k: "dedo", f: "arriba" });
    };
    r.buena = function () { let x = null; while (this.paso < this.comb.length) x = this.llevarA(this.comb[this.paso]); return x; };
    r.mala = function () { return this.llevarA((this.comb[this.paso] + 1) % 10); };
    r.html = function () {
      let nums = "";
      for (let i = 0; i < 10; i++) { const a = (i * 36 * Math.PI) / 180; nums += `<text x="${(50 + 30 * Math.sin(a)).toFixed(1)}" y="${(53.5 - 30 * Math.cos(a)).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="800" fill="#1c1917" transform="rotate(${i * 36} ${(50 + 30 * Math.sin(a)).toFixed(1)} ${(50 - 30 * Math.cos(a)).toFixed(1)})">${i}</text>`; }
      return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">${P.esc(this.sub)}</p><p class="pt-comb" id="pt-comb"></p><div class="pt-lienzo" data-ptr="dedo"><svg viewBox="0 0 100 100" class="pt-grifo" aria-hidden="true"><g id="pt-dial"><circle cx="50" cy="50" r="42" fill="#fbf0db" stroke="#1c1917" stroke-width="3"/><circle cx="50" cy="50" r="12" fill="none" stroke="#1c1917" stroke-width="2"/>${nums}</g><path d="M44 2h12l-6 10z" fill="#b4231a" stroke="#1c1917" stroke-width="1.5" stroke-linejoin="round"/></svg></div>`;
    };
    r.actualiza = function (el) {
      const d = el.querySelector("#pt-dial"), c = el.querySelector("#pt-comb");
      if (d && d.setAttribute) d.setAttribute("transform", `rotate(${this.ang.toFixed(1)} 50 50)`);
      if (c) c.innerHTML = this.comb.map((x, i) => `<span class="${i < this.paso ? "hecho" : i === this.paso ? "ahora" : ""}">${x}</span>`).join(" · ");
    };
    return r;
  });

  // ----- Pesca: esperar con el dedo preparado y tocar justo cuando el corcho se hunde -----
  T("pesca", "reflejos", "Pesca", dif => {
    const n = P.nivel(dif), ventana = [1400, 1000, 750][n], hundir = 1300 + Math.random() * 3200;
    const r = P.base("pesca", { kind: "lienzo", enun: "Espera… y toca cuando el corcho se hunda", sub: "Si tocas antes, se escapa", hundir, ventana, hundido: false, limite: 0, repinta: false });
    r.evento = function (e) {
      if (e.k !== "toca") return null;
      return this.t >= this.hundir && this.t <= this.hundir + this.ventana ? "ok" : "mal";
    };
    r.tic = function (dt) {
      this.t += dt;
      if (!this.hundido && this.t >= this.hundir) { this.hundido = true; P.sonar("playPlop"); P.vibrar([60, 30, 60]); }
      return this.t > this.hundir + this.ventana ? "mal" : null;
    };
    r.buena = function () { this.t = this.hundir + 50; return this.evento({ k: "toca" }); };
    r.mala = function () { this.t = 0; return this.evento({ k: "toca" }); };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">${P.esc(this.sub)}</p><div class="pt-pesca" data-k="toca" data-pd="1" role="button" aria-label="Tocar"><svg viewBox="0 0 100 70" class="pt-pesca-svg" aria-hidden="true"><path d="M0 28c12-5 20 5 32 0s20 5 32 0 24 5 36 0V70H0z" fill="#9db9c8" stroke="#1c1917" stroke-width="2"/><path d="M0 40c12-5 20 5 32 0s20 5 32 0 24 5 36 0" fill="none" stroke="#1c1917" stroke-width="1.4" opacity=".5"/><g id="pt-corcho"><path d="M50 0V22" stroke="#1c1917" stroke-width="1.6"/><ellipse cx="50" cy="27" rx="7" ry="8" fill="#b4231a" stroke="#1c1917" stroke-width="2"/><path d="M43 27h14" stroke="#fbf0db" stroke-width="3"/></g></svg></div>`;
    };
    r.actualiza = function (el) { const c = el.querySelector("#pt-corcho"); if (c && c.classList) c.classList.toggle("hundido", this.hundido); };
    return r;
  });

  // ----- Rasca: rascar la pantalla para descubrir un número o una palabra y tocarlo entre las opciones -----
  T("rasca", "reflejos", "Rasca", dif => {
    const n = P.nivel(dif), N = 7;
    let texto, falsos;
    if (n < 2) {
      const a = P.ent(10, 99);
      texto = String(a);
      falsos = [];
      while (falsos.length < 2) { const f = P.ent(10, 99); if (f !== a && !falsos.includes(String(f)) && f !== Number(String(a).split("").reverse().join(""))) falsos.push(String(f)); }
    } else {
      const todas = C.SOPA.map(x => x[0]), a = P.elegir(todas);
      texto = a;
      falsos = P.mezclar(todas.filter(x => x !== a)).slice(0, 2);
    }
    const ops = P.mezclar([texto].concat(falsos)).map(t => ({ t, ok: t === texto }));
    const cel = Array.from({ length: N * N }, () => false);
    const r = P.base("rasca", { kind: "lienzo", enun: "Rasca para ver qué hay debajo", sub: "Luego toca lo que has descubierto", texto, ops, c: ops.findIndex(x => x.ok), N, cel, limite: 20000, repinta: false });
    r.visto = function () { return this.cel.filter(Boolean).length / this.cel.length; };
    r.raspa = function (x, y) { const W = 100 / this.N; this.cel.forEach((v, i) => { if (!v && Math.hypot(((i % this.N) + 0.5) * W - x, (Math.floor(i / this.N) + 0.5) * W - y) <= 15) this.cel[i] = true; }); };
    r.evento = function (e) {
      if (e.k === "dedo") { if (e.f !== "arriba") this.raspa(e.x, e.y); return null; }
      if (e.k !== "opc" || this.visto() < 0.4) return null;
      return e.v === this.c ? "ok" : "mal";
    };
    r.todo = function () { for (let y = 5; y <= 95; y += 10) for (let x = 5; x <= 95; x += 10) this.evento({ k: "dedo", f: "mueve", x, y }); };
    r.buena = function () { this.todo(); return this.evento({ k: "opc", v: this.c }); };
    r.mala = function () { this.todo(); return this.evento({ k: "opc", v: (this.c + 1) % this.ops.length }); };
    r.html = function () {
      const W = 100 / this.N;
      return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">${P.esc(this.sub)}</p><div class="pt-lienzo" data-ptr="dedo"><span class="pt-rasca-t">${P.esc(this.texto)}</span>${this.cel.map((_, i) => `<span class="pt-rasca-c" style="left:${((i % this.N) * W).toFixed(2)}%;top:${(Math.floor(i / this.N) * W).toFixed(2)}%;width:${W.toFixed(2)}%;height:${W.toFixed(2)}%"></span>`).join("")}</div>` +
        `<div class="pt-ops pt-ops-r3">${this.ops.map((x, i) => `<button type="button" class="pt-op" data-k="opc" data-v="${i}">${P.esc(x.t)}</button>`).join("")}</div>`;
    };
    r.actualiza = function (el) {
      if (!el.querySelectorAll) return;
      const cs = el.querySelectorAll(".pt-rasca-c");
      for (let i = 0; i < cs.length && i < this.cel.length; i++) if (cs[i].classList) cs[i].classList.toggle("quitada", this.cel[i]);
    };
    return r;
  });

  // ----- Cuenta los pitidos -----
  T("pitidos", "numeros", "Cuenta los pitidos", dif => {
    const n = P.nivel(dif), k = [P.ent(2, 4), P.ent(3, 6), P.ent(5, 9)][n], gap = [650, 480, 340][n];
    const marcas = Array.from({ length: k }, (_, i) => 500 + i * gap + P.rand(Math.floor(gap * 0.25)));
    const exprHtml = `<svg viewBox="0 0 60 40" class="pt-altavoz" id="pt-pit" aria-hidden="true"><path d="M6 15h9l10-9v28l-10-9H6z" fill="#fbf0db" stroke="#1c1917" stroke-width="2.4" stroke-linejoin="round"/><path class="o1" d="M32 14c3 3 3 9 0 12" fill="none" stroke="#1c1917" stroke-width="2.4" stroke-linecap="round"/><path class="o2" d="M38 9c6 6 6 16 0 22" fill="none" stroke="#1c1917" stroke-width="2.4" stroke-linecap="round"/></svg>`;
    const r = P.teclado("pitidos", { enun: "Cuenta los pitidos", exprHtml, sol: k, ver: marcas[k - 1] + 800, verTxt: "Escucha…" });
    r.marcas = marcas; r.sonados = 0; r.luz = 0;
    r.tic = function (dt) {
      this.t += dt;
      while (this.sonados < this.marcas.length && this.t >= this.marcas[this.sonados]) { this.sonados++; this.luz = 160; P.sonar("playPitido"); P.vibrar(8); }
      if (this.luz > 0) this.luz -= dt;
      return null;
    };
    const a0 = r.actualiza;
    r.actualiza = function (el) { a0.call(this, el); const s = el.querySelector("#pt-pit"); if (s && s.classList) s.classList.toggle("on", this.luz > 0); };
    return r;
  }, { sonido: true });

  // ----- ¿Qué hora es? -----
  T("hora", "numeros", "¿Qué hora es?", dif => {
    const n = P.nivel(dif), h = P.ent(1, 12);
    const m = n === 0 ? P.elegir([0, 15, 30, 45]) : n === 1 ? 5 * P.rand(12) : P.rand(60);
    const sol = String(h) + String(m).padStart(2, "0");
    const ah = ((h % 12) + m / 60) * 30, am = m * 6, hand = (a, l, w) => `<line x1="50" y1="50" x2="${(50 + l * Math.sin((a * Math.PI) / 180)).toFixed(2)}" y2="${(50 - l * Math.cos((a * Math.PI) / 180)).toFixed(2)}" stroke="#1c1917" stroke-width="${w}" stroke-linecap="round"/>`;
    let marcas = "";
    for (let i = 0; i < 12; i++) { const a = (i * 30 * Math.PI) / 180; marcas += `<line x1="${(50 + 38 * Math.sin(a)).toFixed(2)}" y1="${(50 - 38 * Math.cos(a)).toFixed(2)}" x2="${(50 + (i % 3 ? 42 : 45) * Math.sin(a)).toFixed(2)}" y2="${(50 - (i % 3 ? 42 : 45) * Math.cos(a)).toFixed(2)}" stroke="#1c1917" stroke-width="${i % 3 ? 1.6 : 3}" stroke-linecap="round"/>`; }
    const reloj = `<svg viewBox="0 0 100 100" class="pt-reloj" role="img" aria-label="Reloj de agujas"><circle cx="50" cy="50" r="47" fill="#fbf0db" stroke="#1c1917" stroke-width="3"/>${marcas}${hand(ah, 24, 5)}${hand(am, 35, 3)}<circle cx="50" cy="50" r="3" fill="#1c1917"/></svg><p class="pt-sub">Sin los dos puntos: las 3:15 se escriben 315</p>`;
    const r = P.teclado("hora", { enun: "¿Qué hora es?", exprHtml: reloj, sol, fmt: b => (b.length > 2 ? b.slice(0, -2) + ":" + b.slice(-2) : b) });
    r.h = h; r.m = m;
    return r;
  });

  // ----- Ordena: arrastrar las cosas hasta ponerlas de menor a mayor y pulsar «Listo» -----
  T("menor", "reflejos", "Ordena", dif => {
    const n = P.nivel(dif), k = [3, 4, 5][n];
    const modo = P.elegir(["animal", "numeros", "fechas", "otro"]);
    let items, que;
    if (modo === "numeros") {
      const vs = new Set();
      while (vs.size < k) vs.add(n === 0 ? P.ent(1, 99) : n === 1 ? P.ent(10, 999) : P.ent(100, 9999));
      items = [...vs].map(v => ({ t: String(v), v }));
      que = "de menor a mayor";
    } else if (modo === "fechas") {
      const ev = P.mezclar(C.EVENTOS.filter(x => x[3] !== "s"));
      items = [];
      ev.forEach(x => { if (items.length < k && items.every(y => Math.abs(y.v - x[1]) >= 20)) items.push({ t: x[0].charAt(0).toUpperCase() + x[0].slice(1), v: x[1] }); });
      que = "del hecho más antiguo al más reciente";
    } else {
      const lista = modo === "animal" ? C.ORDENAR[0] : P.elegir(C.ORDENAR);
      const sel = P.mezclar(lista[1]).slice(0, Math.min(k, lista[1].length));
      items = sel.map(x => ({ t: x[0], v: x[1] }));
      que = lista[0];
    }
    // Siempre sale desordenado
    const ok = a => a.every((x, i) => !i || a[i - 1].v < x.v);
    items = P.mezclar(items);
    for (let i = 0; i < 20 && ok(items); i++) items = P.mezclar(items);
    if (ok(items)) items.push(items.shift());
    const r = P.base("menor", { kind: "lienzo", enun: "Ordena " + que, sub: "Arrastra para cambiar de sitio y pulsa «Listo»", items, sel: -1, limite: 25000, repinta: false });
    r.ordenado = function () { return ok(this.items); };
    r.fila = function (y) { return Math.max(0, Math.min(this.items.length - 1, Math.floor(y / (100 / this.items.length)))); };
    r.evento = function (e) {
      if (e.k === "listo") return this.ordenado() ? "ok" : "mal";
      if (e.k !== "dedo") return null;
      if (e.f === "abajo") { this.sel = this.fila(e.y); return null; }
      if (e.f === "arriba") { this.sel = -1; return null; }
      if (this.sel < 0) return null;
      const j = this.fila(e.y);
      if (j !== this.sel) { const [x] = this.items.splice(this.sel, 1); this.items.splice(j, 0, x); this.sel = j; }
      return null;
    };
    r.buena = function () {
      const alto = 100 / this.items.length;
      for (let pos = 0; pos < this.items.length; pos++) {
        let minI = pos;
        for (let i = pos; i < this.items.length; i++) if (this.items[i].v < this.items[minI].v) minI = i;
        if (minI !== pos) {
          this.evento({ k: "dedo", f: "abajo", x: 50, y: (minI + 0.5) * alto });
          this.evento({ k: "dedo", f: "mueve", x: 50, y: (pos + 0.5) * alto });
          this.evento({ k: "dedo", f: "arriba" });
        }
      }
      return this.evento({ k: "listo" });
    };
    r.mala = function () { return this.evento({ k: "listo" }); };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">${P.esc(this.sub)}</p><div class="pt-ord" data-ptr="dedo" style="--n:${this.items.length}">${this.items.map((x, i) => `<div class="pt-fila" style="top:${(i * 100) / this.items.length}%;height:${100 / this.items.length}%"><span>${P.esc(x.t)}</span></div>`).join("")}</div><button type="button" class="btn btn-primary pt-boton" data-k="listo">Listo</button>`;
    };
    r.actualiza = function (el) {
      if (!el.querySelectorAll) return;
      const fs = el.querySelectorAll(".pt-fila");
      for (let i = 0; i < fs.length && i < this.items.length; i++) {
        const s = fs[i].querySelector("span");
        if (s) s.textContent = this.items[i].t;
        if (fs[i].classList) fs[i].classList.toggle("sel", i === this.sel);
      }
    };
    return r;
  });

  // ----- Espejo: tocar la figura que es el reflejo exacto de la de arriba (siluetas sin simetría) -----
  const FORMAS_ESP = {
    L: [[0, 0], [0, 1], [0, 2], [1, 2]],
    P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]],
    F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
    N: [[1, 0], [1, 1], [0, 2], [1, 2], [0, 3]],
    Y: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]]
  };
  const norm = cs => { const mc = Math.min(...cs.map(c => c[0])), mr = Math.min(...cs.map(c => c[1])); return cs.map(c => [c[0] - mc, c[1] - mr]); };
  const rot = cs => norm(cs.map(([c, r]) => [-r, c]));
  const espejoH = cs => norm(cs.map(([c, r]) => [-c, r]));
  const clave = cs => cs.map(c => c.join(",")).sort().join(";");
  P.espejos = { FORMAS: FORMAS_ESP, rot, espejoH, clave };
  const figSvg = cs => {
    const w = Math.max(...cs.map(c => c[0])) + 1, h = Math.max(...cs.map(c => c[1])) + 1;
    return `<svg viewBox="-1 -1 ${w * 10 + 2} ${h * 10 + 2}" class="pt-fig" aria-hidden="true">${cs.map(([c, r]) => `<rect x="${c * 10}" y="${r * 10}" width="10" height="10" fill="#1c1917" stroke="#fbf0db" stroke-width="1.2"/>`).join("")}</svg>`;
  };
  T("espejo", "reflejos", "Espejo", dif => {
    const n = P.nivel(dif), k = n === 0 ? 3 : 4;
    const id = P.elegir([["L", "P"], ["P", "N", "Y", "L"], ["F", "N", "Y"]][n]);
    const base = FORMAS_ESP[id];
    const giros = [base, rot(base), rot(rot(base)), rot(rot(rot(base)))];
    const buena = espejoH(base);
    const ops = P.mezclar(P.mezclar(giros).slice(0, k - 1).map(cs => ({ cs, ok: false })).concat([{ cs: buena, ok: true }])).map((x, i) => ({ t: undefined, html: figSvg(x.cs), aria: "Figura " + (i + 1), ok: x.ok, cs: x.cs }));
    const previo = `<div class="pt-espejo"><div class="pt-esp-fig">${figSvg(base)}</div><span class="pt-esp-linea" aria-hidden="true"></span><span class="pt-esp-t">espejo</span></div>`;
    const r = P.opciones("espejo", { enun: "Toca su reflejo en el espejo", sub: "El espejo está a la derecha de la figura", previo, ops, c: ops.findIndex(x => x.ok), estilo: "dibujos" });
    r.base = base; r.forma = id;
    return r;
  });

  // ----- Sopa de letras mini: una palabra de 4 letras en una cuadrícula de 4 × 4 (aparece una sola vez) -----
  const LINEAS_SOPA = (() => {
    const l = [];
    for (let i = 0; i < 4; i++) {
      l.push([0, 1, 2, 3].map(j => [j, i]));   // fila
      l.push([0, 1, 2, 3].map(j => [i, j]));   // columna
    }
    l.push([0, 1, 2, 3].map(j => [j, j]), [0, 1, 2, 3].map(j => [3 - j, j]));   // diagonales
    return l;
  })();
  P.LINEAS_SOPA = LINEAS_SOPA;
  T("sopa", "letras", "Sopa de letras", dif => {
    const n = P.nivel(dif), pal = C.SOPA;
    const dic = new Set(pal.map(x => x[0]));
    const [w, pista] = P.elegir(pal);
    const permitidas = LINEAS_SOPA.filter((_, i) => n === 2 || i < 8);   // en difícil, también las diagonales
    let grid, linea, rev;
    for (let intento = 0; intento < 400; intento++) {
      linea = P.elegir(permitidas); rev = n > 0 && P.rand(2) === 1;
      grid = Array.from({ length: 4 }, () => Array(4).fill(""));
      const letras = (rev ? w.split("").reverse() : w.split(""));
      linea.forEach(([c, r], i) => { grid[r][c] = letras[i]; });
      const ABC = "ABCDEFGHILMNOPRSTUV";
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!grid[r][c]) grid[r][c] = ABC[P.rand(ABC.length)];
      // La palabra tiene que salir una sola vez (y ninguna otra palabra del banco, ni al revés)
      let hay = 0;
      LINEAS_SOPA.forEach(L => { const s = L.map(([c, r]) => grid[r][c]).join(""); if (dic.has(s)) hay++; if (dic.has(s.split("").reverse().join(""))) hay++; });
      if (hay === 1) break;
      grid = null;
    }
    if (!grid) { grid = [[...w], [..."XQXQ"], [..."QXQX"], [..."XQXQ"]]; linea = LINEAS_SOPA[0]; rev = false; }
    const r = P.base("sopa", { kind: "lienzo", enun: n < 2 ? `Busca la palabra ${w}` : "Busca la palabra escondida", sub: n < 2 ? "Arrastra el dedo de su primera a su última letra" : `Pista: ${pista}. Arrastra el dedo de una punta a la otra`, palabra: w, grid, linea, a: null, b: null, limite: 18000, repinta: false });
    r.celda = function (x, y) { return [Math.max(0, Math.min(3, Math.floor(x / 25))), Math.max(0, Math.min(3, Math.floor(y / 25)))]; };
    r.evento = function (e) {
      if (e.k !== "dedo") return null;
      if (e.f === "abajo") { this.a = this.celda(e.x, e.y); this.b = this.a; return null; }
      if (!this.a) return null;
      if (e.f !== "arriba") { this.b = this.celda(e.x, e.y); return null; }
      const [a, b] = [this.a, this.b], dc = b[0] - a[0], dr = b[1] - a[1];
      this.a = null; this.b = null;
      if (!((Math.abs(dc) === 3 || dc === 0) && (Math.abs(dr) === 3 || dr === 0) && (dc || dr))) return null;   // no es una línea de 4
      const ids = [a, b].map(p => p.join(","));
      const ext = [this.linea[0].join(","), this.linea[3].join(",")];
      return ids.every(x => ext.includes(x)) && ids[0] !== ids[1] ? "ok" : "mal";
    };
    const centro = p => ({ x: (p[0] + 0.5) * 25, y: (p[1] + 0.5) * 25 });
    r.arrastra = function (p, q) {
      const A = centro(p), B = centro(q);
      this.evento({ k: "dedo", f: "abajo", x: A.x, y: A.y });
      this.evento({ k: "dedo", f: "mueve", x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 });
      this.evento({ k: "dedo", f: "mueve", x: B.x, y: B.y });
      return this.evento({ k: "dedo", f: "arriba" });
    };
    r.buena = function () { return this.arrastra(this.linea[0], this.linea[3]); };
    r.mala = function () {
      const otra = LINEAS_SOPA.find((L, i) => i < 8 && L[0].join() !== this.linea[0].join() && L[3].join() !== this.linea[3].join() && !(L[0].join() === this.linea[3].join() && L[3].join() === this.linea[0].join()));
      return this.arrastra(otra[0], otra[3]);
    };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">${P.esc(this.sub)}</p><div class="pt-lienzo pt-sopa" data-ptr="dedo">${this.grid.map((fila, rr) => fila.map((ch, cc) => `<span class="pt-sopa-c" data-c="${cc},${rr}" style="left:${cc * 25}%;top:${rr * 25}%">${P.esc(ch)}</span>`).join("")).join("")}</div>`;
    };
    r.actualiza = function (el) {
      if (!el.querySelectorAll) return;
      const cs = el.querySelectorAll(".pt-sopa-c");
      let en = null;
      if (this.a && this.b) {
        const dc = this.b[0] - this.a[0], dr = this.b[1] - this.a[1];
        if ((Math.abs(dc) === 3 || dc === 0) && (Math.abs(dr) === 3 || dr === 0)) en = [0, 1, 2, 3].map(i => (this.a[0] + Math.sign(dc) * i * (dc ? 1 : 0)) + "," + (this.a[1] + Math.sign(dr) * i * (dr ? 1 : 0)));
        else en = [this.a.join(",")];
      }
      for (let i = 0; i < cs.length; i++) if (cs[i].classList) cs[i].classList.toggle("sel", !!en && !!cs[i].dataset && en.includes(cs[i].dataset.c));
    };
    return r;
  });

  // ----- Ruleta: parar la flecha giratoria en el color pedido -----
  T("ruleta", "reflejos", "Ruleta", dif => {
    const n = P.nivel(dif), k = [4, 5, 6][n], w = [0.12, 0.2, 0.3][n], S = 360 / k;
    const cols = P.mezclar(COL).slice(0, k), obj = P.rand(k), a0 = Math.random() * 360;
    const r = P.base("ruleta", { kind: "lienzo", enun: `Para la flecha en el ${cols[obj].toUpperCase()}`, cols, obj, w, a0, S, limite: 15000, repinta: false });
    r.angulo = function () { return (this.a0 + this.w * this.t) % 360; };
    r.sector = function () { return Math.floor(this.angulo() / this.S) % this.cols.length; };
    r.evento = function (e) { return e.k === "toca" ? (this.sector() === this.obj ? "ok" : "mal") : null; };
    r.centrar = function (i) { const meta = (i + 0.5) * this.S; let t = (meta - this.a0) / this.w; const T0 = 360 / this.w; while (t < this.t) t += T0; while (t - T0 >= this.t) t -= T0; this.t = t; };
    r.buena = function () { this.centrar(this.obj); return this.evento({ k: "toca" }); };
    r.mala = function () { this.centrar((this.obj + 1) % this.cols.length); return this.evento({ k: "toca" }); };
    r.html = function () {
      const R = 44, p = a => `${(50 + R * Math.sin((a * Math.PI) / 180)).toFixed(2)} ${(50 - R * Math.cos((a * Math.PI) / 180)).toFixed(2)}`;
      const sec = this.cols.map((c, i) => `<path d="M50 50L${p(i * this.S)}A${R} ${R} 0 0 1 ${p((i + 1) * this.S)}Z" fill="${P.COLORES[c]}" stroke="#1c1917" stroke-width="2" stroke-linejoin="round"/>`).join("");
      return `<p class="pt-enun" style="color:${P.COLORES[this.cols[this.obj]]}">${P.esc(this.enun)}</p><div class="pt-lienzo pt-ruleta"><svg viewBox="0 0 100 100" class="pt-grifo" aria-hidden="true">${sec}<g id="pt-flecha-r"><path d="M50 50V9" stroke="#1c1917" stroke-width="4" stroke-linecap="round"/><path d="M43 17 50 4l7 13z" fill="#1c1917"/></g><circle cx="50" cy="50" r="6" fill="#fbf0db" stroke="#1c1917" stroke-width="2"/></svg></div><button type="button" class="pt-gordo" data-k="toca" data-pd="1">¡Para!</button>`;
    };
    r.actualiza = function (el) { const f = el.querySelector("#pt-flecha-r"); if (f && f.setAttribute) f.setAttribute("transform", `rotate(${this.angulo().toFixed(1)} 50 50)`); };
    return r;
  });

  // ----- Bandeja (movimiento): llevar un vaso hasta la mesa verde sin que se caiga de la bandeja -----
  T("bandeja", "movimiento", "Bandeja", dif => {
    const n = P.nivel(dif), R = [44, 42, 40][n], gr = [12, 10, 8][n];
    const a = Math.random() * 6.28, d = 24;
    const meta = { x: 50 + Math.cos(a) * d, y: 50 + Math.sin(a) * d, r: gr };
    const r = P.mov("bandeja", { enun: "Lleva el vaso a la mesa verde sin que se caiga de la bandeja", sub: "Inclina el móvil con suavidad", R, meta, bx: 50 - Math.cos(a) * d, by: 50 - Math.sin(a) * d, vx: 0, vy: 0, limite: 22000 });
    r.paso = function (e) {
      const dt = Math.min(0.1, e.dt / 1000);
      this.vx += -e.x * 10 * dt; this.vy += e.y * 10 * dt;
      this.vx *= Math.max(0, 1 - 1.6 * dt); this.vy *= Math.max(0, 1 - 1.6 * dt);
      this.bx += this.vx * dt; this.by += this.vy * dt;
      if (Math.hypot(this.bx - 50, this.by - 50) > this.R - 3) return "mal";   // se cae
      return Math.hypot(this.bx - this.meta.x, this.by - this.meta.y) < this.meta.r * 0.8 ? "ok" : null;
    };
    r.buena = function () {
      let x = null;
      for (let i = 0; i < 900 && !x; i++) {
        const ax = Math.max(-60, Math.min(60, 9 * (this.meta.x - this.bx) - 7 * this.vx)), ay = Math.max(-60, Math.min(60, 9 * (this.meta.y - this.by) - 7 * this.vy));
        x = this.evento({ k: "acel", x: -ax / 10, y: ay / 10, z: 5, dt: 33 });
      }
      return x;
    };
    r.mala = function () {
      // Se inclina hacia el lado contrario a la mesa: el vaso se sale de la bandeja
      const dx = this.bx - this.meta.x, dy = this.by - this.meta.y, d = Math.hypot(dx, dy) || 1;
      let x = null;
      for (let i = 0; i < 300 && !x; i++) x = this.evento({ k: "acel", x: (-dx / d) * 9, y: (dy / d) * 9, z: 5, dt: 33 });
      return x;
    };
    r.html = function () {
      return `<p class="pt-enun">${P.esc(this.enun)}</p><p class="pt-sub">${P.esc(this.sub)}</p><div class="pt-lienzo"><span class="pt-bandeja" style="width:${this.R * 2}%;height:${this.R * 2}%"></span><span class="pt-mesa" style="left:${this.meta.x}%;top:${this.meta.y}%;width:${this.meta.r * 2}%;height:${this.meta.r * 2}%"></span><span class="pt-vaso" id="pt-vaso"></span></div>`;
    };
    r.actualiza = function (el) { const b = el.querySelector("#pt-vaso"); if (b) { b.style.left = this.bx + "%"; b.style.top = this.by + "%"; } };
    return r;
  });
})();
