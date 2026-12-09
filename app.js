// LÓGICA PRINCIPAL DEL PARTY GAMES HUB
const App = {
  currentGame: null,
  // Sin grupo, los jugadores son «Jugador 1…N» (N se elige en la portada); con grupo, sus nombres.
  // `roster` es el grupo (o «Jugador 1…N»); `friends` es lo que leen los juegos: los jugadores de la partida
  // abierta (los que se eligen en «¿Quién juega?») o, fuera de una partida, el grupo entero.
  roster: ["Jugador 1", "Jugador 2", "Jugador 3", "Jugador 4"],
  friends: ["Jugador 1", "Jugador 2", "Jugador 3", "Jugador 4"],
  enPartida: false,
  grupo: false,

  init() {
    // Gastos vive ahora en /gastos/: los enlaces de invitación antiguos (#gastos=código) se mandan allí
    if (/gastos=/.test(location.hash)) {
      location.replace("gastos/" + location.hash);
      return;
    }

    this.cargarGrupo();
    this.updateFriendsSummary();
    this.renderFriendsTags();
    this.buildShells();
    this.renderCounts();

    // When I Dream pide una partida nueva: se vuelve aquí a elegir quién juega
    if (/[?&]jugar=whenidream/.test(location.search)) {
      history.replaceState(history.state, "", location.pathname);
      setTimeout(() => this.abrirWhenIDream(true), 0);
    }

    // Event listeners de cabecera
    document.getElementById("btn-back-menu").addEventListener("click", () => this.back());
    document.getElementById("btn-back").addEventListener("click", () => this.back());
    document.getElementById("btn-sound").addEventListener("click", () => this.toggleSound());
    document.getElementById("btn-rules").addEventListener("click", () => this.openRules());
    document.getElementById("btn-settings").addEventListener("click", () => Ajustes.open(this.currentGame));

    // Guardar la partida en curso tras cada toque o cambio, y al salir o bloquear el móvil
    const later = () => setTimeout(() => this.persist(), 0);
    document.addEventListener("click", later, true);
    document.addEventListener("input", later, true);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") this.persist(); });
    window.addEventListener("pagehide", () => this.persist());

    // Botón atrás del móvil o del navegador: desde un juego vuelve a la portada
    if (history.state && history.state.game) history.replaceState(null, "");
    window.addEventListener("popstate", () => this.onPopState());

    this.goToHub(true);
    this.setFilter(this.loadFilter(), true);
    this.setupInstall();
    this.setupSheetSwipe();
    this.abrirPorRuta();
  },

  // Cada juego tiene su dirección (/espia, /patata-bomba…; tabla en og-juegos.js) para mandarla con su vista previa.
  // Al entrar por una de ellas se deja la portada debajo en el historial, para que «atrás» vuelva a ella y no fuera de la web.
  rutaDe(gameId) {
    const s = window.OG_JUEGOS && OG_JUEGOS.slugDe[gameId];
    return s ? "/" + s : "/";
  },

  abrirPorRuta() {
    const slug = location.pathname.replace(/^\/|\/$/g, "");
    const g = slug && window.OG_JUEGOS && OG_JUEGOS.juegos[slug];
    if (!g || !this.TITLES[g.id]) return;
    history.replaceState(null, "", "/" + location.search + location.hash);
    this.openGame(g.id);
  },

  // Deslizar hacia abajo en cualquier hoja inferior cuando está arriba del todo la cierra.
  // El gesto se queda en la hoja: sin esto el navegador lo tomaba como «tirar para recargar».
  setupSheetSwipe() {
    let drag = null;
    document.addEventListener("touchstart", e => {
      const sheet = e.target.closest(".modal-overlay.active .modal-content");
      if (!sheet || e.touches.length !== 1) return;
      if (e.target.closest("input, textarea, select") || sheet.scrollTop > 2) return;
      drag = { sheet, overlay: sheet.closest(".modal-overlay"), y0: e.touches[0].clientY, x0: e.touches[0].clientX, dy: 0, active: false };
    }, { passive: true });
    document.addEventListener("touchmove", e => {
      if (!drag || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - drag.y0, dx = e.touches[0].clientX - drag.x0;
      if (dy > 0 && drag.sheet.scrollTop <= 0 && e.cancelable) e.preventDefault();
      if (!drag.active) {
        if (dy > 14 && dy > Math.abs(dx) * 1.4 && drag.sheet.scrollTop <= 2) drag.active = true;
        else if (Math.abs(dx) > 16 || dy < -10) { drag = null; return; }
      }
      if (drag.active && dy > 0) {
        drag.dy = dy;
        drag.sheet.style.transition = "none";
        drag.sheet.style.transform = `translateY(${dy}px)`;
      }
    }, { passive: false });
    const fin = () => {
      if (!drag) return;
      const { sheet, overlay, dy, active } = drag;
      drag = null;
      sheet.style.transition = "";
      sheet.style.transform = "";
      if (active && dy > 75 && overlay) {
        const btn = overlay.querySelector('[data-q="otro"], [data-pf-cerrar], [data-j-cerrar], [data-tab-cerrar], [data-cerrar], .modal-header .icon-btn');
        if (btn) btn.click();
        else overlay.classList.remove("active");
      }
    };
    document.addEventListener("touchend", fin, { passive: true });
    document.addEventListener("touchcancel", fin, { passive: true });
  },

  // ---------- Aviso para instalar la app (la primera vez) ----------
  // Android/Chrome: botón que abre el instalador del sistema.
  // iPhone/Safari: no hay instalador, se explican los dos toques.
  // Se oculta si ya está instalada o si se ha pulsado «Ahora no» (vuelve a salir a los 30 días).
  setupInstall() {
    const box = document.getElementById("hub-install");
    if (!box) return;
    const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    const dismissed = Number(localStorage.getItem("party_hub_install_no") || 0);
    if (standalone || Date.now() - dismissed < 30 * 24 * 3600 * 1000) return;
    const btn = document.getElementById("hub-install-btn");
    const text = document.getElementById("hub-install-text");
    const cerrar = () => {
      try { localStorage.setItem("party_hub_install_no", String(Date.now())); } catch (e) {}
      box.hidden = true;
      box.style.translate = box.style.opacity = "";
    };
    document.getElementById("hub-install-close").onclick = () => { window.sound.playClick(); cerrar(); };
    // Deslizar el aviso hacia un lado (o hacia abajo) también lo quita
    let ini = null;
    box.addEventListener("pointerdown", e => { if (!e.target.closest("button")) ini = { x: e.clientX, y: e.clientY }; });
    box.addEventListener("pointermove", e => {
      if (!ini) return;
      const dx = e.clientX - ini.x, dy = Math.max(0, e.clientY - ini.y);
      box.classList.add("arrastrando");
      box.style.translate = `${dx}px ${dy}px`;
      box.style.opacity = String(Math.max(0.2, 1 - Math.max(Math.abs(dx), dy) / 220));
    });
    const soltar = e => {
      if (!ini) return;
      const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
      ini = null;
      box.classList.remove("arrastrando");
      if (Math.abs(dx) > 80 || dy > 50) cerrar();
      else box.style.translate = box.style.opacity = "";
    };
    box.addEventListener("pointerup", soltar);
    box.addEventListener("pointercancel", soltar);
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios) {
      text.innerHTML = "Instálala y funcionará sin internet: pulsa <strong>Compartir</strong> y luego <strong>Añadir a pantalla de inicio</strong>.";
      btn.hidden = true;
      setTimeout(() => { box.hidden = false; }, 2500);
      return;
    }
    window.addEventListener("beforeinstallprompt", e => {
      e.preventDefault();
      this._installEvent = e;
      setTimeout(() => { box.hidden = false; }, 2500);
    });
    btn.onclick = async () => {
      window.sound.playClick();
      const ev = this._installEvent;
      if (!ev) return;
      ev.prompt();
      try { await ev.userChoice; } catch (e) {}
      this._installEvent = null;
      box.hidden = true;
    };
    window.addEventListener("appinstalled", () => { box.hidden = true; });
  },

  onPopState() {
    if (this._skipPop) { this._skipPop = false; return; }
    document.querySelectorAll(".modal-overlay.active").forEach(m => m.classList.remove("active"));
    VerRoles.cerrar(true);
    this._asking = null;
    this._eligiendo = false;
    if (this.currentGame) this.goToHub(false, true);
  },

  TITLES: {
    spyfall: "El Espía",
    undercover: "El Impostor",
    wavelength: "Wavelength",
    timesup: "Time's Up!",
    justone: "Just One",
    mostlikely: "¿Quién es más probable?",
    smart10: "Smart 10",
    riddles: "Acertijos Lógicos",
    blackstories: "Black Stories",
    logic: "Lógica y Series",
    cuatro: "4 en raya",
    tres: "3 en raya infinito",
    equipos: "Equipos y quién empieza",
    adivinalo: "Adivínalo",
    patata: "Patata bomba",
    prendas: "Prendas",
    whenidream: "When I Dream"
  },

  // Controlador de cada juego (Logic, Cuatro y Tres viven en sus propios ficheros)
  game(id) {
    const map = {
      spyfall: Spyfall, undercover: Undercover, wavelength: Wavelength, timesup: TimesUp,
      justone: JustOne, mostlikely: MostLikely, smart10: Smart10, riddles: Riddles, blackstories: BlackStories,
      logic: typeof Logic !== "undefined" ? Logic : null,
      cuatro: typeof Cuatro !== "undefined" ? Cuatro : null,
      tres: typeof Tres !== "undefined" ? Tres : null,
      equipos: typeof Equipos !== "undefined" ? Equipos : null,
      adivinalo: typeof Adivinalo !== "undefined" ? Adivinalo : null,
      patata: typeof Patata !== "undefined" ? Patata : null,
      prendas: typeof Prendas !== "undefined" ? Prendas : null
    };
    return map[id] || null;
  },

  // ===== Partida a medias (como en When I Dream) =====
  _asking: null,

  // Guarda la partida del juego abierto; si ha terminado, borra lo guardado
  persist() {
    const id = this.currentGame;
    if (!id || this._asking || this._eligiendo) return;
    const G = this.game(id);
    if (!G || !G.snapshot) return;
    try {
      const s = G.snapshot();
      if (s) Saved.put(id, s); else Saved.clear(id);
    } catch (e) {}
  },

  resumeGame(id, saved) {
    const G = this.game(id);
    try {
      G.init();
      G.restore(saved.state);
    } catch (e) {
      console.warn("No se pudo retomar la partida:", e);
      Saved.clear(id);
      if (G.fresh) G.fresh();
      G.init();
    }
  },

  askResume(id, saved) {
    this._asking = { id, saved };
    document.getElementById("resume-text").textContent =
      `Dejasteis una partida de ${this.TITLES[id] || "este juego"} sin terminar (${Saved.ago(saved.t)}). ¿La seguís?`;
    document.getElementById("modal-resume").classList.add("active");
  },

  answerResume(cont) {
    const ask = this._asking;
    this._asking = null;
    document.getElementById("modal-resume").classList.remove("active");
    if (!ask) return;
    window.sound.playClick();
    if (cont) {
      this.resumeGame(ask.id, ask.saved);
    } else {
      Saved.clear(ask.id);
      const G = this.game(ask.id);
      if (G.fresh) G.fresh();
      this.empezar(ask.id);
    }
  },

  // Aviso en la portada con la última partida sin terminar
  renderResumeBanner() {
    const box = document.getElementById("hub-resume");
    if (!box) return;
    let best = null;
    Object.keys(this.TITLES).forEach(id => {
      const G = this.game(id);
      if (!G || !G.restore) return;
      const r = Saved.get(id);
      if (r && (!best || r.t > best.r.t)) best = { id, r };
    });
    // La X solo quita el aviso de esa partida; la partida sigue guardada y al entrar al juego se pregunta
    let oculto = "";
    try { oculto = localStorage.getItem("party_hub_resume_oculto") || ""; } catch (e) {}
    if (best && oculto === `${best.id}:${best.r.t}`) best = null;
    box.hidden = !best;
    if (!best) return;
    const cover = document.querySelector(`.game-item.${best.id} .game-cover`);
    const img = document.getElementById("hub-resume-img");
    if (cover) img.src = cover.getAttribute("src");
    img.hidden = !cover;
    document.getElementById("hub-resume-title").textContent = this.TITLES[best.id];
    document.getElementById("hub-resume-text").textContent = `La dejasteis ${Saved.ago(best.r.t)}`;
    document.getElementById("hub-resume-btn").onclick = () => this.openGame(best.id, true);
    document.getElementById("hub-resume-x").onclick = () => {
      window.sound.playClick();
      try { localStorage.setItem("party_hub_resume_oculto", `${best.id}:${best.r.t}`); } catch (e) {}
      box.hidden = true;
    };
  },

  // Pantalla actual fuera de los juegos
  section: "hub",

  showView(id, title, subtitle, icon) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.getElementById(`view-${id}`).classList.add("active");
    // Volver va a la izquierda, como en cualquier app; la casita de la derecha ya no hace falta
    document.getElementById("btn-back-menu").style.display = "none";
    document.getElementById("btn-back").hidden = id === "hub";
    document.getElementById("btn-rules").style.display = id === "gastos" || id === "home" ? "none" : "flex";
    document.getElementById("app-title").textContent = title;
    document.getElementById("app-subtitle").textContent = subtitle;
    document.getElementById("app-desc").textContent = "";
    document.querySelector("header.app-header").style.removeProperty("--cover");
    document.body.style.removeProperty("--cover");
    delete document.body.dataset.en;
    document.querySelector(".logo-icon").innerHTML = icon === "brand" || !icon
      ? '<img src="assets/brand/symbol.svg" alt="">'
      : `<svg class="ico" aria-hidden="true"><use href="#i-${icon}"/></svg>`;
    if (id === "gastos") document.body.dataset.game = "gastos";
    else delete document.body.dataset.game;
    if (["home", "hub", "gastos"].includes(id)) this.section = id;
    if (id !== "gastos" && typeof Gastos !== "undefined") Gastos.close();
    window.scrollTo(0, 0);
  },

  goHome() {
    window.sound.playClick();
    this.persist();
    VerRoles.cerrar(true);
    this.stopTimers();
    this.currentGame = null;
    this.salirPartida();
    this.showView("hub", "Modo Avión", "Juegos de viaje · sin internet", "brand");
  },

  back() {
    if (this.currentGame) this.goToHub();
    else this.goHome();
  },

  // ---- Grupo opcional ----
  cargarGrupo() {
    let nombres = null;
    try {
      const p = JSON.parse(localStorage.getItem("party_hub_friends") || "null");
      if (Array.isArray(p) && p.length >= 2) nombres = p.map(String);
    } catch (e) {}
    this.grupo = !!nombres;
    this.roster = nombres || this.genericos(this.numJugadores());
    this.salirPartida();
    if (window.Jugadores) this.roster.forEach(n => Jugadores.perfil(n, this.roster));
  },
  numJugadores() {
    const n = parseInt(localStorage.getItem("party_hub_n"), 10);
    return n >= 2 && n <= 12 ? n : 4;
  },
  genericos(n) { return Array.from({ length: n }, (_, i) => `Jugador ${i + 1}`); },
  guardarGrupo() {
    this.grupo = true;
    try { localStorage.setItem("party_hub_friends", JSON.stringify(this.roster)); } catch (e) {}
  },
  // Sin nombres: cuántos sois
  cambiarNumero(d) {
    if (this.grupo) return;
    const n = Math.max(2, Math.min(12, this.roster.length + d));
    if (n === this.roster.length) return;
    try { localStorage.setItem("party_hub_n", String(n)); } catch (e) {}
    this.roster = this.genericos(n);
    if (this.enPartida) {
      // Con la partida abierta se suma o se quita a uno de los que juegan
      if (d > 0) {
        let k = 1;
        while (this.friends.includes(`Jugador ${k}`)) k++;
        this.friends.push(`Jugador ${k}`);
      } else if (this.friends.length > 2) this.friends.pop();
    } else this.friends = this.roster.slice();
    if (window.Jugadores) this.roster.forEach(x => Jugadores.perfil(x, this.roster));
    window.sound.playTick();
    this.updateFriendsSummary();
    this.alCambiarJugadores();
  },
  // Pasar a jugar con nombres: se parte de «Jugador 1…N» para cambiarlos
  ponerNombres() {
    if (this.grupo) return;
    this.guardarGrupo();
    this.updateFriendsSummary();
    if (window.Liga) Liga.renderHub();
  },
  quitarNombres() {
    try { localStorage.removeItem("party_hub_friends"); localStorage.setItem("party_hub_n", String(Math.max(2, Math.min(12, this.roster.length)))); } catch (e) {}
    this.grupo = false;
    this.roster = this.genericos(this.numJugadores());
    if (!this.enPartida) this.friends = this.roster.slice();
    this.updateFriendsSummary();
    this.alCambiarJugadores();
    if (window.Liga) Liga.renderHub();
  },

  // Portada: el grupo como fila de fichas; tocar una abre su hoja (nombre, avatar, color, quitar)
  updateFriendsSummary() {
    const box = document.getElementById("hub-jugadores");
    if (!box) return;
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const lista = this.roster;
    box.innerHTML = `
      <div class="hub-grupo-h"><span>${this.grupo ? "Tu grupo" : "Jugáis"} · ${lista.length}</span>
        ${this.grupo ? "" : `<span class="hub-grupo-n">Toca a uno para ponerle nombre y avatar</span>`}</div>
      <ul class="hub-grupo-fila">
        ${lista.map((nm, i) => `<li><button type="button" class="hub-grupo-j${/^Jugador \d+$/.test(nm) ? " generico" : ""}" onclick="App.editarJugador(${i})" aria-label="Editar a ${esc(nm)}">${this.ficha(nm, { tam: "l", vertical: true })}</button></li>`).join("")}
        ${lista.length < 12 ? `<li><button type="button" class="hub-grupo-mas" onclick="App.editarJugador(-1)" aria-label="Añadir jugador"><span class="hub-grupo-mas-c" aria-hidden="true">+</span><span>Añadir</span></button></li>` : ""}
      </ul>`;
  },

  // Hoja de un jugador del grupo. i = -1 para uno nuevo.
  editarJugador(i) {
    if (!window.Jugadores) return;
    window.sound.playClick();
    const nuevo = i < 0, antes = nuevo ? "" : this.roster[i];
    const generico = !nuevo && /^Jugador \d+$/.test(antes);
    let pf;
    if (nuevo) {
      const p = Jugadores.todos(), otros = this.roster.filter(n => p[n]).map(n => p[n]);
      pf = { color: Jugadores.libre(Jugadores.COLORES.length, otros.map(o => o.color)), avatar: Jugadores.libre(Jugadores.AVATARES.length, otros.map(o => o.avatar)) };
    } else pf = Object.assign({}, Jugadores.perfil(antes));
    const st = this._jug = { i, nuevo, antes, nombre: generico ? "" : antes, color: pf.color, avatar: pf.avatar };
    let m = document.getElementById("modal-jugador");
    if (!m) {
      m = document.createElement("div");
      m.id = "modal-jugador";
      m.className = "modal-overlay";
      m.addEventListener("click", e => {
        const s = this._jug;
        if (e.target === m || e.target.closest("[data-j-cerrar]")) return m.classList.remove("active");
        const av = e.target.closest("[data-pf-av]"), co = e.target.closest("[data-pf-co]");
        if (av || co) {
          window.sound.playClick();
          if (av) s.avatar = parseInt(av.dataset.pfAv, 10);
          if (co) s.color = parseInt(co.dataset.pfCo, 10);
          Jugadores.marcarSeleccion(m.querySelector(".jug-hoja-elige"), s.color, s.avatar);
          m.querySelector(".jug-hoja-prev").innerHTML = Jugadores.ficha("", { tam: "xl", sinNombre: true, perfil: { color: s.color, avatar: s.avatar } });
          return;
        }
        if (e.target.closest("[data-j-quitar]")) return this.quitarJugador();
      });
      m.addEventListener("input", e => { if (e.target.id === "jug-hoja-nombre") this._jug.nombre = e.target.value; });
      m.addEventListener("submit", e => { e.preventDefault(); this.guardarJugador(); });
    }
    document.body.appendChild(m);
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    m.innerHTML = `<div class="modal-content jug-hoja" role="dialog" aria-modal="true" aria-labelledby="jug-hoja-t">
      <form class="modal-body" autocomplete="off">
        <div class="jug-hoja-cab">
          <span class="jug-hoja-prev">${Jugadores.ficha("", { tam: "xl", sinNombre: true, perfil: { color: st.color, avatar: st.avatar } })}</span>
          <div class="jug-hoja-nom">
            <h3 id="jug-hoja-t">${nuevo ? "Nuevo jugador" : generico ? "Ponle nombre" : "Editar jugador"}</h3>
            <input id="jug-hoja-nombre" type="text" maxlength="16" value="${esc(st.nombre)}" placeholder="${generico ? esc(antes) : "Nombre"}" aria-label="Nombre" autocapitalize="words" spellcheck="false">
          </div>
        </div>
        <div class="jug-hoja-elige">${Jugadores.cuadriculaHtml(st.color, st.avatar)}</div>
        <div class="jug-hoja-acc">
          ${!nuevo && this.roster.length > 2 ? `<button type="button" class="btn btn-secondary jug-hoja-quitar" data-j-quitar>Quitar</button>` : ""}
          <button type="button" class="btn btn-secondary" data-j-cerrar>Cancelar</button>
          <button type="submit" class="btn btn-primary">${nuevo ? "Añadir" : "Guardar"}</button>
        </div>
      </form></div>`;
    m.classList.add("active");
    if (nuevo || generico) setTimeout(() => { const inp = document.getElementById("jug-hoja-nombre"); if (inp && window.matchMedia("(hover: hover)").matches) inp.focus(); }, 60);
  },

  guardarJugador() {
    const s = this._jug, m = document.getElementById("modal-jugador");
    if (!s) return;
    let nombre = String(s.nombre || "").trim().slice(0, 16);
    // Sin grupo, las fichas «Jugador N» son asientos libres: se puede dejar el nombre genérico
    if (!nombre && !s.nuevo) nombre = s.antes;
    if (!nombre) return Dialogo.aviso({ titulo: "Falta el nombre", texto: "Escribe cómo se llama.", arte: false });
    if (!this.grupo) this.guardarGrupo();
    let final = nombre;
    if (s.nuevo) {
      // Sin nombres todavía: el nuevo ocupa el primer asiento «Jugador N» libre
      const libre = this.roster.find(n => /^Jugador \d+$/.test(n));
      if (libre && nombre.toLowerCase() !== libre.toLowerCase()) { if (!this.renameFriend(libre, nombre)) return; }
      else if (!this.addFriendName(nombre)) return;
    } else if (nombre !== s.antes) {
      if (!this.renameFriend(s.antes, nombre)) return;
    }
    Jugadores.poner(final, { color: s.color, avatar: s.avatar });
    window.sound.playClick();
    if (m) m.classList.remove("active");
    this.updateFriendsSummary();
    if (window.Ajustes && document.getElementById("modal-ajustes")) Ajustes.pintarJugadores();
    if (window.Liga) Liga.renderHub();
  },

  async quitarJugador() {
    const s = this._jug, m = document.getElementById("modal-jugador");
    const idx = this.roster.indexOf(s.antes);
    if (idx < 0 || this.roster.length <= 2) return;
    const ok = await Dialogo.confirmar({ titulo: `¿Quitar a ${s.antes}?`, texto: "Sus partidas ganadas se quedan apuntadas por si vuelve.", si: "Quitar", no: "Cancelar", peligro: true, arte: false });
    if (!ok) return;
    if (!this.grupo) this.guardarGrupo();
    this.removeFriend(this.roster.indexOf(s.antes));
    if (m) m.classList.remove("active");
    this.updateFriendsSummary();
    if (window.Ajustes && document.getElementById("modal-ajustes")) Ajustes.pintarJugadores();
  },

  renderFriendsTags() {
    const container = document.getElementById("friends-tags-list");
    if (!container) return;
    container.innerHTML = "";
    this.roster.forEach((name, idx) => {
      const tag = document.createElement("div");
      tag.className = "player-tag";
      tag.innerHTML = `<span>${name}</span> ${this.roster.length > 3 ? `<span class="remove-tag" onclick="App.removeFriend(${idx})">✕</span>` : ''}`;
      container.appendChild(tag);
    });
  },

  addFriend() {
    const input = document.getElementById("new-friend-input");
    const val = input.value.trim();
    if (val && !this.roster.includes(val)) {
      this.roster.push(val);
      if (this.enPartida && !this.friends.includes(val)) this.friends.push(val);
      this.guardarGrupo();
      input.value = "";
      this.updateFriendsSummary();
      this.renderFriendsTags();
      window.sound.playClick();
    }
  },

  // Quita un nombre de la última selección de cada juego (si no, volvería como «Invitado»)
  olvidarEnSelecciones(nombre) {
    try {
      const claves = [];
      for (let i = 0; i < localStorage.length; i++) claves.push(localStorage.key(i));
      claves.forEach(k => {
        if (!k || !k.startsWith("party_hub_sel_")) return;
        const l = this.readJSON(k, null);
        if (Array.isArray(l) && l.includes(nombre)) this.writeJSON(k, l.filter(n => n !== nombre));
      });
    } catch (e) {}
  },

  // Quita a alguien del grupo (idx es su posición en el grupo); si estaba jugando, también de la partida
  removeFriend(idx) {
    if (this.roster.length > 2) {
      const [nombre] = this.roster.splice(idx, 1);
      this.olvidarEnSelecciones(nombre);
      if (this.enPartida) {
        if (this.friends.length > 2) this.friends = this.friends.filter(f => f !== nombre);
      } else this.friends = this.roster.slice();
      this.guardarGrupo();
      this.updateFriendsSummary();
      this.renderFriendsTags();
      window.sound.playClick();
      this.alCambiarJugadores();
    }
  },

  // Añadir desde los ajustes: devuelve true si se ha añadido
  addFriendName(name) {
    const val = String(name || "").trim().slice(0, 16);
    if (!val) return false;
    if (this.roster.some(f => f.toLowerCase() === val.toLowerCase())) {
      Dialogo.aviso({ titulo: "Ese nombre ya está", texto: "Ponle un apellido o un mote para distinguirlos.", arte: false });
      return false;
    }
    this.roster.push(val);
    // Color y avatar libres para el que llega
    if (window.Jugadores) Jugadores.asignar(val, this.roster);
    if (this.enPartida) { if (!this.friends.includes(val)) this.friends.push(val); } else this.friends = this.roster.slice();
    this.guardarGrupo();
    this.updateFriendsSummary();
    this.renderFriendsTags();
    window.sound.playClick();
    this.alCambiarJugadores();
    return true;
  },

  // Cambia un nombre en todas partes: grupo, partida, Liga, selecciones, perfil y partidas guardadas
  renameFriend(oldName, newName) {
    const nuevo = String(newName || "").trim().slice(0, 16);
    if (!nuevo || nuevo === oldName) return false;
    if (this.roster.some(f => f !== oldName && f.toLowerCase() === nuevo.toLowerCase())) {
      Dialogo.aviso({ titulo: "Ese nombre ya está", texto: "Elige otro para no confundirlos.", arte: false });
      return false;
    }
    const swap = v => {
      if (typeof v === "string") return v === oldName ? nuevo : v;
      if (Array.isArray(v)) return v.map(swap);
      if (v && typeof v === "object" && v.constructor === Object) {
        const o = {};
        for (const k in v) o[k === oldName ? nuevo : k] = swap(v[k]);
        return o;
      }
      return v;
    };
    this.roster = this.roster.map(f => (f === oldName ? nuevo : f));
    this.friends = this.friends.map(f => (f === oldName ? nuevo : f));
    this.guardarGrupo();
    // El perfil (color y avatar) sigue a la persona
    if (window.Jugadores) Jugadores.renombrar(oldName, nuevo);
    // Ganadores
    const gan = this.readJSON("ganadores_viaje", null);
    if (gan) this.writeJSON("ganadores_viaje", swap(gan));
    // Partidas guardadas y última selección de cada juego
    try {
      const claves = [];
      for (let i = 0; i < localStorage.length; i++) claves.push(localStorage.key(i));
      claves.forEach(k => {
        if (k && (k.startsWith("save_") || k.startsWith("party_hub_sel_"))) this.writeJSON(k, swap(this.readJSON(k, null)));
      });
    } catch (e) {}
    // Estado en memoria de cada juego
    ["spyfall", "undercover", "wavelength", "timesup", "justone", "smart10", "logic", "cuatro", "tres"].forEach(id => {
      const G = this.game(id);
      if (!G) return;
      for (const k of Object.keys(G)) {
        const v = G[k];
        if (typeof v === "function" || k.startsWith("_") || (v && typeof v === "object" && v.nodeType)) continue;
        if (typeof v === "string" || Array.isArray(v) || (v && v.constructor === Object)) G[k] = swap(v);
      }
    });
    this.updateFriendsSummary();
    this.renderFriendsTags();
    if (window.Liga) Liga.renderHub();
    this.alCambiarJugadores();
    return true;
  },

  // Avisa al juego abierto de que la lista de jugadores ha cambiado
  alCambiarJugadores() {
    // Los jugadores de la partida se guardan al cambiar, para que retomarla use los mismos
    if (this.enPartida && this.currentGame) this.guardarSel(this.currentGame, this.friends);
    const G = this.currentGame && this.game(this.currentGame);
    if (G && G.alCambiarJugadores) { try { G.alCambiarJugadores(); } catch (e) {} }
    this.persist();
    if (this.currentGame) this.comprobarMinimo(this.currentGame);
  },

  // ---- Cuántos hacen falta en cada juego (con menos, se avisa en lugar de empezar una partida rota)
  MINIMOS: { spyfall: 3, undercover: 3, wavelength: 2, justone: 3, mostlikely: 3, whenidream: 4, adivinalo: 4, patata: 3 },
  minimo(id) {
    if (id === "wavelength" && window.Ajustes && Ajustes.get("wavelength", "mode") === "teams") return 4;
    return this.MINIMOS[id] || 0;
  },
  // Máximo de jugadores de los juegos que tienen tope (0 = sin tope)
  MAXIMOS: { whenidream: 10, adivinalo: 12, patata: 12 },
  maximo(id) { return this.MAXIMOS[id] || 0; },
  comprobarMinimo(id) {
    const min = this.minimo(id), n = this.friends.length;
    let m = document.getElementById("modal-minimo");
    if (n >= min || id !== this.currentGame) {
      if (m && m.classList.contains("active")) {
        m.classList.remove("active");
        const G = this.game(id);
        if (G && G.init && id === this.currentGame) G.init();
      }
      return true;
    }
    if (!m) {
      m = document.createElement("div");
      m.id = "modal-minimo";
      m.className = "modal-overlay";
      m.innerHTML = `<div class="modal-content minimo-sheet" role="dialog" aria-modal="true" aria-labelledby="minimo-title">
        <div class="modal-body">
          <h3 id="minimo-title" class="minimo-t"></h3>
          <p id="minimo-txt" class="minimo-p"></p>
          <div id="minimo-num" class="hj-num minimo-num" role="group" aria-label="Número de jugadores">
            <button type="button" class="icon-btn" aria-label="Uno menos" onclick="App.cambiarNumero(-1)">−</button>
            <strong id="minimo-n"></strong>
            <button type="button" class="icon-btn" aria-label="Uno más" onclick="App.cambiarNumero(1)">+</button>
          </div>
          <button id="minimo-nombres" type="button" class="btn btn-primary" onclick="Ajustes.open(null)">Añadir jugadores</button>
          <button type="button" class="btn btn-secondary" onclick="document.getElementById('modal-minimo').classList.remove('active'); App.goToHub()">Elegir otro juego</button>
        </div>
      </div>`;
      document.body.appendChild(m);
    }
    const extra = id === "wavelength" ? " por equipos (o jugad en un solo equipo desde Ajustes)" : "";
    document.getElementById("minimo-title").textContent = `Hacen falta ${min} jugadores`;
    document.getElementById("minimo-txt").textContent = `${this.TITLES[id] || "Este juego"} se juega con ${min} o más${extra}. Ahora sois ${n}.`;
    document.getElementById("minimo-num").hidden = this.grupo;
    document.getElementById("minimo-n").textContent = n;
    document.getElementById("minimo-nombres").hidden = !this.grupo;
    m.classList.add("active");
    return false;
  },

  openFriends() {
    Ajustes.open(null);
  },

  closeFriends() { if (window.Ajustes) Ajustes.close(); },

  toggleSound() {
    const enabled = window.sound.toggle();
    const btn = document.getElementById("btn-sound");
    btn.innerHTML = `<svg class="ico" aria-hidden="true"><use href="#i-${enabled ? "sound" : "mute"}"/></svg>`;
    if (enabled) window.sound.playClick();
  },

  // Reglas de cada juego: en el modal de ayuda y en la columna lateral del escritorio
  rulesData() {
    return {
      spyfall: {
        title: "Reglas: El Espía",
        body: `<p><strong>Objetivo:</strong> Los inocentes deben descubrir quién es el espía. El espía debe descubrir la ubicación secreta o pasar desapercibido.</p>
               <ul>
                 <li>Todos conocen la ubicación y su rol, salvo el espía.</li>
                 <li>Por turnos, un jugador le hace una pregunta sutil a otro (ej: <em>¿Qué sueles desayunar aquí?</em> o <em>¿Cómo vas vestido?</em>).</li>
                 <li>Las preguntas no deben ser ni demasiado obvias (el espía lo adivinaría) ni demasiado raras (pensarán que tú eres el espía).</li>
                 <li>En cualquier momento, podéis pausar y votar para acusar a alguien.</li>
               </ul>`
      },
      undercover: {
        title: "Reglas: El Impostor (Mr. White)",
        body: `<p><strong>Objetivo:</strong> Identificar y linchar a los impostores antes de que eliminen a los civiles.</p>
               <ul>
                 <li><strong>Civiles:</strong> Reciben la misma palabra secreta (ej: <em>Playa</em>).</li>
                 <li><strong>Infiltrado:</strong> Recibe una palabra muy parecida (ej: <em>Piscina</em>).</li>
                 <li><strong>Mr. White:</strong> ¡No recibe ninguna palabra! Debe disimular y adivinar la de los civiles.</li>
                 <li>En cada ronda, cada jugador dice <strong>una sola palabra descriptiva</strong>. Al final de la ronda se vota a quién expulsar.</li>
               </ul>`
      },
      wavelength: {
        title: "Reglas: Wavelength",
        body: `<p><strong>Objetivo:</strong> Sincronizar el pensamiento del equipo con el Psíquico.</p>
               <ul>
                 <li>Sale un espectro (ej: <em>Comida basura ↔ Alta cocina</em>). El Psíquico abre la cortinilla, mira dónde cae la diana y la vuelve a tapar: así los demás no tienen que cerrar los ojos.</li>
                 <li>El Psíquico dice una única pista para guiar al equipo (ej: <em>"Una hamburguesa gourmet trufada"</em>).</li>
                 <li>El equipo debate abiertamente y coloca el selector donde cree que cae la pista.</li>
                 <li>¡Se revela el resultado y se suman de 2 a 4 puntos según la precisión!</li>
                 <li><strong>Por equipos:</strong> antes de destapar, el equipo rival apuesta si la diana está a la izquierda o a la derecha de la aguja. Si acierta, gana 1 punto (salvo que la aguja haya caído en el centro de la diana).</li>
               </ul>`
      },
      timesup: {
        title: "Reglas: Time's Up!",
        body: `<p><strong>Objetivo:</strong> Dos equipos, azul y naranja, adivinan las mismas cartas en tres rondas, por turnos contra el reloj. En cada turno describe una persona distinta del equipo. Las cartas, el tiempo y los pases se eligen al empezar. Cada partida mezcla a partes iguales sitios, cosas, personajes y películas.</p>
               <ul>
                 <li>Quien describe solo puede <strong>acertar o pasar</strong>. Las pasadas se apartan y se puede volver a ellas en el mismo turno.</li>
                 <li><strong>Ronda 1:</strong> Todo vale. Describe la carta con todas las palabras que quieras (sin decir el nombre ni derivados).</li>
                 <li><strong>Ronda 2:</strong> ¡Solo UNA palabra de pista por carta! El equipo solo puede dar una respuesta.</li>
                 <li><strong>Ronda 3:</strong> ¡Mímica y onomatopeyas puras! Prohibido hablar.</li>
               </ul>`
      },
      justone: {
        title: "Reglas: Just One (Solo Uno)",
        body: `<p><strong>Objetivo:</strong> Cooperativo: conseguir el máximo aciertos posible de 13 cartas.</p>
               <ul>
                 <li>Uno adivina y no mira la pantalla.</li>
                 <li>El móvil pasa de mano: cada uno ve la palabra y escribe <strong>una sola palabra de pista</strong>, sin ver las de los demás.</li>
                 <li>Las pistas iguales (también en plural o con otra tilde) se anulan solas. Entre todos podéis anular otras que no valgan.</li>
                 <li>El que adivina ve solo las pistas que quedan y tiene un intento. Pasar pierde la carta; fallar pierde esa y la siguiente.</li>
               </ul>`
      },
      mostlikely: {
        title: "Reglas: ¿Quién es más probable?",
        body: `<p><strong>Objetivo:</strong> Risas y confesiones de viaje. Hay dos formas de responder.</p>
               <ul>
                 <li>Se lee la pregunta en voz alta.</li>
                 <li><strong>Señalando:</strong> se pulsa la cuenta atrás (<em>3, 2, 1...</em>) y al decir ¡YA! todos señalan a la vez con el dedo al amigo que mejor encaje. Si queréis, apuntáis a quién han señalado más.</li>
                 <li><strong>En secreto:</strong> el móvil pasa de mano en el orden de la mesa. Cada uno toca «Soy yo», elige a alguien (puede elegirse a sí mismo) y tapa su voto. Al final sale el resultado, de más a menos votos, sin decir quién votó a quién.</li>
                 <li>Si el grupo quiere, «¿Quién votó a quién?» lo revela, con confirmación.</li>
                 <li>Quien más votos recibe «gana» la pregunta y suma en el resumen de la sesión. En un empate suman todos los empatados.</li>
               </ul>`
      },
      smart10: {
        title: "Reglas: Smart 10 (Las 10 Tapas)",
        body: `<p><strong>Objetivo:</strong> Acumular puntos acertando opciones sin ser avaricioso.</p>
               <ul>
                 <li>Una tarjeta central plantea una pregunta y hay <strong>10 tapas</strong> alrededor.</li>
                 <li>En tu turno puedes:
                   <ul>
                     <li><strong>Arriesgar y levantar una tapa:</strong> Si aciertas ganas <strong>+1 punto en juego</strong> y pasa el turno. Si fallas, <strong>pierdes todos los puntos ganados en esta ronda</strong> y quedas eliminado hasta la siguiente tarjeta.</li>
                     <li><strong>Pasar y asegurar:</strong> Aseguras los puntos que lleves acumulados y te retiras a salvo el resto de la ronda mientras los demás siguen arriesgando.</li>
                   </ul>
                 </li>
                 <li>La ronda termina cuando todos han pasado o fallado, o se han levantado las 10 tapas.</li>
               </ul>`
      },
      riddles: {
        title: "Reglas: Acertijos & TED-Ed",
        body: `<p><strong>Objetivo:</strong> Debatir en grupo y resolver enigmas lógicos y dilemas de teoría de juegos.</p>
               <ul>
                 <li>Un jugador lee la premisa del acertijo en voz alta.</li>
                 <li>Todo el grupo debate, plantea teorías y busca la solución.</li>
                 <li>Si os quedáis atascados, podéis pulsar en las <strong>pistas progresivas (1, 2 y 3)</strong>.</li>
                 <li>Al final, pulsad en <strong>Revelar Solución</strong> para ver la explicación matemática y lógica paso a paso.</li>
               </ul>`
      },
      blackstories: {
        title: "Reglas: Black Stories",
        body: `<p><strong>Objetivo:</strong> Reconstruir un misterio macabro mediante pensamiento lateral.</p>
               <ul>
                 <li><strong>El Narrador</strong> sostiene el móvil y es el único que lee la solución secreta.</li>
                 <li>El narrador lee la historia breve en voz alta a sus amigos.</li>
                 <li>Los amigos hacen preguntas para averiguar qué pasó.</li>
                 <li><strong>Regla de oro:</strong> El narrador SOLO puede responder <strong>SÍ</strong>, <strong>NO</strong> o <strong>NO IMPORTA / IRRELEVANTE</strong>.</li>
                 <li>¡El primero en descubrir la explicación exacta gana la ronda!</li>
               </ul>`
      },
      cuatro: {
        title: "Reglas: 4 en raya",
        body: `<p><strong>Objetivo:</strong> juntar cuatro fichas de tu color seguidas, en horizontal, vertical o diagonal.</p>
               <ul>
                 <li>Por turnos, toca una columna: la ficha cae hasta el hueco libre más bajo.</li>
                 <li>Si se llena el tablero sin cuatro en raya, es empate.</li>
                 <li>En cada partida empieza el otro jugador. Contra el móvil puedes elegir Fácil, Normal o Difícil.</li>
                 <li><strong>Deshacer</strong> quita la última jugada (contra el móvil, también la suya).</li>
               </ul>`
      },
      tres: {
        title: "Reglas: 3 en raya infinito",
        body: `<p><strong>Objetivo:</strong> hacer tres en raya en un tablero de 3×3.</p>
               <ul>
                 <li>Cada jugador solo puede tener <strong>3 fichas</strong> en el tablero.</li>
                 <li>Cuando pones la cuarta, <strong>desaparece tu ficha más antigua</strong>. La que se va a ir parpadea antes de tu jugada.</li>
                 <li>Por eso no hay empates por tablero lleno: hay que pensar qué ficha vas a perder.</li>
                 <li>Si la partida se alarga mucho, podéis acordar tablas.</li>
               </ul>`
      },
      equipos: {
        title: "Reglas: Equipos y quién empieza",
        body: `<p>Herramientas para cualquier juego de mesa. Aquí no hay nada secreto: se pasa el móvil o se deja en el centro.</p>
               <ul>
                 <li><strong>Equipos:</strong> elige 2, 3 o 4 equipos, o por parejas (con impares, un grupo de tres). Toca a alguien para pasarlo al equipo siguiente. El último reparto se guarda para otros juegos.</li>
                 <li><strong>Quién empieza:</strong> la ruleta gira y se para sola.</li>
                 <li><strong>Orden de turno:</strong> baraja a todos y enseña la lista numerada.</li>
                 <li><strong>Dado y moneda:</strong> uno o dos dados de seis caras, y cara o cruz.</li>
               </ul>`
      },
      adivinalo: {
        title: "Reglas: Adivínalo",
        body: `<p><strong>Objetivo:</strong> hacer que tu equipo adivine tantas palabras como pueda antes de que se acabe el tiempo. Cómo se hacen adivinar lo decidís vosotros: mímica, dibujando, describiendo, tarareando, libre o una mezcla.</p>
               <ul>
                 <li><strong>Preparación:</strong> forma de jugar, categorías, dificultad, tiempo, pases, equipos y meta. Todo se recuerda para la próxima vez.</li>
                 <li><strong>Turno:</strong> el móvil pasa a quien hace adivinar. La palabra no sale hasta que toca «Soy …: empezar». Acierto suma 1, Paso saca otra sin sumar (hay un número limitado por turno) y Fallo resta 1 (en Ajustes se puede dejar sin castigo).</li>
                 <li>Se hacen tantas palabras como dé el tiempo. Al sonar el aviso, la palabra que estaba en pantalla no cuenta.</li>
                 <li><strong>Repaso:</strong> tocad una palabra para cambiarla entre acierto, paso y fallo antes de sumar.</li>
                 <li>Los equipos se alternan y, dentro de cada equipo, rota quien hace adivinar. Gana el primer equipo que llega a la meta, o el que va por delante tras las rondas elegidas.</li>
                 <li><strong>Mímica:</strong> sin hablar ni ruidos, con gestos de categoría. <strong>Dibujar:</strong> ni letras ni números, sin hablar ni gestos. <strong>Describir:</strong> sin decir la palabra ni partes de ella. <strong>Tararear:</strong> solo melodía.</li>
                 <li>No se repite ninguna palabra dentro de la misma partida.</li>
               </ul>`
      },
      patata: {
        title: "Reglas: Patata bomba",
        body: `<p><strong>Objetivo:</strong> no quedarte con el móvil en la mano cuando explote. Es la bomba: hace tic-tac, y para soltarlo hay que superar una mini prueba de 2 a 6 segundos. Gana el último con vidas.</p>
               <ul>
                 <li><strong>Mecha:</strong> dura un tiempo secreto al azar, igual en todas las dificultades. Al empezar elegís si es corta, media o larga: cambia cuánto dura de media, no lo imprevisible que es. El tic-tac se acelera hasta su máximo (una de cada cinco mechas sube más despacio) y ahí se queda un rato que nadie sabe: a veces explota enseguida y a veces aguanta mucho. Nunca se ve cuánto queda.</li>
                 <li><strong>Con el móvil en la mano:</strong> sale una prueba. Si la superas, suena un «bip», se lee «¡Pásala!» y le das el móvil a quien quieras (o a tu izquierda, si en Ajustes elegís «en corro»). Si fallas, sale otra del mismo tipo hasta que aciertes, y el tiempo sigue corriendo.</li>
                 <li><strong>Pruebas:</strong> números con teclado propio (se acepta solo al escribir la cifra correcta), trivia (la que más sale), letras, reflejos y dedos, movimiento, voz (el micrófono, desmarcada de inicio) y retos en voz alta, donde el grupo hace de juez. Un tipo de prueba no vuelve hasta que han salido otros seis. En las preguntas con botones, estos no responden el primer segundo y, si fallas, se bloquean dos. Las rápidas llevan la repetición dentro (dar la vuelta al móvil varias veces, girarlo, machacar). La dificultad solo cambia las pruebas.</li>
                 <li><strong>Explosión:</strong> el grupo marca a quién le ha explotado. Pierde una vida y le toca una prenda (de vergüenza, picante o sin filtro; son para adultos). «Cambiar» vale una vez por jugador y partida. Con «Sin prendas» se juega solo a vidas.</li>
                 <li>Las prendas pueden durar hasta la siguiente ronda o hasta tu siguiente explosión. Quien se queda sin vidas sale con el sello de «Frito».</li>
                 <li>Movimiento pide permiso la primera vez en iPhone; si no hay sensor o lo deniegas, esas pruebas no salen. Voz solo sale si la marcas y das permiso al micrófono.</li>
                 <li>Se juega con el móvil en la mano. Si sales a medias, puedes seguir la partida desde la portada.</li>
               </ul>`
      },
      prendas: {
        title: "Cómo van las Prendas",
        body: `<p><strong>Para qué sirve:</strong> es un extra para cualquier juego. Quien pierde una ronda, una apuesta o lo que decidáis, saca una prenda y la cumple.</p>
               <ul>
                 <li><strong>Tres niveles:</strong> Vergüenza (hacer el ridículo y enseñar el móvil), Picante (confesiones y ligoteo) y Sin filtro (sin tabúes y con algo de contacto). Sale solo el nivel elegido.</li>
                 <li>Algunas prendas se hacen en el momento y otras duran hasta que salga la siguiente.</li>
                 <li>Si una prenda implica a otra persona, solo vale si esa persona quiere. Si no, se pide otra.</li>
                 <li>No se repite ninguna hasta que han salido todas las del nivel.</li>
               </ul>`
      },
      logic: {
        title: "Reglas: Lógica y Series",
        body: `<p><strong>Objetivo:</strong> Acertar qué viene después en cada serie o resolver el reto de lógica.</p>
               <ul>
                 <li>Elegid el tipo de retos: <strong>números, letras, patrones, lógica</strong> o todos mezclados.</li>
                 <li><strong>Solo:</strong> juegas tú para batir tu récord y tu mejor racha de aciertos seguidos. No se repiten retos hasta que los hayas visto todos.</li>
                 <li><strong>Series infinitas:</strong> series de números generadas al azar, nunca se acaban.</li>
                 <li>Acierto = <strong>1 punto</strong>. Si pides la pista, el acierto vale <strong>0,5</strong>.</li>
                 <li>Después de cada respuesta se explica la solución.</li>
               </ul>`
      }
    };
  },

  // Armazón común: cada juego en su zona principal y, al lado, su ilustración y sus reglas.
  // En móvil la columna solo enseña la ilustración mientras se prepara la partida.
  // Los contadores de las tarjetas de la portada salen de los datos, así no se quedan viejos
  renderCounts() {
    document.querySelectorAll("[data-n]").forEach(el => {
      const v = el.dataset.n.split(".").reduce((o, k) => (o ? o[k] : null), GAMES_DATA);
      const n = Array.isArray(v) ? v.length : typeof v === "number" ? v : null;
      if (n !== null) el.textContent = el.textContent.replace(/^[\d.]+/, n.toLocaleString("es-ES"));
    });
  },

  buildShells() {
    const rules = this.rulesData();
    document.querySelectorAll("section.view").forEach(view => {
      const id = view.id.replace("view-", "");
      if (["hub", "home", "gastos"].includes(id) || view.querySelector(".game-layout")) return;
      const layout = document.createElement("div");
      layout.className = "game-layout";
      const stage = document.createElement("div");
      stage.className = "game-stage";
      while (view.firstChild) stage.appendChild(view.firstChild);
      const aside = document.createElement("aside");
      aside.className = "game-aside";
      const cover = document.querySelector(`.game-item.${id} .game-cover`);
      if (cover) {
        aside.innerHTML = `<figure class="game-hero"><img src="${cover.getAttribute("src")}" alt="" width="800" height="600" loading="lazy"></figure>`;
      }
      if (rules[id]) {
        const block = document.createElement("div");
        block.className = "aside-block aside-rules";
        block.innerHTML = `<h3 class="aside-title">Cómo se juega</h3>${rules[id].body}`;
        aside.appendChild(block);
      }
      const tips = (window.Ajustes && Ajustes.CONSEJOS[id]) || [];
      if (tips.length) {
        const t = document.createElement("div");
        t.className = "aside-block aside-tips";
        t.innerHTML = `<h3 class="aside-title">Consejos</h3><ul>${tips.map(x => `<li>${x}</li>`).join("")}</ul>`;
        aside.appendChild(t);
      }
      layout.append(aside, stage);
      view.appendChild(layout);
    });
  },

  openRules() {
    window.sound.playClick();
    const titleEl = document.getElementById("modal-rules-title");
    const bodyEl = document.getElementById("modal-rules-body");
    const modal = document.getElementById("modal-rules");

    const rules = this.rulesData();

    const current = rules[this.currentGame] || {
      title: "Modo Avión",
      body: "<p>Una colección de juegos ideales para viajar con 5-6 amigos. Diseñado para jugarse en un solo móvil, sin necesidad de conexión a internet.</p>"
    };

    titleEl.textContent = current.title;
    const tips = (window.Ajustes && Ajustes.CONSEJOS[this.currentGame]) || [];
    bodyEl.innerHTML = current.body + (tips.length
      ? `<h4 class="rules-tips-h">Consejos</h4><ul class="rules-tips">${tips.map(t => `<li>${t}</li>`).join("")}</ul>` : "");
    if (window.Reloj) Reloj.pausarTodos();
    modal.classList.add("active");
  },

  closeRules() {
    window.sound.playClick();
    document.getElementById("modal-rules").classList.remove("active");
  },

  // resume = true: viene del aviso de la portada y se continúa sin preguntar
  openGame(gameId, resume) {
    window.sound.playClick();
    // Una entrada en el historial por juego, para que el botón atrás vuelva a la portada
    if (history.state && history.state.game) history.replaceState({ game: gameId }, "", this.rutaDe(gameId));
    else history.pushState({ game: gameId }, "", this.rutaDe(gameId));
    this.currentGame = gameId;
    this.markPlayed(gameId);

    // Cambiar vista activa
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const view = document.getElementById(`view-${gameId}`);
    if (view) view.classList.add("active");

    // Header updates
    document.getElementById("btn-back-menu").style.display = "none";
    document.getElementById("btn-back").hidden = false;
    document.getElementById("btn-rules").style.display = "flex";

    document.getElementById("app-title").textContent = this.TITLES[gameId] || "Modo Avión";
    document.getElementById("app-subtitle").textContent = "En Juego";

    // Tema visual por juego (color de acento e icono de cabecera)
    document.body.dataset.game = gameId;
    const cover = document.querySelector(`.game-item.${gameId} .game-cover`);
    const tile = document.querySelector(`.game-item.${gameId} .game-icon-box`);
    // En la cabecera, el icono de línea del juego; su ilustración va de fondo en toda la pantalla
    if (tile) document.querySelector(".logo-icon").innerHTML = tile.innerHTML;
    if (cover) document.body.style.setProperty("--cover", `url("${cover.getAttribute("src")}")`);
    else document.body.style.removeProperty("--cover");
    document.body.dataset.en = gameId;
    const hdr = document.querySelector("header.app-header");
    hdr.style.setProperty("--cover", cover ? `url("${cover.getAttribute("src")}")` : "none");
    const desc = document.querySelector(`.game-item.${gameId} .game-desc`);
    document.getElementById("app-desc").textContent = desc ? desc.textContent.trim() : "";
    window.scrollTo(0, 0);

    // Inicializar el juego; si hay una partida a medias, se ofrece seguirla
    const G = this.game(gameId);
    if (!G) return;
    if (window.Fila) Fila.cerrar();   // las opciones de inicio empiezan plegadas
    if (window.Ajustes) Ajustes.syncRadios(gameId);
    const saved = G.restore ? Saved.get(gameId) : null;
    // Al retomar una partida no se pregunta quién juega: se usan los de esa partida
    if (saved) this.usarSeleccion(gameId); else this.salirPartida();
    if (saved && resume === true) this.resumeGame(gameId, saved);
    else if (saved) { G.init(); this.askResume(gameId, saved); }
    else this.empezar(gameId);
  },

  // ---- Quién juega en cada partida ----
  // Juegos que usan los nombres de los jugadores (los demás no preguntan)
  JUEGOS_CON_JUGADORES: ["spyfall", "undercover", "wavelength", "justone", "mostlikely", "smart10", "equipos", "adivinalo", "patata"],
  usaJugadores(id) {
    if (!this.JUEGOS_CON_JUGADORES.includes(id)) return false;
    return true;
  },
  // Última selección de ese juego: lista de nombres o null
  seleccion(id) {
    const l = this.readJSON("party_hub_sel_" + id, null);
    return Array.isArray(l) && l.length >= 2 && l.every(n => typeof n === "string" && n) ? l : null;
  },
  guardarSel(id, lista) { this.writeJSON("party_hub_sel_" + id, lista); },
  // Los juegos pasan a leer los jugadores de la partida; el grupo se guarda aparte en `roster`
  comenzar(id, lista) {
    this.friends = lista.slice();
    this.enPartida = true;
    this.guardarSel(id, lista);
  },
  salirPartida() {
    this.friends = this.roster.slice();
    this.enPartida = false;
  },
  usarSeleccion(id) {
    const l = this.usaJugadores(id) ? this.seleccion(id) : null;
    if (l) { this.friends = l.slice(); this.enPartida = true; } else this.salirPartida();
  },
  // Partida nueva: pregunta quién juega (si el juego usa nombres) y arranca el juego
  empezar(id) {
    const G = this.game(id);
    if (!G) return;
    const arrancar = () => { G.init(); this.comprobarMinimo(id); };
    if (this.usaJugadores(id) && window.Jugadores) {
      this.salirPartida();
      Jugadores.quien(id, lista => { this.comenzar(id, lista); arrancar(); });
    } else {
      this.salirPartida();
      arrancar();
    }
  },
  // Guarda a un invitado en el grupo sin avisar al juego (la partida aún no ha empezado)
  guardarEnGrupo(nombre) {
    const val = String(nombre || "").trim().slice(0, 16);
    if (!val || this.roster.some(f => f.toLowerCase() === val.toLowerCase())) return false;
    this.roster.push(val);
    this.guardarGrupo();
    this.updateFriendsSummary();
    return true;
  },
  ficha(nombre, o) {
    return window.Jugadores ? Jugadores.ficha(nombre, o) : String(nombre).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  },
  // Cambiar avatar y color de alguien del grupo
  editarPerfil(i) {
    const n = this.roster[i];
    if (!n || !window.Jugadores) return;
    const pf = Jugadores.perfil(n);
    Jugadores.hoja({ titulo: n, color: pf.color, avatar: pf.avatar, alCambiar: (c, a) => {
      Jugadores.poner(n, { color: c, avatar: a });
      this.updateFriendsSummary();
      if (window.Ajustes && document.getElementById("modal-ajustes")) Ajustes.pintarJugadores();
    } });
  },

  // Baraja un array en el sitio (Fisher-Yates) y lo devuelve
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  goToHub(silent, fromHistory) {
    if (!silent) window.sound.playClick();
    const mm = document.getElementById("modal-minimo");
    if (mm) mm.classList.remove("active");

    // Volver desde dentro de la app: deshacer la entrada del juego en el historial
    if (!fromHistory && history.state && history.state.game) { this._skipPop = true; history.back(); }
    this.persist();
    VerRoles.cerrar(true);
    if (window.Jugadores) Jugadores.cerrarQuien(); // después de guardar: una partida sin empezar no se guarda
    this.stopTimers();
    this.currentGame = null;
    this.salirPartida();
    this.showView("hub", "Modo Avión", "Juegos de viaje · sin internet", "brand");
    this.renderResumeBanner();
  },

  stopTimers() {
    if (window.Reloj) Reloj.pausarTodos();
    if (typeof Adivinalo !== "undefined" && Adivinalo.limpiar) Adivinalo.limpiar();
    if (typeof Patata !== "undefined" && Patata.limpiar) Patata.limpiar();
    if (Spyfall.timerInterval) clearInterval(Spyfall.timerInterval);
    if (MostLikely.countdownInterval) clearInterval(MostLikely.countdownInterval);
  },

  // ===== Filtros de la portada: todos / en grupo / para dos / solo =====
  FILTER_HINTS: {
    todos: "",
    grupo: "Para 4 o más, pasando un solo móvil.",
    dos: "Para jugar con quien tienes al lado: avión, tren, terraza…",
    solo: "Para cuando vas por tu cuenta.",
    mesa: "Herramientas para cualquier juego de mesa: equipos, quién empieza, dado y moneda."
  },

  loadFilter() {
    try { return localStorage.getItem("party_hub_filter") || "todos"; } catch (e) { return "todos"; }
  },

  setFilter(cat, silent) {
    if (!this.FILTER_HINTS.hasOwnProperty(cat)) cat = "todos";
    if (!silent) window.sound.playClick();
    this.sortHub();
    document.querySelectorAll(".hub-chip").forEach(b => b.classList.toggle("on", b.dataset.filter === cat));
    document.querySelectorAll(".game-grid .game-item").forEach(card => {
      const cats = (card.dataset.cats || "").split(" ");
      card.style.display = cat === "todos" || cats.includes(cat) ? "" : "none";
    });
    const hint = document.getElementById("hub-filter-hint");
    if (hint) hint.textContent = this.FILTER_HINTS[cat];
    try { localStorage.setItem("party_hub_filter", cat); } catch (e) {}
  },

  // ---------- Portada: favoritos primero, luego lo jugado hace poco ----------
  // Se guarda solo en este móvil: party_hub_favs (lista) y party_hub_played ({juego: hora}).
  // Sello de tinta para resultados: App.stamp(contenedor, "¡Acertado!", { tone: "ok" | "bad" | "ink" })
  stamp(target, text, opts = {}) {
    const el = document.createElement("span");
    el.className = "stamp" + (opts.tone ? ` stamp--${opts.tone}` : "");
    el.textContent = text;
    if (target) {
      if (opts.replace !== false) target.replaceChildren(el);
      else target.appendChild(el);
    }
    if (window.sound) window.sound.playStamp();
    if (navigator.vibrate) navigator.vibrate(30);
    return el;
  },
  readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  },
  writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  },
  // When I Dream vive en su propia página: aquí se elige quién juega (con avatares y colores)
  // y se le pasa la lista. Si tiene una partida a medias, se va directo para seguirla.
  abrirWhenIDream(nueva) {
    this.markPlayed("whenidream");
    let aMedias = false;
    try { const g = JSON.parse(localStorage.getItem("whenIDreamGame") || "null"); aMedias = !!(g && g.players && g.players.length && g.currentScreen !== "home"); } catch (e) {}
    if (!window.Jugadores || (aMedias && !nueva)) { location.href = "whenidream/"; return; }
    if (this._eligiendo) return;
    this.salirPartida();
    Jugadores.quien("whenidream", lista => {
      this.guardarSel("whenidream", lista);
      const jugadores = lista.map(n => {
        const pf = Jugadores.perfil(n, lista);
        return { n, avatar: Jugadores.AVATARES[pf.avatar].id, color: Jugadores.COLORES[pf.color].hex };
      });
      try { localStorage.setItem("wid_desde_app", JSON.stringify({ jugadores, t: Date.now() })); } catch (e) {}
      location.href = "whenidream/";
    });
  },

  markPlayed(id) {
    const played = this.readJSON("party_hub_played", {});
    played[id] = Date.now();
    this.writeJSON("party_hub_played", played);
  },
  toggleFav(id) {
    window.sound.playClick();
    const favs = this.readJSON("party_hub_favs", []);
    const i = favs.indexOf(id);
    if (i >= 0) favs.splice(i, 1); else favs.push(id);
    this.writeJSON("party_hub_favs", favs);
    this.sortHub();
  },
  setupHubCards() {
    const grid = document.querySelector("#view-hub .game-grid");
    if (!grid || this._hubOrder) return;
    this._hubOrder = [...grid.querySelectorAll(".game-item")].map(el => el.classList[1]);
    grid.querySelectorAll(".game-item").forEach(el => {
      const id = el.classList[1];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "fav-btn";
      b.addEventListener("click", e => { e.stopPropagation(); this.toggleFav(id); });
      el.appendChild(b);
      const tag = document.createElement("span");
      tag.className = "played-tag";
      el.querySelector(".game-info")?.prepend(tag);
    });
  },
  sortHub() {
    this.setupHubCards();
    const grid = document.querySelector("#view-hub .game-grid");
    if (!grid) return;
    const favs = this.readJSON("party_hub_favs", []);
    const played = this.readJSON("party_hub_played", {});
    const recent = Date.now() - 30 * 24 * 3600 * 1000;
    const rank = id => {
      const t = played[id] || 0;
      const fav = favs.includes(id);
      return [fav ? 0 : t > recent ? 1 : 2, fav || t > recent ? -t : this._hubOrder.indexOf(id)];
    };
    const items = [...grid.querySelectorAll(".game-item")];
    items.sort((a, b) => {
      const ra = rank(a.classList[1]), rb = rank(b.classList[1]);
      return ra[0] - rb[0] || ra[1] - rb[1];
    });
    items.forEach(el => {
      const id = el.classList[1];
      const fav = favs.includes(id);
      const btn = el.querySelector(".fav-btn");
      btn.textContent = fav ? "★" : "☆";
      btn.classList.toggle("on", fav);
      btn.setAttribute("aria-pressed", fav ? "true" : "false");
      btn.setAttribute("aria-label", fav ? "Quitar de favoritos" : "Marcar como favorito");
      const t = played[id] || 0;
      const tag = el.querySelector(".played-tag");
      if (tag) tag.textContent = t > recent ? "Jugado " + Saved.ago(t) : "";
      grid.appendChild(el);
    });
  }
};

