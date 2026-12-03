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

    // Event listeners de cabecera
    document.getElementById("btn-back-menu").addEventListener("click", () => this.back());
    document.getElementById("btn-sound").addEventListener("click", () => this.toggleSound());
    document.getElementById("btn-rules").addEventListener("click", () => this.openRules());
    document.getElementById("btn-open-friends").addEventListener("click", () => this.openFriends());

    this.goToHub(true);
    this.setFilter(this.loadFilter(), true);
    let savedCount = NaN;
    try { savedCount = parseInt(localStorage.getItem("party_hub_count"), 10); } catch (e) {}
    this.setCount(Number.isFinite(savedCount) ? savedCount : (this.friends.length || 5), true);
  },

  // «¿Cuántos sois?»: marca en la portada los juegos que encajan con ese número de jugadores
  count: 5,
  setCount(n, silent) {
    n = Math.max(1, Math.min(12, n | 0));
    if (!silent && n !== this.count) window.sound.playClick();
    this.count = n;
    let fits = 0;
    document.querySelectorAll(".game-grid .game-item").forEach(li => {
      const ok = n >= +li.dataset.min && n <= +li.dataset.max;
      li.classList.toggle("nofit", !ok);
      if (ok) fits++;
    });
    const out = document.getElementById("count-value");
    if (out) out.textContent = n;
    const cta = document.getElementById("count-cta");
    if (cta) cta.textContent = fits === 0 ? `Ningún juego para ${n}` : fits === 1 ? `Ver el juego para ${n}` : `Ver los ${fits} juegos para ${n}`;
    try { localStorage.setItem("party_hub_count", n); } catch (e) {}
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
    if (Spyfall.timerInterval) clearInterval(Spyfall.timerInterval);
    if (TimesUp.timerInterval) clearInterval(TimesUp.timerInterval);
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

  openRules() {
    window.sound.playClick();
    const titleEl = document.getElementById("modal-rules-title");
    const bodyEl = document.getElementById("modal-rules-body");
    const modal = document.getElementById("modal-rules");

    const rules = {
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

  openGame(gameId) {
    window.sound.playClick();
    this.currentGame = gameId;

    // Cambiar vista activa
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    const view = document.getElementById(`view-${gameId}`);
    if (view) view.classList.add("active");

    // Header updates
    document.getElementById("btn-back-menu").style.display = "flex";
    document.getElementById("btn-rules").style.display = "flex";
    const titles = {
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
    };
    document.getElementById("app-title").textContent = titles[gameId] || "Modo Avión";
    document.getElementById("app-subtitle").textContent = "En Juego";

    // Tema visual por juego (color de acento e icono de cabecera)
    document.body.dataset.game = gameId;
    const tile = document.querySelector(`.game-item.${gameId} .game-icon-box`);
    if (tile) document.querySelector(".logo-icon").innerHTML = tile.innerHTML;
    window.scrollTo(0, 0);

    // Inicializar controlador del juego
    if (gameId === 'spyfall') Spyfall.init();
    if (gameId === 'undercover') Undercover.init();
    if (gameId === 'wavelength') Wavelength.init();
    if (gameId === 'timesup') TimesUp.init();
    if (gameId === 'justone') JustOne.init();
    if (gameId === 'mostlikely') MostLikely.init();
    if (gameId === 'smart10') Smart10.init();
    if (gameId === 'riddles') Riddles.init();
    if (gameId === 'blackstories') BlackStories.init();
    if (gameId === 'logic') Logic.init();
    if (gameId === 'cuatro') Cuatro.init();
    if (gameId === 'tres') Tres.init();
  },

  // Baraja un array en el sitio (Fisher-Yates) y lo devuelve
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  },

  goToHub(silent) {
    if (!silent) window.sound.playClick();
    if (Spyfall.timerInterval) clearInterval(Spyfall.timerInterval);
    if (TimesUp.timerInterval) clearInterval(TimesUp.timerInterval);

    this.currentGame = null;
    this.showView("hub", "Modo Avión", "Juegos de viaje · sin internet", "brand");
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
    document.querySelectorAll(".hub-chip").forEach(b => b.classList.toggle("on", b.dataset.filter === cat));
    document.querySelectorAll(".game-grid .game-item").forEach(card => {
      const cats = (card.dataset.cats || "").split(" ");
      card.style.display = cat === "todos" || cats.includes(cat) ? "" : "none";
    });
    const hint = document.getElementById("hub-filter-hint");
    if (hint) hint.textContent = this.FILTER_HINTS[cat];
    try { localStorage.setItem("party_hub_filter", cat); } catch (e) {}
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

  init() {
    document.getElementById("spyfall-setup").style.display = "block";
    document.getElementById("spyfall-reveal").style.display = "none";
    document.getElementById("spyfall-play").style.display = "none";
    document.getElementById("spyfall-result").style.display = "none";
  },

  startReveal() {
    window.sound.playClick();
    const timeMin = parseInt(document.getElementById("spyfall-time").value) || 6;
    const numSpies = parseInt(document.getElementById("spyfall-spies").value) || 1;
    this.timerSeconds = timeMin * 60;

    // Seleccionar ubicación aleatoria
    const locations = GAMES_DATA.spyfall.locations;
    this.location = locations[Math.floor(Math.random() * locations.length)];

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
    document.getElementById("spyfall-setup").style.display = "none";
    document.getElementById("spyfall-reveal").style.display = "block";

    const playerName = this.players[this.currentIndex];
    document.getElementById("spyfall-player-turn").textContent = `Pasa el móvil a ${playerName}`;

    const cardBox = document.getElementById("spyfall-card-box");
    cardBox.className = "secret-card-container";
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
        cardBox.className = "secret-card-container spy-revealed";
        roleContent.innerHTML = `
          <div class="big-emoji">🕵️‍♂️</div>
          <h2 style="color:var(--accent-red); font-size:1.6rem; font-weight:800; margin-bottom:6px;">¡ERES EL ESPÍA!</h2>
          <p style="font-size:0.9rem; color:#b91c1c;">No sabes en qué lugar estáis.<br>Escucha atentamente las preguntas y finge conocerlo.</p>
        `;
      } else {
        cardBox.className = "secret-card-container revealed";
        roleContent.innerHTML = `
          <div class="big-emoji">${data.emoji}</div>
          <div style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase;">Ubicación:</div>
          <h2 style="color:var(--accent-emerald); font-size:1.5rem; font-weight:800; margin-bottom:8px;">${data.location}</h2>
          <div style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase;">Tu rol:</div>
          <h3 style="color:var(--text-main); font-size:1.2rem; font-weight:700;">${data.role}</h3>
        `;
      }
      nextBtn.style.display = "block";
    } else {
      window.sound.playClick();
      cardBox.className = "secret-card-container";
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
    document.getElementById("spyfall-reveal").style.display = "none";
    document.getElementById("spyfall-play").style.display = "block";
    this.isPaused = false;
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
          window.sound.playBuzzer();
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
    body.innerHTML = GAMES_DATA.spyfall.locations.map(loc => `
      <div style="background:rgba(15, 23, 42, 0.06); padding:8px 10px; border-radius:10px; font-size:0.82rem; display:flex; align-items:center; gap:8px;">
        <span>${loc.emoji}</span> <span style="font-weight:600;">${loc.name}</span>
      </div>
    `).join('');
    document.getElementById("modal-locations").classList.add("active");
  },

  closeLocationsModal() {
    window.sound.playClick();
    document.getElementById("modal-locations").classList.remove("active");
  },

  endGame() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    window.sound.playFanfare();
    document.getElementById("spyfall-play").style.display = "none";
    document.getElementById("spyfall-result").style.display = "block";

    document.getElementById("spyfall-res-loc").textContent = `${this.location.emoji} ${this.location.name}`;
    const spies = this.players.filter(p => this.roles[p].isSpy);
    document.getElementById("spyfall-res-spy").textContent = spies.join(" y ");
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

  init() {
    document.getElementById("undercover-setup").style.display = "block";
    document.getElementById("undercover-reveal").style.display = "none";
    document.getElementById("undercover-play").style.display = "none";
    document.getElementById("undercover-result").style.display = "none";
  },

  startReveal() {
    window.sound.playClick();
    const includeMrWhite = document.getElementById("undercover-mrwhite").value === "yes";
    const pairs = GAMES_DATA.undercover.pairs;
    this.pair = pairs[Math.floor(Math.random() * pairs.length)];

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

    this.currentIndex = 0;
    this.showPlayerReveal();
  },

  showPlayerReveal() {
    this.isCardRevealed = false;
    document.getElementById("undercover-setup").style.display = "none";
    document.getElementById("undercover-reveal").style.display = "block";

    const playerName = this.players[this.currentIndex];
    document.getElementById("undercover-player-turn").textContent = `Pasa el móvil a ${playerName}`;

    const cardBox = document.getElementById("undercover-card-box");
    cardBox.className = "secret-card-container";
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
        cardBox.className = "secret-card-container spy-revealed";
        content.innerHTML = `
          <div class="big-emoji">👤</div>
          <h2 style="color:var(--accent-red); font-size:1.5rem; font-weight:800; margin-bottom:6px;">¡ERES MR. WHITE!</h2>
          <p style="font-size:0.9rem; color:#b91c1c;">No tienes ninguna palabra.<br>Escucha con atención a los demás y hazte pasar por un civil.</p>
        `;
      } else {
        cardBox.className = "secret-card-container revealed";
        content.innerHTML = `
          <div class="big-emoji">💬</div>
          <div style="font-size:0.8rem; color:var(--text-muted); text-transform:uppercase;">Tu palabra secreta:</div>
          <h2 style="color:var(--accent-pink); font-size:2rem; font-weight:800; margin:10px 0;">${data.word}</h2>
          <p style="font-size:0.8rem; color:var(--text-muted);">Di una palabra relacionada cuando sea tu turno.</p>
        `;
      }
      nextBtn.style.display = "block";
    } else {
      window.sound.playClick();
      cardBox.className = "secret-card-container";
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
    document.getElementById("undercover-reveal").style.display = "none";
    document.getElementById("undercover-play").style.display = "block";

    // Orden de turno
    const orderEl = document.getElementById("undercover-turn-order");
    orderEl.textContent = this.players.join(" ➔ ");

    this.renderEliminationButtons();
  },

  renderEliminationButtons() {
    const list = document.getElementById("undercover-elimination-list");
    list.innerHTML = "";
    this.activePlayers.forEach(p => {
      const btn = document.createElement("button");
      btn.className = "btn btn-secondary";
      btn.style.justifyContent = "space-between";
      btn.innerHTML = `<span>👤 ${p}</span> <span style="font-size:0.8rem; color:var(--accent-red);">Votar para eliminar ✗</span>`;
      btn.onclick = () => this.eliminatePlayer(p);
      list.appendChild(btn);
    });
  },

  eliminatePlayer(name) {
    window.sound.playClick();
    const roleData = this.roles[name];
    this.activePlayers = this.activePlayers.filter(p => p !== name);

    let roleName = "Civil";
    if (roleData.type === "undercover") roleName = "Infiltrado";
    if (roleData.type === "mrwhite") roleName = "Mr. White";

    alert(`¡${name} ha sido eliminado! Su rol era: ${roleName.toUpperCase()}`);

    // Comprobar condiciones de victoria
    const remainingUndercover = this.activePlayers.some(p => this.roles[p].type === "undercover");
    const remainingMrWhite = this.activePlayers.some(p => this.roles[p].type === "mrwhite");
    const remainingCivilians = this.activePlayers.filter(p => this.roles[p].type === "civilian").length;

    if (!remainingUndercover && !remainingMrWhite) {
      this.endGame("¡LOS CIVILES GANAN!", "Todos los impostores han sido descubiertos y linchados.");
    } else if (remainingCivilians <= (remainingUndercover ? 1 : 0) + (remainingMrWhite ? 1 : 0)) {
      this.endGame("¡LOS IMPOSTORES GANAN!", "Los impostores han igualado o superado a los civiles.");
    } else {
      this.renderEliminationButtons();
    }
  },

  endGame(title, desc) {
    window.sound.playFanfare();
    document.getElementById("undercover-play").style.display = "none";
    document.getElementById("undercover-result").style.display = "block";

    document.getElementById("undercover-res-title").textContent = title;
    document.getElementById("undercover-res-body").innerHTML = `
      <p style="margin-bottom:12px;">${desc}</p>
      <div style="background:rgba(15, 23, 42, 0.05); padding:12px; border-radius:12px; text-align:left;">
        ${this.players.map(p => `<div><strong>${p}:</strong> ${this.roles[p].type.toUpperCase()} ${this.roles[p].word ? `("${this.roles[p].word}")` : ''}</div>`).join('')}
      </div>
    `;
  }
};

