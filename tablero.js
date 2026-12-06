/* =====================================================================
   12 y 13. JUEGOS DE TABLERO PARA DOS: 4 en raya y 3 en raya infinito
   Un solo móvil entre los dos, o contra el móvil (3 niveles). Sin internet.
   ===================================================================== */

// Utilidades comunes a los dos juegos de tablero
const Tablero = {
  LEVELS: { facil: "Fácil", medio: "Normal", dificil: "Difícil" },

  load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  },
  save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  },

  esc: s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),

  // Jugadores que se pueden elegir: los de la portada (con o sin grupo guardado), con su avatar y color
  lista() {
    return (typeof App !== "undefined" && (App.roster || App.friends)) || [];
  },

  // Nombres de los dos jugadores: los elegidos o, si no hay, el color de sus fichas
  nombres(opts, fallback) {
    const fr = this.lista();
    const ok = n => n && fr.includes(n);
    const a = ok(opts.p1) ? opts.p1 : null;
    const b = ok(opts.p2) && opts.p2 !== a ? opts.p2 : null;
    return { 1: a || fallback[1], 2: b || fallback[2], amigos: !!(a && b), j: { 1: a, 2: b } };
  },

  // Color de las fichas de cada uno: el de su avatar (si los dos tienen el mismo, el segundo usa el de siempre)
  colores(opts) {
    if (opts.mode !== "dos" || !window.Jugadores) return { 1: null, 2: null };
    const n = this.nombres(opts, { 1: "", 2: "" });
    const J = window.Jugadores, hex = nm => nm ? J.COLORES[J.perfil(nm, this.lista()).color].hex : null;
    const c1 = hex(n.j[1]), c2 = hex(n.j[2]);
    // Solo con los dos elegidos y de colores distintos: si no, los dos de siempre (nunca dos iguales)
    return c1 && c2 && c1 !== c2 ? { 1: c1, 2: c2 } : { 1: null, 2: null };
  },
  aplicarColores(root, opts) {
    const c = this.colores(opts);
    [1, 2].forEach(p => { if (c[p]) root.style.setProperty("--c-p" + p, c[p]); else root.style.removeProperty("--c-p" + p); });
  },

  // i = -1: sin nombre (el color)
  setJugador(G, storeKey, p, i) {
    const fr = this.lista();
    const name = i < 0 ? null : fr[i];
    if (i >= 0 && !name) return;
    window.sound.playClick();
    const otro = p === 1 ? 2 : 1;
    if (name && G.opts["p" + otro] === name) G.opts["p" + otro] = G.opts["p" + p] || null; // si lo tenía el otro, se cambian
    G.opts["p" + p] = name;
    this.save(storeKey, G.opts);
    this.cerrarElegir();
    G.render();
  },

  // Dos huecos grandes: «Empieza» y «Contra». Al tocar uno se elige de todo el grupo con sus avatares
  jugadoresHtml(game, opts, labels) {
    const fr = this.lista();
    if (fr.length < 2 || typeof App === "undefined") return "";
    const n = this.nombres(opts, { 1: "", 2: "" });
    const c = this.colores(opts);
    const hueco = p => {
      const nm = n.j[p];
      const cara = nm
        ? App.ficha(nm, { tam: "l", vertical: true })
        : `<span class="tab-hueco-vacio p${p}"${c[p] ? ` style="--c:${c[p]}"` : ""}></span><span class="tab-hueco-n">${this.esc(labels.color[p])}</span>`;
      return `<button type="button" class="tab-hueco" onclick="Tablero.elegir('${game}', ${p})" aria-label="${this.esc(labels[p])}: ${this.esc(nm || "elegir jugador")}">
        <span class="tab-hueco-k">${this.esc(labels[p])}</span>${cara}<span class="tab-hueco-cambiar">${nm ? "Cambiar" : "Elegir jugador"}</span></button>`;
    };
    return `<div class="tab-huecos">${hueco(1)}<span class="tab-vs">contra</span>${hueco(2)}</div>
      <p class="tab-intro">Las fichas salen del color de cada uno. Con los dos elegidos, cada partida ganada se apunta en Ganadores.</p>`;
  },

  // Hoja con todo el grupo para elegir a un jugador
  elegir(game, p) {
    const G = game === "Tres" ? Tres : Cuatro;
    const fr = this.lista();
    window.sound.playClick();
    let m = document.getElementById("modal-tab-elegir");
    if (!m) {
      m = document.createElement("div");
      m.id = "modal-tab-elegir";
      m.className = "modal-overlay";
      m.addEventListener("click", e => { if (e.target === m || e.target.closest("[data-tab-cerrar]")) this.cerrarElegir(); });
      document.body.appendChild(m);
    }
    const otro = G.opts["p" + (p === 1 ? 2 : 1)];
    const actual = G.opts["p" + p];
    m.innerHTML = `<div class="modal-content tab-elegir-sheet" role="dialog" aria-modal="true" aria-labelledby="tab-elegir-t">
      <div class="modal-header"><h3 id="tab-elegir-t">${p === 1 ? "¿Quién empieza?" : "¿Contra quién?"}</h3></div>
      <div class="modal-body">
        <ul class="tab-elegir-grid">${fr.map((f, i) => `<li><button type="button" class="tab-elegir-j${f === actual ? " on" : ""}" onclick="${game}.setJugador(${p}, ${i})">${App.ficha(f, { tam: "l", vertical: true })}${f === otro ? `<span class="tab-elegir-nota">Se cambian</span>` : ""}</button></li>`).join("")}</ul>
        <div class="tab-elegir-pie">
          <button type="button" class="btn btn-secondary" onclick="${game}.setJugador(${p}, -1)">Sin nombre</button>
          <button type="button" class="btn btn-secondary" data-tab-cerrar>Cancelar</button>
        </div>
      </div></div>`;
    m.classList.add("active");
  },
  cerrarElegir() {
    const m = document.getElementById("modal-tab-elegir");
    if (m) m.classList.remove("active");
  },

  // Ganadores: se apunta al ganar con nombres; si se deshace la jugada ganadora, se quita
  premiar(gameId, G, who, quitar) {
    if (G.opts.mode !== "dos" || !window.Liga) return;
    const n = G.names();
    if (!n.amigos) return;
    const titulo = gameId === "cuatro" ? "4 en raya" : "3 en raya";
    if (quitar) Liga.quitar(gameId, [n[who]], 1);
    else Liga.award(gameId, [n[who]], 1, `Gana una partida de ${titulo}`);
  },

  // Pantalla de opciones: modo (2 jugadores / contra el móvil) y nivel
  setupHtml(game, title, intro, opts, labels) {
    const chip = (field, value, label) =>
      `<button class="tab-chip ${opts[field] === value ? "on" : ""}" onclick="${game}.setOption('${field}','${value}')">${label}</button>`;
    return `
      <div class="card tab-setup">
        <h2 class="tab-title">${title}</h2>
        <p class="tab-intro">${intro}</p>
        <label class="tab-label">¿Cómo jugáis?</label>
        <div class="tab-chips">
          ${chip("mode", "dos", "Dos jugadores")}
          ${chip("mode", "cpu", "Contra el móvil")}
        </div>
        ${opts.mode === "cpu" ? `
          <label class="tab-label">Nivel del móvil</label>
          <div class="tab-chips">
            ${Object.entries(this.LEVELS).map(([v, l]) => chip("level", v, l)).join("")}
          </div>` : this.jugadoresHtml(game, opts, labels || { 1: "Juega primero", 2: "Contra" })}
        <button class="btn btn-primary" onclick="${game}.start()">Empezar</button>
        ${typeof Liga !== "undefined" && Liga.podioHtml ? Liga.podioHtml(String(game).toLowerCase()) : ""}
      </div>`;
  },

  scoreHtml(names, score, turn, over) {
    // Cada jugador en su tarjeta (avatar y nombre entero) y el tanteo fuera, grande, en el centro
    const side = (p) => `
      <div class="tab-player p${p} ${!over && turn === p ? "turn" : ""}">
        ${names.j && names.j[p] && typeof App !== "undefined" ? App.ficha(names.j[p], { tam: "m", sinNombre: true }) : `<span class="tab-dot p${p}"></span>`}
        <span class="tab-name">${this.esc(names[p])}</span>
      </div>`;
    const empates = score.draws ? `${score.draws} ${score.draws === 1 ? "empate" : "empates"}` : "";
    return `<div class="tab-score">${side(1)}<div class="tab-tanteo" aria-label="Tanteo ${score[1]} a ${score[2]}"><span class="tab-points">${score[1]}</span><span class="tab-guion" aria-hidden="true">–</span><span class="tab-points">${score[2]}</span><span class="tab-draws">${empates}</span></div>${side(2)}</div>`;
  }
};

