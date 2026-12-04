// =========================================================
// GASTOS COMPARTIDOS (estilo Splitwise)
// Los datos viven en Supabase (proyecto Block-out, tablas gastos_*),
// y solo se accede a ellos mediante funciones que exigen el código del grupo.
// Todo el dinero se maneja en céntimos (enteros) para evitar errores de redondeo.
// =========================================================
const GASTOS_API = {
  url: "https://zadhaqfkzrsgycavccvq.supabase.co",
  // Clave pública de cliente (anon). Las tablas no son accesibles con ella; solo las funciones gastos_*.
  key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InphZGhhcWZrenJzZ3ljYXZjY3ZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAxNDg3NTMsImV4cCI6MjA2NTcyNDc1M30.3JI7xKp3gmwmXV5m5tryXzoOvW4O8NoLxUMmAzh-0qM",
  async rpc(fn, args) {
    const r = await fetch(`${this.url}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: {
        apikey: this.key,
        Authorization: `Bearer ${this.key}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(args)
    });
    const text = await r.text();
    if (!r.ok) throw new Error(text || `Error ${r.status}`);
    return text ? JSON.parse(text) : null;
  }
};

// ---------- Utilidades puras (testeables) ----------
const GastosCalc = {
  // Reparte total (céntimos) según pesos, con el método del mayor resto. Suma exacta garantizada.
  allocate(total, weights) {
    const names = Object.keys(weights).filter(n => weights[n] > 0);
    const sumW = names.reduce((s, n) => s + weights[n], 0);
    if (!names.length || sumW <= 0) return null;
    const raw = names.map(n => ({ n, exact: total * weights[n] / sumW }));
    raw.forEach(x => { x.base = Math.floor(x.exact); x.rest = x.exact - x.base; });
    let left = total - raw.reduce((s, x) => s + x.base, 0);
    [...raw].sort((a, b) => b.rest - a.rest).forEach(x => { if (left > 0) { x.base++; left--; } });
    const out = {};
    raw.forEach(x => { if (x.base > 0) out[x.n] = x.base; });
    return out;
  },

  // Saldo de cada persona: lo que ha pagado menos lo que le corresponde. Positivo = le deben.
  balances(members, movs) {
    const bal = {};
    members.forEach(m => bal[m] = 0);
    movs.forEach(mv => {
      bal[mv.pagador] = (bal[mv.pagador] || 0) + mv.importe_cent;
      Object.entries(mv.reparto || {}).forEach(([n, c]) => { bal[n] = (bal[n] || 0) - c; });
    });
    return bal;
  },

  // Liquidación con el mínimo práctico de transferencias (greedy mayor deudor ↔ mayor acreedor).
  settle(bal) {
    const deb = [], cred = [];
    Object.entries(bal).forEach(([n, c]) => {
      if (c < 0) deb.push({ n, c: -c });
      else if (c > 0) cred.push({ n, c });
    });
    const out = [];
    while (deb.length && cred.length) {
      deb.sort((a, b) => b.c - a.c);
      cred.sort((a, b) => b.c - a.c);
      const d = deb[0], k = cred[0];
      const amt = Math.min(d.c, k.c);
      if (amt > 0) out.push({ de: d.n, para: k.n, cent: amt });
      d.c -= amt; k.c -= amt;
      if (d.c === 0) deb.shift();
      if (k.c === 0) cred.shift();
    }
    return out;
  },

  parseEuros(str) {
    if (str === undefined || str === null) return NaN;
    const s = String(str).trim().replace(/\s/g, "").replace("€", "");
    if (!s) return NaN;
    // Admite 12,50 · 12.50 · 1.234,50
    const norm = s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s;
    const v = Number(norm);
    return Number.isFinite(v) ? Math.round(v * 100) : NaN;
  },

  eur(cent) {
    return (cent / 100).toLocaleString("es-ES", { style: "currency", currency: "EUR" });
  }
};