// ==========================================
// 3. WAVELENGTH (LONGITUD DE ONDA)
// ==========================================
const Wavelength = {
  score: 0,
  currentSpectrum: null,
  targetPos: 50,
  guessPos: 50,
  psychicIndex: 0,

  init() {
    document.getElementById("wavelength-start").style.display = "block";
    document.getElementById("wavelength-psychic").style.display = "none";
    document.getElementById("wavelength-team").style.display = "none";
    document.getElementById("wavelength-result").style.display = "none";
    this.updateScoreDisplay();
  },

  resetScore() {
    window.sound.playClick();
    this.score = 0;
    this.updateScoreDisplay();
  },

  updateScoreDisplay() {
    document.getElementById("wavelength-score").textContent = `${this.score} pts`;
  },

  newRound() {
    window.sound.playClick();
    const spectra = GAMES_DATA.wavelength.spectra;
    this.currentSpectrum = spectra[Math.floor(Math.random() * spectra.length)];
    // Posición objetivo entre 12% y 88%
    this.targetPos = Math.floor(Math.random() * 76) + 12;
    this.guessPos = 50;

    const psychicName = App.friends[this.psychicIndex % App.friends.length];
    this.psychicIndex++;

    document.getElementById("wavelength-start").style.display = "none";
    document.getElementById("wavelength-result").style.display = "none";
    document.getElementById("wavelength-psychic").style.display = "block";

    document.getElementById("wavelength-psychic-name").textContent = `Turno de ${psychicName}`;
    document.getElementById("wave-spec-left").textContent = this.currentSpectrum.left;
    document.getElementById("wave-spec-right").textContent = this.currentSpectrum.right;

    // Colocar diana del psíquico
    WaveDial.render(document.getElementById("wave-dial-psychic"), { target: this.targetPos, showTarget: true });
  },

  passToTeam() {
    window.sound.playClick();
    document.getElementById("wavelength-psychic").style.display = "none";
    document.getElementById("wavelength-team").style.display = "block";

    document.getElementById("wave-team-left").textContent = this.currentSpectrum.left;
    document.getElementById("wave-team-right").textContent = this.currentSpectrum.right;

    const slider = document.getElementById("wave-slider");
    slider.value = 50;
    this.updateGuess(50);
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
    const stop = () => { dragging = false; };
    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointercancel", stop);
  },

  revealResult() {
    const diff = Math.abs(this.guessPos - this.targetPos);
    let pts = 0;
    let title = "0 Puntos";
    let desc = "¡Demasiado lejos de la longitud de onda!";

    if (diff <= WAVE_BANDS[0].d) {
      pts = 4;
      title = "¡4 PUNTOS! 🎯🎯🎯";
      desc = "¡En el centro exacto! Telepatía absoluta.";
      window.sound.playFanfare();
    } else if (diff <= WAVE_BANDS[1].d) {
      pts = 3;
      title = "¡3 Puntos! 🔥";
      desc = "¡Casi perfecto! Muy bien calibrado.";
      window.sound.playCorrect();
    } else if (diff <= WAVE_BANDS[2].d) {
      pts = 2;
      title = "¡2 Puntos! 👍";
      desc = "¡Bastante cerca de la diana!";
      window.sound.playCorrect();
    } else {
      window.sound.playBuzzer();
    }

    this.score += pts;
    this.updateScoreDisplay();

    document.getElementById("wavelength-team").style.display = "none";
    document.getElementById("wavelength-result").style.display = "block";

    document.getElementById("wave-res-title").textContent = title;
    document.getElementById("wave-res-desc").textContent = desc;

    document.getElementById("wave-res-left").textContent = this.currentSpectrum.left;
    document.getElementById("wave-res-right").textContent = this.currentSpectrum.right;
    document.getElementById("wave-res-pts").textContent = `+${pts}`;
    document.getElementById("wave-res-pts").className = `wave-pts-chip pts-${pts}`;

    // Colocar elementos en el display de resultado
    WaveDial.render(document.getElementById("wave-dial-result"), {
      target: this.targetPos, guess: this.guessPos, showTarget: true, showNeedle: true, reveal: true
    });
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

  init() {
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
    const deckSize = parseInt(document.getElementById("timesup-deck-size").value) || 30;
    const shuffled = [...GAMES_DATA.timesup.deck].sort(() => Math.random() - 0.5);
    this.fullDeck = shuffled.slice(0, deckSize);
    this.currentDeck = [...this.fullDeck];
    this.round = 1;
    this.activeTeam = "blue";

    this.startTurn();
  },

  startTurn() {
    document.getElementById("timesup-setup").style.display = "none";
    document.getElementById("timesup-intermission").style.display = "none";
    document.getElementById("timesup-play").style.display = "block";

    const roundNames = {
      1: "RONDA 1: DESCRIPCIÓN LIBRE",
      2: "RONDA 2: UNA SOLA PALABRA",
      3: "RONDA 3: SOLO MÍMICA"
    };
    document.getElementById("timesup-round-badge").textContent = roundNames[this.round];
    const teamBadge = document.getElementById("timesup-active-team");
    teamBadge.textContent = this.activeTeam === "blue" ? "EQUIPO AZUL" : "EQUIPO ROJO";
    teamBadge.style.background = this.activeTeam === "blue" ? "#0877d6" : "#dc2626";
    teamBadge.style.color = "white";

    this.timerSeconds = 45;
    this.updateTimerDisplay();
    this.nextCard();

    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.timerSeconds--;
      if (this.timerSeconds <= 5 && this.timerSeconds > 0) window.sound.playTick();
      if (this.timerSeconds <= 0) {
        clearInterval(this.timerInterval);
        window.sound.playBuzzer();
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
      alert("¡En esta ronda no se permite pasar! Tienes que intentarlo.");
    }
  },

  endTurn() {
    document.getElementById("timesup-play").style.display = "none";
    document.getElementById("timesup-intermission").style.display = "block";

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
      document.getElementById("timesup-play").style.display = "none";
      document.getElementById("timesup-intermission").style.display = "block";
      const winner = this.scores.blue > this.scores.red ? "¡GANA EL EQUIPO AZUL! 💙" : (this.scores.red > this.scores.blue ? "¡GANA EL EQUIPO ROJO! ❤️" : "¡EMPATE TÉCNICO! 🤝");
      document.getElementById("timesup-inter-title").textContent = winner;
      document.getElementById("timesup-inter-desc").textContent = `Resultado final: Azul ${this.scores.blue} - ${this.scores.red} Rojo`;
      document.getElementById("timesup-inter-btn").textContent = "Volver a Configurar";
      document.getElementById("timesup-inter-btn").onclick = () => App.openGame('timesup');
      return;
    }

    // Reiniciar mazo completo para la nueva ronda
    this.currentDeck = [...this.fullDeck];
    this.activeTeam = this.activeTeam === "blue" ? "red" : "blue";

    document.getElementById("timesup-play").style.display = "none";
    document.getElementById("timesup-intermission").style.display = "block";
    document.getElementById("timesup-inter-title").textContent = `¡Fin de la Ronda ${this.round - 1}!`;
    document.getElementById("timesup-inter-desc").textContent = `Se barajan todas las cartas de nuevo. Ahora empieza la Ronda ${this.round}.`;
    document.getElementById("timesup-inter-btn").textContent = "Comenzar Siguiente Ronda";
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
    this.updateScoreDisplay();
  },

  updateScoreDisplay() {
    document.getElementById("justone-score").textContent = `${this.score} / 13`;
  },

  newRound() {
    window.sound.playClick();
    const words = GAMES_DATA.justone.words;
    this.targetWord = words[Math.floor(Math.random() * words.length)];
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
      row.className = "input-row";
      row.innerHTML = `
        <span style="min-width:70px; font-weight:700; font-size:0.85rem; display:flex; align-items:center;">${friend}:</span>
        <input type="text" class="justone-clue-input" placeholder="Una sola palabra">
      `;
      container.appendChild(row);
    });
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
      alert("Por favor introduce al menos una pista.");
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
      ? validClues.map(c => `<span class="badge" style="background:var(--accent-emerald); font-size:1.1rem; padding:8px 16px;">${c}</span>`).join('')
      : `<span style="color:var(--accent-red); font-weight:700;">¡Todas las pistas han sido anuladas por coincidir!</span>`;

    const cancelEl = document.getElementById("justone-cancelled-clues");
    cancelEl.innerHTML = cancelledClues.length > 0
      ? `Pistas anuladas por repetirse: <strike>${cancelledClues.join(", ")}</strike>`
      : "¡Ninguna pista anulada!";
  },

  endRound(success) {
    if (success) {
      window.sound.playCorrect();
      this.score++;
      this.updateScoreDisplay();
      alert("¡Enhorabuena! ¡Punto conseguido!");
    } else {
      window.sound.playBuzzer();
      alert(`Ohhh... La palabra secreta era: ${this.targetWord}`);
    }
    this.init();
  }
};

