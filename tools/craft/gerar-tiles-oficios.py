# Tiles de CAÇA e PESCA (34px, camada objeto, fundo transparente) + pergaminhos perdidos,
# e sprites de itens (40px exportados em 80px) de bentos, pergaminhos, armas, armaduras e materiais de ofício.
# Mesmo estilo dos tiles de coleta: contorno escuro, sombra no chão, selo de rank no canto inferior direito.
# Uso: python3 -I gen_fauna.py <oficios.json> <pasta saída>
from PIL import Image, ImageDraw
import json, math, os, random, sys, unicodedata, re

dados = json.load(open(sys.argv[1], encoding="utf-8"))
OUT = sys.argv[2]
os.makedirs(f"{OUT}/tiles", exist_ok=True); os.makedirs(f"{OUT}/itens", exist_ok=True)
RANKC = {'E': (150,150,150), 'D': (70,170,80), 'C': (60,130,220), 'B': (150,80,210), 'A': (240,150,40), 'S': (220,50,50), 'SS': (240,110,190)}
RI = {r: i for i, r in enumerate(['E','D','C','B','A','S','SS'])}

def slug(t):
    t = unicodedata.normalize("NFD", str(t)); t = "".join(c for c in t if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")

def mul(c, k): return tuple(max(0, min(255, int(v * k))) for v in c[:3])
def mix(a, b, t): return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))

class Px:
    """Tela de pixel art: desenha partes com cor, depois aplica luz de cima/esquerda e contorno."""
    def __init__(self, n):
        self.n = n; self.img = Image.new("RGBA", (n, n), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.img)
    def ell(self, x0, y0, x1, y1, c): self.d.ellipse([x0, y0, x1, y1], fill=c + (255,))
    def rect(self, x0, y0, x1, y1, c): self.d.rectangle([x0, y0, x1, y1], fill=c + (255,))
    def poly(self, pts, c): self.d.polygon(pts, fill=c + (255,))
    def line(self, pts, c, w=1): self.d.line(pts, fill=c + (255,), width=w)
    def px(self, x, y, c):
        if 0 <= x < self.n and 0 <= y < self.n: self.img.putpixel((int(x), int(y)), c + (255,))
    def shade(self):
        p = self.img.load(); n = self.n
        for y in range(n):
            for x in range(n):
                r, g, b, a = p[x, y]
                if a < 200: continue
                up = y > 0 and p[x, y - 1][3] < 200
                down = y < n - 1 and p[x, y + 1][3] < 200
                if up: p[x, y] = mul((r, g, b), 1.28) + (a,)
                elif down: p[x, y] = mul((r, g, b), .72) + (a,)
    def outline(self, col=(24, 20, 26)):
        src = self.img.copy(); s = src.load(); p = self.img.load(); n = self.n
        for y in range(n):
            for x in range(n):
                if s[x, y][3] > 0: continue
                if any(0 <= x + dx < n and 0 <= y + dy < n and s[x + dx, y + dy][3] >= 200 for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                    p[x, y] = col + (255,)
    def under(self, layer):  # coloca uma camada (sombra/aura) por baixo
        base = layer.copy(); base.alpha_composite(self.img); self.img = base; self.d = ImageDraw.Draw(self.img)
    def badge(self, rank):
        n = self.n; c = RANKC[rank]; x0, y0 = n - 7, n - 7
        self.rect(x0, y0, x0 + 5, y0 + 5, (20, 18, 24)); self.rect(x0 + 1, y0 + 1, x0 + 4, y0 + 4, c)
        for x in range(x0 + 1, x0 + 5): self.px(x, y0 + 1, mul(c, 1.35))
        if rank == 'SS': self.rect(x0 + 2, y0 + 2, x0 + 3, y0 + 3, (255, 240, 250))
    def sparkle(self, x, y, c=(255, 255, 240), big=False):
        for dx, dy in ((0,0),(1,0),(-1,0),(0,1),(0,-1)) + (((2,0),(-2,0),(0,2),(0,-2)) if big else ()):
            self.px(x + dx, y + dy, c if (dx, dy) == (0, 0) else mul(c, .85))
    def save(self, path, scale=1):
        im = self.img if scale == 1 else self.img.resize((self.n * scale, self.n * scale), Image.NEAREST)
        im.save(path)

def ground_shadow(n, cx, cy, rx, ry, alpha=95):
    l = Image.new("RGBA", (n, n), (0, 0, 0, 0)); ImageDraw.Draw(l).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(0, 0, 0, alpha)); return l
def aura_layer(n, cx, cy, r, col, alpha):
    l = Image.new("RGBA", (n, n), (0, 0, 0, 0)); p = l.load()
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - cx, y - cy)
            if d < r: p[x, y] = col + (int(alpha * (1 - d / r)),)
    return l

# ------------------------------------------------------------------ cores
NOME_COR = [("salmao", (226,124,100)), ("truta", (150,156,110)), ("pirarucu", (150,84,60)), ("carpa", (210,140,60)), ("bagre", (112,100,78)), ("peixegato", (100,92,74)), ("tilapia", (130,140,120)), ("piranha", (190,60,50)), ("cascudo", (90,84,70)), ("esturjao", (96,104,90)), ("cavala", (70,110,170)), ("sardinha", (190,200,210)), ("tainha", (150,160,170)), ("koi", (240,120,60)), ("celacanto", (60,70,110)), ("carmesim", (190,40,50)), ("rubr", (180,50,50)), ("vermelh", (190,60,50)), ("rubra", (180,50,50)), ("negr", (52,48,58)),
            ("obsidiana", (40,36,50)), ("noturna", (50,46,64)), ("cinz", (128,128,134)), ("prata", (190,196,206)), ("ferro", (120,126,138)),
            ("dourad", (220,180,70)), ("sol", (232,180,70)), ("real", (210,170,80)), ("imperial", (200,160,70)), ("amarel", (220,190,80)),
            ("marrom", (130,90,56)), ("musg", (96,130,70)), ("verde", (80,150,70)), ("azul", (70,120,200)), ("celest", (130,170,230)),
            ("cristal", (170,220,240)), ("areia", (214,186,130)), ("duna", (214,186,130)), ("pedra", (140,130,118)), ("rocha", (130,122,112)),
            ("tempestade", (90,110,150)), ("trov", (110,140,200)), ("rai", (120,160,220)), ("lama", (110,96,70)),
            ("abiss", (40,60,100)), ("branc", (230,230,224)), ("clar", (210,200,180))]
