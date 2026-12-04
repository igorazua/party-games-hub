// LÓGICA PRINCIPAL DEL PARTY GAMES HUB
const App = {
  currentGame: null,
  friends: ["Igor", "Carlos", "Laura", "Dani", "Bea", "Alex"],

  init() {
    // Gastos vive ahora en /gastos/: los enlaces de invitación antiguos (#gastos=código) se mandan allí
    if (/gastos=/.test(location.hash)) {
      location.replace("gastos/" + location.hash);
      return;
    }

    // Cargar amigos guardados
    const saved = localStorage.getItem("party_hub_friends");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 3) {
          this.friends = parsed;
        }
      } catch (e) {}
    }
    this.updateFriendsSummary();
    this.renderFriendsTags();
    this.buildShells();
    this.renderCounts();

    // Event listeners de cabecera
    document.getElementById("btn-back-menu").addEventListener("click", () => this.back());
    document.getElementById("btn-sound").addEventListener("click", () => this.toggleSound());
    document.getElementById("btn-rules").addEventListener("click", () => this.openRules());
    document.getElementById("btn-open-friends").addEventListener("click", () => this.openFriends());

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
    document.getElementById("hub-install-close").onclick = () => {
      window.sound.playClick();
      try { localStorage.setItem("party_hub_install_no", String(Date.now())); } catch (e) {}
      box.hidden = true;
    };
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios) {
      text.innerHTML = "Instálala y funcionará sin internet: pulsa <strong>Compartir</strong> y luego <strong>Añadir a pantalla de inicio</strong>.";
      btn.hidden = true;
      box.hidden = false;
      return;
    }
    window.addEventListener("beforeinstallprompt", e => {
      e.preventDefault();
      this._installEvent = e;
      box.hidden = false;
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
    this._asking = null;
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
    tres: "3 en raya infinito"
  },

  // Controlador de cada juego (Logic, Cuatro y Tres viven en sus propios ficheros)
  game(id) {
    const map = {
      spyfall: Spyfall, undercover: Undercover, wavelength: Wavelength, timesup: TimesUp,
      justone: JustOne, mostlikely: MostLikely, smart10: Smart10, riddles: Riddles, blackstories: BlackStories,
      logic: typeof Logic !== "undefined" ? Logic : null,
      cuatro: typeof Cuatro !== "undefined" ? Cuatro : null,
      tres: typeof Tres !== "undefined" ? Tres : null
    };
    return map[id] || null;
  },

  // ===== Partida a medias (como en When I Dream) =====
  _asking: null,

  // Guarda la partida del juego abierto; si ha terminado, borra lo guardado
  persist() {
    const id = this.currentGame;
    if (!id || this._asking) return;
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
      G.init();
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
    box.hidden = !best;
    if (!best) return;
    document.getElementById("hub-resume-text").innerHTML =
      `Tienes una partida a medias de <strong>${this.TITLES[best.id]}</strong> · ${Saved.ago(best.r.t)}`;
    document.getElementById("hub-resume-btn").onclick = () => this.openGame(best.id, true);
  },

  // Pantalla actual fuera de los juegos
  section: "hub",

  showView(id, title, subtitle, icon) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.getElementById(`view-${id}`).classList.add("active");
    document.getElementById("btn-back-menu").style.display = id === "hub" ? "none" : "flex";
    document.getElementById("btn-rules").style.display = id === "gastos" || id === "home" ? "none" : "flex";
    document.getElementById("app-title").textContent = title;
    document.getElementById("app-subtitle").textContent = subtitle;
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
    this.stopTimers();
    this.currentGame = null;
    this.showView("hub", "Modo Avión", "Juegos de viaje · sin internet", "brand");
  },

  back() {
    if (this.currentGame) this.goToHub();
    else this.goHome();
  },

  updateFriendsSummary() {
    const el = document.getElementById("friends-summary");
    if (el) el.textContent = `${this.friends.length} amigos: ${this.friends.slice(0, 4).join(", ")}${this.friends.length > 4 ? "..." : ""}`;
    const av = document.getElementById("friends-avatars");
    if (av) {
      const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
      const shown = this.friends.slice(0, 6);
      av.innerHTML = shown.map((n, i) =>
        `<span class="avatar ${i % 2 ? "o" : "b"}" title="${esc(n)}">${esc((n.trim()[0] || "?").toUpperCase())}</span>`
      ).join("") + (this.friends.length > 6 ? `<span class="avatar more">+${this.friends.length - 6}</span>` : "");
    }
  },

  renderFriendsTags() {
    const container = document.getElementById("friends-tags-list");
    if (!container) return;
    container.innerHTML = "";
    this.friends.forEach((name, idx) => {
      const tag = document.createElement("div");
      tag.className = "player-tag";
      tag.innerHTML = `<span>${name}</span> ${this.friends.length > 3 ? `<span class="remove-tag" onclick="App.removeFriend(${idx})">✕</span>` : ''}`;
      container.appendChild(tag);
    });
  },

  addFriend() {
    const input = document.getElementById("new-friend-input");
    const val = input.value.trim();
    if (val && !this.friends.includes(val)) {
      this.friends.push(val);
      localStorage.setItem("party_hub_friends", JSON.stringify(this.friends));
      input.value = "";
      this.updateFriendsSummary();
      this.renderFriendsTags();
      window.sound.playClick();
    }
  },

  removeFriend(idx) {
    if (this.friends.length > 3) {
      this.friends.splice(idx, 1);
      localStorage.setItem("party_hub_friends", JSON.stringify(this.friends));
      this.updateFriendsSummary();
      this.renderFriendsTags();
      window.sound.playClick();
    }
  },

  openFriends() {
    window.sound.playClick();
    document.getElementById("modal-friends").classList.add("active");
  },

  closeFriends() {
    window.sound.playClick();
    document.getElementById("modal-friends").classList.remove("active");
  },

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
                 <li>El Psíquico ve un espectro (ej: <em>Comida basura <-> Alta cocina</em>) y la ubicación exacta del dial (la zona diana).</li>
                 <li>El Psíquico dice una única pista para guiar al equipo (ej: <em>"Una hamburguesa gourmet trufada"</em>).</li>
                 <li>El equipo debate abiertamente y coloca el selector donde cree que cae la pista.</li>
                 <li>¡Se revela el resultado y se suman de 2 a 4 puntos según la precisión!</li>
               </ul>`
      },
      timesup: {
        title: "Reglas: Time's Up!",
        body: `<p><strong>Objetivo:</strong> Adivinar el mayor número de cartas por turnos de 45 segundos.</p>
               <ul>
                 <li><strong>Ronda 1:</strong> Todo vale. Describe la carta con todas las palabras que quieras (sin decir el nombre ni derivados).</li>
                 <li><strong>Ronda 2:</strong> ¡Solo UNA palabra de pista por carta! El equipo solo puede dar una respuesta.</li>
                 <li><strong>Ronda 3:</strong> ¡Mímica y onomatopeyas puras! Prohibido hablar.</li>
               </ul>`
      },
      justone: {
        title: "Reglas: Just One (Solo Uno)",
        body: `<p><strong>Objetivo:</strong> Cooperativo: conseguir el máximo aciertos posible de 13 cartas.</p>
               <ul>
                 <li>Un jugador cierra los ojos (el que adivina).</li>
                 <li>Los otros amigos ven la palabra secreta y escriben <strong>una única palabra de pista</strong> en secreto.</li>
                 <li>¡Regla de oro! Si dos amigos escriben la misma palabra (o raíz), se anulan y se borran.</li>
                 <li>El adivinador abre los ojos y con las pistas supervivientes tiene un solo intento.</li>
               </ul>`
      },
      mostlikely: {
        title: "Reglas: ¿Quién es más probable?",
        body: `<p><strong>Objetivo:</strong> Risas y confesiones de viaje.</p>
               <ul>
                 <li>Se lee la tarjeta en voz alta.</li>
                 <li>Se pulsa la cuenta atrás: <em>3, 2, 1...</em></li>
                 <li>Al decir ¡YA!, todos señalan simultáneamente con el dedo al amigo que mejor encaje.</li>
                 <li>El más votado puede dar explicaciones o tomar un trago según vuestras normas de fiesta.</li>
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
      logic: {
        title: "Reglas: Lógica y Series",
        body: `<p><strong>Objetivo:</strong> Acertar qué viene después en cada serie o resolver el reto de lógica.</p>
               <ul>
                 <li>Elegid el tipo de retos: <strong>números, letras, patrones, lógica</strong> o todos mezclados.</li>
                 <li><strong>Solo:</strong> juegas tú para batir tu récord y tu mejor racha de aciertos seguidos. No se repiten retos hasta que los hayas visto todos.</li>
                 <li><strong>♾️ Series infinitas:</strong> series de números generadas al azar, nunca se acaban.</li>
                 <li><strong>Todos juntos:</strong> debatís y respondéis en equipo para batir vuestro récord.</li>
                 <li><strong>Por turnos:</strong> cada reto le toca a un amigo y gana quien más puntos sume.</li>
                 <li>Acierto = <strong>1 punto</strong>. Si pedís la pista, el acierto vale <strong>0,5</strong>.</li>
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
      if (Array.isArray(v)) el.textContent = el.textContent.replace(/^\d+/, v.length);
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
    bodyEl.innerHTML = current.body;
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
    if (history.state && history.state.game) history.replaceState({ game: gameId }, "");
    else history.pushState({ game: gameId }, "");
    this.currentGame = gameId;
    this.markPlayed(gameId);

    // Cambiar vista activa
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const view = document.getElementById(`view-${gameId}`);
    if (view) view.classList.add("active");

    // Header updates
    document.getElementById("btn-back-menu").style.display = "flex";
    document.getElementById("btn-rules").style.display = "flex";

    document.getElementById("app-title").textContent = this.TITLES[gameId] || "Modo Avión";
    document.getElementById("app-subtitle").textContent = "En Juego";

    // Tema visual por juego (color de acento e icono de cabecera)
    document.body.dataset.game = gameId;
    const cover = document.querySelector(`.game-item.${gameId} .game-cover`);
    const tile = document.querySelector(`.game-item.${gameId} .game-icon-box`);
    if (cover) {
      const ico = cover.getAttribute("src").replace("assets/juegos/", "assets/juegos/ico/");
      document.querySelector(".logo-icon").innerHTML = `<img class="game-ico" src="${ico}" alt="">`;
    } else if (tile) document.querySelector(".logo-icon").innerHTML = tile.innerHTML;
    window.scrollTo(0, 0);

    // Inicializar el juego; si hay una partida a medias, se ofrece seguirla
    const G = this.game(gameId);
    if (!G) return;
    const saved = G.restore ? Saved.get(gameId) : null;
    if (saved && resume === true) this.resumeGame(gameId, saved);
    else if (saved) { G.init(); this.askResume(gameId, saved); }
    else G.init();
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
    // Volver desde dentro de la app: deshacer la entrada del juego en el historial
    if (!fromHistory && history.state && history.state.game) { this._skipPop = true; history.back(); }
    this.persist();
    this.stopTimers();
    this.currentGame = null;
    this.showView("hub", "Modo Avión", "Juegos de viaje · sin internet", "brand");
    this.renderResumeBanner();
  },

  stopTimers() {
    if (Spyfall.timerInterval) clearInterval(Spyfall.timerInterval);
    if (TimesUp.timerInterval) clearInterval(TimesUp.timerInterval);
    if (MostLikely.countdownInterval) clearInterval(MostLikely.countdownInterval);
  },

  // ===== Filtros de la portada: todos / en grupo / para dos / solo =====
  FILTER_HINTS: {
    todos: "",
    grupo: "Para 4 o más, pasando un solo móvil.",
    dos: "Para jugar con quien tienes al lado: avión, tren, terraza…",
    solo: "Para cuando vas por tu cuenta."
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
// 1. EL ESPÍA (SPYFALL)
// ==========================================
const Spyfall = {
  players: [],
  location: null,
  roles: {},
  currentIndex: 0,
  isCardRevealed: false,
  timerSeconds: 360,
  timerInterval: null,
  isPaused: false,
  phase: "setup", // setup | reveal | play | done

  // La fase se marca en la vista para que el CSS decida qué se ve en móvil y en escritorio
  setPhase(phase) {
    this.phase = phase;
    document.getElementById("view-spyfall").dataset.phase = phase;
  },

  locItems() {
    return GAMES_DATA.spyfall.locations
      .map(loc => `<li class="spy-loc"><span aria-hidden="true">${loc.emoji}</span> ${loc.name}</li>`).join("");
  },

  init() {
    this.setPhase("setup");
    clearTimeout(this._stampTimer);
    const names = App.friends || [];
    document.getElementById("spyfall-players").textContent = names.length
      ? `Jugáis ${names.length}: ${names.join(", ")}.`
      : "Añade a tus amigos en la portada para repartir los papeles.";
    document.getElementById("spyfall-locs-aside").innerHTML = this.locItems();
    document.getElementById("spyfall-setup").style.display = "block";
    document.getElementById("spyfall-reveal").style.display = "none";
    document.getElementById("spyfall-play").style.display = "none";
    document.getElementById("spyfall-result").style.display = "none";
  },

  startReveal() {
    window.sound.playClick();
    const pick = name => (document.querySelector(`input[name="${name}"]:checked`) || {}).value;
    const timeMin = parseInt(pick("spyfall-time")) || 6;
    const numSpies = parseInt(pick("spyfall-spies")) || 1;
    this.timerSeconds = timeMin * 60;

    // Seleccionar ubicación aleatoria
    this.location = Memo.pick("spyfall", GAMES_DATA.spyfall.locations, l => l.name);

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

    this.currentIndex = 0;
    this.showPlayerReveal();
  },

  showPlayerReveal() {
    this.isCardRevealed = false;
    this.setPhase("reveal");
    document.getElementById("spyfall-setup").style.display = "none";
    document.getElementById("spyfall-reveal").style.display = "block";

    const playerName = this.players[this.currentIndex];
    document.getElementById("spyfall-player-turn").textContent = `Turno de ${playerName}`;

    const cardBox = document.getElementById("spyfall-card-box");
    cardBox.className = "secret-card-container dossier";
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

      if (data.isSpy) {
        cardBox.className = "secret-card-container dossier spy-revealed";
        roleContent.innerHTML = `
          <span class="stamp stamp--bad dossier-stamp">Espía</span>
          <span class="dossier-text">No sabes dónde estáis. Escucha las preguntas, finge que lo sabes e intenta adivinar el lugar.</span>
        `;
      } else {
        cardBox.className = "secret-card-container dossier revealed";
        roleContent.innerHTML = `
          <span class="dossier-label">Lugar</span>
          <span class="dossier-place">${data.location}</span>
          <span class="dossier-label">Tu papel</span>
          <span class="dossier-role">${data.role}</span>
        `;
      }
      nextBtn.style.display = "block";
    } else {
      window.sound.playClick();
      cardBox.className = "secret-card-container dossier";
      hiddenState.style.display = "block";
      shownState.style.display = "none";
    }
  },

  nextPlayer() {
    window.sound.playClick();
    this.currentIndex++;
    if (this.currentIndex < this.players.length) {
      this.showPlayerReveal();
    } else {
      this.startPlayPhase();
    }
  },

  startPlayPhase() {
    this.setPhase("play");
    document.getElementById("spyfall-reveal").style.display = "none";
    document.getElementById("spyfall-play").style.display = "block";
    this.isPaused = false;
    document.getElementById("spyfall-pause-btn").textContent = "Pausar";
    this.updateTimerDisplay();

    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      if (!this.isPaused) {
        this.timerSeconds--;
        if (this.timerSeconds <= 10 && this.timerSeconds > 0) {
          window.sound.playTick();
        }
        if (this.timerSeconds <= 0) {
          clearInterval(this.timerInterval);
          window.sound.playTimeUp();
          this.endGame();
        }
        this.updateTimerDisplay();
      }
    }, 1000);
  },

  updateTimerDisplay() {
    const mins = Math.floor(this.timerSeconds / 60);
    const secs = this.timerSeconds % 60;
    const str = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const el = document.getElementById("spyfall-timer");
    el.textContent = str;
    if (this.timerSeconds <= 30) {
      el.classList.add("urgent");
    } else {
      el.classList.remove("urgent");
    }
  },

  toggleTimer() {
    window.sound.playClick();
    this.isPaused = !this.isPaused;
    document.getElementById("spyfall-pause-btn").textContent = this.isPaused ? "Reanudar" : "Pausar";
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

  endGame() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.setPhase("done");
    Saved.clear("spyfall");
    window.sound.playFanfare();
    document.getElementById("spyfall-play").style.display = "none";
    document.getElementById("spyfall-result").style.display = "block";

    const locBox = document.getElementById("spyfall-res-loc");
    const spyBox = document.getElementById("spyfall-res-spy");
    locBox.replaceChildren();
    spyBox.replaceChildren();
    const spies = this.players.filter(p => this.roles[p].isSpy);
    document.getElementById("spyfall-res-spy-label").textContent = spies.length > 1 ? "Los espías eran" : "El espía era";
    // Los sellos caen después de la fanfarria, uno tras otro
    clearTimeout(this._stampTimer);
    this._stampTimer = setTimeout(() => {
      App.stamp(locBox, this.location.name, { tone: "ink" });
      this._stampTimer = setTimeout(() => App.stamp(spyBox, spies.join(" y ") || "Nadie", { tone: "bad" }), 450);
    }, 700);
    const ask = document.getElementById("spyfall-liga");
    if (ask) ask.hidden = false;
  },

  // Al acabar, el grupo dice quién se lleva la ronda y suma en la Liga del viaje
  ligaResult(spyWon) {
    const ask = document.getElementById("spyfall-liga");
    if (ask) ask.hidden = true;
    const spies = this.players.filter(p => this.roles[p] && this.roles[p].isSpy);
    if (spyWon) Liga.award("spyfall", spies, 3, `El espía se salió con la suya en ${this.location.name}`);
    else Liga.award("spyfall", this.players.filter(p => !spies.includes(p)), 1, `Pillado el espía en ${this.location.name}`);
  },

  // Partida a medias: se vuelve a «Pasa el móvil a…» con la carta tapada, o al reloj en pausa
  snapshot() {
    if (this.phase !== "reveal" && this.phase !== "play") return null;
    return { phase: this.phase, players: this.players, roles: this.roles, location: this.location,
             currentIndex: this.currentIndex, timerSeconds: this.timerSeconds };
  },

  restore(s) {
    Object.assign(this, s);
    document.getElementById("spyfall-setup").style.display = "none";
    document.getElementById("spyfall-locs-aside").innerHTML = this.locItems();
    if (s.phase === "reveal") return this.showPlayerReveal();
    this.startPlayPhase();
    this.isPaused = true;
    document.getElementById("spyfall-pause-btn").textContent = "Reanudar";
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
  phase: "setup", // setup | reveal | play | done

  init() {
    this.phase = "setup";
    const names = App.friends || [];
    document.getElementById("undercover-players").textContent = `Jugáis ${names.length}: ${names.join(", ")}.`;
    document.getElementById("undercover-setup").style.display = "block";
    document.getElementById("undercover-reveal").style.display = "none";
    document.getElementById("undercover-play").style.display = "none";
    document.getElementById("undercover-result").style.display = "none";
  },

  startReveal() {
    window.sound.playClick();
    const includeMrWhite = (document.querySelector('input[name="undercover-mrwhite"]:checked') || {}).value !== "no";
    this.pair = Memo.pick("undercover", GAMES_DATA.undercover.pairs, pr => pr.civ + "|" + pr.und);

    // Decidir al azar si la palabra A o B es de los civiles
    const civWord = Math.random() < 0.5 ? this.pair.civ : this.pair.und;
    const undWord = civWord === this.pair.civ ? this.pair.und : this.pair.civ;

    this.players = [...App.friends].sort(() => Math.random() - 0.5);
    this.activePlayers = [...this.players];
    this.roles = {};

    // 1 Undercover
    const undercoverIndex = 0;
    // 1 Mr. White (opcional)
    const mrWhiteIndex = includeMrWhite ? 1 : -1;

    this.players.forEach((p, idx) => {
      if (idx === undercoverIndex) {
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
    this.currentIndex = 0;
    this.showPlayerReveal();
  },

  showPlayerReveal() {
    this.isCardRevealed = false;
    this.phase = "reveal";
    document.getElementById("undercover-setup").style.display = "none";
    document.getElementById("undercover-reveal").style.display = "block";

    const playerName = this.players[this.currentIndex];
    document.getElementById("undercover-player-turn").textContent = `Turno de ${playerName}`;

    const cardBox = document.getElementById("undercover-card-box");
    cardBox.className = "secret-card-container dossier";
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

      if (data.type === "mrwhite") {
        cardBox.className = "secret-card-container dossier spy-revealed";
        content.innerHTML = `
          <span class="stamp stamp--bad dossier-stamp">Mr. White</span>
          <span class="dossier-text">No tienes palabra. Escucha a los demás y hazte pasar por civil. Si te pillan, podrás adivinar la palabra.</span>
        `;
      } else {
        cardBox.className = "secret-card-container dossier revealed";
        content.innerHTML = `
          <span class="dossier-label">Tu palabra</span>
          <span class="dossier-place">${data.word}</span>
          <span class="dossier-text">Cuando te toque, di otra palabra que tenga que ver, sin delatarla.</span>
        `;
      }
      nextBtn.style.display = "block";
    } else {
      window.sound.playClick();
      cardBox.className = "secret-card-container dossier";
      hiddenState.style.display = "block";
      shownState.style.display = "none";
    }
  },

  nextPlayer() {
    window.sound.playClick();
    this.currentIndex++;
    if (this.currentIndex < this.players.length) {
      this.showPlayerReveal();
    } else {
      this.startPlayPhase();
    }
  },

  startPlayPhase() {
    this.phase = "play";
    document.getElementById("undercover-setup").style.display = "none";
    document.getElementById("undercover-reveal").style.display = "none";
    document.getElementById("undercover-play").style.display = "block";

    // Orden de turno
    const orderEl = document.getElementById("undercover-turn-order");
    const order = (this.order || this.players).filter(p => this.activePlayers.includes(p));
    orderEl.innerHTML = order.map(p => `<li>${p}</li>`).join("");

    this.renderEliminationButtons();
  },

  renderEliminationButtons() {
    const list = document.getElementById("undercover-elimination-list");
    list.innerHTML = "";
    this.activePlayers.forEach(p => {
      const btn = document.createElement("button");
      btn.className = "vote-btn";
      btn.innerHTML = `<span class="vote-name">${p}</span><span class="vote-cta">Echar</span>`;
      btn.onclick = () => this.askEliminate(p);
      list.appendChild(btn);
    });
  },

  async askEliminate(name) {
    window.sound.playClick();
    const ok = await Dialogo.confirmar({ titulo: `¿Echar a ${name}?`, texto: "Hacedlo solo cuando el grupo haya votado.", si: "Echar", peligro: true, arte: false });
    if (ok) this.eliminatePlayer(name);
  },

  async eliminatePlayer(name) {
    window.sound.playClick();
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
    if (roleData.type === "mrwhite") {
      const civ = Object.values(this.roles).find(r => r.type === "civilian");
      const guessed = await Dialogo.confirmar({
        titulo: "Última oportunidad de Mr. White",
        texto: `Que diga en voz alta la palabra de los civiles. Era «${civ ? civ.word : "?"}». ¿La ha acertado?`,
        si: "Sí, acertó", no: "No", arte: false
      });
      if (guessed) return this.endGame("¡Gana Mr. White!", `Ha adivinado la palabra sin saberla: «${civ.word}».`, "bad",
        this.players.filter(p => this.roles[p].type === "mrwhite"));
    }

    // Comprobar condiciones de victoria
    const remainingUndercover = this.activePlayers.some(p => this.roles[p].type === "undercover");
    const remainingMrWhite = this.activePlayers.some(p => this.roles[p].type === "mrwhite");
    const remainingCivilians = this.activePlayers.filter(p => this.roles[p].type === "civilian").length;

    if (!remainingUndercover && !remainingMrWhite) {
      this.endGame("¡Ganan los civiles!", "Habéis descubierto a todos los impostores.", "ok");
    } else if (remainingCivilians <= (remainingUndercover ? 1 : 0) + (remainingMrWhite ? 1 : 0)) {
      this.endGame("¡Ganan los impostores!", "Ya hay tantos impostores como civiles.", "bad");
    } else {
      this.startPlayPhase();
    }
  },

  endGame(title, desc, tone, ganadores) {
    this.phase = "done";
    Saved.clear("undercover");
    window.sound.playFanfare();
    document.getElementById("undercover-play").style.display = "none";
    document.getElementById("undercover-result").style.display = "block";

    document.getElementById("undercover-res-title").textContent = title;
    const label = { civilian: "Civil", undercover: "Infiltrado", mrwhite: "Mr. White" };
    document.getElementById("undercover-res-body").innerHTML = `
      <p class="stage-note">${desc}</p>
      <ul class="role-list">
        ${this.players.map(p => `<li class="${this.roles[p].type}${this.activePlayers.includes(p) ? "" : " out"}">
          <span class="role-name">${p}</span><span class="role-type">${label[this.roles[p].type]}</span>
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

  snapshot() {
    if (this.phase !== "reveal" && this.phase !== "play") return null;
    return { phase: this.phase, players: this.players, roles: this.roles, pair: this.pair,
             activePlayers: this.activePlayers, currentIndex: this.currentIndex, order: this.order };
  },

  restore(s) {
    Object.assign(this, s);
    if (s.phase === "reveal") return this.showPlayerReveal();
    this.startPlayPhase();
  }
};

// ==========================================
// 3. WAVELENGTH (LONGITUD DE ONDA)
// ==========================================
const Wavelength = {
  WIN: 10,
  TEAM_NAMES: { a: "Equipo azul", b: "Equipo naranja" },
  mode: "coop",            // "coop" (un equipo) | "teams" (dos equipos enfrentados)
  score: 0,                // modo un equipo
  teamScores: { a: 0, b: 0 },
  teams: { a: [], b: [] },
  activeTeam: "a",
  teamTurn: { a: 0, b: 0 },
  psychicIndex: 0,
  phase: "start",          // start | psychic | team | steal | result
  currentSpectrum: null,
  psychicName: "",
  targetPos: 50,
  guessPos: 50,
  lastPts: 0,
  lastSteal: null,         // null | { team, ok }
  winner: null,

  show(id) {
    ["start", "psychic", "team", "steal", "result"].forEach(p => {
      document.getElementById(`wavelength-${p === "start" ? "setup" : p}`).style.display = p === id ? "block" : "none";
    });
    this.phase = id;
  },

  init() {
    try {
      const m = localStorage.getItem("wave_mode");
      if (m === "coop" || m === "teams") this.mode = m;
    } catch (e) {}
    if (!this.teams.a.length) this.makeTeams();
    this.show("start");
    this.renderStart();
  },

  // Reparte a los amigos en dos equipos, alternando
  makeTeams() {
    this.teams = { a: [], b: [] };
    App.friends.forEach((p, i) => this.teams[i % 2 ? "b" : "a"].push(p));
  },

  setMode(m) {
    if (m === this.mode) return;
    window.sound.playClick();
    this.mode = m;
    try { localStorage.setItem("wave_mode", m); } catch (e) {}
    this.resetScore(true);
  },

  resetScore(silent) {
    if (!silent) window.sound.playClick();
    this.score = 0;
    this.teamScores = { a: 0, b: 0 };
    this.teamTurn = { a: 0, b: 0 };
    this.activeTeam = "a";
    this.psychicIndex = 0;
    this.winner = null;
    this.makeTeams();
    Saved.clear("wavelength");
    this.renderStart();
  },

  renderStart() {
    document.querySelectorAll("#wavelength-setup [data-mode]").forEach(b => b.classList.toggle("on", b.dataset.mode === this.mode));
    const teams = this.mode === "teams";
    document.getElementById("wave-mode-hint").textContent = teams
      ? "Cada ronda juega un equipo. Al acabar, el otro equipo dice si la diana está a la izquierda o a la derecha de la aguja y puede robar 1 punto."
      : "Todos juntos contra el dial: sumáis puntos como un solo equipo.";
    document.getElementById("wave-score-coop").style.display = teams ? "none" : "";
    document.getElementById("wave-score-teams").style.display = teams ? "" : "none";
    document.getElementById("wavelength-score").textContent = `${this.score} pts`;
    ["a", "b"].forEach(t => {
      document.getElementById(`wave-score-${t}`).textContent = this.teamScores[t];
      document.getElementById(`wave-members-${t}`).textContent = this.teams[t].join(", ");
    });
    document.getElementById("wave-start-btn").textContent = teams
      ? `Empezar ronda: ${this.TEAM_NAMES[this.activeTeam].toLowerCase()}`
      : "Empezar Nueva Ronda";
  },

  // Compatibilidad con llamadas antiguas
  updateScoreDisplay() { this.renderStart(); },

  newRound() {
    window.sound.playClick();
    this.currentSpectrum = Memo.pick("wavelength", GAMES_DATA.wavelength.spectra, s => s.left + "|" + s.right);
    // Posición objetivo entre 12% y 88%
    this.targetPos = Math.floor(Math.random() * 76) + 12;
    this.guessPos = 50;
    this.lastSteal = null;

    if (this.mode === "teams") {
      const team = this.teams[this.activeTeam];
      this.psychicName = team.length ? team[this.teamTurn[this.activeTeam] % team.length] : "";
      this.teamTurn[this.activeTeam]++;
    } else {
      this.psychicName = App.friends[this.psychicIndex % App.friends.length];
      this.psychicIndex++;
    }
    this.showPsychic(false);
  },

  // gate = true: al retomar, primero se pide pasar el móvil al psíquico
  showPsychic(gate) {
    this.show("psychic");
    const team = this.mode === "teams" ? ` · ${this.TEAM_NAMES[this.activeTeam].toLowerCase()}` : "";
    document.getElementById("wavelength-psychic-name").textContent = `Turno de ${this.psychicName}${team}`;
    document.getElementById("wave-psychic-gate").style.display = gate ? "block" : "none";
    document.getElementById("wave-psychic-secret").style.display = gate ? "none" : "block";
    if (!gate) this.drawPsychic();
  },

  openPsychic() {
    window.sound.playClick();
    document.getElementById("wave-psychic-gate").style.display = "none";
    document.getElementById("wave-psychic-secret").style.display = "block";
    this.drawPsychic();
  },

  drawPsychic() {
    document.getElementById("wave-spec-left").textContent = this.currentSpectrum.left;
    document.getElementById("wave-spec-right").textContent = this.currentSpectrum.right;
    WaveDial.render(document.getElementById("wave-dial-psychic"), { target: this.targetPos, showTarget: true });
  },

  passToTeam(keepGuess) {
    window.sound.playClick();
    this.show("team");
    document.getElementById("wave-team-title").textContent = this.mode === "teams"
      ? `🎯 Turno del ${this.TEAM_NAMES[this.activeTeam].toLowerCase()}`
      : "🎯 Turno del Equipo";
    document.getElementById("wave-team-left").textContent = this.currentSpectrum.left;
    document.getElementById("wave-team-right").textContent = this.currentSpectrum.right;

    const start = keepGuess ? this.guessPos : 50;
    document.getElementById("wave-slider").value = start;
    this.updateGuess(start);
    this.bindDrag();
  },

  updateGuess(val) {
    this.guessPos = Math.max(0, Math.min(100, parseInt(val)));
    WaveDial.render(document.getElementById("wave-dial-team"), { guess: this.guessPos, showNeedle: true });
  },

  // Arrastrar la aguja directamente sobre el dial (además del deslizador)
  bindDrag() {
    if (this._dragBound) return;
    this._dragBound = true;
    const svg = document.getElementById("wave-dial-team");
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
    this.lastPts = this.pointsFor(this.guessPos, this.targetPos);
    // Con dos equipos, el rival intenta robar 1 punto (salvo si se ha clavado el 4)
    if (this.mode === "teams" && this.lastPts < 4) {
      window.sound.playClick();
      this.showSteal();
    } else {
      this.finishRound();
    }
  },

  // Compatibilidad: el botón antiguo llamaba a revealResult
  revealResult() { this.lockGuess(); },

  rival() { return this.activeTeam === "a" ? "b" : "a"; },

  showSteal() {
    this.show("steal");
    document.getElementById("wave-steal-title").textContent = `Turno del ${this.TEAM_NAMES[this.rival()].toLowerCase()}`;
    document.getElementById("wave-steal-left").textContent = this.currentSpectrum.left;
    document.getElementById("wave-steal-right").textContent = this.currentSpectrum.right;
    WaveDial.render(document.getElementById("wave-dial-steal"), { guess: this.guessPos, showNeedle: true });
  },

  steal(side) {
    const real = this.targetPos < this.guessPos ? "left" : this.targetPos > this.guessPos ? "right" : null;
    this.lastSteal = { team: this.rival(), ok: real !== null && side === real };
    this.finishRound();
  },

  finishRound() {
    const pts = this.lastPts;
    const sounds = { 4: "playFanfare", 3: "playCorrect", 2: "playCorrect", 0: "playBuzzer" };
    window.sound[sounds[pts]]();
    const texts = {
      4: ["¡4 PUNTOS! 🎯🎯🎯", "¡En el centro exacto! Telepatía absoluta."],
      3: ["¡3 Puntos! 🔥", "¡Casi perfecto! Muy bien calibrado."],
      2: ["¡2 Puntos! 👍", "¡Bastante cerca de la diana!"],
      0: ["0 Puntos", "¡Demasiado lejos de la longitud de onda!"]
    };

    const extra = document.getElementById("wave-res-extra");
    const nextBtn = document.getElementById("wave-next-btn");
    if (this.mode === "teams") {
      const me = this.activeTeam, other = this.rival();
      this.teamScores[me] += pts;
      let line = "";
      if (this.lastSteal) {
        if (this.lastSteal.ok) this.teamScores[other] += 1;
        line = this.lastSteal.ok
          ? `El ${this.TEAM_NAMES[other].toLowerCase()} acierta el lado y roba 1 punto.`
          : `El ${this.TEAM_NAMES[other].toLowerCase()} falla el lado: no roba nada.`;
      }
      const a = this.teamScores.a, b = this.teamScores.b;
      line += `${line ? " " : ""}Marcador: azul ${a} · naranja ${b}.`;
      this.winner = (a >= this.WIN || b >= this.WIN) && a !== b ? (a > b ? "a" : "b") : null;
      if (this.winner) {
        line += ` ¡Gana el ${this.TEAM_NAMES[this.winner].toLowerCase()}!`;
        Liga.award("wavelength", this.teams[this.winner], 2, `Gana el ${this.TEAM_NAMES[this.winner].toLowerCase()} ${a}-${b}`);
      }
      extra.textContent = line;
      extra.style.display = "block";
      this.activeTeam = other; // la siguiente ronda es del otro equipo
      nextBtn.textContent = this.winner ? "Nueva partida" : `Siguiente ronda: ${this.TEAM_NAMES[this.activeTeam].toLowerCase()}`;
    } else {
      this.score += pts;
      extra.style.display = "none";
      nextBtn.textContent = "Siguiente espectro";
    }

    this.show("result");
    document.getElementById("wave-res-title").textContent = texts[pts][0];
    document.getElementById("wave-res-desc").textContent = texts[pts][1];
    document.getElementById("wave-res-left").textContent = this.currentSpectrum.left;
    document.getElementById("wave-res-right").textContent = this.currentSpectrum.right;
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

  fresh() { this.resetScore(true); },

  // ---- Partida a medias ----
  snapshot() {
    const anyScore = this.score || this.teamScores.a || this.teamScores.b;
    if (this.phase === "start" && !anyScore) return null;
    if (this.winner) return null;
    const s = {};
    ["mode", "score", "teamScores", "teams", "activeTeam", "teamTurn", "psychicIndex", "phase",
     "currentSpectrum", "psychicName", "targetPos", "guessPos", "lastPts", "lastSteal"].forEach(k => s[k] = this[k]);
    return s;
  },

  restore(s) {
    Object.assign(this, s);
    this.winner = null;
    if (s.phase === "psychic") return this.showPsychic(true); // nunca se enseña la diana sin pasar el móvil
    if (s.phase === "team") return this.passToTeam(true);
    if (s.phase === "steal") return this.showSteal();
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

  render(svg, { target = 50, guess = 50, showTarget = false, showNeedle = false, reveal = false } = {}) {
    if (!svg) return;
    const R = this.R;
    let s = this.wedge(0, 100, R, "wd-face");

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
    for (let p = 0; p <= 100; p += 5) {
      const [x1, y1] = this.pt(p, R - (p % 25 === 0 ? 9 : 5));
      const [x2, y2] = this.pt(p, R - 1);
      s += `<line class="wd-tick" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
    s += `<path class="wd-rim" d="M${this.CX - R} ${this.CY} A${R} ${R} 0 0 1 ${this.CX + R} ${this.CY}"/>`;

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
  scores: { blue: 0, red: 0 },
  activeTeam: "blue", // "blue" o "red"
  round: 1, // 1, 2, 3
  fullDeck: [],
  currentDeck: [],
  currentWord: null,
  timerSeconds: 45,
  timerInterval: null,
  phase: "setup", // setup | turn | inter | over

  init() {
    this.phase = "setup";
    document.getElementById("timesup-setup").style.display = "block";
    document.getElementById("timesup-play").style.display = "none";
    document.getElementById("timesup-intermission").style.display = "none";
    this.scores = { blue: 0, red: 0 };
    this.updateScores();
  },

  updateScores() {
    document.getElementById("timesup-score-blue").textContent = this.scores.blue;
    document.getElementById("timesup-score-red").textContent = this.scores.red;
  },

  startGame() {
    window.sound.playClick();
    const deckSize = parseInt((document.querySelector('input[name="timesup-deck-size"]:checked') || {}).value) || 30;
    // Primero palabras que no han salido en este móvil
    this.fullDeck = Memo.order("timesup", GAMES_DATA.timesup.deck, w => w).slice(0, deckSize);
    this.fullDeck.forEach(w => Memo.mark("timesup", w));
    this.currentDeck = [...this.fullDeck];
    this.round = 1;
    this.activeTeam = "blue";

    this.startTurn();
  },

  startTurn() {
    this.phase = "turn";
    document.getElementById("timesup-setup").style.display = "none";
    document.getElementById("timesup-intermission").style.display = "none";
    document.getElementById("timesup-play").style.display = "block";

    const roundNames = {
      1: "Ronda 1 · Describir",
      2: "Ronda 2 · Una palabra",
      3: "Ronda 3 · Mímica"
    };
    document.getElementById("timesup-round-badge").textContent = roundNames[this.round];
    const teamBadge = document.getElementById("timesup-active-team");
    teamBadge.textContent = this.activeTeam === "blue" ? "Equipo azul" : "Equipo rojo";
    teamBadge.className = "tag team-" + this.activeTeam;

    this.timerSeconds = 45;
    this.updateTimerDisplay();
    this.nextCard();

    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      if (this.timerSeconds <= 5 && this.timerSeconds > 0) window.sound.playTick();
      if (this.timerSeconds <= 0) {
        clearInterval(this.timerInterval);
        window.sound.playTimeUp();
        this.endTurn();
      }
      this.updateTimerDisplay();
    }, 1000);
  },

  updateTimerDisplay() {
    document.getElementById("timesup-timer").textContent = this.timerSeconds;
  },

  nextCard() {
    if (this.currentDeck.length === 0) {
      this.advanceRound();
      return;
    }
    const idx = Math.floor(Math.random() * this.currentDeck.length);
    this.currentWord = this.currentDeck[idx];
    document.getElementById("timesup-word").textContent = this.currentWord;
  },

  correctCard() {
    window.sound.playCorrect();
    this.scores[this.activeTeam]++;
    this.updateScores();
    // Eliminar la carta del mazo actual
    this.currentDeck = this.currentDeck.filter(w => w !== this.currentWord);

    if (this.currentDeck.length === 0) {
      if (this.timerInterval) clearInterval(this.timerInterval);
      this.advanceRound();
    } else {
      this.nextCard();
    }
  },

  passCard() {
    window.sound.playClick();
    if (this.round === 1) {
      this.nextCard(); // En ronda 1 se puede pasar
    } else {
      Dialogo.aviso({ titulo: "En esta ronda no se pasa", texto: "Desde la segunda ronda hay que intentarlo con cada tarjeta." });
    }
  },

  endTurn() {
    this.phase = "inter";
    document.getElementById("timesup-play").style.display = "none";
    document.getElementById("timesup-intermission").style.display = "block";
    this.interButton("Comenzar Siguiente Turno");

    this.activeTeam = this.activeTeam === "blue" ? "red" : "blue";
    document.getElementById("timesup-inter-title").textContent = "¡Tiempo Terminado!";
    document.getElementById("timesup-inter-desc").textContent = `Quedan ${this.currentDeck.length} cartas en el mazo. Le toca al equipo ${this.activeTeam === 'blue' ? 'AZUL' : 'ROJO'}.`;
  },

  advanceRound() {
    window.sound.playFanfare();
    if (this.timerInterval) clearInterval(this.timerInterval);

    this.round++;
    if (this.round > 3) {
      // Fin del juego
      this.phase = "over";
      Saved.clear("timesup");
      document.getElementById("timesup-play").style.display = "none";
      document.getElementById("timesup-intermission").style.display = "block";
      const winner = this.scores.blue > this.scores.red ? "¡Gana el equipo azul!" : (this.scores.red > this.scores.blue ? "¡Gana el equipo rojo!" : "¡Empate técnico!");
      document.getElementById("timesup-inter-title").textContent = winner;
      document.getElementById("timesup-inter-desc").textContent = `Resultado final: Azul ${this.scores.blue} - ${this.scores.red} Rojo`;
      document.getElementById("timesup-inter-btn").textContent = "Volver a Configurar";
      document.getElementById("timesup-inter-btn").onclick = () => App.openGame('timesup');
      return;
    }

    // Reiniciar mazo completo para la nueva ronda
    this.phase = "inter";
    this.currentDeck = [...this.fullDeck];
    this.activeTeam = this.activeTeam === "blue" ? "red" : "blue";

    document.getElementById("timesup-play").style.display = "none";
    document.getElementById("timesup-intermission").style.display = "block";
    document.getElementById("timesup-inter-title").textContent = `¡Fin de la Ronda ${this.round - 1}!`;
    document.getElementById("timesup-inter-desc").textContent = `Se barajan todas las cartas de nuevo. Ahora empieza la Ronda ${this.round}.`;
    this.interButton("Comenzar Siguiente Ronda");
  },

  // El botón del descanso siempre lleva al siguiente turno (al acabar la partida se cambia)
  interButton(text) {
    const btn = document.getElementById("timesup-inter-btn");
    btn.textContent = text;
    btn.onclick = () => this.nextTurn();
  },

  snapshot() {
    if (this.phase !== "turn" && this.phase !== "inter") return null;
    return { scores: this.scores, round: this.round, activeTeam: this.activeTeam,
             fullDeck: this.fullDeck, currentDeck: this.currentDeck };
  },

  // Se retoma en el descanso: «le toca al equipo…», nunca a mitad de un turno
  restore(s) {
    Object.assign(this, s);
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.phase = "inter";
    this.updateScores();
    document.getElementById("timesup-setup").style.display = "none";
    document.getElementById("timesup-play").style.display = "none";
    document.getElementById("timesup-intermission").style.display = "block";
    document.getElementById("timesup-inter-title").textContent = "Partida retomada";
    document.getElementById("timesup-inter-desc").textContent =
      `Ronda ${this.round}. Le toca al equipo ${this.activeTeam === "blue" ? "AZUL" : "ROJO"}. Quedan ${this.currentDeck.length} cartas en el mazo.`;
    this.interButton("Empezar turno");
  },

  nextTurn() {
    window.sound.playClick();
    this.startTurn();
  }
};

