# -*- coding: utf-8 -*-
"""Sprites de ARMAS e ARMADURAS (v2): um desenho próprio por peça (40 px exportados em 80 px).

Cada sprite usa: a forma do tipo (35 armas, 17 peças de armadura), a cor e a textura da parte principal da criatura
(dentes, penas, escamas, ferrão, casco, tentáculo...), a cor da segunda criatura (cabo, forro, amarração),
a cor de amarração (odoshi) da região e o metal do rank. A e S ganham aura e brilho, S ganha detalhe dourado.

Uso: python3 -I gerar-equip-sprites.py <data/oficios.json> <pasta saída (assets/itens)> [folha.png]
"""
import json, math, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixel_base import Px, ground_shadow, aura_layer, mul, mix, RANKC, RI

dados = json.load(open(sys.argv[1], encoding="utf-8")); OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
MAT = {m["id"]: m for m in dados["materiais"]}
ANI = {a["id"]: a for a in dados["animais"]}

# ------------------------------------------------------------------ cores
NOME_COR = [("carmesim", (190,40,50)), ("rubr", (180,50,50)), ("vermelh", (190,60,50)), ("negr", (52,48,58)), ("obsidiana", (40,36,50)),
            ("noturna", (50,46,64)), ("cinz", (128,128,134)), ("prata", (190,196,206)), ("ferro", (120,126,138)), ("dourad", (220,180,70)),
            ("sol", (232,180,70)), ("real", (210,170,80)), ("imperial", (200,160,70)), ("amarel", (220,190,80)), ("marrom", (130,90,56)),
            ("musg", (96,130,70)), ("verde", (80,150,70)), ("azul", (70,120,200)), ("cristal", (170,220,240)), ("quartzo", (200,220,235)),
            ("areia", (214,186,130)), ("duna", (214,186,130)), ("pedra", (140,130,118)), ("rocha", (130,122,112)), ("tempestade", (90,110,150)),
            ("abiss", (40,60,100)), ("branc", (230,230,224)), ("clar", (210,200,180)), ("cascalho", (150,140,125)), ("tita", (110,100,95)),
            ("colosso", (120,100,90)), ("ancestral", (150,110,80)), ("deus", (60,40,70)), ("leviat", (60,90,120)), ("crepusculo", (120,90,120))]
ARQ_COR = {"coelho": (170,150,130), "roedor": (130,110,90), "ave": (180,160,130), "coruja": (140,104,70), "rapina": (110,86,66),
           "ave-grande": (90,80,74), "sapo": (90,150,70), "tartaruga": (100,120,70), "lobo": (128,124,120), "felino": (200,150,80),
           "urso": (110,76,50), "cervo": (170,120,70), "cabra": (200,190,170), "javali": (100,80,66), "serpente": (100,130,70),
           "lagarto": (120,140,80), "escorpiao": (60,50,44), "inseto": (70,80,60), "caranguejo": (190,90,60), "concha": (70,74,90),
           "polvo": (180,90,110), "peixe": (130,160,190), "tubarao": (120,130,146), "raia": (90,110,140), "foca": (120,116,110),
           "baleia": (70,90,120), "verme": (170,140,110), "colosso": (130,120,110)}
REG_COR = {"fogo": (140,96,60), "agua": (96,130,150), "ventos": (200,168,110), "relampago": (120,124,140), "pedra": (160,120,80)}
ODOSHI = {"fogo": (196,58,44), "agua": (52,104,186), "ventos": (226,170,60), "relampago": (130,92,206), "pedra": (150,104,64)}
METAL = {"E": (150,140,128), "D": (178,182,188), "C": (150,170,196), "B": (120,124,140), "A": (220,228,238), "S": (246,232,180)}
OURO = (236,192,70)

def slugish(t): return "".join(ch for ch in t.lower() if ch.isalnum())
def cor_animal(aid):
    a = ANI.get(aid)
    if not a: return (130,120,110)
    n = slugish(a["nome"])
    for k, c in NOME_COR:
        if k in n: return c
    return mix(ARQ_COR.get(a["arquetipo"], (130,120,110)), REG_COR.get(a["regiao"], (130,120,110)), .3)

def tipo_parte(mid):
    s = mid.lower()
    for chave, k in (("tentac", "tentaculo"), ("ventosa", "tentaculo"), ("ferr", "ferrao"), ("garra", "garra"), ("dente", "presa"), ("presa", "presa"),
                     ("chifre", "chifre"), ("pena", "pena"), ("pluma", "pena"), ("escama", "escama"), ("osso", "osso"), ("fragmentos-osseos", "osso"),
                     ("lamina", "espinha"), ("espinha", "espinha"), ("cartilagem", "espinha"), ("casc", "casca"), ("carapa", "casca"), ("concha", "casca"),
                     ("placa", "casca"), ("couraca", "casca"), ("fragmento", "casca"), ("glandula", "glandula"), ("veneno", "veneno"), ("olho", "olho"),
                     ("tendo", "tendao"), ("sangue", "sangue"), ("coracao", "sangue"), ("essencia", "brilho"), ("oleo", "oleo"), ("tinta", "tinta")):
        if chave in s: return k
    return "couro"

def cor_parte(mid):
    k = tipo_parte(mid); base = cor_animal(MAT.get(mid, {}).get("origem"))
    if k in ("presa", "chifre"): return mix((232,222,196), base, .2)
    if k == "osso": return (226,218,196)
    if k == "espinha": return (206,214,220)
    if k == "garra": return mix((60,52,48), base, .25)
    if k == "tentaculo": return mix((184,92,116), base, .3)
    if k == "veneno" or k == "glandula": return (120,190,70)
    if k == "sangue": return (190,40,50)
    if k == "olho": return (240,210,80)
    if k == "brilho": return (150,230,250)
    if k == "tinta": return (40,30,70)
    return base

def acento_alq(mid):
    if not mid: return None
    k = tipo_parte(mid)
    return {"veneno": (130,210,70), "glandula": (200,120,60), "sangue": (210,40,50), "olho": (250,220,90), "brilho": (140,230,255),
            "tinta": (90,60,160), "oleo": (230,200,110)}.get(k, (200,200,120))

# ------------------------------------------------------------------ geometria
def vec(p0, p1):
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy) or 1; return dx / L, dy / L, L
def lam(c, p0, p1, w0, w1, col):
    """faixa de p0 a p1 com largura w0 -> w1 (lâmina, cabo)."""
    ux, uy, L = vec(p0, p1); nx, ny = -uy, ux
    c.poly([(p0[0] + nx * w0, p0[1] + ny * w0), (p1[0] + nx * w1, p1[1] + ny * w1), (p1[0] - nx * w1, p1[1] - ny * w1), (p0[0] - nx * w0, p0[1] - ny * w0)], col)
def ponto(p0, p1, t): return (p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t)
def enrolar(c, p0, p1, col, n=4, w=2):
    """fita trançada no cabo."""
    ux, uy, L = vec(p0, p1); nx, ny = -uy, ux
    for k in range(n):
        q = ponto(p0, p1, (k + .5) / n)
        c.line([(q[0] + nx * w, q[1] + ny * w), (q[0] - nx * w + ux * 1.5, q[1] - ny * w + uy * 1.5)], col)