REG_COR = {"fogo": (140,96,60), "agua": (96,130,150), "ventos": (200,168,110), "relampago": (120,124,140), "pedra": (160,120,80)}
ARQ_COR = {"coelho": (170,150,130), "roedor": (130,110,90), "ave": (180,160,130), "coruja": (140,104,70), "rapina": (110,86,66),
           "ave-grande": (90,80,74), "sapo": (90,150,70), "tartaruga": (100,120,70), "lobo": (128,124,120), "felino": (200,150,80),
           "urso": (110,76,50), "cervo": (170,120,70), "cabra": (200,190,170), "javali": (100,80,66), "serpente": (100,130,70),
           "lagarto": (120,140,80), "escorpiao": (60,50,44), "inseto": (70,80,60), "caranguejo": (190,90,60), "concha": (70,74,90),
           "polvo": (180,90,110), "peixe": (130,160,190), "tubarao": (120,130,146), "raia": (90,110,140), "foca": (120,116,110),
           "baleia": (70,90,120), "verme": (170,140,110), "colosso": (130,120,110)}
def cor_de(nome, arq, regiao):
    n = slug(nome).replace("-", "")
    for chave, c in NOME_COR:
        if chave in n: return c
    return mix(ARQ_COR.get(arq, (130,120,110)), REG_COR.get(regiao, (130,120,110)), .3)

