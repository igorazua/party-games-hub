// Sonidos de la app: muestras grabadas (assets/sonidos) con síntesis Web Audio de respaldo.
// Si una muestra aún no ha cargado o falla, suena la versión sintetizada, así que todo sigue
// funcionando sin conexión aunque la caché no tenga los audios.
const SOUND_BASE = (() => {
  try { return new URL('assets/sonidos/', document.currentScript.src).href; }
  catch (e) { return 'assets/sonidos/'; }
})();
const SOUND_FILES = ['click1', 'click2', 'tick', 'secret', 'correct', 'buzzer', 'fanfare', 'stamp', 'timeup'];

class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.buffers = {};
    this._loading = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this._load();
  }

  _load() {
    if (this._loading || !this.ctx || !window.fetch) return;
    this._loading = true;
    SOUND_FILES.forEach(name => {
      fetch(SOUND_BASE + name + '.mp3')
        .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .then(data => new Promise((ok, ko) => this.ctx.decodeAudioData(data, ok, ko)))
        .then(buf => { this.buffers[name] = buf; })
        .catch(() => {});
    });
  }

  // Reproduce una muestra; devuelve false si no está lista (para usar la síntesis).
  _sample(name, volume = 1) {
    const buf = this.buffers[name];
    if (!buf || !this.ctx) return false;
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    src.buffer = buf;
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
    return true;
  }

  _ready() {
    if (!this.enabled) return false;
    this.init();
    return !!this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playClick() {
    if (!this._ready()) return;
    if (this._sample(Math.random() < 0.5 ? 'click1' : 'click2', 0.5)) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playTick() {
    if (!this._ready()) return;
    if (this._sample('tick', 0.6)) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.03);
  }

  playSecret() {
    if (!this._ready()) return;
    if (this._sample('secret', 0.8)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(650, now + 0.2);
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.08);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playCorrect() {
    if (!this._ready()) return;
    if (this._sample('correct', 0.8)) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.12, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.25);
    });
  }

  playBuzzer() {
    if (!this._ready()) return;
    if (this._sample('buzzer', 0.9)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.setValueAtTime(110, now + 0.18);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.45);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  playFanfare() {
    if (!this._ready()) return;
    if (this._sample('fanfare', 0.8)) return;
    const now = this.ctx.currentTime;
    const notes = [
      { f: 523.25, d: 0.12, t: 0 },
      { f: 659.25, d: 0.12, t: 0.12 },
      { f: 783.99, d: 0.12, t: 0.24 },
      { f: 1046.50, d: 0.45, t: 0.36 }
    ];
    notes.forEach(n => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, now + n.t);
      gain.gain.setValueAtTime(0.18, now + n.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d);
    });
  }

  // Sello de tinta: golpe de goma sobre papel (respaldo: golpe grave corto).
  playStamp() {
    if (!this._ready()) return;
    if (this._sample('stamp', 0.9)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  // Fin del tiempo: gong (respaldo: el zumbador).
  playTimeUp() {
    if (!this._ready()) return;
    if (this._sample('timeup', 0.8)) return;
    this.playBuzzer();
  }

  // Patata bomba: tic-tac (alterna grave y agudo), bip limpio de acierto, zumbido de fallo y estallido.
  playTictac(agudo) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(agudo ? 1500 : 1050, now);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playBip() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    [1320, 1760].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.08);
      gain.gain.setValueAtTime(0.16, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.12);
    });
    // Chispazo: una ráfaga corta de ruido agudo justo después del bip
    const n = Math.floor(this.ctx.sampleRate * 0.06);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const chispa = this.ctx.createBufferSource();
    const filtro = this.ctx.createBiquadFilter();
    const gc = this.ctx.createGain();
    chispa.buffer = buf;
    filtro.type = 'highpass';
    filtro.frequency.setValueAtTime(3500, now);
    gc.gain.setValueAtTime(0.12, now + 0.1);
    chispa.connect(filtro);
    filtro.connect(gc);
    gc.connect(this.ctx.destination);
    chispa.start(now + 0.1);
  }

  playZumbido() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95, now);
    osc.frequency.linearRampToValueAtTime(70, now + 0.4);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.4);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  playEstallido() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const n = Math.floor(this.ctx.sampleRate * 0.9);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const ruido = this.ctx.createBufferSource();
    const gr = this.ctx.createGain();
    ruido.buffer = buf;
    gr.gain.setValueAtTime(0.5, now);
    ruido.connect(gr);
    gr.connect(this.ctx.destination);
    ruido.start(now);
    const osc = this.ctx.createOscillator();
    const go = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(35, now + 0.5);
    go.gain.setValueAtTime(0.5, now);
    go.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(go);
    go.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
    // Retumbo grave que se queda y cascotes que caen después
    const sub = this.ctx.createOscillator();
    const gs = this.ctx.createGain();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(70, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 1.3);
    gs.gain.setValueAtTime(0.45, now);
    gs.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
    sub.connect(gs);
    gs.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 1.4);
    for (let i = 0; i < 7; i++) {
      const t = now + 0.28 + Math.random() * 0.95;
      const m = Math.floor(this.ctx.sampleRate * 0.05);
      const b = this.ctx.createBuffer(1, m, this.ctx.sampleRate);
      const c = b.getChannelData(0);
      for (let j = 0; j < m; j++) c[j] = (Math.random() * 2 - 1) * (1 - j / m);
      const src = this.ctx.createBufferSource();
      const g = this.ctx.createGain();
      src.buffer = b;
      src.playbackRate.setValueAtTime(0.5 + Math.random() * 1.2, t);
      g.gain.setValueAtTime(0.1 + Math.random() * 0.12, t);
      src.connect(g);
      g.connect(this.ctx.destination);
      src.start(t);
    }
  }

  // Patata bomba: pitido limpio y corto («Cuenta los pitidos») y plop de corcho que se hunde («Pesca»)
  playPitido() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.25, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playPlop() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }
}

window.sound = new SoundFX();