def deco(c, p0, p1, kind, col, lado=1, n=4):
    """textura da parte da criatura ao longo de um segmento."""
    ux, uy, L = vec(p0, p1); nx, ny = -uy * lado, ux * lado
    for k in range(n):
        q = ponto(p0, p1, (k + .5) / n)
        if kind in ("presa", "garra", "ferrao", "chifre", "espinha"):
            c.poly([(q[0] - ux * 1.2, q[1] - uy * 1.2), (q[0] + ux * 1.2, q[1] + uy * 1.2), (q[0] + nx * 3, q[1] + ny * 3)], col)
        elif kind == "pena":
            c.line([(q[0], q[1]), (q[0] + nx * 4 - ux * 2, q[1] + ny * 4 - uy * 2)], col, 2)
        elif kind in ("escama", "casca"):
            c.px(round(q[0]), round(q[1]), mul(col, .7)); c.px(round(q[0] + ux), round(q[1] + uy), mul(col, 1.25))
        elif kind == "tentaculo":
            c.px(round(q[0] + nx), round(q[1] + ny), (240,200,210))
        elif kind == "osso":
            c.px(round(q[0]), round(q[1]), (150,140,120))
def borla(c, x, y, col, comp=6):
    c.line([(x, y), (x - 1, y + comp)], col, 2); c.line([(x + 1, y), (x + 2, y + comp - 1)], mul(col, .8))
def gota(c, x, y, col):
    c.px(x, y, col); c.px(x, y + 1, col); c.px(x - 1, y + 2, mul(col, .8)); c.px(x, y + 2, mul(col, 1.2)); c.px(x + 1, y + 2, mul(col, .8))

# ------------------------------------------------------------------ armas (cabo embaixo à esquerda, ponta em cima à direita)
def a_kunai(c, p):
    t0, t1 = (24, 15), (34, 5)
    lam(c, t0, t1, 3.2, .4, p["M"]); deco(c, t0, t1, p["kp"], p["P"], 1, 3)
    lam(c, (12, 27), t0, 1.6, 1.6, p["S"]); enrolar(c, (12, 27), t0, mul(p["S"], .6), 4)
    c.d.ellipse([5, 28, 11, 34], outline=p["M"] + (255,), width=2); borla(c, 6, 33, p["R"], 4)
def a_shuriken(c, p):
    n = 3 if p["kp"] in ("ferrao",) else 4
    for k in range(n):
        a = k * 2 * math.pi / n + .4
        tip = (20 + 15 * math.cos(a), 19 + 15 * math.sin(a)); s1 = (20 + 6 * math.cos(a + .8), 19 + 6 * math.sin(a + .8))
        c.poly([(20, 19), tip, s1], p["M"])
        c.poly([tip, (20 + 10 * math.cos(a), 19 + 10 * math.sin(a)), (20 + 11 * math.cos(a - .25), 19 + 11 * math.sin(a - .25))], p["P"])
    c.ell(15, 14, 25, 24, p["S"]); c.ell(18, 17, 22, 21, (24, 20, 26))
def a_fuma(c, p):
    for k in range(4):
        a = k * math.pi / 2 + .2
        c.poly([(20 + 4 * math.cos(a - .6), 19 + 4 * math.sin(a - .6)), (20 + 17 * math.cos(a), 19 + 17 * math.sin(a)),
                (20 + 9 * math.cos(a + .5), 19 + 9 * math.sin(a + .5))], p["M"])
        tx, ty = 20 + 15 * math.cos(a), 19 + 15 * math.sin(a); c.ell(tx - 1.5, ty - 1.5, tx + 1.5, ty + 1.5, p["P"])
    c.ell(13, 12, 27, 26, p["P"]); c.ell(16, 15, 24, 23, p["S"]); c.ell(18, 17, 22, 21, (24, 20, 26))
def a_senbon(c, p):
    for k in range(4):
        x0 = 6 + k * 5; c.line([(x0, 33), (x0 + 18, 5 + k)], p["P"] if k % 2 else p["M"], 1); c.px(x0 + 18, 5 + k, (250,250,250))
    c.rect(4, 26, 26, 31, p["S"]); c.rect(4, 28, 26, 28, p["R"])
def a_makibishi(c, p):
    for (x, y) in ((12, 16), (25, 14), (18, 26), (29, 26), (8, 28)):
        for a in range(4):
            ang = a * math.pi / 2 + (x % 3) * .3
            c.poly([(x, y), (x + 5 * math.cos(ang), y + 5 * math.sin(ang)), (x + 2 * math.cos(ang + .7), y + 2 * math.sin(ang + .7))], p["P"] if a % 2 else p["M"])
    c.ell(14, 2, 24, 10, p["S"]); c.rect(17, 1, 21, 3, p["R"])
def a_kakute(c, p):
    c.d.ellipse([9, 14, 31, 34], outline=p["S"] + (255,), width=4); c.d.ellipse([12, 17, 28, 31], outline=mul(p["S"], 1.2) + (255,), width=1)
    for k, x in enumerate((13, 20, 27)):
        c.poly([(x - 3, 16), (x + 3, 16), (x + 1 - (k - 1), 5 + abs(k - 1) * 2)], p["P"])
    c.rect(9, 22, 12, 26, p["R"])
def a_tekkokagi(c, p):
    c.rect(9, 20, 31, 33, p["S"]); c.rect(9, 20, 31, 22, p["R"]); c.rect(12, 29, 28, 30, mul(p["S"], .7))
    for k in range(3):
        x = 12 + k * 7; c.poly([(x, 21), (x + 4, 21), (x + 7, 4 + k), (x + 4, 6 + k)], p["P"]); c.px(x + 6, 5 + k, (250,250,240))
def a_tanto(c, p):
    t0, t1 = (20, 19), (34, 5)
    lam(c, t0, t1, 2.6, .5, p["M"]); c.line([(21, 18), (33, 6)], mul(p["M"], 1.3))
    lam(c, (17, 22), (22, 17), 3.5, 3.5, p["P"])
    lam(c, (8, 31), (18, 21), 1.8, 1.8, p["S"]); enrolar(c, (8, 31), (18, 21), mul(p["S"], .55), 4)
    if p["alq"]: gota(c, 30, 11, p["alq"])
def espada(c, p, comp, curva, larg=1.7, tsuba_tipo="disco"):
    base = (13, 27); tip = (13 + comp, 27 - comp)
    mid = ponto(base, tip, .55); mid = (mid[0] + curva, mid[1] + curva)
    lam(c, base, mid, larg, larg * .95, p["M"]); lam(c, mid, tip, larg * .95, .2, p["M"])
    c.line([base, mid, tip], mul(p["M"], 1.4))
    ux, uy, L = vec(base, tip)
    for t in (.15, .3, .45, .6, .75):  # hamon com a parte da criatura fundida no aço
        q = ponto(base, tip, t); c.px(round(q[0] - uy * 1.2 + 1), round(q[1] + ux * 1.2), p["P"])
    if p["kp"] in ("ferrao", "presa", "garra", "chifre"):
        c.poly([(tip[0] - 4, tip[1] + 3), (tip[0] - 1, tip[1] + 1), (tip[0] - 2, tip[1] + 5)], p["P"])
    if tsuba_tipo == "disco": c.ell(base[0] - 3, base[1] - 3, base[0] + 3, base[1] + 3, p["P"]); c.px(base[0], base[1], mul(p["P"], .6))
    else: lam(c, (base[0] - 3, base[1] - 3), (base[0] + 3, base[1] + 3), 1.4, 1.4, p["P"])
    lam(c, (4, 36), (11, 29), 1.7, 1.7, p["S"]); enrolar(c, (4, 36), (11, 29), mul(p["S"], .5), 4)
    c.ell(2, 34, 6, 38, p["P"] if p["rank"] != "S" else OURO)
    if p["alq"]: gota(c, tip[0] - 6, tip[1] + 7, p["alq"])
