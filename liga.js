// Liga del viaje: puntos que se ganan en los juegos con ganador, con podio y últimas partidas.
// ¿A qué jugamos?: propone juegos según cuántos sois, el tiempo que tenéis y lo que os apetece.
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NOMBRE = {
    spyfall: "El Espía", undercover: "El Impostor", wavelength: "Wavelength", timesup: "Time's Up",
    justone: "Just One", mostlikely: "¿Quién es más probable?", smart10: "Smart 10", riddles: "Acertijos",
    blackstories: "Black Stories", cuatro: "4 en raya", tres: "3 en raya infinito", whenidream: "When I Dream",
    logic: "Lógica y Series"
  };

  const Liga = {
    KEY: "liga_viaje",
    datos() {
      const d = App.readJSON(this.KEY, null);
      return d && d.pts && Array.isArray(d.log) ? d : { pts: {}, log: [], desde: Date.now() };
    },
    guardar(d) { App.writeJSON(this.KEY, d); },

    // Suma puntos a los que han ganado y lo anuncia con una nota
    award(game, winners, pts, text) {
      winners = (winners || []).filter(Boolean);
      if (!winners.length || !(pts > 0)) return;
      const d = this.datos();
      winners.forEach(w => { d.pts[w] = (d.pts[w] || 0) + pts; });
      d.log.unshift({ t: Date.now(), game, who: winners, pts, text: text || "" });
      d.log = d.log.slice(0, 30);
      this.guardar(d);
      this.renderHub();
      const quien = winners.length > 2 ? winners.slice(0, 2).join(", ") + " y " + (winners.length - 2) + " más" : winners.join(" y ");
      if (window.Dialogo && Dialogo.nota) Dialogo.nota({ titulo: `+${pts} en la Liga`, texto: quien });
    },

    // Deshace un award (por ejemplo, al deshacer la jugada que ganó una partida de tablero)
    quitar(game, winners, pts) {
      winners = (winners || []).filter(Boolean);
      if (!winners.length) return;
      const d = this.datos();
      winners.forEach(w => { d.pts[w] = Math.max(0, (d.pts[w] || 0) - pts); if (!d.pts[w]) delete d.pts[w]; });
      const i = d.log.findIndex(e => e.game === game && e.pts === pts && e.who.join("|") === winners.join("|"));
      if (i >= 0) d.log.splice(i, 1);
      this.guardar(d);
      this.renderHub();
    },

    tabla() {
      const d = this.datos();
      const nombres = new Set([...(App.friends || []), ...Object.keys(d.pts)]);
      return [...nombres].map(n => ({ n, v: d.pts[n] || 0 })).sort((a, b) => b.v - a.v || a.n.localeCompare(b.n));
    },

    renderHub() {
      const el = document.getElementById("hub-liga-lead");
      if (!el) return;
      const t = this.tabla().filter(r => r.v > 0);
      if (!t.length) { el.textContent = "Ganad partidas y sumad puntos"; return; }
      const empate = t.length > 1 && t[1].v === t[0].v;
      el.textContent = empate ? `Empate arriba a ${t[0].v} puntos` : `Lidera ${t[0].n} con ${t[0].v} ${t[0].v === 1 ? "punto" : "puntos"}`;
    },

    open() {
      window.sound.playClick();
      this.render();
      document.getElementById("modal-liga").classList.add("active");
    },
    close() {
      window.sound.playClick();
      document.getElementById("modal-liga").classList.remove("active");
    },

    render() {
      const t = this.tabla();
      const d = this.datos();
      const pod = document.getElementById("liga-podium");
      const conPuntos = t.filter(r => r.v > 0);
      if (!conPuntos.length) {
        pod.innerHTML = `<p class="liga-empty">Todavía no hay puntos. Jugad a El Espía, El Impostor, Wavelength por equipos, Time's Up, Smart 10, Lógica por turnos o a 4 y 3 en raya con vuestros nombres, y el que gane sube aquí.</p>`;
      } else {
        // Orden del podio: 2º, 1º, 3º
        const top = [conPuntos[1], conPuntos[0], conPuntos[2]];
        pod.innerHTML = top.map((r, i) => r ? `
          <div class="liga-step s${[2, 1, 3][i]}">
            <span class="liga-step-name">${esc(r.n)}</span>
            <span class="liga-step-pts">${r.v}</span>
            <span class="liga-step-block">${[2, 1, 3][i]}</span>
          </div>` : `<div class="liga-step s${[2, 1, 3][i]} empty"><span class="liga-step-block">${[2, 1, 3][i]}</span></div>`).join("");
      }
      const max = Math.max(1, ...t.map(r => r.v));
      document.getElementById("liga-table").innerHTML = t.map((r, i) => `
        <li class="${i === 0 && r.v > 0 ? "lead" : ""}">
          <span class="liga-pos">${i + 1}</span>
          <span class="liga-name">${esc(r.n)}</span>
          <span class="liga-bar" aria-hidden="true"><span style="width:${Math.round((r.v / max) * 100)}%"></span></span>
          <span class="liga-v">${r.v}</span>
        </li>`).join("");
      const log = document.getElementById("liga-log");
      log.innerHTML = d.log.length ? d.log.slice(0, 12).map(e => `
        <li><span class="liga-log-game">${esc(NOMBRE[e.game] || e.game)}</span>
          <span class="liga-log-who">${esc(e.who.join(", "))} <strong>+${e.pts}</strong></span>
          ${e.text ? `<span class="liga-log-text">${esc(e.text)}</span>` : ""}
          <span class="liga-log-t">${this.hace(e.t)}</span></li>`).join("")
        : `<li class="liga-log-empty">Aquí saldrán las últimas partidas.</li>`;
    },

    hace(t) {
      const m = Math.round((Date.now() - t) / 60000);
      if (m < 1) return "ahora";
      if (m < 60) return `hace ${m} min`;
      const h = Math.round(m / 60);
      if (h < 24) return `hace ${h} h`;
      const dd = Math.round(h / 24);
      return dd === 1 ? "ayer" : `hace ${dd} días`;
    },

    async reset() {
      const ok = await Dialogo.confirmar({
        titulo: "¿Empezar una liga nueva?",
        texto: "Se borran todos los puntos y las últimas partidas de este móvil.",
        si: "Borrar puntos", no: "Mejor no", peligro: true, arte: false
      });
      if (!ok) return;
      this.guardar({ pts: {}, log: [], desde: Date.now() });
      this.render();
      this.renderHub();
    }
  };

  // ---------------------------------------------------------------------------
  // Ficha de cada juego para el selector. min/max: jugadores; min y largo en minutos;
  // tono: "risa" (reírse), "cabeza" (pensar) o los dos.
  const FICHAS = [
    { id: "spyfall", min: 4, max: 10, dur: 10, tono: ["risa"], por: "farol y preguntas con doble sentido" },
    { id: "undercover", min: 4, max: 8, dur: 15, tono: ["risa"], por: "descubrir quién tiene otra palabra" },
    { id: "wavelength", min: 2, max: 10, dur: 20, tono: ["risa", "cabeza"], por: "debatir dónde cae cada pista" },
    { id: "timesup", min: 4, max: 12, dur: 35, tono: ["risa"], por: "tres rondas de adivinar contra el reloj" },
    { id: "justone", min: 4, max: 7, dur: 15, tono: ["cabeza", "risa"], por: "cooperar dando pistas de una palabra" },
    { id: "mostlikely", min: 3, max: 10, dur: 5, tono: ["risa"], por: "señalar a la de tres y reírse" },
    { id: "smart10", min: 2, max: 8, dur: 20, tono: ["cabeza"], por: "arriesgar o plantarse con diez respuestas" },
    { id: "riddles", min: 1, max: 10, dur: 10, tono: ["cabeza"], por: "acertijos con pistas para debatir" },
    { id: "blackstories", min: 2, max: 10, dur: 15, tono: ["cabeza", "risa"], por: "resolver misterios a base de síes y noes" },
    { id: "cuatro", min: 1, max: 2, dur: 5, tono: ["cabeza"], por: "un duelo rápido de cuatro en raya" },
    { id: "tres", min: 1, max: 2, dur: 3, tono: ["cabeza"], por: "partidas de un minuto sin empate" },
    { id: "whenidream", min: 4, max: 10, dur: 30, tono: ["risa"], por: "uno sueña con los ojos cerrados y el resto lía" },
    { id: "logic", min: 1, max: 8, dur: 10, tono: ["cabeza"], por: "series y retos para batir el récord" }
  ];

  const Elegir = {
    n: 0, tiempo: "medio", tono: "igual", salto: 0,
    open() {
      window.sound.playClick();
      if (!this.n) this.n = Math.max(1, (App.friends || []).length || 4);
      this.salto = 0;
      this.render();
      document.getElementById("modal-elegir").classList.add("active");
    },
    close() {
      window.sound.playClick();
      document.getElementById("modal-elegir").classList.remove("active");
    },
    mas(d) { window.sound.playTick(); this.n = Math.max(1, Math.min(14, this.n + d)); this.salto = 0; this.render(); },
    set(campo, v) { window.sound.playClick(); this[campo] = v; this.salto = 0; this.render(); },
    otra() { window.sound.playClick(); this.salto++; this.render(); },

    puntuar() {
      const tope = { corto: 10, medio: 30, largo: 999 }[this.tiempo];
      const jugados = App.readJSON("party_hub_played", {});
      const favs = App.readJSON("party_hub_favs", []);
      return FICHAS.filter(f => this.n >= f.min && this.n <= f.max).map(f => {
        let p = 10;
        if (f.dur > tope) p -= 6;
        if (this.tiempo === "largo" && f.dur >= 15) p += 2;
        if (this.tono !== "igual") p += f.tono[0] === this.tono ? 4 : f.tono.includes(this.tono) ? 2 : -5;
        if (favs.includes(f.id)) p += 2;
        const t = jugados[f.id] || 0;
        if (Date.now() - t < 3 * 3600 * 1000) p -= 3;   // jugado hace nada: mejor variar
        return { f, p: p + Math.random() * 1.5 };
      }).sort((a, b) => b.p - a.p);
    },

    render() {
      document.getElementById("elegir-n").textContent = this.n;
      document.getElementById("elegir-n-label").textContent = this.n === 1 ? "jugador" : "jugadores";
      document.querySelectorAll("#modal-elegir [data-campo]").forEach(b =>
        b.classList.toggle("on", this[b.dataset.campo] === b.dataset.v));
      const lista = this.puntuar();
      const out = document.getElementById("elegir-out");
      if (!lista.length) { out.innerHTML = `<p class="liga-empty">No hay juegos para ${this.n} jugadores.</p>`; return; }
      const ini = (this.salto * 3) % lista.length;
      const tres = [...lista.slice(ini), ...lista.slice(0, ini)].slice(0, 3);
      out.innerHTML = tres.map(({ f }, i) => {
        const cover = document.querySelector(`.game-item.${f.id} .game-cover`);
        const src = cover ? cover.getAttribute("src") : "";
        return `<button type="button" class="elegir-op${i === 0 ? " top" : ""}" onclick="Elegir.jugar('${f.id}')">
          ${src ? `<img src="${src}" alt="" width="800" height="600" loading="lazy">` : ""}
          <span class="elegir-op-txt">
            ${i === 0 ? `<span class="elegir-op-tag">Nuestra apuesta</span>` : ""}
            <span class="elegir-op-name">${esc(NOMBRE[f.id])}</span>
            <span class="elegir-op-why">Para ${f.por}. Unos ${f.dur} min.</span>
          </span>
        </button>`;
      }).join("");
    },

    jugar(id) {
      document.getElementById("modal-elegir").classList.remove("active");
      if (id === "whenidream") { App.markPlayed(id); location.href = "whenidream/"; return; }
      App.openGame(id);
    }
  };

  window.Liga = Liga;
  window.Elegir = Elegir;
  document.addEventListener("DOMContentLoaded", () => Liga.renderHub());
})();