// ==========================================
// 5. JUST ONE (SOLO UNO)
// ==========================================
const JustOne = {
  score: 0,
  targetWord: "",
  guesserIndex: 0,

  init() {
    document.getElementById("justone-start").style.display = "block";
    document.getElementById("justone-secret").style.display = "none";
    document.getElementById("justone-validate").style.display = "none";
    document.getElementById("justone-reveal").style.display = "none";
    this.updateScoreDisplay();
  },

  resetScore() {
    window.sound.playClick();
    this.score = 0;
    this.guesserIndex = 0;
    Saved.clear("justone");
    this.updateScoreDisplay();
  },

  updateScoreDisplay() {
    document.getElementById("justone-score").textContent = `${this.score} / 13`;
  },

  newRound() {
    window.sound.playClick();
    this.targetWord = Memo.pick("justone", GAMES_DATA.justone.words, w => w);
    const guesser = App.friends[this.guesserIndex % App.friends.length];
    this.guesserIndex++;

    document.getElementById("justone-start").style.display = "none";
    document.getElementById("justone-secret").style.display = "block";

    document.getElementById("justone-guesser-name").textContent = `${guesser} cierra los ojos o se aleja`;
    document.getElementById("justone-target-word").textContent = this.targetWord;
  },

  openClueValidator() {
    window.sound.playClick();
    document.getElementById("justone-secret").style.display = "none";
    document.getElementById("justone-validate").style.display = "block";

    const container = document.getElementById("justone-inputs-container");
    container.innerHTML = "";
    // Generar inputs para los demás amigos
    const guesser = App.friends[(this.guesserIndex - 1) % App.friends.length];
    const clueGivers = App.friends.filter(p => p !== guesser);

    clueGivers.forEach(friend => {
      const row = document.createElement("div");
      row.className = "clue-wrap";
      row.innerHTML = `
        <label class="clue-row"><span class="clue-name">${friend}</span>
        <input type="text" class="justone-clue-input" placeholder="Una sola palabra" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"></label>
      `;
      container.appendChild(row);
    });
    // Intro pasa a la siguiente pista; en la última, valida
    const inputs = [...container.querySelectorAll("input")];
    inputs.forEach((inp, i) => inp.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (inputs[i + 1]) inputs[i + 1].focus(); else this.processClues();
    }));
    if (inputs[0] && window.matchMedia("(hover: hover)").matches) inputs[0].focus();
  },

  processClues() {
    window.sound.playClick();
    const inputs = document.querySelectorAll(".justone-clue-input");
    const rawClues = [];
    inputs.forEach(inp => {
      const v = inp.value.trim();
      if (v) rawClues.push(v);
    });

    if (rawClues.length === 0) {
      Dialogo.aviso({ titulo: "Falta una pista", texto: "Escribe al menos una pista antes de seguir.", arte: false });
      return;
    }

    // Normalizar para detectar duplicados (minúsculas y sin acentos)
    const normalize = str => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const counts = {};
    rawClues.forEach(clue => {
      const norm = normalize(clue);
      counts[norm] = (counts[norm] || 0) + 1;
    });

    const validClues = [];
    const cancelledClues = [];

    rawClues.forEach(clue => {
      const norm = normalize(clue);
      if (counts[norm] > 1) {
        if (!cancelledClues.includes(clue.toUpperCase())) cancelledClues.push(clue.toUpperCase());
      } else {
        validClues.push(clue.toUpperCase());
      }
    });

    document.getElementById("justone-validate").style.display = "none";
    document.getElementById("justone-reveal").style.display = "block";

    const validContainer = document.getElementById("justone-valid-clues");
    validContainer.innerHTML = validClues.length > 0 
      ? validClues.map(c => `<span class="clue-chip">${c}</span>`).join('')
      : `<span class="clue-none">Todas las pistas coincidían: no queda ninguna.</span>`;

    const cancelEl = document.getElementById("justone-cancelled-clues");
    cancelEl.innerHTML = cancelledClues.length > 0
      ? `Anuladas por repetirse: <s>${cancelledClues.join(", ")}</s>`
      : "Ninguna pista repetida.";
  },

  async endRound(success) {
    if (success) {
      window.sound.playCorrect();
      this.score++;
      this.updateScoreDisplay();
      await Dialogo.aviso({ sello: { texto: "Punto", tono: "ok" }, titulo: "¡Acertado!", texto: `La palabra era «${this.targetWord}».`, boton: "Siguiente palabra" });
    } else {
      window.sound.playBuzzer();
      await Dialogo.aviso({ sello: { texto: "Fallo", tono: "bad" }, titulo: "Esta vez no", texto: `La palabra era «${this.targetWord}».`, boton: "Siguiente palabra" });
    }
    this.init();
  },

  // Se guarda el marcador y a quién le toca; la palabra secreta no
  snapshot() {
    if (!this.score && !this.guesserIndex) return null;
    return { score: this.score, guesserIndex: this.guesserIndex };
  },
  restore(s) { Object.assign(this, s); this.init(); },
  fresh() { this.score = 0; this.guesserIndex = 0; }
};

