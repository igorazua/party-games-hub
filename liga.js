// Ganadores: histórico de quién gana cada juego (solo cuando jugáis con nombres).
// Sustituye a la antigua «Liga del viaje»: no todos juegan a todo, así que no hay una clasificación común,
// sino un historial por juego. La API se mantiene (Liga.award / Liga.quitar) para no tocar cada juego.
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NOMBRE = {
    spyfall: "El Espía", undercover: "El Impostor", wavelength: "Wavelength", timesup: "Time's Up",
    justone: "Just One", mostlikely: "¿Quién es más probable?", smart10: "Smart 10", riddles: "Acertijos",
    blackstories: "Black Stories", cuatro: "4 en raya", tres: "3 en raya infinito", whenidream: "When I Dream",
    logic: "Lógica y Series", adivinalo: "Adivínalo", patata: "Patata bomba"
  };
  const ORDEN = ["spyfall", "undercover", "wavelength", "timesup", "adivinalo", "patata", "smart10", "whenidream", "cuatro", "tres"];
  // Cómo se gana cada uno (para el texto de la lista vacía)
  const COMO = {
    spyfall: "El Espía", undercover: "El Impostor", wavelength: "Wavelength por equipos", timesup: "Time's Up",
    adivinalo: "Adivínalo", patata: "Patata bomba", smart10: "Smart 10 con meta", whenidream: "When I Dream",
    cuatro: "4 en raya", tres: "3 en raya"
  };
  const MAX = 300;

  const Liga = {
    KEY: "ganadores_viaje",

    datos() {
      const d = App.readJSON(this.KEY, null);
      if (d && Array.isArray(d.log)) return d;
      // Se traen las partidas de la antigua Liga, si las había
      const viejo = App.readJSON("liga_viaje", null);
      const log = viejo && Array.isArray(viejo.log) ? viejo.log.map(e => ({ t: e.t, game: e.game, who: e.who, text: e.text || "" })) : [];
      return { log };
    },
    guardar(d) { d.log = d.log.slice(0, MAX); App.writeJSON(this.KEY, d); },

    // Apunta a los que han ganado. pts se ignora (queda por compatibilidad).
    // Los «Jugador 1, 2…» sin nombre no se apuntan (no dirían nada útil); los invitados con nombre sí, aunque no haya grupo guardado.
    // El historial es una sola lista por juego y por nombre, así que no se mezclan grupos.
    award(game, winners, pts, text) {
      winners = (winners || []).filter(n => n && !/^Jugador \d+$/.test(n));
      if (!winners.length) return;
      const d = this.datos();
      d.log.unshift({ t: Date.now(), game, who: winners, text: text || "" });
      this.guardar(d);
      this.renderHub();
      if (window.Dialogo && Dialogo.nota) Dialogo.nota({ titulo: "Apuntado en Ganadores", texto: this.llevan(game, winners, d.log) });
    },

    // Deshace el último apunte igual (al deshacer la jugada que ganó una partida de tablero)
    quitar(game, winners) {
      winners = (winners || []).filter(Boolean);
      if (!winners.length) return;
      const d = this.datos();
      const i = d.log.findIndex(e => e.game === game && e.who.join("|") === winners.join("|"));
      if (i < 0) return;
      d.log.splice(i, 1);
      this.guardar(d);
      this.renderHub();
    },

    // «Ana lleva 5 victorias» / «Ana y Luis: 3 y 1 victorias» (contando la que se acaba de apuntar)
    llevan(game, winners, log) {
      const c = Object.fromEntries(this.cuenta(game, log || this.datos().log));
      const vic = n => `${n} ${n === 1 ? "victoria" : "victorias"}`;
      if (winners.length === 1) return `${winners[0]} lleva ${vic(c[winners[0]] || 1)} en ${NOMBRE[game] || game}`;
      const lista = winners.slice(0, 3).map(w => `${w} ${c[w] || 1}`).join(" · ");
      return `Victorias en ${NOMBRE[game] || game}: ${lista}${winners.length > 3 ? ` y ${winners.length - 3} más` : ""}`;
    },

    // Podio de un juego para su pantalla de ajustes: los 3 que más ganan y «Ver todo».
    // Vacío si aún no hay victorias (no se pinta una línea sin nada).
    podioHtml(game) {
      const top = this.cuenta(game, this.datos().log).slice(0, 3);
      if (!top.length) return "";
      const f = n => (typeof App !== "undefined" && App.ficha ? App.ficha(n, { tam: "s" }) : esc(n));
      return `<div class="liga-podio" aria-label="Quién gana más a ${esc(NOMBRE[game] || game)}">
        <span class="liga-podio-t">🏆 Quién gana más</span>
        <span class="liga-podio-l">${top.map(([n, v], i) => `<span class="gan-p${i === 0 ? " lead" : ""}">${f(n)} <b>${v}</b></span>`).join("")}</span>
        <button type="button" class="link-btn liga-podio-ver" onclick="Liga.open('${game}')">Ver todo</button>
      </div>`;
    },
    // Rellena los huecos fijos <div data-liga="juego"> de las pantallas de ajustes
    pintarPodios() {
      if (typeof document === "undefined") return;
      document.querySelectorAll("[data-liga]").forEach(el => { el.innerHTML = this.podioHtml(el.dataset.liga); });
    },

    // Victorias por persona en un juego
    cuenta(game, log) {
      const c = {};
      log.filter(e => e.game === game).forEach(e => e.who.forEach(w => { c[w] = (c[w] || 0) + 1; }));
      return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    },

    renderHub() {
      this.pintarPodios();
      const el = document.getElementById("hub-liga-lead");
      if (!el) return;
      const e = this.datos().log[0];
      // Sin nombres y sin historial, la ficha no aporta nada: se esconde para llegar antes a los juegos
      const tile = el.closest(".hub-tile-liga");
      if (tile) tile.classList.toggle("vacio", !e && !App.grupo);
      el.textContent = e ? `Última: ${e.who.slice(0, 2).join(" y ")} en ${NOMBRE[e.game] || e.game}`
        : App.grupo ? "Aquí se apunta quién gana cada juego" : "Poned nombres y se apunta quién gana cada juego";
    },

    open(game) {
      window.sound.playClick();
      this.render();
      document.getElementById("modal-liga").classList.add("active");
      // Desde el podio de un juego, se va directo a su apartado
      const sec = game && document.querySelector(`#liga-juegos [data-juego="${game}"]`);
      if (sec) setTimeout(() => sec.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
    },
    close() {
      window.sound.playClick();
      document.getElementById("modal-liga").classList.remove("active");
    },

    render() {
      const log = this.datos().log;
      const box = document.getElementById("liga-juegos");
      const juegos = [...new Set([...ORDEN.filter(g => log.some(e => e.game === g)), ...log.map(e => e.game)])];
      if (!juegos.length) {
        const juegosTxt = ORDEN.map(g => COMO[g]);
        const lista = juegosTxt.slice(0, -1).join(", ") + " o " + juegosTxt[juegosTxt.length - 1];
        box.innerHTML = `<p class="liga-empty">${App.grupo
          ? `Todavía no hay ganadores. Cuando alguien gane a ${lista} con nombres, se apunta aquí.`
          : "Ahora jugáis sin nombres. Si ponéis nombres (o añadís invitados), aquí se apunta quién gana cada juego."}</p>`;
        return;
      }
      box.innerHTML = juegos.map(g => {
        const filas = log.filter(e => e.game === g);
        const top = this.cuenta(g, log).slice(0, 4);
        return `<section class="gan-juego" data-juego="${esc(g)}">
          <h4 class="gan-h">${esc(NOMBRE[g] || g)} <span class="gan-n">${filas.length} ${filas.length === 1 ? "partida" : "partidas"}</span></h4>
          <p class="gan-top">${top.map(([n, v], i) => `<span class="gan-p${i === 0 ? " lead" : ""}">${App.ficha(n, { tam: "s" })} <b>${v}</b></span>`).join("")}</p>
          <ul class="gan-log">${filas.slice(0, 5).map(e => `
            <li><span class="gan-who">${e.who.map(w => App.ficha(w, { tam: "s" })).join("")}</span>${e.text ? `<span class="gan-text">${esc(e.text)}</span>` : ""}<span class="gan-t">${this.hace(e.t)}</span></li>`).join("")}
          </ul>
        </section>`;
      }).join("");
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
        titulo: "¿Borrar el historial?",
        texto: "Se borran todos los ganadores apuntados en este móvil.",
        si: "Borrar", no: "Mejor no", peligro: true, arte: false
      });
      if (!ok) return;
      this.guardar({ log: [] });
      this.render();
      this.renderHub();
    }
  };

  window.Liga = Liga;
  document.addEventListener("DOMContentLoaded", () => Liga.renderHub());
})();
