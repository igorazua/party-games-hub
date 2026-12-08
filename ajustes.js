// Ajustes de cada juego, jugadores, temporizador común y consejos.
//
//   Ajustes.get("timesup", "segundos")     -> valor guardado o el de por defecto
//   Ajustes.set("timesup", "segundos", 60)
//   Ajustes.open("timesup")                -> ventana con la partida, los jugadores y el sonido
//   new Reloj({ el, onEnd, onTick })       -> temporizador que se pausa, se reanuda y suma tiempo
//
// Un juego puede definir alCambiarAjustes(clave, valor) para aplicar un cambio en caliente.
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const opt = (v, t) => ({ v, t });
  const TIMER = (txt, vals) => ({ key: "timer", label: txt, options: [opt(0, "Sin reloj"), ...vals.map(([v, t]) => opt(v, t))], def: 0 });

  // Qué se puede cambiar en cada juego. radio: nombre de los botones de la pantalla de preparación
  // que muestran lo mismo (se mantienen sincronizados).
  const ESQUEMAS = {
    spyfall: [
      { key: "time", label: "Duración de la ronda", radio: "spyfall-time", options: [opt(5, "5 min"), opt(6, "6 min"), opt(8, "8 min"), opt(10, "10 min")], def: 6 },
      { key: "spies", label: "Espías", radio: "spyfall-spies", options: [opt(1, "1 espía"), opt(2, "2 espías")], def: 1 },
      { key: "voto", label: "Cómo votáis", options: [opt("hablado", "Hablado"), opt("secreto", "En secreto")], def: "hablado",
        hint: "Hablado: lo decidís en voz alta y se confirma en la pantalla. En secreto: el móvil pasa de mano y cada uno vota sin que los demás lo vean." }
    ],
    undercover: [
      { key: "mrwhite", label: "Mr. White", radio: "undercover-mrwhite", options: [opt("yes", "Con Mr. White"), opt("no", "Sin Mr. White")], def: "yes" },
      { key: "infiltrados", label: "Infiltrados", options: [opt(1, "1"), opt(2, "2")], def: 1, hint: "Con 2 infiltrados hacen falta al menos 6 jugadores, o 7 si también hay Mr. White. Mr. White entra a partir de 5." },
      { key: "voto", label: "Cómo votáis", options: [opt("hablado", "Hablado"), opt("secreto", "En secreto")], def: "hablado",
        hint: "Hablado: lo decidís en voz alta y se confirma en la pantalla. En secreto: el móvil pasa de mano y cada uno vota sin que los demás lo vean." },
      TIMER("Reloj para cada ronda de pistas y debate", [[60, "1 min"], [90, "1 min 30"], [120, "2 min"], [180, "3 min"]])
    ],
    wavelength: [
      { key: "mode", label: "Cómo jugáis", options: [opt("coop", "Un equipo"), opt("teams", "Dos equipos")], def: "coop" },
      { key: "win", label: "Puntos para ganar (dos equipos)", options: [opt(6, "6"), opt(10, "10"), opt(15, "15"), opt(20, "20")], def: 10 },
      TIMER("Reloj para debatir la aguja", [[45, "45 s"], [60, "1 min"], [90, "1 min 30"], [120, "2 min"]])
    ],
    timesup: [
      { key: "deck", label: "Cartas en la partida", radio: "timesup-deck-size", options: [opt(20, "20 · rápida"), opt(30, "30"), opt(40, "40 · larga"), opt(60, "60")], def: 30 },
      { key: "segundos", label: "Tiempo por turno", radio: "timesup-segundos", options: [opt(30, "30 s"), opt(45, "45 s"), opt(60, "60 s"), opt(75, "75 s"), opt(90, "90 s")], def: 45 },
      { key: "pases", label: "Cartas que se pueden pasar por turno", radio: "timesup-pases", options: [opt(0, "Ninguna"), opt(1, "1"), opt(2, "2"), opt(3, "3"), opt(99, "Sin límite")], def: 1,
        hint: "Las cartas pasadas se apartan y podéis volver a ellas en el mismo turno." }
    ],
    justone: [
      { key: "rondas", label: "Cartas por partida", options: [opt(10, "10"), opt(13, "13 · la clásica"), opt(0, "Sin límite")], def: 13 },
      TIMER("Reloj para adivinar", [[30, "30 s"], [60, "1 min"], [90, "1 min 30"]])
    ],
    mostlikely: [
      { key: "modo", label: "Cómo se responde", options: [opt("senalando", "Señalando"), opt("secreto", "En secreto")], def: "senalando",
        hint: "Señalando: cuenta atrás y todos señalan a la vez. En secreto: el móvil pasa de mano y cada uno vota sin que nadie lo vea." },
      { key: "cuenta", label: "Cuenta atrás antes de señalar", options: [opt(3, "3 s"), opt(5, "5 s")], def: 3 }
    ],
    smart10: [
      { key: "meta", label: "Puntos para ganar la partida", options: [opt(0, "Sin meta"), opt(15, "15"), opt(25, "25"), opt(40, "40")], def: 0,
        hint: "Con meta, quien llegue primero gana la partida." },
      TIMER("Reloj para cada respuesta", [[15, "15 s"], [30, "30 s"], [45, "45 s"]])
    ],
    riddles: [
      TIMER("Reloj para pensar cada acertijo", [[120, "2 min"], [180, "3 min"], [300, "5 min"]])
    ],
    blackstories: [
      TIMER("Reloj para resolver el misterio", [[300, "5 min"], [600, "10 min"], [900, "15 min"]])
    ],
    logic: [
      { key: "size", label: "Preguntas por partida", radio: "logic-size", options: [opt(10, "10"), opt(15, "15"), opt(20, "20")], def: 10 },
      TIMER("Reloj para cada pregunta", [[20, "20 s"], [30, "30 s"], [60, "1 min"]])
    ],
    cuatro: [], tres: [], equipos: [], prendas: [],
    adivinalo: [
      { key: "fallo", label: "Cuando alguien hace fallo", options: [opt("resta", "Resta 1 punto"), opt("nada", "Sin castigo")], def: "resta",
        hint: "Fallo es romper una regla (hablar en mímica, escribir letras al dibujar…). El cambio vale desde el siguiente turno." }
    ],
    patata: [
      { key: "pase", label: "Cómo se pasa el móvil", options: [opt("libre", "A quien quieras"), opt("corro", "En corro, a la izquierda")], def: "libre",
        hint: "En corro, el móvil siempre pasa al siguiente de la lista y la app propone a quién le explota. Vale desde la siguiente partida." },
      { key: "prendas", label: "Prendas", options: [opt("con", "Con prendas"), opt("sin", "Sin prendas")], def: "con",
        hint: "Sin prendas se juega solo a vidas. Vale desde la siguiente partida." }
    ]
  };

  // Consejos para jugar mejor (en la ayuda de cada juego)
  const CONSEJOS = {
    spyfall: [
      "Pregunta cosas que solo entienda quien conoce el lugar: «¿Vienes aquí a menudo?» vale para casi todo.",
      "Si eres el espía, contesta con vaguedades seguras («depende del día») y escucha: cada respuesta es una pista.",
      "No acuséis demasiado pronto: una votación fallida le regala la ronda al espía.",
      "El espía puede parar el juego en cualquier momento y decir el lugar. Si acierta, gana."
    ],
    undercover: [
      "Da pistas que encajen con tu palabra pero que no la delaten del todo: si eres civil y te pasas, el infiltrado te copia.",
      "Si sospechas que eres el infiltrado (tu palabra no encaja), imita el tono de los demás sin arriesgar.",
      "Mr. White no tiene palabra: le conviene hablar el último y quedarse con lo que dicen los demás.",
      "Antes de votar, pedid a cada uno que repita su pista: los nervios delatan."
    ],
    wavelength: [
      "La pista debe ser una sola idea, no una lista. Nada de números ni de «un poco más a la izquierda».",
      "Pensad en ejemplos conocidos por todo el grupo: series, comidas, amigos comunes.",
      "El psíquico puede abrir y cerrar la cortinilla tantas veces como quiera mientras piensa la pista.",
      "¿No se os ocurre nada? «Nuevas pistas» cambia los extremos y «Girar ruleta» mueve la diana (y la vuelve a tapar).",
      "Debatid en voz alta: el psíquico no puede hablar, pero su cara a veces lo dice todo."
    ],
    timesup: [
      "Ronda 1: describe como quieras sin decir la palabra. Ronda 2: una sola palabra. Ronda 3: solo mímica.",
      "Prestad atención en la ronda 1: las mismas cartas vuelven en las rondas 2 y 3.",
      "Si una carta se atasca, pásala: puedes volver a ella al final del turno si te sobra tiempo.",
      "¿Te equivocaste al tocar «Acierto»? Usa «Deshacer» o corrígelo al acabar el turno."
    ],
    justone: [
      "Escribe pistas originales: si coinciden dos, se anulan las dos.",
      "Pasa el móvil sin enseñar la pantalla: las pistas de los demás quedan tapadas.",
      "Evita las pistas obvias que pondría todo el mundo; mejor algo que solo el adivinador entendería.",
      "Nada de traducciones, faltas de ortografía a propósito ni palabras de la misma familia."
    ],
    mostlikely: [
      "Señalando: contad hasta tres y señalad todos a la vez; nada de mirar a los demás antes.",
      "En secreto: pasad el móvil sin enseñar la pantalla y tapad el voto antes de dárselo al siguiente.",
      "Si el grupo se atreve, «¿Quién votó a quién?» da mucho juego. Si no, mejor no abrirlo.",
      "Quien reciba más votos cuenta una anécdota o se la inventa con estilo.",
      "Filtrad por categoría si hay gente nueva en el grupo: «viaje» es la más suave."
    ],
    smart10: [
      "Pasar a tiempo es una estrategia: guardas los puntos de la tarjeta y no arriesgas a perderlos.",
      "Las primeras respuestas suelen ser las fáciles; arriesga al principio y plántate al final.",
      "Con meta de puntos, mirad el marcador: a veces basta con no fallar."
    ],
    riddles: [
      "Leed el enunciado dos veces: casi siempre hay un detalle escondido.",
      "Pedid las pistas una a una antes de mirar la solución.",
      "Discutidlo en voz alta: el primero que diga «¡ya lo tengo!» tiene que explicarlo entero."
    ],
    blackstories: [
      "Solo se puede contestar Sí, No o Da igual. Haced preguntas cerradas.",
      "Empezad por lo grande: ¿murió alguien?, ¿fue un accidente?, ¿estaba solo?",
      "El narrador puede dar una pista si el grupo se atasca más de cinco minutos."
    ],
    logic: [
      "Busca primero la diferencia entre números seguidos; luego la de las diferencias.",
      "En las series de letras, cuenta sus posiciones en el alfabeto.",
      "Si no lo ves en 30 segundos, pasa: la racha cuenta más que una pregunta."
    ],
    cuatro: [
      "Juega por el centro: una ficha en la columna del medio participa en más líneas.",
      "Busca amenazas dobles: dos huecos donde ganarías a la vez.",
      "Cuidado con la fila de debajo: a veces tu jugada le prepara la victoria al rival."
    ],
    adivinalo: [
      "Elige pocas categorías si queréis algo más concreto: con una sola, todo gira en torno a ella.",
      "Dibujar es más lento que hacer mímica: con 60 segundos suelen salir 1 o 2 palabras. Subid el tiempo si queréis más.",
      "En la preparación, tocad a alguien para pasarlo de equipo. Si ya habéis hecho equipos en «Equipos y quién empieza», se reutilizan.",
      "Si os equivocáis al tocar, corregid en el repaso: tocad la palabra para cambiar su estado antes de sumar."
    ],
    patata: [
      "Para quitarte el móvil de encima, pásalo en cuanto aciertes: el «¡Pásala!» dura solo un segundo y medio.",
      "Si fallas, la prueba nueva es del mismo tipo y la mecha sigue: mejor acertar despacio que fallar rápido.",
      "Las prendas son para adultos. Con niños o en familia, poned «Sin prendas» en Ajustes. «Sin filtro», solo si todos están de acuerdo.",
      "Voz pide el micrófono: si la mesa está ruidosa, dejadla desmarcada."
    ],
    prendas: [
      "Empezad por Vergüenza para calentar y subid de nivel cuando la mesa lo pida.",
      "Si una prenda implica a otra persona y no le apetece, se saca otra y ya está.",
      "Va bien con cualquier juego de la app: quien pierde la ronda, saca prenda."
    ],
    equipos: [
      "En «Equipos», toca a alguien para pasarlo al equipo siguiente si queréis cambiar a mano el reparto.",
      "El último reparto se guarda en este móvil para otros juegos de equipos.",
      "«Por parejas» deja un grupo de tres si sois impares."
    ],
    tres: [
      "Mira qué ficha vas a perder (parpadea) antes de mover: la cuarta borra la más antigua.",
      "Bloquear no basta: piensa qué hueco dejará libre tu ficha que desaparece."
    ]
  };

  // ---------------------------------------------------------------------------
  const Ajustes = {
    ESQUEMAS, CONSEJOS,
    clave(game) { return "cfg_" + game; },
    campo(game, key) { return (ESQUEMAS[game] || []).find(f => f.key === key); },
    todos(game) { return App.readJSON(this.clave(game), {}); },
    get(game, key) {
      const c = this.todos(game);
      const f = this.campo(game, key);
      if (key in c) {
        if (!f) return c[key];
        if (f.options.some(o => String(o.v) === String(c[key]))) return f.options.find(o => String(o.v) === String(c[key])).v;
      }
      return f ? f.def : undefined;
    },
    set(game, key, value) {
      const c = this.todos(game);
      c[key] = value;
      App.writeJSON(this.clave(game), c);
      this.syncRadios(game);
      const G = App.game && App.game(game);
      if (G && G.alCambiarAjustes) { try { G.alCambiarAjustes(key, value); } catch (e) {} }
    },

    // Los botones de la pantalla de preparación muestran el ajuste guardado
    syncRadios(game) {
      (ESQUEMAS[game] || []).filter(f => f.radio).forEach(f => {
        const v = String(this.get(game, f.key));
        document.querySelectorAll(`input[name="${f.radio}"]`).forEach(i => { i.checked = i.value === v; });
      });
      Fila.refrescarRadios();
    },
    // …y al tocarlos se guarda el ajuste
    escucharRadios() {
      document.addEventListener("change", e => {
        const t = e.target;
        if (!t || t.type !== "radio") return;
        for (const game in ESQUEMAS) {
          const f = ESQUEMAS[game].find(x => x.radio === t.name);
          if (f) {
            const o = f.options.find(x => String(x.v) === t.value);
            if (o) { const c = this.todos(game); c[f.key] = o.v; App.writeJSON(this.clave(game), c); }
          }
        }
      });
    },

    // ---- Ventana ----
    montar() {
      if (document.getElementById("modal-ajustes")) return;
      const m = document.createElement("div");
      m.id = "modal-ajustes";
      m.className = "modal-overlay";
      m.innerHTML = `
        <div class="modal-content ajustes-sheet" role="dialog" aria-modal="true" aria-labelledby="ajustes-title">
          <div class="modal-header">
            <h3 id="ajustes-title">Ajustes</h3>
            <button class="icon-btn" type="button" aria-label="Cerrar" data-cerrar>✕</button>
          </div>
          <div class="modal-body">
            <section id="ajustes-juego" class="ajustes-sec"></section>
            <section class="ajustes-sec">
              <h4 class="ajustes-h">Jugadores</h4>
              <div id="ajustes-sin-nombres" class="jug-sin" hidden>
                <p class="ajustes-hint">Jugáis sin nombres: «Jugador 1», «Jugador 2»… Con nombres, los juegos dicen a quién le toca y se apunta quién gana.</p>
                <div class="hj-num" role="group" aria-label="Número de jugadores">
                  <button type="button" class="icon-btn" aria-label="Uno menos" data-num="-1">−</button>
                  <strong id="ajustes-num">4</strong>
                  <button type="button" class="icon-btn" aria-label="Uno más" data-num="1">+</button>
                </div>
                <button type="button" class="btn btn-secondary" data-nombres="1">Poner nombres</button>
              </div>
              <p id="ajustes-hint-nombres" class="ajustes-hint">Toca la ficha para cambiar su avatar y color, o el nombre para renombrarlo. La partida en curso y los ganadores apuntados se mantienen.</p>
              <ul id="ajustes-jugadores" class="jug-list"></ul>
              <form id="ajustes-add" class="jug-add" autocomplete="off">
                <input type="text" id="ajustes-add-input" maxlength="16" placeholder="Añadir jugador" aria-label="Nombre del nuevo jugador">
                <button class="btn btn-primary" type="submit">Añadir</button>
              </form>
              <button type="button" id="ajustes-quitar-nombres" class="link-btn" data-nombres="0">Jugar sin nombres</button>
            </section>
            <section class="ajustes-sec ajustes-sonido">
              <h4 class="ajustes-h">Sonido</h4>
              <div class="choice-chips">
                <button type="button" class="hub-chip" data-sonido="1">Con sonido</button>
                <button type="button" class="hub-chip" data-sonido="0">Silencio</button>
              </div>
            </section>
            <section class="ajustes-sec ajustes-tema">
              <h4 class="ajustes-h">Estilo</h4>
              <div class="tema-ops" role="group" aria-label="Estilo de la app">
                ${[2, 1, 4, 3, 0].map(n => `<button type="button" class="tema-op" data-tema="${n}"><span class="tema-mues tema-mues-${n}" aria-hidden="true"><i></i><i></i><i></i></span><span>${window.Tema ? Tema.NOMBRES[n] : n}</span></button>`).join("")}
              </div>
            </section>
            <button class="btn btn-primary" type="button" data-cerrar>Listo</button>
          </div>
        </div>`;
      document.body.appendChild(m);
      m.addEventListener("click", e => {
        if (e.target === m || e.target.closest("[data-cerrar]")) this.close();
        const tm = e.target.closest("[data-tema]");
        if (tm && window.Tema) { window.sound.playClick(); Tema.poner(tm.dataset.tema); this.pintarSonido(); }
        const s = e.target.closest("[data-sonido]");
        if (s) {
          const quiere = s.dataset.sonido === "1";
          if (window.sound.enabled !== quiere) App.toggleSound();
          this.pintarSonido();
        }
        const b = e.target.closest("[data-campo]");
        if (b) {
          window.sound.playClick();
          const f = this.campo(this.game, b.dataset.campo);
          const o = f && f.options[parseInt(b.dataset.i, 10)];
          if (o) { this.set(this.game, f.key, o.v); this.pintarJuego(); }
        }
        if (e.target.closest("[data-verroles]")) {
          const G = App.game && this.game ? App.game(this.game) : null;
          this.close();
          if (G && G.verRoles) G.verRoles();
          return;
        }
        const pf = e.target.closest("[data-perfil]");
        if (pf) { window.sound.playClick(); App.editarPerfil(parseInt(pf.dataset.perfil, 10)); }
        const del = e.target.closest("[data-borrar]");
        if (del) this.borrarJugador(parseInt(del.dataset.borrar, 10));
        const num = e.target.closest("[data-num]");
        if (num) { App.cambiarNumero(parseInt(num.dataset.num, 10)); this.pintarJugadores(); }
        const nom = e.target.closest("[data-nombres]");
        if (nom) {
          window.sound.playClick();
          if (nom.dataset.nombres === "1") App.ponerNombres(); else App.quitarNombres();
          this.pintarJugadores();
        }
      });
      m.querySelector("#ajustes-add").addEventListener("submit", e => {
        e.preventDefault();
        const inp = document.getElementById("ajustes-add-input");
        if (App.addFriendName(inp.value)) { inp.value = ""; this.pintarJugadores(); }
        inp.focus();
      });
      // Nombre por defecto («Jugador 3»): al tocarlo se vacía; si se deja vacío, se queda como estaba
      m.addEventListener("focusin", e => {
        const inp = e.target.closest("[data-renombrar]");
        if (inp && /^Jugador \d+$/.test(inp.value)) { inp.placeholder = inp.value; inp.value = ""; }
      });
      m.addEventListener("focusout", e => {
        const inp = e.target.closest("[data-renombrar]");
        if (inp && !inp.value.trim() && inp.placeholder) inp.value = inp.placeholder;
      });
      m.addEventListener("change", e => {
        const inp = e.target.closest("[data-renombrar]");
        if (!inp) return;
        const i = parseInt(inp.dataset.renombrar, 10);
        const ok = App.renameFriend(App.roster[i], inp.value);
        if (!ok) inp.value = App.roster[i];
        this.pintarJugadores();
      });
      document.addEventListener("keydown", e => {
        if (e.key === "Escape" && m.classList.contains("active")) this.close();
      });
    },

    open(game) {
      this.montar();
      Reloj.pausarTodos();
      this.game = game || null;
      document.getElementById("ajustes-title").textContent = game ? `Ajustes · ${App.TITLES[game] || ""}` : "Jugadores y sonido";
      this.pintarJuego();
      this.pintarJugadores();
      this.pintarSonido();
      window.sound.playClick();
      document.getElementById("modal-ajustes").classList.add("active");
    },
    close() {
      window.sound.playClick();
      document.getElementById("modal-ajustes").classList.remove("active");
      App.persist();
    },

    pintarJuego() {
      const box = document.getElementById("ajustes-juego");
      const campos = ESQUEMAS[this.game] || [];
      // «Ver roles» solo mientras haya partida en marcha en un juego que lo ofrece
      const G = App.game && this.game ? App.game(this.game) : null;
      const roles = !!(G && G.verRoles && G.enCurso && G.enCurso());
      box.hidden = !campos.length && !roles;
      if (box.hidden) { box.innerHTML = ""; return; }
      box.innerHTML = `<h4 class="ajustes-h">Partida</h4>` + campos.map(f => {
        const cur = String(this.get(this.game, f.key));
        return `<div class="ajustes-campo">
          <span class="ajustes-k">${esc(f.label)}</span>
          <div class="choice-chips">${f.options.map((o, i) =>
            `<button type="button" class="hub-chip${String(o.v) === cur ? " on" : ""}" data-campo="${f.key}" data-i="${i}" aria-pressed="${String(o.v) === cur}">${esc(o.t)}</button>`).join("")}</div>
          ${f.hint ? `<p class="ajustes-hint">${esc(f.hint)}</p>` : ""}
        </div>`;
      }).join("") + (roles ? `<div class="ajustes-campo">
          <span class="ajustes-k">Papeles</span>
          <button type="button" class="btn btn-secondary" data-verroles="1">Ver roles</button>
          <p class="ajustes-hint">Para quien se haya pasado de turno sin mirar su papel. Cada uno lo ve a solas.</p>
        </div>` : "");
    },
    pintarJugadores() {
      const ul = document.getElementById("ajustes-jugadores");
      if (!ul) return;
      const con = !!App.grupo;
      document.getElementById("ajustes-sin-nombres").hidden = con;
      document.getElementById("ajustes-num").textContent = App.roster.length;
      ["ajustes-hint-nombres", "ajustes-add", "ajustes-quitar-nombres"].forEach(id => { document.getElementById(id).hidden = !con; });
      ul.hidden = !con;
      if (!con) { ul.innerHTML = ""; return; }
      const pocos = App.roster.length <= 2;
      ul.innerHTML = App.roster.map((n, i) => `
        <li class="jug">
          <button type="button" class="jug-ficha" data-perfil="${i}" aria-label="Cambiar avatar y color de ${esc(n)}">${App.ficha(n, { tam: "m", sinNombre: true })}</button>
          <input type="text" value="${esc(n)}" maxlength="16" data-renombrar="${i}" aria-label="Nombre del jugador ${i + 1}">
          <button type="button" class="icon-btn jug-del" data-borrar="${i}" aria-label="Quitar a ${esc(n)}" ${pocos ? "disabled" : ""}>✕</button>
        </li>`).join("");
    },
    pintarSonido() {
      const t = window.Tema ? Tema.actual() : "0";
      document.querySelectorAll("#modal-ajustes [data-tema]").forEach(b => {
        b.classList.toggle("on", b.dataset.tema === t);
        b.setAttribute("aria-pressed", b.dataset.tema === t ? "true" : "false");
      });
      document.querySelectorAll("#modal-ajustes [data-sonido]").forEach(b =>
        b.classList.toggle("on", (b.dataset.sonido === "1") === !!window.sound.enabled));
    },
    async borrarJugador(i) {
      if (App.roster.length <= 2) return;
      const n = App.roster[i];
      const ok = await Dialogo.confirmar({ titulo: `¿Quitar a ${n}?`, texto: "Sus partidas ganadas se quedan apuntadas por si vuelve.", si: "Quitar", no: "Cancelar", arte: false });
      if (ok) { App.removeFriend(i); this.pintarJugadores(); }
    }
  };

  // ---------------------------------------------------------------------------
  // Temporizador: cuenta con la hora de fin (no se retrasa si el móvil se bloquea),
  // se pausa, se reanuda y admite sumar tiempo. Mantiene la pantalla encendida mientras corre.
  const vivos = new Set();
  let wake = null;
  async function pedirPantalla() {
    try { if (navigator.wakeLock && !wake) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => { wake = null; }); } } catch (e) { wake = null; }
  }
  function soltarPantalla() {
    if ([...vivos].some(r => r.corriendo)) return;
    try { if (wake) wake.release(); } catch (e) {}
    wake = null;
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && [...vivos].some(r => r.corriendo)) pedirPantalla();
  });

  class Reloj {
    // el: contenedor donde se pinta el reloj (con botones); onEnd al llegar a 0; onTick(segundos)
    constructor(o) {
      this.o = o || {};
      this.total = 0; this.queda = 0; this.fin = 0; this.corriendo = false; this.iv = null; this._ultimo = null;
      vivos.add(this);
      if (this.o.el) this.montar();
    }
    // Reloj opcional de un juego: lee Ajustes.get(game, "timer"); si es 0 lo esconde.
    // dueno.reloj guarda el reloj; dueno._relojFin(), si existe, se llama al llegar a 0.
    static opcional(dueno, game, el, aviso, pausado) {
      if (!el) return null;
      const secs = Number(window.Ajustes ? Ajustes.get(game, "timer") : 0) || 0;
      el.hidden = !secs;
      dueno._relojAviso = aviso;
      if (!secs) { if (dueno.reloj) dueno.reloj.parar(); return null; }
      if (!dueno.reloj) dueno.reloj = new Reloj({ el, onEnd: () => {
        if (typeof dueno._relojFin === "function") dueno._relojFin();
        else if (window.Dialogo) Dialogo.nota({ titulo: "Se acabó el tiempo", texto: dueno._relojAviso || "", sello: "!" });
      } });
      dueno.reloj.iniciar(secs, !!pausado);
      return dueno.reloj;
    }
    static pausarTodos() { vivos.forEach(r => { if (r.corriendo) r.pausar(true); }); }
    static fmt(s) {
      s = Math.max(0, Math.ceil(s));
      return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : String(s);
    }
    montar() {
      const el = this.o.el;
      el.classList.add("reloj");
      el.innerHTML = `
        <div class="reloj-cara"><span class="reloj-num" aria-live="off">0</span><span class="reloj-barra" aria-hidden="true"><span></span></span></div>
        <div class="reloj-btns">
          <button type="button" class="btn btn-secondary btn-sm reloj-pausa">Pausar</button>
          <button type="button" class="btn btn-secondary btn-sm reloj-mas">+30 s</button>
        </div>`;
      el.querySelector(".reloj-pausa").addEventListener("click", () => { window.sound.playClick(); this.corriendo ? this.pausar() : this.reanudar(); });
      el.querySelector(".reloj-mas").addEventListener("click", () => { window.sound.playClick(); this.sumar(30); });
    }
    iniciar(segundos, pausado) {
      this.parar();
      this.total = segundos; this.queda = segundos; this._ultimo = null;
      if (pausado) this.pintar(); else this.reanudar();
    }
    reanudar() {
      if (this.corriendo || this.queda <= 0) return;
      this.fin = Date.now() + this.queda * 1000;
      this.corriendo = true;
      clearInterval(this.iv);
      this.iv = setInterval(() => this.paso(), 200);
      pedirPantalla();
      this.pintar();
    }
    pausar(auto) {
      if (!this.corriendo) return;
      this.queda = Math.max(0, (this.fin - Date.now()) / 1000);
      this.corriendo = false;
      clearInterval(this.iv);
      soltarPantalla();
      this.pintar();
      if (this.o.onPausa) this.o.onPausa(!!auto);
    }
    sumar(s) {
      if (this.corriendo) this.fin += s * 1000; else this.queda += s;
      this.total += s;
      this.pintar();
    }
    parar() {
      clearInterval(this.iv);
      this.corriendo = false;
      soltarPantalla();
    }
    restante() { return this.corriendo ? Math.max(0, (this.fin - Date.now()) / 1000) : this.queda; }
    paso() {
      const s = this.restante();
      const ent = Math.ceil(s);
      if (ent !== this._ultimo) {
        this._ultimo = ent;
        if (ent <= 5 && ent > 0) window.sound.playTick();
        if (this.o.onTick) this.o.onTick(ent);
      }
      if (s <= 0) {
        this.queda = 0;
        this.parar();
        this.pintar();
        window.sound.playTimeUp();
        if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
        if (this.o.onEnd) this.o.onEnd();
        return;
      }
      this.pintar();
    }
    pintar() {
      const el = this.o.el;
      if (!el) return;
      const s = this.restante();
      const num = el.querySelector(".reloj-num");
      if (num) num.textContent = Reloj.fmt(s);
      el.classList.toggle("urgente", s <= 10 && s > 0);
      el.classList.toggle("pausado", !this.corriendo && s > 0);
      el.classList.toggle("agotado", s <= 0);
      const bar = el.querySelector(".reloj-barra span");
      if (bar) bar.style.width = (this.total ? Math.max(0, Math.min(100, (s / this.total) * 100)) : 0) + "%";
      const p = el.querySelector(".reloj-pausa");
      if (p) { p.textContent = this.corriendo ? "Pausar" : s <= 0 ? "Tiempo" : s >= this.total ? "Empezar" : "Seguir"; p.disabled = s <= 0; }
    }
  }

  // ---------------------------------------------------------------------------
  // Opción plegada de las pantallas de preparación: se ve «Etiqueta · valor» y, al tocarla, se abren las fichas.
  // Solo hay una abierta a la vez. Sirve para los juegos que se pintan enteros (Fila.html) y para los
  // <fieldset class="choice"> con botones de radio de index.html (Fila.plegarRadios), que siguen funcionando igual.
  const Fila = {
    abierta: null,
    cab(id, label, valor, abierta) {
      return `<button type="button" class="fila-op-cab" aria-expanded="${abierta}" onclick="Fila.alternar('${id}')"><span class="fila-op-k">${label}</span><span class="fila-op-v">${valor}</span><span class="fila-op-fl" aria-hidden="true"></span></button>`;
    },
    // o: { id, label, valor, cuerpo }  (label y valor ya escapados; cuerpo es HTML)
    html(o) {
      const ab = this.abierta === o.id;
      return `<div class="fila-op${ab ? " abierta" : ""}" data-fila="${o.id}">${this.cab(o.id, o.label, o.valor, ab)}<div class="fila-op-cuerpo">${o.cuerpo}</div></div>`;
    },
    alternar(id) {
      if (window.sound && window.sound.playClick) window.sound.playClick();
      this.abierta = this.abierta === id ? null : id;
      this.aplicar();
    },
    cerrar() { this.abierta = null; this.aplicar(); },
    aplicar() {
      if (typeof document === "undefined" || !document.querySelectorAll) return;
      document.querySelectorAll("[data-fila]").forEach(f => {
        const ab = f.dataset.fila === this.abierta;
        f.classList.toggle("abierta", ab);
        const c = f.querySelector(".fila-op-cab");
        if (c) c.setAttribute("aria-expanded", String(ab));
      });
    },
    // Convierte cada grupo de radios en una fila plegada
    plegarRadios() {
      document.querySelectorAll("fieldset.choice").forEach(fs => {
        const r = fs.querySelector('input[type="radio"]'), leg = fs.querySelector("legend");
        if (!r || !leg || fs.dataset.fila) return;
        const id = "radio-" + r.name;
        fs.dataset.fila = id;
        fs.classList.add("fila-op");
        leg.insertAdjacentHTML("afterend", this.cab(id, esc(leg.textContent.trim()), "", false));
      });
      this.refrescarRadios();
    },
    refrescarRadios() {
      if (typeof document === "undefined" || !document.querySelectorAll) return;
      document.querySelectorAll("fieldset.fila-op").forEach(fs => {
        const on = fs.querySelector('input[type="radio"]:checked'), v = fs.querySelector(".fila-op-v");
        if (v) v.textContent = on && on.nextElementSibling ? on.nextElementSibling.textContent.trim() : "";
      });
    },
    iniciar() {
      if (typeof document === "undefined" || !document.addEventListener) return;
      const ya = () => this.plegarRadios();
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ya); else ya();
      // Al elegir, la fila enseña el valor nuevo y se cierra
      document.addEventListener("change", e => {
        const t = e.target;
        if (!t || t.type !== "radio" || !t.closest || !t.closest("fieldset.fila-op")) return;
        this.refrescarRadios();
        this.cerrar();
      });
    }
  };

  window.Ajustes = Ajustes;
  window.Reloj = Reloj;
  window.Fila = Fila;
  Ajustes.escucharRadios();
  Fila.iniciar();
})();