def a_katana(c, p): espada(c, p, 19, -1.2)
def a_wakizashi(c, p): espada(c, p, 14, -1, 1.7, "barra")
def a_nodachi(c, p): espada(c, p, 22, -1.8, 2.1)
def haste(c, p, x0=5, y0=35, x1=27, y1=13):
    lam(c, (x0, y0), (x1, y1), 1.2, 1.2, p["madeira"]); enrolar(c, (x0 + 3, y0 - 3), (x0 + 8, y0 - 8), p["S"], 3, 2)
def a_yari(c, p):
    haste(c, p); c.poly([(25, 15), (37, 2), (29, 17)], p["M"]); c.line([(26, 15), (36, 3)], mul(p["M"], 1.3))
    c.line([(22, 11), (30, 19)], p["M"], 2)  # ponta cruzada
    deco(c, (27, 13), (35, 4), p["kp"], p["P"], -1, 2); borla(c, 24, 17, p["P"] if p["kp"] == "pena" else p["R"], 6)
def a_naginata(c, p):
    haste(c, p, 4, 36, 24, 16)
    c.poly([(23, 17), (27, 12), (33, 3), (37, 2), (35, 8), (28, 18)], p["M"]); c.line([(26, 14), (35, 4)], mul(p["M"], 1.3))
    deco(c, (27, 15), (35, 5), p["kp"], p["P"], 1, 3); c.rect(21, 17, 25, 21, p["P"])
    if p["alq"]: gota(c, 31, 12, p["alq"])
def a_kama(c, p):
    lam(c, (8, 35), (22, 13), 1.6, 1.4, p["madeira"]); enrolar(c, (8, 35), (13, 27), p["S"], 3)
    c.poly([(21, 12), (24, 10), (33, 8), (36, 11), (30, 11), (23, 15)], p["P"] if p["kp"] in ("presa", "casca", "chifre") else p["M"])
    c.line([(24, 11), (34, 9)], (245,240,230)); c.rect(19, 12, 24, 16, p["R"])
def a_kusarigama(c, p):
    lam(c, (24, 24), (30, 10), 1.5, 1.5, p["madeira"]); c.poly([(29, 9), (31, 6), (37, 8), (38, 13), (35, 10), (31, 11)], p["P"])
    c.line([(31, 7), (37, 9)], (245,240,230))
    for k in range(7):
        x, y = 23 - k * 3, 26 + int(3 * math.sin(k * .9)); c.d.ellipse([x - 1, y - 1, x + 1, y + 1], outline=p["M"] + (255,))
    c.ell(1, 27, 6, 32, p["S"]); borla(c, 30, 10, p["R"], 4)
def a_kusarifundo(c, p):
    pts = [(6 + k * 4, 20 + int(7 * math.sin(k * .7))) for k in range(8)]
    for x, y in pts: c.d.ellipse([x - 1, y - 1, x + 1, y + 1], outline=p["M"] + (255,))
    c.ell(1, 17, 8, 24, p["P"]); c.ell(31, 23, 38, 30, p["P"]); deco(c, (32, 24), (37, 29), p["kp"], mul(p["P"], 1.2), 1, 2)
    c.rect(4, 14, 6, 17, p["R"])
def a_sai(c, p):
    for dx in (0, 9):
        lam(c, (6 + dx, 34), (26 + dx, 6), 1.2, .5, p["M"])
        c.d.arc([8 + dx, 14, 20 + dx, 26], 180, 300, fill=p["P"] + (255,), width=2)
        lam(c, (5 + dx, 36), (10 + dx, 29), 1.6, 1.6, p["S"])
    c.line([(9, 31), (18, 31)], p["R"])
def a_mori(c, p):
    haste(c, p, 4, 36, 25, 15)
    tips = ((31, 3), (36, 8), (34, 4)) if p["rank"] == "S" else ((35, 5),)
    for tx, ty in tips: lam(c, (25, 15), (tx, ty), 1.1, .3, p["P"] if p["kp"] in ("osso", "espinha") else p["M"])
    if p["rank"] == "S": c.line([(28, 9), (33, 14)], p["M"], 2)
    for k in range(3): c.px(29 + k * 2, 11 - k * 2, (245,245,240))
    c.d.arc([0, 22, 14, 36], 200, 340, fill=p["S"] + (255,))
def a_tessen(c, p):
    pano = p["P"]; vara = p["madeira"]
    c.d.pieslice([2, 6, 38, 42], 195, 345, fill=pano + (255,))
    for k in range(8):
        a = math.radians(195 + k * 150 / 7); c.line([(20, 24), (20 + 18 * math.cos(a), 24 + 18 * math.sin(a))], mul(pano, .7) if k % 2 else vara)
    if p["kp"] in ("espinha", "presa", "osso"):
        for k in range(8):
            a = math.radians(195 + k * 150 / 7); c.px(round(20 + 19 * math.cos(a)), round(24 + 19 * math.sin(a)), (240,240,235))
    c.ell(13, 13, 27, 21, mix(pano, p["R"], .6)) if p["rank"] in "AS" else None
    c.ell(18, 22, 22, 26, p["M"]); borla(c, 20, 26, p["R"], 7)
def arco(c, p, alto):
    y0, y1 = (2, 38) if alto else (7, 33)
    c.d.arc([3, y0, 27, y1], 285, 75, fill=p["madeira"] + (255,), width=3)
    c.d.arc([3, y0, 27, y1], 345, 15, fill=p["S"] + (255,), width=3)
    c.line([(20, y0 + 2), (20, y1 - 2)], (236,232,220))
    c.line([(7, 20), (34, 20)], mul(p["madeira"], 1.2)); c.poly([(33, 17), (38, 20), (33, 23)], p["P"] if p["kp"] in ("garra", "presa", "ferrao") else p["M"])
    c.line([(8, 18), (11, 20)], p["P"] if p["kp"] == "pena" else p["R"], 2); c.line([(8, 22), (11, 20)], p["P"] if p["kp"] == "pena" else p["R"], 2)
    if p["alq"] and p["kp"] != "pena": gota(c, 35, 23, p["alq"])
def a_yumi(c, p): arco(c, p, True)
def a_hankyu(c, p): arco(c, p, False)
def arco_artesanal(c):
    madeira = (160, 110, 62)
    c.line([(12, 4), (19, 7), (24, 11), (27, 16), (28, 20), (27, 24), (24, 29), (19, 33), (12, 36)], madeira, 4)
    c.line([(13, 5), (19, 8), (23, 12), (26, 17)], (211, 163, 104), 1)
    c.line([(26, 25), (23, 29), (19, 32), (13, 35)], (211, 163, 104), 1)
    c.line([(12, 4), (12, 36)], (222, 211, 180), 1)
    c.line([(27, 17), (28, 23)], (121, 106, 79), 4)
    for y in (18, 20, 22): c.line([(26, y), (29, y)], (190, 173, 135))
