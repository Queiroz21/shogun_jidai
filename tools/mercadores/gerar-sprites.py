"""Sprites dos mercadores do mapa mundi: carroça puxada por boi (e barco), 4 quadros de 48x30 lado a lado, virados para a direita.
O mercado negro e o contrabando têm quadros de 72x36.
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
    "laranja": ("#f0a45a", "#c9642c", "#833a1a"),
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


def bony_horse(d, x, y, frame):
    """Cavalo de ossos com crina e olho verdes; (x, y) é o canto de cima à esquerda do corpo."""
    bone, bone_d, glow = "#d8d4c0", "#8f8b78", "#6dff9a"
    s = STEP[frame]
    for lx, off in ((x + 1, s - 1), (x + 3, 1 - s), (x + 12, 1 - s), (x + 14, s - 1)):
        d.line([lx, y + 7, lx + off, y + 14], fill=bone_d)
    d.rectangle([x, y, x + 15, y + 2], fill=bone)
    for rib in range(x + 3, x + 13, 2):
        d.line([rib, y + 3, rib, y + 7], fill=bone)
    d.rectangle([x, y + 3, x + 2, y + 7], fill=bone_d)
    d.rectangle([x + 13, y + 3, x + 15, y + 7], fill=bone_d)
    d.polygon([(x + 13, y + 2), (x + 17, y - 4), (x + 19, y - 3), (x + 16, y + 3)], fill=bone)
    d.polygon([(x + 16, y - 6), (x + 20, y - 5), (x + 23, y), (x + 21, y + 1), (x + 17, y - 1)], fill=bone)
    d.point([x + 19, y - 4], fill=glow)
    d.line([x + 12, y - 1, x + 15, y - 6], fill="#2f8f55")
    d.line([x + 13, y - 1, x + 16, y - 7], fill=glow)
    d.line([x - 1, y + 1, x - 3, y + 6], fill="#2f8f55")


def guard(d, x, y, frame):
    """Guarda encapuzado de máscara branca, com lança."""
    d.line([x + 6, y - 5, x + 6, y + 13], fill="#5a4a3a")
    d.polygon([(x + 5, y - 5), (x + 6, y - 9), (x + 7, y - 5)], fill="#b8c0c4")
    d.polygon([(x + 2, y - 2), (x, y + 2), (x - 1, y + 11), (x + 5, y + 11), (x + 5, y + 2)], fill="#1d2430")
    d.line([x, y + 3, x - 1, y + 11], fill="#2f3a4a")
    d.rectangle([x + 2, y, x + 4, y + 2], fill="#e6e2d4")
    d.point([x + 3, y + 1], fill="#6dff9a")
    step = STEP[frame]
    d.point([x + step, y + 12], fill="#3a3a44")
    d.point([x + 4 - step, y + 12], fill="#3a3a44")


def black_wagon(frame):
    """Carroça do mercado negro: cofre de ferro com espinhos, correntes, caveira e lanternas verdes."""
    img = Image.new("RGBA", (72, 36))
    d = ImageDraw.Draw(img)
    bob = frame % 2
    iron, iron_l, iron_d, glow = "#2b2a33", "#4b4a58", "#191820", "#6dff9a"
    # teto em pagode com espinhos
    for x in range(12, 40, 5):
        d.polygon([(x - 1, 6 + bob), (x, 1 + bob), (x + 1, 6 + bob)], fill="#8b93a0")
    d.polygon([(6, 10 + bob), (12, 5 + bob), (38, 5 + bob), (44, 10 + bob)], fill="#3d1418")
    d.line([6, 10 + bob, 44, 10 + bob], fill="#7a2a2e")
    # cofre com rebites
    d.rectangle([9, 11 + bob, 41, 26 + bob], fill=iron)
    d.line([9, 11 + bob, 41, 11 + bob], fill=iron_l)
    d.rectangle([9, 24 + bob, 41, 26 + bob], fill=iron_d)
    for x in (10, 20, 30, 40):
        d.line([x, 12 + bob, x, 24 + bob], fill=iron_l)
        for y in (13, 18, 23):
            d.point([x, y + bob], fill="#9aa0ac")
    # janela gradeada com dois olhos
    d.rectangle([12, 14 + bob, 18, 19 + bob], fill="#07100a")
    if frame != 3:
        d.point([14, 16 + bob], fill=glow)
        d.point([16, 16 + bob], fill=glow)
    for x in (13, 15, 17):
        d.line([x, 14 + bob, x, 15 + bob], fill="#70727e")
        d.line([x, 18 + bob, x, 19 + bob], fill="#70727e")
    # caveira na porta e correntes cruzadas
    for i in range(0, 9, 2):
        d.point([21 + i, 13 + i + bob], fill="#9aa0ac")
        d.point([29 - i, 13 + i + bob], fill="#9aa0ac")
    d.rectangle([23, 15 + bob, 27, 18 + bob], fill="#e6e2d4")
    d.rectangle([24, 19 + bob, 26, 20 + bob], fill="#e6e2d4")
    d.point([24, 17 + bob], fill=iron_d)
    d.point([26, 17 + bob], fill=iron_d)
    # selos de papel
    for x in (33, 37):
        d.rectangle([x, 13 + bob, x + 2, 20 + bob], fill="#d9cfa8")
        d.line([x + 1, 14 + bob, x + 1, 19 + bob], fill="#8c1f1f")
    # espinhos nas pontas
    d.polygon([(42, 20 + bob), (46, 22 + bob), (42, 24 + bob)], fill="#8b93a0")
    d.polygon([(8, 20 + bob), (4, 22 + bob), (8, 24 + bob)], fill="#8b93a0")
    # lanternas verdes
    for x in (6, 43):
        d.line([x, 10 + bob, x, 12 + bob], fill="#70727e")
        d.rectangle([x - 1, 13 + bob, x + 1, 16 + bob], fill=glow)
        d.point([x, 14 + bob], fill="#e9fff0")
    d.line([42, 26 + bob, 47, 22], fill="#70727e")
    bony_horse(d, 46, 18, frame)
    for cx in (15, 34):
        d.ellipse([cx - 5, 24, cx + 5, 34], fill=iron_d)
        d.ellipse([cx - 4, 25, cx + 4, 33], outline="#70727e")
        if frame % 2:
            d.line([cx - 3, 26, cx + 3, 32], fill="#70727e")
            d.line([cx - 3, 32, cx + 3, 26], fill="#70727e")
        else:
            d.line([cx - 4, 29, cx + 4, 29], fill="#70727e")
            d.line([cx, 25, cx, 33], fill="#70727e")
        d.point([cx, 29], fill=glow)
    guard(d, 23, 21, frame)
    return outline(img)


def ghost_boat(frame):
    """Barco do contrabando: casco negro remendado, velas rasgadas, lanternas de fogo-fátuo e um barqueiro sem rosto."""
    img = Image.new("RGBA", (72, 36))
    d = ImageDraw.Draw(img)
    up = [0, 0, 1, 1][frame]
    hull, hull_l, hull_d, sail, sail_d, glow = "#2a2430", "#4a4056", "#17131c", "#4b4358", "#2f2939", "#b99bff"
    # mastros e vergas
    for x in (26, 45):
        d.line([x, 2 + up, x, 24 + up], fill="#3a2c26", width=2)
    d.line([16, 4 + up, 37, 4 + up], fill="#3a2c26")
    d.line([38, 7 + up, 55, 7 + up], fill="#3a2c26")
    # velas rasgadas, a barra de baixo balança com o vento
    s = STEP[frame] - 1
    d.polygon([(17, 5 + up), (36, 5 + up), (37, 15 + up), (33 + s, 19 + up), (30, 14 + up), (26 + s, 20 + up), (22, 15 + up), (18 + s, 19 + up), (16, 13 + up)], fill=sail)
    d.polygon([(39, 8 + up), (54, 8 + up), (55, 15 + up), (51 + s, 19 + up), (48, 15 + up), (44 + s, 20 + up), (40, 15 + up)], fill=sail)
    d.line([17, 6 + up, 16, 13 + up], fill=sail_d, width=2)
    d.line([39, 9 + up, 40, 14 + up], fill=sail_d, width=2)
    # caveira pintada na vela maior e furos
    d.rectangle([24, 8 + up, 29, 11 + up], fill="#cfc8da")
    d.rectangle([25, 12 + up, 28, 13 + up], fill="#cfc8da")
    d.point([25, 10 + up], fill=hull_d)
    d.point([28, 10 + up], fill=hull_d)
    d.rectangle([49, 11 + up, 50, 12 + up], fill=(0, 0, 0, 0))
    # carga coberta por lona e barris
    d.polygon([(30, 25 + up), (32, 20 + up), (41, 20 + up), (43, 25 + up)], fill="#4a4a3a")
    d.line([34, 20 + up, 33, 25 + up], fill="#6b6b52")
    d.line([39, 20 + up, 40, 25 + up], fill="#6b6b52")
    d.rectangle([48, 21 + up, 51, 25 + up], fill="#6a4a30")
    d.line([48, 23 + up, 51, 23 + up], fill="#9aa0ac")
    # barqueiro encapuzado com o remo comprido
    d.line([8, 11 + up, 15 + s, 33], fill="#6a5140")
    d.polygon([(12, 13 + up), (9, 17 + up), (8, 25 + up), (16, 25 + up), (15, 17 + up)], fill="#15121b")
    d.line([9, 17 + up, 8, 25 + up], fill="#3a3148")
    d.rectangle([11, 15 + up, 13, 17 + up], fill="#07060a")
    if frame != 3:
        d.point([11, 16 + up], fill=glow)
        d.point([13, 16 + up], fill=glow)
    # casco com proa alta, remendos e pregos
    d.polygon([(2, 20 + up), (6, 25 + up), (58, 25 + up), (66, 15 + up), (69, 14 + up), (62, 27 + up), (56, 32 + up), (10, 32 + up)], fill=hull)
    d.line([6, 25 + up, 58, 25 + up], fill=hull_l)
    d.line([58, 25 + up, 66, 15 + up], fill=hull_l)
    d.line([8, 29 + up, 59, 29 + up], fill=hull_d)
    for x, y in ((18, 26), (38, 28), (52, 26)):
        d.rectangle([x, y + up, x + 5, y + 2 + up], fill="#5a4636")
        d.point([x, y + up], fill="#9aa0ac")
        d.point([x + 5, y + up], fill="#9aa0ac")
    # lanternas de fogo-fátuo na proa e na popa
    for x, y in ((66, 17), (4, 14)):
        d.line([x, y + up, x, y + 1 + up], fill="#70727e")
        d.rectangle([x - 1, y + 2 + up, x + 1, y + 5 + up], fill=glow)
        d.point([x, y + 3 + up], fill="#f4eeff")
    d.line([4, 19 + up, 4, 21 + up], fill="#70727e")
    img = outline(img)
    d = ImageDraw.Draw(img)
    for x in range((frame * 2) % 6 - 2, 72, 6):
        d.line([max(0, x), 34, min(71, x + 2), 34], fill="#9d8fd0")
    return img


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, draw, color in [(c, cart, c) for c in ("vermelho", "verde", "dourado", "azul")] + [("barco", boat, "roxo"), ("barco-leste", boat, "laranja")]:
        sheet = Image.new("RGBA", (W * FRAMES, H))
        for frame in range(FRAMES):
            sheet.paste(draw(color, frame), (W * frame, 0))
        sheet.save(OUT / f"{name}.png")
    for name, draw in (("mercado-negro", black_wagon), ("contrabando", ghost_boat)):
        sheet = Image.new("RGBA", (72 * FRAMES, 36))
        for frame in range(FRAMES):
            sheet.paste(draw(frame), (72 * frame, 0))
        sheet.save(OUT / f"{name}.png")


if __name__ == "__main__":
    main()