// ==========================================
// MEMORIA EN ESTE MÓVIL: lo ya visto y las partidas a medias
// Todo vive en localStorage de este dispositivo; no sale de aquí.
// ==========================================
const Memo = {
  get(key) {
    try { return new Set(JSON.parse(localStorage.getItem("seen_" + key) || "[]")); } catch (e) { return new Set(); }
  },
  put(key, set) {
    try { localStorage.setItem("seen_" + key, JSON.stringify([...set])); } catch (e) {}
  },
  mark(key, id) {
    const s = this.get(key);
    if (!s.has(id)) { s.add(id); this.put(key, s); }
  },
  // Cuántas de este montón ya se han visto en este móvil
  count(key, pool, idOf) {
    const s = this.get(key);
    return pool.filter(x => s.has(idOf(x))).length;
  },
  // Olvida las de este montón (y deja las demás)
  forget(key, pool, idOf) {
    const s = this.get(key);
    pool.forEach(x => s.delete(idOf(x)));
    this.put(key, s);
  },
  // Primero las no vistas, barajadas; si ya se vieron todas, se empieza de cero
  order(key, pool, idOf) {
    const s = this.get(key);
    let fresh = pool.filter(x => !s.has(idOf(x)));
    if (!fresh.length) { this.forget(key, pool, idOf); return App.shuffle([...pool]); }
    const old = pool.filter(x => s.has(idOf(x)));
    return [...App.shuffle(fresh), ...App.shuffle(old)];
  },
  // Saca una no vista al azar y la marca como vista
  pick(key, pool, idOf) {
    if (!pool.length) return undefined;
    const it = this.order(key, pool, idOf)[0];
    this.mark(key, idOf(it));
    return it;
  }
};

