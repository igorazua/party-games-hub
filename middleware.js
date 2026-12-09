// Vercel Routing Middleware: en /espia, /patata-bomba… sirve la misma app (index.html) pero con el título,
// la descripción y la imagen de ese juego, para que el enlace salga bien al mandarlo por WhatsApp, Telegram…
// La tabla está en og-juegos.js. Si algo falla aquí, se sigue sin tocar nada y vercel.json sirve index.html tal cual.
// Sin dependencias: solo fetch, texto y Response.
import "./og-juegos.js";

export const config = {
  // Lista cerrada: ni los ficheros, ni sw.js, ni /gastos/ ni /whenidream/ pasan por aquí
  matcher: [
    "/espia", "/impostor", "/wavelength", "/times-up", "/just-one", "/quien-es-mas-probable", "/smart-10",
    "/acertijos", "/black-stories", "/logica", "/4-en-raya", "/3-en-raya", "/adivinalo", "/patata-bomba", "/equipos"
  ]
};

const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async function middleware(request) {
  try {
    const url = new URL(request.url);
    const slug = url.pathname.replace(/^\/|\/$/g, "");
    const g = globalThis.OG_JUEGOS && globalThis.OG_JUEGOS.juegos[slug];
    if (!g) return;

    // La cookie va con la petición para que también funcione en las vistas previas protegidas de Vercel
    const res = await fetch(new URL("/index.html", url), {
      headers: { cookie: request.headers.get("cookie") || "" }
    });
    if (!res.ok) return;
    const html = await res.text();
    const ini = html.indexOf("<!-- og:inicio"), fin = html.indexOf("<!-- og:fin -->");
    if (ini < 0 || fin < 0) return;

    const titulo = `${g.titulo} · Modo Avión`;
    const img = `${url.origin}/og/${slug}.jpg`;
    const bloque = [
      `<meta name="description" content="${esc(g.texto)}">`,
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="Modo Avión">`,
      `<meta property="og:locale" content="es_ES">`,
      `<meta property="og:url" content="${esc(url.origin + "/" + slug)}">`,
      `<meta property="og:title" content="${esc(titulo)}">`,
      `<meta property="og:description" content="${esc(g.texto)}">`,
      `<meta property="og:image" content="${esc(img)}">`,
      `<meta property="og:image:type" content="image/jpeg">`,
      `<meta property="og:image:width" content="1200">`,
      `<meta property="og:image:height" content="630">`,
      `<meta property="og:image:alt" content="${esc(g.titulo)}, juego de Modo Avión">`,
      `<meta name="twitter:card" content="summary_large_image">`
    ].join("\n  ");
    const nuevo = (html.slice(0, ini) + bloque + "\n  " + html.slice(fin + "<!-- og:fin -->".length))
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(titulo)}</title>`);

    return new Response(nuevo, {
      status: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=0, must-revalidate"
      }
    });
  } catch (e) {
    return;
  }
}
