# Recorta las láminas de dibujos de «Patata bomba» (marca/patata-laminas/*.png, hechas con ChatGPT) y deja cada dibujo
# en assets/patata/ como WebP con fondo transparente. Los de la lámina 1 salen además pintados con los seis colores del juego.
# Uso: python -I scripts/laminas-patata.py
import os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ORIGEN = os.path.join(RAIZ, "marca", "patata-laminas")
DESTINO = os.path.join(RAIZ, "assets", "patata")
TINTA, PAPEL = (0x1c, 0x19, 0x17), (0xfb, 0xf0, 0xdb)
COLORES = {"rojo": "#c0392b", "azul": "#1f5fa8", "verde": "#2e8b57", "amarillo": "#d4a017", "naranja": "#e07b1a", "morado": "#7b3fa0"}
FIJO = {"flor": "#f2c94c", "persona": "#f3d9b1"}      # lo que va en gris en la lámina y no se colorea
FIJO_DEF = "#e8dcc0"
LAMINAS = {
    "lamina-1": ["paraguas", "sombrero", "globo", "flor", "pez", "casa", "taza", "estrella", "persona"],
    "lamina-2": ["patata", "luna", "hoja", "corazon", "gota", "rayo", "ancla", "llave", "nube"],
    "lamina-3": ["gato", "mosca", "raton", "queso", "globo-mecha", "gato-acecho", "bomba", "bomba-susto", "patata-frita"],
    "lamina-4": ["chispa", "humo-1", "humo-2", "trozo-1", "trozo-2", "tapa", "llama", "mecha", "cascotes"],
}
TAM = {"bomba": 320, "bomba-susto": 320, "patata-frita": 320, "humo-1": 320, "humo-2": 320, "estallido": 760}

def hexa(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def silueta(rgb):
    """Alfa del dibujo: transparente el blanco que toca el borde; el blanco de dentro se queda."""
    g = ImageOps.expand(rgb.convert("L"), 3, 255)
    b = g.point(lambda v: 255 if v >= 236 else 0)
    ImageDraw.floodfill(b, (0, 0), 128)
    a = b.point(lambda v: 0 if v == 128 else 255).crop((3, 3, g.width - 3, g.height - 3))
    return a.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))

def cuadrar(im, tam):
    caja = im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    im = im.crop(caja)
    lado = int(max(im.size) * 1.06)
    lienzo = Image.new("RGBA", (lado, lado), (0, 0, 0, 0))
    lienzo.paste(im, ((lado - im.width) // 2, (lado - im.height) // 2))
    return lienzo.resize((tam, tam), Image.LANCZOS)

def guardar(im, nombre, tam):
    cuadrar(im, tam).save(os.path.join(DESTINO, nombre + ".webp"), "WEBP", quality=82, method=6)

def de_tinta(rgb):
    """Grabado en negro: se pasa a los tonos de la app (tinta y papel)."""
    g = ImageOps.autocontrast(rgb.convert("L"), cutoff=1)
    im = ImageOps.colorize(g, TINTA, PAPEL).convert("RGBA")
    im.putalpha(silueta(rgb))
    return im

def de_color(rgb):
    """Con color (fuego, patata): el blanco pasa a ser papel y los colores se quedan."""
    im = ImageChops.multiply(rgb.convert("RGB"), Image.new("RGB", rgb.size, PAPEL)).convert("RGBA")
    im.putalpha(silueta(rgb))
    return im

def pintado(rgb, color, fijo):
    """Lámina 1: lo blanco de dentro se pinta de «color» y lo gris, de «fijo»; la línea negra se queda de tinta."""
    g = rgb.convert("L")
    gris = g.point(lambda v: 255 if 140 <= v <= 215 else 0)
    gris = gris.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(1.2))
    lleno = ImageOps.colorize(g, TINTA, color)
    plano = ImageOps.colorize(g.point(lambda v: min(255, int(v * 255 / 180))), TINTA, fijo)
    im = Image.composite(plano, lleno, gris).convert("RGBA")
    im.putalpha(silueta(rgb))
    return im

def main():
    os.makedirs(DESTINO, exist_ok=True)
    avisos = []
    for lam, nombres in LAMINAS.items():
        hoja = Image.open(os.path.join(ORIGEN, lam + ".png")).convert("RGB")
        w, h = hoja.size
        for i, nombre in enumerate(nombres):
            c, f = i % 3, i // 3
            celda = hoja.crop((c * w // 3, f * h // 3, (c + 1) * w // 3, (f + 1) * h // 3))
            borde = ImageOps.invert(celda.convert("L")).point(lambda v: 255 if v > 60 else 0)
            dentro = borde.crop((2, 2, celda.width - 2, celda.height - 2)).getbbox()
            if dentro and (dentro[0] == 0 or dentro[1] == 0 or dentro[2] == celda.width - 4 or dentro[3] == celda.height - 4):
                avisos.append(f"{lam}/{nombre}: el dibujo toca el borde de su casilla")
            tam = TAM.get(nombre, 192)
            if lam == "lamina-1":
                fijo = hexa(FIJO.get(nombre, FIJO_DEF))
                guardar(pintado(celda, PAPEL, fijo), nombre, tam)
                for col, hx in COLORES.items(): guardar(pintado(celda, hexa(hx), fijo), f"{nombre}-{col}", tam)
            elif lam == "lamina-4": guardar(de_color(celda), nombre, tam)
            else: guardar(de_tinta(celda), nombre, tam)
    guardar(de_color(Image.open(os.path.join(ORIGEN, "estallido.png")).convert("RGB")), "estallido", TAM["estallido"])
    archivos = sorted(os.listdir(DESTINO))
    print(len(archivos), "archivos,", sum(os.path.getsize(os.path.join(DESTINO, a)) for a in archivos) // 1024, "KB")
    for a in avisos: print("AVISO:", a)

if __name__ == "__main__": main()
