# Sprites dos bentos (40px exportados em 80px): marmitas cada vez mais fartas do rank E ao S.
# Uso: python3 gerar-bentos.py <pasta assets/itens>
import sys, random
sys.path.insert(0, __import__("os").path.dirname(__file__))
from pixel_base import *

N = 40
WHITE = (246, 242, 230)
REG = {  # pano (furoshiki), proteína principal, vegetal, fruta
    "fogo":      dict(pano=(176, 58, 40),  prot="carne", veg="cogumelo", fruta="morango"),
    "agua":      dict(pano=(46, 104, 176), prot="salmao", veg="brocolis", fruta="kiwi"),
    "ventos":    dict(pano=(214, 160, 66), prot="espeto", veg="tamara", fruta="laranja"),
    "relampago": dict(pano=(118, 88, 196), prot="truta", veg="brocolis", fruta="uva"),
    "pedra":     dict(pano=(128, 100, 76), prot="bife", veg="cenoura", fruta="caqui"),
}

class B(Px):
    def item(self, fn, *a):
        t = B(self.n); fn(t, *a); t.outline((58, 34, 28)); self.img.alpha_composite(t.img); self.d = ImageDraw.Draw(self.img)
    def blob(self, x, y, w, h, c, hi=True):
        self.ell(x, y, x + w - 1, y + h - 1, c)
        if hi and w >= 3: self.px(x + 1, y + 1 if h > 2 else y, mul(c, 1.3))