function gEsc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// ---------- Controlador de la vista ----------
const Gastos = {
  code: null,
  group: null,
  movs: [],
  log: [],
  tab: "movs",
  pollTimer: null,
  loading: false,
  draftMembers: [],
  editing: null,      // movimiento en edición (o null para nuevo)
  form: null,         // estado del formulario del modal

  // ===== Ciclo de vida =====
  open() {
    window.sound?.playClick();
    App.showView("gastos", "Gastos", "Cuentas del viaje", "💸");
    const fromHash = this.codeFromHash();
    if (fromHash) {
      localStorage.setItem("gastos_grupo", fromHash);
      history.replaceState(null, "", location.pathname + location.search);
    }
    this.code = fromHash || localStorage.getItem("gastos_grupo");
    if (this.code) this.load(true);
    else this.renderSetup();
    this.startPolling();
  },

  close() {
    this.stopPolling();
  },

  codeFromHash() {
    const m = location.hash.match(/gastos=([a-f0-9]{6,20})/i);
    return m ? m[1].toLowerCase() : null;
  },

  startPolling() {
    this.stopPolling();
    this.pollTimer = setInterval(() => {
      if (this.code && document.visibilityState === "visible" && !document.querySelector("#modal-gasto.active, #modal-gastos-grupo.active")) {
        this.load(false);
      }
    }, 12000);
  },

  stopPolling() {
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.pollTimer = null;
  },

  get me() {
    return this.code ? localStorage.getItem(`gastos_yo_${this.code}`) || "" : "";
  },

  set me(v) {
    if (this.code) localStorage.setItem(`gastos_yo_${this.code}`, v);
  },

  setStatus(msg, isError) {
    const el = document.getElementById("gastos-status");
    if (!el) return;
    el.textContent = msg || "";
    el.className = "gastos-status" + (isError ? " error" : "");
  },

  async load(showSpinner) {
    // Si ya hay una carga en curso (p. ej. el refresco automático), repetir al terminar
    // para no pintar datos de antes de un guardado.
    if (this.loading) { this.reloadPending = true; return; }
    this.loading = true;
    if (showSpinner) {
      document.getElementById("gastos-root").innerHTML = `<div class="card" style="text-align:center; color:var(--text-muted);">Cargando gastos…</div>`;
    }
    try {
      const data = await GASTOS_API.rpc("gastos_cargar", { p_codigo: this.code });
      if (!data) {
        localStorage.removeItem("gastos_grupo");
        this.code = null;
        this.renderSetup("No existe ningún grupo con ese código.");
        return;
      }
      this.group = data.grupo;
      this.movs = data.movimientos || [];
      this.log = data.log || [];
      this.render();
      this.setStatus(`Actualizado ${new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`);
    } catch (e) {
      if (showSpinner) {
        document.getElementById("gastos-root").innerHTML = `<div class="card" style="text-align:center;">
          <p style="margin-bottom:12px;">📡 No hay conexión. Los gastos necesitan internet para compartirse.</p>
          <button class="btn btn-secondary" onclick="Gastos.load(true)">Reintentar</button></div>`;
      } else {
        this.setStatus("Sin conexión: mostrando los últimos datos", true);
      }
    } finally {
      this.loading = false;
      if (this.reloadPending) {
        this.reloadPending = false;
        if (this.code) this.load(false);
      }
    }
  },

  // ===== Crear / unirse =====
  renderSetup(errorMsg) {
    this.draftMembers = [...(App.friends || [])].slice(0, 12);
    const root = document.getElementById("gastos-root");
    root.innerHTML = `
      ${errorMsg ? `<div class="card gastos-error">${gEsc(errorMsg)}</div>` : ""}
      <div class="card">
        <span class="eyebrow">Nuevo grupo</span>
        <h2 style="margin:6px 0 12px;">Crear las cuentas del viaje</h2>
        <input type="text" id="gastos-new-name" placeholder="Nombre (ej. Lanzarote 2026)" maxlength="80" style="margin-bottom:14px;">
        <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:8px;">Quién participa:</p>
        <div class="input-row">
          <input type="text" id="gastos-new-member" placeholder="Añadir nombre" maxlength="40" onkeydown="if(event.key==='Enter')Gastos.addDraftMember()">
          <button class="btn btn-secondary" style="width:auto; padding:0 18px;" onclick="Gastos.addDraftMember()">Añadir</button>
        </div>
        <div class="tag-list" id="gastos-draft-members"></div>
        <button class="btn btn-primary" style="margin-top:16px;" onclick="Gastos.createGroup()">Crear grupo</button>
      </div>
      <div class="card">
        <span class="eyebrow">¿Ya tenéis grupo?</span>
        <p style="font-size:0.88rem; color:var(--text-muted); margin:6px 0 12px;">Abre el enlace que te hayan pasado o pega aquí el código.</p>
        <div class="input-row" style="margin-bottom:0;">
          <input type="text" id="gastos-join-code" placeholder="Código (ej. 3f9a1c0b2d)" maxlength="20" autocapitalize="off">
          <button class="btn btn-secondary" style="width:auto; padding:0 18px;" onclick="Gastos.joinGroup()">Entrar</button>
        </div>
      </div>`;
    this.renderDraftMembers();
  },

  renderDraftMembers() {
    const el = document.getElementById("gastos-draft-members");
    if (!el) return;
    el.innerHTML = this.draftMembers.map((n, i) =>
      `<div class="player-tag"><span>${gEsc(n)}</span><span class="remove-tag" onclick="Gastos.removeDraftMember(${i})">✕</span></div>`
    ).join("") || `<span style="color:var(--text-muted); font-size:0.85rem;">Añade al menos 2 personas</span>`;
  },

  addDraftMember() {
    const input = document.getElementById("gastos-new-member");
    const v = input.value.trim().slice(0, 40);
    if (v && !this.draftMembers.some(m => m.toLowerCase() === v.toLowerCase())) {
      this.draftMembers.push(v);
      this.renderDraftMembers();
    }
    input.value = "";
    input.focus();
  },

  removeDraftMember(i) {
    this.draftMembers.splice(i, 1);
    this.renderDraftMembers();
  },

  async createGroup() {
    if (this.draftMembers.length < 2) return Dialogo.aviso({ titulo: "Faltan personas", texto: "Para repartir gastos hacen falta al menos 2 personas." });
    const name = document.getElementById("gastos-new-name").value.trim() || "Viaje";
    try {
      const code = await GASTOS_API.rpc("gastos_crear_grupo", { p_nombre: name, p_miembros: this.draftMembers, p_autor: this.draftMembers[0] });
      this.code = code;
      localStorage.setItem("gastos_grupo", code);
      window.sound?.playCorrect?.();
      await this.load(true);
    } catch (e) {
      Dialogo.aviso({ titulo: "No se pudo crear el grupo", texto: "Comprueba que tienes conexión e inténtalo otra vez." });
    }
  },

  joinGroup() {
    const v = document.getElementById("gastos-join-code").value.trim().toLowerCase();
    const m = v.match(/([a-f0-9]{6,20})\s*$/);
    if (!m) return Dialogo.aviso({ titulo: "Código no válido", texto: "Revisa el código o pega el enlace completo del grupo." });
    this.code = m[1];
    localStorage.setItem("gastos_grupo", this.code);
    this.load(true);
  },

  // ===== Render principal =====
  render() {
    const g = this.group;
    const members = g.miembros || [];
    const me = this.me;
    const bal = GastosCalc.balances(members, this.movs);
    const totalGasto = this.movs.filter(m => m.tipo === "gasto").reduce((s, m) => s + m.importe_cent, 0);
    const myBal = me ? (bal[me] || 0) : null;

    const root = document.getElementById("gastos-root");
    root.innerHTML = `
      <div class="card gastos-head">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px;">
          <div style="min-width:0;">
            <span class="eyebrow">Grupo · ${members.length} personas</span>
            <h2 style="margin-top:4px; overflow-wrap:anywhere;">${gEsc(g.nombre)}</h2>
          </div>
          <button class="btn btn-secondary btn-sm" onclick="Gastos.openGroupModal()">Editar</button>
        </div>
        <div class="gastos-kpis">
          <div><span>Gastado en total</span><strong>${GastosCalc.eur(totalGasto)}</strong></div>
          <div><span>${me ? "Tu saldo" : "Tu saldo"}</span><strong class="${myBal === null ? "" : myBal > 0 ? "pos" : myBal < 0 ? "neg" : ""}">${myBal === null ? "—" : (myBal > 0 ? "+" : "") + GastosCalc.eur(myBal)}</strong></div>
        </div>
        <div class="gastos-me">
          <label for="gastos-me-select">Soy</label>
          <select id="gastos-me-select" onchange="Gastos.setMe(this.value)">
            <option value="">— elige quién eres —</option>
            ${members.map(n => `<option ${n === me ? "selected" : ""}>${gEsc(n)}</option>`).join("")}
          </select>
          <button class="btn btn-secondary btn-sm" onclick="Gastos.share()">🔗 Invitar</button>
        </div>
        <div id="gastos-status" class="gastos-status"></div>
      </div>

      <div class="gastos-actions">
        <button class="btn btn-primary" onclick="Gastos.openMov('gasto')">＋ Gasto</button>
        <button class="btn btn-secondary" onclick="Gastos.openMov('pago')">⇄ Pago entre dos</button>
      </div>

      <div class="gastos-tabs" role="tablist">
        ${[["movs", "Movimientos"], ["saldos", "Resolver pagos"], ["log", "Registro"]].map(([id, label]) =>
          `<button role="tab" class="${this.tab === id ? "active" : ""}" onclick="Gastos.setTab('${id}')">${label}</button>`).join("")}
      </div>

      <div id="gastos-tab-body">${this.renderTab(bal)}</div>
    `;
  },

  setTab(t) {
    this.tab = t;
    window.sound?.playClick();
    this.render();
  },

  setMe(v) {
    this.me = v;
    this.render();
  },

  renderTab(bal) {
    if (this.tab === "saldos") return this.renderSaldos(bal);
    if (this.tab === "log") return this.renderLog();
    return this.renderMovs();
  },

  describeSplit(mv) {
    const names = Object.keys(mv.reparto || {});
    if (mv.tipo === "pago") return `${gEsc(mv.pagador)} → ${gEsc(names[0] || "?")}`;
    const n = names.length;
    const all = (this.group.miembros || []).length;
    const how = { igual: "a partes iguales", importes: "importes distintos", porcentajes: "por porcentajes", partes: "por partes" }[mv.modo] || "";
    return `Pagó ${gEsc(mv.pagador)} · ${n === all ? "entre todos" : `entre ${n}`}${how ? " · " + how : ""}`;
  },

  renderMovs() {
    if (!this.movs.length) {
      return `<div class="card" style="text-align:center; color:var(--text-muted);">Aún no hay nada apuntado.<br>Pulsa <strong>＋ Gasto</strong> para empezar.</div>`;
    }
    const me = this.me;
    let lastDate = "";
    return `<div class="gastos-list">` + this.movs.map(mv => {
      const d = mv.fecha;
      const header = d !== lastDate ? `<div class="gastos-date">${this.fmtDate(d)}</div>` : "";
      lastDate = d;
      const mine = me ? ((mv.pagador === me ? mv.importe_cent : 0) - ((mv.reparto || {})[me] || 0)) : 0;
      const mineTxt = me && mine !== 0 ? `<span class="${mine > 0 ? "pos" : "neg"}">${mine > 0 ? "te deben " : "debes "}${GastosCalc.eur(Math.abs(mine))}</span>` : "";
      return `${header}<button class="gastos-item ${mv.tipo}" onclick="Gastos.openMov(null, '${mv.id}')">
        <span class="gi-icon">${mv.tipo === "pago" ? "⇄" : "🧾"}</span>
        <span class="gi-main">
          <span class="gi-title">${mv.tipo === "pago" ? "Pago" + (mv.descripcion ? " · " + gEsc(mv.descripcion) : "") : gEsc(mv.descripcion || "Gasto")}</span>
          <span class="gi-sub">${this.describeSplit(mv)}</span>
        </span>
        <span class="gi-amount">${GastosCalc.eur(mv.importe_cent)}${mineTxt}</span>
      </button>`;
    }).join("") + `</div>`;
  },

  renderSaldos(bal) {
    const members = this.group.miembros || [];
    const max = Math.max(1, ...members.map(m => Math.abs(bal[m] || 0)));
    const rows = members.map(m => {
      const c = bal[m] || 0;
      const w = Math.round(Math.abs(c) / max * 50);
      return `<div class="saldo-row">
        <span class="saldo-name">${gEsc(m)}${m === this.me ? " (tú)" : ""}</span>
        <span class="saldo-bar"><span class="${c >= 0 ? "pos" : "neg"}" style="width:${w}%; ${c >= 0 ? "left:50%" : `right:50%`}"></span></span>
        <span class="saldo-val ${c > 0 ? "pos" : c < 0 ? "neg" : ""}">${c > 0 ? "+" : ""}${GastosCalc.eur(c)}</span>
      </div>`;
    }).join("");

    const plan = GastosCalc.settle(bal);
    const planHtml = plan.length
      ? plan.map((t, i) => `<div class="settle-row">
          <span><strong>${gEsc(t.de)}</strong> paga a <strong>${gEsc(t.para)}</strong></span>
          <span class="settle-amt">${GastosCalc.eur(t.cent)}</span>
          <button class="btn btn-success btn-sm" onclick="Gastos.markSettled(${i})">Hecho</button>
        </div>`).join("")
      : `<p style="text-align:center; color:var(--text-muted);">🎉 Estáis en paz: nadie debe nada.</p>`;
    this._plan = plan;

    return `
      <div class="card">
        <span class="eyebrow">Saldo de cada uno</span>
        <p style="font-size:0.8rem; color:var(--text-muted); margin:4px 0 12px;">En verde, a quien le deben. En rojo, quien debe.</p>
        ${rows}
      </div>
      <div class="card">
        <span class="eyebrow">Resolver pagos</span>
        <p style="font-size:0.8rem; color:var(--text-muted); margin:4px 0 12px;">Las transferencias mínimas para quedar a cero. Pulsa <strong>Hecho</strong> cuando se haya pagado y se apuntará como pago.</p>
        ${planHtml}
      </div>`;
  },

  renderLog() {
    if (!this.log.length) return `<div class="card" style="text-align:center; color:var(--text-muted);">Sin movimientos todavía.</div>`;
    const icon = { alta: "＋", edicion: "✎", borrado: "🗑", grupo: "👥" };
    return `<div class="card gastos-log">` + this.log.map(l => `
      <div class="log-row">
        <span class="log-icon ${l.accion}">${icon[l.accion] || "•"}</span>
        <span class="log-main">
          <span>${l.autor ? `<strong>${gEsc(l.autor)}</strong> ` : ""}${gEsc(l.detalle)}</span>
          <span class="log-time">${this.fmtAgo(l.created_at)}</span>
        </span>
      </div>`).join("") + `</div>`;
  },

  fmtDate(d) {
    if (!d) return "";
    const date = new Date(d + "T12:00:00");
    const today = new Date(); today.setHours(12, 0, 0, 0);
    const diff = Math.round((today - date) / 86400000);
    if (diff === 0) return "Hoy";
    if (diff === 1) return "Ayer";
    return date.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" });
  },

  fmtAgo(ts) {
    const s = Math.max(0, (Date.now() - new Date(ts).getTime()) / 1000);
    if (s < 60) return "ahora mismo";
    if (s < 3600) return `hace ${Math.floor(s / 60)} min`;
    if (s < 86400) return `hace ${Math.floor(s / 3600)} h`;
    return new Date(ts).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  },

  async share() {
    const url = `${location.origin}${location.pathname}#gastos=${this.code}`;
    const text = `Apunta los gastos de «${this.group.nombre}» aquí:`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Gastos del viaje", text, url });
        return;
      }
    } catch (e) { if (e.name === "AbortError") return; }
    try {
      await navigator.clipboard.writeText(url);
      this.setStatus("Enlace copiado. Pásalo por el grupo de WhatsApp.");
    } catch (e) {
      Dialogo.copiar({ titulo: "Enlace del grupo", texto: "Cópialo y pásalo por el grupo de WhatsApp.", valor: url });
    }
  },

  requireMe() {
    if (this.me) return true;
    Dialogo.aviso({ titulo: "¿Quién eres?", texto: "Elige tu nombre en «Soy», para que el registro sepa quién hace cada cambio." });
    document.getElementById("gastos-me-select")?.focus();
    return false;
  },

  // ===== Modal de gasto / pago =====
  openMov(tipo, id) {
    if (!this.requireMe()) return;
    window.sound?.playClick();
    const members = this.group.miembros || [];
    const mv = id ? this.movs.find(m => m.id === id) : null;
    this.editing = mv || null;
    const t = mv ? mv.tipo : tipo;
    const reparto = mv?.reparto || {};
    const cfg = mv?.config || {};
    this.form = {
      tipo: t,
      modo: mv?.modo || "igual",
      descripcion: mv?.descripcion || "",
      importe: mv ? (mv.importe_cent / 100).toFixed(2).replace(".", ",") : "",
      fecha: mv?.fecha || new Date().toLocaleDateString("sv-SE"),
      pagador: mv?.pagador || this.me || members[0],
      para: t === "pago" ? (Object.keys(reparto)[0] || members.find(m => m !== (mv?.pagador || this.me)) || "") : "",
      sel: {},
      vals: {}
    };
    members.forEach(m => {
      this.form.sel[m] = mv ? (m in reparto) : true;
      if (mv && mv.modo === "importes") this.form.vals[m] = reparto[m] ? (reparto[m] / 100).toFixed(2).replace(".", ",") : "";
      else if (mv && (mv.modo === "porcentajes" || mv.modo === "partes")) this.form.vals[m] = cfg[m] !== undefined ? String(cfg[m]).replace(".", ",") : "";
      else this.form.vals[m] = "";
    });
    this.renderMovModal();
    document.getElementById("modal-gasto").classList.add("active");
  },

  closeMov() {
    document.getElementById("modal-gasto").classList.remove("active");
    this.editing = null;
  },

  // Recoge los valores escritos antes de volver a pintar el modal
  syncForm() {
    const f = this.form;
    const q = id => document.getElementById(id);
    if (q("gm-desc")) f.descripcion = q("gm-desc").value;
    if (q("gm-importe")) f.importe = q("gm-importe").value;
    if (q("gm-fecha")) f.fecha = q("gm-fecha").value;
    if (q("gm-pagador")) f.pagador = q("gm-pagador").value;
    if (q("gm-para")) f.para = q("gm-para").value;
    (this.group.miembros || []).forEach((m, i) => {
      const cb = q(`gm-sel-${i}`); if (cb) f.sel[m] = cb.checked;
      const v = q(`gm-val-${i}`); if (v) f.vals[m] = v.value;
    });
  },

  setFormField(k, v) {
    this.syncForm();
    this.form[k] = v;
    this.renderMovModal();
  },

  renderMovModal() {
    const f = this.form;
    const members = this.group.miembros || [];
    const isPago = f.tipo === "pago";
    const opt = (sel) => members.map(n => `<option ${n === sel ? "selected" : ""}>${gEsc(n)}</option>`).join("");
    document.getElementById("modal-gasto-title").textContent = this.editing ? (isPago ? "Editar pago" : "Editar gasto") : (isPago ? "Nuevo pago" : "Nuevo gasto");

    const modos = [["igual", "Iguales"], ["importes", "€ exactos"], ["porcentajes", "%"], ["partes", "Partes"]];
    const unit = { importes: "€", porcentajes: "%", partes: "×" }[f.modo];

    const splitRows = members.map((m, i) => {
      if (f.modo === "igual") {
        return `<label class="split-row"><input type="checkbox" id="gm-sel-${i}" ${f.sel[m] ? "checked" : ""} onchange="Gastos.updatePreview()"><span>${gEsc(m)}</span><span class="split-prev" id="gm-prev-${i}"></span></label>`;
      }
      return `<div class="split-row"><span>${gEsc(m)}</span>
        <span class="split-input"><input type="text" inputmode="decimal" id="gm-val-${i}" value="${gEsc(f.vals[m])}" placeholder="0" oninput="Gastos.updatePreview()"><em>${unit}</em></span>
        <span class="split-prev" id="gm-prev-${i}"></span></div>`;
    }).join("");

    document.getElementById("modal-gasto-body").innerHTML = `
      <div class="seg">
        <button class="${!isPago ? "active" : ""}" onclick="Gastos.setFormField('tipo','gasto')">🧾 Gasto</button>
        <button class="${isPago ? "active" : ""}" onclick="Gastos.setFormField('tipo','pago')">⇄ Pago</button>
      </div>
      ${isPago
        ? `<p class="gm-help">Un pago es dinero que una persona le da a otra (por ejemplo, para saldar una deuda).</p>`
        : `<label class="gm-label">Concepto</label><input type="text" id="gm-desc" maxlength="120" placeholder="Cena, gasolina, súper…" value="${gEsc(f.descripcion)}">`}
      <div class="gm-grid">
        <div><label class="gm-label">Importe (€)</label><input type="text" inputmode="decimal" id="gm-importe" placeholder="0,00" value="${gEsc(f.importe)}" oninput="Gastos.updatePreview()"></div>
        <div><label class="gm-label">Fecha</label><input type="date" id="gm-fecha" value="${gEsc(f.fecha)}"></div>
      </div>
      ${isPago ? `
        <div class="gm-grid">
          <div><label class="gm-label">De</label><select id="gm-pagador">${opt(f.pagador)}</select></div>
          <div><label class="gm-label">Para</label><select id="gm-para">${opt(f.para)}</select></div>
        </div>
        <label class="gm-label">Nota (opcional)</label><input type="text" id="gm-desc" maxlength="120" placeholder="Bizum, efectivo…" value="${gEsc(f.descripcion)}">
      ` : `
        <label class="gm-label">Pagado por</label><select id="gm-pagador">${opt(f.pagador)}</select>
        <label class="gm-label" style="margin-top:14px;">Cómo se reparte</label>
        <div class="seg seg-4">${modos.map(([id, l]) => `<button class="${f.modo === id ? "active" : ""}" onclick="Gastos.setFormField('modo','${id}')">${l}</button>`).join("")}</div>
        ${f.modo === "igual" ? `<div class="split-tools"><button onclick="Gastos.selectAll(true)">Todos</button><button onclick="Gastos.selectAll(false)">Nadie</button></div>` : ""}
        <div class="split-list">${splitRows}</div>
        <div id="gm-check" class="gm-check"></div>
      `}
      <div id="gm-error" class="gm-error"></div>
      <button class="btn btn-primary" style="margin-top:14px;" onclick="Gastos.saveMov()">${this.editing ? "Guardar cambios" : "Apuntar"}</button>
      ${this.editing ? `<button class="btn btn-secondary" style="margin-top:10px; color:#fca5a5; border-color:rgba(239,68,68,.4);" onclick="Gastos.deleteMov()">Borrar</button>` : ""}
    `;
    this.updatePreview();
  },

  selectAll(v) {
    (this.group.miembros || []).forEach((m, i) => { const cb = document.getElementById(`gm-sel-${i}`); if (cb) cb.checked = v; });
    this.updatePreview();
  },

  // Calcula el reparto a partir del formulario. Devuelve {reparto, config} o {error}
  computeSplit() {
    this.syncForm();
    const f = this.form;
    const members = this.group.miembros || [];
    const total = GastosCalc.parseEuros(f.importe);
    if (!Number.isFinite(total) || total <= 0) return { error: "Pon un importe mayor que 0.", total };

    if (f.tipo === "pago") {
      if (!f.para || f.para === f.pagador) return { error: "Elige dos personas distintas.", total };
      return { total, reparto: { [f.para]: total }, config: null };
    }

    if (f.modo === "igual") {
      const w = {};
      members.forEach(m => { if (f.sel[m]) w[m] = 1; });
      const r = GastosCalc.allocate(total, w);
      if (!r) return { error: "Marca al menos a una persona.", total };
      return { total, reparto: r, config: null };
    }

    if (f.modo === "importes") {
      const r = {};
      let sum = 0, bad = false;
      members.forEach(m => {
        const raw = String(f.vals[m] || "").trim();
        if (!raw) return;
        const c = GastosCalc.parseEuros(raw);
        if (!Number.isFinite(c) || c < 0) { bad = true; return; }
        if (c > 0) { r[m] = c; sum += c; }
      });
      if (bad) return { error: "Hay algún importe mal escrito.", total };
      if (!Object.keys(r).length) return { error: "Escribe cuánto le toca a cada uno.", total };
      if (sum !== total) {
        const diff = total - sum;
        return { error: `Los importes suman ${GastosCalc.eur(sum)}: ${diff > 0 ? "faltan" : "sobran"} ${GastosCalc.eur(Math.abs(diff))}.`, total, partial: r };
      }
      return { total, reparto: r, config: null };
    }

    // porcentajes o partes
    const w = {}, cfg = {};
    let sumW = 0, bad = false;
    members.forEach(m => {
      const raw = String(f.vals[m] || "").trim().replace(",", ".");
      if (!raw) return;
      const v = Number(raw);
      if (!Number.isFinite(v) || v < 0) { bad = true; return; }
      if (v > 0) { w[m] = v; cfg[m] = v; sumW += v; }
    });
    if (bad) return { error: "Hay algún valor mal escrito.", total };
    if (!sumW) return { error: f.modo === "porcentajes" ? "Reparte el 100 %." : "Pon cuántas partes le tocan a cada uno.", total };
    if (f.modo === "porcentajes" && Math.abs(sumW - 100) > 0.01) {
      return { error: `Los porcentajes suman ${sumW.toLocaleString("es-ES")} %: tienen que sumar 100 %.`, total, partial: GastosCalc.allocate(total, w) };
    }
    return { total, reparto: GastosCalc.allocate(total, w), config: cfg };
  },

  updatePreview() {
    const res = this.computeSplit();
    const members = this.group.miembros || [];
    const shown = res.reparto || res.partial || {};
    members.forEach((m, i) => {
      const el = document.getElementById(`gm-prev-${i}`);
      if (el) el.textContent = shown[m] ? GastosCalc.eur(shown[m]) : "";
    });
    const check = document.getElementById("gm-check");
    if (check) {
      if (res.reparto && this.form.tipo === "gasto") {
        const n = Object.keys(res.reparto).length;
        check.textContent = `✓ ${GastosCalc.eur(res.total)} entre ${n} ${n === 1 ? "persona" : "personas"}`;
        check.className = "gm-check ok";
      } else if (res.error && Number.isFinite(res.total) && res.total > 0) {
        check.textContent = res.error;
        check.className = "gm-check warn";
      } else {
        check.textContent = "";
        check.className = "gm-check";
      }
    }
    const err = document.getElementById("gm-error");
    if (err) err.textContent = "";
  },

  movLabel(m) {
    if (m.tipo === "pago") return `pago de ${m.pagador} a ${Object.keys(m.reparto)[0]} (${GastosCalc.eur(m.importe_cent)})`;
    return `«${m.descripcion || "Gasto"}» (${GastosCalc.eur(m.importe_cent)}, pagó ${m.pagador})`;
  },

  async saveMov() {
    const res = this.computeSplit();
    const f = this.form;
    if (res.error) {
      document.getElementById("gm-error").textContent = res.error;
      return;
    }
    if (f.tipo === "gasto" && !f.descripcion.trim()) {
      document.getElementById("gm-error").textContent = "Escribe el concepto (cena, taxi…).";
      return;
    }
    const mov = {
      id: this.editing?.id || null,
      tipo: f.tipo,
      descripcion: f.descripcion.trim(),
      importe_cent: res.total,
      pagador: f.pagador,
      reparto: res.reparto,
      modo: f.tipo === "pago" ? "igual" : f.modo,
      config: res.config,
      fecha: f.fecha || null
    };
    let detalle;
    if (this.editing) {
      const before = this.movLabel(this.editing);
      const after = this.movLabel(mov);
      detalle = before === after ? `editó el reparto de ${after}` : `editó ${before} → ${after}`;
    } else {
      detalle = f.tipo === "pago" ? `apuntó un ${this.movLabel(mov)}` : `añadió ${this.movLabel(mov)} entre ${Object.keys(mov.reparto).length}`;
    }
    const btns = document.querySelectorAll("#modal-gasto-body .btn");
    btns.forEach(b => b.disabled = true);
    try {
      await GASTOS_API.rpc("gastos_guardar", { p_codigo: this.code, p_mov: mov, p_autor: this.me, p_detalle: detalle });
      window.sound?.playCorrect?.();
      this.closeMov();
      await this.load(false);
    } catch (e) {
      document.getElementById("gm-error").textContent = "No se pudo guardar. Comprueba la conexión.";
      btns.forEach(b => b.disabled = false);
    }
  },

  async deleteMov() {
    const mv = this.editing;
    if (!mv) return;
    if (!(await Dialogo.confirmar({ titulo: `¿Borrar ${this.movLabel(mv)}?`, texto: "Quedará apuntado en el registro.", si: "Borrar", peligro: true }))) return;
    try {
      await GASTOS_API.rpc("gastos_borrar", { p_codigo: this.code, p_id: mv.id, p_autor: this.me, p_detalle: `borró ${this.movLabel(mv)}` });
      this.closeMov();
      await this.load(false);
    } catch (e) {
      document.getElementById("gm-error").textContent = "No se pudo borrar. Comprueba la conexión.";
    }
  },

  async markSettled(i) {
    if (!this.requireMe()) return;
    const t = this._plan?.[i];
    if (!t) return;
    if (!(await Dialogo.confirmar({ titulo: "¿Pago hecho?", texto: `Se apuntará que ${t.de} ha pagado ${GastosCalc.eur(t.cent)} a ${t.para}.`, si: "Apuntar" }))) return;
    const mov = { id: null, tipo: "pago", descripcion: "Liquidación", importe_cent: t.cent, pagador: t.de, reparto: { [t.para]: t.cent }, modo: "igual", config: null, fecha: null };
    try {
      await GASTOS_API.rpc("gastos_guardar", { p_codigo: this.code, p_mov: mov, p_autor: this.me, p_detalle: `marcó como hecho el ${this.movLabel(mov)}` });
      window.sound?.playCorrect?.();
      await this.load(false);
    } catch (e) {
      Dialogo.aviso({ titulo: "No se pudo apuntar", texto: "Comprueba la conexión e inténtalo otra vez." });
    }
  },

  // ===== Modal de grupo =====
  openGroupModal() {
    window.sound?.playClick();
    this.draftMembers = [...(this.group.miembros || [])];
    this.renderGroupModal();
    document.getElementById("modal-gastos-grupo").classList.add("active");
  },

  closeGroupModal() {
    document.getElementById("modal-gastos-grupo").classList.remove("active");
  },

  usedNames() {
    const used = new Set();
    this.movs.forEach(m => { used.add(m.pagador); Object.keys(m.reparto || {}).forEach(n => used.add(n)); });
    return used;
  },

  renderGroupModal() {
    const used = this.usedNames();
    const nameInput = document.getElementById("gg-name");
    const currentName = nameInput ? nameInput.value : this.group.nombre;
    document.getElementById("modal-gastos-grupo-body").innerHTML = `
      <label class="gm-label">Nombre del grupo</label>
      <input type="text" id="gg-name" maxlength="80" value="${gEsc(currentName)}">
      <label class="gm-label" style="margin-top:14px;">Personas</label>
      <div class="input-row">
        <input type="text" id="gg-new" maxlength="40" placeholder="Añadir nombre" onkeydown="if(event.key==='Enter')Gastos.groupAdd()">
        <button class="btn btn-secondary" style="width:auto; padding:0 18px;" onclick="Gastos.groupAdd()">Añadir</button>
      </div>
      <div class="tag-list">${this.draftMembers.map((n, i) => `<div class="player-tag"><span>${gEsc(n)}</span>${used.has(n) ? "" : `<span class="remove-tag" onclick="Gastos.groupRemove(${i})">✕</span>`}</div>`).join("")}</div>
      <p class="gm-help">Quien ya tiene gastos apuntados no se puede quitar.</p>
      <button class="btn btn-primary" style="margin-top:8px;" onclick="Gastos.saveGroup()">Guardar</button>
      <button class="btn btn-secondary" style="margin-top:10px;" onclick="Gastos.leaveGroup()">Cambiar de grupo en este móvil</button>
      <p class="gm-help" style="margin-top:10px;">Código del grupo: <strong style="user-select:text;">${gEsc(this.code)}</strong></p>
    `;
  },

  groupAdd() {
    const input = document.getElementById("gg-new");
    const v = input.value.trim().slice(0, 40);
    if (v && !this.draftMembers.some(m => m.toLowerCase() === v.toLowerCase())) this.draftMembers.push(v);
    this.renderGroupModal();
    document.getElementById("gg-new").focus();
  },

  groupRemove(i) {
    this.draftMembers.splice(i, 1);
    this.renderGroupModal();
  },

  async saveGroup() {
    if (this.draftMembers.length < 2) return Dialogo.aviso({ titulo: "Faltan personas", texto: "Un grupo necesita al menos 2 personas." });
    const name = document.getElementById("gg-name").value.trim() || this.group.nombre;
    const before = this.group.miembros || [];
    const added = this.draftMembers.filter(m => !before.includes(m));
    const removed = before.filter(m => !this.draftMembers.includes(m));
    const parts = [];
    if (name !== this.group.nombre) parts.push(`renombró el grupo a «${name}»`);
    if (added.length) parts.push(`añadió a ${added.join(", ")}`);
    if (removed.length) parts.push(`quitó a ${removed.join(", ")}`);
    if (!parts.length) return this.closeGroupModal();
    try {
      await GASTOS_API.rpc("gastos_editar_grupo", { p_codigo: this.code, p_nombre: name, p_miembros: this.draftMembers, p_autor: this.me || null, p_detalle: parts.join(" y ") });
      this.closeGroupModal();
      await this.load(false);
    } catch (e) {
      Dialogo.aviso({ titulo: "No se pudo guardar", texto: "Comprueba la conexión e inténtalo otra vez." });
    }
  },

  async leaveGroup() {
    if (!(await Dialogo.confirmar({ titulo: "¿Salir del grupo en este móvil?", texto: "Los datos no se borran: puedes volver con el enlace o el código.", si: "Salir", peligro: true }))) return;
    localStorage.removeItem("gastos_grupo");
    this.code = null;
    this.group = null;
    this.closeGroupModal();
    this.renderSetup();
  }
};

if (typeof module !== "undefined") module.exports = { GastosCalc };