// Mazo con orden fijo guardado en el móvil: «4 / 40», atrás y adelante, y lo ya visto
// queda detrás de la posición actual. Si el juego gana cartas nuevas, se añaden al final.
const Deck = {
  open(key, pool, idOf, legacyCurrentKey) {
    const ids = pool.map(idOf);
    const valid = new Set(ids);
    let order = App.readJSON(key + "_order", null);
    let pos = App.readJSON(key + "_pos", 0);
    if (Array.isArray(order) && order.length) {
      order = order.filter(id => valid.has(id));
      const have = new Set(order);
      order = order.concat(App.shuffle(ids.filter(id => !have.has(id))));
    } else {
      // Primera vez con este sistema: lo visto delante, luego la carta abierta, luego lo nuevo
      const seen = Memo.get(key);
      let cur = null;
      try { cur = legacyCurrentKey ? localStorage.getItem(legacyCurrentKey) : null; } catch (e) {}
      const old = App.shuffle(ids.filter(id => seen.has(id) && id !== cur));
      const fresh = App.shuffle(ids.filter(id => !seen.has(id) && id !== cur));
      if (fresh.length === 0 && !valid.has(cur)) { order = App.shuffle([...ids]); pos = 0; }
      else {
        order = valid.has(cur) ? [...old, cur, ...fresh] : [...old, ...fresh];
        pos = old.length;
      }
    }
    pos = Math.max(0, Math.min(order.length - 1, parseInt(pos, 10) || 0));
    return { order, pos };
  },
  save(key, order, pos) {
    App.writeJSON(key + "_order", order);
    App.writeJSON(key + "_pos", pos);
  },
  // Empezar de cero: se olvida lo visto y se baraja todo
  reset(key, pool, idOf) {
    Memo.forget(key, pool, idOf);
    const order = App.shuffle(pool.map(idOf));
    this.save(key, order, 0);
    return { order, pos: 0 };
  }
};

const Saved = {
  V: 1,
  MAX_AGE: 24 * 3600 * 1000, // una partida de hace más de un día ya no se ofrece
  key(game) { return "save_" + game; },
  put(game, state) {
    try { localStorage.setItem(this.key(game), JSON.stringify({ v: this.V, t: Date.now(), state })); } catch (e) {}
  },
  get(game) {
    try {
      const r = JSON.parse(localStorage.getItem(this.key(game)));
      if (!r || r.v !== this.V || !r.state || Date.now() - r.t > this.MAX_AGE) return null;
      return r;
    } catch (e) { return null; }
  },
  clear(game) {
    try { localStorage.removeItem(this.key(game)); } catch (e) {}
  },
  ago(t) {
    const min = Math.round((Date.now() - t) / 60000);
    if (min < 1) return "hace un momento";
    if (min < 60) return `hace ${min} min`;
    const h = Math.round(min / 60);
    if (h < 24) return h === 1 ? "hace 1 hora" : `hace ${h} horas`;
    const d = Math.round(h / 24);
    return d === 1 ? "ayer" : `hace ${d} días`;
  }
};

// ==========================================
// Piezas comunes de El Espía e Impostor: «Ver roles» y votación
// ==========================================
const escHtml = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// «Ver roles»: vuelve a enseñar el papel de quien no llegó a mirarlo. Reutilizable en cualquier juego:
//   VerRoles.abrir(juego, nombres, (nombre) => htmlDelPapel, { reloj })
// Lista de nombres → puerta («Solo Ana mira la pantalla») → papel → «Tapar» → lista.
// Mientras está abierto pausa el reloj del juego y al cerrar lo reanuda si corría.
// No toca el estado del juego: al cerrar se vuelve exactamente donde se estaba.
const VerRoles = {
  est: null, // { juego, nombres, html, fase: "lista" | "puerta" | "papel", quien, reloj, corria }

  abrir(juego, nombres, htmlPapel, opts = {}) {
    if (this.est) this.cerrar(true);
    const G = App.game ? App.game(juego) : null;
    const reloj = opts.reloj !== undefined ? opts.reloj : (G && G.reloj) || null;
    const corria = !!(reloj && reloj.corriendo);
    if (corria) reloj.pausar();
    this.est = { juego, nombres: [...nombres], html: htmlPapel, fase: "lista", quien: -1, reloj, corria };
    window.sound.playClick();
    document.getElementById("modal-verroles").classList.add("active");
    this.pintar();
  },

  elegir(i) { window.sound.playClick(); this.est.quien = i; this.est.fase = "puerta"; this.pintar(); },
  ver() { window.sound.playSecret(); if (navigator.vibrate) navigator.vibrate(40); this.est.fase = "papel"; this.pintar(); },
  tapar() { window.sound.playClick(); this.est.fase = "lista"; this.est.quien = -1; this.pintar(); },

  cerrar(sinReanudar) {
    const e = this.est;
    this.est = null;
    const body = document.getElementById("verroles-body");
    if (body) body.innerHTML = ""; // ningún papel se queda en la pantalla
    document.getElementById("modal-verroles").classList.remove("active");
    if (e && e.corria && e.reloj && !sinReanudar) e.reloj.reanudar();
  },

  pintar() {
    const e = this.est, body = document.getElementById("verroles-body");
    if (!e || !body) return;
    const n = e.nombres[e.quien];
    if (e.fase === "lista") {
      body.innerHTML = `<div class="vt vr">
        <p class="vt-texto">¿A alguien se le pasó mirar su papel? Que toque su nombre; los demás, sin mirar.</p>
        <ul class="vt-lista">${e.nombres.map((x, i) =>
          `<li><button type="button" class="vt-nom" onclick="VerRoles.elegir(${i})">${App.ficha(x, { tam: "s" })}</button></li>`).join("")}</ul>
        <button type="button" class="btn btn-secondary vt-btn" onclick="VerRoles.cerrar()">Cerrar y volver a la partida</button>
      </div>`;
    } else if (e.fase === "puerta") {
      body.innerHTML = `<div class="vt vt-puerta vr">
        <div class="vt-quien">${App.ficha(n, { tam: "l", sinNombre: true })}</div>
        <p class="stage-kicker">Ver roles</p>
        <h2 class="vt-gran">Solo ${escHtml(n)} mira la pantalla</h2>
        <p class="vt-texto">Los demás, mirad a otro lado hasta que se tape.</p>
        <button type="button" class="btn btn-primary vt-btn" onclick="VerRoles.ver()">Soy ${escHtml(n)}: ver</button>
        <button type="button" class="btn btn-secondary vt-btn" onclick="VerRoles.tapar()">Atrás</button>
      </div>`;
    } else {
      body.innerHTML = `<div class="vt vr">
        <p class="stage-kicker">${escHtml(n)}, este es tu papel</p>
        <div class="dossier dossier--static vr-papel">${e.html(n)}</div>
        <button type="button" class="btn btn-primary vt-btn" onclick="VerRoles.tapar()">Tapar</button>
      </div>`;
    }
  }
};

// Votación común. Dos modos (Ajustes → «Cómo votáis»):
//   hablado: «¿A quién acusáis?» → se elige a uno → «Confirmar acusación»
//   secreto: el móvil pasa de mano (puerta → voto → tapar) → recuento con nombres y votos;
//            si hay empate: votar otra vez solo entre los empatados, o decidirlo hablando.
// Cada juego da su configuración con cfg(): { el, votantes, candidatos, confirmar(nombre), nota, alResolver(nombre), alVolver }.
// Estado serializable en this.e: { modo, fase, cand, vots, votos, turno, sel, ronda, empate }.
// Fases: acusar | pasar (puerta) | votar (secreto) | listo (puerta) | recuento
const Votacion = {
  i: {},
  crear(juego, cfg) {
    const v = {
      juego, cfg, e: null,
      ref() { return `Votacion.i.${juego}`; },
      el() { return document.getElementById(cfg().el); },

      abrir() {
        const c = cfg();
        const modo = Ajustes.get(juego, "voto") === "secreto" ? "secreto" : "hablado";
        this.e = { modo, fase: modo === "secreto" ? "pasar" : "acusar", cand: [...c.candidatos], vots: [...c.votantes],
                   votos: {}, turno: 0, sel: null, ronda: 1, empate: false };
        this.pintar();
      },

      // Lista de nombres que se enseña ahora: en el voto secreto, nadie se vota a sí mismo
      lista() {
        const e = this.e;
        return e.fase === "votar" ? e.cand.filter(n => n !== e.vots[e.turno]) : e.cand;
      },
      elegir(i) {
        const n = this.lista()[i];
        if (!n) return;
        window.sound.playClick();
        this.e.sel = n;
        this.pintar();
      },

      // --- hablado ---
      confirmar() {
        const e = this.e;
        if (!e || !e.sel) return;
        window.sound.playClick();
        this.terminar(e.sel);
      },
      terminar(nombre) {
        const alResolver = cfg().alResolver;
        this.e = null;
        alResolver(nombre);
      },
      volver() {
        const c = cfg();
        window.sound.playClick();
        this.e = null;
        if (c.alVolver) c.alVolver();
      },

      // --- secreto ---
      ver() { window.sound.playSecret(); if (navigator.vibrate) navigator.vibrate(40); this.e.fase = "votar"; this.e.sel = null; this.pintar(); },
      guardar() {
        const e = this.e;
        if (!e || !e.sel) return;
        window.sound.playClick();
        e.votos[e.vots[e.turno]] = e.sel;
        e.sel = null;
        e.turno++;
        e.fase = e.turno < e.vots.length ? "pasar" : "listo";
        this.pintar();
      },
      verRecuento() { window.sound.playClick(); this.e.fase = "recuento"; this.pintar(); },
      cuenta() {
        const e = this.e, por = {};
        e.cand.forEach(c => { por[c] = []; });
        Object.keys(e.votos).forEach(v => { if (por[e.votos[v]]) por[e.votos[v]].push(v); });
        const filas = e.cand.map(n => ({ n, v: por[n] }));
        const max = Math.max(0, ...filas.map(f => f.v.length));
        return { filas, max, top: filas.filter(f => f.v.length === max).map(f => f.n) };
      },
      resolver() {
        const t = this.cuenta().top;
        if (t.length !== 1) return;
        window.sound.playClick();
        this.terminar(t[0]);
      },
      revotar() {
        const e = this.e, t = this.cuenta().top;
        window.sound.playClick();
        e.cand = t; e.votos = {}; e.turno = 0; e.sel = null; e.ronda++; e.fase = "pasar";
        this.pintar();
      },
      hablando() {
        const e = this.e, t = this.cuenta().top;
        window.sound.playClick();
        e.cand = t; e.votos = {}; e.turno = 0; e.sel = null; e.empate = true; e.fase = "acusar";
        this.pintar();
      },

      // --- partida a medias: nunca se guarda ni se retoma un voto a medio elegir ---
      snapshot() {
        if (!this.e) return null;
        const c = JSON.parse(JSON.stringify(this.e));
        c.sel = null;
        if (c.fase === "votar") c.fase = "pasar";
        if (c.fase === "recuento") c.fase = "listo";
        return c;
      },
      restore(s) {
        if (!s) return this.abrir();
        this.e = JSON.parse(JSON.stringify(s));
        this.e.sel = null;
        if (this.e.fase === "votar") this.e.fase = "pasar";
        if (this.e.fase === "recuento") this.e.fase = "listo";
        this.pintar();
      },

      // --- pantallas ---
      pintar() {
        const box = this.el();
        if (!box || !this.e) return;
        box.innerHTML = this["html_" + this.e.fase]();
      },
      botones(lista, sel) {
        return `<ul class="vt-lista">${lista.map((n, i) =>
          `<li><button type="button" class="vt-nom${sel === n ? " on" : ""}" aria-pressed="${sel === n}" onclick="${this.ref()}.elegir(${i})">${App.ficha(n, { tam: "s" })}</button></li>`).join("")}</ul>`;
      },
      puerta({ kicker, titulo, texto, boton, accion, extra, quien }) {
        return `<div class="vt vt-puerta">
          ${quien ? `<div class="vt-quien">${App.ficha(quien, { tam: "l", sinNombre: true })}</div>` : ""}
          <p class="stage-kicker">${kicker}</p>
          <h2 class="vt-gran">${titulo}</h2>
          ${texto ? `<p class="vt-texto">${texto}</p>` : ""}
          <button type="button" class="btn btn-primary vt-btn" onclick="${accion}">${boton}</button>
          ${extra || ""}
        </div>`;
      },

      html_acusar() {
        const e = this.e, c = cfg();
        const volver = c.alVolver && e.ronda === 1 && !e.empate && !Object.keys(e.votos).length
          ? `<button type="button" class="btn btn-secondary vt-btn" onclick="${this.ref()}.volver()">Volver a la partida</button>` : "";
        return `<div class="vt">
          <p class="stage-kicker">${e.empate ? "Empate" : "Votación"}</p>
          <h2 class="vt-gran">¿A quién acusáis?</h2>
          <p class="vt-texto">${e.empate ? "Hay empate: decidid hablando cuál de los empatados es." : "Hablad entre vosotros y tocad a quien acusáis."}${c.nota ? " " + c.nota : ""}</p>
          ${this.botones(e.cand, e.sel)}
          <button type="button" class="btn btn-primary vt-btn" ${e.sel ? "" : "disabled"} onclick="${this.ref()}.confirmar()">Confirmar acusación${e.sel ? ": " + escHtml(e.sel) : ""}</button>
          ${volver}
        </div>`;
      },

      html_pasar() {
        const e = this.e, n = e.vots[e.turno];
        return this.puerta({
          kicker: `Voto ${e.turno + 1} de ${e.vots.length}${e.ronda > 1 ? " · otra vuelta" : ""}`,
          titulo: `Móvil para ${escHtml(n)}`,
          texto: e.turno ? "Pásale el móvil sin enseñar la pantalla. Los votos anteriores están tapados." : "Pásale el móvil. Nadie más debe ver su voto.",
          quien: n, boton: `Soy ${escHtml(n)}: votar`, accion: `${this.ref()}.ver()`
        });
      },

      html_votar() {
        const e = this.e, n = e.vots[e.turno];
        return `<div class="vt">
          <p class="stage-kicker">${escHtml(n)} · voto ${e.turno + 1} de ${e.vots.length}</p>
          <h2 class="vt-gran">${escHtml(n)}, ¿a quién votas?</h2>
          ${this.botones(this.lista(), e.sel)}
          <button type="button" class="btn btn-primary vt-btn" ${e.sel ? "" : "disabled"} onclick="${this.ref()}.guardar()">Guardar voto y tapar</button>
        </div>`;
      },

      html_listo() {
        return this.puerta({
          kicker: "Votos hechos", titulo: "Ya han votado todos",
          texto: "Dejad el móvil donde lo veáis todos. Se va a enseñar quién ha votado a quién.",
          boton: "Ver el recuento", accion: `${this.ref()}.verRecuento()`
        });
      },

      html_recuento() {
        const e = this.e, c = cfg(), r = this.cuenta(), total = e.vots.length || 1;
        const quienes = v => v.length ? v.map(escHtml).join(", ") : "nadie";
        const filas = [...r.filas].sort((a, b) => b.v.length - a.v.length);
        const lista = `<ul class="vt-recuento">${filas.map(f => `<li class="vt-fila${f.v.length === r.max ? " top" : ""}">
          <span class="vt-fila-n">${App.ficha(f.n, { tam: "s" })}</span>
          <strong class="vt-fila-v">${f.v.length}</strong>
          <span class="vt-barra" aria-hidden="true"><span style="width:${Math.round(f.v.length / total * 100)}%"></span></span>
          <span class="vt-fila-q">Votan: ${quienes(f.v)}</span></li>`).join("")}</ul>`;
        if (r.top.length === 1) {
          const n = r.top[0];
          return `<div class="vt">
            <p class="stage-kicker">Recuento</p>
            <h2 class="vt-gran">Más votado: ${escHtml(n)}</h2>
            ${lista}
            <button type="button" class="btn btn-primary vt-btn" onclick="${this.ref()}.resolver()">${escHtml(c.confirmar(n))}</button>
          </div>`;
        }
        return `<div class="vt">
          <p class="stage-kicker">Recuento</p>
          <h2 class="vt-gran">Empate a ${r.max} entre ${r.top.map(escHtml).join(" y ")}</h2>
          ${lista}
          <p class="vt-texto">Podéis votar otra vez solo entre los empatados, o decidirlo hablando.</p>
          <button type="button" class="btn btn-primary vt-btn" onclick="${this.ref()}.revotar()">Votar otra vez entre los empatados</button>
          <button type="button" class="btn btn-secondary vt-btn" onclick="${this.ref()}.hablando()">Decidirlo hablando</button>
        </div>`;
      }
    };
    this.i[juego] = v;
    return v;
  }
};