# ---------------------------------------------------------------- comidas (cada uma 3 a 7 px)
def arroz(c, x0, y0, x1, y1, top=None, seed=0):
    random.seed(seed)
    c.rect(x0, y0, x1, y1, WHITE)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            r = random.random()
            if r < .14: c.px(x, y, (255, 255, 255))
            elif r < .20: c.px(x, y, (226, 220, 204))
    c.line([(x0, y1), (x1, y1)], (206, 198, 180)); c.line([(x1, y0), (x1, y1)], (218, 210, 192)); c.line([(x0, y0), (x1, y0)], (255, 255, 255))
    if top == "gergelim":
        for _ in range((x1 - x0) * (y1 - y0) // 7): c.px(random.randint(x0, x1), random.randint(y0, y1), (40, 34, 30))
    if top == "furikake":
        for _ in range((x1 - x0) * (y1 - y0) // 12):
            c.px(random.randint(x0, x1), random.randint(y0, y1), random.choice([(40, 70, 40), (230, 200, 70), (200, 90, 70)]))
def arroz_monte(c, x0, y0, x1, y1, seed=0):
    c.ell(x0, y0, x1, y1 + (y1 - y0), WHITE)
    random.seed(seed)
    for _ in range((x1 - x0) * (y1 - y0) // 3):
        x, y = random.randint(x0, x1), random.randint(y0, y1)
        if c.img.getpixel((x, y))[:3] == WHITE: c.px(x, y, random.choice([(255, 255, 252), (214, 208, 192)]))
def ume(c, x, y):
    c.ell(x, y, x + 3, y + 3, (196, 36, 56)); c.px(x + 1, y + 1, (250, 140, 150)); c.px(x + 2, y + 3, (130, 20, 40))
def karaage(c, x, y):
    for dx, dy, w in ((0, 1, 4), (2, 0, 4), (1, 2, 4)): c.ell(x + dx, y + dy, x + dx + w - 1, y + dy + 3, (190, 112, 44))
    for p in ((x + 1, y + 2), (x + 3, y + 1), (x + 4, y + 3), (x + 2, y + 4)): c.px(*p, (238, 176, 84))
    c.px(x + 3, y + 5, (120, 64, 24)); c.px(x + 5, y + 4, (120, 64, 24))
def carne(c, x, y):  # fatias de carne grelhada com marcas
    c.rect(x, y, x + 6, y + 3, (150, 70, 46)); c.rect(x, y, x + 6, y, (196, 110, 70))
    for k in (1, 3, 5): c.px(x + k, y + 1, (70, 30, 20)); c.px(x + k + 1, y + 2, (70, 30, 20))
    c.px(x + 6, y + 3, (110, 46, 30))
def bife(c, x, y):
    c.ell(x, y, x + 6, y + 4, (130, 60, 40)); c.ell(x + 1, y + 1, x + 5, y + 3, (178, 84, 58))
    c.px(x + 2, y + 2, (240, 170, 150)); c.px(x + 4, y + 1, (90, 40, 26)); c.px(x + 3, y + 3, (90, 40, 26))
def salmao(c, x, y):
    c.rect(x, y, x + 5, y + 3, (240, 120, 80))
    for k in range(0, 6, 2): c.px(x + k, y + (k // 2) % 3, (255, 214, 190)); c.px(x + k + 1, y + 1 + (k // 2) % 3, (255, 214, 190))
    c.rect(x, y + 3, x + 5, y + 3, (190, 80, 60)); c.px(x + 5, y, (90, 90, 100))
def truta(c, x, y):  # posta grelhada de peixe de montanha
    c.ell(x, y, x + 6, y + 3, (214, 170, 130)); c.rect(x + 1, y + 1, x + 5, y + 1, (236, 200, 160))
    c.px(x + 2, y + 2, (120, 80, 50)); c.px(x + 4, y + 2, (120, 80, 50)); c.px(x + 6, y + 1, (160, 160, 170))
def espeto(c, x, y):  # kebab de cordeiro
    c.line([(x - 1, y + 2), (x + 8, y + 2)], (200, 170, 120))
    for i, col in enumerate([(150, 80, 50), (90, 150, 60), (150, 80, 50), (220, 80, 50)]):
        c.ell(x + i * 2, y, x + i * 2 + 2, y + 3, col)
    c.px(x + 1, y, (210, 140, 90)); c.px(x + 5, y, (210, 140, 90))
PROT = {"carne": carne, "salmao": salmao, "espeto": espeto, "truta": truta, "bife": bife}
def tamago(c, x, y):
    c.rect(x, y, x + 5, y + 3, (250, 206, 66)); c.line([(x, y), (x + 5, y)], (255, 236, 140))
    c.px(x + 2, y + 1, (230, 170, 40)); c.px(x + 2, y + 2, (230, 170, 40)); c.px(x + 4, y + 2, (255, 226, 120))
def brocolis(c, x, y):
    c.line([(x + 2, y + 3), (x + 2, y + 5)], (150, 190, 90))
    for dx, dy in ((0, 1), (2, 0), (3, 2), (1, 2)): c.ell(x + dx, y + dy, x + dx + 2, y + dy + 2, (52, 130, 52))
    c.px(x + 1, y + 1, (120, 200, 90)); c.px(x + 3, y + 1, (120, 200, 90)); c.px(x + 2, y + 3, (30, 80, 34))
def cogumelo(c, x, y):
    c.ell(x, y, x + 4, y + 3, (120, 74, 48)); c.px(x + 1, y + 1, (190, 140, 100)); c.px(x + 3, y + 1, (236, 220, 196))
    c.rect(x + 2, y + 3, x + 2, y + 4, (230, 220, 200))
def cenoura(c, x, y):  # flor de cenoura
    for dx, dy in ((1, 0), (0, 1), (2, 1), (1, 2)): c.rect(x + dx, y + dy, x + dx + 1, y + dy + 1, (240, 130, 40))
    c.px(x + 1, y + 1, (255, 200, 120))
def tamara(c, x, y):
    c.ell(x, y, x + 3, y + 2, (110, 56, 30)); c.px(x + 1, y, (170, 100, 60)); c.ell(x + 3, y + 1, x + 6, y + 3, (130, 66, 36)); c.px(x + 4, y + 1, (190, 120, 70))
VEG = {"brocolis": brocolis, "cogumelo": cogumelo, "cenoura": cenoura, "tamara": tamara}
def tomate(c, x, y):
    c.ell(x, y, x + 3, y + 3, (220, 40, 40)); c.px(x + 1, y + 1, (255, 170, 160)); c.px(x + 2, y, (60, 140, 50))
def picles(c, x, y):  # takuan amarelo
    c.ell(x, y, x + 4, y + 3, (246, 214, 60)); c.ell(x + 1, y + 1, x + 3, y + 2, (255, 240, 150))
def alface(c, x0, y0, x1):
    for x in range(x0, x1 + 1, 2): c.poly([(x, y0 + 2), (x + 1, y0), (x + 2, y0 + 2)], (90, 170, 60))
    c.line([(x0, y0 + 2), (x1 + 2, y0 + 2)], (60, 140, 50))
def baran(c, x, y0, y1):  # folha separadora
    for y in range(y0, y1 + 1): c.px(x + (y % 2), y, (40, 150, 70)); c.px(x + 1 - (y % 2), y, (90, 200, 100))
def camarao(c, x, y):  # tempurá
    c.ell(x, y, x + 6, y + 3, (226, 170, 80)); c.px(x + 1, y + 1, (250, 214, 130)); c.px(x + 4, y, (250, 214, 130)); c.px(x + 3, y + 2, (180, 120, 50))
    c.poly([(x + 6, y + 1), (x + 9, y - 1), (x + 8, y + 3)], (230, 70, 50))
def maki(c, x, y, rec=(240, 120, 80)):
    c.ell(x, y, x + 4, y + 4, (30, 50, 36)); c.ell(x + 1, y + 1, x + 3, y + 3, WHITE); c.px(x + 2, y + 2, rec)
def kiwi(c, x, y):
    c.ell(x, y, x + 4, y + 4, (120, 90, 50)); c.ell(x + 1, y + 1, x + 3, y + 3, (130, 200, 60)); c.px(x + 2, y + 2, (240, 240, 200))
    c.px(x + 1, y + 2, (30, 30, 20)); c.px(x + 3, y + 2, (30, 30, 20))
def morango(c, x, y):
    c.poly([(x, y + 1), (x + 4, y + 1), (x + 2, y + 5)], (220, 40, 60)); c.line([(x, y), (x + 4, y)], (60, 150, 50))
    c.px(x + 1, y + 2, (255, 220, 120)); c.px(x + 3, y + 2, (255, 220, 120)); c.px(x + 2, y + 3, (255, 220, 120))
def laranja(c, x, y):
    c.ell(x, y, x + 4, y + 4, (240, 150, 30)); c.ell(x + 1, y + 1, x + 3, y + 3, (255, 190, 70)); c.px(x + 2, y + 2, (255, 240, 200))
def uva(c, x, y):
    for dx, dy in ((0, 0), (2, 0), (4, 0), (1, 2), (3, 2), (2, 4)): c.ell(x + dx, y + dy, x + dx + 1, y + dy + 1, (110, 60, 150)); c.px(x + dx, y + dy, (180, 140, 220))
def caqui(c, x, y):
    c.ell(x, y + 1, x + 4, y + 5, (236, 110, 30)); c.px(x + 1, y + 2, (255, 180, 110)); c.rect(x + 1, y, x + 3, y + 1, (70, 110, 40))
FRUTA = {"kiwi": kiwi, "morango": morango, "laranja": laranja, "uva": uva, "caqui": caqui}
def peixe_inteiro(c, x, y, col=(170, 120, 70)):  # peixe grelhado inteiro (S)
    c.ell(x, y, x + 12, y + 5, col); c.poly([(x + 12, y + 2), (x + 16, y - 1), (x + 16, y + 6)], mul(col, .85))
    c.ell(x + 1, y + 1, x + 9, y + 2, mul(col, 1.3))
    for k in (4, 7, 10): c.line([(x + k, y + 1), (x + k - 2, y + 4)], (70, 40, 26))
    c.px(x + 2, y + 2, (20, 16, 20)); c.px(x + 2, y + 1, (240, 240, 230))
def caranguejo(c, x, y):
    c.rect(x, y, x + 8, y + 2, (220, 60, 40)); c.line([(x, y), (x + 8, y)], (255, 150, 120)); c.rect(x + 8, y, x + 10, y + 2, WHITE)
def vapor(c, xs, y):
    for x in xs:
        for k in range(5): c.img.putpixel((x + (1 if k % 2 else 0), y - k), (255, 255, 255, 190 - k * 30))

# ---------------------------------------------------------------- recipientes
def pano(c, col):  # furoshiki aberto embaixo
    c.poly([(1, 33), (6, 27), (34, 27), (39, 33), (34, 37), (6, 37)], col)
    c.poly([(0, 36), (4, 33), (6, 38)], mul(col, .8)); c.poly([(40, 36), (36, 33), (34, 38)], mul(col, .8))
    for x in range(4, 36, 4): c.px(x, 35, mul(col, 1.3))
def caixa(c, x0, y0, x1, y1, face, cor, borda, interior, ouro=False):
    """Caixa vista de cima e um pouco de frente: tampo aberto (y0..y1) + face frontal de 'face' px."""
    c.rect(x0, y0, x1, y1 + face, cor)
    c.rect(x0, y1 + 1, x1, y1 + face, mul(cor, .8))
    c.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, interior)
    c.rect(x0, y0, x1, y0, mul(borda, 1.2))
    if ouro:
        c.line([(x0, y1 + 1), (x1, y1 + 1)], (236, 190, 80)); c.line([(x0, y1 + face), (x1, y1 + face)], (200, 150, 60))
    for x in range(x0 + 2, x1 - 1, 5): c.px(x, y1 + face - 1, mul(cor, 1.15))
def tampa_atras(c, x0, y0, x1, y1, cor, ouro=False, mon=None):
    c.rect(x0, y0, x1, y1, cor); c.line([(x0, y0), (x1, y0)], mul(cor, 1.35)); c.rect(x0, y1 - 1, x1, y1, mul(cor, .75))
    if ouro: c.line([(x0 + 1, y0 + 2), (x1 - 1, y0 + 2)], (236, 190, 80))
    if mon: c.ell((x0 + x1) // 2 - 2, y0 + 1, (x0 + x1) // 2 + 2, y0 + 5, mon); c.px((x0 + x1) // 2, y0 + 3, mul(mon, .6))
def divisor(c, x, y0, y1, cor):
    c.line([(x, y0), (x, y1)], cor); c.line([(x + 1, y0), (x + 1, y1)], mul(cor, .8))
def hashi(c, cor):
    c.line([(24, 38), (39, 28)], cor, 1); c.line([(26, 39), (39, 30)], mul(cor, .8), 1)
    c.px(39, 28, (236, 190, 80)); c.px(39, 30, (236, 190, 80))

def bowl(c, x0, x1, yr, prof, cor, dentro, ouro=False):
    """tigela redonda: boca elíptica em yr, corpo até yr+prof"""
    c.ell(x0, yr - 3, x1, yr + 3, dentro)
    c.d.chord([x0, yr - prof, x1, yr + prof], 0, 180, fill=cor + (255,))
    c.ell(x0, yr - 3, x1, yr + 3, mul(cor, 1.15)); c.ell(x0 + 1, yr - 2, x1 - 1, yr + 2, dentro)
    cx = (x0 + x1) // 2; c.rect(cx - 5, yr + prof - 1, cx + 5, yr + prof + 1, mul(cor, .7))
    if ouro: c.d.arc([x0 + 1, yr - prof + 3, x1 - 1, yr + prof - 3], 20, 160, fill=(236, 190, 80, 255))
    for k in range(3): c.px(x0 + 4 + k * 2, yr + 3 + k, mul(cor, 1.35))

# ---------------------------------------------------------------- por rank
def bento_sprite(rank, reg):
    R = REG[reg]; c = B(N); f = B(N); fumaca = None; pr = PROT[R["prot"]]; vg = VEG[R["veg"]]; fr = FRUTA[R["fruta"]]
    seed = __import__("zlib").crc32(f"{rank}{reg}".encode()) & 0xffff
    if rank == "E":  # wappa redonda de madeira: arroz, umeboshi, 1 proteína, picles
        bowl(c, 6, 33, 22, 11, (176, 126, 76), (150, 104, 60))
        for x in range(9, 31, 3): c.line([(x, 25), (x, 31)], (150, 104, 60))
        arroz_monte(f, 9, 15, 30, 22, seed); f.item(ume, 18, 15)
        f.item(pr, 11, 18); f.item(picles, 24, 18)
    elif rank == "D":  # caixa quadrada laqueada vermelha, 2 divisões
        pano(c, R["pano"])
        caixa(c, 4, 11, 35, 29, 5, (156, 34, 30), (156, 34, 30), (60, 20, 18))
        arroz(f, 5, 12, 18, 28, "gergelim", seed); f.item(ume, 10, 17)
        divisor(c, 19, 12, 28, (190, 60, 50))
        alface(f, 21, 12, 32); f.item(pr, 22, 15); f.item(pr, 26, 20); f.item(vg, 22, 22); f.item(vg, 29, 23)
    elif rank == "C":  # caixa preta com tampa atrás, 3 divisões, hashi
        tampa_atras(c, 6, 3, 33, 9, (44, 44, 50))
        pano(c, R["pano"])
        caixa(c, 3, 9, 36, 28, 5, (36, 36, 42), (60, 60, 70), (24, 22, 26))
        arroz(f, 4, 10, 16, 27, "furikake", seed); f.item(ume, 8, 16)
        divisor(c, 17, 10, 27, (70, 70, 80)); divisor(c, 17, 19, 19, (70, 70, 80))
        c.line([(18, 19), (35, 19)], (70, 70, 80))
        f.item(pr, 19, 11); f.item(pr, 26, 12); f.item(karaage, 30, 11) if reg != "agua" else f.item(salmao, 29, 14)
        f.item(tamago, 19, 21); f.item(vg, 26, 21); f.item(tomate, 31, 22)
        hashi(c, R["pano"])
    elif rank == "B":  # donburi grande laqueado, cobertura farta e brilhando
        bowl(c, 3, 36, 21, 13, (150, 26, 30), (40, 14, 16), ouro=True)
        arroz_monte(f, 6, 12, 33, 20, seed)
        alface(f, 6, 14, 12)
        for i in range(4): f.item(pr, 8 + i * 5, 12 + (i % 2) * 3)
        f.item(tamago, 25, 16); f.item(vg, 8, 17); f.item(vg, 30, 12); f.item(tomate, 14, 18); f.item(picles, 19, 18)
        f.px(12, 13, (255, 255, 255)); f.px(23, 12, (255, 255, 255))  # brilho do molho
        fumaca = ((12, 20, 28), 8)
    elif rank == "A":  # caixa preta e dourada de 4 divisões, tampa com brasão, frutas e tempurá
        tampa_atras(c, 5, 1, 34, 8, (30, 28, 36), ouro=True, mon=(236, 190, 80))
        pano(c, R["pano"])
        caixa(c, 2, 8, 37, 28, 5, (26, 24, 30), (60, 50, 40), (140, 30, 30), ouro=True)
        arroz(f, 3, 9, 18, 17, "gergelim", seed); f.item(ume, 6, 11); f.item(ume, 12, 12)
        c.line([(3, 18), (36, 18)], (236, 190, 80)); c.line([(19, 9), (19, 27)], (236, 190, 80))
        f.item(pr, 20, 9); f.item(pr, 28, 10); f.item(camarao, 20, 14); f.item(karaage, 30, 13) if reg != "fogo" else f.item(salmao, 30, 13)
        f.item(maki, 3, 20); f.item(maki, 8, 20); f.item(maki, 13, 20, (250, 206, 66)); f.item(tamago, 4, 25); f.item(tamago, 11, 25)
        f.item(fr, 20, 20); f.item(fr, 25, 21); f.item(fr, 30, 20); f.item(vg, 31, 25) if R["veg"] != "tamara" else f.item(tomate, 31, 24)
        hashi(c, (200, 40, 40))
    elif rank == "S":  # jubako de 2 andares, transbordando: peixe inteiro, sashimi, caranguejo, frutas
        pano(c, R["pano"])
        c.rect(1, 27, 38, 35, (24, 20, 28)); c.line([(1, 29), (38, 29)], (236, 190, 80)); c.line([(1, 35), (38, 35)], (200, 150, 60))
        for x in (5, 34): c.ell(x - 2, 30, x + 2, 34, (236, 190, 80)); c.px(x, 32, (24, 20, 28))
        caixa(c, 2, 2, 37, 25, 3, (30, 24, 34), (70, 60, 50), (150, 26, 30), ouro=True)
        c.line([(3, 10), (36, 10)], (236, 190, 80)); c.line([(19, 11), (19, 24)], (236, 190, 80)); c.line([(3, 18), (18, 18)], (236, 190, 80))
        f.item(peixe_inteiro, 3, 3); f.item(salmao, 21, 3); f.item(salmao, 27, 3); f.item(salmao, 24, 6)
        arroz(f, 3, 11, 18, 17, "gergelim", seed); f.item(ume, 5, 12); f.item(ume, 11, 13)
        f.item(maki, 3, 19); f.item(maki, 8, 19, (250, 206, 66)); f.item(maki, 13, 19, (90, 170, 60))
        f.item(caranguejo, 21, 11); f.item(camarao, 26, 14); f.item(pr, 20, 15) if R["prot"] not in ("salmao",) else f.item(tamago, 20, 15)
        f.item(fr, 20, 20); f.item(fr, 25, 20); f.item(tamago, 30, 20) ; f.item(vg, 32, 15) if R["veg"] != "tamara" else f.item(tomate, 32, 15)
        f.px(6, 4, (255, 255, 255)); f.px(23, 4, (255, 255, 255)); f.px(29, 4, (255, 255, 255))
        hashi(c, (236, 190, 80))
    f.outline((54, 32, 26)); c.img.alpha_composite(f.img); c.d = ImageDraw.Draw(c.img)
    c.outline()
    if fumaca: vapor(c, *fumaca)
    c.under(ground_shadow(N, 20, 36, 17, 3, 70))
    if RI[rank] >= 4:
        c.under(aura_layer(N, 20, 20, 20, RANKC[rank], 60 if rank == "A" else 80))
        c.sparkle(3, 4, big=rank == "S"); c.sparkle(36, 2) if rank == "S" else None
    c.badge(rank)
    return c

if __name__ == "__main__":
    import os
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for r in "E D C B A S".split():
        for g in REG:
            bento_sprite(r, g).save(f"{out}/bento-{r.lower()}-{g}.png", 2)