# ------------------------------------------------------------------ desenhos (34px, olhando para a direita)
def olho(c, x, y, cor=(250,240,200)): c.px(x, y, (20, 16, 20)); c.px(x - 1, y, cor) if False else None
def quad(c, col, L=16, H=8, leg=5, head=5, neck=1, tail="curta", x0=7, base=27, extra=None):
    dark = mul(col, .7)
    yb = base - leg - H  # topo do corpo
    for lx in (x0 + 2, x0 + L - 4):  # patas de trás (escuras)
        c.rect(lx + 1, base - leg - 1, lx + 2, base, dark)
    c.ell(x0, yb, x0 + L, yb + H, col)
    for lx in (x0 + 1, x0 + L - 5):
        c.rect(lx, base - leg - 1, lx + 1, base, col)
    hx = x0 + L - 2; hy = yb - neck - head // 2
    c.ell(hx, hy, hx + head + 1, hy + head, col)
    c.poly([(hx + head, hy + head // 2), (hx + head + 3, hy + head // 2 + 1), (hx + head, hy + head - 1)], col)  # focinho
    c.px(hx + head - 1, hy + 1, (20, 16, 20))
    if tail == "curta": c.line([(x0, yb + 2), (x0 - 2, yb + 1)], col, 2)
    elif tail == "longa": c.line([(x0, yb + 3), (x0 - 4, yb + 1), (x0 - 5, yb - 2)], col, 2)
    elif tail == "fofa": c.ell(x0 - 4, yb - 1, x0 + 1, yb + 4, mul(col, 1.1))
    elif tail == "lagarto": c.line([(x0, yb + H - 2), (x0 - 4, yb + H), (x0 - 6, base - 1)], col, 2)
    if extra: extra(c, hx, hy, yb, col)
    return hx, hy, yb

def chifres_cervo(c, hx, hy, yb, col):
    ac = (220, 200, 160)
    c.line([(hx + 2, hy), (hx + 1, hy - 4), (hx - 1, hy - 6)], ac); c.line([(hx + 1, hy - 3), (hx + 3, hy - 6)], ac)
    c.line([(hx + 4, hy), (hx + 5, hy - 4), (hx + 7, hy - 6)], ac)
def chifres_cabra(c, hx, hy, yb, col):
    c.line([(hx + 2, hy), (hx, hy - 3), (hx - 2, hy - 2), (hx - 2, hy)], (90, 80, 70))
def presas(c, hx, hy, yb, col):
    c.px(hx + 6, hy + 4, (240, 236, 220)); c.px(hx + 7, hy + 3, (240, 236, 220))
    for x in range(hx - 8, hx): c.px(x, yb - 1 if x % 2 else yb, mul(col, .6))  # crina
def orelhas_lobo(c, hx, hy, yb, col):
    c.poly([(hx + 1, hy + 1), (hx + 2, hy - 3), (hx + 3, hy + 1)], col)
def orelhas_coelho(c, hx, hy, yb, col):
    c.rect(hx + 1, hy - 6, hx + 2, hy, col); c.rect(hx + 3, hy - 5, hx + 4, hy, mul(col, .9)); c.px(hx + 1, hy - 5, (230, 170, 170))
def juba(c, hx, hy, yb, col):
    c.ell(hx - 2, hy - 2, hx + 5, hy + 7, mul(col, .75))
    c.ell(hx, hy, hx + 6, hy + 5, col); c.px(hx + 4, hy + 1, (20, 16, 20))
def corcova(c, hx, hy, yb, col):
    c.ell(hx - 7, yb - 2, hx - 1, yb + 4, col)

def d_lobo(c, col):   quad(c, col, L=15, H=7, leg=6, head=5, tail="fofa", extra=orelhas_lobo)
def d_felino(c, col):
    quad(c, col, L=16, H=7, leg=5, head=5, tail="longa", extra=orelhas_lobo)
    for x in range(10, 20, 3): c.px(x, 15, mul(col, .55)); c.px(x + 1, 16, mul(col, .55))
def d_leao(c, col):   quad(c, col, L=16, H=8, leg=5, head=5, tail="longa", extra=juba)
def d_urso(c, col):   quad(c, col, L=17, H=10, leg=4, head=6, tail="curta", x0=6, extra=corcova)
def d_javali(c, col): quad(c, col, L=16, H=9, leg=4, head=6, tail="curta", extra=presas)
def d_cervo(c, col):  quad(c, col, L=14, H=7, leg=7, head=4, neck=3, tail="curta", x0=8, extra=chifres_cervo)
def d_cabra(c, col):
    quad(c, col, L=14, H=7, leg=6, head=4, neck=2, tail="curta", x0=8, extra=chifres_cabra); c.px(25, 15, mul(col, .6))
def d_coelho(c, col):
    c.ell(9, 15, 22, 27, col); c.ell(19, 11, 26, 18, col); orelhas_coelho(c, 20, 11, 0, col); c.px(24, 13, (20,16,20))
    c.ell(6, 19, 10, 23, mul(col, 1.15)); c.rect(20, 25, 23, 27, mul(col, .85))
def d_roedor(c, col):
    c.ell(9, 18, 22, 27, col); c.ell(19, 17, 26, 23, col); c.px(24, 19, (20,16,20)); c.ell(19, 15, 21, 18, mul(col, .9))
    c.line([(9, 24), (5, 22), (3, 18)], mul(col, .9), 1); c.px(26, 21, (240,180,180))
def d_ave(c, col):
    c.line([(16, 24), (16, 28)], (200,150,60)); c.line([(19, 24), (19, 28)], (200,150,60))
    c.ell(9, 15, 24, 25, col); c.ell(20, 9, 27, 16, col); c.poly([(27, 12), (31, 13), (27, 14)], (230,170,60))
    c.px(24, 11, (20,16,20)); c.poly([(9, 18), (4, 15), (9, 22)], mul(col, .8)); c.ell(11, 17, 20, 23, mul(col, .82))
def d_coruja(c, col):
    c.ell(10, 9, 24, 28, col); c.poly([(11, 10), (12, 6), (15, 10)], col); c.poly([(19, 10), (22, 6), (23, 10)], col)
    for ex in (13, 19): c.ell(ex - 1, 12, ex + 3, 16, (240, 220, 140)); c.px(ex + 1, 14, (20,16,20))
    c.poly([(16, 16), (18, 16), (17, 19)], (220,160,60)); c.ell(12, 19, 22, 27, mul(col, 1.15))
    c.line([(14, 28), (14, 30)], (200,150,60)); c.line([(19, 28), (19, 30)], (200,150,60))
def d_rapina(c, col):
    c.poly([(16, 15), (2, 8), (5, 14), (2, 17), (14, 21)], mul(col, .85)); c.poly([(18, 15), (32, 8), (29, 14), (32, 17), (20, 21)], mul(col, .85))
    c.ell(12, 12, 22, 25, col); c.ell(14, 6, 21, 13, (230, 226, 216)); c.poly([(20, 9), (24, 11), (20, 12)], (230,180,60))
    c.px(19, 9, (20,16,20)); c.poly([(13, 24), (17, 30), (21, 24)], mul(col, .8))
def d_ave_grande(c, col):
    c.line([(15, 22), (14, 30)], (150,120,90), 2); c.line([(19, 22), (21, 30)], (150,120,90), 2)
    c.ell(7, 13, 23, 24, col); c.line([(21, 15), (23, 8), (24, 4)], mul(col, .9), 2); c.ell(22, 2, 27, 7, mul(col, .9))
    c.poly([(27, 4), (30, 5), (27, 6)], (220,170,80)); c.px(25, 4, (20,16,20))
def d_sapo(c, col):
    c.ell(8, 17, 26, 28, col); c.ell(11, 13, 17, 19, col); c.ell(18, 13, 24, 19, col)
    c.px(14, 15, (20,16,20)); c.px(21, 15, (20,16,20)); c.ell(11, 21, 23, 27, mul(col, 1.25)); c.ell(5, 24, 11, 29, col); c.ell(23, 24, 29, 29, col)
def d_tartaruga(c, col):
    c.ell(22, 18, 29, 24, (130,140,90)); c.px(27, 20, (20,16,20))
    for lx in (9, 21): c.rect(lx, 24, lx + 2, 27, (120,130,80))
    c.ell(6, 12, 25, 27, col); c.d.arc([6, 12, 25, 27], 180, 360, fill=mul(col, .6) + (255,))
    for (x, y) in ((11, 16), (16, 14), (20, 17), (14, 20)): c.ell(x, y, x + 3, y + 3, mul(col, 1.25))
def d_serpente(c, col):
    pts = [(4, 26), (8, 22), (13, 26), (18, 22), (22, 24), (24, 18), (21, 13), (24, 9)]
    c.line(pts, col, 4); c.ell(22, 6, 29, 11, col); c.px(26, 7, (240, 220, 60)); c.line([(29, 9), (31, 10)], (220,60,60))
    for x, y in pts[1:6:2]: c.px(x, y, mul(col, 1.4))
def d_lagarto(c, col):
    quad(c, col, L=16, H=5, leg=3, head=5, tail="lagarto", x0=9)
    for x in range(11, 24, 3): c.px(x, 18, mul(col, .6))
def d_escorpiao(c, col):
    c.ell(9, 19, 22, 26, col)
    for i, x in enumerate(range(10, 21, 3)): c.line([(x, 25), (x - 2, 29)], mul(col, .8))
    c.line([(10, 21), (6, 17), (5, 11), (9, 8)], col, 3); c.poly([(9, 7), (13, 8), (10, 11)], (200, 60, 60))
    c.line([(22, 21), (26, 18)], col, 2); c.ell(25, 14, 31, 19, col); c.px(28, 16, mul(col, .5))
def d_inseto(c, col):
    for y in (17, 21, 25): c.line([(8, y), (26, y + 1)], mul(col, .7))
    c.ell(9, 13, 25, 28, col); c.line([(17, 14), (17, 27)], mul(col, .55)); c.ell(14, 9, 20, 15, mul(col, .8))
    c.line([(15, 10), (12, 5)], mul(col, .6)); c.line([(19, 10), (22, 5)], mul(col, .6)); c.ell(12, 16, 15, 19, mul(col, 1.5))
def d_caranguejo(c, col):
    for x in (8, 11, 22, 25): c.line([(x, 22), (x + (-3 if x < 17 else 3), 27)], mul(col, .8))
    c.ell(8, 15, 26, 26, col); c.ell(3, 10, 10, 16, col); c.ell(24, 10, 31, 16, col)
    c.px(14, 16, (20,16,20)); c.px(20, 16, (20,16,20)); c.ell(11, 17, 17, 21, mul(col, 1.25))
def d_concha(c, col):
    c.ell(7, 14, 27, 27, col); c.ell(9, 16, 25, 22, mul(col, 1.3))
    for x in range(10, 25, 3): c.line([(17, 26), (x, 15)], mul(col, .7))
def d_polvo(c, col):
    for i, x in enumerate(range(7, 28, 4)): c.line([(x + 1, 20), (x - 1, 25), (x + 1, 29)], col, 2)
    c.ell(9, 6, 25, 22, col); c.px(14, 15, (240,230,200)); c.px(20, 15, (240,230,200)); c.px(14, 16, (20,16,20)); c.px(20, 16, (20,16,20))
    c.ell(13, 8, 17, 11, mul(col, 1.3))
def d_peixe(c, col, fin=False):
    c.poly([(7, 18), (2, 12), (2, 24)], mul(col, .85)); c.ell(5, 12, 27, 24, col)
    c.poly([(12, 13), (17, 7 if fin else 10), (20, 13)], mul(col, .85)); c.px(23, 16, (20,16,20)); c.px(22, 16, (240,240,240))
    c.ell(8, 18, 24, 23, mul(col, 1.25)); c.line([(20, 14), (20, 21)], mul(col, .7))
def d_tubarao(c, col):
    c.poly([(6, 18), (1, 9), (3, 18), (1, 26)], mul(col, .85)); c.ell(4, 13, 30, 23, col); c.poly([(13, 14), (17, 5), (20, 14)], mul(col, .85))
    c.ell(8, 18, 28, 23, (230, 230, 226)); c.px(25, 16, (20,16,20)); c.line([(23, 20), (27, 20)], (60,40,40))
def d_raia(c, col):
    c.poly([(17, 7), (31, 17), (17, 24), (3, 17)], col); c.line([(17, 24), (15, 31)], mul(col, .7), 1)
    c.px(14, 13, (20,16,20)); c.px(20, 13, (20,16,20)); c.ell(13, 15, 21, 19, mul(col, 1.3))
def d_foca(c, col):
    c.ell(4, 16, 26, 27, col); c.ell(20, 11, 29, 20, col); c.px(26, 14, (20,16,20)); c.px(28, 16, (40,30,30))
    c.poly([(6, 22), (1, 19), (2, 26)], mul(col, .8)); c.ell(14, 23, 19, 28, mul(col, .8)); c.ell(8, 20, 22, 26, mul(col, 1.15))
def d_baleia(c, col):
    c.rect(1, 25, 32, 29, (70,130,180)); c.line([(2, 25), (31, 25)], (180,220,240))
    c.ell(3, 12, 27, 27, col); c.poly([(5, 17), (0, 10), (6, 14), (3, 6)], col); c.ell(8, 20, 26, 26, mul(col, 1.3))
    c.px(23, 18, (20,16,20)); c.line([(20, 10), (19, 6)], (200,230,250)); c.line([(20, 10), (22, 6)], (200,230,250))
def d_verme(c, col):
    c.ell(2, 24, 32, 31, (120,100,70))
    for i in range(7):
        a = math.pi * (1 - i / 6); x = 17 - math.cos(a) * 11; y = 27 - math.sin(a) * 16
        c.ell(x - 4, y - 4, x + 4, y + 4, col if i % 2 else mul(col, .85))
    c.ell(22, 18, 31, 27, mul(col, .7)); c.ell(24, 20, 29, 25, (90, 30, 40))
    for x, y in ((24, 20), (28, 21), (25, 24)): c.px(x, y, (240,236,220))
def d_colosso(c, col):
    c.rect(10, 22, 14, 30, mul(col, .85)); c.rect(19, 22, 23, 30, mul(col, .85))
    c.poly([(8, 10), (25, 10), (27, 23), (6, 23)], col); c.rect(12, 4, 21, 11, col)
    c.px(14, 7, (250, 200, 80)); c.px(19, 7, (250, 200, 80)); c.rect(3, 11, 7, 22, mul(col, .9)); c.rect(26, 11, 30, 22, mul(col, .9))
    for x, y in ((11, 14), (17, 17), (21, 13)): c.line([(x, y), (x + 3, y + 2)], mul(col, .55))

# ---- neve (20/12): mamute, boi-lanudo e detalhes próprios dos bichos de frio
def d_mamute(c, col):
    hx, hy, yb = quad(c, col, L=18, H=11, leg=5, head=7, tail="curta", x0=5, extra=corcova)
    c.line([(hx + 6, hy + 5), (hx + 7, hy + 9), (hx + 6, hy + 12)], mul(col, .9), 2)  # tromba
    c.line([(hx + 4, hy + 7), (hx + 8, hy + 9), (hx + 10, hy + 7)], (240, 232, 210), 1)  # presas curvas
    for x in range(7, 22, 2): c.px(x, yb + 11, mul(col, .7))  # franja de pelo
def d_boi(c, col):
    hx, hy, yb = quad(c, col, L=16, H=10, leg=4, head=5, tail="curta", x0=6, extra=corcova)
    c.line([(hx, hy + 1), (hx - 1, hy + 4), (hx + 1, hy + 5)], (230, 220, 200)); c.line([(hx + 5, hy + 1), (hx + 7, hy + 4), (hx + 5, hy + 5)], (230, 220, 200))
    for x in range(7, 22, 2): c.line([(x, yb + 9), (x, yb + 12)], mul(col, .75))  # saia de lã
NEVE_COR = {"lebre-das-neves": (236, 238, 242), "perdiz-branca": (232, 232, 226), "lemingue-cinzento": (140, 130, 120), "arminho-de-gelo": (240, 240, 236),
            "raposa-polar": (232, 236, 242), "foca-de-gelo-fino": (170, 176, 184), "coruja-nival": (240, 240, 236), "cabra-lanosa-dos-picos": (238, 234, 222),
            "lobo-da-nevasca": (214, 222, 232), "rena-da-tundra": (184, 168, 146), "boi-lanudo": (96, 70, 52), "glutao-das-geleiras": (84, 62, 48),
            "urso-branco-da-banquisa": (240, 236, 222), "leopardo-das-neves": (210, 210, 204), "morsa-presa-longa": (150, 110, 90), "alce-de-gelo": (92, 70, 56),
            "mamute-da-geada": (130, 92, 64), "tigre-da-nevasca": (238, 238, 234), "aguia-rei-glacial": (120, 150, 190), "lobo-branco-anciao": (244, 244, 240),
            "urso-tita-da-geleira-eterna": (200, 226, 244), "verme-de-gelo-ancestral": (170, 214, 240), "lobo-aurora": (130, 230, 200)}
def neve_detalhe(c, a, col):
    i = a["id"]
    if i == "arminho-de-gelo": c.line([(9, 24), (5, 22), (3, 18)], (30, 26, 30), 1)  # ponta da cauda preta
    elif i in ("leopardo-das-neves",):
        for x, y in ((11, 15), (15, 17), (19, 15), (13, 19), (17, 20)): c.px(x, y, (70, 70, 76))
    elif i == "tigre-da-nevasca":
        for x in range(10, 22, 3): c.line([(x, 14), (x + 1, 19)], (70, 70, 80))
    elif i == "alce-de-gelo":  # galhada larga em pá, com geada
        c.rect(18, 2, 30, 4, (226, 214, 180)); c.line([(19, 1), (19, 2)], (226, 214, 180)); c.line([(29, 1), (29, 2)], (226, 214, 180))
        for x in (21, 24, 27): c.px(x, 2, (240, 250, 255))
    elif i == "morsa-presa-longa": c.line([(26, 18), (26, 23)], (240, 236, 220)); c.line([(28, 18), (28, 22)], (240, 236, 220))
    elif i == "lobo-aurora":
        for x, y, k in ((10, 14, (250, 120, 220)), (14, 13, (120, 200, 255)), (18, 14, (160, 255, 170))): c.px(x, y, k); c.px(x + 1, y, k)
    elif i == "verme-de-gelo-ancestral":
        for x, y in ((9, 15), (13, 11), (20, 12)): c.px(x, y, (250, 255, 255))
def monte_de_neve(n=34):
    l = Image.new("RGBA", (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(l)
    d.ellipse([3, 25, 31, 33], fill=(150, 176, 206, 255)); d.ellipse([4, 24, 30, 31], fill=(236, 244, 252, 255)); d.ellipse([9, 25, 19, 28], fill=(255, 255, 255, 255))
    return l

# ---- territórios errantes (21/12): elefante, cores por bicho, detalhes e chão de cada território
def d_elefante(c, col):
    hx, hy, yb = quad(c, col, L=18, H=11, leg=6, head=7, tail="curta", x0=5)
    c.ell(hx - 3, hy - 1, hx + 3, hy + 8, mul(col, .85))  # orelha grande
    c.line([(hx + 6, hy + 5), (hx + 8, hy + 9), (hx + 7, hy + 13)], mul(col, .9), 2)  # tromba
    c.line([(hx + 5, hy + 7), (hx + 9, hy + 10), (hx + 11, hy + 9)], (244, 238, 220), 1)  # presas
ERR_COR = {"tanuki-do-degelo": (124, 100, 76), "lebre-parda-do-degelo": (150, 124, 94), "marta-do-pinhal": (112, 74, 44), "galo-silvestre-do-degelo": (44, 42, 52),
           "cervo-sika-do-degelo": (150, 96, 58), "lince-do-degelo": (176, 150, 118), "urso-pardo-saqueador": (104, 70, 44), "javali-de-lama-gelada": (98, 92, 88),
           "lobo-sombra-do-degelo": (70, 70, 80), "cervo-espirito-do-degelo": (226, 240, 250),
           "lontra-ladra-do-vale": (96, 68, 48), "sapo-cururu-do-vale": (140, 122, 70), "garca-cinzenta-dos-vaus": (170, 174, 182), "tartaruga-mordedora-do-vau": (84, 88, 60),
           "mamushi-do-vale": (140, 110, 80), "cao-selvagem-dos-foragidos": (178, 130, 76), "crocodilo-do-vau": (78, 96, 60), "corvo-gigante-ladrao": (40, 38, 48),
           "urso-da-lua-crescente": (36, 34, 40), "salamandra-gigante-ancestral": (100, 86, 70),
           "galinha-d-angola-selvagem": (84, 88, 100), "rato-saltador-da-savana": (196, 160, 110), "gazela-de-poeira": (200, 150, 96), "chacal-da-poeira": (176, 128, 80),
           "javali-verrugoso": (120, 100, 84), "mamba-cinza-da-savana": (140, 140, 128), "bufalo-negro-dos-nomades": (48, 44, 46), "guepardo-da-poeira": (220, 176, 100),
           "leao-de-juba-negra-dos-sem-cla": (206, 160, 96), "elefante-anciao-da-savana": (138, 134, 130)}
def errante_detalhe(c, a, col):
    i = a["id"]; esc = (30, 26, 30)
    if i == "tanuki-do-degelo":  # máscara escura e cauda listrada
        c.rect(19, 12, 24, 14, esc); c.px(23, 13, (240, 230, 200))
        for x in (3, 5): c.line([(x, 14), (x, 18)], esc)
    elif i == "lebre-parda-do-degelo":
        for x, y in ((12, 18), (15, 21)): c.px(x, y, (236, 238, 242)); c.px(x + 1, y, (236, 238, 242))  # resto do pelo branco
    elif i == "marta-do-pinhal": c.ell(21, 20, 24, 23, (230, 190, 80))  # peito amarelo
    elif i == "galo-silvestre-do-degelo":
        c.rect(22, 9, 24, 10, (220, 40, 40))  # sobrancelha vermelha
        for x in (3, 5, 7): c.line([(9, 18), (x, 12)], mul(col, 1.3))  # cauda em lira
    elif i == "cervo-sika-do-degelo":
        for x, y in ((11, 15), (14, 14), (17, 15), (13, 17)): c.px(x, y, (246, 240, 226))
    elif i == "gazela-de-poeira": c.line([(10, 18), (20, 18)], (70, 50, 40))
    elif i == "lince-do-degelo": c.px(24, 7, esc); c.px(25, 8, esc)  # pincel da orelha
    elif i == "javali-de-lama-gelada":
        for x, y in ((10, 14), (14, 13), (18, 15)): c.px(x, y, (214, 232, 244))  # lama congelada
    elif i == "lobo-sombra-do-degelo": c.px(24, 13, (240, 60, 60))  # olho vermelho
    elif i == "cervo-espirito-do-degelo":
        for x, y in ((23, 3), (26, 2), (21, 4), (28, 5)): c.px(x, y, (160, 220, 255))  # galhada de gelo
    elif i == "mamushi-do-vale":
        for x, y in ((8, 22), (13, 26), (18, 22), (22, 24)): c.px(x, y, (70, 50, 40))
    elif i == "cao-selvagem-dos-foragidos": c.rect(21, 15, 24, 16, (150, 40, 40))  # restos de coleira vermelha
    elif i == "corvo-gigante-ladrao":  # cabeça preta, bico escuro e uma kunai roubada
        c.ell(14, 6, 21, 13, col); c.poly([(20, 8), (25, 10), (20, 12)], (70, 70, 80)); c.px(18, 9, (230, 200, 60))
        c.line([(22, 12), (27, 15)], (200, 206, 216)); c.px(28, 16, (150, 40, 40))
    elif i == "urso-da-lua-crescente": c.d.arc([21, 15, 27, 20], 20, 160, fill=(240, 236, 220, 255))  # lua no peito
    elif i == "salamandra-gigante-ancestral":
        for x, y in ((12, 19), (16, 20), (20, 19)): c.px(x, y, mul(col, 1.4))
    elif i == "galinha-d-angola-selvagem":
        for x, y in ((12, 18), (15, 20), (18, 18), (14, 22), (19, 21)): c.px(x, y, (246, 246, 246))
        c.px(23, 9, (60, 140, 220))
    elif i == "chacal-da-poeira": c.line([(10, 13), (20, 13)], (40, 36, 40))  # dorso preto
    elif i == "javali-verrugoso": c.px(25, 15, (150, 120, 100)); c.px(27, 16, (150, 120, 100))
    elif i == "guepardo-da-poeira":
        for x, y in ((11, 15), (14, 17), (17, 15), (19, 18)): c.px(x, y, (40, 36, 40))
        c.line([(25, 14), (25, 17)], (40, 36, 40))  # lágrima preta
    elif i == "leao-de-juba-negra-dos-sem-cla": c.ell(18, 8, 26, 19, (46, 36, 34)); c.ell(21, 11, 27, 16, col); c.px(25, 12, esc); c.px(4, 12, (46, 36, 34))
    elif i == "bufalo-negro-dos-nomades": c.rect(20, 9, 26, 10, (200, 190, 170))  # chifres em capacete
def chao_errante(area, n=34):
    l = Image.new("RGBA", (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(l)
    if area == "refugio-do-degelo":  # lama com neve derretendo
        d.ellipse([4, 25, 30, 32], fill=(96, 80, 62, 255)); d.ellipse([6, 25, 16, 29], fill=(226, 236, 246, 255)); d.ellipse([20, 27, 28, 31], fill=(120, 150, 170, 255))
    elif area == "vale-dos-foragidos":  # margem de rio com capim
        d.ellipse([3, 25, 31, 32], fill=(70, 120, 70, 255)); d.ellipse([18, 27, 31, 32], fill=(70, 140, 190, 255))
        for x in (5, 8, 11): d.line([(x, 27), (x - 1, 23)], fill=(90, 150, 70, 255))
    else:  # capim seco da savana
        d.ellipse([3, 25, 31, 32], fill=(186, 150, 90, 255)); d.ellipse([8, 26, 20, 30], fill=(206, 176, 112, 255))
        for x in (4, 7, 26, 29): d.line([(x, 28), (x + 1, 22)], fill=(200, 170, 80, 255))
    return l

DES = {"lobo": d_lobo, "felino": d_felino, "urso": d_urso, "javali": d_javali, "cervo": d_cervo, "cabra": d_cabra,
       "coelho": d_coelho, "roedor": d_roedor, "ave": d_ave, "coruja": d_coruja, "rapina": d_rapina, "ave-grande": d_ave_grande,
       "sapo": d_sapo, "tartaruga": d_tartaruga, "serpente": d_serpente, "lagarto": d_lagarto, "escorpiao": d_escorpiao,
       "inseto": d_inseto, "caranguejo": d_caranguejo, "concha": d_concha, "polvo": d_polvo, "peixe": d_peixe,
       "tubarao": d_tubarao, "raia": d_raia, "foca": d_foca, "baleia": d_baleia, "verme": d_verme, "colosso": d_colosso,
       "mamute": d_mamute, "boi": d_boi, "elefante": d_elefante}

def animal_tile(a):
    c = Px(34); rank = a["rank"]; arq = a["arquetipo"]
    if "leao" in a["id"]: fn = d_leao
    else: fn = DES[arq]
    col = NEVE_COR.get(a["id"], (230, 234, 240)) if a.get("neve") else ERR_COR.get(a["id"]) or cor_de(a["nome"], arq, a["regiao"]) if a.get("errante") else cor_de(a["nome"], arq, a["regiao"])
    fn(c, col)
    if a.get("neve"): neve_detalhe(c, a, col)
    if a.get("errante"): errante_detalhe(c, a, col)
    c.shade(); c.outline()
    c.under(monte_de_neve() if a.get("neve") else chao_errante(a["areas"][0]) if a.get("errante") else ground_shadow(34, 17, 29, 12, 3))
    if RI[rank] >= 4: c.under(aura_layer(34, 17, 17, 16, mul(RANKC[rank], 1.1), 60 + 15 * (RI[rank] - 4)))
    if RI[rank] >= 4:
        random.seed(a["id"])
        for _ in range(RI[rank] - 3): c.sparkle(random.randint(3, 30), random.randint(2, 10), big=rank in ("S", "SS"))
    c.badge(rank)
    return c

def fish_tile(p):
    c = Px(34); rank = p["rank"]
    agua = (90, 170, 210) if p["agua"] == "doce" else (40, 96, 170)
    # espelho d'água com ondas (o peixe salta dele)
    c.ell(2, 19, 31, 31, agua); c.ell(5, 21, 28, 29, mul(agua, 1.18))
    c.d.arc([7, 22, 26, 29], 200, 340, fill=(220, 240, 250, 255)); c.d.arc([10, 24, 22, 28], 20, 160, fill=(200, 230, 250, 255))
    nome = slug(p["nome"])
    arq = "tubarao" if any(k in nome for k in ("tubarao", "espada", "marlim", "atum")) else "raia" if any(k in nome for k in ("raia", "arraia", "manta", "linguado")) \
        else "polvo" if "lula" in nome else "caranguejo" if "camarao" in nome else "serpente" if any(k in nome for k in ("enguia", "poraque")) else "peixe"
    col = cor_de(p["nome"], "peixe", p["regiao"])
    fish = Px(34); DES[arq](fish, col) if arq != "peixe" else d_peixe(fish, col, fin=RI[rank] >= 3)
    if "espada" in nome or "marlim" in nome: fish.line([(29, 18), (33, 17)], (230, 230, 220), 1)
    fish.shade(); fish.outline()
    small = fish.img.resize((26, 26), Image.NEAREST).rotate(18, resample=Image.NEAREST, expand=False)
    c.img.alpha_composite(small, (4, -1))
    # gotas
    for x, y in ((6, 15), (27, 12), (25, 17)): c.px(x, y, (220, 240, 255))
    if RI[rank] >= 4: c.under(aura_layer(34, 17, 15, 16, mul(RANKC[rank], 1.1), 55 + 15 * (RI[rank] - 4)))
    if RI[rank] >= 4:
        random.seed(p["id"])
        for _ in range(RI[rank] - 3): c.sparkle(random.randint(3, 30), random.randint(1, 8), big=rank in ("S", "SS"))
    c.badge(rank)
    return c

def scroll_tile(rank):
    c = Px(34); paper = (236, 220, 180) if RI[rank] < 4 else (250, 236, 200)
    c.rect(8, 15, 25, 25, paper); c.ell(4, 13, 10, 27, mul(paper, .85)); c.ell(23, 13, 29, 27, mul(paper, .85))
    for y in (18, 21): c.line([(12, y), (22, y)], (60, 50, 60))
    c.rect(15, 14, 18, 26, RANKC[rank]); c.ell(14, 18, 19, 22, mul(RANKC[rank], .7))
    c.shade(); c.outline(); c.under(ground_shadow(34, 17, 28, 13, 3))
    if RI[rank] >= 3: c.under(aura_layer(34, 17, 19, 16, RANKC[rank], 50 + 12 * (RI[rank] - 3)))
    if RI[rank] >= 4: c.sparkle(25, 7, big=rank == "S"); c.sparkle(7, 9)
    c.badge(rank); return c

# ------------------------------------------------------------------ sprites de itens (40px -> 80px)
REG_PANO = {"fogo": (170, 60, 40), "agua": (50, 100, 170), "ventos": (210, 160, 70), "relampago": (120, 90, 190), "pedra": (120, 100, 80)}
def bento_sprite(rank, reg):
    c = Px(40); laca = {"E": (150, 110, 70), "D": (120, 40, 30), "C": (40, 40, 44), "B": (110, 30, 50), "A": (30, 30, 40), "S": (20, 16, 24)}[rank]
    pano = REG_PANO[reg]
    c.rect(6, 16, 33, 32, laca); c.rect(6, 12, 33, 17, mul(laca, 1.2))  # caixa e tampa
    c.rect(18, 12, 21, 32, pano); c.rect(6, 22, 33, 24, pano)  # furoshiki (cor da região)
    c.poly([(16, 9), (20, 13), (24, 9), (22, 7), (20, 10), (18, 7)], pano)  # laço
    if RI[rank] >= 2:  # filete dourado
        c.line([(7, 18), (32, 18)], (220, 180, 80)); c.line([(7, 30), (32, 30)], (220, 180, 80))
    # comida aparecendo (tampa entreaberta no canto)
    c.ell(26, 7, 35, 13, (240, 236, 226)); c.px(30, 9, (200, 60, 60)); c.px(32, 10, (90, 160, 70))
    c.shade(); c.outline(); c.under(ground_shadow(40, 20, 34, 15, 3, 70))
    if RI[rank] >= 4: c.under(aura_layer(40, 20, 20, 19, RANKC[rank], 60)); c.sparkle(7, 6, big=rank == "S")
    c.badge(rank); return c

PERG_COR = {"em-branco": (236, 226, 200), "explosiva": (230, 200, 150), "mensagem": (236, 226, 200), "conservacao": (230, 236, 210),
            "armazenamento": (236, 226, 200), "mapa": (220, 200, 160), "selo-medico": (236, 236, 226), "barreira": (230, 226, 240),
            "tecnica": (236, 226, 200), "invocacao": (240, 220, 200), "proibido": (60, 40, 50)}
PERG_SELO = {"em-branco": None, "explosiva": (200, 40, 40), "mensagem": (60, 120, 200), "conservacao": (90, 160, 90), "armazenamento": (40, 40, 44),
             "mapa": (150, 100, 60), "selo-medico": (60, 170, 90), "barreira": (120, 100, 210), "tecnica": (200, 150, 50),
             "invocacao": (200, 60, 60), "proibido": (220, 40, 60)}
def perg_sprite(fam, rank):
    c = Px(40); paper = PERG_COR[fam]; selo = PERG_SELO[fam]
    if fam == "explosiva":  # etiqueta: tira vertical com kanji
        c.rect(14, 4, 25, 35, paper); c.rect(14, 4, 25, 7, (40, 36, 40))
        for y in (12, 18, 24): c.line([(17, y), (22, y + 2)], selo, 2)
        c.line([(19, 8), (20, 0)], (90, 80, 70))
    else:
        c.rect(9, 12, 31, 28, paper); c.ell(4, 10, 12, 30, mul(paper, .82)); c.ell(28, 10, 36, 30, mul(paper, .82))
        c.rect(7, 18, 9, 22, (120, 70, 40)); c.rect(31, 18, 33, 22, (120, 70, 40))
        if fam == "mapa":
            c.line([(12, 24), (16, 17), (21, 22), (27, 15)], (180, 60, 50)); c.px(27, 15, (200, 40, 40))
        elif selo:
            for y in (15, 25): c.line([(12, y), (28, y)], mul(paper, .55))
            c.ell(15, 15, 25, 25, selo); c.ell(17, 17, 23, 23, mul(selo, 1.4) if fam != "proibido" else (240, 200, 80))
            if fam == "selo-medico": c.rect(19, 17, 21, 23, (250, 250, 250)); c.rect(17, 19, 23, 21, (250, 250, 250))
        else:
            for y in (16, 20, 24): c.line([(12, y), (28, y)], mul(paper, .7))
    c.shade(); c.outline(); c.under(ground_shadow(40, 20, 34, 14, 3, 60))
    if RI[rank] >= 4: c.under(aura_layer(40, 20, 20, 19, RANKC[rank], 60)); c.sparkle(33, 6, big=rank == "S")
    c.badge(rank); return c

METAL = {"E": (176, 120, 52), "D": (178, 182, 188), "C": (196, 76, 44), "B": (150, 150, 160), "A": (225, 232, 240), "S": (250, 240, 200)}
def arma_sprite(tipo, rank):
    c = Px(40); m = METAL[rank]; cabo = (90, 60, 40); fita = (180, 40, 40) if rank in "ED" else (40, 40, 60)
    if tipo == "kunai":
        c.poly([(28, 6), (33, 7), (20, 22), (17, 19)], m); c.line([(18, 21), (9, 30)], fita, 3); c.d.ellipse([4, 30, 10, 36], outline=m + (255,), width=2)
    elif tipo == "shuriken":
        for a in range(4):
            ang = a * math.pi / 2 + .3
            c.poly([(20, 20), (20 + 15 * math.cos(ang), 20 + 15 * math.sin(ang)), (20 + 5 * math.cos(ang + .9), 20 + 5 * math.sin(ang + .9))], m)
        c.ell(17, 17, 23, 23, mul(m, .6)); c.ell(19, 19, 21, 21, (20, 16, 20))
    elif tipo == "tanto":
        c.poly([(30, 5), (33, 6), (18, 24), (16, 22)], m); c.rect(13, 22, 19, 25, (200, 170, 60)); c.line([(15, 25), (8, 33)], fita, 3)
    elif tipo == "senbon":
        for k in range(3): c.line([(8 + k * 5, 33), (24 + k * 5, 5)], m, 1)
    elif tipo in ("katana", "nodachi"):
        L = 0 if tipo == "katana" else 3
        c.line([(34 + L, 3 - L), (14, 25)], m, 3); c.line([(34 + L, 3 - L), (15, 24)], mul(m, 1.3), 1)
        c.ell(11, 22, 17, 28, (200, 170, 60)); c.line([(13, 26), (5, 35)], fita, 3)
    elif tipo == "arco":
        c.d.arc([4, 2, 26, 38], 280, 80, fill=cabo + (255,), width=3); c.line([(21, 4), (21, 36)], (230, 230, 220))
        c.line([(8, 20), (33, 20)], m); c.poly([(33, 18), (37, 20), (33, 22)], m)
    elif tipo == "lanca":
        c.line([(6, 36), (28, 12)], cabo, 2); c.poly([(27, 9), (36, 3), (31, 13)], m); c.rect(25, 12, 28, 15, fita)
    elif tipo == "kusarigama":
        c.d.arc([20, 4, 36, 20], 180, 360, fill=m + (255,), width=3); c.line([(28, 12), (28, 22)], cabo, 3)
        for k in range(6): c.d.ellipse([22 - k * 3, 22 + k * 2, 25 - k * 3, 25 + k * 2], outline=(160, 160, 170, 255))
    elif tipo == "tessen":
        for k in range(7):
            ang = math.pi * (1.1 + k * .13); c.line([(20, 32), (20 + 17 * math.cos(ang), 32 + 17 * math.sin(ang))], cabo, 2)
        c.d.pieslice([3, 15, 37, 49], 200, 340, fill=(200, 60, 60, 255) if rank != "S" else (240, 210, 120, 255)); c.ell(18, 30, 22, 34, m)
    c.shade(); c.outline(); c.under(ground_shadow(40, 20, 35, 14, 3, 60))
    if RI[rank] >= 4: c.under(aura_layer(40, 20, 20, 19, RANKC[rank], 60)); c.sparkle(8, 8, big=rank == "S")
    c.badge(rank); return c

def armadura_sprite(slot, col, rank):
    c = Px(40); s = slug(slot); dark = mul(col, .7); m = METAL.get(rank, (180, 180, 180))
    if "cabe" in s:
        c.ell(9, 8, 31, 30, col); c.rect(9, 20, 31, 30, col); c.rect(12, 18, 28, 22, (30, 26, 30)); c.line([(20, 6), (20, 18)], m, 2)
    elif "torax" in s or "trax" in s:
        c.poly([(8, 8), (16, 6), (20, 9), (24, 6), (32, 8), (31, 34), (9, 34)], col); c.line([(20, 10), (20, 33)], dark)
        for y in (16, 23, 30): c.line([(10, y), (30, y)], dark)
        c.rect(5, 8, 10, 16, mul(col, 1.1)); c.rect(30, 8, 35, 16, mul(col, 1.1))
    elif "mao" in s or "maos" in s:
        for x0 in (4, 21):
            c.rect(x0 + 2, 18, x0 + 13, 34, col); c.rect(x0, 10, x0 + 15, 20, col)
            for k in range(4): c.rect(x0 + 1 + k * 4, 5, x0 + 3 + k * 4, 11, mul(col, .9))
            c.line([(x0 + 2, 26), (x0 + 13, 26)], dark)
    elif "perna" in s:
        for x0 in (8, 22):
            c.rect(x0, 5, x0 + 9, 34, col); c.ell(x0, 14, x0 + 9, 22, mul(col, 1.15)); c.line([(x0 + 1, 28), (x0 + 8, 28)], dark)
    else:  # pés
        for x0 in (4, 21):
            c.rect(x0 + 2, 8, x0 + 10, 28, col); c.rect(x0 + 2, 26, x0 + 15, 33, col); c.line([(x0 + 2, 20), (x0 + 10, 20)], dark)
    c.shade(); c.outline(); c.under(ground_shadow(40, 20, 36, 15, 3, 60))
    if RI[rank] >= 4: c.under(aura_layer(40, 20, 20, 19, RANKC[rank], 60)); c.sparkle(34, 5, big=rank == "S")
    c.badge(rank); return c

def oficio_sprite(m):
    c = Px(40); r = m["rank"]; t = m["tipo"]
    if t == "papel":
        col = {"E": (230, 216, 180), "D": (220, 236, 210), "C": (210, 180, 140), "B": (220, 230, 250), "A": (230, 210, 170), "S": (250, 244, 226)}[r]
        for k in range(3): c.rect(8 + k * 2, 10 - k * 2, 30 + k * 2, 32 - k * 2, mul(col, .85 + k * .08))
    elif t == "tinta":
        col = {"E": (30, 30, 34), "D": (20, 20, 40), "C": (180, 60, 40), "B": (80, 60, 180), "A": (220, 180, 60), "S": (30, 20, 60)}[r]
        c.rect(12, 14, 28, 33, (90, 110, 120)); c.rect(14, 8, 26, 14, (60, 50, 40)); c.rect(13, 18, 27, 31, col)
    elif t == "pincel":
        c.line([(9, 33), (27, 11)], (150, 100, 50), 3); c.poly([(26, 12), (34, 3), (31, 13)], {"E": (140, 100, 70), "C": (110, 90, 70), "A": (230, 210, 150)}[r])
    elif t == "recipiente":
        laca = {"E": (150, 110, 70), "D": (120, 40, 30), "A": (60, 90, 120)}[r]
        c.rect(7, 14, 33, 32, laca); c.rect(7, 10, 33, 15, mul(laca, 1.2))
        if r == "A": c.ell(16, 18, 24, 26, (120, 220, 250)); c.ell(18, 20, 22, 24, (230, 250, 255))
    elif t == "barra":
        col = METAL[r]; c.poly([(6, 24), (12, 16), (34, 16), (30, 24)], mul(col, 1.15)); c.rect(6, 24, 30, 30, col); c.poly([(30, 24), (34, 16), (34, 22), (30, 30)], mul(col, .75))
    c.shade(); c.outline(); c.under(ground_shadow(40, 20, 35, 14, 3, 60))
    if RI[r] >= 4: c.under(aura_layer(40, 20, 20, 19, RANKC[r], 55)); c.sparkle(33, 6, big=r == "S")
    c.badge(r); return c

# ------------------------------------------------------------------ gerar
manifest = {}
for a in dados["animais"]:
    animal_tile(a).save(f"{OUT}/tiles/{a['tile']}.png")
    manifest[a["tile"]] = {"categoria": "fauna", "grupo": "caca", "nome": f"Caça: {a['nome']}", "camada": "objeto", "rank": a["rank"], "regiao": a["regiao"], "item": a["id"]}
for p in dados["peixes"]:
    fish_tile(p).save(f"{OUT}/tiles/{p['tile']}.png")
    manifest[p["tile"]] = {"categoria": "fauna", "grupo": f"pesca-{p['agua']}", "nome": f"Pesca: {p['nome']}", "camada": "objeto", "rank": p["rank"], "regiao": p["regiao"], "item": p["id"]}
for r in "E D C B A S".split():
    scroll_tile(r).save(f"{OUT}/tiles/pergaminho-perdido-{r.lower()}.png")
    manifest[f"pergaminho-perdido-{r.lower()}"] = {"categoria": "fauna", "grupo": "pergaminho", "nome": f"Pergaminho perdido {r}", "camada": "objeto", "rank": r}
json.dump(manifest, open(f"{OUT}/manifest-fauna.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

sprites = {}
for b in dados["bentos"]:
    if b["sprite"] not in sprites: bento_sprite(b["rank"], b["regiao"]).save(f"{OUT}/itens/{b['sprite']}.png", 2); sprites[b["sprite"]] = 1
for p in dados["pergaminhos"]:
    fam = p["sprite"].split("-", 1)[1].rsplit("-", 1)[0]
    if p["sprite"] not in sprites: perg_sprite(fam, p["rank"]).save(f"{OUT}/itens/{p['sprite']}.png", 2); sprites[p["sprite"]] = 1
# armas e armaduras: desde a v2 (11/12) os sprites saem de gerar-equip-sprites.py (um desenho por peça)
for m in dados["materiais_oficio"] + dados["barras"]:
    sid = m.get("sprite") or m["id"]
    oficio_sprite(m).save(f"{OUT}/itens/{sid}.png", 2); sprites[sid] = 1
print("tiles", len(manifest), "sprites", len(sprites))