// ==========================================
// 1. EL ESPÍA (SPYFALL)
// ==========================================
// Fases: setup → reveal (papel a papel) → play (reloj) → vote (hablado o en secreto)
//        → ultima (el espía acusado, o que se declara, dice el lugar) → done
// Reglas oficiales: si acusan al espía, tiene la última oportunidad de decir el lugar (si acierta, gana él).
// Si acusan a un inocente, gana el espía. El espía también puede parar y decir el lugar cuando quiera.
// Con 2 espías juegan en equipo: pillar a uno basta para cerrar la votación, y ese espía tiene su
// última oportunidad; si acusan a un inocente, ganan los dos.
const Spyfall = {
  players: [],
  location: null,
  roles: {},
  currentIndex: 0,
  isCardRevealed: false,
  timerSeconds: 360,
  timerInterval: null,
  isPaused: false,
  phase: "setup", // setup | reveal | play | vote | ultima | done
  ult: null,      // { quien, origen: "acusado" | "declara", paso: "puerta" | "lugar" }

  get vot() { return Votacion.i.spyfall || Votacion.crear("spyfall", () => this.cfgVoto()); },

  // La fase se marca en la vista para que el CSS decida qué se ve en móvil y en escritorio
  setPhase(phase) {
    this.phase = phase;
    document.getElementById("view-spyfall").dataset.phase = phase;
  },

  mostrar(cual) {
    ["setup", "reveal", "play", "voto", "result"].forEach(p => {
      document.getElementById(`spyfall-${p}`).style.display = p === cual ? "block" : "none";
    });
  },

  locItems() {
    return GAMES_DATA.spyfall.locations
      .map(loc => `<li class="spy-loc"><span aria-hidden="true">${loc.emoji}</span> ${loc.name}</li>`).join("");
  },

  espias() { return this.players.filter(p => this.roles[p] && this.roles[p].isSpy); },

  init() {
    this.setPhase("setup");
    clearTimeout(this._stampTimer);
    if (this.reloj) this.reloj.parar();
    this.ult = null;
    this.vot.e = null;
    VerRoles.cerrar(true);
    // Nada de la ronda anterior se queda escrito en pantalla
    ["spyfall-res-loc", "spyfall-res-spy", "spyfall-res-win"].forEach(id => document.getElementById(id).replaceChildren());
    document.getElementById("spyfall-res-why").textContent = "";
    document.getElementById("spyfall-voto-main").innerHTML = "";
    const names = App.friends || [];
    document.getElementById("spyfall-players").innerHTML = names.length
      ? `Jugáis ${names.length}:<span class="fichas-lista">${names.map(n => App.ficha(n, { tam: "s" })).join("")}</span>`
      : "Añade a tus amigos en la portada para repartir los papeles.";
    document.getElementById("spyfall-locs-aside").innerHTML = this.locItems();
    this.mostrar("setup");
  },

  startReveal() {
    window.sound.playClick();
    const pick = name => (document.querySelector(`input[name="${name}"]:checked`) || {}).value;
    const timeMin = parseInt(pick("spyfall-time")) || 6;
    const numSpies = App.friends.length >= 6 ? (parseInt(pick("spyfall-spies")) || 1) : 1;
    this.timerSeconds = timeMin * 60;

    // Seleccionar ubicación aleatoria
    this.location = Memo.pick("spyfall", GAMES_DATA.spyfall.locations, l => l.name);
    this.primero = null;

    // Asignar jugadores
    this.players = [...App.friends];
    // Barajar jugadores
    this.players.sort(() => Math.random() - 0.5);

    // Asignar espías
    const spies = new Set();
    while (spies.size < numSpies && spies.size < this.players.length) {
      spies.add(Math.floor(Math.random() * this.players.length));
    }

    // Barajar roles de la ubicación
    const availRoles = [...this.location.roles].sort(() => Math.random() - 0.5);

    this.roles = {};
    this.players.forEach((p, idx) => {
      if (spies.has(idx)) {
        this.roles[p] = { isSpy: true };
      } else {
        const role = availRoles[idx % availRoles.length] || "Visitante";
        this.roles[p] = { isSpy: false, role: role, location: this.location.name, emoji: this.location.emoji };
      }
    });

    // El móvil se pasa en el orden de la mesa; los papeles ya se han sorteado
    this.players = [...App.friends].filter(p => this.roles[p]);
    this.currentIndex = 0;
    this.showPlayerReveal();
  },

  // Papel de un jugador: se escribe en pantalla solo cuando le toca verlo
  papelHtml(player) {
    const data = this.roles[player];
    if (data.isSpy) {
      return `
          <span class="stamp stamp--bad dossier-stamp">Espía</span>
          <span class="dossier-text">No sabes dónde estáis. Escucha las preguntas, finge que lo sabes e intenta adivinar el lugar.</span>
        `;
    }
    return `
          <span class="dossier-label">Lugar</span>
          <span class="dossier-place">${data.location}</span>
          <span class="dossier-label">Tu papel</span>
          <span class="dossier-role">${data.role}</span>
        `;
  },

  showPlayerReveal() {
    this.isCardRevealed = false;
    this.setPhase("reveal");
    this.mostrar("reveal");

    const playerName = this.players[this.currentIndex];
    document.getElementById("spyfall-player-turn").innerHTML = `<span class="gate-av">${App.ficha(playerName, { tam: "l", sinNombre: true })}</span><span class="gate-txt">Móvil para ${escHtml(playerName)}</span>`;

    const cardBox = document.getElementById("spyfall-card-box");
    cardBox.className = "secret-card-container dossier";
    document.getElementById("spyfall-role-content").innerHTML = ""; // el papel anterior no se queda
    document.getElementById("spyfall-hidden-state").style.display = "block";
    document.getElementById("spyfall-shown-state").style.display = "none";
    document.getElementById("spyfall-next-btn").style.display = "none";
  },

  toggleCard() {
    this.isCardRevealed = !this.isCardRevealed;
    const cardBox = document.getElementById("spyfall-card-box");
    const hiddenState = document.getElementById("spyfall-hidden-state");
    const shownState = document.getElementById("spyfall-shown-state");
    const roleContent = document.getElementById("spyfall-role-content");
    const nextBtn = document.getElementById("spyfall-next-btn");

    if (this.isCardRevealed) {
      window.sound.playSecret();
      if (navigator.vibrate) navigator.vibrate(50);
      const player = this.players[this.currentIndex];
      const data = this.roles[player];

      hiddenState.style.display = "none";
      shownState.style.display = "block";
      cardBox.className = data.isSpy ? "secret-card-container dossier spy-revealed" : "secret-card-container dossier revealed";
      roleContent.innerHTML = this.papelHtml(player);
      nextBtn.style.display = "block";
    } else {
      window.sound.playClick();
      cardBox.className = "secret-card-container dossier";
      roleContent.innerHTML = "";
      hiddenState.style.display = "block";
      shownState.style.display = "none";
    }
  },

  nextPlayer() {
    window.sound.playClick();
    this.currentIndex++;
    document.getElementById("spyfall-role-content").innerHTML = "";
    if (this.currentIndex < this.players.length) {
      this.showPlayerReveal();
    } else {
      this.startPlayPhase();
    }
  },

  // ---------- Ver roles (reparto y partida) ----------
  enCurso() { return this.phase === "reveal" || this.phase === "play"; },
  verRoles() {
    if (!this.enCurso()) return;
    if (this.isCardRevealed) this.toggleCard(); // si alguien tenía su carta abierta, se tapa antes
    const nombres = (App.friends || []).filter(n => this.players.includes(n));
    VerRoles.abrir("spyfall", nombres.length ? nombres : this.players, n => this.papelHtml(n), { reloj: this.reloj });
  },

  startPlayPhase(paused) {
    this.setPhase("play");
    if (!this.primero || !this.players.includes(this.primero)) this.primero = this.players[Math.floor(Math.random() * this.players.length)];
    const pri = document.getElementById("spyfall-first");
    if (pri) pri.innerHTML = `Empieza preguntando <strong>${App.ficha(this.primero, { tam: "s" })}</strong>`;
    this.mostrar("play");
    if (!this.reloj) this.reloj = new Reloj({ el: document.getElementById("spyfall-reloj"), onEnd: () => this.irAVotar(true) });
    this.reloj.iniciar(this.timerSeconds, !!paused);
    this.isPaused = !!paused;
  },

  segundosQuedan() { return this.reloj ? Math.ceil(this.reloj.restante()) : this.timerSeconds; },

  toggleTimer() {
    if (!this.reloj) return;
    this.reloj.corriendo ? this.reloj.pausar() : this.reloj.reanudar();
    this.isPaused = !this.reloj.corriendo;
  },

  showLocationsModal() {
    window.sound.playClick();
    const body = document.getElementById("locations-list-body");
    body.innerHTML = this.locItems();
    document.getElementById("modal-locations").classList.add("active");
  },

  closeLocationsModal() {
    window.sound.playClick();
    document.getElementById("modal-locations").classList.remove("active");
  },

  // Para el reloj sin perder lo que queda (por si se vuelve a la partida)
  pararReloj() {
    this._relojCorria = !!(this.reloj && this.reloj.corriendo);
    if (this.reloj) this.reloj.pausar();
    this.timerSeconds = this.segundosQuedan();
  },

  volverAJugar() {
    window.sound.playClick();
    this.ult = null;
    this.vot.e = null;
    this.startPlayPhase(!this._relojCorria);
  },

  // ---------- Votación ----------
  // Desde el botón o cuando el reloj llega a 0
  irAVotar(porReloj) {
    if (this.phase !== "play") return;
    if (!porReloj) window.sound.playClick();
    this.pararReloj();
    this.setPhase("vote");
    this.mostrar("voto");
    this.vot.abrir();
  },

  cfgVoto() {
    const dos = this.espias().length > 1;
    return {
      el: "spyfall-voto-main",
      votantes: [...this.players], candidatos: [...this.players],
      nota: dos ? "Hay 2 espías: basta con acusar a uno. Si acusáis a un inocente, ganan los dos espías." : "",
      confirmar: n => `Acusar a ${n}`,
      alResolver: n => this.acusado(n),
      alVolver: this.segundosQuedan() > 0 ? () => this.volverAJugar() : null
    };
  },

  acusado(n) {
    if (!this.roles[n] || !this.roles[n].isSpy) {
      const dos = this.espias().length > 1;
      return this.terminar(true, `Habéis acusado a ${n}, que no era ${dos ? "espía" : "el espía"}. ${dos ? "Ganan los espías" : "Gana el espía"}.`);
    }
    // Antes de dar la victoria al grupo, el espía tiene la última oportunidad
    this.ult = { quien: n, origen: "acusado", paso: "puerta" };
    this.pintarUltima();
  },

  // El espía se delata y dice el lugar durante la partida
  declararEspia() {
    if (this.phase !== "play") return;
    window.sound.playClick();
    this.pararReloj();
    this.ult = { quien: null, origen: "declara", paso: "puerta" };
    this.pintarUltima();
  },

  pintarUltima() {
    this.setPhase("ultima");
    this.mostrar("voto");
    document.getElementById("spyfall-voto-main").innerHTML = this.html_ultima();
  },

  yaLoHaDicho() {
    window.sound.playSecret();
    this.ult.paso = "lugar";
    this.pintarUltima();
  },

  resolverUltima(acerto) {
    const u = this.ult;
    const dos = this.espias().length > 1;
    const quien = u && u.quien ? `${u.quien} era ${dos ? "uno de los espías" : "el espía"}` : "El espía ha dicho el lugar";
    if (acerto) {
      window.sound.playCorrect();
      return this.terminar(true, `${quien} y ha acertado el lugar: ${this.location.name}. ${dos ? "Ganan los espías" : "Gana el espía"}.`);
    }
    return this.terminar(false, `${quien} y no ha acertado el lugar. ${dos ? "Ganan los demás: han pillado a un espía" : "Gana el grupo"}.`);
  },

  html_ultima() {
    const u = this.ult, dos = this.espias().length > 1;
    if (u.paso === "lugar") {
      return `<div class="vt vt-puerta">
        <p class="stage-kicker">Última oportunidad</p>
        <p class="vt-texto">El lugar era</p>
        <h2 class="vt-gran">${this.location.emoji} ${escHtml(this.location.name)}</h2>
        <p class="vt-texto">¿Lo ha dicho bien el espía?</p>
        <div class="vt-dos">
          <button type="button" class="btn answer-yes vt-btn" onclick="Spyfall.resolverUltima(true)">Sí, acertó</button>
          <button type="button" class="btn answer-no vt-btn" onclick="Spyfall.resolverUltima(false)">No, falló</button>
        </div>
      </div>`;
    }
    const texto = u.origen === "acusado"
      ? `${escHtml(u.quien)} era ${dos ? "uno de los espías" : "el espía"}. Si dice el lugar, gana igualmente. Que lo diga en voz alta; todavía no se enseña.`
      : "Alguien se ha delatado y se la juega: el reloj está parado. Que diga el lugar en voz alta; todavía no se enseña.";
    return `<div class="vt vt-puerta">
      <p class="stage-kicker">Última oportunidad</p>
      <h2 class="vt-gran">Espía, di el lugar en voz alta</h2>
      <p class="vt-texto">${texto}</p>
      <button type="button" class="btn btn-primary vt-btn" onclick="Spyfall.yaLoHaDicho()">Ya lo ha dicho</button>
      ${u.origen === "declara" && this.segundosQuedan() > 0 ? `<button type="button" class="btn btn-secondary vt-btn" onclick="Spyfall.volverAJugar()">Mejor sigo jugando</button>` : ""}
    </div>`;
  },

  terminar(espiaGana, motivo) {
    this.ult = null;
    this.endGame(espiaGana, motivo);
  },

  endGame(espiaGana, motivo) {
    if (this.reloj) this.reloj.parar();
    this.setPhase("done");
    this.vot.e = null;
    document.getElementById("spyfall-voto-main").innerHTML = "";
    Saved.clear("spyfall");
    window.sound.playFanfare();
    this.mostrar("result");

    const locBox = document.getElementById("spyfall-res-loc");
    const spyBox = document.getElementById("spyfall-res-spy");
    const winBox = document.getElementById("spyfall-res-win");
    locBox.replaceChildren();
    spyBox.replaceChildren();
    winBox.replaceChildren();
    const spies = this.espias();
    document.getElementById("spyfall-res-spy-label").textContent = spies.length > 1 ? "Los espías eran" : "El espía era";
    document.getElementById("spyfall-res-why").textContent = motivo || "";
    // Los sellos caen después de la fanfarria, uno tras otro
    clearTimeout(this._stampTimer);
    this._stampTimer = setTimeout(() => {
      App.stamp(locBox, this.location.name, { tone: "ink" });
      this._stampTimer = setTimeout(() => {
        App.stamp(spyBox, spies.join(" y ") || "Nadie", { tone: "bad" });
        this._stampTimer = setTimeout(() => App.stamp(winBox,
          espiaGana ? (spies.length > 1 ? "Ganan los espías" : "Gana el espía") : "Gana el grupo", { tone: espiaGana ? "bad" : "ok" }), 450);
      }, 450);
    }, 700);
    this.ligaResult(!!espiaGana);
  },

  // Se apunta en Ganadores según quién haya ganado
  ligaResult(spyWon) {
    const spies = this.espias();
    if (spyWon) Liga.award("spyfall", spies, 3, `El espía se salió con la suya en ${this.location.name}`);
    else Liga.award("spyfall", this.players.filter(p => !spies.includes(p)), 1, `Pillado el espía en ${this.location.name}`);
  },

  // Partida a medias: siempre se vuelve a una puerta (carta tapada, reloj en pausa, «Móvil para…»),
  // nunca a un papel ni a un voto a medias
  snapshot() {
    if (!["reveal", "play", "vote", "ultima"].includes(this.phase)) return null;
    return { phase: this.phase, players: this.players, roles: this.roles, location: this.location,
             currentIndex: this.currentIndex, primero: this.primero, timerSeconds: this.phase === "reveal" ? this.timerSeconds : this.segundosQuedan(),
             voto: this.phase === "vote" ? this.vot.snapshot() : null,
             ult: this.phase === "ultima" && this.ult ? { quien: this.ult.quien, origen: this.ult.origen } : null };
  },

  restore(s) {
    ["players", "roles", "location", "currentIndex", "timerSeconds", "primero"].forEach(k => { this[k] = s[k]; });
    document.getElementById("spyfall-locs-aside").innerHTML = this.locItems();
    this.vot.e = null;
    this.ult = null;
    if (s.phase === "reveal") return this.showPlayerReveal();
    if (s.phase === "vote") {
      this.setPhase("vote");
      this.mostrar("voto");
      return this.vot.restore(s.voto);
    }
    if (s.phase === "ultima" && s.ult) {
      this.ult = { quien: s.ult.quien, origen: s.ult.origen, paso: "puerta" }; // el lugar no se enseña al retomar
      return this.pintarUltima();
    }
    this.startPlayPhase(true);
  }
};

// ==========================================
// 2. EL IMPOSTOR / UNDERCOVER
// ==========================================
const Undercover = {
  players: [],
  roles: {},
  currentIndex: 0,
  isCardRevealed: false,
  pair: null,
  activePlayers: [],
  phase: "setup", // setup | reveal | play | vote | done

  get vot() { return Votacion.i.undercover || Votacion.crear("undercover", () => this.cfgVoto()); },

  mostrar(cual) {
    ["setup", "reveal", "play", "voto", "result"].forEach(p => {
      document.getElementById(`undercover-${p}`).style.display = p === cual ? "block" : "none";
    });
  },

  init() {
    this.phase = "setup";
    if (this.reloj) this.reloj.parar();
    this.vot.e = null;
    VerRoles.cerrar(true);
    document.getElementById("undercover-res-body").innerHTML = "";
    document.getElementById("undercover-voto-main").innerHTML = "";
    const names = App.friends || [];
    const nInf = this.numInfiltrados();
    const mw = this.conMrWhite();
    document.getElementById("undercover-players").innerHTML =
      `Jugáis ${names.length}:<span class="fichas-lista">${names.map(n => App.ficha(n, { tam: "s" })).join("")}</span>${nInf === 2 ? "Dos infiltrados" : "Un infiltrado"}${mw ? " y Mr. White" : ""}.`;
    this.mostrar("setup");
  },

  // Mr. White solo con 5 o más: con menos, los civiles no tendrían margen
  conMrWhite() { return Ajustes.get("undercover", "mrwhite") !== "no" && (App.friends || []).length >= 5; },

  // Dos infiltrados solo si se ha pedido en Ajustes y los civiles siguen siendo mayoría:
  // 6 o más sin Mr. White, 7 o más con él
  numInfiltrados() {
    const minimo = Ajustes.get("undercover", "mrwhite") !== "no" ? 7 : 6;
    return Number(Ajustes.get("undercover", "infiltrados")) === 2 && (App.friends || []).length >= minimo ? 2 : 1;
  },

  alCambiarAjustes(key) {
    if (this.phase === "setup") this.init();
    if (key === "timer" && this.phase === "play") Reloj.opcional(this, "undercover", document.getElementById("undercover-reloj"), "Votad ya a quién echar", true);
  },

  startReveal() {
    window.sound.playClick();
    const includeMrWhite = this.conMrWhite();
    const nInf = this.numInfiltrados();
    this.pair = Memo.pick("undercover", GAMES_DATA.undercover.pairs, pr => pr.civ + "|" + pr.und);

    // Decidir al azar si la palabra A o B es de los civiles
    const civWord = Math.random() < 0.5 ? this.pair.civ : this.pair.und;
    const undWord = civWord === this.pair.civ ? this.pair.und : this.pair.civ;

    this.players = [...App.friends].sort(() => Math.random() - 0.5);
    this.activePlayers = [...this.players];
    this.roles = {};

    // Los primeros (barajados) son los infiltrados; el siguiente, Mr. White si se juega con él
    const mrWhiteIndex = includeMrWhite ? nInf : -1;

    this.players.forEach((p, idx) => {
      if (idx < nInf) {
        this.roles[p] = { type: "undercover", word: undWord };
      } else if (idx === mrWhiteIndex) {
        this.roles[p] = { type: "mrwhite", word: null };
      } else {
        this.roles[p] = { type: "civilian", word: civWord };
      }
    });

    // Orden de palabras: Mr. White nunca empieza (como en el juego original)
    this.order = App.shuffle([...this.players]);
    while (this.order.length > 1 && this.roles[this.order[0]].type === "mrwhite") this.order.push(this.order.shift());
    // El móvil se pasa en el orden de la mesa; los papeles ya se han sorteado
    this.players = [...App.friends].filter(p => this.roles[p]);
    this.currentIndex = 0;
    this.showPlayerReveal();
  },

  // Papel de un jugador: se escribe en pantalla solo cuando le toca verlo
  papelHtml(player) {
    const data = this.roles[player];
    if (data.type === "mrwhite") {
      return `
          <span class="stamp stamp--bad dossier-stamp">Mr. White</span>
          <span class="dossier-text">No tienes palabra. Escucha a los demás y hazte pasar por civil. Si te pillan, podrás adivinar la palabra.</span>
        `;
    }
    return `
          <span class="dossier-label">Tu palabra</span>
          <span class="dossier-place">${data.word}</span>
          <span class="dossier-text">Cuando te toque, di otra palabra que tenga que ver, sin delatarla.</span>
        `;
  },

  showPlayerReveal() {
    this.isCardRevealed = false;
    this.phase = "reveal";
    this.mostrar("reveal");

    const playerName = this.players[this.currentIndex];
    document.getElementById("undercover-player-turn").innerHTML = `<span class="gate-av">${App.ficha(playerName, { tam: "l", sinNombre: true })}</span><span class="gate-txt">Móvil para ${escHtml(playerName)}</span>`;

    const cardBox = document.getElementById("undercover-card-box");
    cardBox.className = "secret-card-container dossier";
    document.getElementById("undercover-word-content").innerHTML = ""; // la palabra anterior no se queda
    document.getElementById("undercover-hidden-state").style.display = "block";
    document.getElementById("undercover-shown-state").style.display = "none";
    document.getElementById("undercover-next-btn").style.display = "none";
  },

  toggleCard() {
    this.isCardRevealed = !this.isCardRevealed;
    const cardBox = document.getElementById("undercover-card-box");
    const hiddenState = document.getElementById("undercover-hidden-state");
    const shownState = document.getElementById("undercover-shown-state");
    const content = document.getElementById("undercover-word-content");
    const nextBtn = document.getElementById("undercover-next-btn");

    if (this.isCardRevealed) {
      window.sound.playSecret();
      if (navigator.vibrate) navigator.vibrate(50);
      const player = this.players[this.currentIndex];
      const data = this.roles[player];

      hiddenState.style.display = "none";
      shownState.style.display = "block";
      cardBox.className = data.type === "mrwhite" ? "secret-card-container dossier spy-revealed" : "secret-card-container dossier revealed";
      content.innerHTML = this.papelHtml(player);
      nextBtn.style.display = "block";
    } else {
      window.sound.playClick();
      cardBox.className = "secret-card-container dossier";
      content.innerHTML = "";
      hiddenState.style.display = "block";
      shownState.style.display = "none";
    }
  },

  nextPlayer() {
    window.sound.playClick();
    this.currentIndex++;
    document.getElementById("undercover-word-content").innerHTML = "";
    if (this.currentIndex < this.players.length) {
      this.showPlayerReveal();
    } else {
      this.startPlayPhase();
    }
  },

  // ---------- Ver roles (reparto y partida) ----------
  enCurso() { return this.phase === "reveal" || this.phase === "play"; },
  verRoles() {
    if (!this.enCurso()) return;
    if (this.isCardRevealed) this.toggleCard();
    const vivos = (App.friends || []).filter(n => this.activePlayers.includes(n));
    VerRoles.abrir("undercover", vivos.length ? vivos : this.activePlayers, n => this.papelHtml(n), { reloj: this.reloj });
  },

  // conservar: se vuelve de una votación cancelada y el reloj sigue como estaba
  startPlayPhase(conservar) {
    this.phase = "play";
    this.mostrar("play");

    // Orden de turno
    const orderEl = document.getElementById("undercover-turn-order");
    const order = (this.order || this.players).filter(p => this.activePlayers.includes(p));
    orderEl.innerHTML = order.map(p => `<li>${App.ficha(p, { tam: "s" })}</li>`).join("");

    if (conservar === true && this.reloj) {
      if (this._relojCorria) this.reloj.reanudar();
    } else {
      Reloj.opcional(this, "undercover", document.getElementById("undercover-reloj"), "Votad ya a quién echar", true);
    }
  },

  // ---------- Votación para echar a alguien ----------
  irAVotar() {
    if (this.phase !== "play") return;
    window.sound.playClick();
    this._relojCorria = !!(this.reloj && this.reloj.corriendo);
    if (this.reloj) this.reloj.pausar();
    this.phase = "vote";
    this.mostrar("voto");
    this.vot.abrir();
  },

  cfgVoto() {
    return {
      el: "undercover-voto-main",
      votantes: [...this.activePlayers], candidatos: [...this.activePlayers],
      nota: "",
      confirmar: n => `Echar a ${n}`,
      alResolver: n => this.eliminatePlayer(n),
      alVolver: () => { this.vot.e = null; this.startPlayPhase(true); }
    };
  },

  async eliminatePlayer(name) {
    window.sound.playClick();
    this.phase = "play"; // mientras se enseñan los avisos, lo guardado ya es la partida sin el echado
    const roleData = this.roles[name];
    this.activePlayers = this.activePlayers.filter(p => p !== name);

    let roleName = "Civil";
    if (roleData.type === "undercover") roleName = "Infiltrado";
    if (roleData.type === "mrwhite") roleName = "Mr. White";

    await Dialogo.aviso({
      sello: { texto: roleName, tono: roleData.type === "civilian" ? "ink" : "bad" },
      titulo: `${name} queda fuera`,
      texto: roleData.type === "civilian" ? "Era civil: habéis echado a uno de los vuestros."
        : roleData.type === "mrwhite" ? "Era Mr. White: no sabía la palabra."
        : "Era un infiltrado: tenía una palabra distinta.",
      boton: "Seguir"
    });

    // Mr. White pillado: tiene una oportunidad de adivinar la palabra de los civiles
    // (primero la puerta, y solo después se enseña la palabra)
    if (roleData.type === "mrwhite") {
      const civ = Object.values(this.roles).find(r => r.type === "civilian");
      await Dialogo.aviso({
        titulo: "Mr. White, última oportunidad",
        texto: "Di en voz alta la palabra de los civiles. Los demás, atentos. Cuando la haya dicho, toca el botón: todavía no se enseña.",
        boton: "Ya la ha dicho", arte: false
      });
      const guessed = await Dialogo.confirmar({
        titulo: "¿Ha acertado Mr. White?",
        texto: `La palabra de los civiles era «${civ ? civ.word : "?"}».`,
        si: "Sí, acertó", no: "No", arte: false
      });
      if (guessed) return this.endGame("¡Gana Mr. White!", `Ha adivinado la palabra sin saberla: «${civ.word}».`, "bad",
        this.players.filter(p => this.roles[p].type === "mrwhite"));
    }

    // Comprobar condiciones de victoria
    const impostores = this.activePlayers.filter(p => this.roles[p].type !== "civilian").length;
    const remainingCivilians = this.activePlayers.length - impostores;

    if (!impostores) {
      this.endGame("¡Ganan los civiles!", "Habéis descubierto a todos los impostores.", "ok");
    } else if (remainingCivilians <= impostores) {
      this.endGame("¡Ganan los impostores!", "Ya hay tantos impostores como civiles.", "bad");
    } else {
      this.startPlayPhase();
    }
  },

  endGame(title, desc, tone, ganadores) {
    this.phase = "done";
    if (this.reloj) this.reloj.parar();
    this.vot.e = null;
    Saved.clear("undercover");
    window.sound.playFanfare();
    this.mostrar("result");

    document.getElementById("undercover-res-title").textContent = title;
    const label = { civilian: "Civil", undercover: "Infiltrado", mrwhite: "Mr. White" };
    document.getElementById("undercover-res-body").innerHTML = `
      <p class="stage-note">${desc}</p>
      <ul class="role-list">
        ${this.players.map(p => `<li class="${this.roles[p].type}${this.activePlayers.includes(p) ? "" : " out"}">
          <span class="role-name">${App.ficha(p, { tam: "s" })}</span><span class="role-type">${label[this.roles[p].type]}</span>
          <span class="role-word">${this.roles[p].word || "sin palabra"}</span></li>`).join("")}
      </ul>`;
    const stampBox = document.getElementById("undercover-res-stamp");
    stampBox.replaceChildren();
    clearTimeout(this._stampTimer);
    this._stampTimer = setTimeout(() => App.stamp(stampBox, tone === "ok" ? "Civiles" : "Impostores", { tone: tone || "ink" }), 700);
    const civiles = this.players.filter(p => this.roles[p].type === "civilian");
    if (tone === "ok") Liga.award("undercover", civiles, 1, "Ganan los civiles");
    else Liga.award("undercover", ganadores || this.players.filter(p => !civiles.includes(p)), 3, title.replace(/[¡!]/g, ""));
  },

  // Partida a medias: nunca se guarda ni se retoma un papel o un voto a medias
  snapshot() {
    if (!["reveal", "play", "vote"].includes(this.phase)) return null;
    return { phase: this.phase, players: this.players, roles: this.roles, pair: this.pair,
             activePlayers: this.activePlayers, currentIndex: this.currentIndex, order: this.order,
             voto: this.phase === "vote" ? this.vot.snapshot() : null };
  },

  restore(s) {
    ["players", "roles", "pair", "activePlayers", "currentIndex", "order"].forEach(k => { this[k] = s[k]; });
    this.vot.e = null;
    if (this.reloj) { this.reloj.parar(); this.reloj = null; } // el reloj de otra partida no se hereda
    if (s.phase === "reveal") return this.showPlayerReveal();
    if (s.phase === "vote") {
      this.phase = "vote";
      this.mostrar("voto");
      return this.vot.restore(s.voto);
    }
    this.startPlayPhase();
  }
};