// ==========================================
// 6. ¿QUIÉN ES MÁS PROBABLE QUE...?
// ==========================================
const MostLikely = {
  currentFilter: "all",
  availableDeck: [],
  countdownInterval: null,

  init() {
    this.setFilter("all");
    this.nextCard();
  },

  setFilter(filter) {
    window.sound.playClick();
    this.currentFilter = filter;
    ["all", "viaje", "amigos", "fiesta"].forEach(f => {
      const btn = document.getElementById(`filter-${f}`);
      if (btn) {
        if (f === filter) {
          btn.style.background = "var(--primary)";
          btn.style.color = "white";
        } else {
          btn.style.background = "rgba(15, 23, 42, 0.08)";
          btn.style.color = "#475569";
        }
      }
    });

    const all = GAMES_DATA.mostlikely;
    this.availableDeck = filter === "all" ? [...all] : all.filter(c => c.cat === filter);
    this.availableDeck.sort(() => Math.random() - 0.5);
  },

  nextCard() {
    window.sound.playClick();
    if (this.availableDeck.length === 0) {
      this.setFilter(this.currentFilter);
    }
    const card = this.availableDeck.pop();
    document.getElementById("mostlikely-text").textContent = card.text;
  },

  countdown() {
    window.sound.playClick();
    const btn = document.getElementById("mostlikely-countdown-btn");
    btn.disabled = true;
    let count = 3;
    btn.textContent = `⏱️ ¡A la de ${count}...!`;
    window.sound.playTick();

    if (this.countdownInterval) clearInterval(this.countdownInterval);
    this.countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        btn.textContent = `⏱️ ¡A la de ${count}...!`;
        window.sound.playTick();
        if (navigator.vibrate) navigator.vibrate(40);
      } else {
        clearInterval(this.countdownInterval);
        btn.textContent = "👉 ¡SEÑALAD AHORA! 👈";
        window.sound.playBuzzer();
        if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        setTimeout(() => {
          btn.disabled = false;
          btn.textContent = "⏱️ A la de 3... ¡SEÑALAD!";
        }, 3000);
      }
    }, 1000);
  }
};