// ==========================================
// 4 EN RAYA
// ==========================================
const Cuatro = {
  ROWS: 6,
  COLS: 7,
  opts: Tablero.load("tab_cuatro_opts", { mode: "dos", level: "medio" }),
  grid: [],
  turn: 1,
  starter: 1,
  history: [],
  score: { 1: 0, 2: 0, draws: 0 },
  winCells: null,
  over: false,
  thinking: false,
  playing: false,

  init() {
    this.playing = false;
    this.render();
  },

  // Partida a medias: tablero, turno y marcador de la serie
  snapshot() {
    if (!this.playing || this.over) return null;
    return { grid: this.grid, turn: this.turn, starter: this.starter, history: this.history, score: this.score, opts: this.opts };
  },

  restore(s) {
    Object.assign(this, s);
    this.playing = true;
    this.over = false;
    this.thinking = false;
    this.winCells = null;
    this.token = (this.token || 0) + 1;
    this.render();
    this.maybeCpu();
  },

  setOption(field, value) {
    window.sound.playClick();
    this.opts[field] = value;
    Tablero.save("tab_cuatro_opts", this.opts);
    this.render();
  },

  names() {
    return this.opts.mode === "cpu" ? { 1: "Tú", 2: "Móvil" } : Tablero.nombres(this.opts, { 1: "Azul", 2: "Naranja" });
  },
  setJugador(p, i) { Tablero.setJugador(this, "tab_cuatro_opts", p, i); },

  start() {
    window.sound.playClick();
    this.score = { 1: 0, 2: 0, draws: 0 };
    this.starter = 1;
    this.playing = true;
    this.newGame(true);
  },

  newGame(keepStarter) {
    if (!keepStarter) this.starter = this.starter === 1 ? 2 : 1; // se alterna quién empieza
    this.grid = Array.from({ length: this.ROWS }, () => Array(this.COLS).fill(0));
    this.turn = this.starter;
    this.history = [];
    this.winCells = null;
    this.over = false;
    this.thinking = false;
    this.token = (this.token || 0) + 1;
    this.render();
    this.maybeCpu();
  },

  backToSetup() {
    window.sound.playClick();
    this.playing = false;
    this.thinking = false;
    this.token = (this.token || 0) + 1;
    this.render();
  },

  dropRow(grid, col) {
    for (let r = this.ROWS - 1; r >= 0; r--) if (!grid[r][col]) return r;
    return -1;
  },

  play(col) {
    if (this.over || this.thinking) return;
    if (this.opts.mode === "cpu" && this.turn === 2) return;
    this.move(col);
  },

  move(col) {
    const row = this.dropRow(this.grid, col);
    if (row < 0) return false;
    this.grid[row][col] = this.turn;
    this.history.push({ row, col });
    window.sound.playClick();

    const line = this.findWin(this.grid, row, col);
    if (line) {
      this.winCells = line;
      this.over = true;
      this.score[this.turn]++;
      window.sound.playFanfare();
      Tablero.premiar("cuatro", this, this.turn);
    } else if (this.history.length === this.ROWS * this.COLS) {
      this.over = true;
      this.score.draws++;
    } else {
      this.turn = this.turn === 1 ? 2 : 1;
    }
    this.render(true);
    this.maybeCpu();
    return true;
  },

  undo() {
    if (this.thinking || this.history.length === 0) return;
    window.sound.playClick();
    if (this.over) {
      // la partida terminada deja de contar si se deshace
      const last = this.history.at(-1);
      const who = this.grid[last.row][last.col];
      if (this.winCells) { this.score[who]--; Tablero.premiar("cuatro", this, who, true); } else this.score.draws--;
      this.over = false;
      this.winCells = null;
    }
    const popOne = () => {
      const h = this.history.pop();
      if (!h) return;
      this.turn = this.grid[h.row][h.col];
      this.grid[h.row][h.col] = 0;
    };
    popOne();
    // Contra el móvil se deshace también su jugada, para volver a tu turno
    if (this.opts.mode === "cpu" && this.turn === 2) popOne();
    this.render();
    this.maybeCpu(); // si el móvil empezaba la partida y se ha deshecho todo
  },

  // Devuelve las 4+ casillas ganadoras que pasan por (row, col), o null
  findWin(grid, row, col) {
    const p = grid[row][col];
    if (!p) return null;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const cells = [[row, col]];
      for (const s of [1, -1]) {
        let r = row + dr * s, c = col + dc * s;
        while (r >= 0 && r < this.ROWS && c >= 0 && c < this.COLS && grid[r][c] === p) {
          cells.push([r, c]);
          r += dr * s; c += dc * s;
        }
      }
      if (cells.length >= 4) return cells;
    }
    return null;
  },

  // ---------- Móvil (negamax con poda alfa-beta) ----------
  maybeCpu() {
    if (this.opts.mode !== "cpu" || this.turn !== 2 || this.over) return;
    this.thinking = true;
    const token = this.token = (this.token || 0) + 1;
    this.render(true);
    setTimeout(() => {
      const col = this.bestMove();
      if (token !== this.token) return; // se reinició mientras pensaba
      this.thinking = false;
      if (this.playing && !this.over) this.move(col);
    }, 450);
  },

  bestMove() {
    const grid = this.grid.map(r => r.slice());
    const valid = this.order().filter(c => this.dropRow(grid, c) >= 0);
    const depth = { facil: 2, medio: 4, dificil: 7 }[this.opts.level] || 4;

    // Fácil: a veces juega al azar (pero no regala una victoria inmediata si la ve)
    if (this.opts.level === "facil" && Math.random() < 0.35) {
      return valid[Math.floor(Math.random() * valid.length)];
    }
    let best = valid[0], bestScore = -Infinity;
    for (const c of valid) {
      const r = this.dropRow(grid, c);
      grid[r][c] = 2;
      const score = this.findWin(grid, r, c) ? 100000 : -this.negamax(grid, depth - 1, -Infinity, Infinity, 1);
      grid[r][c] = 0;
      if (score > bestScore) { bestScore = score; best = c; }
    }
    return best;
  },

  order() {
    return [3, 2, 4, 1, 5, 0, 6]; // primero el centro: mejora la poda
  },

  negamax(grid, depth, alpha, beta, player) {
    const valid = this.order().filter(c => this.dropRow(grid, c) >= 0);
    if (valid.length === 0) return 0;
    if (depth === 0) return (player === 2 ? 1 : -1) * this.evaluate(grid);
    let best = -Infinity;
    for (const c of valid) {
      const r = this.dropRow(grid, c);
      grid[r][c] = player;
      const score = this.findWin(grid, r, c)
        ? 10000 + depth // ganar antes vale más
        : -this.negamax(grid, depth - 1, -beta, -alpha, player === 1 ? 2 : 1);
      grid[r][c] = 0;
      if (score > best) best = score;
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    return best;
  },

  // Valoración del tablero desde el punto de vista del móvil (jugador 2)
  evaluate(grid) {
    let score = 0;
    for (let r = 0; r < this.ROWS; r++) {
      if (grid[r][3] === 2) score += 3;
      else if (grid[r][3] === 1) score -= 3;
    }
    const windowScore = (cells) => {
      let mine = 0, theirs = 0;
      for (const v of cells) { if (v === 2) mine++; else if (v === 1) theirs++; }
      if (mine && theirs) return 0;
      if (mine === 3) return 5;
      if (mine === 2) return 2;
      if (theirs === 3) return -6;
      if (theirs === 2) return -2;
      return 0;
    };
    for (let r = 0; r < this.ROWS; r++) {
      for (let c = 0; c < this.COLS; c++) {
        if (c + 3 < this.COLS) score += windowScore([grid[r][c], grid[r][c + 1], grid[r][c + 2], grid[r][c + 3]]);
        if (r + 3 < this.ROWS) score += windowScore([grid[r][c], grid[r + 1][c], grid[r + 2][c], grid[r + 3][c]]);
        if (r + 3 < this.ROWS && c + 3 < this.COLS) score += windowScore([grid[r][c], grid[r + 1][c + 1], grid[r + 2][c + 2], grid[r + 3][c + 3]]);
        if (r + 3 < this.ROWS && c - 3 >= 0) score += windowScore([grid[r][c], grid[r + 1][c - 1], grid[r + 2][c - 2], grid[r + 3][c - 3]]);
      }
    }
    return score;
  },

  // ---------- Pantalla ----------
  statusText() {
    const n = this.names();
    if (this.over && this.winCells) {
      const w = this.grid[this.winCells[0][0]][this.winCells[0][1]];
      return this.opts.mode === "cpu" ? (w === 1 ? "¡Has ganado!" : "Gana el móvil") : `¡Gana ${n[w]}!`;
    }
    if (this.over) return "Empate: tablero lleno";
    if (this.thinking) return "El móvil está pensando…";
    return this.opts.mode === "cpu" ? "Tu turno: toca una columna" : `Turno de ${n[this.turn]}`;
  },

  render(animateLast) {
    const root = document.getElementById("cuatro-root");
    if (!root) return;
    if (!this.playing) {
      root.innerHTML = Tablero.setupHtml("Cuatro", "4 en raya",
        "Dejad caer las fichas por turnos. Gana quien junte cuatro seguidas en horizontal, vertical o diagonal.", this.opts,
        { 1: "Empieza", 2: "Contra", color: { 1: "Fichas azules", 2: "Fichas naranjas" } });
      Tablero.aplicarColores(root, this.opts);
      return;
    }
    const last = this.history.at(-1);
    const win = new Set((this.winCells || []).map(([r, c]) => r + "," + c));
    let cols = "";
    for (let c = 0; c < this.COLS; c++) {
      let cells = "";
      for (let r = 0; r < this.ROWS; r++) {
        const v = this.grid[r][c];
        const isLast = animateLast && last && last.row === r && last.col === c;
        cells += `<div class="c4-cell">${v ? `<span class="c4-disc p${v} ${win.has(r + "," + c) ? "win" : ""} ${isLast ? "drop" : ""}" style="--rows:${r + 1}"></span>` : ""}</div>`;
      }
      const full = this.dropRow(this.grid, c) < 0;
      cols += `<button class="c4-col" ${full || this.over ? "disabled" : ""} onclick="Cuatro.play(${c})" aria-label="Columna ${c + 1}">${cells}</button>`;
    }
    Tablero.aplicarColores(root, this.opts);
    root.innerHTML = `
      ${Tablero.scoreHtml(this.names(), this.score, this.turn, this.over)}
      <p class="tab-status ${this.over ? "done" : ""}">${this.statusText()}</p>
      <div class="c4-board ${this.over ? "over" : ""}">${cols}</div>
      <div class="tab-actions">
        <button class="btn btn-secondary" onclick="Cuatro.undo()" ${this.history.length && !this.thinking ? "" : "disabled"}>↶ Deshacer</button>
        <button class="btn ${this.over ? "btn-primary" : "btn-secondary"}" onclick="window.sound.playClick(); Cuatro.newGame()">${this.over ? "Otra partida" : "Reiniciar"}</button>
      </div>
      <button class="tab-link" onclick="Cuatro.backToSetup()">Cambiar modo o nivel</button>`;
  }
};