// ==========================================
// 3. WAVELENGTH (LONGITUD DE ONDA)
// ==========================================
const Wavelength = {
  TEAM_NAMES: { a: "Equipo azul", b: "Equipo naranja" },
  mode: "coop",            // "coop" (un equipo) | "teams" (dos equipos enfrentados)
  score: 0,                // modo un equipo
  teamScores: { a: 0, b: 0 },
  teams: { a: [], b: [] },
  activeTeam: "a",
  teamTurn: { a: 0, b: 0 },
  psychicIndex: 0,
  phase: "start",          // start | play | result
  currentSpectrum: null,
  psychicName: "",
  targetPos: 50,
  guessPos: 50,
  lastPts: 0,
  curtainOpen: false,
  peeked: false,           // el psíquico ya ha mirado la diana esta ronda
  moved: false,            // el equipo ya ha movido la aguja
  winner: null,
  apostando: false,        // por equipos: la aguja está fijada y el equipo rival apuesta izquierda o derecha
  apuesta: null,           // "izq" | "der" | null (sin apuesta)
  rivalPt: 0,              // punto ganado por el equipo rival con su apuesta
  feed: [],                // registro de lo que va pasando (como un chat pequeño)
  ronda: 0,

  get WIN() { return Ajustes.get("wavelength", "win"); },

  quien(t) { return t === "coop" ? "el grupo" : `el ${this.TEAM_NAMES[t].toLowerCase()}`; },

  // Apunta una línea en el registro
  log(txt, tipo, extra) {
    if (!Array.isArray(this.feed)) this.feed = [];
    this.feed.push(Object.assign({ t: Date.now(), txt, tipo: tipo || "" }, extra || {}));
    if (this.feed.length > 40) this.feed = this.feed.slice(-40);
    this.renderFeed();
  },

  renderFeed() {
    if (!Array.isArray(this.feed)) this.feed = [];
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    const hora = t => new Date(t).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    const html = this.feed.slice(-14).map(e =>
      `<li class="wf${e.tipo ? " wf-" + e.tipo : ""}"><span class="wf-txt">${esc(e.txt)}</span><time class="wf-t">${hora(e.t)}</time></li>`).join("");
    ["setup", "play", "result"].forEach(k => {
      const ol = document.getElementById(`wave-feed-${k}`);
      if (!ol) return;
      ol.innerHTML = html;
      ol.parentElement.hidden = !this.feed.length;
      ol.scrollTop = ol.scrollHeight;
    });
  },

  show(id) {
    ["start", "play", "result"].forEach(p => {
      document.getElementById(`wavelength-${p === "start" ? "setup" : p}`).style.display = p === id ? "block" : "none";
    });
    this.phase = id;
  },

  init() {
    this.mode = Ajustes.get("wavelength", "mode");
    this.syncTeams();
    this.show("start");
    this.renderStart();
  },

  // Reparte a los amigos en dos equipos, alternando
  makeTeams() {
    this.teams = { a: [], b: [] };
    App.friends.forEach((p, i) => this.teams[i % 2 ? "b" : "a"].push(p));
  },

  // Mantiene los equipos al día si se añaden o quitan jugadores
  syncTeams() {
    const all = App.friends;
    if (!this.teams.a.length && !this.teams.b.length) return this.makeTeams();
    ["a", "b"].forEach(t => { this.teams[t] = this.teams[t].filter(n => all.includes(n)); });
    all.forEach(n => {
      if (!this.teams.a.includes(n) && !this.teams.b.includes(n)) (this.teams.a.length <= this.teams.b.length ? this.teams.a : this.teams.b).push(n);
    });
  },

  alCambiarJugadores() { this.syncTeams(); if (this.phase === "start") this.renderStart(); },

  alCambiarAjustes(key, value) {
    if (key === "mode") { this.mode = value; this.resetScore(true); this.log(value === "teams" ? "Ahora jugáis en dos equipos. Marcador a cero." : "Ahora jugáis en un solo equipo. Marcador a cero."); App.comprobarMinimo("wavelength"); }
    if (key === "win") this.renderAll();
    if (key === "timer" && this.phase === "play") this.prepararReloj();
  },

  moveMember(name) {
    window.sound.playClick();
    const from = this.teams.a.includes(name) ? "a" : "b";
    const to = from === "a" ? "b" : "a";
    if (this.teams[from].length <= 1) {
      Dialogo.aviso({ titulo: "Cada equipo necesita a alguien", texto: "Pasa primero a otra persona al otro equipo.", arte: false });
      return;
    }
    this.teams[from] = this.teams[from].filter(n => n !== name);
    this.teams[to].push(name);
    this.log(`${name} pasa al ${this.TEAM_NAMES[to].toLowerCase()}`);
    this.renderStart();
    App.persist();
  },

  setMode(m) {
    if (m === this.mode) return;
    window.sound.playClick();
    Ajustes.set("wavelength", "mode", m);
  },

  resetScore(silent) {
    if (!silent) window.sound.playClick();
    this.score = 0;
    this.teamScores = { a: 0, b: 0 };
    this.teamTurn = { a: 0, b: 0 };
    this.activeTeam = "a";
    this.psychicIndex = 0;
    this.winner = null;
    this.syncTeams();
    Saved.clear("wavelength");
    if (!silent) this.log("Marcador a cero");
    this.renderStart();
  },

  // Marcador con + y −: sirve para corregir a mano. Nunca baja de 0 y no declara ganador.
  ajustar(t, d) {
    window.sound.playTick();
    const antes = t === "coop" ? this.score : this.teamScores[t];
    if (t === "coop") this.score = Math.max(0, this.score + d);
    else this.teamScores[t] = Math.max(0, this.teamScores[t] + d);
    const ahora = t === "coop" ? this.score : this.teamScores[t];
    if (ahora !== antes) {
      // Varios toques seguidos al mismo marcador se juntan en una sola línea
      const last = this.feed[this.feed.length - 1];
      const junta = last && last.manual === t && Date.now() - last.t < 20000;
      const total = (junta ? last.d : 0) + (ahora - antes);
      if (junta) this.feed.pop();
      if (total) this.log(`Marcador cambiado a mano: ${total > 0 ? "+" : "−"}${Math.abs(total)} para ${this.quien(t)} (ahora ${ahora})`, "mano", { manual: t, d: total });
      else this.renderFeed();
    }
    this.renderAll();
    App.persist();
  },

  marcadorHTML() {
    const btns = (t, v, nom, cls) => `
      <div class="marca ${cls}">
        <button type="button" class="icon-btn" aria-label="Restar un punto a ${nom}" onclick="Wavelength.ajustar('${t}', -1)">−</button>
        <span class="marca-txt"><span class="marca-nom">${nom}</span><span class="marca-pts">${v}</span></span>
        <button type="button" class="icon-btn" aria-label="Sumar un punto a ${nom}" onclick="Wavelength.ajustar('${t}', 1)">+</button>
      </div>`;
    if (this.mode !== "teams") return btns("coop", this.score, "Puntos del grupo", "a");
    return btns("a", this.teamScores.a, "Azul", "a" + (this.activeTeam === "a" ? " activa" : "")) +
           btns("b", this.teamScores.b, "Naranja", "b" + (this.activeTeam === "b" ? " activa" : ""));
  },

  renderAll() {
    ["setup", "play", "result"].forEach(k => {
      const el = document.getElementById(`wave-marcador-${k}`);
      if (el) el.innerHTML = this.marcadorHTML();
    });
    this.renderFeed();
    const goal = document.getElementById("wave-goal");
    if (goal) goal.textContent = this.mode === "teams" ? `Gana el primer equipo que llegue a ${this.WIN} puntos.` : "Sumad todos los puntos que podáis.";
  },

  renderStart() {
    document.querySelectorAll("#wavelength-setup [data-mode]").forEach(b => b.classList.toggle("on", b.dataset.mode === this.mode));
    const teams = this.mode === "teams";
    document.getElementById("wave-mode-hint").textContent = teams
      ? "Cada ronda juega un equipo, por turnos. El psíquico va rotando dentro de cada equipo."
      : "Todos juntos contra el dial: el psíquico va rotando y sumáis como un solo equipo.";
    document.getElementById("wave-teams-edit").style.display = teams ? "" : "none";
    const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    ["a", "b"].forEach(t => {
      document.getElementById(`wave-members-${t}`).innerHTML = this.teams[t].map(n =>
        `<button type="button" class="wave-chip ${t}" onclick='Wavelength.moveMember(${JSON.stringify(n)})'>${App.ficha(n, { tam: "s" })}</button>`).join("");
    });
    document.getElementById("wave-start-btn").textContent = teams
      ? `Empezar ronda del ${this.TEAM_NAMES[this.activeTeam].toLowerCase()}`
      : "Empezar ronda";
    this.renderAll();
  },

  toSetup() { window.sound.playClick(); if (this.winner) this.resetScore(true); this.show("start"); this.renderStart(); },

  // Compatibilidad con llamadas antiguas
  updateScoreDisplay() { this.renderStart(); },

  newRound() {
    window.sound.playClick();
    this.currentSpectrum = Memo.pick("wavelength", GAMES_DATA.wavelength.spectra, s => s.left + "|" + s.right);
    this.targetPos = Math.floor(Math.random() * 76) + 12;   // diana entre el 12 y el 88
    this.guessPos = 50;
    this.peeked = false;
    this.moved = false;
    this.apostando = false;
    this.apuesta = null;
    this.rivalPt = 0;
    if (this.mode === "teams") {
      const team = this.teams[this.activeTeam];
      this.psychicName = team.length ? team[this.teamTurn[this.activeTeam] % team.length] : "";
      this.teamTurn[this.activeTeam]++;
    } else {
      this.psychicName = App.friends[this.psychicIndex % App.friends.length];
      this.psychicIndex++;
    }
    this.ronda = (this.ronda || 0) + 1;
    const eq = this.mode === "teams" ? ` (${this.TEAM_NAMES[this.activeTeam].toLowerCase()})` : "";
    this.log(`Ronda ${this.ronda}: psíquico ${this.psychicName}${eq} · ${this.currentSpectrum.left} ↔ ${this.currentSpectrum.right}`, "ronda");
    this.showPlay();
  },

  // Carta nueva de extremos (la diana no se mueve)
  nuevasPistas() {
    window.sound.playClick();
    const viejo = this.currentSpectrum;
    let s = viejo;
    for (let i = 0; i < 6 && (!s || (viejo && s.left === viejo.left && s.right === viejo.right)); i++) {
      s = Memo.pick("wavelength", GAMES_DATA.wavelength.spectra, x => x.left + "|" + x.right);
    }
    this.currentSpectrum = s;
    document.getElementById("wave-play-left").textContent = s.left;
    document.getElementById("wave-play-right").textContent = s.right;
    const ends = document.querySelector("#wavelength-play .dial-ends");
    if (ends) { ends.classList.remove("cambia"); void ends.offsetWidth; ends.classList.add("cambia"); }
    this.log(`Pistas nuevas: ${s.left} ↔ ${s.right}`, "pistas");
    App.persist();
  },

  // Diana nueva: se tapa y el psíquico tiene que volver a mirar
  girarRuleta() {
    window.sound.playSecret();
    const viejo = this.targetPos;
    let p = viejo;
    for (let i = 0; i < 10 && Math.abs(p - viejo) < 15; i++) p = Math.floor(Math.random() * 76) + 12;
    this.targetPos = p;
    this.peeked = false;
    this.curtainOpen = false;
    const box = document.querySelector("#wavelength-play .wave-dial-box");
    if (box) { box.classList.remove("girando"); void box.offsetWidth; box.classList.add("girando"); }
    this.prepararReloj();
    this.drawPlay();
    this.log("Se giró la ruleta: hay diana nueva y está tapada", "ruleta");
    App.persist();
  },

  // La ronda siempre se abre con la cortinilla cerrada (también al retomar)
  showPlay() {
    this.show("play");
    this.curtainOpen = false;
    const team = this.mode === "teams" ? ` · ${this.TEAM_NAMES[this.activeTeam].toLowerCase()}` : "";
    const tag = document.getElementById("wave-turn-tag");
    tag.innerHTML = `Psíquico: ${this.psychicName ? App.ficha(this.psychicName, { tam: "s" }) : ""}${team}`;
    tag.className = "tag" + (this.mode === "teams" ? " team-" + (this.activeTeam === "a" ? "blue" : "orange") : "");
    document.getElementById("wave-play-left").textContent = this.currentSpectrum.left;
    document.getElementById("wave-play-right").textContent = this.currentSpectrum.right;
    document.getElementById("wave-slider").value = this.guessPos;
    this.bindDrag();
    this.prepararReloj();
    this.renderAll();
    this.drawPlay();
  },

  prepararReloj() {
    const secs = Ajustes.get("wavelength", "timer");
    const box = document.getElementById("wave-reloj");
    box.hidden = !secs;
    if (!secs) { if (this.reloj) this.reloj.parar(); return; }
    if (!this.reloj) this.reloj = new Reloj({ el: box, onEnd: () => { this.log("Se acabó el tiempo"); Dialogo.nota({ titulo: "Se acabó el tiempo", texto: "Fijad la aguja ya", sello: "!" }); } });
    this.reloj.iniciar(secs, true);
  },

  toggleCurtain(force) {
    const open = typeof force === "boolean" ? force : !this.curtainOpen;
    if (open === this.curtainOpen) return;
    window.sound[open ? "playSecret" : "playClick"]();
    this.curtainOpen = open;
    if (open && !this.peeked) this.log(`${this.psychicName || "El psíquico"} ha mirado la diana`, "mira");
    if (open) this.peeked = true;
    // Al tapar la diana por primera vez empieza el debate (y el reloj, si lo hay)
    if (!open && this.peeked && this.reloj && !this.reloj.corriendo && this.reloj.restante() === this.reloj.total) this.reloj.reanudar();
    this.drawPlay();
  },

  rival() { return this.activeTeam === "a" ? "b" : "a"; },

  drawPlay() {
    const open = this.curtainOpen && !this.apostando;
    const ap = !!this.apostando;
    // Mientras apuesta el rival, la aguja queda fija y solo se ven sus botones
    const toggle = (id, show) => { const e = document.getElementById(id); if (e) e.hidden = !show; };
    toggle("wave-apuesta", ap);
    toggle("wave-lock-btn", !ap);
    toggle("wave-curtain-btn", !ap);
    toggle("wave-curtain-help", !ap);
    const tools = document.querySelector("#wavelength-play .wave-tools");
    if (tools) tools.hidden = ap;
    const slider = document.getElementById("wave-slider");
    if (slider) slider.disabled = ap;
    if (ap) {
      const rv = this.TEAM_NAMES[this.rival()].toLowerCase();
      document.getElementById("wave-apuesta-q").textContent = `Apuesta del ${rv}: ¿la diana está a la izquierda o a la derecha de la aguja?`;
      document.getElementById("wave-apuesta-izq").textContent = this.currentSpectrum ? `hacia «${this.currentSpectrum.left}»` : "";
      document.getElementById("wave-apuesta-der").textContent = this.currentSpectrum ? `hacia «${this.currentSpectrum.right}»` : "";
    }
    document.getElementById("wave-curtain").classList.toggle("open", open);
    const btn = document.getElementById("wave-curtain-btn");
    btn.textContent = open ? "Tapar la diana" : "Ver la diana · solo el psíquico";
    btn.classList.toggle("is-open", open);
    btn.setAttribute("aria-pressed", String(open));
    document.getElementById("wave-step").textContent = ap
      ? `4 · Apuesta el ${this.TEAM_NAMES[this.rival()].toLowerCase()}: 1 punto si acierta el lado`
      : open
      ? "Solo el psíquico mira. Pensad la pista y tapadla."
      : !this.peeked ? "1 · El psíquico abre la cortinilla y mira la diana"
      : !this.moved ? "2 · Pista dicha: el equipo mueve la aguja"
      : "3 · Cuando estéis de acuerdo, fijad la aguja";
    // Debajo el dial con la diana; encima la cortinilla; arriba del todo la aguja, siempre visible
    WaveDial.render(document.getElementById("wave-dial-play"), { target: this.targetPos, showTarget: true });
    WaveDial.render(document.getElementById("wave-dial-needle"), { guess: this.guessPos, showNeedle: true, onlyNeedle: true });
  },

  // Compatibilidad: pantallas antiguas
  passToTeam() { this.showPlay(); },
  openPsychic() { this.toggleCurtain(true); },
  showPsychic() { this.showPlay(); },

  updateGuess(val) {
    if (this.apostando) {   // la aguja ya está fijada
      const sl = document.getElementById("wave-slider");
      if (sl) sl.value = this.guessPos;
      return;
    }
    this.guessPos = Math.max(0, Math.min(100, parseInt(val, 10) || 0));
    if (!this.moved) { this.moved = true; }
    if (this.curtainOpen) this.toggleCurtain(false);   // si alguien mueve la aguja, la diana se tapa
    else this.drawPlay();
  },

  // Arrastrar la aguja directamente sobre el dial (además del deslizador)
  bindDrag() {
    if (this._dragBound) return;
    this._dragBound = true;
    const svg = document.getElementById("wave-dial-needle");
    const slider = document.getElementById("wave-slider");
    let dragging = false;
    const move = (e) => {
      const p = WaveDial.posFromEvent(svg, e);
      slider.value = p;
      this.updateGuess(p);
    };
    svg.addEventListener("pointerdown", (e) => {
      dragging = true;
      try { svg.setPointerCapture(e.pointerId); } catch (_) {}
      move(e);
      e.preventDefault();
    });
    svg.addEventListener("pointermove", (e) => { if (dragging) move(e); });
    const stop = () => { dragging = false; App.persist(); };
    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointercancel", stop);
  },

  // Puntos según la distancia a la diana
  pointsFor(guess, target) {
    const diff = Math.abs(guess - target);
    for (const b of WAVE_BANDS) if (diff <= b.d) return b.pts;
    return 0;
  },

  lockGuess() {
    if (this.reloj) this.reloj.parar();
    // Por equipos, antes de destapar apuesta el equipo rival (regla del juego original)
    if (this.mode === "teams" && !this.apostando) {
      window.sound.playClick();
      this.curtainOpen = false;
      this.apostando = true;
      this.apuesta = null;
      this.log(`Aguja fijada. Apuesta el ${this.TEAM_NAMES[this.rival()].toLowerCase()}`, "apuesta");
      this.drawPlay();
      App.persist();
      return;
    }
    this.lastPts = this.pointsFor(this.guessPos, this.targetPos);
    this.finishRound();
  },

  // El equipo rival apuesta si la diana queda a la izquierda o a la derecha de la aguja
  apostar(lado) {
    if (!this.apostando) return;
    this.apuesta = lado === "izq" || lado === "der" ? lado : null;
    this.apostando = false;
    this.lastPts = this.pointsFor(this.guessPos, this.targetPos);
    this.finishRound();
  },

  // 1 punto si acierta el lado; nada si el equipo de turno clavó la diana (4 puntos). Sin DOM, para probarlo.
  puntoApuesta(apuesta, guess, target, pts) {
    if (!apuesta || pts >= 4 || guess === target) return 0;
    return (apuesta === "izq" && target < guess) || (apuesta === "der" && target > guess) ? 1 : 0;
  },
  revealResult() { this.lockGuess(); },

  finishRound() {
    const pts = this.lastPts;
    const sounds = { 4: "playFanfare", 3: "playCorrect", 2: "playCorrect", 0: "playBuzzer" };
    window.sound[sounds[pts]]();
    const texts = {
      4: ["¡4 puntos!", "En el centro exacto. Telepatía absoluta."],
      3: ["3 puntos", "Casi perfecto: muy bien calibrado."],
      2: ["2 puntos", "Bastante cerca de la diana."],
      0: ["0 puntos", "Demasiado lejos de la longitud de onda."]
    };
    const extra = document.getElementById("wave-res-extra");
    const nextBtn = document.getElementById("wave-next-btn");
    if (this.mode === "teams") {
      const me = this.activeTeam, other = me === "a" ? "b" : "a";
      this.teamScores[me] += pts;
      this.rivalPt = this.puntoApuesta(this.apuesta, this.guessPos, this.targetPos, pts);
      this.teamScores[other] += this.rivalPt;
      const a = this.teamScores.a, b = this.teamScores.b;
      this.winner = (a >= this.WIN || b >= this.WIN) && a !== b ? (a > b ? "a" : "b") : null;
      const rv = this.TEAM_NAMES[other].toLowerCase();
      const ladoTxt = { izq: "a la izquierda", der: "a la derecha" }[this.apuesta];
      const apuestaTxt = !this.apuesta ? `El ${rv} no apostó.`
        : pts >= 4 ? `El ${rv} apostó ${ladoTxt}, pero la diana estaba clavada: no suma.`
        : this.rivalPt ? `El ${rv} apostó ${ladoTxt} y acierta: +1.`
        : `El ${rv} apostó ${ladoTxt} y falla.`;
      extra.style.display = "block";
      extra.textContent = this.winner ? `${apuestaTxt} ¡Gana el ${this.TEAM_NAMES[this.winner].toLowerCase()} ${a} a ${b}!` : apuestaTxt;
      if (this.winner) Liga.award("wavelength", this.teams[this.winner], 2, `Gana el ${this.TEAM_NAMES[this.winner].toLowerCase()} ${a}-${b}`);
      this.log(pts ? `${this.TEAM_NAMES[me]} gana ${pts} ${pts === 1 ? "punto" : "puntos"} (va con ${this.teamScores[me]})` : `${this.TEAM_NAMES[me]} no suma esta ronda`, pts ? "puntos" : "");
      if (this.apuesta) this.log(this.rivalPt ? `${this.TEAM_NAMES[other]} acierta la apuesta: +1 (va con ${this.teamScores[other]})` : `${this.TEAM_NAMES[other]} no suma con su apuesta`, this.rivalPt ? "puntos" : "");
      if (this.winner) this.log(`¡Gana el ${this.TEAM_NAMES[this.winner].toLowerCase()} ${a} a ${b}!`, "gana");
      this.activeTeam = other;
      nextBtn.textContent = this.winner ? "Nueva partida" : `Siguiente: ${this.TEAM_NAMES[this.activeTeam].toLowerCase()}`;
    } else {
      this.score += pts;
      this.log(pts ? `El grupo suma ${pts} ${pts === 1 ? "punto" : "puntos"} (total ${this.score})` : "El grupo no suma esta ronda", pts ? "puntos" : "");
      extra.style.display = "none";
      nextBtn.textContent = "Siguiente ronda";
    }

    this.show("result");
    document.getElementById("wave-res-title").textContent = texts[pts][0];
    document.getElementById("wave-res-desc").textContent = texts[pts][1];
    document.getElementById("wave-res-left").textContent = this.currentSpectrum.left;
    document.getElementById("wave-res-right").textContent = this.currentSpectrum.right;
    this.renderAll();
    const ptsBox = document.getElementById("wave-res-pts");
    ptsBox.replaceChildren();
    clearTimeout(this._stampTimer);
    this._stampTimer = setTimeout(() => {
      App.stamp(ptsBox, this.winner ? `¡Gana el ${this.TEAM_NAMES[this.winner].toLowerCase()}!` : `+${pts}`,
        { tone: this.winner || pts >= 3 ? "ok" : pts > 0 ? "ink" : "bad" });
    }, 450);
    WaveDial.render(document.getElementById("wave-dial-result"), {
      target: this.targetPos, guess: this.guessPos, showTarget: true, showNeedle: true, reveal: true
    });
  },

  nextRound() {
    if (this.winner) { this.resetScore(); this.show("start"); return; }
    this.newRound();
  },

  fresh() { this.feed = []; this.ronda = 0; this.resetScore(true); },

  // ---- Partida a medias ----
  snapshot() {
    const anyScore = this.score || this.teamScores.a || this.teamScores.b;
    if (this.phase === "start" && !anyScore) return null;
    if (this.winner) return null;
    const s = {};
    ["mode", "score", "teamScores", "teams", "activeTeam", "teamTurn", "psychicIndex", "phase",
     "currentSpectrum", "psychicName", "targetPos", "guessPos", "lastPts", "peeked", "moved", "ronda", "apostando"].forEach(k => s[k] = this[k]);
    s.feed = (this.feed || []).slice(-30);
    return s;
  },

  restore(s) {
    Object.assign(this, s);
    if (!Array.isArray(this.feed)) this.feed = [];
    this.winner = null;
    this.apostando = !!s.apostando && this.mode === "teams";
    this.apuesta = null;
    this.syncTeams();
    // Fases antiguas (psíquico, equipo, robo) y la nueva vuelven al tablero con la diana tapada
    if (["play", "psychic", "team", "steal"].includes(s.phase) && this.currentSpectrum) return this.showPlay();
    this.show("start");
    this.renderStart();
  }
};

// Franjas de puntuación (distancia máxima a la diana → puntos). Las usan el dial y el recuento.
const WAVE_BANDS = [{ d: 3, pts: 4 }, { d: 9, pts: 3 }, { d: 17, pts: 2 }];