// ==========================================
// 7. SMART 10 (JUEGO DE LAS 10 TAPAS)
// ==========================================
const Smart10 = {
  scores: {}, // Puntuaciones permanentes de la partida { [nombre]: puntos }
  availableCards: [],
  currentCard: null,
  revealedSlots: {}, // { [slotIdx]: { guessedCorrectly: bool, userGuess: bool, auto: bool } }
  selectedSlotForGuess: null, // slotIdx currently pending confirmation
  playerStatus: {}, // { [nombre]: { pot: 0, status: 'active' | 'passed' | 'eliminated' } }
  turnOrder: [],
  currentTurnIdx: 0,
  cardRotationIdx: 0,

  init() {
    // Inicializar o conservar puntuaciones
    App.friends.forEach(p => {
      if (this.scores[p] === undefined) this.scores[p] = 0;
    });

    document.getElementById("smart10-setup").style.display = "block";
    document.getElementById("smart10-play").style.display = "none";
    document.getElementById("smart10-round-summary").style.display = "none";

    this.renderLeaderboard();
  },

  renderLeaderboard() {
    const container = document.getElementById("smart10-leaderboard");
    if (!container) return;
    container.innerHTML = App.friends.map(p => `
      <div style="background:rgba(15, 23, 42, 0.06); padding:8px 12px; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
        <span style="font-weight:700; font-size:0.9rem;">${p}</span>
        <span style="font-weight:800; color:var(--accent-cyan); font-size:1.1rem;">${this.scores[p] || 0} pts</span>
      </div>
    `).join('');
  },

  startCard() {
    window.sound.playClick();
    if (!this.availableCards || this.availableCards.length === 0) {
      this.availableCards = [...GAMES_DATA.smart10.cards].sort(() => Math.random() - 0.5);
    }

    this.currentCard = this.availableCards.pop();
    this.revealedSlots = {};
    this.selectedSlotForGuess = null;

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

    document.getElementById("smart10-setup").style.display = "none";
    document.getElementById("smart10-round-summary").style.display = "none";
    document.getElementById("smart10-play").style.display = "block";

    document.getElementById("smart10-category").textContent = this.currentCard.category || "General";
    document.getElementById("smart10-question").textContent = this.currentCard.question;
    const instEl = document.getElementById("smart10-instruction");
    if (instEl) {
      if (this.currentCard.type === "open") {
        instEl.textContent = this.currentCard.instruction || "💡 Di tu respuesta en voz alta y levanta la tapa para comprobar si has acertado.";
      } else {
        instEl.textContent = this.currentCard.instruction || "💡 Toca una tapa y elige tu respuesta (Verdadero/Falso o Sí/No).";
      }
    }

    this.renderSlots();
    this.updateTurnUI();
  },

  updateTurnUI() {
    const activePlayer = this.turnOrder[this.currentTurnIdx];
    const data = this.playerStatus[activePlayer];

    document.getElementById("smart10-active-player").textContent = activePlayer;
    document.getElementById("smart10-round-pot").textContent = `🪙 +${data.pot} pts`;

    const passBtn = document.getElementById("smart10-pass-btn");
    if (data.pot > 0) {
      passBtn.textContent = `🛡️ Pasar y asegurar mis +${data.pot} pts`;
      passBtn.className = "btn btn-success";
    } else {
      passBtn.textContent = `🛡️ Pasar turno sin arriesgar (0 pts)`;
      passBtn.className = "btn btn-secondary";
    }

    // Renderizar tira de estado de los jugadores
    const strip = document.getElementById("smart10-players-strip");
    strip.innerHTML = this.turnOrder.map(p => {
      const st = this.playerStatus[p];
      let cls = "smart10-player-chip";
      let statusIcon = "🎲";
      if (p === activePlayer) {
        cls += " active";
        statusIcon = "👉";
      } else if (st.status === 'passed') {
        cls += " passed";
        statusIcon = "🛡️";
      } else if (st.status === 'eliminated') {
        cls += " eliminated";
        statusIcon = "✗";
      }
      return `
        <div class="${cls}">
          <span>${statusIcon} ${p}</span>
          <span>(+${st.pot})</span>
        </div>
      `;
    }).join('');
  },

  renderSlots() {
    const container = document.getElementById("smart10-slots");
    container.innerHTML = "";

    const isOpen = (this.currentCard.type === "open");
    const yesLabel = this.currentCard.yesText || "SÍ / VERDADERO";
    const noLabel = this.currentCard.noText || "NO / FALSO";
    const activePlayer = this.turnOrder[this.currentTurnIdx];

    this.currentCard.options.forEach((opt, idx) => {
      const slotData = this.revealedSlots[idx];
      const isRevealed = slotData !== undefined;
      const isSelected = this.selectedSlotForGuess === idx;
      const slot = document.createElement("div");

      if (!isRevealed) {
        if (!isSelected) {
          slot.className = "smart10-slot unrevealed";
          slot.innerHTML = `
            <div style="display:flex; align-items:center;">
              <div class="smart10-slot-num">${idx + 1}</div>
              <div class="smart10-slot-label">${opt.label}</div>
            </div>
            <div class="smart10-slot-cover">❓ ${isOpen ? "Destapar" : "Tocar"}</div>
          `;
          slot.onclick = () => this.selectSlot(idx);
        } else {
          // Ranura seleccionada
          slot.className = "smart10-slot";
          slot.style.borderColor = "var(--accent-amber)";
          slot.style.background = "rgba(255, 138, 0, 0.12)";
          slot.style.flexDirection = "column";
          slot.style.alignItems = "stretch";
          slot.style.gap = "10px";

          if (isOpen) {
            // PREGUNTA ABIERTA: Muestra la respuesta oculta y pregunta si el jugador acertó
            const answerText = opt.answer || (opt.correct ? yesLabel : noLabel);
            slot.innerHTML = `
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div style="display:flex; align-items:center;">
                  <div class="smart10-slot-num" style="background:var(--accent-amber); color:black;">${idx + 1}</div>
                  <div class="smart10-slot-label" style="font-size:1.05rem;">${opt.label}</div>
                </div>
                <span style="font-size:0.75rem; color:var(--text-muted); cursor:pointer;" onclick="event.stopPropagation(); Smart10.cancelSelection()">✕ Cerrar</span>
              </div>
              
              <div style="text-align:center; padding:10px; background:rgba(10, 132, 232, 0.15); border:1px solid rgba(10, 132, 232, 0.4); border-radius:12px;">
                <div style="font-size:0.75rem; color:var(--text-muted); text-transform:uppercase; margin-bottom:2px;">Respuesta Oculta:</div>
                <div style="font-size:1.3rem; font-weight:800; color:var(--accent-cyan);">${answerText}</div>
                ${opt.detail ? `<div style="font-size:0.75rem; color:#475569; margin-top:4px;">${opt.detail}</div>` : ''}
              </div>

              <div style="font-size:0.78rem; color:var(--text-muted); text-align:center;">
                ¿Acertó <strong>${activePlayer}</strong> lo que dijo en voz alta?
              </div>

              <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
                <button class="btn btn-success" style="padding:10px; font-size:0.85rem;" onclick="event.stopPropagation(); Smart10.resolveSlot(${idx}, true)">
                  ✓ Sí, he acertado (+1 pt)
                </button>
                <button class="btn btn-secondary" style="padding:10px; font-size:0.85rem; border-color:var(--accent-red); color:#b91c1c;" onclick="event.stopPropagation(); Smart10.resolveSlot(${idx}, false)">
                  💥 No, he fallado
                </button>
              </div>
            `;
          } else {
            // PREGUNTA DE ELECCIÓN BINARIA: Elige Sí/No o Verdadero/Falso
            slot.innerHTML = `
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div style="display:flex; align-items:center;">
                  <div class="smart10-slot-num" style="background:var(--accent-amber); color:black;">${idx + 1}</div>
                  <div class="smart10-slot-label" style="font-size:1.05rem;">${opt.label}</div>
                </div>
                <span style="font-size:0.75rem; color:var(--text-muted); cursor:pointer;" onclick="event.stopPropagation(); Smart10.cancelSelection()">✕ Cancelar</span>
              </div>
              <div style="font-size:0.75rem; color:var(--text-muted); text-align:center;">¿Qué crees que pone debajo de la tapa?</div>
              <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px;">
                <button class="btn btn-success" style="padding:10px; font-size:0.85rem;" onclick="event.stopPropagation(); Smart10.makeGuess(${idx}, true)">
                  ✓ ${yesLabel}
                </button>
                <button class="btn btn-secondary" style="padding:10px; font-size:0.85rem; border-color:var(--accent-red); color:#b91c1c;" onclick="event.stopPropagation(); Smart10.makeGuess(${idx}, false)">
                  ✗ ${noLabel}
                </button>
              </div>
            `;
          }
        }
      } else {
        // Ranura ya resuelta / revelada
        const isCorrect = slotData.guessedCorrectly;
        const answerText = opt.answer || (opt.correct ? yesLabel : noLabel);

        if (slotData.auto) {
          // Destapada automáticamente al terminar la ronda
          slot.className = "smart10-slot";
          slot.style.opacity = "0.75";
          slot.innerHTML = `
            <div style="display:flex; align-items:center;">
              <div class="smart10-slot-num" style="background:rgba(15, 23, 42, 0.1);">${idx + 1}</div>
              <div>
                <div class="smart10-slot-label">${opt.label}</div>
                <div style="font-size:0.78rem; font-weight:700; color:var(--accent-cyan); margin-top:2px;">${answerText}</div>
                ${opt.detail ? `<div style="font-size:0.72rem; color:#475569; margin-top:1px;">${opt.detail}</div>` : ''}
              </div>
            </div>
            <div style="font-size:0.75rem; font-weight:700; color:var(--text-muted); text-align:right;">
              NO DESTAPADA
            </div>
          `;
        } else if (isCorrect) {
          slot.className = "smart10-slot revealed-correct";
          slot.innerHTML = `
            <div style="display:flex; align-items:center;">
              <div class="smart10-slot-num">✓</div>
              <div>
                <div class="smart10-slot-label">${opt.label}</div>
                <div style="font-size:0.82rem; font-weight:700; color:#047857; margin-top:2px;">${answerText}</div>
                ${opt.detail ? `<div style="font-size:0.72rem; color:#047857; margin-top:1px;">${opt.detail}</div>` : ''}
              </div>
            </div>
            <div style="font-size:0.8rem; font-weight:800; color:#047857; text-align:right;">
              ¡ACIERTO!
            </div>
          `;
        } else {
          slot.className = "smart10-slot revealed-wrong";
          slot.innerHTML = `
            <div style="display:flex; align-items:center;">
              <div class="smart10-slot-num">💥</div>
              <div>
                <div class="smart10-slot-label">${opt.label}</div>
                <div style="font-size:0.82rem; font-weight:700; color:#b91c1c; margin-top:2px;">Era: ${answerText}</div>
                ${opt.detail ? `<div style="font-size:0.72rem; color:#b91c1c; margin-top:1px;">${opt.detail}</div>` : ''}
              </div>
            </div>
            <div style="font-size:0.8rem; font-weight:800; color:#b91c1c; text-align:right;">
              ¡FALLO!
            </div>
          `;
        }
      }

      container.appendChild(slot);
    });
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
    const isSuccess = (userGuess === opt.correct);
    this.resolveSlot(slotIdx, isSuccess);
  },

  resolveSlot(slotIdx, isSuccess) {
    const activePlayer = this.turnOrder[this.currentTurnIdx];
    this.selectedSlotForGuess = null;

    if (isSuccess) {
      window.sound.playCorrect();
      if (navigator.vibrate) navigator.vibrate(60);
      this.revealedSlots[slotIdx] = { guessedCorrectly: true };
      this.playerStatus[activePlayer].pot++;
      this.renderSlots();

      // Comprobar si se han levantado las 10 tapas
      if (Object.keys(this.revealedSlots).length === 10) {
        this.endRound("¡Se han resuelto las 10 tapas de la tarjeta!");
        return;
      }

      this.advanceTurn();
    } else {
      window.sound.playBuzzer();
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      this.revealedSlots[slotIdx] = { guessedCorrectly: false };
      // Pierde todos los puntos acumulados esta ronda
      this.playerStatus[activePlayer].pot = 0;
      this.playerStatus[activePlayer].status = 'eliminated';
      this.renderSlots();

      // Comprobar si todos los jugadores están fuera (pasados o eliminados)
      const remainingActive = this.turnOrder.some(p => this.playerStatus[p].status === 'active');
      if (!remainingActive) {
        this.endRound("¡Todos los jugadores han terminado o caído!");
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
      this.endRound("¡Todos los jugadores han pasado o caído!");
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
  },

  endRound(reason) {
    window.sound.playFanfare();
    this.selectedSlotForGuess = null;

    // Destapar automáticamente todas las restantes que nadie levantó
    this.currentCard.options.forEach((opt, idx) => {
      if (!this.revealedSlots[idx]) {
        this.revealedSlots[idx] = { auto: true };
      }
    });
    this.renderSlots();

    // Sumar puntos a los que pasaron con éxito
    const gains = [];
    this.turnOrder.forEach(p => {
      const st = this.playerStatus[p];
      if (st.status === 'passed' && st.pot > 0) {
        this.scores[p] = (this.scores[p] || 0) + st.pot;
        gains.push(`<strong>${p}</strong>: +${st.pot} pts asegurados ✅`);
      } else if (st.status === 'eliminated') {
        gains.push(`<strong>${p}</strong>: 0 pts (eliminado por fallar 💥)`);
      } else {
        gains.push(`<strong>${p}</strong>: 0 pts (pasó sin arriesgar)`);
      }
    });

    document.getElementById("smart10-round-gains").innerHTML = `
      <p style="font-weight:700; color:var(--accent-amber); margin-bottom:10px;">${reason}</p>
      <div style="font-size:0.88rem; line-height:1.6; text-align:left;">
        ${gains.join('<br>')}
      </div>
    `;

    document.getElementById("smart10-play").style.display = "none";
    document.getElementById("smart10-round-summary").style.display = "block";
  }
};

/* =====================================================================
   8. CONTROLADOR: ACERTIJOS Y TED-ED RIDDLES
   ===================================================================== */
const Riddles = {
  deck: [],
  currentIndex: 0,
  revealedHints: {},
  solutionShown: false,

  init() {
    this.deck = [...(window.GAMES_DATA?.riddles || [])];
    App.shuffle(this.deck);
    this.currentIndex = 0;
    this.renderCurrentRiddle();
  },

  renderCurrentRiddle() {
    if (!this.deck.length) return;
    const r = this.deck[this.currentIndex];
    this.revealedHints = {};
    this.solutionShown = false;

    const tagEl = document.getElementById("riddle-tag");
    const diffEl = document.getElementById("riddle-difficulty");
    const titleEl = document.getElementById("riddle-title");
    const premEl = document.getElementById("riddle-premise");
    const solBox = document.getElementById("riddle-solution-box");
    const solContent = document.getElementById("riddle-solution-content");
    const btnRev = document.getElementById("riddle-btn-reveal");
    const hintsList = document.getElementById("riddle-hints-list");

    if (tagEl) tagEl.textContent = r.tag || "TED-ED";
    if (diffEl) diffEl.textContent = r.difficulty || "Lógica";
    if (titleEl) titleEl.textContent = `${this.currentIndex + 1}/${this.deck.length}: ${r.title}`;
    if (premEl) premEl.innerHTML = r.premise;

    if (solBox) solBox.style.display = "none";
    if (solContent) solContent.innerHTML = r.solution;
    if (btnRev) btnRev.textContent = "🔓 Revelar Solución y Razonamiento Lógico";

    if (hintsList) {
      hintsList.innerHTML = "";
      (r.hints || []).forEach((hintText, idx) => {
        const hintDiv = document.createElement("div");
        hintDiv.id = `riddle-hint-${idx}`;
        hintDiv.style.cssText = "background:rgba(15, 23, 42, 0.06); border-radius:10px; padding:10px 14px; font-size:0.88rem; display:flex; justify-content:space-between; align-items:center; cursor:pointer; transition:all 0.2s;";
        hintDiv.onclick = () => this.revealHint(idx, hintText);
        hintDiv.innerHTML = `
          <span style="color:var(--text-muted); font-weight:600;">Pista ${idx + 1}</span>
          <span style="color:var(--accent-cyan); font-weight:700; font-size:0.82rem;">Ver pista 💡</span>
        `;
        hintsList.appendChild(hintDiv);
      });
    }
  },

  revealHint(idx, hintText) {
    if (this.revealedHints[idx]) return;
    window.sound.playClick();
    this.revealedHints[idx] = true;
    const hintDiv = document.getElementById(`riddle-hint-${idx}`);
    if (hintDiv) {
      hintDiv.style.background = "rgba(10, 132, 232, 0.2)";
      hintDiv.style.border = "1px solid #0a84e8";
      hintDiv.style.cursor = "default";
      hintDiv.onclick = null;
      hintDiv.innerHTML = `
        <div>
          <div style="font-size:0.75rem; color:#0870cc; font-weight:700; margin-bottom:2px;">💡 Pista ${idx + 1}:</div>
          <div style="color:var(--text-main); line-height:1.45; font-size:0.88rem;">${hintText}</div>
        </div>
      `;
    }
  },

  toggleSolution() {
    window.sound.playClick();
    const solBox = document.getElementById("riddle-solution-box");
    const btn = document.getElementById("riddle-btn-reveal");
    this.solutionShown = !this.solutionShown;
    if (this.solutionShown) {
      if (solBox) solBox.style.display = "block";
      if (btn) btn.textContent = "🔒 Ocultar Solución";
      window.sound.playFanfare();
    } else {
      if (solBox) solBox.style.display = "none";
      if (btn) btn.textContent = "🔓 Revelar Solución y Razonamiento Lógico";
    }
  },

  nextRiddle() {
    window.sound.playClick();
    this.currentIndex++;
    if (this.currentIndex >= this.deck.length) {
      App.shuffle(this.deck);
      this.currentIndex = 0;
    }
    this.renderCurrentRiddle();
  }
};

/* =====================================================================
   9. CONTROLADOR: BLACK STORIES (MISTERIOS DE PENSAMIENTO LATERAL)
   ===================================================================== */
const BlackStories = {
  deck: [],
  currentIndex: 0,
  solutionShown: false,

  init() {
    this.deck = [...(window.GAMES_DATA?.blackstories || [])];
    App.shuffle(this.deck);
    this.currentIndex = 0;
    this.renderCurrentStory();
  },

  renderCurrentStory() {
    if (!this.deck.length) return;
    const s = this.deck[this.currentIndex];
    this.solutionShown = false;

    const titleEl = document.getElementById("bs-title");
    const diffEl = document.getElementById("bs-difficulty");
    const premEl = document.getElementById("bs-premise");
    const solBox = document.getElementById("bs-solution-box");
    const solContent = document.getElementById("bs-solution-content");
    const btnRev = document.getElementById("bs-btn-reveal");
    const hintsList = document.getElementById("bs-hints-list");

    if (titleEl) titleEl.textContent = `${this.currentIndex + 1}/${this.deck.length}: ${s.title}`;
    if (diffEl) diffEl.textContent = s.difficulty || "Misterio";
    if (premEl) premEl.textContent = `"${s.premise}"`;

    if (solBox) solBox.style.display = "none";
    if (solContent) solContent.innerHTML = s.solution;
    if (btnRev) btnRev.textContent = "👁️ Tocar para leer la solución secreta";

    if (hintsList) {
      hintsList.innerHTML = "";
      if (s.hints && s.hints.length) {
        const ul = document.createElement("ul");
        ul.style.paddingLeft = "18px";
        ul.style.margin = "4px 0 0 0";
        ul.style.lineHeight = "1.5";
        s.hints.forEach(h => {
          const li = document.createElement("li");
          li.textContent = h;
          ul.appendChild(li);
        });
        hintsList.appendChild(ul);
      }
    }
  },

  toggleSolution() {
    window.sound.playClick();
    const solBox = document.getElementById("bs-solution-box");
    const btn = document.getElementById("bs-btn-reveal");
    this.solutionShown = !this.solutionShown;
    if (this.solutionShown) {
      if (solBox) solBox.style.display = "block";
      if (btn) btn.textContent = "🔒 Ocultar Solución";
    } else {
      if (solBox) solBox.style.display = "none";
      if (btn) btn.textContent = "👁️ Tocar para leer la solución secreta";
    }
  },

  answerYes() {
    window.sound.playCorrect();
    if (navigator.vibrate) navigator.vibrate(60);
  },

  answerNo() {
    window.sound.playBuzzer();
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
  },

  answerIrrelevant() {
    window.sound.playClick();
    if (navigator.vibrate) navigator.vibrate(40);
  },

  nextStory() {
    window.sound.playFanfare();
    this.currentIndex++;
    if (this.currentIndex >= this.deck.length) {
      App.shuffle(this.deck);
      this.currentIndex = 0;
    }
    this.renderCurrentStory();
  }
};

// Arrancar aplicación al cargar el DOM
document.addEventListener("DOMContentLoaded", () => App.init());
