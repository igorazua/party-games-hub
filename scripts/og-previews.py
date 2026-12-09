# Genera las imágenes de vista previa (Open Graph) que salen al mandar un enlace por WhatsApp, Telegram…
# Una para la portada (og/portada.jpg) y una por juego (og/<slug>.jpg), 1200x630 en JPG.
# Los títulos y textos salen de og-juegos.js (la misma tabla que usan middleware.js y app.js).
#
#   python scripts/og-previews.py
#
# Usa las ilustraciones de assets/ y las fuentes de fonts/ (Fraunces y Work Sans, se pasan a TTF al vuelo).
import io, json, os, re, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(RAIZ, "og")
W, H = 1200, 630

PAPEL = (242, 239, 232)       # tema 2 · página
TARJETA = (255, 253, 248)
TINTA = (47, 58, 69)          # tinta pizarra
TINTA_SUAVE = (91, 101, 113)
TERRACOTA = (154, 64, 36)
FILETE = (214, 205, 188)


def ttf(nombre):
    f = TTFont(os.path.join(RAIZ, "fonts", nombre))
    f.flavor = None
    b = io.BytesIO()
    f.save(b)
    return b.getvalue()


FRAUNCES = ttf("fraunces.woff2")
WORK = ttf("work-sans.woff2")


def fuente(datos, size, peso):
    f = ImageFont.truetype(io.BytesIO(datos), size)
    try:
        ejes = f.get_variation_axes()
        f.set_variation_by_axes([peso if a.get("name") in (b"Weight", "Weight") else a["default"] for a in ejes])
    except Exception:
        pass
    return f


def juegos():
    # og-juegos.js es JS; se lee con node para no duplicar la tabla
    out = subprocess.check_output(
        ["node", "-e", "const J=require(process.argv[1]);process.stdout.write(JSON.stringify(J))", os.path.join(RAIZ, "og-juegos.js")])
    return json.loads(out)


def partir(draw, texto, f, ancho):
    lineas, actual = [], ""
    for p in texto.split():
        prueba = (actual + " " + p).strip()
        if draw.textlength(prueba, font=f) <= ancho:
            actual = prueba
        else:
            if actual:
                lineas.append(actual)
            actual = p
    if actual:
        lineas.append(actual)
    return lineas


def puntos(img):
    # Rejilla de puntos del cuaderno (tema 2)
    d = ImageDraw.Draw(img)
    for y in range(12, H, 24):
        for x in range(12, W, 24):
            d.ellipse((x - 1, y - 1, x + 1, y + 1), fill=(222, 216, 204))


def foto(src, caja_w, caja_h, angulo):
    """La ilustración «pegada» en el cuaderno: marco blanco, sombra suave, medio giro y una cinta."""
    arte = Image.open(src).convert("RGB")
    r = max(caja_w / arte.width, caja_h / arte.height)
    arte = arte.resize((round(arte.width * r), round(arte.height * r)), Image.LANCZOS)
    x0, y0 = (arte.width - caja_w) // 2, (arte.height - caja_h) // 2
    arte = arte.crop((x0, y0, x0 + caja_w, y0 + caja_h))
    m = 14
    marco = Image.new("RGBA", (caja_w + 2 * m, caja_h + 2 * m), TARJETA + (255,))
    marco.paste(arte, (m, m))
    ImageDraw.Draw(marco).rectangle((0, 0, marco.width - 1, marco.height - 1), outline=FILETE + (255,), width=2)
    return marco.rotate(angulo, resample=Image.BICUBIC, expand=True)


def pegar(lienzo, pieza, x, y):
    sombra = Image.new("RGBA", pieza.size, (0, 0, 0, 0))
    alfa = pieza.split()[3].point(lambda a: int(a * 0.22))
    sombra.putalpha(alfa)
    sombra = sombra.filter(ImageFilter.GaussianBlur(10))
    lienzo.alpha_composite(sombra, (x + 4, y + 10))
    lienzo.alpha_composite(pieza, (x, y))


def cinta(lienzo, cx, y, angulo):
    c = Image.new("RGBA", (130, 34), (248, 231, 168, 215))
    c = c.rotate(angulo, resample=Image.BICUBIC, expand=True)
    lienzo.alpha_composite(c, (cx - c.width // 2, y))


def generar(slug, titulo, texto, arte, chip):
    img = Image.new("RGBA", (W, H), PAPEL + (255,))
    puntos(img)

    # Ilustración a la derecha, algo inclinada
    pieza = foto(arte, 560, 420, -1.6)
    px, py = W - pieza.width - 34, (H - pieza.height) // 2 + 6
    pegar(img, pieza, px, py)
    cinta(img, px + pieza.width // 2, py - 14, 3)

    d = ImageDraw.Draw(img)
    x, ancho = 64, 500

    # Marca arriba: icono + «Modo Avión»
    icono = Image.open(os.path.join(RAIZ, "assets", "brand", "icon-192.png")).convert("RGBA").resize((52, 52), Image.LANCZOS)
    img.alpha_composite(icono, (x, 54))
    d.text((x + 66, 80), "Modo Avión", font=fuente(FRAUNCES, 32, 700), fill=TINTA, anchor="lm")

    # Título: lo más grande que quepa en 2 líneas
    for size in (84, 76, 68, 60, 54, 48):
        ft = fuente(FRAUNCES, size, 800)
        lt = partir(d, titulo, ft, ancho)
        if len(lt) <= 2:
            break
    y = 150
    for l in lt:
        d.text((x, y), l, font=ft, fill=TINTA)
        y += int(size * 1.08)

    # Filete terracota corto
    y += 18
    d.rounded_rectangle((x, y, x + 64, y + 6), radius=3, fill=TERRACOTA)
    y += 30

    fd = fuente(WORK, 27, 450)
    for l in partir(d, texto, fd, ancho)[:4]:
        d.text((x, y), l, font=fd, fill=TINTA_SUAVE)
        y += 38

    # Etiqueta de equipaje abajo: «Sin internet · un solo móvil»
    fe = fuente(WORK, 22, 600)
    tw = d.textlength(chip, font=fe)
    ey = H - 92
    d.rounded_rectangle((x, ey, x + tw + 40, ey + 46), radius=23, fill=TARJETA, outline=TINTA_SUAVE, width=2)
    d.text((x + 20, ey + 23), chip, font=fe, fill=TINTA, anchor="lm")

    os.makedirs(SALIDA, exist_ok=True)
    ruta = os.path.join(SALIDA, slug + ".jpg")
    img.convert("RGB").save(ruta, "JPEG", quality=84, optimize=True, progressive=True)
    return ruta


def main():
    J = juegos()
    p = J["portada"]
    hechas = [generar("portada", p["titulo"], p["texto"], os.path.join(RAIZ, p["arte"]), "Gratis · sin internet · un solo móvil")]
    for slug, g in list(J["juegos"].items()) + list(J.get("fuera", {}).items()):
        hechas.append(generar(slug, g["titulo"], g["texto"], os.path.join(RAIZ, g["arte"]), g.get("chip") or "Sin internet · un solo móvil"))
    for r in hechas:
        im = Image.open(r)
        print(os.path.relpath(r, RAIZ), im.size, round(os.path.getsize(r) / 1024), "KB")


if __name__ == "__main__":
    main()