// Dial semicircular en SVG para Wavelength
const WaveDial = {
  CX: 100, CY: 104, R: 94,

  pt(p, r) {
    const a = Math.PI * (1 - p / 100);
    return [(this.CX + r * Math.cos(a)).toFixed(2), (this.CY - r * Math.sin(a)).toFixed(2)];
  },

  wedge(a, b, r, cls) {
    a = Math.max(0, a); b = Math.min(100, b);
    if (b <= a) return "";
    const [x1, y1] = this.pt(a, r);
    const [x2, y2] = this.pt(b, r);
    return `<path class="${cls}" d="M${this.CX} ${this.CY} L${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2} Z"/>`;
  },

  label(a, b, txt) {
    const lo = Math.max(0, a), hi = Math.min(100, b);
    if (hi - lo < 4) return "";
    const [x, y] = this.pt((lo + hi) / 2, this.R * 0.8);
    return `<text class="wd-num" x="${x}" y="${y}">${txt}</text>`;
  },

  render(svg, { target = 50, guess = 50, showTarget = false, showNeedle = false, reveal = false, onlyNeedle = false } = {}) {
    if (!svg) return;
    const R = this.R;
    let s = onlyNeedle ? `<path d="M${this.CX - R} ${this.CY} A${R} ${R} 0 0 1 ${this.CX + R} ${this.CY} Z" fill="transparent"/>` : this.wedge(0, 100, R, "wd-face");
    if (onlyNeedle) showTarget = false;

    if (showTarget) {
      const [b4, b3, b2] = WAVE_BANDS.map(b => b.d);
      let bands = "";
      bands += this.wedge(target - b2, target - b3, R, "wd-band b2") + this.wedge(target + b3, target + b2, R, "wd-band b2");
      bands += this.wedge(target - b3, target - b4, R, "wd-band b3") + this.wedge(target + b4, target + b3, R, "wd-band b3");
      bands += this.wedge(target - b4, target + b4, R, "wd-band b4");
      bands += this.label(target - b2, target - b3, "2") + this.label(target + b3, target + b2, "2");
      bands += this.label(target - b3, target - b4, "3") + this.label(target + b4, target + b3, "3");
      bands += this.label(target - b4, target + b4, "4");
      s += `<g class="wd-bands${reveal ? " reveal" : ""}">${bands}</g>`;
    }

    // Marcas del borde
    for (let p = 0; p <= 100 && !onlyNeedle; p += 5) {
      const [x1, y1] = this.pt(p, R - (p % 25 === 0 ? 9 : 5));
      const [x2, y2] = this.pt(p, R - 1);
      s += `<line class="wd-tick" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
    if (!onlyNeedle) s += `<path class="wd-rim" d="M${this.CX - R} ${this.CY} A${R} ${R} 0 0 1 ${this.CX + R} ${this.CY}"/>`;

    if (showNeedle) {
      const deg = (guess / 100) * 180 - 90;
      s += `<g class="wd-needle" transform="rotate(${deg.toFixed(2)} ${this.CX} ${this.CY})">
              <line x1="${this.CX}" y1="${this.CY}" x2="${this.CX}" y2="${this.CY - R + 10}"/>
              <circle class="wd-tip" cx="${this.CX}" cy="${this.CY - R + 10}" r="4.5"/>
            </g>`;
    }
    s += `<circle class="wd-hub" cx="${this.CX}" cy="${this.CY}" r="9"/>`;
    svg.innerHTML = s;
  },

  posFromEvent(svg, e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const m = svg.getScreenCTM();
    if (!m) return 50;
    const loc = pt.matrixTransform(m.inverse());
    const dx = loc.x - this.CX, dy = this.CY - loc.y;
    if (dy <= 0) return dx < 0 ? 0 : 100;
    const p = 100 * (1 - Math.atan2(dy, dx) / Math.PI);
    return Math.round(Math.max(0, Math.min(100, p)));
  }
};

// ==========================================
// 4. TIME'S UP! / MONIKERS
// ==========================================
const TimesUp = {
  NAMES: { a: "Equipo azul", b: "Equipo naranja" },
  ROUNDS: { 1: "Ronda 1 · Describir", 2: "Ronda 2 · Una palabra", 3: "Ronda 3 · Mímica" },
  scores: { a: 0, b: 0 },
  activeTeam: "a",
  round: 1,
  fullDeck: [],
  currentDeck: [],     // cartas que quedan por acertar en esta ronda (sin las apartadas)
  pile: [],            // pasadas en este turno
  hits: [],            // acertadas en este turno
  currentWord: null,
  phase: "setup",      // setup | gate | turn | review | over

  esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); },
  get maxPases() { return Ajustes.get("timesup", "pases"); },

  init() {
    this.phase = "setup";
    this.scores = { a: 0, b: 0 };
    this.showOnly("setup");
    this.renderSetup();
  },

  showOnly(which) {
    document.getElementById("timesup-setup").style.display = which === "setup" ? "block" : "none";
    document.getElementById("timesup-play").style.display = which === "turn" ? "block" : "none";
    document.getElementById("timesup-intermission").style.display = which === "review" ? "block" : "none";
    document.getElementById("timesup-gate").style.display = which === "gate" ? "block" : "none";
  },

  // Se juega por equipos, sin nombres: los equipos se hacen en la mesa
  alCambiarAjustes(key) {
    if (this.phase === "turn" && key === "pases") this.renderTurn();
  },

  ajustar(t, d) {
    window.sound.playTick();
    this.scores[t] = Math.max(0, this.scores[t] + d);
    this.renderScores();
    App.persist();
  },

  marcadorHTML(editable) {
    return ["a", "b"].map(t => `
      <div class="marca ${t}${this.phase !== "setup" && this.activeTeam === t ? " activa" : ""}">
        ${editable ? `<button type="button" class="icon-btn" aria-label="Restar un punto" onclick="TimesUp.ajustar('${t}', -1)">−</button>` : "<span></span>"}
        <span class="marca-txt"><span class="marca-nom">${t === "a" ? "Azul" : "Naranja"}</span><span class="marca-pts">${this.scores[t]}</span></span>
        ${editable ? `<button type="button" class="icon-btn" aria-label="Sumar un punto" onclick="TimesUp.ajustar('${t}', 1)">+</button>` : "<span></span>"}
      </div>`).join("");
  },
  renderScores() {
    const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
    set("tu-marcador-review", this.marcadorHTML(true));
    set("tu-scores-play", this.marcadorHTML(false));
    set("tu-marcador-gate", this.marcadorHTML(false));
  },
  updateScores() { this.renderScores(); },

  renderSetup() {
    if (window.Fila) Fila.cerrar();
    this.renderScores();
  },

  // El mazo de la partida: la misma cantidad de sitios, cosas, personajes y películas (las que sobran, al azar),
  // y primero las que aún no han salido en este móvil
  repartir(n) {
    const C = window.TIMESUP_CARTAS;
    if (!C) return Memo.order("timesup", GAMES_DATA.timesup.deck, w => w).slice(0, n);
    const cats = App.shuffle(C.CATS.slice()), base = Math.floor(n / cats.length), resto = n % cats.length;
    const mazo = [];
    cats.forEach((c, i) => mazo.push(...Memo.order("timesup", C[c], w => w).slice(0, base + (i < resto ? 1 : 0))));
    return mazo;
  },
  // «Sitio», «Cosa», «Personaje» o «Película»: ayuda a quien describe a no confundir, por ejemplo, la película con el personaje
  etiqueta(w) {
    const C = window.TIMESUP_CARTAS;
    if (!C) return "";
    if (!this._cat) { this._cat = new Map(); C.CATS.forEach(c => C[c].forEach(x => this._cat.set(x, C.ETIQUETAS[c]))); }
    return this._cat.get(w) || "";
  },

  startGame() {
    window.sound.playClick();
    this.fullDeck = this.repartir(Ajustes.get("timesup", "deck"));
    this.fullDeck.forEach(w => Memo.mark("timesup", w));
    this.currentDeck = App.shuffle([...this.fullDeck]);
    this.round = 1;
    this.activeTeam = "a";
    this.scores = { a: 0, b: 0 };
    this.startTurn();
  },

  // Puerta antes de cada turno: el móvil pasa a alguien del equipo que juega y la carta no sale hasta que toca «Empezar»
  startTurn() {
    this.phase = "gate";
    this.showOnly("gate");
    const a = this.activeTeam === "a", color = a ? "azul" : "naranja", otro = a ? "naranja" : "azul";
    document.getElementById("tu-gate-round").textContent = this.ROUNDS[this.round];
    const tag = document.getElementById("tu-gate-team");
    tag.textContent = `Turno del equipo ${color}`;
    tag.className = "tag team-" + (a ? "blue" : "orange");
    document.getElementById("timesup-gate").dataset.equipo = this.activeTeam;
    document.getElementById("tu-gate-title").textContent = `Equipo ${color}`;
    document.getElementById("tu-gate-text").textContent =
      `Describe alguien que aún no lo haya hecho y su equipo adivina. El equipo ${otro} no mira la pantalla. El reloj empieza al tocar el botón.`;
    document.getElementById("tu-gate-btn").textContent = `Soy del equipo ${color}: empezar`;
    this.renderScores();
    App.persist();
  },

  empezarTurno() {
    window.sound.playClick();
    this.phase = "turn";
    this.pile = [];
    this.hits = [];
    this.showOnly("turn");
    document.getElementById("timesup-round-badge").textContent = this.ROUNDS[this.round];
    const badge = document.getElementById("timesup-active-team");
    badge.textContent = `Juega el equipo ${this.activeTeam === "a" ? "azul" : "naranja"}`;
    badge.className = "tag team-" + (this.activeTeam === "a" ? "blue" : "orange");
    if (!this.reloj) this.reloj = new Reloj({ el: document.getElementById("tu-reloj"), onEnd: () => this.endTurn(true) });
    this.reloj.iniciar(Ajustes.get("timesup", "segundos"));
    this.nextCard();
  },

  nextCard() {
    if (this.currentDeck.length === 0) {
      // Solo quedan las apartadas: vuelven al juego
      if (this.pile.length) { this.currentDeck = this.pile; this.pile = []; }
      else return this.roundOver();
    }
    this.currentWord = this.currentDeck[0];
    this.renderTurn();
  },

  renderTurn() {
    document.getElementById("timesup-word").textContent = this.currentWord || "—";
    const cat = document.getElementById("timesup-cat");
    if (cat) cat.textContent = this.currentWord ? this.etiqueta(this.currentWord) : "";
    const max = this.maxPases;
    const pass = document.getElementById("tu-pass-btn");
    const left = max >= 99 ? Infinity : max - this.pile.length;
    pass.disabled = left <= 0 || this.currentDeck.length <= 1;
    pass.textContent = max === 0 ? "Sin pases" : max >= 99 ? "Pasar" : `Pasar · quedan ${Math.max(0, left)}`;
    const pileBtn = document.getElementById("tu-pile-btn");
    pileBtn.hidden = !this.pile.length;
    pileBtn.textContent = this.pile.length === 1 ? `Volver a «${this.pile[0]}»` : `Volver a una pasada (${this.pile.length})`;
    document.getElementById("tu-undo-btn").disabled = !this.hits.length;
    document.getElementById("tu-hits-count").textContent = this.hits.length;
    document.getElementById("tu-hits").innerHTML = this.hits.length
      ? this.hits.map(w => `<li>${this.esc(w)}</li>`).join("")
      : `<li class="tu-empty">Aún nada. ¡A por ello!</li>`;
    const rest = this.currentDeck.length + this.pile.length;
    document.getElementById("tu-left").textContent = `Quedan ${rest} carta${rest === 1 ? "" : "s"} en esta ronda${this.pile.length ? `, ${this.pile.length} apartada${this.pile.length > 1 ? "s" : ""}` : ""}.`;
    this.renderScores();
  },

  correctCard() {
    if (this.phase !== "turn" || !this.currentWord) return;
    window.sound.playCorrect();
    this.scores[this.activeTeam]++;
    this.hits.push(this.currentWord);
    this.currentDeck = this.currentDeck.filter(w => w !== this.currentWord);
    this.nextCard();
  },

  // Aparta la carta: sale del turno y se puede recuperar después
  passCard() {
    if (this.phase !== "turn") return;
    const max = this.maxPases;
    if (max === 0) return Dialogo.nota({ titulo: "En esta partida no se pasa", texto: "Se cambia en los ajustes", sello: "!" });
    if (max < 99 && this.pile.length >= max) return;
    window.sound.playClick();
    const w = this.currentWord;
    this.currentDeck = this.currentDeck.filter(x => x !== w);
    this.pile.push(w);
    this.nextCard();
  },

  // Recupera la primera pasada y aparta la actual en su lugar
  swapPassed() {
    if (!this.pile.length) return;
    window.sound.playClick();
    const back = this.pile.shift();
    if (this.currentWord) { this.currentDeck = this.currentDeck.filter(x => x !== this.currentWord); this.pile.push(this.currentWord); }
    this.currentDeck.unshift(back);
    this.currentWord = back;
    this.renderTurn();
  },

  undo() {
    if (!this.hits.length) return;
    window.sound.playClick();
    const w = this.hits.pop();
    this.scores[this.activeTeam] = Math.max(0, this.scores[this.activeTeam] - 1);
    this.currentDeck.unshift(w);
    this.currentWord = w;
    this.renderTurn();
  },

  // Fin del turno: la carta en juego y las apartadas vuelven al mazo
  endTurn(timeUp) {
    if (this.reloj) this.reloj.parar();
    this.currentDeck = App.shuffle([...this.currentDeck, ...this.pile]);
    this.pile = [];
    this.currentWord = null;
    this.phase = "review";
    this.lastTeam = this.activeTeam;
    this.activeTeam = this.activeTeam === "a" ? "b" : "a";
    this.showReview(timeUp ? "¡Tiempo!" : "Fin del turno",
      `${this.hits.length} acierto${this.hits.length === 1 ? "" : "s"} del ${this.NAMES[this.lastTeam].toLowerCase()}. Quedan ${this.currentDeck.length} cartas en la ronda ${this.round}. Ahora juega el ${this.NAMES[this.activeTeam].toLowerCase()}.`,
      "Siguiente turno", () => this.nextTurn());
  },

  // Se han acertado todas las cartas de la ronda
  roundOver() {
    if (this.reloj) this.reloj.parar();
    window.sound.playFanfare();
    this.lastTeam = this.activeTeam;
    this.currentWord = null;
    this.pile = [];
    if (this.round >= 3) return this.gameOver();
    this.round++;
    this.currentDeck = App.shuffle([...this.fullDeck]);
    this.phase = "review";
    // El equipo que acaba la ronda empieza la siguiente con el tiempo que le quedaba… simplificado: empieza el otro
    this.activeTeam = this.activeTeam === "a" ? "b" : "a";
    this.showReview(`¡Fin de la ronda ${this.round - 1}!`,
      `Se barajan todas las cartas otra vez. Ronda ${this.round}: ${this.round === 2 ? "una sola palabra" : "solo mímica"}. Empieza el ${this.NAMES[this.activeTeam].toLowerCase()}.`,
      `Empezar la ronda ${this.round}`, () => this.nextTurn());
  },

  gameOver() {
    this.phase = "over";
    Saved.clear("timesup");
    const { a, b } = this.scores;
    const w = a > b ? "a" : b > a ? "b" : null;
    this.showReview(w ? `¡Gana el ${this.NAMES[w].toLowerCase()}!` : "¡Empate!", `Resultado final: azul ${a} · naranja ${b}.`, "Nueva partida", () => this.init());
    const st = document.getElementById("tu-review-stamp");
    st.replaceChildren();
    setTimeout(() => App.stamp(st, w ? (w === "a" ? "Azul" : "Naranja") : "Empate", { tone: w ? "ok" : "ink" }), 500);
  },

  showReview(title, desc, btnText, onNext) {
    this.showOnly("review");
    document.getElementById("tu-review-stamp").replaceChildren();
    document.getElementById("timesup-inter-title").textContent = title;
    document.getElementById("timesup-inter-desc").textContent = desc;
    const btn = document.getElementById("timesup-inter-btn");
    btn.textContent = btnText;
    btn.onclick = onNext;
    this.renderReview();
    this.renderScores();
  },

  renderReview() {
    const box = document.getElementById("tu-review-box");
    box.hidden = !this.hits.length || this.phase === "over";
    document.getElementById("tu-review-count").textContent = this.hits.length;
    document.getElementById("tu-review").innerHTML = this.hits.map((w, i) =>
      `<li><label class="tu-check"><input type="checkbox" checked onchange="TimesUp.unhit(${i}, this)"><span>${this.esc(w)}</span></label></li>`).join("");
  },

  // Corregir en el repaso: la carta vuelve al mazo y se resta el punto (o al revés)
  unhit(i, input) {
    const w = this.hits[i];
    const team = this.lastTeam || this.activeTeam;
    if (!input.checked) {
      this.scores[team] = Math.max(0, this.scores[team] - 1);
      if (!this.currentDeck.includes(w)) this.currentDeck.push(w);
    } else {
      this.scores[team]++;
      this.currentDeck = this.currentDeck.filter(x => x !== w);
    }
    window.sound.playTick();
    this.renderScores();
    App.persist();
  },

  interButton(text) {
    const btn = document.getElementById("timesup-inter-btn");
    btn.textContent = text;
    btn.onclick = () => this.nextTurn();
  },

  // Compatibilidad
  advanceRound() { this.roundOver(); },

  snapshot() {
    if (this.phase !== "turn" && this.phase !== "review" && this.phase !== "gate") return null;
    // A mitad de turno se guarda como si acabara: la carta en juego y las apartadas vuelven al mazo
    const deck = this.phase === "turn" ? [...this.currentDeck, ...this.pile] : this.currentDeck;
    return { v: 2, scores: this.scores, round: this.round,
             activeTeam: this.phase === "turn" ? (this.activeTeam === "a" ? "b" : "a") : this.activeTeam,
             lastTeam: this.phase === "turn" ? this.activeTeam : this.lastTeam,
             fullDeck: this.fullDeck, currentDeck: deck, hits: this.hits };
  },

  // Se retoma siempre en el descanso: «le toca al equipo…», nunca a mitad de un turno
  restore(s) {
    const map = { blue: "a", red: "b" };
    if (!s.v) {   // partidas guardadas con la versión anterior (azul / rojo)
      s.scores = { a: (s.scores && s.scores.blue) || 0, b: (s.scores && s.scores.red) || 0 };
      s.activeTeam = map[s.activeTeam] || "a";
      s.hits = [];
    }
    delete s.teams; delete s.teamTurn;   // partidas guardadas cuando se jugaba con nombres
    Object.assign(this, s);
    if (this.reloj) this.reloj.parar();
    this.pile = [];
    this.phase = "review";
    if (this.currentDeck.length === 0 && this.round < 3) { this.round++; this.currentDeck = App.shuffle([...this.fullDeck]); }
    this.showReview("Partida retomada",
      `Ronda ${this.round}. Le toca al ${this.NAMES[this.activeTeam].toLowerCase()}. Quedan ${this.currentDeck.length} cartas en el mazo.`,
      "Empezar turno", () => this.nextTurn());
  },

  nextTurn() {
    window.sound.playClick();
    if (this.currentDeck.length === 0) return this.roundOver();
    this.startTurn();
  }
};

// ==========================================
// 5. JUST ONE (SOLO UNO)
// ==========================================
const JustOne = {
  // Todo en un móvil que pasa de mano. Fases:
  // inicio → puerta (adivina X, que no mire) → por cada pista: pasar (puerta) y escribir (secreto)
  // → revisar (todos menos el que adivina) → dar (puerta) → adivinar → solucion
  score: 0,
  guesserIndex: 0,
  played: 0,
  fase: "inicio",
  ronda: null, // { palabra, adivina, dan: [nombres], pistas: {nombre: texto}, turno, anuladas: {nombre: motivo}, resultado }

  get RONDAS() { return Number(Ajustes.get("justone", "rondas")) || 0; },
  esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); },
  // Para comparar pistas: sin mayúsculas, acentos, signos ni plural
  raiz(s) {
    let t = String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9]/g, "");
    if (t.length > 4 && t.endsWith("es")) t = t.slice(0, -2);
    else if (t.length > 3 && t.endsWith("s")) t = t.slice(0, -1);
    return t;
  },

  alCambiarAjustes(key) {
    if (key === "rondas") this.pintar();
    if (key === "timer" && this.fase === "adivinar") this.relojAdivinar();
  },
  alCambiarJugadores() { if (this.fase === "inicio") this.pintar(); },

  init() {
    if (this.reloj) this.reloj.parar();
    this.fase = "inicio";
    this.ronda = null;
    this.pintar();
  },

  ir(fase) {
    this.fase = fase;
    if (this.reloj && fase !== "adivinar") this.reloj.parar();
    window.sound.playClick();
    this.pintar();
    App.persist();
  },

  resetScore() {
    window.sound.playClick();
    this.score = 0;
    this.guesserIndex = 0;
    this.played = 0;
    Saved.clear("justone");
    this.pintar();
  },

  siguienteAdivina() { const f = App.friends; return f.length ? f[this.guesserIndex % f.length] : ""; },

  newRound() {
    const f = App.friends;
    if (f.length < 3) return Dialogo.aviso({ titulo: "Faltan jugadores", texto: "Just One se juega con 3 o más: uno adivina y al menos dos dan pistas.", arte: false });
    const i = this.guesserIndex % f.length;
    const adivina = f[i];
    // Las pistas se dan en el orden de la mesa, empezando por quien está a la izquierda del que adivina
    const dan = [...f.slice(i + 1), ...f.slice(0, i)];
    this.guesserIndex++;
    this.ronda = { palabra: Memo.pick("justone", GAMES_DATA.justone.words, w => w), adivina, dan, pistas: {}, turno: 0, anuladas: {}, resultado: null };
    this.ir("puerta");
  },

  // --- Pistas, una persona cada vez ---
  empezarPistas() { this.ronda.turno = 0; this.ir("pasar"); },
  verPalabra() { window.sound.playSecret(); if (navigator.vibrate) navigator.vibrate(40); this.ir("escribir"); },
  guardarPista(e) {
    if (e) e.preventDefault();
    const r = this.ronda;
    const input = document.getElementById("jo-pista");
    const v = (input ? input.value : "").trim().replace(/\s+/g, " ");
    const quien = r.dan[r.turno];
    if (!v) return Dialogo.aviso({ titulo: "Falta tu pista", texto: "Escribe una palabra. Si no se te ocurre ninguna, toca «No se me ocurre».", arte: false });
    if (v.includes(" ")) return Dialogo.aviso({ titulo: "Solo una palabra", texto: "La pista tiene que ser una sola palabra, sin espacios.", arte: false });
    if (this.raiz(v) === this.raiz(r.palabra)) return Dialogo.aviso({ titulo: "Esa es la palabra", texto: "No vale poner la palabra secreta. Busca otra.", arte: false });
    r.pistas[quien] = v;
    this.siguientePista();
  },
  sinPista() { const r = this.ronda; r.pistas[r.dan[r.turno]] = ""; this.siguientePista(); },
  siguientePista() {
    const r = this.ronda;
    r.turno++;
    if (r.turno < r.dan.length) return this.ir("pasar");
    this.marcarRepetidas();
    this.ir("revisar");
  },
  marcarRepetidas() {
    const r = this.ronda, cuenta = {};
    r.anuladas = {};
    r.dan.forEach(n => { const p = r.pistas[n]; if (p) cuenta[this.raiz(p)] = (cuenta[this.raiz(p)] || 0) + 1; });
    r.dan.forEach(n => {
      const p = r.pistas[n];
      if (!p) r.anuladas[n] = "sin pista";
      else if (cuenta[this.raiz(p)] > 1) r.anuladas[n] = "repetida";
    });
  },
  // En la revisión, los que dan pistas pueden anular a mano (misma familia, traducción…) o recuperar
  alternar(i) {
    const r = this.ronda, n = r.dan[i];
    if (!r.pistas[n]) return;
    if (r.anuladas[n]) delete r.anuladas[n]; else r.anuladas[n] = "anulada a mano";
    window.sound.playTick();
    this.pintar();
    App.persist();
  },
  validas() { const r = this.ronda; return r.dan.filter(n => r.pistas[n] && !r.anuladas[n]).map(n => r.pistas[n]); },

  // --- Adivinar ---
  verPistas() { this.ir("adivinar"); this.relojAdivinar(); },
  relojAdivinar() {
    this._relojFin = () => Dialogo.nota({ titulo: "Se acabó el tiempo", texto: "Di tu respuesta ya o pasa", sello: "!" });
    Reloj.opcional(this, "justone", document.getElementById("jo-reloj"), "Di tu respuesta ya o pasa");
  },
  resolver(res) {
    const r = this.ronda;
    if (this.reloj) this.reloj.parar();
    r.resultado = res;
    const total = this.RONDAS;
    if (res === "acierto") { this.score++; this.played++; window.sound.playCorrect(); }
    else if (res === "pasa") { this.played++; window.sound.playClick(); }
    else {
      // Regla del juego: un fallo pierde esta carta y la siguiente del mazo
      this.played += total ? Math.min(2, total - this.played) : 1;
      window.sound.playBuzzer();
    }
    this.fase = "solucion";
    this.pintar();
    App.persist();
  },
  siguiente() {
    const total = this.RONDAS;
    if (total && this.played >= total) return this.finPartida(total);
    this.init();
    window.sound.playClick();
    App.persist();
  },

  // Récord del grupo: el mejor número de aciertos con ese número de cartas (9 de 10 y 9 de 13 no se comparan)
  recordKey(r) { return "justone_record_" + r; },
  record(r) { try { return r ? Number(localStorage.getItem(this.recordKey(r))) || 0 : 0; } catch (e) { return 0; } },

  // Fin de las cartas: nota según la tabla del juego original
  async finPartida(r) {
    const s = this.score, p = s / r;
    const antes = this.record(r), nuevo = s > antes;
    if (nuevo) try { localStorage.setItem(this.recordKey(r), String(s)); } catch (e) {}
    const nota = p >= 1 ? "¡Perfecto! ¿Lo intentáis otra vez?"
      : p >= 0.92 ? "Increíble: vuestros amigos alucinan."
      : p >= 0.84 ? "Genial: buena señal de equipo."
      : p >= 0.69 ? "Bien, pero se puede mejorar."
      : p >= 0.53 ? "En la media. ¿Revancha?"
      : p >= 0.3 ? "Es un comienzo. A por otra."
      : "Probad con otra partida…";
    window.sound.playFanfare();
    const rec = nuevo ? `¡Nuevo récord del grupo!${antes ? ` (antes ${antes} de ${r})` : ""}` : `Récord del grupo: ${antes} de ${r}.`;
    await Dialogo.aviso({ sello: { texto: `${s} de ${r}`, tono: p >= 0.69 ? "ok" : "ink" }, titulo: nuevo ? "¡Nuevo récord!" : "Fin de la partida", texto: `${nota} ${rec}`, boton: "Nueva partida" });
    this.score = 0;
    this.played = 0;
    Saved.clear("justone");
    this.init();
  },

  // ---------- Pintar ----------
  pintar() {
    const main = document.getElementById("jo-main");
    if (!main) return;
    const view = document.getElementById("view-justone");
    view.dataset.fase = this.fase;
    // Lo secreto solo existe en la pantalla mientras toca verlo
    main.innerHTML = this["html_" + this.fase] ? this["html_" + this.fase]() : "";
    this.pintarMesa();
    main.classList.remove("jo-entra"); void main.offsetWidth; main.classList.add("jo-entra");
    const foco = main.querySelector("[data-foco]");
    if (foco && (this.fase === "escribir" || window.matchMedia("(hover: hover)").matches)) foco.focus();
  },

  pintarMesa() {
    const total = this.RONDAS;
    document.getElementById("jo-score").textContent = total ? `${this.score} / ${total}` : String(this.score);
    document.getElementById("jo-carta").textContent = total
      ? `Carta ${Math.min(this.played + (this.fase === "solucion" ? 0 : 1), total)} de ${total}`
      : `${this.played} ${this.played === 1 ? "carta jugada" : "cartas jugadas"}`;
    const barra = document.getElementById("jo-barra");
    barra.style.width = total ? `${Math.min(100, this.played / total * 100)}%` : "0";
    const r = this.ronda;
    const lista = document.getElementById("jo-jugadores");
    const nombres = r ? [r.adivina, ...r.dan] : (() => {
      const f = App.friends, i = f.length ? this.guesserIndex % f.length : 0;
      return [...f.slice(i), ...f.slice(0, i)];
    })();
    lista.innerHTML = nombres.map((n, k) => {
      let estado = "", cls = "";
      if (k === 0) { estado = r ? "Adivina" : "Adivina la próxima"; cls = "adivina"; }
      else if (r) {
        const j = r.dan.indexOf(n);
        if (j < r.turno || ["revisar", "dar", "adivinar", "solucion"].includes(this.fase)) { estado = "Pista lista"; cls = "lista"; }
        else if (j === r.turno && (this.fase === "pasar" || this.fase === "escribir")) { estado = "Escribiendo"; cls = "ahora"; }
        else estado = "Espera";
      }
      return `<li class="jo-j ${cls}">${this.avatar(n, "s")}
        <span class="jo-n">${this.esc(n)}</span>${estado ? `<span class="jo-e">${estado}</span>` : ""}</li>`;
    }).join("");
  },

  // Avatar de la persona (con el aro de su color); si no hay fichas, su inicial
  avatar(n, tam) {
    return App.ficha
      ? App.ficha(n, { tam, sinNombre: true, clase: "jo-av" })
      : `<span class="jo-ini" aria-hidden="true">${this.esc((n[0] || "?").toUpperCase())}</span>`;
  },

  // quien: la persona a la que se le pasa el móvil; se enseña su ficha grande
  puerta({ kicker, titulo, texto, boton, accion, aviso, quien }) {
    return `<div class="jo-puerta">
      ${quien ? `<div class="jo-quien">${this.avatar(quien, "xl")}</div>` : ""}
      ${aviso ? `<span class="jo-aviso"><svg class="ico" aria-hidden="true"><use href="#i-eye-off"/></svg>${aviso}</span>` : ""}
      <p class="stage-kicker">${kicker}</p>
      <h2 class="jo-gran">${titulo}</h2>
      ${texto ? `<p class="jo-texto">${texto}</p>` : ""}
      <button class="btn btn-primary jo-btn" data-foco onclick="${accion}">${boton}</button>
    </div>`;
  },

  html_inicio() {
    const prox = this.siguienteAdivina();
    return `<div class="jo-intro">
      <p class="stage-kicker">Just One · cooperativo</p>
      <h2 class="jo-gran">Todos ayudáis, pero sin repetir</h2>
      <ol class="jo-pasos">
        <li><strong>Uno adivina</strong> y no mira la pantalla.</li>
        <li><strong>El móvil pasa de mano:</strong> cada uno ve la palabra y escribe una pista de una sola palabra, sin ver las de los demás.</li>
        <li><strong>Las pistas repetidas se anulan solas.</strong> Las demás se le enseñan al que adivina, que tiene un intento.</li>
      </ol>
      <div class="jo-acciones">
        <button class="btn btn-primary jo-btn" data-foco onclick="JustOne.newRound()">${prox ? `Nueva carta · adivina ${this.esc(prox)}` : "Nueva carta"}</button>
        ${this.played || this.score ? `<button class="btn btn-secondary" onclick="JustOne.resetScore()">Empezar de cero</button>` : ""}
      </div>
      ${this.record(this.RONDAS) ? `<p class="liga-podio"><span class="liga-podio-t">🏆 Récord del grupo</span><span>${this.record(this.RONDAS)} de ${this.RONDAS} cartas</span></p>` : ""}
    </div>`;
  },

  html_puerta() {
    const r = this.ronda;
    return this.puerta({
      aviso: `${this.esc(r.adivina)} no mira`, kicker: "Nueva carta",
      quien: r.adivina, titulo: `Adivina ${this.esc(r.adivina)}`,
      texto: `${this.esc(r.adivina)}, date la vuelta o tápate los ojos hasta que te avisen. Los demás vais a escribir las pistas de uno en uno.`,
      boton: `${this.esc(r.adivina)} ya no mira`, accion: "JustOne.empezarPistas()"
    });
  },

  html_pasar() {
    const r = this.ronda, n = r.dan[r.turno];
    return this.puerta({
      aviso: `${this.esc(r.adivina)} no mira`, kicker: `Pista ${r.turno + 1} de ${r.dan.length}`,
      quien: n, titulo: `Móvil para ${this.esc(n)}`,
      texto: r.turno ? "Pásale el móvil sin enseñar la pantalla. Las pistas anteriores están tapadas." : "Pásale el móvil. Solo tú verás la palabra.",
      boton: `Soy ${this.esc(n)}: ver la palabra`, accion: "JustOne.verPalabra()"
    });
  },

  html_escribir() {
    const r = this.ronda, n = r.dan[r.turno];
    return `<form class="jo-escribir" onsubmit="JustOne.guardarPista(event)" autocomplete="off">
      <p class="stage-kicker">${this.esc(n)} · pista ${r.turno + 1} de ${r.dan.length}</p>
      <div class="jo-palabra"><span class="jo-palabra-l">La palabra es</span><strong>${this.esc(r.palabra)}</strong></div>
      <label class="jo-campo"><span>Tu pista, una sola palabra</span>
        <input id="jo-pista" type="text" maxlength="24" data-foco autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="Escribe aquí"></label>
      <p class="jo-nota">Si alguien escribe lo mismo, se anulan las dos. Busca algo que solo se le ocurra a ti.</p>
      <div class="jo-acciones">
        <button type="submit" class="btn btn-primary jo-btn">Guardar y tapar</button>
        <button type="button" class="btn btn-secondary" onclick="JustOne.sinPista()">No se me ocurre</button>
      </div>
    </form>`;
  },

  html_revisar() {
    const r = this.ronda;
    const n = this.validas().length;
    return `<div class="jo-revisar">
      <span class="jo-aviso"><svg class="ico" aria-hidden="true"><use href="#i-eye-off"/></svg>${this.esc(r.adivina)} sigue sin mirar</span>
      <p class="stage-kicker">Revisad las pistas entre todos</p>
      <h2 class="jo-gran jo-gran--s">La palabra era <em>${this.esc(r.palabra)}</em></h2>
      <p class="jo-texto">Las repetidas ya están tachadas. Tocad una pista para anularla si no vale (misma familia, traducción, mal escrita a propósito) o para recuperarla.</p>
      <ul class="jo-pistas jo-pistas--revisar">
        ${r.dan.map((q, i) => {
          const p = r.pistas[q], mot = r.anuladas[q];
          return `<li><button type="button" class="jo-pista ${mot ? "anulada" : ""}" ${p ? "" : "disabled"} onclick="JustOne.alternar(${i})" aria-pressed="${!!mot}">
            <span class="jo-pista-t">${p ? this.esc(p) : "—"}</span>
            <span class="jo-pista-q">${this.esc(q)}${mot ? ` · ${mot}` : ""}</span></button></li>`;
        }).join("")}
      </ul>
      <div class="jo-acciones">
        <button class="btn btn-primary jo-btn" data-foco onclick="JustOne.ir('dar')">Tapar y dárselo a ${this.esc(r.adivina)}</button>
      </div>
      <p class="jo-nota">${n ? `${this.esc(r.adivina)} verá ${n} pista${n === 1 ? "" : "s"}.` : `No queda ninguna pista: ${this.esc(r.adivina)} tendrá que pasar o arriesgar a ciegas.`}</p>
    </div>`;
  },

  // Al retomar la revisión: primero la puerta, que la pantalla enseña la palabra
  html_volver() {
    const r = this.ronda;
    return this.puerta({
      aviso: `${this.esc(r.adivina)} no mira`, kicker: "Partida retomada",
      titulo: "Revisad las pistas", texto: `Ibais a revisar las pistas. ${this.esc(r.adivina)}, no mires la pantalla.`,
      boton: `${this.esc(r.adivina)} no mira`, accion: "JustOne.ir('revisar')"
    });
  },

  html_dar() {
    const r = this.ronda;
    return this.puerta({
      quien: r.adivina, kicker: "Ya puede mirar", titulo: `Dadle el móvil a ${this.esc(r.adivina)}`,
      texto: "Verá solo las pistas que valen. Tiene un intento: si no lo tiene claro, mejor pasar.",
      boton: `Soy ${this.esc(r.adivina)}: ver mis pistas`, accion: "JustOne.verPistas()"
    });
  },

  html_adivinar() {
    const r = this.ronda, v = this.validas(), anul = r.dan.length - v.length;
    return `<div class="jo-adivinar">
      <p class="stage-kicker">${this.esc(r.adivina)}, tus pistas</p>
      <ul class="jo-pistas jo-pistas--grandes">
        ${v.length ? v.map((p, i) => `<li class="jo-carta" style="--i:${i}">${this.esc(p)}</li>`).join("") : `<li class="jo-vacio">No ha sobrevivido ninguna pista</li>`}
      </ul>
      <p class="jo-nota">${anul ? `${anul} pista${anul === 1 ? "" : "s"} anulada${anul === 1 ? "" : "s"}: las verás al final.` : "No se ha anulado ninguna pista."}</p>
      <div id="jo-reloj" hidden></div>
      <p class="jo-texto">Di tu respuesta en voz alta. Los demás marcan:</p>
      <div class="jo-resolver">
        <button class="btn answer-no" onclick="JustOne.resolver('fallo')">Falló</button>
        <button class="btn btn-secondary" onclick="JustOne.resolver('pasa')">Pasa</button>
        <button class="btn answer-yes" onclick="JustOne.resolver('acierto')">¡Acertó!</button>
      </div>
      <p class="jo-nota">Pasar pierde solo esta carta. Fallar pierde esta y la siguiente.</p>
    </div>`;
  },

  html_solucion() {
    const r = this.ronda, res = r.resultado;
    const sello = res === "acierto" ? ["Punto", "ok"] : res === "pasa" ? ["Pasa", "ink"] : ["Fallo", "bad"];
    const total = this.RONDAS, fin = total && this.played >= total;
    const extra = res === "fallo" && total ? " Se pierde también la siguiente carta." : "";
    return `<div class="jo-solucion">
      <span class="stamp stamp--${sello[1]} jo-sello">${sello[0]}</span>
      <p class="stage-kicker">La palabra era</p>
      <h2 class="jo-gran jo-gran--palabra">${this.esc(r.palabra)}</h2>
      <p class="jo-texto">${res === "acierto" ? `¡${this.esc(r.adivina)} lo ha clavado!` : res === "pasa" ? `${this.esc(r.adivina)} ha pasado.` : `${this.esc(r.adivina)} no lo ha acertado.`}${extra}</p>
      <ul class="jo-pistas jo-pistas--final">
        ${r.dan.map(q => { const p = r.pistas[q], mot = r.anuladas[q];
          return `<li class="${mot ? "anulada" : ""}"><span class="jo-pista-t">${p ? this.esc(p) : "—"}</span><span class="jo-pista-q">${this.esc(q)}${mot ? ` · ${mot}` : ""}</span></li>`; }).join("")}
      </ul>
      <div class="jo-acciones">
        <button class="btn btn-primary jo-btn" data-foco onclick="JustOne.siguiente()">${fin ? "Ver el resultado final" : `Siguiente carta · adivina ${this.esc(this.siguienteAdivina())}`}</button>
      </div>
    </div>`;
  },

  // Partida a medias: se guarda todo y al volver se cae siempre en una puerta, nunca en un secreto
  snapshot() {
    if (!this.score && !this.played && !this.ronda) return null;
    return { score: this.score, guesserIndex: this.guesserIndex, played: this.played, fase: this.fase, ronda: this.ronda };
  },
  restore(s) {
    this.score = s.score || 0; this.guesserIndex = s.guesserIndex || 0; this.played = s.played || 0;
    this.ronda = s.ronda || null;
    let f = s.fase || "inicio";
    if (!this.ronda) f = "inicio";
    else if (f === "escribir") f = "pasar";
    else if (f === "adivinar") f = "dar";
    else if (f === "revisar") f = "volver";
    this.fase = f;
    this.pintar();
  },
  fresh() { this.score = 0; this.guesserIndex = 0; this.played = 0; this.ronda = null; this.fase = "inicio"; }
};

// ==========================================
// 6. ¿QUIÉN ES MÁS PROBABLE QUE...?
// ==========================================
const MostLikely = {
  // Dos modos. «senalando»: cuenta atrás y todos señalan a la vez (opcionalmente se apunta quién ganó).
  // «secreto»: el móvil pasa de mano y cada uno vota en privado.
  // Fases: pregunta → apuntar | pasar (puerta) → votar (secreto) → … → resultado → quien | resumen
  currentFilter: "all",
  availableDeck: [],
  history: [],
  current: null,
  countdownInterval: null,
  fase: "pregunta",
  ronda: null, // { modo, orden, turno, votos: {votante: elegido}, ganadores: [], cerrada, senalado }
  victorias: {}, // veces que ha «ganado» cada uno en la sesión
  eleccion: null, // voto sin guardar de quien tiene el móvil (nunca se guarda en la partida)
  faseAntes: "pregunta",

  get MODO() { return Ajustes.get("mostlikely", "modo") === "secreto" ? "secreto" : "senalando"; },
  esc(t) { return String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); },
  pl(n, uno, varios) { return `${n} ${n === 1 ? uno : varios}`; },
  lista(a) { return a.length > 1 ? `${a.slice(0, -1).join(", ")} y ${a[a.length - 1]}` : (a[0] || ""); },

  // Cuenta de votos: de más a menos, los empates en el orden de la mesa
  recuento(votos, nombres) {
    const c = {};
    nombres.forEach(n => { c[n] = 0; });
    Object.keys(votos).forEach(q => { if (votos[q] in c) c[votos[q]]++; });
    const orden = nombres.map((n, i) => ({ n, v: c[n], i })).sort((a, b) => b.v - a.v || a.i - b.i);
    const max = orden.length ? orden[0].v : 0;
    const ganadores = max > 0 ? orden.filter(x => x.v === max).map(x => x.n) : [];
    return { orden, max, ganadores };
  },
  // «Gana Ana…» o «Empate entre Ana y Luis…»
  veredicto(ganadores, max) {
    if (!ganadores.length) return "Nadie ha recibido votos";
    if (ganadores.length === 1) return `Gana ${ganadores[0]} con ${this.pl(max, "voto", "votos")}`;
    return `Empate entre ${this.lista(ganadores)} con ${this.pl(max, "voto", "votos")} cada uno`;
  },

  alCambiarAjustes(key) {
    if (key === "modo" && (this.fase === "pregunta" || this.fase === "resumen")) this.pintar(true);
  },
  // Si cambian los jugadores en mitad de una votación en secreto, se anula esa votación
  alCambiarJugadores() {
    if (["pasar", "votar"].includes(this.fase) || (this.ronda && !this.nombresValidos(this.ronda))) {
      this.ronda = null; this.eleccion = null;
      this.fase = "pregunta";
    }
    this.pintar(true);
  },
  nombresValidos(r) { return !r.orden || r.orden.every(n => App.friends.includes(n)); },

  init() {
    this.limpiarCuenta();
    let f = "all", cur = null;
    try { f = localStorage.getItem("mostlikely_filter") || "all"; cur = localStorage.getItem("mostlikely_current"); } catch (e) {}
    this.history = [];
    this.current = null;
    this.fase = "pregunta";
    this.ronda = null;
    this.eleccion = null;
    this.setFilter(f, true);
    // Se sigue por la última pregunta que salió
    const card = cur && GAMES_DATA.mostlikely.find(c => c.text === cur);
    if (card) this.show(card); else this.nextCard(true);
  },

  limpiarCuenta() { if (this.countdownInterval) { clearInterval(this.countdownInterval); this.countdownInterval = null; } },

  ir(fase, quieto) {
    this.limpiarCuenta();
    this.fase = fase;
    if (!quieto) window.sound.playClick();
    this.pintar();
    App.persist();
  },

  setFilter(filter, quiet) {
    if (!["all", "viaje", "amigos", "fiesta"].includes(filter)) filter = "all";
    if (!quiet) window.sound.playClick();
    this.currentFilter = filter;
    try { localStorage.setItem("mostlikely_filter", filter); } catch (e) {}
    const all = GAMES_DATA.mostlikely;
    const pool = filter === "all" ? [...all] : all.filter(c => c.cat === filter);
    // Se sacan con pop(): las no vistas van al final
    this.availableDeck = Memo.order("mostlikely", pool, c => c.text).reverse();
    if (!quiet) this.nextCard(true); else this.pintar(true);
  },

  setModo(m) {
    if (m === this.MODO) return;
    window.sound.playClick();
    Ajustes.set("mostlikely", "modo", m);
    this.pintar(true);
  },

  pool() {
    const all = GAMES_DATA.mostlikely;
    return this.currentFilter === "all" ? all : all.filter(c => c.cat === this.currentFilter);
  },

  show(card) {
    this.limpiarCuenta();
    this.current = card;
    this.ronda = null;
    this.eleccion = null;
    this.fase = "pregunta";
    Memo.mark("mostlikely", card.text);
    try { localStorage.setItem("mostlikely_current", card.text); } catch (e) {}
    this.pintar();
    App.persist();
  },

  nextCard(quiet) {
    if (!quiet) window.sound.playClick();
    if (this.availableDeck.length === 0) this.setFilter(this.currentFilter, true);
    if (this.current) this.history.push(this.current);
    this.show(this.availableDeck.pop());
  },

  prevCard() {
    if (!this.history.length) return;
    window.sound.playClick();
    if (this.current) this.availableDeck.push(this.current);
    this.show(this.history.pop());
  },

  textoPregunta() {
    return this.current ? this.current.text.replace(/^¿?quién es más probable que\s*/i, "").replace(/\?$/, "") + "?" : "";
  },

  // ---------- Modo «Señalando» ----------
  countdown() {
    if (this.countdownInterval) return;
    const big = document.getElementById("mostlikely-count");
    const btn = document.getElementById("mostlikely-countdown-btn");
    if (!big) return;
    if (btn) btn.disabled = true;
    let count = Number(Ajustes.get("mostlikely", "cuenta")) || 3;
    const paint = t => { big.textContent = t; big.classList.remove("pop"); void big.offsetWidth; big.classList.add("pop"); };
    paint(count);
    window.sound.playTick();
    this.countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        paint(count);
        window.sound.playTick();
        if (navigator.vibrate) navigator.vibrate(40);
      } else {
        this.limpiarCuenta();
        paint("¡Ya!");
        window.sound.playStamp();
        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        setTimeout(() => {
          if (this.fase !== "pregunta") return;
          if (!this.ronda) this.ronda = { modo: "senalando", ganadores: [] };
          this.ronda.senalado = true;
          this.pintar(true);
          App.persist();
        }, 1300);
      }
    }, 900);
  },

  // Apuntar a quién han señalado más (opcional); se puede elegir a varios si hubo empate
  abrirApuntar() {
    if (!this.ronda) this.ronda = { modo: "senalando", ganadores: [] };
    this.eleccion = [...(this.ronda.ganadores || [])];
    this.ir("apuntar");
  },
  marcar(i) {
    const n = App.friends[i];
    if (n === undefined) return;
    const k = this.eleccion.indexOf(n);
    if (k >= 0) this.eleccion.splice(k, 1); else this.eleccion.push(n);
    window.sound.playTick();
    this.pintar(true);
  },
  apuntar() {
    if (!this.eleccion || !this.eleccion.length) return;
    this.fijarGanadores(this.eleccion);
    window.sound.playCorrect();
    this.eleccion = null;
    this.ir("pregunta", true);
  },
  fijarGanadores(lista) {
    const r = this.ronda;
    (r.ganadores || []).forEach(n => { if (this.victorias[n]) this.victorias[n]--; });
    r.ganadores = [...lista];
    r.ganadores.forEach(n => { this.victorias[n] = (this.victorias[n] || 0) + 1; });
  },

  // ---------- Modo «En secreto» ----------
  empezarSecreto() {
    const f = App.friends;
    if (f.length < 2) return Dialogo.aviso({ titulo: "Faltan jugadores", texto: "Para votar en secreto hacen falta al menos dos jugadores.", arte: false });
    this.ronda = { modo: "secreto", orden: [...f], turno: 0, votos: {}, ganadores: [], cerrada: false };
    this.eleccion = null;
    this.ir("pasar");
  },
  verVoto() { window.sound.playSecret(); if (navigator.vibrate) navigator.vibrate(40); this.eleccion = null; this.ir("votar", true); },
  elegir(i) {
    const n = this.ronda.orden[i];
    if (n === undefined) return;
    this.eleccion = n;
    window.sound.playTick();
    this.pintar(true);
  },
  guardarVoto() {
    const r = this.ronda;
    if (!this.eleccion) return;
    r.votos[r.orden[r.turno]] = this.eleccion;
    this.eleccion = null;
    r.turno++;
    if (r.turno < r.orden.length) return this.ir("pasar");
    // Último voto: se cuenta, se apunta al ganador y se enseña el resultado
    r.cerrada = true;
    this.fijarGanadores(this.recuento(r.votos, r.orden).ganadores);
    window.sound.playFanfare();
    this.ir("resultado", true);
  },
  async verQuienVoto() {
    window.sound.playClick();
    const ok = await Dialogo.confirmar({
      titulo: "¿Revelar quién votó a quién?",
      texto: "Se verán todos los votos uno por uno. Hacedlo solo si todo el grupo quiere.",
      si: "Revelar", no: "Mejor no", arte: false
    });
    if (ok) this.ir("quien");
  },

  // ---------- Resumen de la sesión ----------
  verResumen() { this.faseAntes = this.fase; this.ir("resumen"); },
  cerrarResumen() { this.ir(["resultado", "apuntar"].includes(this.faseAntes) ? this.faseAntes : "pregunta"); },
  async resetResumen() {
    const ok = await Dialogo.confirmar({ titulo: "¿Poner el marcador a cero?", texto: "Se borran las veces que ha ganado cada uno en esta sesión.", si: "Poner a cero", no: "Cancelar", arte: false });
    if (!ok) return;
    this.victorias = {};
    if (this.ronda) this.ronda.ganadores = [];
    this.ir("resumen");
  },

  // ---------- Pintar ----------
  pintar(quieto) {
    const main = document.getElementById("ml-main");
    if (!main) return;
    document.getElementById("view-mostlikely").dataset.fase = this.fase;
    // Lo secreto solo existe en la pantalla mientras toca verlo
    const f = this["html_" + this.fase];
    main.innerHTML = f ? f.call(this) : "";
    this.pintarMesa();
    if (!quieto) {
      main.classList.remove("ml-entra"); void main.offsetWidth; main.classList.add("ml-entra");
      const foco = main.querySelector("[data-foco]");
      if (foco && window.matchMedia("(hover: hover)").matches) foco.focus();
    }
  },

  pintarMesa() {
    const lista = document.getElementById("ml-jugadores");
    if (!lista) return;
    const r = this.ronda;
    const vota = r && r.modo === "secreto" && ["pasar", "votar"].includes(this.fase) ? r.orden[r.turno] : null;
    const nombres = [...App.friends];
    Object.keys(this.victorias).forEach(n => { if (this.victorias[n] > 0 && !nombres.includes(n)) nombres.push(n); });
    const max = Math.max(0, ...nombres.map(n => this.victorias[n] || 0));
    lista.innerHTML = nombres.map(n => {
      const v = this.victorias[n] || 0;
      const cls = `${n === vota ? "ahora" : ""} ${v && v === max ? "lider" : ""}`.trim();
      return `<li class="ml-j ${cls}">${App.ficha(n, { tam: "s" })}
        <span class="ml-v" aria-label="${this.pl(v, "vez", "veces")}">${v}</span></li>`;
    }).join("");
    const total = Object.values(this.victorias).reduce((a, b) => a + b, 0);
    const c = document.getElementById("ml-total");
    if (c) c.textContent = total ? this.pl(total, "pregunta ganada", "preguntas ganadas") : "Aún sin ganadores";
    const res = document.getElementById("ml-resumen-btn");
    if (res) res.hidden = ["pasar", "votar"].includes(this.fase);
  },

  puerta({ kicker, titulo, texto, boton, accion, aviso, quien }) {
    return `<div class="ml-puerta">
      ${quien ? `<div class="ml-quien-av">${App.ficha(quien, { tam: "l", sinNombre: true })}</div>` : ""}
      ${aviso ? `<span class="ml-aviso">${aviso}</span>` : ""}
      <p class="stage-kicker">${kicker}</p>
      <h2 class="ml-gran">${titulo}</h2>
      ${texto ? `<p class="ml-texto">${texto}</p>` : ""}
      <button class="btn btn-primary ml-btn" data-foco onclick="${accion}">${boton}</button>
    </div>`;
  },

  chips() {
    const modo = this.MODO;
    const mk = (m, t) => `<button type="button" class="ml-chip${modo === m ? " on" : ""}" aria-pressed="${modo === m}" onclick="MostLikely.setModo('${m}')">${t}</button>`;
    const filtros = [["all", "Todas"], ["viaje", "Viaje"], ["amigos", "Amigos"], ["fiesta", "Fiesta"]]
      .map(([k, t]) => `<button type="button" class="ml-chip${this.currentFilter === k ? " on" : ""}" id="filter-${k}" aria-pressed="${this.currentFilter === k}" onclick="MostLikely.setFilter('${k}')">${t}</button>`).join("");
    return `<div class="ml-ajustes">
      <div class="ml-fila" role="group" aria-label="Cómo se responde"><span class="ml-fila-l">Cómo se responde</span>${mk("senalando", "Señalando")}${mk("secreto", "En secreto")}</div>
      <div class="ml-fila" role="group" aria-label="Tipo de preguntas"><span class="ml-fila-l">Preguntas</span>${filtros}</div>
    </div>`;
  },

  html_pregunta() {
    const modo = this.MODO, r = this.ronda;
    const vistas = Memo.count("mostlikely", this.pool(), c => c.text);
    let acciones;
    if (modo === "secreto") {
      acciones = `<button class="btn btn-primary ml-btn" data-foco onclick="MostLikely.empezarSecreto()">Votar en secreto</button>`;
    } else {
      const hecha = r && r.senalado;
      acciones = `<button id="mostlikely-countdown-btn" class="btn ${hecha ? "btn-secondary" : "btn-primary"} ml-btn" data-foco onclick="MostLikely.countdown()">${hecha ? "Otra cuenta atrás" : "A la de tres, ¡señalad!"}</button>
        <button class="btn ${hecha ? "btn-primary" : "btn-secondary"} ml-btn" onclick="MostLikely.abrirApuntar()">${r && r.ganadores && r.ganadores.length ? "Cambiar quién ha ganado" : "Apuntar a quién han señalado más"}</button>`;
    }
    const nota = r && r.ganadores && r.ganadores.length
      ? `<p class="ml-apuntado">Apuntado: <strong>${this.esc(this.lista(r.ganadores))}</strong></p>` : "";
    return `<div class="ml-pregunta">
      ${this.chips()}
      <div class="ml-question">
        <p class="stage-kicker">¿Quién es más probable que…</p>
        <p id="mostlikely-text" class="ml-text">${this.esc(this.textoPregunta())}</p>
        <div id="mostlikely-count" class="ml-count" aria-live="assertive"></div>
      </div>
      <p id="mostlikely-seen" class="seen-line">Vistas ${vistas} de ${this.pool().length} en este móvil</p>
      ${nota}
      <div class="ml-acciones">${acciones}</div>
      <nav class="ml-nav">
        <button id="mostlikely-prev" class="btn btn-secondary" onclick="MostLikely.prevCard()" ${this.history.length ? "" : "disabled"}>Anterior</button>
        <button class="btn btn-secondary" onclick="MostLikely.nextCard()">Otra pregunta</button>
      </nav>
    </div>`;
  },

  html_apuntar() {
    const sel = this.eleccion || [];
    return `<div class="ml-apuntar">
      <p class="stage-kicker">Los dedos ya han hablado</p>
      <h2 class="ml-gran ml-gran--s">¿A quién han señalado más?</h2>
      <p class="ml-texto">Toca a uno. Si hubo empate, toca a todos los empatados.</p>
      <div class="ml-opciones">
        ${App.friends.map((n, i) => `<button type="button" class="ml-op${sel.includes(n) ? " sel" : ""}" aria-pressed="${sel.includes(n)}" onclick="MostLikely.marcar(${i})">${App.ficha(n, { tam: "s" })}</button>`).join("")}
      </div>
      <div class="ml-acciones">
        <button class="btn btn-primary ml-btn" data-foco ${sel.length ? "" : "disabled"} onclick="MostLikely.apuntar()">Apuntar</button>
        <button class="btn btn-secondary ml-btn" onclick="MostLikely.ir('pregunta')">Saltar</button>
      </div>
    </div>`;
  },

  html_pasar() {
    const r = this.ronda, n = r.orden[r.turno];
    return this.puerta({
      aviso: "Votos tapados", kicker: `Voto ${r.turno + 1} de ${r.orden.length}`,
      quien: n, titulo: `Móvil para ${this.esc(n)}`,
      texto: r.turno ? "Pásale el móvil sin enseñar la pantalla. Los votos anteriores no se ven." : "Pásale el móvil. Solo tú verás la pregunta y elegirás en privado.",
      boton: `Soy ${this.esc(n)}`, accion: "MostLikely.verVoto()"
    });
  },

  html_votar() {
    const r = this.ronda, n = r.orden[r.turno], sel = this.eleccion;
    return `<div class="ml-votar">
      <p class="stage-kicker">${this.esc(n)} · voto ${r.turno + 1} de ${r.orden.length}</p>
      <p class="ml-text ml-text--v"><span class="ml-pre">¿Quién es más probable que…</span> ${this.esc(this.textoPregunta())}</p>
      <div class="ml-opciones">
        ${r.orden.map((q, i) => `<button type="button" class="ml-op${q === sel ? " sel" : ""}" aria-pressed="${q === sel}" onclick="MostLikely.elegir(${i})">${App.ficha(q, { tam: "s" })}</button>`).join("")}
      </div>
      <div class="ml-acciones">
        <button class="btn btn-primary ml-btn" ${sel ? "" : "disabled"} onclick="MostLikely.guardarVoto()">Votar y tapar</button>
      </div>
      <p class="ml-nota">Puedes elegirte a ti. Al votar se tapa todo y nadie ve tu voto.</p>
    </div>`;
  },

  html_resultado() {
    const r = this.ronda, c = this.recuento(r.votos, r.orden);
    const maxV = Math.max(1, c.max);
    const paso = 0.55; // segundos entre una barra y la siguiente
    const fin = (c.orden.length * paso + 0.4).toFixed(2);
    return `<div class="ml-resultado">
      <p class="stage-kicker">Resultado</p>
      <p class="ml-text ml-text--r"><span class="ml-pre">¿Quién es más probable que…</span> ${this.esc(this.textoPregunta())}</p>
      <ol class="ml-barras">
        ${c.orden.map((x, i) => `<li class="ml-barra${c.ganadores.includes(x.n) ? " gana" : ""}" style="--i:${i};--pct:${Math.round(x.v / maxV * 100)}%;--paso:${paso}s">
          <span class="ml-barra-n">${this.esc(x.n)}</span>
          <span class="ml-barra-b" aria-hidden="true"><span></span></span>
          <span class="ml-barra-v">${this.pl(x.v, "voto", "votos")}</span></li>`).join("")}
      </ol>
      <p class="ml-veredicto" style="--fin:${fin}s">${this.esc(this.veredicto(c.ganadores, c.max))}</p>
      <div class="ml-acciones">
        <button class="btn btn-primary ml-btn" data-foco onclick="MostLikely.nextCard()">Otra pregunta</button>
        <button class="btn btn-secondary ml-btn" onclick="MostLikely.verQuienVoto()">¿Quién votó a quién?</button>
        <button class="btn btn-secondary ml-btn" onclick="MostLikely.verResumen()">Resumen</button>
      </div>
    </div>`;
  },

  html_quien() {
    const r = this.ronda;
    return `<div class="ml-quien">
      <p class="stage-kicker">Votos al descubierto</p>
      <h2 class="ml-gran ml-gran--s">Quién votó a quién</h2>
      <ul class="ml-lista-votos">
        ${r.orden.map(q => `<li><span class="ml-lv-q">${App.ficha(q, { tam: "s" })}</span><span class="ml-lv-f" aria-hidden="true">votó a</span><strong>${r.votos[q] ? App.ficha(r.votos[q], { tam: "s" }) : "—"}</strong></li>`).join("")}
      </ul>
      <div class="ml-acciones">
        <button class="btn btn-primary ml-btn" data-foco onclick="MostLikely.ir('resultado')">Volver al resultado</button>
      </div>
    </div>`;
  },

  html_resumen() {
    const nombres = [...App.friends];
    Object.keys(this.victorias).forEach(n => { if (this.victorias[n] > 0 && !nombres.includes(n)) nombres.push(n); });
    const orden = nombres.map((n, i) => ({ n, v: this.victorias[n] || 0, i })).sort((a, b) => b.v - a.v || a.i - b.i);
    const max = Math.max(1, orden[0] ? orden[0].v : 1);
    const total = orden.reduce((a, x) => a + x.v, 0);
    return `<div class="ml-resumen">
      <p class="stage-kicker">Resumen de la sesión</p>
      <h2 class="ml-gran ml-gran--s">${total ? "Quién ha ganado más veces" : "Aún no ha ganado nadie"}</h2>
      <p class="ml-texto">${total ? `${this.pl(total, "pregunta ganada", "preguntas ganadas")} en total. En un empate ganan todos los empatados.` : "Cuando alguien gane una pregunta, se apuntará aquí."}</p>
      <ol class="ml-barras ml-barras--fijas">
        ${orden.map(x => `<li class="ml-barra${x.v && x.v === orden[0].v ? " gana" : ""}" style="--pct:${Math.round(x.v / max * 100)}%">
          <span class="ml-barra-n">${this.esc(x.n)}</span><span class="ml-barra-b" aria-hidden="true"><span></span></span>
          <span class="ml-barra-v">${this.pl(x.v, "vez", "veces")}</span></li>`).join("")}
      </ol>
      <div class="ml-acciones">
        <button class="btn btn-primary ml-btn" data-foco onclick="MostLikely.cerrarResumen()">Seguir jugando</button>
        ${total ? `<button class="btn btn-secondary ml-btn" onclick="MostLikely.resetResumen()">Poner a cero</button>` : ""}
      </div>
    </div>`;
  },

  // Partida a medias: se guarda el marcador y la ronda; al volver se cae siempre en una puerta, nunca en un voto
  snapshot() {
    const hay = Object.values(this.victorias).some(v => v > 0);
    if (!hay && !(this.ronda && (this.ronda.cerrada || this.ronda.turno))) return null;
    const r = this.ronda ? JSON.parse(JSON.stringify(this.ronda)) : null;
    return { victorias: { ...this.victorias }, fase: this.fase, ronda: r, card: this.current ? this.current.text : null };
  },
  restore(s) {
    this.limpiarCuenta();
    this.victorias = { ...(s.victorias || {}) };
    this.eleccion = null;
    const card = s.card && GAMES_DATA.mostlikely.find(c => c.text === s.card);
    if (card) this.current = card;
    this.ronda = s.ronda || null;
    if (this.ronda && !this.nombresValidos(this.ronda)) this.ronda = null;
    let f = s.fase || "pregunta";
    if (!this.ronda) f = "pregunta";
    else if (f === "votar") f = "pasar"; // el voto a medias se pierde: se vuelve a la puerta
    else if (f === "quien") f = "resultado"; // los votos al descubierto no se retoman
    else if (f === "resumen") f = this.ronda.cerrada ? "resultado" : "pregunta";
    else if (f === "apuntar") f = "pregunta";
    if (f === "pasar" && !(this.ronda.orden && this.ronda.turno < this.ronda.orden.length)) f = "pregunta";
    if (f === "resultado" && !this.ronda.cerrada) f = "pregunta";
    this.fase = f;
    this.pintar(true);
  },
  fresh() { this.victorias = {}; this.ronda = null; this.fase = "pregunta"; this.eleccion = null; }
};

// ==========================================
// 7. SMART 10 (JUEGO DE LAS 10 TAPAS)
// ==========================================
const Smart10 = {
  scores: {}, // Puntuaciones permanentes de la partida { [nombre]: puntos }
  availableCards: [],
  currentCard: null,
  revealedSlots: {}, // { [slotIdx]: { guessedCorrectly: bool, auto: bool } }
  selectedSlotForGuess: null, // tapa abierta pendiente de respuesta
  dicho: false, // pregunta abierta: el jugador ya ha dicho su respuesta en voz alta (hasta entonces no se destapa)
  justRevealed: null, // tapa recién destapada (para animarla una sola vez)
  playerStatus: {}, // { [nombre]: { pot: 0, status: 'active' | 'passed' | 'eliminated' } }
  turnOrder: [],
  currentTurnIdx: 0,
  cardRotationIdx: 0,
  difficulty: 'mezcla', // 'facil' | 'dificil' | 'mezcla'
  HARD_PREFIX: '🔥 Difícil · ',
  phase: 'setup', // setup | card | summary

  esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  },

  isHard(card) { return (card.category || '').startsWith(this.HARD_PREFIX); },

  deckFor(diff) {
    const all = (window.GAMES_DATA && GAMES_DATA.smart10 && GAMES_DATA.smart10.cards) || [];
    if (diff === 'mezcla') return all.slice();
    const hard = diff === 'dificil';
    return all.filter(c => this.isHard(c) === hard);
  },

  init() {
    App.friends.forEach(p => {
      if (this.scores[p] === undefined) this.scores[p] = 0;
    });
    try {
      const d = localStorage.getItem('smart10_difficulty');
      if (['facil', 'dificil', 'mezcla'].includes(d)) this.difficulty = d;
    } catch (e) {}

    this.phase = 'setup';
    document.getElementById("smart10-setup").style.display = "block";
    document.getElementById("smart10-play").style.display = "none";
    document.getElementById("smart10-round-summary").style.display = "none";

    this.renderDifficulty();
    this.renderLeaderboard();
  },

  setDifficulty(d) {
    if (!['facil', 'dificil', 'mezcla'].includes(d)) return;
    if (d !== this.difficulty) {
      window.sound.playClick();
      this.difficulty = d;
      this.availableCards = []; // se vuelve a barajar con la nueva dificultad
      try { localStorage.setItem('smart10_difficulty', d); } catch (e) {}
    }
    this.renderDifficulty();
  },

  renderDifficulty() {
    document.querySelectorAll('#smart10-difficulty [data-diff]').forEach(b => {
      const on = b.dataset.diff === this.difficulty;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      const small = b.querySelector('small');
      if (small) small.textContent = `${this.deckFor(b.dataset.diff).length} tarjetas`;
    });
    const seenEl = document.getElementById("smart10-seen");
    if (seenEl) {
      const pool = this.deckFor(this.difficulty);
      const seen = Memo.count("smart10", pool, c => c.question);
      seenEl.innerHTML = seen
        ? `Ya habéis jugado ${seen} de ${pool.length} en este móvil · <button type="button" class="link-btn" onclick="Smart10.resetSeen()">empezar de cero</button>`
        : `Ninguna jugada todavía en este móvil.`;
    }
  },

  resetSeen() {
    window.sound.playClick();
    Memo.forget("smart10", this.deckFor(this.difficulty), c => c.question);
    this.renderDifficulty();
  },

  get META() { return Number(Ajustes.get("smart10", "meta")) || 0; },

  alCambiarAjustes(key) {
    if (key === "meta") this.renderLeaderboard();
    if (key === "timer" && this.phase === "card") this.updateTurnUI();
  },

  renderLeaderboard() {
    const container = document.getElementById("smart10-leaderboard");
    if (!container) return;
    const rows = App.friends.map((p, i) => ({ p, i, v: this.scores[p] || 0 })).sort((a, b) => b.v - a.v);
    const top = rows.length ? rows[0].v : 0;
    container.innerHTML = rows.map(r => `
      <li class="${top > 0 && r.v === top ? 'lead' : ''}">
        <button type="button" class="icon-btn s10-adj" aria-label="Restar un punto a ${this.esc(r.p)}" onclick="Smart10.ajustar(${r.i}, -1)">−</button>
        <span class="n">${App.ficha(r.p, { tam: "s" })}</span><span class="v">${r.v} pts</span>
        <button type="button" class="icon-btn s10-adj" aria-label="Sumar un punto a ${this.esc(r.p)}" onclick="Smart10.ajustar(${r.i}, 1)">+</button>
      </li>
    `).join('');
    const meta = document.getElementById("smart10-meta");
    if (meta) meta.textContent = this.partidaAcabada ? "Partida terminada: la siguiente tarjeta empieza otra desde cero."
      : this.META ? `Gana quien llegue primero a ${this.META} puntos.` : "Sin meta: jugad las tarjetas que queráis. Podéis poner una en Ajustes.";
  },

  // Corregir el marcador a mano
  ajustar(i, d) {
    const p = App.friends[i];
    if (!p) return;
    window.sound.playTick();
    this.scores[p] = Math.max(0, (this.scores[p] || 0) + d);
    this.renderLeaderboard();
    App.persist();
  },

  startCard() {
    window.sound.playClick();
    if (this.partidaAcabada) { this.scores = {}; this.partidaAcabada = false; }
    // Primero las tarjetas que no han salido en este móvil
    this.currentCard = Memo.pick("smart10", this.deckFor(this.difficulty), c => c.question);
    this.revealedSlots = {};
    this.selectedSlotForGuess = null;
    this.justRevealed = null;

    // Rotar el primer jugador que empieza la tarjeta
    const friends = [...App.friends];
    const offset = this.cardRotationIdx % friends.length;
    this.cardRotationIdx++;
    this.turnOrder = [...friends.slice(offset), ...friends.slice(0, offset)];

    this.playerStatus = {};
    this.turnOrder.forEach(p => {
      this.playerStatus[p] = { pot: 0, status: 'active' };
    });
    this.currentTurnIdx = 0;
    this.showCard();
  },

  // Pinta la tarjeta en juego (también al retomar una partida)
  showCard() {
    this.phase = 'card';
    document.getElementById("smart10-setup").style.display = "none";
    document.getElementById("smart10-round-summary").style.display = "none";
    document.getElementById("smart10-play").style.display = "block";

    const cat = this.currentCard.category || "General";
    const hard = this.isHard(this.currentCard);
    document.getElementById("smart10-category").textContent = hard ? cat.slice(this.HARD_PREFIX.length) : cat;
    const lvl = document.getElementById("smart10-level");
    if (lvl) lvl.hidden = !hard;
    document.getElementById("smart10-question").textContent = this.currentCard.question;
    const instEl = document.getElementById("smart10-instruction");
    if (instEl) {
      if (this.currentCard.type === "open") {
        instEl.textContent = this.currentCard.instruction || "Di tu respuesta en voz alta y destapa para comprobarla.";
      } else {
        instEl.textContent = this.currentCard.instruction || "Toca una tapa y elige qué crees que pone debajo.";
      }
    }

    this.renderSlots();
    this.updateTurnUI();
  },

  updateTurnUI() {
    const activePlayer = this.turnOrder[this.currentTurnIdx];
    const data = this.playerStatus[activePlayer];

    document.getElementById("smart10-active-player").innerHTML = App.ficha(activePlayer, { tam: "s" });
    const potEl = document.getElementById("smart10-round-pot");
    const newPot = `+${data.pot}`;
    potEl.classList.remove('bump');
    if (potEl.textContent !== newPot && data.pot > 0) { void potEl.offsetWidth; potEl.classList.add('bump'); }
    potEl.textContent = newPot;

    const passBtn = document.getElementById("smart10-pass-btn");
    if (data.pot > 0) {
      passBtn.textContent = `Pasar y guardar mis ${data.pot} pts`;
      passBtn.className = "btn btn-success s10-pass";
    } else {
      passBtn.textContent = `Pasar sin arriesgar (0 pts)`;
      passBtn.className = "btn btn-secondary s10-pass";
    }

    // Marcador de la tarjeta: puntos en juego y estado de cada jugador
    const strip = document.getElementById("smart10-players-strip");
    strip.innerHTML = this.turnOrder.map(p => {
      const st = this.playerStatus[p];
      let cls = "s10-row", state = "Sigue en juego";
      if (p === activePlayer) { cls += " is-turn"; state = "Le toca"; }
      else if (st.status === 'passed') { cls += " is-passed"; state = st.pot > 0 ? "Ha pasado y los guarda" : "Ha pasado"; }
      else if (st.status === 'eliminated') { cls += " is-out"; state = "Eliminado"; }
      const pot = st.status === 'eliminated' ? '0' : `+${st.pot}`;
      return `<li class="${cls}"><span class="s10-row-name">${App.ficha(p, { tam: "s" })}</span><span class="s10-row-pot">${pot}</span><span class="s10-row-state">${state}</span></li>`;
    }).join('');
    Reloj.opcional(this, "smart10", document.getElementById("smart10-reloj"), `Que ${activePlayer} responda ya o pase`);
  },

  renderSlots() {
    const container = document.getElementById("smart10-slots");
    container.innerHTML = "";

    const isOpen = (this.currentCard.type === "open");
    const yesLabel = this.esc(this.currentCard.yesText || "Sí / Verdadero");
    const noLabel = this.esc(this.currentCard.noText || "No / Falso");
    const activePlayer = this.esc(this.turnOrder[this.currentTurnIdx]);

    this.currentCard.options.forEach((opt, idx) => {
      const slotData = this.revealedSlots[idx];
      const isRevealed = slotData !== undefined;
      const isSelected = this.selectedSlotForGuess === idx;
      const label = this.esc(opt.label);
      const answerText = this.esc(opt.answer || (opt.correct ? (this.currentCard.yesText || "Sí / Verdadero") : (this.currentCard.noText || "No / Falso")));
      const detail = opt.detail ? `<span class="s10-detail">${this.esc(opt.detail)}</span>` : '';
      const slot = document.createElement("div");

      if (!isRevealed && !isSelected) {
        slot.className = "s10-slot is-closed";
        slot.setAttribute("role", "button");
        slot.tabIndex = 0;
        slot.setAttribute("aria-label", `Tapa ${idx + 1}: ${opt.label}`);
        slot.innerHTML = `
          <span class="s10-num">${idx + 1}</span>
          <span class="s10-label">${label}</span>
          <span class="s10-cover">${isOpen ? "Destapar" : "Responder"}</span>`;
        slot.onclick = () => this.selectSlot(idx);
        slot.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.selectSlot(idx); } };
      } else if (!isRevealed) {
        slot.className = "s10-slot is-open";
        const head = `
          <div class="s10-open-head">
            <span class="s10-num">${idx + 1}</span>
            <span class="s10-label">${label}</span>
            <button type="button" class="s10-close" onclick="Smart10.cancelSelection()">Cerrar</button>
          </div>`;
        if (isOpen && !this.dicho) {
          // Pregunta abierta: primero se dice en voz alta; la respuesta sigue tapada
          slot.innerHTML = head + `
          <p class="s10-ask"><strong>${activePlayer}</strong>, di en voz alta qué crees que pone debajo.</p>
          <div class="s10-choices">
            <button type="button" class="s10-yes" onclick="Smart10.yaDicho()">Ya lo he dicho: destapar</button>
          </div>`;
        } else if (isOpen) {
          // Ya lo ha dicho: se ve la respuesta y el grupo decide si acertó
          slot.innerHTML = head + `
          <div class="s10-reveal"><small>Debajo de la tapa pone</small><strong>${answerText}</strong>${detail}</div>
          <p class="s10-ask">¿Acertó <strong>${activePlayer}</strong> lo que dijo en voz alta?</p>
          <div class="s10-choices judge">
            <button type="button" class="s10-yes" onclick="Smart10.resolveSlot(${idx}, true)">Sí, acertó (+1)</button>
            <button type="button" class="s10-no" onclick="Smart10.resolveSlot(${idx}, false)">No, falló</button>
          </div>`;
        } else {
          // Elección binaria: Sí/No o Verdadero/Falso
          slot.innerHTML = head + `
          <p class="s10-ask">¿Qué crees que pone debajo de la tapa?</p>
          <div class="s10-choices">
            <button type="button" class="s10-yes" onclick="Smart10.makeGuess(${idx}, true)">${yesLabel}</button>
            <button type="button" class="s10-no" onclick="Smart10.makeGuess(${idx}, false)">${noLabel}</button>
          </div>`;
        }
      } else {
        let kind, num, verdict, answer;
        if (slotData.auto) { kind = "is-auto"; num = idx + 1; verdict = "Sin destapar"; answer = answerText; }
        else if (slotData.guessedCorrectly) { kind = "is-right"; num = "✓"; verdict = "Acierto"; answer = answerText; }
        else { kind = "is-wrong"; num = "✗"; verdict = "Fallo"; answer = `Era: ${answerText}`; }
        slot.className = `s10-slot ${kind}${this.justRevealed === idx ? ' flip' : ''}`;
        slot.innerHTML = `
          <span class="s10-num">${num}</span>
          <span class="s10-body"><span class="s10-label">${label}</span><span class="s10-answer">${answer}</span>${detail}</span>
          <span class="s10-verdict">${verdict}</span>`;
      }

      container.appendChild(slot);
    });
    this.justRevealed = null;
  },

  selectSlot(idx) {
    window.sound.playClick();
    this.selectedSlotForGuess = idx;
    this.dicho = false;
    this.renderSlots();
  },

  // Pregunta abierta: ya lo ha dicho en voz alta, ahora sí se destapa
  yaDicho() {
    if (this.selectedSlotForGuess === null) return;
    window.sound.playClick();
    this.dicho = true;
    this.renderSlots();
  },

  cancelSelection() {
    window.sound.playClick();
    this.selectedSlotForGuess = null;
    this.dicho = false;
    this.renderSlots();
  },

  makeGuess(slotIdx, userGuess) {
    const opt = this.currentCard.options[slotIdx];
    this.resolveSlot(slotIdx, userGuess === opt.correct);
  },

  resolveSlot(slotIdx, isSuccess) {
    if (this.revealedSlots[slotIdx]) return; // evita el doble toque
    const activePlayer = this.turnOrder[this.currentTurnIdx];
    this.selectedSlotForGuess = null;
    this.dicho = false;
    this.justRevealed = slotIdx;

    if (isSuccess) {
      window.sound.playCorrect();
      if (navigator.vibrate) navigator.vibrate(60);
      this.revealedSlots[slotIdx] = { guessedCorrectly: true };
      this.playerStatus[activePlayer].pot++;
      this.renderSlots();

      // ¿Se han destapado las 10 tapas?
      if (Object.keys(this.revealedSlots).length === this.currentCard.options.length) {
        this.endRound("Se han destapado las 10 tapas");
        return;
      }
      this.advanceTurn();
    } else {
      window.sound.playBuzzer();
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      this.revealedSlots[slotIdx] = { guessedCorrectly: false };
      // Pierde lo ganado en esta tarjeta
      this.playerStatus[activePlayer].pot = 0;
      this.playerStatus[activePlayer].status = 'eliminated';
      this.renderSlots();

      const remainingActive = this.turnOrder.some(p => this.playerStatus[p].status === 'active');
      if (!remainingActive || Object.keys(this.revealedSlots).length === this.currentCard.options.length) {
        this.endRound(remainingActive ? "Se han destapado las 10 tapas" : "Ya no queda nadie en juego");
        return;
      }
      this.advanceTurn();
    }
  },

  passTurn() {
    window.sound.playClick();
    const activePlayer = this.turnOrder[this.currentTurnIdx];
    this.playerStatus[activePlayer].status = 'passed';
    this.selectedSlotForGuess = null;

    const remainingActive = this.turnOrder.some(p => this.playerStatus[p].status === 'active');
    if (!remainingActive) {
      this.endRound("Todos han pasado o han caído");
      return;
    }
    this.advanceTurn();
  },

  advanceTurn() {
    let nextIdx = (this.currentTurnIdx + 1) % this.turnOrder.length;
    let loops = 0;
    while (this.playerStatus[this.turnOrder[nextIdx]].status !== 'active' && loops < this.turnOrder.length) {
      nextIdx = (nextIdx + 1) % this.turnOrder.length;
      loops++;
    }
    this.currentTurnIdx = nextIdx;
    this.updateTurnUI();
    this.renderSlots(); // la pregunta «¿Acertó X?» nombra al jugador de turno
  },

  // Puntos de la tarjeta para cada jugador. Sin DOM, para poder probarlo.
  // Quien sigue en juego al acabar la tarjeta conserva lo ganado, igual que quien pasó.
  computeGains() {
    return this.turnOrder.map(p => {
      const st = this.playerStatus[p];
      if (st.status === 'eliminated') return { player: p, pts: 0, kind: 'eliminated', why: 'eliminado por fallar' };
      if (st.pot > 0) return { player: p, pts: st.pot, kind: st.status, why: st.status === 'passed' ? 'pasó y los guardó' : 'seguía en juego al acabar la tarjeta' };
      if (st.status === 'passed') return { player: p, pts: 0, kind: 'passed', why: 'pasó sin arriesgar' };
      return { player: p, pts: 0, kind: 'active', why: 'no le volvió el turno' };
    });
  },

  endRound(reason) {
    window.sound.playFanfare();
    if (this.reloj) this.reloj.parar();
    this.phase = 'summary';
    this.selectedSlotForGuess = null;

    // Destapar las que nadie levantó
    this.currentCard.options.forEach((opt, idx) => {
      if (!this.revealedSlots[idx]) this.revealedSlots[idx] = { auto: true };
    });
    this.renderSlots();

    const gains = this.computeGains();
    gains.forEach(g => { this.scores[g.player] = (this.scores[g.player] || 0) + g.pts; });

    // ¿Alguien llega a la meta?
    let fin = "";
    const meta = this.META;
    const top = Math.max(0, ...Object.values(this.scores));
    if (meta && top >= meta) {
      const w = Object.keys(this.scores).filter(p => this.scores[p] === top);
      this.partidaAcabada = true;
      Liga.award("smart10", w, 3, `Gana la partida a ${meta} puntos`);
      fin = `<p class="s10-final">¡${this.esc(w.join(" y "))} ${w.length > 1 ? "ganan" : "gana"} la partida con ${top} puntos!</p>`;
    }
    const nextBtn = document.getElementById("smart10-next-btn");
    if (nextBtn) nextBtn.textContent = this.partidaAcabada ? "Nueva partida" : "Siguiente tarjeta";

    document.getElementById("smart10-round-gains").innerHTML = `${fin}
      <p class="s10-reason">${this.esc(reason)}</p>
      <ol class="s10-gains">
        ${gains.map((g, i) => `
          <li class="s10-gain ${g.pts > 0 ? 'won' : g.kind === 'eliminated' ? 'out' : ''}" style="--i:${i}">
            <span class="n">${this.esc(g.player)}</span>
            <span class="pts">+${g.pts}<span class="tot">${this.scores[g.player]} en total</span></span>
            <span class="why">${g.why}</span>
          </li>`).join('')}
      </ol>`;

    this.renderLeaderboard();
    document.getElementById("smart10-play").style.display = "none";
    document.getElementById("smart10-round-summary").style.display = "block";
  },

  // ---- Partida a medias: marcador y, si la hay, la tarjeta en juego ----
  snapshot() {
    const anyScore = Object.values(this.scores).some(v => v > 0);
    if (this.phase !== 'card' && !anyScore) return null;
    const s = { scores: this.scores, cardRotationIdx: this.cardRotationIdx, phase: this.phase, partidaAcabada: !!this.partidaAcabada };
    if (this.phase === 'card') {
      Object.assign(s, { currentCard: this.currentCard, revealedSlots: this.revealedSlots,
        playerStatus: this.playerStatus, turnOrder: this.turnOrder, currentTurnIdx: this.currentTurnIdx });
    }
    return s;
  },

  restore(s) {
    Object.assign(this, s);
    this.selectedSlotForGuess = null;
    this.dicho = false;
    this.justRevealed = null;
    if (s.phase === 'card' && this.currentCard) {
      this.showCard();
    } else {
      this.init();
    }
  },

  fresh() { this.scores = {}; this.cardRotationIdx = 0; this.phase = 'setup'; this.partidaAcabada = false; },

  resetScores() {
    window.sound.playClick();
    this.fresh();
    Saved.clear("smart10");
    this.init();
  }
};

/* =====================================================================
   8. CONTROLADOR: ACERTIJOS Y TED-ED RIDDLES
   ===================================================================== */
// Cuadrícula numerada de un mazo (Acertijos, Black Stories): saltar a uno, y los resueltos en rojo.
// El juego define KEY, GRID (id del contenedor), NAME (nombre global), deck, currentIndex, idOf y go(i).
const DeckGrid = {
  key(g) { return "resueltos_" + g.KEY; },
  solved(g) { return new Set(App.readJSON(this.key(g), [])); },
  toggleSolved(g) {
    const id = g.idOf(g.deck[g.currentIndex]);
    const s = this.solved(g);
    if (s.has(id)) { s.delete(id); window.sound.playClick(); }
    else { s.add(id); window.sound.playCorrect(); if (navigator.vibrate) navigator.vibrate(40); }
    App.writeJSON(this.key(g), [...s]);
    this.paint(g);
  },
  toggle(g) {
    const el = document.getElementById(g.GRID);
    window.sound.playClick();
    el.hidden = !el.hidden;
    this.paint(g);
    if (!el.hidden) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  },
  jump(g, i) {
    document.getElementById(g.GRID).hidden = true;
    window.sound.playClick();
    g.go(i);
  },
  paint(g) {
    if (!g.deck.length) return;
    const s = this.solved(g);
    const cur = g.idOf(g.deck[g.currentIndex]);
    const btn = document.getElementById(g.GRID + "-solved");
    if (btn) {
      const on = s.has(cur);
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", on);
      btn.textContent = on ? g.SOLVED_TXT[1] : g.SOLVED_TXT[0];
    }
    const el = document.getElementById(g.GRID);
    if (!el || el.hidden) return;
    const seen = Memo.get(g.KEY);
    const n = g.deck.filter(x => s.has(g.idOf(x))).length;
    el.innerHTML = `
      <p class="deck-grid-head"><strong>${n}</strong> de ${g.deck.length} ${g.SOLVED_TXT[2]} <span class="deck-grid-key"><i class="k-res"></i>resuelto <i class="k-cur"></i>el de ahora</span></p>
      <div class="deck-grid-nums">${g.deck.map((x, i) => {
        const id = g.idOf(x);
        const cls = [s.has(id) ? "resuelto" : "", i === g.currentIndex ? "actual" : "", seen.has(id) ? "visto" : ""].join(" ").trim();
        const t = String(id).replace(/"/g, "&quot;");
        return `<button type="button" class="dg-n ${cls}" title="${t}" aria-label="${i + 1}: ${t}${s.has(id) ? ", resuelto" : ""}" onclick="DeckGrid.jump(${g.NAME}, ${i})">${i + 1}</button>`;
      }).join("")}</div>`;
  }
};

const Riddles = {
  KEY: "riddles",
  GRID: "riddle-grid",
  NAME: "Riddles",
  SOLVED_TXT: ["Marcar como resuelto", "Resuelto · tocar para quitar", "resueltos"],

  alCambiarAjustes(key) { if (key === "timer") Reloj.opcional(this, "riddles", document.getElementById("riddle-reloj"), "Mirad las pistas o la solución", true); },
  pool: [],
  deck: [],
  currentIndex: 0,
  hintsShown: 0,
  solutionShown: false,

  idOf: r => r.title,

  init() {
    this.pool = [...(window.GAMES_DATA?.riddles || [])];
    const byId = new Map(this.pool.map(r => [this.idOf(r), r]));
    const { order, pos } = Deck.open(this.KEY, this.pool, this.idOf, "riddles_current");
    this.deck = order.map(id => byId.get(id));
    this.currentIndex = pos;
    this.renderCurrentRiddle();
  },

  renderSeen() {
    const el = document.getElementById("riddle-seen");
    if (!el) return;
    const n = Memo.count(this.KEY, this.pool, this.idOf);
    el.innerHTML = `Vistos ${n} de ${this.pool.length} en este móvil` +
      (n > 1 ? ` · <button type="button" class="link-btn" onclick="Riddles.resetSeen()">empezar de cero</button>` : "");
  },

  async resetSeen() {
    window.sound.playClick();
    const ok = await Dialogo.confirmar({ titulo: "¿Empezar de cero?", texto: "Se barajan los acertijos y se olvida cuáles habéis visto en este móvil.", si: "Barajar" });
    if (!ok) return;
    const { order } = Deck.reset(this.KEY, this.pool, this.idOf);
    const byId = new Map(this.pool.map(r => [this.idOf(r), r]));
    this.deck = order.map(id => byId.get(id));
    this.currentIndex = 0;
    this.renderCurrentRiddle();
  },

  renderCurrentRiddle() {
    if (!this.deck.length) return;
    const r = this.deck[this.currentIndex];
    this.solutionShown = false;

    document.getElementById("riddle-tag").textContent = r.tag || "TED-ED";
    document.getElementById("riddle-difficulty").textContent = r.difficulty || "Lógica";
    document.getElementById("riddle-title").textContent = r.title;
    document.getElementById("riddle-premise").innerHTML = r.premise;
    Memo.mark(this.KEY, r.title);
    Deck.save(this.KEY, this.deck.map(this.idOf), this.currentIndex);
    try { localStorage.setItem("riddles_current", r.title); } catch (e) {}
    this.renderSeen();
    document.getElementById("riddle-pos").textContent = `${this.currentIndex + 1} / ${this.deck.length}`;
    document.getElementById("riddle-prev").disabled = this.currentIndex === 0;
    DeckGrid.paint(this);
    Reloj.opcional(this, "riddles", document.getElementById("riddle-reloj"), "Mirad las pistas o la solución", true);

    document.getElementById("riddle-solution-box").style.display = "none";
    document.getElementById("riddle-solution-content").innerHTML = r.solution;
    document.getElementById("riddle-btn-reveal").textContent = "Ver la solución";

    this.hintsShown = 0;
    this.renderHints();
  },

  // Las pistas salen de una en una: se ven las ya abiertas y un solo botón para la siguiente.
  renderHints() {
    const r = this.deck[this.currentIndex];
    const list = document.getElementById("riddle-hints-list");
    if (!r || !list) return;
    const hints = r.hints || [];
    list.innerHTML = "";
    for (let i = 0; i < this.hintsShown && i < hints.length; i++) {
      const d = document.createElement("div");
      d.className = "hint-item is-open";
      d.id = `riddle-hint-${i}`;
      d.innerHTML = `<span class="hint-n">Pista ${i + 1}</span><span class="hint-text">${hints[i]}</span>`;
      list.appendChild(d);
    }
    if (this.hintsShown < hints.length) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hint-item";
      b.id = "riddle-hint-next";
      b.innerHTML = `<span class="hint-n">Pista ${this.hintsShown + 1}</span><span class="hint-cta">Ver pista ${this.hintsShown + 1}</span>`;
      b.onclick = () => this.revealHint();
      list.appendChild(b);
    }
  },

  revealHint() {
    const r = this.deck[this.currentIndex];
    if (!r || this.hintsShown >= (r.hints || []).length) return;
    window.sound.playSecret();
    this.hintsShown++;
    this.renderHints();
  },

  toggleSolution() {
    const box = document.getElementById("riddle-solution-box");
    const btn = document.getElementById("riddle-btn-reveal");
    this.solutionShown = !this.solutionShown;
    box.style.display = this.solutionShown ? "block" : "none";
    btn.textContent = this.solutionShown ? "Ocultar la solución" : "Ver la solución";
    if (this.solutionShown) { window.sound.playCorrect(); box.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    else window.sound.playClick();
  },

  go(i) {
    this.currentIndex = i;
    this.renderCurrentRiddle();
    document.getElementById("riddle-title").scrollIntoView({ behavior: "smooth", block: "center" });
  },

  prevRiddle() {
    if (this.currentIndex === 0) return;
    window.sound.playClick();
    this.go(this.currentIndex - 1);
  },

  async nextRiddle() {
    window.sound.playClick();
    if (this.currentIndex + 1 < this.deck.length) return this.go(this.currentIndex + 1);
    const ok = await Dialogo.confirmar({ sello: { texto: "Completo", tono: "ok" }, titulo: `Habéis visto los ${this.deck.length}`, texto: "¿Barajamos y empezamos otra vez?", si: "Barajar", no: "Ahora no" });
    if (ok) { Deck.reset(this.KEY, this.pool, this.idOf); this.init(); }
  }
};

/* =====================================================================
   9. CONTROLADOR: BLACK STORIES (MISTERIOS DE PENSAMIENTO LATERAL)
   ===================================================================== */
const BlackStories = {
  KEY: "blackstories",
  GRID: "bs-grid",
  NAME: "BlackStories",
  SOLVED_TXT: ["Marcar como resuelta", "Resuelta · tocar para quitar", "resueltas"],

  alCambiarAjustes(key) { if (key === "timer") Reloj.opcional(this, "blackstories", document.getElementById("bs-reloj"), "El narrador puede dar una pista o contar la solución", true); },
  pool: [],
  deck: [],
  currentIndex: 0,
  solutionShown: false,

  idOf: s => s.title,

  init() {
    this.pool = [...(window.GAMES_DATA?.blackstories || [])];
    const byId = new Map(this.pool.map(x => [this.idOf(x), x]));
    const { order, pos } = Deck.open(this.KEY, this.pool, this.idOf, "bs_current");
    this.deck = order.map(id => byId.get(id));
    this.currentIndex = pos;
    this.renderCurrentStory();
  },

  renderSeen() {
    const el = document.getElementById("bs-seen");
    if (!el) return;
    const n = Memo.count(this.KEY, this.pool, this.idOf);
    el.innerHTML = `Vistas ${n} de ${this.pool.length} en este móvil` +
      (n > 1 ? ` · <button type="button" class="link-btn" onclick="BlackStories.resetSeen()">empezar de cero</button>` : "");
  },

  async resetSeen() {
    window.sound.playClick();
    const ok = await Dialogo.confirmar({ titulo: "¿Empezar de cero?", texto: "Se barajan las historias y se olvida cuáles habéis visto en este móvil.", si: "Barajar" });
    if (!ok) return;
    Deck.reset(this.KEY, this.pool, this.idOf);
    this.init();
  },

  renderCurrentStory() {
    if (!this.deck.length) return;
    const s = this.deck[this.currentIndex];
    this.solutionShown = false;

    document.getElementById("bs-title").textContent = s.title;
    Memo.mark(this.KEY, s.title);
    Deck.save(this.KEY, this.deck.map(this.idOf), this.currentIndex);
    try { localStorage.setItem("bs_current", s.title); } catch (e) {}
    this.renderSeen();
    document.getElementById("bs-pos").textContent = `${this.currentIndex + 1} / ${this.deck.length}`;
    document.getElementById("bs-prev").disabled = this.currentIndex === 0;
    DeckGrid.paint(this);
    Reloj.opcional(this, "blackstories", document.getElementById("bs-reloj"), "El narrador puede dar una pista o contar la solución", true);
    document.getElementById("bs-difficulty").textContent = s.difficulty || "Misterio";
    document.getElementById("bs-premise").textContent = `«${s.premise}»`;

    document.getElementById("bs-solution-box").style.display = "none";
    document.getElementById("bs-solution-content").innerHTML = s.solution;
    document.getElementById("bs-btn-reveal").textContent = "Leer la solución en secreto";

    const hints = document.getElementById("bs-hints-list");
    hints.innerHTML = "";
    if (s.hints && s.hints.length) {
      const ul = document.createElement("ul");
      ul.className = "bs-hints";
      s.hints.forEach(h => { const li = document.createElement("li"); li.textContent = h; ul.appendChild(li); });
      hints.appendChild(ul);
    }
  },

  toggleSolution() {
    window.sound.playClick();
    const box = document.getElementById("bs-solution-box");
    const btn = document.getElementById("bs-btn-reveal");
    this.solutionShown = !this.solutionShown;
    box.style.display = this.solutionShown ? "block" : "none";
    btn.textContent = this.solutionShown ? "Ocultar la solución" : "Leer la solución en secreto";
    if (this.solutionShown) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  },

  flash(cls) {
    const card = document.querySelector("#view-blackstories .deck-card");
    if (!card) return;
    card.classList.remove("flash-yes", "flash-no", "flash-meh");
    void card.offsetWidth;
    card.classList.add(cls);
  },

  answerYes() {
    window.sound.playCorrect();
    if (navigator.vibrate) navigator.vibrate(60);
    this.flash("flash-yes");
  },

  answerNo() {
    window.sound.playBuzzer();
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
    this.flash("flash-no");
  },

  answerIrrelevant() {
    window.sound.playTick();
    if (navigator.vibrate) navigator.vibrate(40);
    this.flash("flash-meh");
  },

  go(i) {
    this.currentIndex = i;
    this.renderCurrentStory();
    document.getElementById("bs-title").scrollIntoView({ behavior: "smooth", block: "center" });
  },

  prevStory() {
    if (this.currentIndex === 0) return;
    window.sound.playClick();
    this.go(this.currentIndex - 1);
  },

  async nextStory() {
    if (this.currentIndex + 1 < this.deck.length) { window.sound.playClick(); return this.go(this.currentIndex + 1); }
    const ok = await Dialogo.confirmar({ sello: { texto: "Completo", tono: "ok" }, titulo: `Habéis resuelto las ${this.deck.length}`, texto: "¿Barajamos y empezamos otra vez?", si: "Barajar", no: "Ahora no" });
    if (ok) { Deck.reset(this.KEY, this.pool, this.idOf); this.init(); }
  }
};

// Arrancar aplicación al cargar el DOM
document.addEventListener("DOMContentLoaded", () => App.init());