// ==========================================
// 3 EN RAYA INFINITO: cada uno tiene solo 3 fichas;
// al poner la cuarta desaparece la más antigua.
// ==========================================
const Tres = {
  LINES: [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]],
  opts: Tablero.load("tab_tres_opts", { mode: "dos", level: "medio" }),
  board: [],
  queues: { 1: [], 2: [] },
  turn: 1,
  starter: 1,
  history: [],
  score: { 1: 0, 2: 0, draws: 0 },
  winLine: null,
  over: false,
  thinking: false,
  playing: false,
  moves: 0,

  init() {
    this.playing = false;
    this.render();
  },

  snapshot() {
    if (!this.playing || this.over) return null;
    return { board: this.board, queues: this.queues, turn: this.turn, starter: this.starter, history: this.history,
             score: this.score, opts: this.opts, moves: this.moves };
  },

  restore(s) {
    Object.assign(this, s);
    this.playing = true;
    this.over = false;
    this.thinking = false;
    this.winLine = null;
    this.token = (this.token || 0) + 1;
    this.render();
    this.maybeCpu();
  },

  setOption(field, value) {
    window.sound.playClick();
    this.opts[field] = value;
    Tablero.save("tab_tres_opts", this.opts);
    this.render();
  },

  names() {
    return this.opts.mode === "cpu" ? { 1: "Tú", 2: "Móvil" } : Tablero.nombres(this.opts, { 1: "Equis", 2: "Círculo" });
  },
  setJugador(p, i) { Tablero.setJugador(this, "tab_tres_opts", p, i); },

  start() {
    window.sound.playClick();
    this.score = { 1: 0, 2: 0, draws: 0 };
    this.starter = 1;
    this.playing = true;
    this.newGame(true);
  },

  newGame(keepStarter) {
    if (!keepStarter) this.starter = this.starter === 1 ? 2 : 1;
    this.board = Array(9).fill(0);
    this.queues = { 1: [], 2: [] };
    this.turn = this.starter;
    this.history = [];
    this.winLine = null;
    this.over = false;
    this.thinking = false;
    this.token = (this.token || 0) + 1;
    this.moves = 0;
    this.render();
    this.maybeCpu();
  },

  backToSetup() {
    window.sound.playClick();
    this.playing = false;
    this.render();
  },

  // Aplica una jugada sobre un estado (sirve para la partida y para el móvil)
  apply(state, cell, player) {
    const q = state.queues[player];
    let removed = null;
    if (q.length === 3) {
      removed = q.shift();
      state.board[removed] = 0;
    }
    state.board[cell] = player;
    q.push(cell);
    return removed;
  },

  revert(state, cell, player, removed) {
    const q = state.queues[player];
    q.pop();
    state.board[cell] = 0;
    if (removed !== null) {
      state.board[removed] = player;
      q.unshift(removed);
    }
  },

  winnerLine(board, player) {
    return this.LINES.find(l => l.every(i => board[i] === player)) || null;
  },

  play(cell) {
    if (this.over || this.thinking || this.board[cell]) return;
    if (this.opts.mode === "cpu" && this.turn === 2) return;
    this.move(cell);
  },

  move(cell) {
    const removed = this.apply(this, cell, this.turn);
    this.history.push({ cell, player: this.turn, removed });
    this.moves++;
    window.sound.playClick();
    const line = this.winnerLine(this.board, this.turn);
    if (line) {
      this.winLine = line;
      this.over = true;
      this.score[this.turn]++;
      window.sound.playFanfare();
      Tablero.premiar("tres", this, this.turn);
    } else {
      this.turn = this.turn === 1 ? 2 : 1;
    }
    this.render(cell);
    this.maybeCpu();
  },

  undo() {
    if (this.thinking || this.history.length === 0) return;
    window.sound.playClick();
    const popOne = () => {
      const h = this.history.pop();
      if (!h) return;
      this.revert(this, h.cell, h.player, h.removed);
      this.turn = h.player;
      this.moves--;
    };
    if (this.over) {
      const h = this.history.at(-1);
      if (this.winLine) { this.score[h.player]--; Tablero.premiar("tres", this, h.player, true); }
      else this.score.draws--;
      this.over = false;
      this.winLine = null;
    }
    popOne();
    // Contra el móvil se deshace también su jugada, para volver a tu turno
    if (this.opts.mode === "cpu" && this.turn === 2) popOne();
    this.render();
    this.maybeCpu(); // si el móvil empezaba la partida y se ha deshecho todo
  },

  declareDraw() {
    if (this.over) return;
    window.sound.playClick();
    this.over = true;
    this.score.draws++;
    this.render();
  },

  // ---------- Móvil (minimax con límite de profundidad: la partida puede no acabar) ----------
  maybeCpu() {
    if (this.opts.mode !== "cpu" || this.turn !== 2 || this.over) return;
    this.thinking = true;
    const token = this.token = (this.token || 0) + 1;
    this.render();
    setTimeout(() => {
      const cell = this.bestMove();
      if (token !== this.token) return; // se reinició mientras pensaba
      this.thinking = false;
      if (this.playing && !this.over) this.move(cell);
    }, 450);
  },

  bestMove() {
    const state = { board: this.board.slice(), queues: { 1: this.queues[1].slice(), 2: this.queues[2].slice() } };
    const empty = [...Array(9).keys()].filter(i => !state.board[i]);
    if (this.opts.level === "facil" && Math.random() < 0.4) {
      return empty[Math.floor(Math.random() * empty.length)];
    }
    const depth = { facil: 2, medio: 4, dificil: 8 }[this.opts.level] || 4;
    let best = [], bestScore = -Infinity;
    for (const cell of empty) {
      const removed = this.apply(state, cell, 2);
      const score = this.winnerLine(state.board, 2) ? 1000 : -this.search(state, depth - 1, -Infinity, Infinity, 1);
      this.revert(state, cell, 2, removed);
      if (score > bestScore) { bestScore = score; best = [cell]; }
      else if (score === bestScore) best.push(cell);
    }
    // entre jugadas igual de buenas, prefiere el centro y si no al azar
    if (best.includes(4)) return 4;
    return best[Math.floor(Math.random() * best.length)];
  },

  search(state, depth, alpha, beta, player) {
    if (depth === 0) return 0;
    let best = -Infinity;
    for (let cell = 0; cell < 9; cell++) {
      if (state.board[cell]) continue;
      const removed = this.apply(state, cell, player);
      const score = this.winnerLine(state.board, player)
        ? 100 + depth
        : -this.search(state, depth - 1, -beta, -alpha, player === 1 ? 2 : 1);
      this.revert(state, cell, player, removed);
      if (score > best) best = score;
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    return best === -Infinity ? 0 : best;
  },

  // ---------- Pantalla ----------
  statusText() {
    const n = this.names();
    if (this.over && this.winLine) {
      const w = this.board[this.winLine[0]];
      return this.opts.mode === "cpu" ? (w === 1 ? "¡Has ganado!" : "Gana el móvil") : `¡Gana ${n[w]}!`;
    }
    if (this.over) return "Tablas acordadas";
    if (this.thinking) return "El móvil está pensando…";
    const fading = this.queues[this.turn].length === 3;
    const who = this.opts.mode === "cpu" ? "Tu turno" : `Turno de ${n[this.turn]}`;
    return fading ? `${who} · la ficha que parpadea desaparecerá` : who;
  },

  render(lastCell) {
    const root = document.getElementById("tres-root");
    if (!root) return;
    if (!this.playing) {
      root.innerHTML = Tablero.setupHtml("Tres", "3 en raya infinito",
        "Cada uno tiene solo 3 fichas. Cuando pones la cuarta, desaparece la más antigua. Así nunca hay empate: gana quien haga tres en raya.", this.opts,
        { 1: "Empieza", 2: "Contra", color: { 1: "Equis", 2: "Círculo" } });
      Tablero.aplicarColores(root, this.opts);
      return;
    }
    const vanishing = !this.over && this.queues[this.turn].length === 3 ? this.queues[this.turn][0] : -1;
    const win = new Set(this.winLine || []);
    const cells = this.board.map((v, i) => `
      <button class="t3-cell ${win.has(i) ? "win" : ""}" onclick="Tres.play(${i})" ${v || this.over ? "disabled" : ""} aria-label="Casilla ${i + 1}">
        ${v ? `<span class="t3-mark p${v} ${i === vanishing ? "vanishing" : ""} ${i === lastCell ? "pop" : ""}">${v === 1 ? "✕" : "◯"}</span>` : ""}
      </button>`).join("");
    Tablero.aplicarColores(root, this.opts);
    root.innerHTML = `
      ${Tablero.scoreHtml(this.names(), this.score, this.turn, this.over)}
      <p class="tab-status ${this.over ? "done" : ""}">${this.statusText()}</p>
      <div class="t3-board">${cells}</div>
      <div class="tab-actions">
        <button class="btn btn-secondary" onclick="Tres.undo()" ${this.history.length && !this.thinking ? "" : "disabled"}>↶ Deshacer</button>
        <button class="btn ${this.over ? "btn-primary" : "btn-secondary"}" onclick="window.sound.playClick(); Tres.newGame()">${this.over ? "Otra partida" : "Reiniciar"}</button>
      </div>
      ${!this.over && this.moves >= 30 ? `<button class="tab-link" onclick="Tres.declareDraw()">¿Lleváis mucho rato? Acordar tablas</button>` : ""}
      <button class="tab-link" onclick="Tres.backToSetup()">Cambiar modo o nivel</button>`;
  }
};
