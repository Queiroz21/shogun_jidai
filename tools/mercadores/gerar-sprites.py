"""Sprites dos mercadores do mapa mundi: carroça puxada por boi (e barco), 4 quadros de 48x30 lado a lado, virados para a direita.
Uso: python tools/mercadores/gerar-sprites.py  ->  assets/map-icons/mercadores/<cor>.png"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[2] / "assets/map-icons/mercadores"
W, H, FRAMES = 48, 30, 4
INK = "#1c1410"
WOOD, WOOD_D, WOOD_L = "#8a5a2e", "#5e3a1c", "#b17a42"
OX, OX_D, OX_L = "#6b4a34", "#4a3122", "#8a644a"
SKIN, STRAW, STRAW_D = "#e2b48a", "#e0c070", "#b08d42"
# toldo: (claro, médio, escuro)
AWNING = {
    "vermelho": ("#e0604a", "#b83c2e", "#7f2620"),
    "verde": ("#7fae58", "#56833a", "#385a28"),
    "dourado": ("#f2cd6a", "#d29f38", "#94691f"),
    "azul": ("#86b4dc", "#5484b8", "#365a86"),
    "roxo": ("#b088cc", "#83589f", "#583a70"),
}
STEP = [0, 1, 2, 1]  # abertura das pernas em cada quadro


def outline(img):
    """Contorno escuro de 1 px em volta da figura."""
    src, out = img.load(), img.copy()
    dst = out.load()
    for y in range(img.height):
        for x in range(img.width):
            if src[x, y][3]:
                continue
            near = ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
            if any(0 <= a < img.width and 0 <= b < img.height and src[a, b][3] for a, b in near):
                dst[x, y] = (0x1c, 0x14, 0x10, 255)
    return out


def person(d, x, y, robe, robe_d, frame):
    """Pessoa de 5x11 com chapéu de palha; (x, y) é o canto de cima à esquerda."""
    d.line([x + 2, y, x + 2, y], fill=STRAW)
    d.line([x + 1, y + 1, x + 3, y + 1], fill=STRAW)
    d.line([x - 1, y + 2, x + 5, y + 2], fill=STRAW_D)
    d.rectangle([x + 1, y + 3, x + 3, y + 4], fill=SKIN)
    d.rectangle([x, y + 5, x + 4, y + 8], fill=robe)
    d.line([x, y + 5, x, y + 8], fill=robe_d)
    if frame is None:
        return
    legs = [(1, 3), (0, 4), (1, 3), (2, 2)][frame]
    for leg in legs:
        d.line([x + leg, y + 9, x + leg, y + 10], fill=INK)


def wheel(d, cx, cy, frame):
    d.ellipse([cx - 4, cy - 4, cx + 4, cy + 4], fill=WOOD_D, outline=INK)
    d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], outline=WOOD_L)
    if frame % 2:
        d.line([cx - 2, cy - 2, cx + 2, cy + 2], fill=WOOD_L)
        d.line([cx - 2, cy + 2, cx + 2, cy - 2], fill=WOOD_L)
    else:
        d.line([cx - 3, cy, cx + 3, cy], fill=WOOD_L)
        d.line([cx, cy - 3, cx, cy + 3], fill=WOOD_L)
    d.point([cx, cy], fill=STRAW)


def cart(color, frame):
    light, mid, dark = AWNING[color]
    img = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(img)
    bob = frame % 2
    # toldo arredondado com listras
    d.pieslice([2, 3 + bob, 24, 27 + bob], 180, 360, fill=mid)
    for x in range(3, 24, 5):
        d.line([x, 9 + bob if x < 6 or x > 20 else 5 + bob, x, 14 + bob], fill=light)
        d.line([x + 1, 9 + bob if x < 6 or x > 20 else 5 + bob, x + 1, 14 + bob], fill=light)
    d.line([2, 15 + bob, 24, 15 + bob], fill=dark)
    # abertura da frente, com mercadoria à vista
    d.rectangle([19, 9 + bob, 22, 15 + bob], fill=INK)
    d.rectangle([19, 13 + bob, 22, 15 + bob], fill=STRAW_D)
    # caixa de madeira
    d.rectangle([1, 16 + bob, 25, 21 + bob], fill=WOOD)
    d.line([1, 16 + bob, 25, 16 + bob], fill=WOOD_L)
    d.line([1, 21 + bob, 25, 21 + bob], fill=WOOD_D)
    for x in (7, 13, 19):
        d.line([x, 17 + bob, x, 21 + bob], fill=WOOD_D)
    # lanterna pendurada atrás
    d.rectangle([0, 12 + bob, 1, 14 + bob], fill="#ffd56a")
    # varal até o boi
    d.line([25, 19 + bob, 33, 18], fill=WOOD_D)
    # boi
    s = STEP[frame]
    for x, off in ((28, s - 1), (30, 1 - s), (37, 1 - s), (39, s - 1)):
        d.line([x, 21, x + off, 26], fill=OX_D, width=1)
        d.point([x + off, 27], fill=INK)
    d.rounded_rectangle([27, 14, 40, 22], 3, fill=OX)
    d.line([29, 14, 38, 14], fill=OX_L)
    d.line([30, 22, 37, 22], fill=OX_D)
    d.rectangle([39, 12 + bob, 43, 17 + bob], fill=OX)
    d.rectangle([43, 15 + bob, 44, 17 + bob], fill=OX_L)
    d.point([42, 14 + bob], fill=INK)
    d.line([40, 11 + bob, 40, 9 + bob], fill="#efe3c4")
    d.line([42, 11 + bob, 43, 9 + bob], fill="#efe3c4")
    d.rectangle([33, 13, 35, 17], fill=mid)  # manta da cor do toldo
    d.line([26, 15, 26, 20], fill=OX_D)
    # rodas
    wheel(d, 7, 23, frame)
    wheel(d, 19, 23, frame)
    # condutor sentado na frente da carroça
    person(d, 24, 5 + bob, light, dark, None)
    return outline(img)


def boat(color, frame):
    light, mid, dark = AWNING[color]
    img = Image.new("RGBA", (W, H))
    d = ImageDraw.Draw(img)
    up = [0, 0, 1, 1][frame]
    # vela quadrada com varas
    d.line([25, 0 + up, 25, 19 + up], fill=WOOD_D, width=2)
    d.polygon([(16, 2 + up), (36, 2 + up), (38, 14 + up), (15, 14 + up)], fill=light)
    d.polygon([(16, 2 + up), (20, 2 + up), (19, 14 + up), (15, 14 + up)], fill=mid)
    for y in (6, 10):
        d.line([16, y + up, 37, y + up], fill=mid)
    d.line([15, 14 + up, 38, 14 + up], fill=dark)
    # caixas e barqueiro
    d.rectangle([28, 16 + up, 33, 20 + up], fill=STRAW_D)
    d.line([28, 18 + up, 33, 18 + up], fill=WOOD_D)
    d.rectangle([34, 17 + up, 37, 20 + up], fill=mid)
    person(d, 9, 11 + up, mid, dark, None)
    # casco
    d.polygon([(3, 17 + up), (6, 20 + up), (41, 20 + up), (46, 15 + up), (41, 26 + up), (8, 26 + up)], fill=WOOD)
    d.line([6, 20 + up, 41, 20 + up], fill=WOOD_L)
    d.line([7, 23 + up, 42, 23 + up], fill=WOOD_D)
    img = outline(img)
    d = ImageDraw.Draw(img)
    foam = "#cfe8f2"
    for x in range((frame * 2) % 6 - 2, W, 6):
        d.line([max(0, x), 28, min(W - 1, x + 2), 28], fill=foam)
    return img


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, draw, color in [(c, cart, c) for c in ("vermelho", "verde", "dourado", "azul")] + [("barco", boat, "roxo")]:
        sheet = Image.new("RGBA", (W * FRAMES, H))
        for frame in range(FRAMES):
            sheet.paste(draw(color, frame), (W * frame, 0))
        sheet.save(OUT / f"{name}.png")


if __name__ == "__main__":
    main()
