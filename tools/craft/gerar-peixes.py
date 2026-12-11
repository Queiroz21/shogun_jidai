# Tiles de pesca (34px) e sprites de item dos peixes (80px), com forma própria por espécie.
# Uso: python3 gerar-peixes.py data/oficios.json <pasta saída>  (gera tiles/ e itens/)
import sys, math, random
sys.path.insert(0, __import__("os").path.dirname(__file__))
from pixel_base import *

def slug(t):
    import unicodedata, re
    t = unicodedata.normalize("NFD", str(t)); t = "".join(c for c in t if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")

EYE = (20, 16, 22); WHITE = (250, 250, 244); GOLD = (240, 196, 70)

# ---------------------------------------------------------------- peixe paramétrico (vista lateral, cabeça à direita)
def peixe(c, x0, y0, L, H, sp):
    """L = comprimento total (com cauda), H = altura máxima do corpo. sp = especificação."""
    p = sp.get("pico", .6); e = sp.get("nariz", 2.2); tb = sp.get("cauda_frac", .2); ped = sp.get("pedunculo", .22)
    back, belly = sp["dorso"], sp["ventre"]; fin = sp.get("nadadeira", mul(back, .85))
    cy = y0 + H // 2 + 2; Lb = L * (1 - tb); xb = x0 + L * tb  # corpo começa em xb
    def half(s):  # s 0 (pedúnculo) .. 1 (focinho)
        if s < 0 or s > 1: return 0
        if s < p: k = s / p; return H / 2 * (ped + (1 - ped) * (1 - (1 - k) ** 2))
        k = (s - p) / (1 - p); return H / 2 * max(0, 1 - k ** e) ** .5
    up, dn = sp.get("cima", 1.0), sp.get("baixo", 1.0)
    # ---- cauda
    tx = xb; ty = cy; tw = L * tb + 1; th = H * sp.get("cauda_alt", .55)
    tc = sp.get("cor_cauda", fin); tipo = sp.get("cauda", "bifurcada")
    if tipo == "bifurcada": c.poly([(tx + 1, ty - 1), (tx - tw, ty - th), (tx - tw * .55, ty), (tx - tw, ty + th), (tx + 1, ty + 1)], tc)
    elif tipo == "lunar": c.poly([(tx + 1, ty), (tx - tw * .6, ty - th * 1.15), (tx - tw, ty - th * 1.2), (tx - tw * .35, ty), (tx - tw, ty + th * 1.2), (tx - tw * .6, ty + th * 1.15)], tc)
    elif tipo == "redonda":
        c.poly([(tx + 1, ty - 2), (tx - tw * .6, ty - th * .75), (tx - tw * .6, ty + th * .75), (tx + 1, ty + 2)], tc)
        c.ell(tx - tw, ty - th * .8, tx - tw * .25, ty + th * .8, tc)
    elif tipo == "reta": c.poly([(tx + 1, ty - 1), (tx - tw, ty - th), (tx - tw, ty + th), (tx + 1, ty + 1)], tc)
    elif tipo == "veu":
        c.poly([(tx + 1, ty), (tx - tw * 1.2, ty - th * 1.1), (tx - tw * .7, ty - th * .2), (tx - tw * 1.3, ty + th * .3), (tx - tw * .8, ty + th * 1.2)], tc)
        c.line([(tx - 1, ty), (tx - tw, ty - th * .7)], mul(tc, 1.25))
    elif tipo == "hetero": c.poly([(tx + 1, ty), (tx - tw, ty - th * 1.2), (tx - tw * .4, ty + 1), (tx - tw * .7, ty + th * .6)], tc)
    elif tipo == "lobada":
        c.poly([(tx + 1, ty), (tx - tw * .8, ty - th), (tx - tw, ty), (tx - tw * .8, ty + th)], tc); c.ell(tx - tw - 2, ty - 1, tx - tw + 1, ty + 1, tc)
    # ---- dorsal / anal
    dt = sp.get("dorsal", "baixa")
    def topo(s): return cy - half(s) * up
    def base(s): return cy + half(s) * dn
    X = lambda s: xb + s * Lb
    if dt == "baixa": c.poly([(X(.4), topo(.4) + 1), (X(.5), topo(.5) - H * .28), (X(.62), topo(.62) + 1)], fin)
    elif dt == "alta": c.poly([(X(.32), topo(.32) + 1), (X(.45), topo(.45) - H * .5), (X(.66), topo(.66) + 1)], fin)
    elif dt == "longa": c.poly([(X(.12), topo(.12) + 1), (X(.3), topo(.3) - H * .3), (X(.7), topo(.7) - H * .32), (X(.78), topo(.78) + 1)], fin)
    elif dt == "vela": c.poly([(X(.25), topo(.25) + 1), (X(.55), topo(.55) - H * .9), (X(.72), topo(.72) - H * .7), (X(.8), topo(.8) + 1)], fin)
    elif dt == "espinhos":
        for s in (.3, .4, .5, .6, .7): c.line([(X(s), topo(s)), (X(s - .05), topo(s) - H * .45)], fin)
        c.poly([(X(.28), topo(.28) + 1), (X(.3), topo(.3) - H * .3), (X(.72), topo(.72) - H * .3), (X(.74), topo(.74) + 1)], mul(fin, 1.1))
    elif dt == "dragao":
        for i, s in enumerate((.15, .25, .35, .45, .55, .65, .75)): c.poly([(X(s - .05), topo(s) + 1), (X(s - .03), topo(s) - H * (.35 if i % 2 else .5)), (X(s + .05), topo(s) + 1)], fin)
    elif dt == "dupla": c.poly([(X(.5), topo(.5) + 1), (X(.6), topo(.6) - H * .4), (X(.66), topo(.66) + 1)], fin); c.poly([(X(.2), topo(.2) + 1), (X(.24), topo(.24) - H * .25), (X(.3), topo(.3) + 1)], fin)
    if sp.get("anal", True): c.poly([(X(.22), base(.22) - 1), (X(.28), base(.28) + H * .22), (X(.38), base(.38) - 1)], fin)
    # ---- corpo pixel a pixel (dorso escuro -> ventre claro)
    pat = sp.get("padrao"); pc = sp.get("cor_padrao", mul(back, .55)); random.seed(sp.get("seed", 1))
    manchas = [(random.random() * .7 + .1, random.random() * 1.6 - .9, random.random() * .08 + .07) for _ in range(5)]
    for x in range(int(xb), int(xb + Lb) + 1):
        s = (x - xb) / Lb; h = half(s)
        if h <= 0: continue
        for y in range(int(cy - h * up), int(cy + h * dn) + 1):
            v = (y - cy) / (h * (up if y < cy else dn) + .01)  # -1 topo, 1 base
            t = min(1, max(0, (v + .25) / .9)); col = mix(back, belly, t)
            if v < -.75: col = mul(col, 1.18)
            if v > .8: col = mul(col, .82)
            if pat == "pintas" and v < .45 and (x * 7 + y * 13) % 11 == 0: col = pc
            elif pat == "faixa" and abs(v + .05) < .2: col = pc
            elif pat == "faixas_long" and v < .6 and int((v + 1) * 5) % 2 == 0 and v > -.8: col = mix(col, pc, .6)
            elif pat == "barras" and v < .6 and int(s * 9) % 2 == 0: col = mix(col, pc, .55)
            elif pat == "tigre" and v < 0 and (x + int(abs(v) * 4) * 2) % 4 == 0: col = pc
            elif pat == "manchas" and any(math.hypot(s - a, (v - b) * .3) < r for a, b, r in manchas): col = pc
            elif pat == "escamas" and (x + (y % 2) * 2) % 4 == 0 and v < .5: col = mul(col, 1.2)
            elif pat == "placas" and any(abs(v - b) < .14 for b in (-.62, .0)) and x % 4 in (0, 1): col = mix(col, (236, 226, 200), .55)
            elif pat == "placas" and v < .7 and (x + (y // 3) * 2) % 4 == 0 and y % 3 == 0: col = mul(col, .8)
            elif pat == "brilho" and (x * 3 + y * 5) % 9 == 0: col = (255, 255, 255)
            elif pat == "pontos_brancos" and (x * 5 + y * 11) % 13 == 0: col = (236, 240, 255)
            elif pat == "raio" and abs((y - cy) - (2 if (x // 3) % 2 else -2) * (1 - abs(((x % 3) - 1)))) < .7 and abs(v) < .6: col = pc
            elif pat == "espiral" and int(math.hypot(x - X(.55), y - cy) * 1.1) % 3 == 0: col = mix(col, pc, .6)
            elif pat == "rubra" and v > .1: col = mix(col, pc, .8)
            elif pat == "traseira" and s < .45: col = mix(col, pc, .75 * (1 - s / .45) + .2)
            if pat == "listras_ventre" and v > 0 and y % 2 == 0: col = pc
            c.px(x, y, col)
    # ---- detalhes
    ex, ey = X(sp.get("olho_s", .86)), cy - h_eye(half, sp) * up
    gx = X(.74)
    for y in range(int(cy - half(.74) * up * .7), int(cy + half(.74) * dn * .7) + 1): c.px(gx + (1 if abs(y - cy) > half(.74) * .4 else 0), y, mul(c.img.getpixel((int(gx), int(y)))[:3], .82) if c.img.getpixel((int(gx), int(y)))[3] else mix(back, belly, .5))
    c.poly([(gx - 1, cy + 1), (gx - 5, cy + 3), (gx - 2, cy + 3)], mul(fin, 1.05))  # peitoral
    if sp.get("olho", True):
        if sp.get("olho_grande"): c.rect(ex - 1, ey - 1, ex + 1, ey + 1, WHITE); c.px(ex, ey, EYE); c.px(ex + 1, ey, EYE)
        else: c.px(ex, ey, EYE); c.px(ex - 1, ey, WHITE if sp.get("brilho_olho", True) else EYE)
    nx = X(1);
    if sp.get("bico"): c.line([(nx - 1, cy - 1), (nx + sp["bico"], cy - 1)], sp.get("cor_bico", mul(back, 1.1)))
    if sp.get("barbilhoes"):
        bc = sp.get("cor_barba", mul(belly, .8))
        c.line([(nx - 1, cy + 1), (nx + 2, cy + 3), (nx + 3, cy + 5)], bc); c.line([(nx - 2, cy), (nx + 1, cy + 4)], bc)
        if sp.get("barbilhoes") == "longos": c.line([(nx - 1, cy - 1), (nx + 3, cy - 2), (nx + 5, cy)], bc)
    if sp.get("dentes"): c.line([(nx - 4, cy + 1), (nx, cy + 1)], (70, 20, 26)); c.px(nx - 3, cy + 1, WHITE); c.px(nx - 1, cy + 1, WHITE)
    if sp.get("gancho"): c.poly([(nx - 2, cy - 1), (nx + 1, cy + 1), (nx - 2, cy + 2)], mul(back, .8))
    if sp.get("coroa"):
        cx_ = X(.82); ty_ = topo(.82)
        c.poly([(cx_ - 3, ty_), (cx_ - 3, ty_ - 3), (cx_ - 1, ty_ - 1), (cx_, ty_ - 4), (cx_ + 1, ty_ - 1), (cx_ + 3, ty_ - 3), (cx_ + 3, ty_)], GOLD)
    if sp.get("chifres"):
        c.line([(X(.8), topo(.8)), (X(.74), topo(.8) - 4)], GOLD); c.line([(X(.86), topo(.86)), (X(.84), topo(.86) - 4)], GOLD)
    if sp.get("isca"):
        c.line([(X(.9), topo(.9)), (X(.98), topo(.9) - 5), (nx + 3, topo(.9) - 4)], mul(back, 1.4)); c.ell(nx + 2, topo(.9) - 6, nx + 5, topo(.9) - 3, (255, 250, 160))
    if sp.get("finletas"):
        for s in (.08, .14, .2): c.px(X(s), topo(s) - 1, sp["finletas"]); c.px(X(s), base(s) + 1, sp["finletas"])
    return cy

def h_eye(half, sp): return half(sp.get("olho_s", .86)) * sp.get("olho_v", .35)

# ---------------------------------------------------------------- formas especiais
def camarao(c, x0, y0, L, H, sp):
    col = sp["dorso"]; cy = y0 + H // 2 + 3
    for i in range(6):
        a = math.pi * (.15 + i * .14); r = L * .32
        x = x0 + L * .5 + math.cos(a) * r; y = cy - math.sin(a) * r * .65 + 3
        c.ell(x - 3, y - 3, x + 3, y + 3, col if i % 2 else mul(col, 1.12))
    c.poly([(x0 + L * .14, cy + 2), (x0, cy - 2), (x0 + 2, cy + 6)], mul(col, .85))
    hx, hy = x0 + L * .82, cy + 1
    c.ell(hx - 3, hy - 3, hx + 4, hy + 3, mul(col, 1.05)); c.px(hx + 2, hy - 2, EYE)
    c.line([(hx + 3, hy - 2), (hx + L * .3, hy - 7)], mul(col, .8)); c.line([(hx + 3, hy - 1), (hx + L * .35, hy - 3)], mul(col, .8))
    for k in range(4): c.line([(x0 + L * (.4 + k * .1), cy + 4), (x0 + L * (.38 + k * .1), cy + 7)], mul(col, .75))
    return cy
def lula(c, x0, y0, L, H, sp):
    col = sp["dorso"]; cy = y0 + H // 2 + 2; xm = x0 + L * .55
    c.poly([(x0, cy), (x0 + L * .14, cy - H * .5), (x0 + L * .14, cy + H * .5)], mul(col, .85))  # nadadeira
    c.ell(x0 + 3, cy - H * .38, xm + 2, cy + H * .38, col)
    c.ell(x0 + 5, cy - H * .3, xm - 2, cy - H * .05, mul(col, 1.2))
    for k in range(5):
        yy = cy - 3 + k * 1.6; c.line([(xm, yy), (xm + L * .2, yy + (k - 2) * .6), (xm + L * .42, yy + (k - 2) * 1.4)], mul(col, .9))
    c.ell(xm - 2, cy - 3, xm + 3, cy + 3, mul(col, 1.05)); c.rect(xm, cy - 2, xm + 1, cy - 1, WHITE); c.px(xm + 1, cy - 1, EYE)
    if sp.get("padrao") == "pontos_brancos":
        for k in range(5): c.px(x0 + 6 + k * 3, cy - 1 + (k % 2) * 2, (180, 240, 255))
    return cy
def enguia(c, x0, y0, L, H, sp):
    col, bel = sp["dorso"], sp["ventre"]; cy = y0 + H // 2 + 2; th = max(2, H * .28)
    for x in range(int(x0), int(x0 + L)):
        s = (x - x0) / L; y = cy + math.sin(s * math.pi * 2.2) * H * .28; w = th * (.4 + .6 * min(1, s * 3))
        for yy in range(int(y - w), int(y + w) + 1): c.px(x, yy, col if yy < y + w * .3 else bel)
        if sp.get("padrao") == "raio" and x % 4 == 0: c.px(x, int(y), sp["cor_padrao"])
    hx = x0 + L - 3; hy = cy + math.sin(math.pi * 2.2) * H * .28
    c.ell(hx - 3, hy - th - 1, hx + 3, hy + th, col)
    if sp.get("olho", True): c.px(hx + 1, hy - 1, EYE)
    c.line([(x0 + 4, cy - th - 1 + math.sin(.3) * 2), (x0 + L * .8, hy - th - 1)], mul(col, .8))
    return cy
def raia(c, x0, y0, L, H, sp):
    col = sp["dorso"]; cx = x0 + L * .55; cy = y0 + H // 2 + 2
    c.line([(cx - L * .2, cy), (x0 - 1, cy + 2)], mul(col, .7))
    c.poly([(cx + L * .3, cy), (cx, cy - H * .75), (cx - L * .3, cy), (cx, cy + H * .45)], col)
    c.poly([(cx + L * .3, cy), (cx + L * .1, cy - H * .2), (cx - L * .2, cy)], mul(col, 1.2))
    c.line([(cx + L * .3, cy - 1), (cx + L * .38, cy - 3)], col); c.line([(cx + L * .3, cy + 1), (cx + L * .38, cy + 2)], col)
    c.px(cx + L * .18, cy - 2, EYE); c.px(cx + L * .18, cy + 1, EYE)
    if sp.get("padrao") == "pontos_brancos":
        for dx, dy in ((-4, -5), (2, -7), (-2, 2), (5, -2), (-8, -1)): c.px(cx + dx, cy + dy, (255, 255, 230))
    return cy
def linguado(c, x0, y0, L, H, sp):
    col = sp["dorso"]; cy = y0 + H // 2 + 2
    c.poly([(x0 + L * .2, cy), (x0, cy - H * .35), (x0, cy + H * .35)], mul(col, .85))
    c.ell(x0 + L * .14, cy - H * .52, x0 + L, cy + H * .52, mul(col, .8)); c.ell(x0 + L * .18, cy - H * .42, x0 + L - 2, cy + H * .42, col)
    random.seed(7)
    for _ in range(8):
        x, y = x0 + L * (.25 + random.random() * .55), cy + (random.random() - .5) * H * .6; c.ell(x, y, x + 1, y + 1, mul(col, .6))
    for k in range(int(L * .2), int(L * .95), 2): c.px(x0 + k, cy - H * .5, mul(col, .7)); c.px(x0 + k, cy + H * .5, mul(col, .7))
    c.px(x0 + L * .82, cy - 3, EYE); c.px(x0 + L * .88, cy - 1, EYE); c.px(x0 + L * .82, cy - 4, WHITE)
    return cy
def baiacu(c, x0, y0, L, H, sp):
    col, bel = sp["dorso"], sp["ventre"]; cx, cy = x0 + L * .55, y0 + H // 2 + 2; r = H * .62
    c.poly([(x0 + L * .2, cy), (x0, cy - 4), (x0, cy + 4)], mul(col, .85))
    for k in range(12):
        a = k / 12 * math.tau; c.line([(cx + math.cos(a) * r, cy + math.sin(a) * r), (cx + math.cos(a) * (r + 3), cy + math.sin(a) * (r + 3))], mul(col, .6))
    c.ell(cx - r, cy - r, cx + r, cy + r, col); c.d.chord([cx - r, cy - r, cx + r, cy + r], 20, 160, fill=bel + (255,))
    for dx, dy in ((-4, -4), (1, -6), (4, -2), (-2, -1)): c.ell(cx + dx, cy + dy, cx + dx + 1, cy + dy + 1, sp.get("cor_padrao", (100, 60, 130)))
    c.rect(cx + r * .45, cy - 3, cx + r * .45 + 2, cy - 1, WHITE); c.px(cx + r * .45 + 1, cy - 2, EYE)
    c.px(cx + r, cy + 1, (150, 60, 60))
    return cy
def lanterna(c, x0, y0, L, H, sp):
    col = sp["dorso"]; cx, cy = x0 + L * .5, y0 + H // 2 + 3; r = H * .55
    c.poly([(x0 + L * .2, cy), (x0, cy - 5), (x0, cy + 5)], mul(col, .85))
    c.ell(cx - r * 1.1, cy - r, cx + r, cy + r, col)
    c.poly([(cx + r * .2, cy + 1), (cx + r + 1, cy - 2), (cx + r + 1, cy + r * .7)], (60, 10, 20))
    for k in range(4): c.px(cx + r * .4 + k * 2, cy - 1 + (k % 2), WHITE); c.px(cx + r * .4 + k * 2, cy + r * .6 - (k % 2), WHITE)
    c.rect(cx, cy - r * .55, cx + 2, cy - r * .55 + 2, (255, 250, 200)); c.px(cx + 1, cy - r * .55 + 1, EYE)
    c.line([(cx - 1, cy - r), (cx + 3, cy - r - 5), (cx + r + 2, cy - r - 4)], mul(col, 1.6))
    c.ell(cx + r + 1, cy - r - 6, cx + r + 4, cy - r - 3, (255, 250, 150))
    for k in range(4): c.px(cx - r + 2 + k * 3, cy + 2 + (k % 2) * 2, (120, 220, 255))
    return cy

ESPECIAL = {"camarao": camarao, "lula": lula, "enguia": enguia, "raia": raia, "linguado": linguado, "baiacu": baiacu, "lanterna": lanterna}

# ---------------------------------------------------------------- espécies (por slug do nome)
SILVER = (206, 212, 222); CREAM = (240, 230, 200)
SP = {
 "lambari-de-riacho": dict(dorso=(140, 150, 120), ventre=SILVER, cor_cauda=(220, 80, 50), padrao="faixa", cor_padrao=(230, 236, 240), tam=.72, H=.34),
 "peixe-gato-do-oasis": dict(dorso=(168, 140, 96), ventre=CREAM, nariz=5, pico=.72, barbilhoes="longos", cauda="redonda", padrao="pintas", cor_padrao=(110, 84, 50), H=.33),
 "truta-pedrisco": dict(dorso=(110, 120, 100), ventre=(232, 228, 214), cauda="reta", padrao="pintas", cor_padrao=(46, 46, 40), H=.32),
 "tilapia-do-mangue": dict(dorso=(96, 120, 100), ventre=(200, 210, 196), H=.5, pico=.55, dorsal="longa", padrao="barras", cor_padrao=(50, 70, 56), cauda="reta"),
 "cascudo-de-caverna": dict(dorso=(96, 84, 70), ventre=(160, 150, 130), dorsal="vela", padrao="placas", nariz=4, pico=.8, cauda="reta", H=.36, barbilhoes=True),
 "sardinha-prateada": dict(dorso=(60, 100, 160), ventre=(226, 232, 240), H=.26, tam=.76, padrao="faixa", cor_padrao=(140, 180, 220)),
 "tainha-de-mare": dict(dorso=(110, 124, 140), ventre=(220, 226, 230), padrao="faixas_long", cor_padrao=(70, 80, 96), dorsal="dupla", H=.3),
 "camarao-de-areia": dict(forma="camarao", dorso=(236, 150, 120), ventre=CREAM, tam=.8),
 "carpa-malhada": dict(dorso=(236, 232, 220), ventre=(250, 246, 236), padrao="manchas", cor_padrao=(40, 36, 40), barbilhoes=True, H=.42, cauda="bifurcada", nadadeira=(200, 196, 190)),
 "bagre-das-dunas": dict(dorso=(196, 160, 90), ventre=(244, 232, 196), barbilhoes="longos", nariz=4, pico=.68, H=.33, padrao=None),
 "truta-arco-iris-serrana": dict(dorso=(86, 120, 96), ventre=(236, 236, 226), padrao="faixa", cor_padrao=(236, 110, 150), cauda="reta", H=.33),
 "peixe-lama-saltador": dict(dorso=(120, 100, 76), ventre=(200, 186, 150), olho_grande=True, olho_v=1.0, olho_s=.84, nariz=5, cauda="redonda", padrao="pintas", cor_padrao=(70, 140, 200), dorsal="alta", H=.3),
 "enguia-cega-de-gruta": dict(forma="enguia", dorso=(232, 196, 196), ventre=(250, 230, 230), olho=False),
 "cavala-azul": dict(dorso=(40, 120, 140), ventre=(226, 232, 236), padrao="tigre", cor_padrao=(16, 40, 50), finletas=(220, 210, 90), H=.3, dorsal="dupla"),
 "lula-de-recife": dict(forma="lula", dorso=(240, 150, 120), ventre=CREAM),
 "linguado-areia": dict(forma="linguado", dorso=(196, 170, 120), ventre=CREAM),
 "carpa-dourada-de-templo": dict(dorso=(236, 170, 40), ventre=(255, 226, 120), padrao="escamas", barbilhoes=True, cauda="veu", H=.42, nadadeira=(250, 200, 90)),
 "peixe-miragem": dict(dorso=(170, 230, 230), ventre=(240, 255, 250), padrao="brilho", cauda="veu", H=.36, nadadeira=(210, 250, 245), brilho_olho=False),
 "salmao-trovao": dict(dorso=(70, 80, 110), ventre=(240, 120, 110), padrao="raio", cor_padrao=(255, 230, 80), gancho=True, H=.34, cauda="reta"),
 "pirarucu-do-pantano": dict(dorso=(90, 104, 86), ventre=(170, 170, 140), padrao="traseira", cor_padrao=(196, 50, 40), cauda="redonda", cor_cauda=(190, 50, 40), H=.28, nariz=1.6),
 "bagre-rocha-cego": dict(dorso=(120, 120, 124), ventre=(190, 190, 186), padrao="placas", barbilhoes="longos", olho=False, nariz=4, pico=.7, H=.33),
 "atum-listrado": dict(dorso=(40, 56, 110), ventre=(220, 226, 236), padrao="listras_ventre", cor_padrao=(90, 100, 130), cauda="lunar", finletas=(220, 200, 70), H=.36, pico=.5, ped=.12),
 "peixe-espada-jovem": dict(dorso=(70, 90, 130), ventre=(210, 216, 226), bico=7, cauda="lunar", dorsal="alta", H=.28),
 "baiacu-venenoso": dict(forma="baiacu", dorso=(170, 176, 70), ventre=(240, 236, 200), cor_padrao=(120, 50, 140)),
 "esturjao-musgo": dict(dorso=(76, 104, 60), ventre=(190, 196, 160), padrao="placas", cauda="hetero", barbilhoes=True, nariz=1.2, H=.26, dorsal="baixa"),
 "peixe-escorpiao-das-areias": dict(dorso=(200, 90, 60), ventre=(250, 220, 190), padrao="barras", cor_padrao=(250, 236, 216), dorsal="espinhos", nadadeira=(220, 110, 70), cauda="redonda", H=.4),
 "truta-relampago": dict(dorso=(70, 110, 170), ventre=(226, 236, 246), padrao="raio", cor_padrao=(255, 230, 70), cauda="reta", H=.32),
 "piranha-rubra-do-mangue": dict(dorso=(120, 124, 130), ventre=(210, 50, 40), padrao="rubra", cor_padrao=(220, 50, 40), dentes=True, H=.56, pico=.6, nariz=3, cauda="reta"),
 "peixe-fossil": dict(dorso=(140, 128, 110), ventre=(190, 180, 160), padrao="placas", cauda="lobada", H=.38, nadadeira=(120, 110, 96)),
 "atum-gigante": dict(dorso=(30, 40, 80), ventre=(216, 222, 232), finletas=(250, 210, 60), cauda="lunar", H=.4, pico=.5, ped=.12),
 "peixe-espada-real": dict(dorso=(90, 60, 150), ventre=(220, 210, 240), bico=8, cor_bico=GOLD, dorsal="vela", nadadeira=(150, 100, 210), cauda="lunar", H=.28),
 "lula-gigante-jovem": dict(forma="lula", dorso=(200, 60, 60), ventre=(250, 200, 190)),
 "carpa-dragao-jovem": dict(dorso=(220, 80, 40), ventre=(255, 210, 120), padrao="escamas", dorsal="dragao", nadadeira=(250, 180, 60), barbilhoes="longos", cor_barba=GOLD, cauda="veu", H=.4),
 "peixe-sol-do-oasis-escondido": dict(dorso=(240, 170, 40), ventre=(255, 236, 140), padrao="espiral", cor_padrao=(250, 120, 30), H=.7, pico=.5, nariz=2, dorsal="alta", cauda="redonda", tam=.86),
 "salmao-tempestade": dict(dorso=(60, 70, 90), ventre=(200, 206, 220), padrao="faixa", cor_padrao=(150, 170, 220), gancho=True, H=.34, cauda="reta"),
 "poraque-das-mares": dict(forma="enguia", dorso=(50, 60, 70), ventre=(230, 170, 60), padrao="raio", cor_padrao=(255, 240, 90)),
 "peixe-cristal-das-profundezas": dict(dorso=(140, 210, 250), ventre=(230, 250, 255), padrao="brilho", nadadeira=(190, 240, 255), cauda="veu", H=.38, brilho_olho=False),
 "marlim-azul": dict(dorso=(30, 60, 150), ventre=(220, 230, 246), padrao="barras", cor_padrao=(110, 170, 240), bico=8, dorsal="vela", cauda="lunar", H=.3),
 "peixe-lanterna-abissal": dict(forma="lanterna", dorso=(46, 40, 70), ventre=(80, 70, 110)),
 "arraia-manta-celeste": dict(forma="raia", dorso=(60, 100, 190), ventre=(220, 230, 250), padrao="pontos_brancos"),
 "carpa-dragao-ancestral": dict(dorso=(130, 70, 170), ventre=(250, 210, 120), padrao="escamas", dorsal="dragao", nadadeira=GOLD, barbilhoes="longos", cor_barba=GOLD, chifres=True, cauda="veu", H=.4),
 "peixe-aquifero-ancestral": dict(dorso=(70, 110, 160), ventre=(170, 200, 230), padrao="pontos_brancos", cauda="lobada", H=.38),
 "salmao-raijin": dict(dorso=(40, 60, 130), ventre=(250, 200, 90), padrao="raio", cor_padrao=(255, 250, 140), gancho=True, H=.34, cauda="reta", nadadeira=GOLD),
 "pirarucu-rei-dos-mangues": dict(dorso=(70, 90, 70), ventre=(170, 160, 120), padrao="traseira", cor_padrao=(220, 40, 40), cauda="redonda", cor_cauda=(220, 40, 40), coroa=True, H=.28, nariz=1.6),
 "esturjao-petreo-milenar": dict(dorso=(120, 116, 110), ventre=(200, 196, 186), padrao="placas", cauda="hetero", barbilhoes=True, nariz=1.2, H=.26, nadadeira=GOLD),
 "peixe-espada-celestial": dict(dorso=(170, 200, 250), ventre=(250, 250, 255), padrao="pontos_brancos", bico=8, cor_bico=(255, 250, 220), dorsal="vela", nadadeira=(210, 230, 255), cauda="lunar", H=.28),
 "lula-colosso-abissal": dict(forma="lula", dorso=(40, 40, 90), ventre=(80, 80, 140), padrao="pontos_brancos"),
 "atum-imperador": dict(dorso=(40, 50, 140), ventre=(250, 226, 150), finletas=GOLD, cauda="lunar", cor_cauda=GOLD, coroa=True, H=.4, pico=.5),
 "koi-celestial-dos-mil-lagos": dict(dorso=(250, 248, 244), ventre=(255, 255, 255), padrao="manchas", cor_padrao=(230, 60, 40), barbilhoes=True, cauda="veu", nadadeira=(250, 230, 230), H=.4, seed=4),
 "enguia-trovao-primordial": dict(forma="enguia", dorso=(70, 40, 120), ventre=(140, 110, 200), padrao="raio", cor_padrao=(255, 250, 120)),
 "peixe-rei-do-redemoinho": dict(dorso=(30, 140, 150), ventre=(200, 250, 240), padrao="espiral", cor_padrao=(120, 230, 230), coroa=True, dorsal="alta", cauda="veu", H=.42),
 "celacanto-abissal-eterno": dict(dorso=(30, 50, 110), ventre=(80, 110, 170), padrao="pontos_brancos", cauda="lobada", nadadeira=(60, 90, 160), H=.38),
}

def desenha(c, sp, x0, y0, L):
    H = max(4, int(L * sp.get("H", .35)))
    f = ESPECIAL.get(sp.get("forma"))
    if f: return f(c, x0, y0, L, max(H, int(L * .42)), sp)
    sp = dict(sp); sp.setdefault("pedunculo", sp.pop("ped", .22))
    return peixe(c, x0, y0, L, H, sp)

# ---------------------------------------------------------------- tile do mapa local (34 px)
def fish_tile(p):
    rank = p["rank"]; sp = SP[slug(p["nome"])]; c = Px(34); random.seed(p["id"])
    doce = p["agua"] == "doce"
    if doce:  # poça de água doce com juncos e vitória-régia
        c.ell(1, 21, 32, 32, (56, 120, 90)); c.ell(2, 22, 31, 31, (80, 170, 190)); c.ell(5, 23, 28, 29, (120, 200, 214))
        c.ell(23, 27, 28, 30, (70, 150, 70)); c.px(25, 28, (110, 190, 90))
        for x, h in ((3, 7), (5, 9), (30, 6)): c.line([(x, 25), (x, 25 - h)], (90, 130, 60)); c.rect(x, 25 - h, x, 25 - h + 2, (120, 80, 50))
    else:  # mar: água funda com cristas de espuma
        c.ell(0, 20, 33, 32, (24, 60, 120)); c.ell(2, 22, 31, 31, (40, 96, 170))
        for x in range(3, 30, 6): c.d.arc([x, 21, x + 6, 26], 200, 340, fill=(230, 245, 255, 255))
        c.d.arc([8, 26, 24, 31], 200, 340, fill=(150, 200, 240, 255))
    # respingos
    for x, y in ((6, 19), (27, 18), (9, 16), (25, 15)): c.px(x, y, (220, 240, 255))
    fish = Px(34); L = int(28 * sp.get("tam", 1)); desenha(fish, sp, (34 - L) // 2 - 1, 8 if sp.get("H", .35) < .45 else 6 if sp.get("H", .35) < .6 else 3, L)
    c.d.arc([6, 22, 28, 28], 180, 360, fill=(240, 250, 255, 255))
    fish.outline()
    c.img.alpha_composite(fish.img)
    if RI[rank] >= 4: c.under(aura_layer(34, 17, 14, 16, mul(RANKC[rank], 1.1), 55 + 15 * (RI[rank] - 4)))
    if RI[rank] >= 4:
        for _ in range(RI[rank] - 3): c.sparkle(random.randint(3, 30), random.randint(1, 6), big=rank in ("S", "SS"))
    c.badge(rank)
    return c

# ---------------------------------------------------------------- sprite do item (40 px -> 80 px): peixe sobre folha de bambu
def fish_sprite(p):
    rank = p["rank"]; sp = SP[slug(p["nome"])]; c = Px(40)
    c.poly([(2, 30), (10, 25), (30, 24), (39, 27), (30, 32), (10, 33)], (70, 140, 60)); c.line([(4, 29), (37, 27)], (120, 190, 90))
    c.poly([(2, 30), (10, 25), (12, 26), (4, 30)], (96, 170, 80))
    fish = Px(40); L = int(36 * sp.get("tam", 1)); desenha(fish, sp, (40 - L) // 2, 8 if sp.get("H", .35) < .5 else 5, L)
    fish.outline(); c.img.alpha_composite(fish.img); c.outline()
    c.under(ground_shadow(40, 20, 34, 17, 3, 70))
    if RI[rank] >= 4:
        c.under(aura_layer(40, 20, 19, 20, RANKC[rank], 55 + 15 * (RI[rank] - 4)))
        random.seed(p["id"])
        for _ in range(RI[rank] - 3): c.sparkle(random.randint(4, 35), random.randint(2, 7), big=rank in ("S", "SS"))
    c.badge(rank)
    return c

def sprite_id(p): return "peixe-" + (p["id"][6:] if p["id"].startswith("peixe-") else p["id"])

if __name__ == "__main__":
    import json, os
    dados = json.load(open(sys.argv[1], encoding="utf-8")); out = sys.argv[2]
    os.makedirs(f"{out}/tiles", exist_ok=True); os.makedirs(f"{out}/itens", exist_ok=True)
    falta = [p["nome"] for p in dados["peixes"] if slug(p["nome"]) not in SP]
    assert not falta, falta
    for p in dados["peixes"]:
        fish_tile(p).save(f"{out}/tiles/{p['tile']}.png")
        fish_sprite(p).save(f"{out}/itens/{sprite_id(p)}.png", 2)
    print(len(dados["peixes"]))