def flecha_artesanal(c):
    """flecha de madeira: ponta escurecida na brasa e reforço de palha."""
    madeira, luz, brasa, palha = (160, 110, 62), (211, 163, 104), (66, 46, 38), (222, 196, 124)
    for x0, y0, x1, y1 in ((6, 34, 31, 9),):
        c.line([(x0, y0), (x1, y1)], madeira, 3)
        c.line([(x0 + 1, y0 - 2), (x1 - 4, y1 + 3)], luz, 1)
        c.poly([(x1 - 5, y1 - 1), (x1 + 5, y1 - 5), (x1 + 1, y1 + 5)], brasa)
        for k in (5, 7, 9): c.line([(x1 - k - 2, y1 + k - 2), (x1 - k + 2, y1 + k + 2)], palha)
def a_fukiya(c, p):
    lam(c, (4, 34), (34, 8), 1.8, 1.4, p["madeira"])
    for t in (.2, .5, .8): q = ponto((4, 34), (34, 8), t); c.line([(q[0] - 1, q[1] - 2), (q[0] + 2, q[1] + 1)], mul(p["madeira"], .6))
    for k in range(2):
        y = 30 + k * 4; c.line([(20, y), (33, y - 4)], p["M"]); c.poly([(18, y - 2), (22, y), (18, y + 2)], p["S"])
    if p["alq"]: gota(c, 35, 10, p["alq"])
    else: gota(c, 35, 10, cor_parte(p["prim"]))
def a_kanabo(c, p):
    lam(c, (6, 35), (12, 29), 1.5, 1.5, p["S"]); lam(c, (11, 30), (33, 7), 3.0, 4.6, p["madeira"] if p["kp"] not in ("casca",) else p["P"])
    for t in (.2, .4, .6, .8):
        q = ponto((11, 30), (33, 7), t); w = 3 + 2 * t
        for s in (-1, 1): c.poly([(q[0] + s * w * .7, q[1] + s * w * .7), (q[0] + s * (w + 3) * .7 + 1, q[1] + s * (w + 3) * .7 - 1), (q[0] + s * w * .7 + 2, q[1] + s * w * .7)], p["P"] if p["kp"] != "casca" else p["M"])
    c.rect(9, 30, 13, 33, p["R"])
def a_otsuchi(c, p):
    lam(c, (6, 36), (22, 14), 1.3, 1.3, p["madeira"]); enrolar(c, (6, 36), (11, 29), p["S"], 3)
    c.poly([(13, 10), (27, 4), (33, 16), (19, 22)], p["P"]); c.poly([(13, 10), (27, 4), (28, 6), (14, 12)], mul(p["P"], 1.3))
    c.line([(16, 16), (30, 10)], p["M"], 2)
    if p["kp"] in ("chifre", "presa") or p["rank"] in "AS":
        c.poly([(27, 4), (34, 1), (30, 7)], (232,222,196)); c.poly([(13, 10), (7, 9), (12, 14)], (232,222,196))
    else:
        for k in range(3): c.px(18 + k * 4, 12 - k * 2, mul(p["P"], .6))
def a_jitte(c, p):
    lam(c, (12, 26), (32, 6), 1.5, 1.0, p["M"]); c.line([(17, 21), (22, 22), (25, 18)], p["M"], 2)
    deco(c, (20, 21), (25, 18), "presa", p["P"], 1, 2)
    lam(c, (5, 33), (12, 26), 1.7, 1.7, p["S"]); enrolar(c, (5, 33), (12, 26), mul(p["S"], .55), 3); c.d.ellipse([2, 32, 7, 37], outline=p["R"] + (255,), width=2)
# tipos do Guia 3 (21/12)
def a_machado(c, p):
    lam(c, (8, 35), (25, 9), 1.5, 1.4, p["madeira"]); enrolar(c, (8, 35), (13, 27), p["S"], 3)
    c.poly([(21, 8), (27, 5), (36, 7), (37, 14), (33, 20), (26, 15)], p["M"]); c.line([(36, 8), (37, 14), (33, 19)], mul(p["M"], 1.35))
    deco(c, (17, 13), (21, 7), p["kp"] if p["kp"] != "casca" else "presa", p["P"], -1, 2); c.rect(20, 9, 26, 13, p["P"]); borla(c, 20, 18, p["R"], 5)
def a_machadogigante(c, p):
    lam(c, (4, 37), (27, 6), 1.5, 1.5, p["madeira"]); enrolar(c, (4, 37), (11, 28), p["S"], 4)
    c.poly([(21, 11), (13, 2), (6, 6), (5, 14), (10, 20), (18, 17)], p["M"]); c.line([(12, 2), (6, 6), (5, 14), (10, 20)], mul(p["M"], 1.35))
    c.poly([(26, 14), (31, 20), (37, 18), (38, 10), (34, 3), (27, 7)], p["M"]); c.line([(31, 20), (37, 18), (38, 10), (34, 3)], mul(p["M"], 1.35))
    c.poly([(20, 9), (27, 5), (30, 12), (22, 17)], p["P"]); c.poly([(25, 5), (29, 7), (30, 0)], p["P"]); borla(c, 18, 21, p["R"], 6)
def a_maca(c, p):
    lam(c, (6, 35), (21, 18), 1.6, 1.6, p["madeira"]); enrolar(c, (6, 35), (12, 28), p["S"], 3); c.rect(4, 34, 8, 37, p["R"])
    for k in range(9):
        a = k * 2 * math.pi / 9; q = (26 + 7 * math.cos(a), 13 + 7 * math.sin(a)); t = (26 + 12 * math.cos(a), 13 + 12 * math.sin(a))
        c.poly([(q[0] - 2 * math.sin(a), q[1] + 2 * math.cos(a)), t, (q[0] + 2 * math.sin(a), q[1] - 2 * math.cos(a))], p["P"])
    c.ell(18, 5, 34, 21, p["M"]); c.ell(21, 7, 26, 12, mul(p["M"], 1.25)); c.poly([(25, 14), (28, 14), (26.5, 10)], p["P"])
def a_nabarashi(c, p):
    for dx, dy in ((0, 0), (9, 5)):
        lam(c, (4 + dx, 28 + dy), (24 + dx, 4 + dy), 2.0, 2.0, p["madeira"]); lam(c, (4 + dx, 28 + dy), (7 + dx, 24 + dy), 2.4, 2.4, p["M"])
        lam(c, (21 + dx, 8 + dy), (24 + dx, 4 + dy), 2.4, 2.4, p["M"]); deco(c, (12 + dx, 18 + dy), (21 + dx, 7 + dy), "presa" if p["kp"] != "pena" else "pena", p["P"], -1, 3)
        lam(c, (10 + dx, 21 + dy), (16 + dx, 26 + dy), 1.5, 1.5, p["S"]); c.ell(14 + dx, 24 + dy, 18 + dx, 28 + dy, p["R"])