// ==========================================
// 6. ¿QUIÉN ES MÁS PROBABLE QUE...?
// ==========================================
const MostLikely = {
  currentFilter: "all",
  availableDeck: [],
  history: [],
  countdownInterval: null,

  init() {
    let f = "all", cur = null;
    try { f = localStorage.getItem("mostlikely_filter") || "all"; cur = localStorage.getItem("mostlikely_current"); } catch (e) {}
    this.history = [];
    this.setFilter(f, true);
    // Se sigue por la última pregunta que salió
    const card = cur && GAMES_DATA.mostlikely.find(c => c.text === cur);
    if (card) this.show(card); else this.nextCard(true);
  },

  setFilter(filter, quiet) {
    if (!["all", "viaje", "amigos", "fiesta"].includes(filter)) filter = "all";
    if (!quiet) window.sound.playClick();
    this.currentFilter = filter;
    try { localStorage.setItem("mostlikely_filter", filter); } catch (e) {}
    ["all", "viaje", "amigos", "fiesta"].forEach(f => {
      const btn = document.getElementById(`filter-${f}`);
      if (btn) { btn.classList.toggle("on", f === filter); btn.setAttribute("aria-pressed", f === filter); }
    });
    const all = GAMES_DATA.mostlikely;
    const pool = filter === "all" ? [...all] : all.filter(c => c.cat === filter);
    // Se sacan con pop(): las no vistas van al final
    this.availableDeck = Memo.order("mostlikely", pool, c => c.text).reverse();
    this.renderSeen();
    if (!quiet) this.nextCard(true);
  },

  renderSeen() {
    const all = GAMES_DATA.mostlikely;
    const pool = this.currentFilter === "all" ? all : all.filter(c => c.cat === this.currentFilter);
    document.getElementById("mostlikely-seen").textContent =
      `Vistas ${Memo.count("mostlikely", pool, c => c.text)} de ${pool.length} en este móvil`;
  },

  show(card) {
    this.current = card;
    Memo.mark("mostlikely", card.text);
    try { localStorage.setItem("mostlikely_current", card.text); } catch (e) {}
    const el = document.getElementById("mostlikely-text");
    el.textContent = card.text.replace(/^¿?quién es más probable que\s*/i, "").replace(/\?$/, "") + "?";
    el.classList.remove("ml-in"); void el.offsetWidth; el.classList.add("ml-in");
    document.getElementById("mostlikely-prev").disabled = this.history.length === 0;
    this.renderSeen();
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

  countdown() {
    const btn = document.getElementById("mostlikely-countdown-btn");
    const big = document.getElementById("mostlikely-count");
    btn.disabled = true;
    let count = 3;
    const paint = t => { big.textContent = t; big.classList.remove("pop"); void big.offsetWidth; big.classList.add("pop"); };
    paint(count);
    window.sound.playTick();
    if (this.countdownInterval) clearInterval(this.countdownInterval);
    this.countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        paint(count);
        window.sound.playTick();
        if (navigator.vibrate) navigator.vibrate(40);
      } else {
        clearInterval(this.countdownInterval);
        paint("¡Ya!");
        window.sound.playStamp();
        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        setTimeout(() => { big.textContent = ""; btn.disabled = false; }, 1600);
      }
    }, 900);
  }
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

  renderLeaderboard() {
    const container = document.getElementById("smart10-leaderboard");
    if (!container) return;
    const rows = App.friends.map(p => ({ p, v: this.scores[p] || 0 })).sort((a, b) => b.v - a.v);
    const top = rows.length ? rows[0].v : 0;
    container.innerHTML = rows.map(r => `
      <li class="${top > 0 && r.v === top ? 'lead' : ''}"><span class="n">${this.esc(r.p)}</span><span class="v">${r.v} pts</span></li>
    `).join('');
  },

  startCard() {
    window.sound.playClick();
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

    document.getElementById("smart10-active-player").textContent = activePlayer;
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
      return `<li class="${cls}"><span class="s10-row-name">${this.esc(p)}</span><span class="s10-row-pot">${pot}</span><span class="s10-row-state">${state}</span></li>`;
    }).join('');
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
        if (isOpen) {
          // Pregunta abierta: se ve la respuesta y el grupo decide si acertó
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
    this.renderSlots();
  },

  cancelSelection() {
    window.sound.playClick();
    this.selectedSlotForGuess = null;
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
      if (st.status === 'eliminated') return { player: p, pts: 0, kind: 'eliminated', why: 'eliminado por fallar 💥' };
      if (st.pot > 0) return { player: p, pts: st.pot, kind: st.status, why: st.status === 'passed' ? 'pasó y los guardó' : 'seguía en juego al acabar la tarjeta' };
      if (st.status === 'passed') return { player: p, pts: 0, kind: 'passed', why: 'pasó sin arriesgar' };
      return { player: p, pts: 0, kind: 'active', why: 'no le volvió el turno' };
    });
  },

  endRound(reason) {
    window.sound.playFanfare();
    this.phase = 'summary';
    this.selectedSlotForGuess = null;

    // Destapar las que nadie levantó
    this.currentCard.options.forEach((opt, idx) => {
      if (!this.revealedSlots[idx]) this.revealedSlots[idx] = { auto: true };
    });
    this.renderSlots();

    const gains = this.computeGains();
    gains.forEach(g => { this.scores[g.player] = (this.scores[g.player] || 0) + g.pts; });
    const best = Math.max(0, ...gains.map(g => g.pts));
    if (best > 0) Liga.award("smart10", gains.filter(g => g.pts === best).map(g => g.player), 1, `${best} aciertos en una tarjeta`);

    document.getElementById("smart10-round-gains").innerHTML = `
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
    const s = { scores: this.scores, cardRotationIdx: this.cardRotationIdx, phase: this.phase };
    if (this.phase === 'card') {
      Object.assign(s, { currentCard: this.currentCard, revealedSlots: this.revealedSlots,
        playerStatus: this.playerStatus, turnOrder: this.turnOrder, currentTurnIdx: this.currentTurnIdx });
    }
    return s;
  },

  restore(s) {
    Object.assign(this, s);
    this.selectedSlotForGuess = null;
    this.justRevealed = null;
    if (s.phase === 'card' && this.currentCard) {
      this.showCard();
    } else {
      this.init();
    }
  },

  fresh() { this.scores = {}; this.cardRotationIdx = 0; this.phase = 'setup'; },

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
const Riddles = {
  KEY: "riddles",
  pool: [],
  deck: [],
  currentIndex: 0,
  revealedHints: {},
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
    this.revealedHints = {};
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

    document.getElementById("riddle-solution-box").style.display = "none";
    document.getElementById("riddle-solution-content").innerHTML = r.solution;
    document.getElementById("riddle-btn-reveal").textContent = "Ver la solución";

    const list = document.getElementById("riddle-hints-list");
    list.innerHTML = "";
    (r.hints || []).forEach((hintText, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "hint-item";
      b.id = `riddle-hint-${idx}`;
      b.innerHTML = `<span class="hint-n">Pista ${idx + 1}</span><span class="hint-cta">Ver</span>`;
      b.onclick = () => this.revealHint(idx, hintText);
      list.appendChild(b);
    });
  },

  revealHint(idx, hintText) {
    if (this.revealedHints[idx]) return;
    window.sound.playSecret();
    this.revealedHints[idx] = true;
    const b = document.getElementById(`riddle-hint-${idx}`);
    if (!b) return;
    b.classList.add("is-open");
    b.disabled = true;
    b.innerHTML = `<span class="hint-n">Pista ${idx + 1}</span><span class="hint-text">${hintText}</span>`;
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
