// Fichas de jugador (avatar + color) y pantalla «¿Quién juega?» al abrir cada juego.
//
//   Jugadores.perfil("Ana")                 -> { color, avatar } (índices); si no tiene, se le asigna el siguiente libre
//   Jugadores.ficha("Ana", { tam, ... })    -> HTML del avatar redondo con el aro de su color y el nombre
//   Jugadores.hoja({ titulo, color, avatar, alCambiar })   -> hoja con la cuadrícula de avatares y la fila de colores
//   Jugadores.quien("justone", lista => …)  -> pantalla «¿Quién juega?»; llama a la función al tocar «Jugar»
//
// Los perfiles se guardan por nombre en localStorage («party_hub_perfiles»). Al renombrar, el perfil sigue a la persona.
// La última selección de cada juego se guarda en «party_hub_sel_<juego>» (la lee y escribe App).
(function () {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Dieciséis personajes a tinta, como fichas (assets/avatares/<id>.webp; fuentes en marca/avatares-propuestas/fuente)
  const AVATARES = [
    { id: "princesa", nombre: "Princesa" },
    { id: "futbolista", nombre: "Futbolista" },
    { id: "bigote", nombre: "Señor del bigote" },
    { id: "mago", nombre: "Mago" },
    { id: "cactus", nombre: "Cactus" },
    { id: "lampara", nombre: "Lámpara" },
    { id: "pirata", nombre: "Pirata" },
    { id: "astronauta", nombre: "Astronauta" },
    { id: "abuela", nombre: "Abuela rockera" },
    { id: "salchicha", nombre: "Perro salchicha" },
    { id: "cocinera", nombre: "Cocinera" },
    { id: "vaquera", nombre: "Vaquera" },
    { id: "robot", nombre: "Robot" },
    { id: "gato", nombre: "Gato" },
    { id: "dinosaurio", nombre: "Dinosaurio" },
    { id: "heroina", nombre: "Superheroína" }
  ];
  // Diez tintas que encajan con el papel crema y se distinguen entre sí (también por luminosidad, para daltónicos)
  const COLORES = [
    { hex: "#2b4c7e", nombre: "Añil" },
    { hex: "#e0592a", nombre: "Bermellón" },
    { hex: "#2f6b4f", nombre: "Verde pino" },
    { hex: "#e6b02a", nombre: "Mostaza" },
    { hex: "#5fb3dc", nombre: "Celeste" },
    { hex: "#d9719f", nombre: "Rosa" },
    { hex: "#7048a8", nombre: "Morado" },
    { hex: "#8b5a2b", nombre: "Tierra" },
    { hex: "#8a97a3", nombre: "Pizarra" },
    { hex: "#7c1d3d", nombre: "Granate" }
  ];
  const KEY = "party_hub_perfiles";
  const MAX_JUGADORES = 12;
  const NOMBRE_MAX = 16;

  const store = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch (e) { return null; } };
  const entero = (v, n) => (Number.isInteger(v) && v >= 0 && v < n ? v : null);

  const Jugadores = {
    AVATARES, COLORES, MAX_JUGADORES, NOMBRE_MAX, esc,
    _p: null,

    // ---------- Perfiles ----------
    todos() {
      if (!this._p) {
        let p = {};
        try { p = JSON.parse(store().getItem(KEY) || "{}") || {}; } catch (e) { p = {}; }
        const limpio = {};
        for (const n in p) {
          const c = entero(p[n] && p[n].color, COLORES.length), a = entero(p[n] && p[n].avatar, AVATARES.length);
          if (c !== null && a !== null) limpio[n] = { color: c, avatar: a };
        }
        this._p = limpio;
      }
      return this._p;
    },
    guardar() { try { store().setItem(KEY, JSON.stringify(this._p || {})); } catch (e) {} },
    olvidarCache() { this._p = null; },

    // Primer índice menos usado (los libres primero; si se acaban, se repiten empezando por el principio)
    libre(total, usados) {
      const cuenta = new Array(total).fill(0);
      usados.forEach(u => { if (Number.isInteger(u) && u >= 0 && u < total) cuenta[u]++; });
      return cuenta.indexOf(Math.min(...cuenta));
    },
    // Nombres con ficha en este momento (el grupo y los de la partida)
    enUso() {
      const a = typeof App !== "undefined" ? App : {};
      return [...new Set([...(a.roster || []), ...(a.friends || [])])];
    },
    // Asigna color y avatar libres respecto a los nombres dados
    asignar(nombre, nombres) {
      const p = this.todos();
      const otros = (nombres || this.enUso()).filter(n => n !== nombre && p[n]).map(n => p[n]);
      p[nombre] = { color: this.libre(COLORES.length, otros.map(o => o.color)), avatar: this.libre(AVATARES.length, otros.map(o => o.avatar)) };
      this.guardar();
      return p[nombre];
    },
    perfil(nombre, nombres) {
      const p = this.todos();
      return p[nombre] || this.asignar(nombre, nombres);
    },
    poner(nombre, cambios) {
      const p = this.todos();
      const cur = p[nombre] || this.asignar(nombre);
      const c = entero(cambios && cambios.color, COLORES.length), a = entero(cambios && cambios.avatar, AVATARES.length);
      if (c !== null) cur.color = c;
      if (a !== null) cur.avatar = a;
      this.guardar();
      return cur;
    },
    // El perfil sigue a la persona cuando cambia de nombre
    renombrar(antes, ahora) {
      const p = this.todos();
      if (!p[antes] || antes === ahora) return;
      p[ahora] = p[antes];
      delete p[antes];
      this.guardar();
    },

    // ---------- Ficha ----------
    // opciones: tam "s" | "m" (por defecto) | "l" | "xl"; sinNombre; vertical (nombre debajo); clase; perfil {color, avatar} para no tocar el guardado
    ficha(nombre, o) {
      o = o || {};
      const pf = o.perfil || this.perfil(nombre);
      const col = COLORES[pf.color] || COLORES[0], av = AVATARES[pf.avatar] || AVATARES[0];
      const cls = ["ficha", "ficha-" + (o.tam || "m"), o.vertical ? "ficha-v" : "", o.clase || ""].filter(Boolean).join(" ");
      return `<span class="${cls}" style="--fc:${col.hex}"><span class="ficha-av"><img src="assets/avatares/${av.id}.webp" alt="" width="256" height="256" loading="lazy" decoding="async"></span>${o.sinNombre ? "" : `<span class="ficha-n">${esc(nombre)}</span>`}</span>`;
    },

    // Cuadrícula de avatares + fila de colores (la usan la hoja de perfil y el invitado nuevo)
    cuadriculaHtml(color, avatar) {
      return `<div class="pf-grid" role="group" aria-label="Avatar">${AVATARES.map((a, i) =>
        `<button type="button" class="pf-av${i === avatar ? " on" : ""}" data-pf-av="${i}" aria-pressed="${i === avatar}" aria-label="${esc(a.nombre)}"><img src="assets/avatares/${a.id}.webp" alt="" width="256" height="256" loading="lazy"></button>`).join("")}</div>
      <div class="pf-colores" role="group" aria-label="Color">${COLORES.map((c, i) =>
        `<button type="button" class="pf-co${i === color ? " on" : ""}" data-pf-co="${i}" aria-pressed="${i === color}" aria-label="${esc(c.nombre)}" style="--fc:${c.hex}"></button>`).join("")}</div>`;
    },

    // Marca al momento el avatar y el color elegidos sin repintar la cuadrícula (sin parpadeo ni salto de scroll)
    marcarSeleccion(root, color, avatar) {
      if (!root) return;
      root.querySelectorAll("[data-pf-av]").forEach(b => { const on = +b.dataset.pfAv === avatar; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      root.querySelectorAll("[data-pf-co]").forEach(b => { const on = +b.dataset.pfCo === color; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    },

    // ---------- Hoja para cambiar avatar y color ----------
    hoja(o) {
      let m = document.getElementById("modal-perfil");
      if (!m) {
        m = document.createElement("div");
        m.id = "modal-perfil";
        m.className = "modal-overlay";
        m.addEventListener("click", e => {
          if (e.target === m || e.target.closest("[data-pf-cerrar]")) { m.classList.remove("active"); return; }
          const a = e.target.closest("[data-pf-av]"), c = e.target.closest("[data-pf-co]");
          const est = this._hoja;
          if (!est || !(a || c)) return;
          if (window.sound) window.sound.playClick();
          if (a) est.avatar = parseInt(a.dataset.pfAv, 10);
          if (c) est.color = parseInt(c.dataset.pfCo, 10);
          this.marcarSeleccion(m, est.color, est.avatar);
          const prev = m.querySelector(".pf-prev");
          if (prev) prev.innerHTML = this.ficha("", { tam: "xl", sinNombre: true, perfil: { color: est.color, avatar: est.avatar } });
          if (est.alCambiar) est.alCambiar(est.color, est.avatar);
        });
      }
      document.body.appendChild(m); // siempre encima de las demás hojas
      this._hoja = { titulo: o.titulo, color: o.color, avatar: o.avatar, alCambiar: o.alCambiar };
      this.pintarHoja();
      m.classList.add("active");
    },
    pintarHoja() {
      const m = document.getElementById("modal-perfil"), e = this._hoja;
      if (!m || !e) return;
      m.innerHTML = `<div class="modal-content perfil-sheet" role="dialog" aria-modal="true" aria-labelledby="perfil-t">
        <div class="modal-header"><h3 id="perfil-t">${esc(e.titulo || "Avatar y color")}</h3><button type="button" class="icon-btn" data-pf-cerrar aria-label="Cerrar">✕</button></div>
        <div class="modal-body">
          <div class="pf-prev">${this.ficha(e.titulo || "", { tam: "xl", sinNombre: true, perfil: { color: e.color, avatar: e.avatar } })}</div>
          ${this.cuadriculaHtml(e.color, e.avatar)}
          <button type="button" class="btn btn-primary" data-pf-cerrar>Listo</button>
        </div></div>`;
    },

    // ---------- ¿Quién juega? ----------
    q: null,

    // Prepara la lista: los del grupo (marcados como la última vez), los invitados de la última vez y,
    // sin grupo, filas con nombre editable.
    quienConstruir(gameId) {
      const A = App;
      const ultima = A.seleccion ? A.seleccion(gameId) : null;
      const vistos = [];
      const mk = (n, invitado, on) => {
        const pf = this.todos()[n] || this.asignar(n, vistos);
        vistos.push(n);
        return { n, invitado, on, color: pf.color, avatar: pf.avatar, guardar: false };
      };
      const items = [];
      if (A.grupo) {
        const algunoDelGrupo = ultima && ultima.some(n => A.roster.includes(n));
        A.roster.forEach(n => items.push(mk(n, false, !algunoDelGrupo || ultima.includes(n))));
        (ultima || []).filter(n => !A.roster.includes(n) && !items.some(x => x.n === n)).forEach(n => items.push(mk(n, true, true)));
      } else {
        (ultima && ultima.length >= 2 ? ultima : A.roster).forEach(n => items.push(mk(n, true, true)));
      }
      this.q = {
        game: gameId, items, min: this.minimoDe(gameId), nuevo: null, error: "",
        editable: !A.grupo, onJugar: null
      };
      return this.q;
    },
    minimoDe(gameId) { return Math.max(2, (App.minimo ? App.minimo(gameId) : 0) || 0); },
    quienEstado() {
      const q = this.q, n = q.items.filter(i => i.on).length;
      return { n, min: q.min, ok: n >= q.min && n <= MAX_JUGADORES, falta: Math.max(0, q.min - n) };
    },
    quienAlternar(i) {
      const it = this.q.items[i];
      if (!it || this.q.editable) return false;
      if (!it.on && this.q.items.filter(x => x.on).length >= MAX_JUGADORES) return false;
      it.on = !it.on;
      return true;
    },
    quienQuitar(i) {
      const q = this.q, it = q.items[i];
      if (!it || !(it.invitado || q.editable)) return false;
      q.items.splice(i, 1);
      return true;
    },
    // Sin grupo: una fila más con «Jugador k»
    quienFila() {
      const q = this.q;
      if (q.items.length >= MAX_JUGADORES) return false;
      let k = 1;
      while (q.items.some(x => x.n === `Jugador ${k}`)) k++;
      const nombres = q.items.map(x => x.n);
      const c = this.libre(COLORES.length, q.items.map(x => x.color)), a = this.libre(AVATARES.length, q.items.map(x => x.avatar));
      q.items.push({ n: `Jugador ${k}`, invitado: true, on: true, color: c, avatar: a, guardar: false });
      return nombres.length + 1;
    },
    // Invitado nuevo: datos por defecto (avatar y color libres entre los que ya están)
    quienNuevo() {
      const q = this.q;
      q.nuevo = {
        n: "", guardar: false,
        color: this.libre(COLORES.length, q.items.map(x => x.color)),
        avatar: this.libre(AVATARES.length, q.items.map(x => x.avatar))
      };
      return q.nuevo;
    },
    nombreValido(n, otros) {
      const t = String(n || "").trim().slice(0, NOMBRE_MAX);
      if (!t) return { error: "Escribe un nombre." };
      if ((otros || []).some(x => x.toLowerCase() === t.toLowerCase())) return { error: "Ese nombre ya está." };
      return { nombre: t };
    },
    // Añade el invitado a la lista de esta partida (marcado). Devuelve { ok } o { error }
    quienAnadir() {
      const q = this.q, nv = q.nuevo;
      if (!nv) return { error: "" };
      if (q.items.length >= MAX_JUGADORES) return { error: `Como mucho ${MAX_JUGADORES} jugadores.` };
      const r = this.nombreValido(nv.n, q.items.map(x => x.n));
      if (r.error) return r;
      q.items.push({ n: r.nombre, invitado: true, on: true, color: nv.color, avatar: nv.avatar, guardar: !!nv.guardar && !!App.grupo });
      q.nuevo = null;
      return { ok: true };
    },
    // Comprueba nombres y mínimo; con todo bien guarda perfiles, apunta al grupo a los invitados que lo piden y devuelve la lista
    quienJugar() {
      const q = this.q;
      const elegidos = q.items.filter(i => i.on);
      if (q.editable) {
        const vistos = [];
        for (const it of elegidos) {
          const t = String(it.n || "").trim().slice(0, NOMBRE_MAX);
          it.n = t || it.n;
          if (!t) return { error: "Todos los jugadores necesitan nombre." };
          if (vistos.some(v => v.toLowerCase() === t.toLowerCase())) return { error: "Hay nombres repetidos." };
          vistos.push(t);
        }
      }
      const est = this.quienEstado();
      if (!est.ok) return { error: est.falta ? `Faltan ${est.falta} para llegar al mínimo de ${est.min}.` : `Como mucho ${MAX_JUGADORES} jugadores.` };
      // Juegos con tope propio (When I Dream, de 4 a 10)
      const max = App.maximo ? App.maximo(q.game) : 0;
      if (max && elegidos.length > max) { const sobra = elegidos.length - max; return { error: `Este juego es de ${max} jugadores como mucho. Quita a ${sobra === 1 ? "uno" : sobra}.` }; }
      elegidos.forEach(it => {
        this.poner(it.n, { color: it.color, avatar: it.avatar });
        if (it.guardar && App.guardarEnGrupo) App.guardarEnGrupo(it.n);
      });
      const lista = elegidos.map(i => i.n);
      if (App.guardarSel) App.guardarSel(q.game, lista);
      return { ok: true, lista };
    },

    quien(gameId, onJugar) {
      const q = this.quienConstruir(gameId);
      q.onJugar = onJugar;
      App._eligiendo = true;
      this.montarQuien();
      this.pintarQuien();
      document.getElementById("modal-quien").classList.add("active");
    },
    cerrarQuien() {
      const m = document.getElementById("modal-quien");
      if (m) m.classList.remove("active");
      App._eligiendo = false;
    },

    montarQuien() {
      let m = document.getElementById("modal-quien");
      if (m) return m;
      m = document.createElement("div");
      m.id = "modal-quien";
      m.className = "modal-overlay";
      document.body.appendChild(m);
      m.addEventListener("click", e => {
        if (e.target === m) { this.cerrarQuien(); App.goToHub(); return; }
        const q = this.q;
        const t = e.target.closest("[data-q]");
        if (!t || !q) {
          const pa = e.target.closest("[data-pf-av]"), pc = e.target.closest("[data-pf-co]");
          if ((pa || pc) && q && q.nuevo && m.contains(e.target)) {
            if (pa) q.nuevo.avatar = parseInt(pa.dataset.pfAv, 10);
            if (pc) q.nuevo.color = parseInt(pc.dataset.pfCo, 10);
            if (window.sound) window.sound.playClick();
            this.pintarNuevo();
          }
          return;
        }
        const i = parseInt(t.dataset.i, 10);
        if (window.sound) window.sound.playClick();
        switch (t.dataset.q) {
          case "alternar": if (this.quienAlternar(i)) { q.error = ""; this.voltearQuien(i); } break;
          case "quitar": this.quienQuitar(i); q.error = ""; this.pintarQuien(); break;
          case "fila": this.quienFila(); q.error = ""; this.pintarQuien(); break;
          case "perfil": {
            const it = q.items[i];
            if (!it) break;
            this.hoja({ titulo: it.n, color: it.color, avatar: it.avatar, alCambiar: (c, a) => {
              it.color = c; it.avatar = a;
              if (!it.invitado && !q.editable) this.poner(it.n, { color: c, avatar: a });
              this.pintarQuien();
            } });
            break;
          }
          case "nuevo": this.quienNuevo(); q.error = ""; this.pintarQuien(); { const f = document.getElementById("quien-inv-n"); if (f) f.focus(); } break;
          case "cancelar-nuevo": q.nuevo = null; this.pintarQuien(); break;
          case "anadir-nuevo": {
            const r = this.quienAnadir();
            q.error = r.error || "";
            this.pintarQuien();
            break;
          }
          case "jugar": {
            const r = this.quienJugar();
            if (r.error) { q.error = r.error; this.pintarQuien(); break; }
            this.cerrarQuien();
            if (q.onJugar) q.onJugar(r.lista);
            break;
          }
          case "otro": this.cerrarQuien(); App.goToHub(); break;
        }
      });
      m.addEventListener("input", e => {
        const q = this.q;
        if (!q) return;
        if (e.target.id === "quien-inv-n" && q.nuevo) q.nuevo.n = e.target.value;
        const f = e.target.closest("[data-qn]");
        if (f) { const it = q.items[parseInt(f.dataset.qn, 10)]; if (it) it.n = f.value; }
      });
      // Nombre por defecto («Jugador 3»): al tocarlo se vacía para escribir directamente; si se deja vacío, vuelve
      m.addEventListener("focusin", e => {
        const f = e.target.closest("[data-qn]");
        if (f && /^Jugador \d+$/.test(f.value)) { f.dataset.antes = f.value; f.placeholder = f.value; f.value = ""; }
      });
      m.addEventListener("focusout", e => {
        const f = e.target.closest("[data-qn]");
        if (f && !f.value.trim() && f.dataset.antes) {
          f.value = f.dataset.antes;
          const it = this.q && this.q.items[parseInt(f.dataset.qn, 10)];
          if (it) it.n = f.value;
        }
      });
      m.addEventListener("change", e => {
        const q = this.q;
        if (e.target.id === "quien-inv-g" && q && q.nuevo) q.nuevo.guardar = e.target.checked;
      });
      m.addEventListener("keydown", e => {
        if (e.key === "Enter" && e.target.id === "quien-inv-n") { e.preventDefault(); const b = m.querySelector('[data-q="anadir-nuevo"]'); if (b) b.click(); }
      });
      return m;
    },

    pintarNuevo() {
      const box = document.getElementById("quien-inv-sel");
      const nv = this.q && this.q.nuevo;
      if (box && nv) this.marcarSeleccion(box, nv.color, nv.avatar);
    },

    // Marcar o quitar a uno sin repintar la hoja: la ficha se pone gris (o vuelve) y se actualiza la cuenta
    voltearQuien(i) {
      const m = document.getElementById("modal-quien"), q = this.q;
      const li = m && m.querySelectorAll(".quien-grid > li")[i], it = q && q.items[i];
      if (!li || !it) return this.pintarQuien();
      li.classList.toggle("on", it.on);
      const b = li.querySelector(".qf-main");
      if (b) b.setAttribute("aria-pressed", String(it.on));
      const chk = li.querySelector(".qf-check");
      if (chk) chk.textContent = it.on ? "Juega" : "No juega";
      const est = this.quienEstado();
      const cuenta = m.querySelector(".quien-cuenta");
      if (cuenta) {
        cuenta.classList.toggle("ok", est.ok);
        cuenta.innerHTML = `<strong>${est.n}</strong> ${est.n === 1 ? "jugador" : "jugadores"}<span> · mínimo ${est.min}</span>`;
      }
      const err = m.querySelector(".quien-error");
      if (err) err.remove();
      const jugar = m.querySelector('[data-q="jugar"]');
      if (jugar) {
        jugar.textContent = est.ok ? "Jugar" : `Faltan ${est.falta}`;
        if (est.ok) jugar.removeAttribute("aria-disabled"); else jugar.setAttribute("aria-disabled", "true");
      }
    },

    pintarQuien() {
      const m = document.getElementById("modal-quien"), q = this.q;
      if (!m || !q) return;
      const est = this.quienEstado();
      const titulo = (App.TITLES && App.TITLES[q.game]) || "";
      const card = (it, i) => {
        const pf = { color: it.color, avatar: it.avatar };
        if (q.editable) {
          return `<li class="qf qf-edit"><button type="button" class="qf-av" data-q="perfil" data-i="${i}" aria-label="Cambiar avatar y color de ${esc(it.n)}">${this.ficha(it.n, { tam: "l", sinNombre: true, perfil: pf })}</button>
            <input type="text" class="qf-input" value="${esc(it.n)}" maxlength="${NOMBRE_MAX}" data-qn="${i}" aria-label="Nombre del jugador ${i + 1}">
            <button type="button" class="icon-btn qf-x" data-q="quitar" data-i="${i}" aria-label="Quitar a ${esc(it.n)}" ${q.items.length <= 2 ? "disabled" : ""}>✕</button></li>`;
        }
        return `<li class="qf${it.on ? " on" : ""}">
          <button type="button" class="qf-main" data-q="alternar" data-i="${i}" aria-pressed="${it.on}">${this.ficha(it.n, { tam: "l", vertical: true, perfil: pf })}<span class="qf-check" aria-hidden="true">${it.on ? "Juega" : "No juega"}</span></button>
          <button type="button" class="icon-btn qf-cfg" data-q="perfil" data-i="${i}" aria-label="Cambiar avatar y color de ${esc(it.n)}"><svg class="ico" aria-hidden="true"><use href="#i-gear"/></svg></button>
          ${it.invitado ? `<button type="button" class="icon-btn qf-x" data-q="quitar" data-i="${i}" aria-label="Quitar a ${esc(it.n)}">✕</button>` : ""}
        </li>`;
      };
      const nv = q.nuevo;
      const addSlot = !nv && q.items.length < MAX_JUGADORES ? `<li class="qf qf-add">
        <button type="button" class="qf-main" data-q="${q.editable ? "fila" : "nuevo"}" aria-label="Añadir jugador">
          <span class="ficha ficha-l ficha-v"><span class="ficha-av qf-add-av" aria-hidden="true">+</span><span class="ficha-n">Añadir</span></span>
        </button>
      </li>` : "";
      const panel = nv ? `<div class="quien-inv">
          <h4 class="quien-inv-h">Añadir jugador</h4>
          <input id="quien-inv-n" class="qf-input" type="text" maxlength="${NOMBRE_MAX}" placeholder="Nombre" aria-label="Nombre del jugador" value="${esc(nv.n)}" autocomplete="off">
          <div id="quien-inv-sel">${this.cuadriculaHtml(nv.color, nv.avatar)}</div>
          ${q.editable ? "" : `<label class="quien-chk"><input id="quien-inv-g" type="checkbox" ${nv.guardar ? "checked" : ""}> <span>Guardar en el grupo</span></label>`}
          <div class="quien-inv-btns"><button type="button" class="btn btn-primary" data-q="anadir-nuevo">Añadir</button><button type="button" class="btn btn-secondary" data-q="cancelar-nuevo">Cancelar</button></div>
        </div>` : "";
      m.innerHTML = `<div class="modal-content quien-sheet" role="dialog" aria-modal="true" aria-labelledby="quien-t">
        <div class="modal-header quien-head">
          <div><p class="stage-kicker">${esc(titulo)}</p><h3 id="quien-t">¿Quién juega?</h3></div>
          <div class="quien-head-r">
            <p class="quien-cuenta${est.ok ? " ok" : ""}" aria-live="polite"><strong>${est.n}</strong> ${est.n === 1 ? "jugador" : "jugadores"}<span> · mínimo ${est.min}</span></p>
            <button type="button" class="icon-btn" data-q="otro" aria-label="Cerrar">✕</button>
          </div>
        </div>
        <div class="modal-body">
          ${q.editable ? `<p class="quien-ayuda">Pon el nombre de cada uno, o déjalos como están. Toca el avatar para cambiarlo.</p>` : `<p class="quien-ayuda">Toca para marcar o quitar a cada uno, o añade a alguien más.</p>`}
          <ul class="quien-grid">${q.items.map(card).join("")}${addSlot}</ul>
          ${panel}
          ${q.error ? `<p class="quien-error" role="alert">${esc(q.error)}</p>` : ""}
          <div class="quien-pie">
            <button type="button" class="btn btn-primary" data-q="jugar" ${est.ok ? "" : "aria-disabled=\"true\""}>${est.ok ? "Jugar" : `Faltan ${est.falta}`}</button>
            <button type="button" class="link-btn" data-q="otro">Elegir otro juego</button>
          </div>
        </div></div>`;
    }
  };

  window.Jugadores = Jugadores;
})();