def reta(c, p, base, tip, larg, cabo):
    """espada reta de guarda em cruz (longa, pesada e colossal)."""
    ux, uy, L = vec(base, tip); nx, ny = -uy, ux; ombro = ponto(base, tip, .86)
    lam(c, base, ombro, larg, larg, p["M"]); lam(c, ombro, tip, larg, .2, p["M"])
    c.line([base, ombro], mul(p["M"], .72)); c.line([(base[0] - nx * larg * .7, base[1] - ny * larg * .7), (ombro[0] - nx * larg * .7, ombro[1] - ny * larg * .7)], mul(p["M"], 1.35))
    fim = (base[0] - ux * cabo, base[1] - uy * cabo); lam(c, fim, base, 1.6, 1.6, p["S"]); enrolar(c, fim, base, mul(p["S"], .5), 4)
    g = larg + 3; lam(c, (base[0] - nx * g, base[1] - ny * g), (base[0] + nx * g, base[1] + ny * g), 1.4, 1.4, p["P"])
    c.ell(fim[0] - 2, fim[1] - 2, fim[0] + 2, fim[1] + 2, p["P"] if p["rank"] != "S" else OURO)
    if p["alq"]: gota(c, tip[0] - 5, tip[1] + 9, p["alq"])
def a_espadalonga(c, p): reta(c, p, (13, 27), (35, 4), 2.0, 11)
def a_espadapesada(c, p):
    reta(c, p, (14, 26), (35, 4), 3.6, 12); deco(c, (18, 27), (33, 11), "presa", p["P"], 1, 4)
def a_espadacolossal(c, p):
    lam(c, (4, 37), (12, 28), 1.6, 1.6, p["S"]); enrolar(c, (4, 37), (12, 28), mul(p["S"], .5), 4)
    c.poly([(9, 22), (28, 1), (37, 3), (38, 11), (18, 31)], p["M"]); c.line([(10, 22), (28, 2), (36, 3)], mul(p["M"], 1.35))
    c.ell(26, 7, 31, 12, (24, 20, 26))  # furo da lâmina
    lam(c, (9, 23), (17, 31), 2.0, 2.0, p["P"]); deco(c, (20, 30), (37, 12), "tentaculo" if p["kp"] == "tentaculo" else "presa", p["P"], 1, 5)
    for t in (.15, .35): q = ponto((13, 27), (33, 5), t); c.line([(q[0] - 4, q[1] - 3), (q[0] + 4, q[1] + 4)], p["P"], 2)
    borla(c, 8, 31, p["R"], 5)
def a_foicedupla(c, p):
    lam(c, (9, 32), (31, 8), 1.4, 1.4, p["madeira"]); enrolar(c, (16, 24), (24, 16), p["S"], 4)
    c.poly([(30, 11), (33, 6), (25, 2), (12, 4), (6, 10), (15, 7), (24, 7)], p["M"]); c.line([(25, 2), (12, 4), (6, 10)], mul(p["M"], 1.35))
    c.poly([(10, 29), (7, 34), (15, 38), (28, 36), (33, 29), (25, 33), (16, 33)], p["M"]); c.line([(16, 33), (25, 33), (33, 29)], mul(p["M"], 1.35))
    c.rect(29, 7, 33, 11, p["P"]); c.rect(7, 29, 11, 33, p["P"]); borla(c, 20, 21, p["R"], 5)
def a_besta(c, p):
    lam(c, (6, 34), (29, 11), 2.2, 1.8, p["madeira"]); c.poly([(3, 33), (8, 38), (12, 32), (8, 28)], p["S"])
    c.line([(14, 7), (22, 8), (30, 11), (33, 19), (34, 27)], p["M"], 3); c.line([(14, 7), (18, 22), (34, 27)], (236, 232, 220))
    lam(c, (17, 23), (33, 7), .9, .9, mul(p["madeira"], 1.35)); c.poly([(31, 5), (37, 3), (35, 9)], p["P"] if p["kp"] != "pena" else p["M"])
    if p["kp"] == "pena": c.poly([(17, 23), (14, 21), (20, 17)], p["P"]); c.poly([(17, 23), (19, 26), (23, 20)], p["P"])
    c.line([(12, 29), (16, 33)], p["M"], 2); borla(c, 9, 33, p["R"], 4)
def a_canhaonaval(c, p):
    c.poly([(5, 28), (28, 28), (33, 34), (3, 34)], p["madeira"]); c.rect(5, 29, 28, 30, mul(p["madeira"], 1.25))
    lam(c, (8, 24), (34, 11), 6.0, 4.4, p["M"]); lam(c, (31, 12.5), (35, 10.5), 5.6, 5.6, mul(p["M"], .85)); c.ell(33, 7, 38, 14, (24, 20, 26))
    for t in (.12, .42, .7): q = ponto((8, 24), (34, 11), t); lam(c, (q[0] - 1, q[1] + .5), (q[0] + 1, q[1] - .5), 6.2 - t * 1.6, 6.2 - t * 1.6, p["P"])
    c.ell(2, 22, 7, 28, p["P"]); c.line([(12, 17), (11, 12)], p["R"]); c.px(11, 11, (255, 210, 90))
    for x in (6, 22): c.ell(x, 29, x + 8, 37, mul(p["madeira"], .6)); c.ell(x + 3, 32, x + 5, 34, p["M"])
ARMAS = {k[2:]: v for k, v in globals().items() if k.startswith("a_")}

def arma_sprite(w):
    if w["forma"] == "flecha":
        c = Px(40)
        flecha_artesanal(c)
        c.shade(); c.outline(); c.under(ground_shadow(40, 20, 36, 14, 3, 60))
        c.badge(w["rank"])
        return c
    if w.get("oficio") == "artesanato" and w["forma"] == "yumi":
        c = Px(40)
        arco_artesanal(c)
        c.shade(); c.outline(); c.under(ground_shadow(40, 20, 36, 14, 3, 60))
        c.badge(w["rank"])
        return c
    ing = w["ingredientes"]; prim = ing[0]["item"]; sec = ing[1]["item"]
    alq = next((i["item"] for i in ing if i.get("papel") == "banho alquímico"), None)
    mad = next((i["item"] for i in ing if i.get("papel") == "cabo/corpo"), None)
    madc = {"fogo": (120,76,44), "agua": (96,80,62), "ventos": (176,140,92), "relampago": (88,70,62), "pedra": (132,104,80)}[w["regiao"]]
    if mad and RI[w["rank"]] >= 4: madc = mul(madc, .7)
    p = {"M": METAL[w["rank"]], "P": cor_parte(prim), "kp": tipo_parte(prim), "S": cor_parte(sec), "R": ODOSHI[w["regiao"]],
         "alq": acento_alq(alq), "rank": w["rank"], "madeira": madc, "prim": prim}
    if p["kp"] == "couro" and w["forma"] in ("kunai", "tanto", "katana", "nodachi", "wakizashi", "naginata", "yari"): p["kp"] = "escama"
    c = Px(40); ARMAS[w["forma"]](c, p)
    c.shade(); c.outline(); c.under(ground_shadow(40, 20, 36, 14, 3, 60))
    r = w["rank"]
    if RI[r] >= 3: c.under(aura_layer(40, 20, 20, 19, p["alq"] or RANKC[r], 30 + 15 * (RI[r] - 3)))
    if RI[r] >= 4: c.sparkle(7, 7, big=r == "S"); c.sparkle(33, 30) if r == "S" else None
    c.badge(r); return c

