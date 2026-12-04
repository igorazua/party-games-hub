// Avisos propios de Modo Avión: sustituyen a alert / confirm / prompt del navegador.
// Lleva sus propios estilos (con colores de respaldo) para servir igual en los juegos y en Gastos.
//
//   Dialogo.aviso({ titulo, texto, sello: { texto, tono: "ok" | "bad" | "ink" }, boton })  -> Promise
//   Dialogo.confirmar({ titulo, texto, si, no, peligro })                                -> Promise<boolean>
//   Dialogo.copiar({ titulo, texto, valor })                                             -> Promise
//   Dialogo.nota({ titulo, texto, sello })                                               -> aviso breve abajo, sin parar
//
// Dentro de un juego muestra su ilustración (body[data-game]); con arte: false no la pone.
(function () {
  const BASE = (() => {
    try { return new URL("./", document.currentScript.src).href; } catch (e) { return ""; }
  })();
  const ILUSTRADOS = ["spyfall", "undercover", "wavelength", "timesup", "justone", "mostlikely", "smart10",
    "riddles", "blackstories", "cuatro", "tres", "whenidream", "logic"];

  const CSS = `
.dlg-overlay {
  position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center;
  padding: 20px; background: rgba(28, 25, 23, 0.55);
  animation: dlgFade 0.18s ease-out both;
}
.dlg {
  width: 100%; max-width: 400px; max-height: calc(100dvh - 40px); overflow: auto;
  background: var(--paper, #fbf0db); color: var(--ink, #1c1917);
  border: 2px solid var(--ink, #1c1917); border-radius: 16px; box-shadow: 6px 6px 0 var(--ink, #1c1917);
  animation: dlgIn 0.26s cubic-bezier(.2, 1.3, .4, 1) both;
}
.dlg-art { display: block; width: 100%; height: auto; aspect-ratio: 16 / 7; object-fit: cover; border-bottom: 2px solid var(--ink, #1c1917); border-radius: 14px 14px 0 0; }
.dlg-body { padding: 22px 22px 20px; text-align: center; }
.dlg-stamp {
  display: inline-block; margin: 2px 0 14px; padding: 6px 14px;
  font-family: var(--font-display, Georgia, serif); font-weight: 800; font-size: 1.5rem;
  text-transform: uppercase; letter-spacing: 0.04em;
  color: var(--orange-ink, #a8401a); border: 3px solid currentColor; border-radius: 8px;
  transform: rotate(-4deg); animation: dlgStamp 0.32s 0.12s cubic-bezier(.3, 1.6, .5, 1) both;
}
.dlg-stamp.ok { color: var(--accent-emerald, #2f6b4f); }
.dlg-stamp.ink { color: var(--ink, #1c1917); }
.dlg-stamp.tinta { filter: url(#tinta); }
.dlg-title { font-family: var(--font-display, Georgia, serif); font-size: 1.45rem; font-weight: 800; line-height: 1.15; margin: 0 0 8px; }
.dlg-text { font-size: 1rem; line-height: 1.5; color: var(--print-soft, #44403c); margin: 0; }
.dlg-copy {
  width: 100%; margin-top: 14px; padding: 10px 12px; font: inherit; font-size: 0.9rem;
  background: var(--paper-deep, #f1e4c7); color: var(--ink, #1c1917);
  border: 2px solid var(--ink, #1c1917); border-radius: 10px;
}
.dlg-actions { display: flex; gap: 10px; margin-top: 20px; }
.dlg-btn {
  flex: 1; min-height: 48px; padding: 10px 16px; font: inherit; font-weight: 700; font-size: 1rem; cursor: pointer;
  border: 2px solid var(--ink, #1c1917); border-radius: 12px;
  background: var(--paper, #fbf0db); color: var(--ink, #1c1917); box-shadow: 3px 3px 0 var(--ink, #1c1917);
  transition: transform 0.1s, box-shadow 0.1s;
}
.dlg-btn.si { background: var(--ink, #1c1917); color: var(--paper, #fbf0db); box-shadow: 3px 3px 0 var(--orange, #e0592a); }
.dlg-btn.peligro { background: var(--orange, #e0592a); color: var(--ink, #1c1917); box-shadow: 3px 3px 0 var(--ink, #1c1917); }
.dlg-btn:active { transform: translate(3px, 3px); box-shadow: 0 0 0 transparent; }
.dlg-btn:focus-visible { outline: 3px solid var(--orange, #e0592a); outline-offset: 2px; }
@keyframes dlgFade { from { opacity: 0; } to { opacity: 1; } }
@keyframes dlgIn { from { opacity: 0; transform: translateY(18px) rotate(-1.5deg) scale(0.96); } to { opacity: 1; transform: none; } }
@keyframes dlgStamp { from { opacity: 0; transform: rotate(-4deg) scale(1.9); } to { opacity: 1; transform: rotate(-4deg) scale(1); } }
.dlg-nota {
  position: fixed; left: 50%; bottom: calc(18px + env(safe-area-inset-bottom, 0px)); z-index: 9998;
  display: flex; align-items: center; gap: 12px; max-width: calc(100vw - 32px);
  padding: 10px 18px 10px 10px; transform: translateX(-50%);
  background: var(--ink, #1c1917); color: var(--paper, #fbf0db);
  border: 2px solid var(--ink, #1c1917); border-radius: 999px; box-shadow: 4px 4px 0 var(--orange, #e0592a);
  animation: dlgNota 3.4s cubic-bezier(.2, 1.2, .4, 1) both; pointer-events: none;
}
.dlg-nota-sello {
  flex: none; display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%;
  background: var(--orange, #e0592a); color: var(--ink, #1c1917);
  font-family: var(--font-display, Georgia, serif); font-weight: 800; font-size: 1.15rem;
  transform: rotate(-8deg);
}
.dlg-nota b { display: block; font-family: var(--font-display, Georgia, serif); font-size: 1.05rem; line-height: 1.2; }
.dlg-nota span.t { display: block; font-size: 0.9rem; opacity: 0.85; line-height: 1.3; }
@keyframes dlgNota {
  0% { opacity: 0; transform: translate(-50%, 30px) scale(0.9); }
  10%, 85% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, 14px) scale(0.98); }
}
@media (prefers-reduced-motion: reduce) { .dlg-overlay, .dlg, .dlg-stamp { animation: none; } .dlg-nota { animation-name: dlgFade; } }
`;

  let cola = Promise.resolve();

  function estilos() {
    if (document.getElementById("dlg-css")) return;
    const st = document.createElement("style");
    st.id = "dlg-css";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function abrir(tipo, o) {
    return new Promise(resolve => {
      estilos();
      const previo = document.activeElement;
      const overlay = el("div", "dlg-overlay");
      const caja = el("div", "dlg");
      caja.setAttribute("role", tipo === "confirmar" ? "alertdialog" : "dialog");
      caja.setAttribute("aria-modal", "true");

      const juego = document.body.dataset.game;
      if (o.arte !== false && ILUSTRADOS.includes(juego)) {
        const img = el("img", "dlg-art");
        img.src = BASE + "assets/juegos/" + juego + ".webp";
        img.alt = "";
        img.width = 800; img.height = 600;
        caja.appendChild(img);
      }

      const cuerpo = el("div", "dlg-body");
      if (o.sello) {
        const s = el("span", "dlg-stamp " + (o.sello.tono || "bad"), o.sello.texto);
        if (document.getElementById("tinta")) s.classList.add("tinta");
        cuerpo.appendChild(s);
        if (window.sound && window.sound.playStamp) setTimeout(() => window.sound.playStamp(), 120);
      }
      if (o.titulo) {
        const h = el("h2", "dlg-title", o.titulo);
        h.id = "dlg-t-" + Date.now();
        caja.setAttribute("aria-labelledby", h.id);
        cuerpo.appendChild(h);
      }
      if (o.texto) cuerpo.appendChild(el("p", "dlg-text", o.texto));

      let campo = null;
      if (tipo === "copiar") {
        campo = el("input", "dlg-copy");
        campo.readOnly = true;
        campo.value = o.valor || "";
        cuerpo.appendChild(campo);
      }

      const acciones = el("div", "dlg-actions");
      const cerrar = valor => {
        document.removeEventListener("keydown", teclas, true);
        overlay.remove();
        if (previo && previo.focus) { try { previo.focus(); } catch (e) {} }
        resolve(valor);
      };
      let principal;
      if (tipo === "confirmar") {
        const no = el("button", "dlg-btn", o.no || "Cancelar");
        no.type = "button";
        no.onclick = () => cerrar(false);
        principal = el("button", "dlg-btn " + (o.peligro ? "peligro" : "si"), o.si || "Aceptar");
        principal.type = "button";
        principal.onclick = () => cerrar(true);
        acciones.append(no, principal);
      } else if (tipo === "copiar") {
        principal = el("button", "dlg-btn si", "Copiar");
        principal.type = "button";
        principal.onclick = () => {
          campo.select();
          try { document.execCommand("copy"); principal.textContent = "Copiado"; } catch (e) {}
          setTimeout(() => cerrar(true), 500);
        };
        const listo = el("button", "dlg-btn", "Cerrar");
        listo.type = "button";
        listo.onclick = () => cerrar(true);
        acciones.append(listo, principal);
      } else {
        principal = el("button", "dlg-btn si", o.boton || "Entendido");
        principal.type = "button";
        principal.onclick = () => cerrar(true);
        acciones.append(principal);
      }
      cuerpo.appendChild(acciones);
      caja.appendChild(cuerpo);
      overlay.appendChild(caja);

      // Fuera de la caja o Esc: en un aviso cierra, en una pregunta cuenta como «no»
      const fuera = tipo === "confirmar" ? false : true;
      overlay.addEventListener("click", e => { if (e.target === overlay) cerrar(fuera); });
      function teclas(e) {
        if (e.key === "Escape") { e.preventDefault(); cerrar(fuera); }
        else if (e.key === "Tab") {
          const f = [...caja.querySelectorAll("button, input")];
          const i = f.indexOf(document.activeElement);
          e.preventDefault();
          f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
        }
      }
      document.addEventListener("keydown", teclas, true);
      document.body.appendChild(overlay);
      principal.focus();
    });
  }

  // Los avisos van en fila: si llegan dos seguidos, el segundo sale al cerrar el primero
  function enCola(tipo, o) {
    if (typeof o === "string") o = { texto: o };
    const p = cola.then(() => abrir(tipo, o || {}));
    cola = p.catch(() => {});
    return p;
  }

  // Nota que aparece abajo unos segundos sin parar el juego (puntos, logros…)
  let notaViva = null;
  function nota(o) {
    estilos();
    if (typeof o === "string") o = { titulo: o };
    if (notaViva) notaViva.remove();
    const n = el("div", "dlg-nota");
    n.setAttribute("role", "status");
    n.setAttribute("aria-live", "polite");
    const sello = el("span", "dlg-nota-sello", o.sello || "+");
    const txt = el("span");
    txt.append(el("b", null, o.titulo || ""));
    if (o.texto) txt.append(el("span", "t", o.texto));
    n.append(sello, txt);
    document.body.appendChild(n);
    notaViva = n;
    if (window.sound && window.sound.playCorrect) window.sound.playCorrect();
    setTimeout(() => { if (notaViva === n) notaViva = null; n.remove(); }, 3500);
  }

  window.Dialogo = {
    nota,
    aviso: o => enCola("aviso", o),
    confirmar: o => enCola("confirmar", o),
    copiar: o => enCola("copiar", o)
  };
})();