# ------------------------------------------------------------------ armaduras
def textura(c, x0, y0, x1, y1, kind, col):
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if kind == "escama" and (x + (y // 2) * 2) % 4 == 0 and y % 2 == 0: c.px(x, y, mul(col, .72))
            elif kind == "casca" and (y - y0) % 4 == 3: c.px(x, y, mul(col, .65))
            elif kind == "pelo" and (x * 7 + y * 3) % 9 == 0: c.px(x, y, mul(col, 1.18))
            elif kind == "osso" and (x - x0) % 5 == 2 and y % 3 != 0: c.px(x, y, (226,218,196))
            elif kind == "tentaculo" and (x + y) % 5 == 0 and y % 3 == 0: c.px(x, y, (236,196,206))
def cravos(c, pts, col, comp=3, cima=True):
    for x, y in pts:
        if cima: c.poly([(x - 1, y), (x + 1, y), (x, y - comp)], col)
        else: c.poly([(x, y - 1), (x, y + 1), (x + comp, y)], col)
def penas(c, x0, x1, y, col, comp=5):
    for x in range(x0, x1 + 1, 2): c.line([(x, y), (x + (1 if x % 4 else -1), y + comp)], mul(col, .85 + (x % 3) * .1), 1)
def laco(c, x0, x1, y, col):
    for x in range(x0, x1 + 1, 3): c.px(x, y, col); c.px(x + 1, y + 1, col)

def tex_kind(kp):
    return {"escama": "escama", "casca": "casca", "couro": "pelo", "osso": "osso", "tentaculo": "tentaculo", "pena": "pelo"}.get(kp, "pelo")
def espinhos_de(p): return p["kx"] if p["kx"] in ("presa", "garra", "ferrao", "chifre", "espinha") else (p["kp"] if p["kp"] in ("presa", "garra", "ferrao", "chifre", "espinha") else None)

def p_zukin(c, p):
    P, S = p["P"], p["S"]
    c.ell(9, 6, 31, 30, P); c.rect(9, 18, 31, 32, P); c.poly([(7, 32), (33, 32), (30, 26), (10, 26)], mul(P, .9))
    c.ell(13, 13, 27, 27, (36, 30, 34)); c.rect(14, 20, 26, 23, mul(S, 1.0)); c.rect(14, 22, 26, 26, (36, 30, 34))
    arq = p["arq"]
    if arq in ("coelho",): c.poly([(12, 9), (10, 0), (15, 7)], P); c.poly([(28, 9), (30, 0), (25, 7)], P); c.line([(12, 7), (11, 2)], (230,190,190))
    elif arq in ("lobo", "cabra", "felino"): c.poly([(11, 10), (11, 3), (16, 8)], P); c.poly([(29, 10), (29, 3), (24, 8)], P)
    elif arq in ("lagarto", "serpente"): cravos(c, [(15, 7), (20, 5), (25, 7)], mul(P, .7), 3)
    textura(c, 10, 8, 30, 30, tex_kind(p["kp"]), P)
    if p["tem_pena"]: penas(c, 9, 13, 26, p["pena_cor"], 7); penas(c, 27, 31, 26, p["pena_cor"], 7)
    c.rect(9, 30, 31, 31, p["R"])
def p_kabuto(c, p):
    P = p["P"]; M = p["M"]
    c.ell(9, 6, 31, 26, P); textura(c, 10, 8, 30, 18, tex_kind(p["kp"]), P)
    for k in range(3): c.rect(6 + k, 20 + k * 4, 34 - k, 23 + k * 4, mul(P, .85 - k * .08)); laco(c, 7 + k, 33 - k, 21 + k * 4, p["R"])
    c.rect(13, 17, 27, 19, M); c.poly([(6, 18), (11, 15), (11, 21)], P); c.poly([(34, 18), (29, 15), (29, 21)], P)
    e = espinhos_de(p) or "pena"
    if e in ("ferrao", "chifre", "presa"):
        cor = p["Kx"] if p["kx"] in ("ferrao", "chifre", "presa") else (232,222,196)
        if sum(cor) < 260: cor = mix(cor, (170, 60, 70), .55)
        c.poly([(17, 9), (9, 2), (3, 0), (6, 5), (15, 13)], cor); c.poly([(23, 9), (31, 2), (37, 0), (34, 5), (25, 13)], cor)
        c.ell(17, 7, 23, 13, cor)
    else: penas(c, 16, 24, 1, p["pena_cor"], 7)
    c.ell(18, 8, 22, 12, M if p["rank"] != "S" else OURO)
def p_menpo(c, p):
    P = p["P"]
    c.ell(8, 5, 32, 35, P); textura(c, 9, 7, 31, 33, tex_kind(p["kp"]), P)
    c.poly([(11, 15), (18, 14), (17, 18), (12, 18)], (20, 10, 16)); c.poly([(29, 15), (22, 14), (23, 18), (28, 18)], (20, 10, 16))
    c.px(15, 16, (250, 60, 60)); c.px(25, 16, (250, 60, 60))
    c.rect(13, 25, 27, 29, (26, 18, 22))
    for x in range(14, 27, 2): c.poly([(x, 25), (x + 1, 25), (x + .5, 28)], (236, 226, 200))
    c.poly([(20, 4), (16, 0), (24, 0)], p["Kx"]); cravos(c, [(10, 10), (30, 10)], p["Kx"], 4)
    c.rect(8, 33, 32, 35, p["R"])
def colete(c, p, larg=1.0, anel=False):
    P = p["P"]; x0, x1 = int(20 - 12 * larg), int(20 + 12 * larg)
    c.poly([(x0, 8), (16, 6), (20, 10), (24, 6), (x1, 8), (x1 - 1, 34), (x0 + 1, 34)], P)
    textura(c, x0 + 1, 10, x1 - 1, 33, tex_kind(p["kp"]), P)
    rows = range(14, 34, 5) if not anel else range(12, 34, 3)
    for y in rows: c.line([(x0 + 1, y), (x1 - 1, y)], mul(P, .72)); laco(c, x0 + 2, x1 - 2, y + 1, p["R"])
    c.line([(20, 10), (20, 33)], mul(P, .66))
def p_haramaki(c, p):
    colete(c, p, .9); c.rect(8, 22, 32, 25, p["S"]); c.rect(8, 23, 32, 23, p["R"])
    if p["kp"] in ("couro", "pena") or p["arq"] in ("lobo", "javali", "urso", "felino", "coelho"):
        for x in range(9, 32, 2): c.px(x, 7 + (x % 3 == 0), mul(p["P"], 1.3))
    if espinhos_de(p): cravos(c, [(12, 22), (28, 22)], p["Kx"], 3, cima=False)
def p_do(c, p):
    if p["kp"] == "casca":  # casco/carapaça: couraça abaulada de placas
        P = p["P"]; c.ell(7, 5, 33, 36, P); c.rect(9, 30, 31, 34, mul(P, .8))
        for (x, y) in ((14, 12), (22, 12), (10, 20), (18, 20), (26, 20), (14, 27), (22, 27)):
            c.poly([(x, y - 3), (x + 3, y - 1), (x + 3, y + 2), (x, y + 4), (x - 3, y + 2), (x - 3, y - 1)], mul(P, 1.12)); c.px(x, y, mul(P, .7))
        c.rect(4, 7, 9, 14, p["S"]); c.rect(31, 7, 36, 14, p["S"]); laco(c, 9, 31, 33, p["R"])
        e = espinhos_de(p)
        if e: cravos(c, [(8, 22), (32, 22)], p["Kx"], 3, cima=False)
        return
    colete(c, p); c.rect(5, 8, 10, 16, mul(p["P"], 1.1)); c.rect(30, 8, 35, 16, mul(p["P"], 1.1)); c.rect(5, 10, 10, 11, p["R"]); c.rect(30, 10, 35, 11, p["R"])
    e = espinhos_de(p)
    if e == "garra": [c.poly([(20, 18), (20 + 9 * math.cos(a), 18 + 9 * math.sin(a)), (20 + 6 * math.cos(a + .3), 18 + 6 * math.sin(a + .3))], p["Kx"]) for a in (-2.6, -2.1, -1.57, -1.05, -.5)]
    elif e in ("presa", "chifre", "ferrao"): cravos(c, [(11, 20), (29, 20), (11, 27), (29, 27)], p["Kx"], 4, cima=False)
    elif p["kx"] == "pena": penas(c, 10, 30, 33, p["pena_cor"], 4)
    if p["kp"] in ("couro",) and p["arq"] in ("urso", "lobo", "felino", "javali"):
        for x in range(9, 32, 2): c.px(x, 7, mul(p["P"], 1.35)); c.px(x + 1, 8, mul(p["P"], 1.2))
def p_oyoroi(c, p):
    P = p["P"]
    c.poly([(9, 6), (16, 4), (20, 8), (24, 4), (31, 6), (30, 26), (10, 26)], P); textura(c, 10, 8, 30, 25, tex_kind(p["kp"]), P)
    for y in (12, 17, 22): c.line([(10, y), (30, y)], mul(P, .7)); laco(c, 11, 29, y + 1, p["R"])
    for sx in (2, 31):
        c.rect(sx, 6, sx + 7, 22, mul(P, .92))
        for y in range(8, 22, 3): c.line([(sx, y), (sx + 7, y)], mul(P, .7)); c.px(sx + 3, y + 1, p["R"])
    for k, x in enumerate((9, 15, 21, 27)): c.rect(x, 27, x + 4, 35, mul(P, .85)); c.line([(x, 30), (x + 4, 30)], p["R"])
    c.ell(16, 12, 24, 20, p["Kx"] if p["kx"] not in ("couro",) else p["S"]); c.ell(18, 14, 22, 18, OURO if p["rank"] == "S" else p["M"])
def luvas(c, p, dedos=True, placas=0):
    P, S = p["P"], p["S"]
    for x0 in (3, 21):
        c.rect(x0 + 2, 19, x0 + 14, 34, S if placas else P); c.rect(x0, 10, x0 + 15, 21, P)
        if dedos:
            for k in range(4): c.rect(x0 + 1 + k * 4, 4 + (k in (1, 2)) * -1, x0 + 3 + k * 4, 11, mul(P, .92))
        textura(c, x0 + 1, 11, x0 + 14, 20, tex_kind(p["kp"]), P)
        for k in range(placas): c.rect(x0 + 2, 22 + k * 4, x0 + 14, 24 + k * 4, mul(p["M"], .95)); c.px(x0 + 8, 23 + k * 4, p["R"])
        c.line([(x0 + 2, 33), (x0 + 14, 33)], p["R"])
        e = espinhos_de(p)
        if e: cravos(c, [(x0 + 3 + k * 4, 11) for k in range(3)] if not dedos else [(x0 + 2 + k * 4, 14) for k in range(4)], p["Kx"], 4)
        if p["tem_pena"] and not e: penas(c, x0 + 2, x0 + 13, 33, p["pena_cor"], 3)
        if p["kp"] == "tentaculo": [c.px(x0 + 3 + k * 3, 16, (240,200,210)) for k in range(4)]
def p_tekko(c, p): luvas(c, p, True, 0)
def p_kote(c, p): luvas(c, p, False, 3)
def p_yugake(c, p):
    P = p["P"]
    c.rect(10, 18, 28, 35, p["S"]); c.rect(8, 8, 30, 20, P); textura(c, 9, 9, 29, 19, tex_kind(p["kp"]), P)
    for k in range(3): c.rect(9 + k * 6, 2, 13 + k * 6, 9, mul(P, .9))
    c.rect(28, 10, 33, 15, mul(P, .9)); c.line([(10, 26), (28, 26)], p["R"], 2)
    penas(c, 25, 33, 18, p["pena_cor"], 9); c.ell(16, 11, 22, 17, (240, 210, 80)); c.px(19, 14, (20, 16, 20))
def p_suneate(c, p):
    P, S = p["P"], p["S"]
    for x0 in (7, 22):
        c.rect(x0, 6, x0 + 10, 34, S); c.ell(x0, 12, x0 + 10, 20, mul(P, 1.1))
        for k in range(3): c.rect(x0 + 1 + k * 3, 18, x0 + 2 + k * 3, 33, P)
        textura(c, x0 + 1, 18, x0 + 9, 33, tex_kind(p["kp"]), P)
        for y in (9, 24, 31): c.line([(x0, y), (x0 + 10, y)], p["R"])
        e = espinhos_de(p)
        if e: cravos(c, [(x0 + 5, 13)], p["Kx"], 4)
def p_haidate(c, p):
    P = p["P"]
    c.rect(6, 4, 34, 8, p["R"]); c.rect(6, 6, 34, 6, mul(p["R"], 1.3))
    for x0 in (6, 21):
        c.rect(x0, 9, x0 + 13, 32, P); textura(c, x0, 9, x0 + 13, 32, tex_kind(p["kp"]), P)
        for y in range(12, 32, 4): c.line([(x0, y), (x0 + 13, y)], mul(P, .7)); c.px(x0 + 6, y + 1, p["R"])
    c.line([(20, 9), (20, 32)], (30, 24, 28))
    if p["kx"] in ("pena",): penas(c, 6, 33, 31, p["pena_cor"], 4)
    if espinhos_de(p): cravos(c, [(10, 10), (30, 10)], p["Kx"], 3)
def p_hakama(c, p):
    P = p["P"]
    c.rect(8, 4, 32, 9, p["R"]); c.poly([(8, 9), (32, 9), (36, 34), (22, 34), (20, 18), (18, 34), (4, 34)], P)
    textura(c, 6, 10, 34, 33, tex_kind(p["kp"]), P)
    for x in (12, 16, 25, 29): c.line([(x, 11), (x - (2 if x < 20 else -2), 33)], mul(P, .72))
    c.line([(8, 7), (32, 7)], mul(p["R"], 1.3))
def pes(c, p, alto=12, dividido=False, sandalia=False):
    P, S = p["P"], p["S"]
    for x0 in (3, 21):
        if sandalia:
            c.rect(x0, 29, x0 + 15, 33, (200, 174, 110)); c.line([(x0, 31), (x0 + 15, 31)], (170, 140, 80))
            c.rect(x0 + 1, 26, x0 + 14, 29, P); c.line([(x0 + 4, 26), (x0 + 9, 18)], p["R"], 2); c.line([(x0 + 12, 26), (x0 + 9, 18)], p["R"], 2)
            c.rect(x0 + 6, 14, x0 + 11, 20, S)
            textura(c, x0 + 1, 26, x0 + 14, 29, tex_kind(p["kp"]), P)
        else:
            top = 30 - alto - 6
            c.rect(x0 + 2, top, x0 + 11, 30, P); c.rect(x0 + 2, 26, x0 + 15, 33, P)
            if dividido: c.line([(x0 + 13, 27), (x0 + 13, 33)], (30, 24, 28))
            c.rect(x0 + 1, top, x0 + 12, top + 3, S); c.line([(x0 + 2, top + 1), (x0 + 11, top + 1)], p["R"])
            textura(c, x0 + 3, top + 4, x0 + 11, 32, tex_kind(p["kp"]) if p["arq"] not in ("felino",) else "pelo", P)
            if p["arq"] == "felino":
                for k in range(4): c.px(x0 + 4 + (k * 3) % 7, top + 6 + k * 3, mul(P, .5))
            c.rect(x0 + 2, 33, x0 + 15, 34, mul(P, .55))
        e = espinhos_de(p)
        if e and not sandalia: cravos(c, [(x0 + 15, 30)], p["Kx"], 3, cima=False)
        if p["tem_pena"] and not sandalia: penas(c, x0 + 1, x0 + 11, 30 - alto - 6 + 3, p["pena_cor"], 3)
def p_waraji(c, p): pes(c, p, sandalia=True)
def p_tabi(c, p): pes(c, p, 14, True)
def p_jikatabi(c, p): pes(c, p, 10, True)
def p_sode(c, p):
    P = p["P"]
    for x0 in (3, 22):
        c.poly([(x0, 6), (x0 + 15, 4), (x0 + 15, 32), (x0, 34)], P); textura(c, x0, 6, x0 + 15, 33, tex_kind(p["kp"]), P)
        for y in range(9, 33, 4): c.line([(x0, y + 1), (x0 + 15, y)], mul(P, .7)); laco(c, x0 + 1, x0 + 14, y + 1, p["R"])
    c.rect(18, 4, 22, 10, p["S"])
    if p["kx"] == "osso": [c.rect(x0 + 6, 6, x0 + 8, 32, (226, 218, 196)) for x0 in (3, 22)]
def p_jinbaori(c, p):
    P = p["P"]
    c.poly([(12, 4), (28, 4), (35, 32), (5, 32)], P); c.poly([(16, 4), (24, 4), (20, 16)], (30, 24, 28))
    textura(c, 6, 8, 34, 31, "pelo", P)
    for row in range(4):
        y = 14 + row * 5
        for x in range(8 - row, 33 + row, 3): c.poly([(x, y), (x + 3, y), (x + 1.5, y + 5)], mul(P, .8 + .1 * ((x + row) % 3)))
    penas(c, 5, 35, 31, mul(P, 1.1), 5); c.rect(14, 4, 26, 6, p["R"]); c.ell(18, 6, 22, 10, OURO if p["rank"] == "S" else p["M"])
PECAS = {"Zukin": p_zukin, "Kabuto": p_kabuto, "Menpō": p_menpo, "Haramaki": p_haramaki, "Dō": p_do, "Ō-yoroi": p_oyoroi,
         "Tekkō": p_tekko, "Kote": p_kote, "Yugake": p_yugake, "Suneate": p_suneate, "Haidate": p_haidate, "Hakama": p_hakama,
         "Waraji": p_waraji, "Tabi": p_tabi, "Jika-tabi": p_jikatabi, "Sode": p_sode, "Jinbaori": p_jinbaori}

def armadura_sprite(a):
    ing = [i for i in a["ingredientes"] if not i["item"].startswith("barra-")]
    prim = ing[0]["item"]
    seg = next((i["item"] for i in ing[1:] if MAT.get(i["item"], {}).get("origem")), prim)
    extra = next((i["item"] for i in ing if i.get("papel") == "parte de outra criatura"), seg)
    pena = next((i["item"] for i in ing if tipo_parte(i["item"]) == "pena"), None)
    kx = tipo_parte(seg)
    p = {"P": cor_parte(prim), "kp": tipo_parte(prim), "S": cor_parte(extra), "kx": kx, "Kx": cor_parte(seg),
         "R": ODOSHI[a["regiao"]], "M": METAL[a["rank"]], "rank": a["rank"],
         "arq": ANI.get(MAT.get(prim, {}).get("origem") or (a["animais"] or [""])[0], {}).get("arquetipo", ""),
         "tem_pena": bool(pena), "pena_cor": cor_parte(pena) if pena else (200, 190, 170)}
    if p["kp"] in ("presa", "garra", "ferrao", "chifre", "espinha"):  # peça feita de presa/ferrão: corpo da cor do animal, cravos da parte
        p["Kx"] = p["P"]; p["kx"] = p["kp"]; p["P"] = cor_animal(MAT.get(prim, {}).get("origem")); p["kp"] = "casca"
    if p["kx"] not in ("presa", "garra", "ferrao", "chifre", "espinha") and p["Kx"] == p["P"]: p["Kx"] = (232, 222, 196)
    c = Px(40); PECAS[a["peca"]](c, p)
    c.shade(); c.outline(); c.under(ground_shadow(40, 20, 36, 15, 3, 60))
    r = a["rank"]
    if RI[r] >= 3: c.under(aura_layer(40, 20, 20, 19, RANKC[r], 30 + 15 * (RI[r] - 3)))
    if RI[r] >= 4: c.sparkle(34, 5, big=r == "S"); c.sparkle(5, 30) if r == "S" else None
    c.badge(r); return c

# ------------------------------------------------------------------ gerar
feitos = []
for w in dados["armas"]:
    arma_sprite(w).save(f"{OUT}/{w['sprite']}.png", 2); feitos.append((w, f"{OUT}/{w['sprite']}.png"))
for a in dados["armaduras"]:
    armadura_sprite(a).save(f"{OUT}/{a['sprite']}.png", 2); feitos.append((a, f"{OUT}/{a['sprite']}.png"))
print("sprites", len(feitos))

if len(sys.argv) > 3:  # folha de contato com nomes
    from PIL import ImageFont
    try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
    except Exception: font = ImageFont.load_default()
    def folha(itens, path, titulo):
        cols, cw, ch = 6, 190, 112; rows = (len(itens) + cols - 1) // cols
        im = Image.new("RGBA", (cols * cw, rows * ch + 30), (34, 32, 40, 255)); d = ImageDraw.Draw(im)
        d.text((10, 8), titulo, fill=(240, 230, 210), font=font)
        for k, (e, f) in enumerate(itens):
            x, y = (k % cols) * cw, (k // cols) * ch + 30
            d.rectangle([x + 2, y + 2, x + cw - 3, y + ch - 3], fill=(46, 43, 54, 255))
            s = Image.open(f).convert("RGBA"); im.paste(s, (x + (cw - 80) // 2, y + 4), s)
            nome = e["nome"]; d.text((x + 6, y + 86), nome[:30], fill=(240, 232, 214), font=font)
            sub = f"{e.get('tipo') or e.get('slot')} · {e['rank']} · {e['regiao']}"
            d.text((x + 6, y + 98), sub[:32], fill=(170, 164, 150), font=font)
        im.save(path)
    base = sys.argv[3]
    folha([f for f in feitos if "atk" in f[0]], base.replace(".png", "-armas.png"), "Armas v2 (60)")
    arm = [f for f in feitos if "def" in f[0]]
    folha(arm[:45], base.replace(".png", "-armaduras-1.png"), "Armaduras v2 (1-45: Fogo, Água, Vento)")
    folha(arm[45:], base.replace(".png", "-armaduras-2.png"), "Armaduras v2 (46-90: Vento, Relâmpago, Pedra)")
