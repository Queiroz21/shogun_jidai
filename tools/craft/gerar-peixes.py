# Tiles de pesca (34px) e sprites de item dos peixes (80px), com silhueta, cor, padrão e pose próprios por espécie (dict SP).
# Uso: python3 gerar-peixes.py data/oficios.json <pasta saída>  (gera tiles/ e itens/)
import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pixel_base import *

def slug(t):
    import unicodedata, re
    t = unicodedata.normalize("NFD", str(t)); t = "".join(c for c in t if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")

EYE = (18, 14, 20); WHITE = (252, 252, 246); GOLD = (240, 196, 70)

def fin_poly(c, pts, col, rays=True, base=None):
    c.poly(pts, col)
    if rays and base is not None and len(pts) >= 3:
        bx, by = base
        for (x, y) in pts[1:-1]:
            c.line([(bx, by), (x * .85 + bx * .15, y * .85 + by * .15)], mul(col, 1.22))

# ---------------------------------------------------------------- peixe paramétrico (vista lateral, cabeça à direita)
def peixe(c, x0, y0, L, H, sp):
    p = sp.get("pico", .6); e = sp.get("nariz", 2.2); tb = sp.get("cauda_frac", .2); ped = sp.get("pedunculo", .22)
    back, belly = sp["dorso"], sp["ventre"]; fin = sp.get("nadadeira", mul(back, .85))
    curva = sp.get("curva", 0) * H / 10
    cy0 = y0 + H // 2 + 2; Lb = L * (1 - tb); xb = x0 + L * tb
    def off(s): return -curva * (1 - (2 * min(1, max(0, s)) - 1) ** 2)
    def half(s):
        if s < 0 or s > 1: return 0
        if s < p: k = s / p; return H / 2 * (ped + (1 - ped) * (1 - (1 - k) ** 2))
        k = (s - p) / (1 - p); return H / 2 * max(0, 1 - k ** e) ** .5
    up, dn = sp.get("cima", 1.0), sp.get("baixo", 1.0)
    X = lambda s: xb + s * Lb
    def topo(s): return cy0 + off(s) - half(s) * up
    def base(s): return cy0 + off(s) + half(s) * dn
    cy = cy0
    # ---- cauda
    tx, ty = xb, cy0 + off(0) - curva * .4; tw = L * tb + 1; th = H * sp.get("cauda_alt", .55)
    tc = sp.get("cor_cauda", fin); tipo = sp.get("cauda", "bifurcada"); bs = (tx + 1, ty)
    if tipo == "bifurcada": fin_poly(c, [(tx + 1, ty - 1), (tx - tw, ty - th), (tx - tw * .55, ty), (tx - tw, ty + th), (tx + 1, ty + 1)], tc, base=bs)
    elif tipo == "lunar": fin_poly(c, [(tx + 1, ty), (tx - tw * .6, ty - th * 1.15), (tx - tw, ty - th * 1.25), (tx - tw * .35, ty), (tx - tw, ty + th * 1.25), (tx - tw * .6, ty + th * 1.15)], tc, rays=False)
    elif tipo == "redonda":
        c.poly([(tx + 1, ty - 2), (tx - tw * .6, ty - th * .75), (tx - tw * .6, ty + th * .75), (tx + 1, ty + 2)], tc)
        c.ell(tx - tw, ty - th * .8, tx - tw * .25, ty + th * .8, tc)
        for k in (-1, 0, 1): c.line([bs, (tx - tw * .8, ty + k * th * .5)], mul(tc, 1.2))
    elif tipo == "reta": fin_poly(c, [(tx + 1, ty - 1), (tx - tw, ty - th), (tx - tw * .9, ty), (tx - tw, ty + th), (tx + 1, ty + 1)], tc, base=bs)
    elif tipo == "veu":
        fin_poly(c, [(tx + 1, ty), (tx - tw * 1.3, ty - th * 1.2), (tx - tw * .8, ty - th * .2), (tx - tw * 1.4, ty + th * .4), (tx - tw * .9, ty + th * 1.3), (tx + 1, ty + 1)], tc, base=bs)
    elif tipo == "hetero": c.poly([(tx + 1, ty), (tx - tw, ty - th * 1.25), (tx - tw * .45, ty + 1), (tx - tw * .7, ty + th * .6)], tc)
    elif tipo == "lobada":
        c.poly([(tx + 1, ty), (tx - tw * .8, ty - th), (tx - tw, ty), (tx - tw * .8, ty + th)], tc); c.ell(tx - tw - 2, ty - 1, tx - tw + 1, ty + 1, tc)
    elif tipo == "ponta": c.poly([(tx + 1, ty - 2), (tx - tw * 1.1, ty), (tx + 1, ty + 2)], tc)
    # ---- dorsal / anal / pélvica
    dt = sp.get("dorsal", "baixa")
    def fin_top(a, b, alt, pico_s=None):
        m = pico_s if pico_s is not None else (a + b) / 2
        fin_poly(c, [(X(a), topo(a) + 1), (X(m), topo(m) - H * alt), (X(b), topo(b) + 1)], fin, base=(X((a + b) / 2), topo((a + b) / 2) + 1))
    if dt == "baixa": fin_top(.4, .62, .28, .5)
    elif dt == "alta": fin_top(.32, .66, .55, .45)
    elif dt == "longa": fin_poly(c, [(X(.12), topo(.12) + 1), (X(.3), topo(.3) - H * .32), (X(.7), topo(.7) - H * .34), (X(.78), topo(.78) + 1)], fin, base=(X(.45), topo(.45) + 1))
    elif dt == "vela": fin_poly(c, [(X(.25), topo(.25) + 1), (X(.5), topo(.5) - H * .95), (X(.7), topo(.7) - H * .8), (X(.8), topo(.8) + 1)], fin, base=(X(.55), topo(.55) + 1))
    elif dt == "espinhos":
        for s in (.25, .35, .45, .55, .65, .75): c.line([(X(s), topo(s)), (X(s - .06), topo(s) - H * .6)], mul(fin, 1.1))
        c.poly([(X(.24), topo(.24) + 1), (X(.3), topo(.3) - H * .3), (X(.7), topo(.7) - H * .3), (X(.76), topo(.76) + 1)], fin)
    elif dt == "dragao":
        for i, s in enumerate((.12, .22, .32, .42, .52, .62, .72)): c.poly([(X(s - .05), topo(s) + 1), (X(s - .03), topo(s) - H * (.32 if i % 2 else .52)), (X(s + .05), topo(s) + 1)], fin)
    elif dt == "dupla": fin_top(.48, .66, .42, .58); fin_top(.2, .32, .22, .25)
    elif dt == "corcova": fin_top(.42, .58, .2, .5)
    if sp.get("anal", True): fin_poly(c, [(X(.2), base(.2) - 1), (X(.27), base(.27) + H * .24), (X(.38), base(.38) - 1)], fin, rays=False)
    if sp.get("leque"):  # peitorais gigantes (escorpião, saltador)
        fx, fy = X(.68), cy0 + off(.68) + 1
        fin_poly(c, [(fx, fy - 1), (fx - L * .25, fy + H * .2), (fx - L * .3, fy + H * .7), (fx - L * .05, fy + H * .55), (fx + 1, fy + 2)], sp.get("cor_leque", fin), base=(fx, fy))
    # ---- corpo
    pat = sp.get("padrao"); pc = sp.get("cor_padrao", mul(back, .55)); random.seed(sp.get("seed", 1))
    manchas = [(random.random() * .7 + .1, random.random() * 1.6 - .9, random.random() * .08 + .07) for _ in range(sp.get("n_manchas", 5))]
    faixa_dorso = sp.get("dorso_escuro", True)
    for x in range(int(xb), int(xb + Lb) + 1):
        s = (x - xb) / Lb; h = half(s)
        if h <= 0: continue
        cyl = cy0 + off(s)
        for y in range(int(round(cyl - h * up)), int(round(cyl + h * dn)) + 1):
            v = (y - cyl) / (h * (up if y < cyl else dn) + .01)
            t = min(1, max(0, (v + .2) / .85)); col = mix(back, belly, t)
            if faixa_dorso and v < -.7: col = mul(col, .8)
            elif v < -.45: col = mul(col, 1.12)
            if v > .78: col = mul(col, .8)
            if pat == "pintas" and v < .45 and (x * 7 + y * 13) % 11 == 0: col = pc
            elif pat == "pintas2" and v < .5 and (x * 5 + y * 7) % 9 == 0: col = pc if (x + y) % 2 else sp.get("cor_padrao2", pc)
            elif pat == "faixa" and abs(v + .05) < .22: col = pc
            elif pat == "faixas_long" and -.8 < v < .6 and int((v + 1) * 5) % 2 == 0: col = mix(col, pc, .6)
            elif pat == "barras" and v < .65 and int(s * sp.get("n_barras", 9)) % 2 == 0: col = mix(col, pc, .6)
            elif pat == "tigre" and v < 0 and (x + int(abs(v) * 4) * 2) % 4 == 0: col = pc
            elif pat == "manchas" and any(math.hypot(s - a, (v - b) * .3) < r for a, b, r in manchas): col = pc
            elif pat == "escamas" and (x + (y % 2) * 2) % 4 == 0 and v < .5: col = mul(col, 1.22)
            elif pat == "escamas_grandes" and v < .75 and ((x + (y // 3 % 2) * 2) % 4 == 0 or y % 3 == 0): col = mul(col, .78)
            elif pat == "placas" and any(abs(v - b) < .14 for b in (-.62, .0)) and x % 4 in (0, 1): col = mix(col, (236, 226, 200), .55)
            elif pat == "pontos_claros" and (x * 5 + y * 11) % 7 == 0 and v < .7: col = sp.get("cor_padrao", (236, 240, 255))
            elif pat == "brilho" and (x * 3 + y * 5) % 9 == 0: col = (255, 255, 255)
            elif pat == "pontos_brancos" and (x * 5 + y * 11) % 13 == 0: col = (236, 240, 255)
            elif pat == "raio" and abs((y - cyl) - (2 if (x // 3) % 2 else -2) * (1 - abs(((x % 3) - 1)))) < .7 and abs(v) < .6: col = pc
            elif pat == "espiral" and int(math.hypot(x - X(.55), y - cyl) * 1.1) % 3 == 0: col = mix(col, pc, .6)
            elif pat == "rubra" and v > .1: col = mix(col, pc, .8)
            elif pat == "traseira" and s < .5: col = mix(col, pc, min(1, .3 + .8 * (1 - s / .5)))
            elif pat == "cabeca" and s > .72: col = mix(col, pc, .85)
            elif pat == "arco" : col = mix(col, [(255, 150, 200), (150, 230, 255), (200, 255, 180)][int(s * 6) % 3], .35)
            elif pat == "ossos" and (abs(v) < .1 or (x % 3 == 0 and abs(v) < .7)) and .1 < s < .8: col = mix(col, (255, 255, 255), .7)
            elif pat == "nuvens" and any(math.hypot(s - a, (v - b) * .35) < r for a, b, r in manchas) : col = mix(col, pc, .8)
            if pat == "listras_ventre" and v > 0 and y % 2 == 0: col = pc
            if sp.get("faixa_lateral") and abs(v - .05) < .12 and .05 < s < .85: col = sp["faixa_lateral"]
            if sp.get("mancha_rabo") and s < .1 and abs(v) < .5: col = (20, 18, 22)
            c.px(x, y, col)
    # ---- guelra (arco), peitoral, boca, olho
    gs = sp.get("guelra_s", .74); gx = X(gs); gc = cy0 + off(gs); gh = half(gs)
    for y in range(int(gc - gh * up * .65), int(gc + gh * dn * .7) + 1):
        dx = 1 - abs((y - gc) / (gh + .01)) * 1.4
        xx = int(gx + max(0, dx));
        if c.img.getpixel((xx, y))[3]: c.px(xx, y, mul(c.img.getpixel((xx, y))[:3], .78))
    if not sp.get("leque"): c.poly([(gx - 1, gc + 1), (gx - L * .14, gc + H * .2), (gx - 2, gc + H * .22)], mul(fin, 1.05))
    nx = X(1); ny = cy0 + off(1)
    if sp.get("boca", True): c.px(nx - 1, ny + 1, mul(back, .45)); c.px(nx - 2, ny + 1, mul(back, .5))
    if sp.get("olho", True):
        es = sp.get("olho_s", .86); ex = X(es); ey = cy0 + off(es) - half(es) * sp.get("olho_v", .35) * up
        big = sp.get("olho_grande") or L >= 30
        ic = sp.get("cor_olho", EYE)
        if big: c.rect(ex - 1, ey - 1, ex + 1, ey + 1, sp.get("iris", (240, 210, 120))); c.rect(ex, ey - 1, ex + 1, ey, ic); c.px(ex - 1, ey - 1, WHITE)
        else: c.px(ex, ey, ic); c.px(ex - 1, ey, sp.get("iris", WHITE))
    if sp.get("bico"): c.line([(nx - 1, ny - 1), (nx + sp["bico"], ny - 1)], sp.get("cor_bico", mul(back, 1.1))); c.line([(nx - 1, ny), (nx + sp["bico"] * .4, ny)], mul(sp.get("cor_bico", back), .8))
    if sp.get("barbilhoes"):
        bc = sp.get("cor_barba", mul(belly, .8))
        c.line([(nx - 1, ny + 1), (nx + 2, ny + 3), (nx + 3, ny + 5)], bc); c.line([(nx - 2, ny), (nx + 1, ny + 4)], bc)
        if sp.get("barbilhoes") == "longos": c.line([(nx - 1, ny - 1), (nx + 3, ny - 2), (nx + 6, ny + 1)], bc)
    if sp.get("dentes"): c.line([(nx - 4, ny + 1), (nx, ny + 1)], (70, 20, 26)); c.px(nx - 3, ny + 1, WHITE); c.px(nx - 1, ny + 1, WHITE); c.px(nx - 2, ny + 2, WHITE)
    if sp.get("gancho"): c.poly([(nx - 3, ny - 1), (nx + 1, ny + 1), (nx - 2, ny + 3)], mul(back, .75))
    if sp.get("ventosa"): c.ell(nx - 3, ny + 1, nx, ny + 4, mul(belly, .7))
    if sp.get("coroa"):
        cx_ = X(.8); ty_ = topo(.8)
        c.poly([(cx_ - 3, ty_), (cx_ - 3, ty_ - 3), (cx_ - 1, ty_ - 1), (cx_, ty_ - 4), (cx_ + 1, ty_ - 1), (cx_ + 3, ty_ - 3), (cx_ + 3, ty_)], GOLD)
    if sp.get("chifres"):
        c.line([(X(.8), topo(.8)), (X(.72), topo(.8) - 5)], GOLD); c.line([(X(.87), topo(.87)), (X(.84), topo(.87) - 5)], GOLD)
    if sp.get("finletas"):
        for s in (.06, .12, .18): c.px(X(s), topo(s) - 1, sp["finletas"]); c.px(X(s), base(s) + 1, sp["finletas"])
    return cy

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


def cardume(c, x0, y0, L, H, sp):  # três peixinhos juntos (sardinha)
    mini = dict(sp); mini.pop("forma"); mini["H"] = .3
    for k, (dx, dy, f) in enumerate(((0, 0, .62), (L * .3, H * .55, .7), (L * .08, H * 1.0, .58))):
        l = int(L * f); peixe(c, x0 + dx, y0 + dy - 2, l, max(4, int(l * .3)), mini)
    return y0 + H // 2
def cristal(c, x0, y0, L, H, sp):  # corpo facetado de cristal
    cy = y0 + H // 2 + 2; col = sp["dorso"]
    c.poly([(x0 + L * .22, cy), (x0, cy - H * .45), (x0 + L * .08, cy), (x0, cy + H * .45)], mul(col, .9))
    pts = [(x0 + L * .2, cy), (x0 + L * .42, cy - H * .5), (x0 + L * .7, cy - H * .55), (x0 + L, cy - H * .05), (x0 + L * .72, cy + H * .45), (x0 + L * .4, cy + H * .4)]
    c.poly(pts, col)
    c.poly([pts[1], pts[2], (x0 + L * .6, cy)], mul(col, 1.25)); c.poly([pts[0], pts[1], (x0 + L * .6, cy)], mul(col, 1.08))
    c.poly([pts[4], pts[5], (x0 + L * .6, cy)], mul(col, .82)); c.poly([pts[2], pts[3], (x0 + L * .6, cy)], mul(col, 1.15))
    c.poly([(x0 + L * .45, cy - H * .48), (x0 + L * .58, cy - H * .95), (x0 + L * .62, cy - H * .52)], mul(col, 1.1))
    c.px(x0 + L * .82, cy - H * .15, (30, 60, 120)); c.px(x0 + L * .81, cy - H * .15 - 1, WHITE)
    for dx, dy in ((.35, -.1), (.55, .2), (.68, -.3)): c.px(x0 + L * dx, cy + H * dy, WHITE)
    return cy

def caranguejo(c, x0, y0, L, H, sp):  # caranguejo-real (neve): corpo largo, pernas compridas e pinças
    col = sp["dorso"]; cx = x0 + L // 2; cy = y0 + H // 2 + 4; w = L * .28
    for k in (-3, -1, 1, 3):
        c.line([(cx + k * w * .25, cy + 2), (cx + k * w * .55, cy + H * .35), (cx + k * w * .75, cy + H * .75)], mul(col, .8), 1)
    c.ell(cx - w, cy - H * .3, cx + w, cy + H * .35, col); c.ell(cx - w * .6, cy - H * .22, cx + w * .2, cy, mul(col, 1.2))
    for sx in (-1, 1):
        c.line([(cx + sx * w * .8, cy - 1), (cx + sx * w * 1.3, cy - H * .4)], col, 2)
        c.ell(cx + sx * w * 1.3 - 3, cy - H * .4 - 4, cx + sx * w * 1.3 + 3, cy - H * .4 + 1, mul(col, 1.05))
    for x in (cx - 2, cx + 2): c.px(x, cy - H * .3 - 1, EYE)
    for x, y in ((cx - 4, cy - 2), (cx + 3, cy - 3), (cx, cy + 1)): c.px(x, y, mul(col, 1.4))
    return cy

ESPECIAL = {"caranguejo": caranguejo, "camarao": camarao, "lula": lula, "enguia": enguia, "raia": raia, "linguado": linguado, "baiacu": baiacu,
            "lanterna": lanterna, "cardume": cardume, "cristal": cristal}

SILVER = (206, 212, 222); CREAM = (240, 230, 200)
SP = {
 # ---------------- água doce
 "lambari-de-riacho": dict(dorso=(150, 158, 120), ventre=(226, 230, 220), cor_cauda=(230, 60, 40), nadadeira=(240, 200, 60), mancha_rabo=True, tam=0.55, H=.36, curva=3),
 "peixe-gato-do-oasis": dict(dorso=(226, 200, 150), ventre=(250, 242, 220), nariz=6, pico=.75, cima=.85, barbilhoes="longos", cauda="redonda", padrao="manchas", n_manchas=10, cor_padrao=(80, 50, 30), seed=9, dorsal="baixa", H=.34, tam=0.9, curva=0),
 "truta-pedrisco": dict(dorso=(140, 110, 60), ventre=(240, 220, 160), padrao="pintas2", cor_padrao=(40, 30, 20), cor_padrao2=(210, 60, 40), cauda="reta", H=.32, curva=1, tam=0.78),
 "tilapia-do-mangue": dict(dorso=(80, 110, 80), ventre=(200, 210, 180), H=.55, pico=.55, dorsal="longa", padrao="barras", cor_padrao=(40, 60, 44), n_barras=11, nadadeira=(190, 80, 70), cauda="reta", tam=.86),
 "cascudo-de-caverna": dict(dorso=(50, 50, 56), ventre=(110, 108, 110), dorsal="vela", padrao="pontos_claros", cor_padrao=(230, 230, 210), nariz=6, pico=.82, cima=1.1, baixo=.6, cauda="reta", H=.36, ventosa=True, nadadeira=(70, 70, 76), dorso_escuro=False),
 "carpa-malhada": dict(dorso=(170, 130, 70), ventre=(236, 210, 150), padrao="escamas_grandes", barbilhoes=True, H=.44, pico=.55, cima=1.15, dorsal="longa", nadadeira=(150, 110, 60), curva=1),
 "bagre-das-dunas": dict(dorso=(220, 180, 70), ventre=(250, 240, 200), faixa_lateral=(110, 80, 30), barbilhoes="longos", nariz=4, pico=.68, H=.3, cauda="bifurcada", nadadeira=(200, 150, 60), tam=0.92, curva=-1),
 "truta-arco-iris-serrana": dict(dorso=(70, 120, 90), ventre=(240, 236, 226), padrao="pintas", cor_padrao=(30, 40, 30), faixa_lateral=(240, 100, 150), cauda="reta", H=.33, curva=4),
 "peixe-lama-saltador": dict(dorso=(110, 90, 66), ventre=(200, 186, 150), olho_grande=True, olho_v=1.15, olho_s=.84, nariz=6, cauda="redonda", padrao="pontos_claros", cor_padrao=(90, 170, 240), dorsal="alta", leque=True, cor_leque=(130, 110, 80), H=.3, curva=-2),
 "enguia-cega-de-gruta": dict(forma="enguia", dorso=(236, 196, 200), ventre=(252, 232, 232), olho=False),
 "carpa-dourada-de-templo": dict(dorso=(240, 170, 30), ventre=(255, 230, 120), padrao="escamas", barbilhoes=True, cauda="veu", H=.44, pico=.55, nadadeira=(255, 210, 100), iris=(255, 255, 255), curva=3),
 "peixe-miragem": dict(dorso=(180, 230, 236), ventre=(250, 250, 255), padrao="arco", cauda="veu", H=.38, nadadeira=(240, 210, 245), cor_cauda=(250, 200, 240), dorso_escuro=False, curva=2),
 "salmao-trovao": dict(dorso=(220, 50, 40), ventre=(240, 110, 90), padrao="cabeca", cor_padrao=(60, 110, 70), gancho=True, H=.36, cima=1.25, cauda="reta", nadadeira=(150, 40, 40), dorsal="corcova", curva=5),
 "pirarucu-do-pantano": dict(dorso=(90, 100, 84), ventre=(170, 170, 140), padrao="traseira", cor_padrao=(200, 50, 40), cauda="redonda", cor_cauda=(190, 50, 40), H=.24, nariz=1.6, tam=1.05, dorsal="baixa", curva=1),
 "bagre-rocha-cego": dict(dorso=(86, 98, 112), ventre=(170, 176, 184), padrao="pontos_claros", cor_padrao=(150, 160, 170), barbilhoes="longos", cor_barba=(240, 160, 80), olho=False, nariz=6, pico=.85, H=.4, cima=.9, nadadeira=(70, 80, 96), cauda="redonda"),
 "esturjao-musgo": dict(dorso=(70, 100, 54), ventre=(200, 200, 160), padrao="placas", cauda="hetero", barbilhoes=True, nariz=1.1, H=.24, dorsal="baixa", tam=1.05, curva=-1),
 "peixe-escorpiao-das-areias": dict(dorso=(210, 80, 50), ventre=(252, 226, 196), padrao="barras", cor_padrao=(252, 240, 220), n_barras=12, dorsal="espinhos", nadadeira=(230, 120, 80), leque=True, cor_leque=(240, 150, 110), cauda="redonda", H=.4, tam=.84),
 "truta-relampago": dict(dorso=(40, 70, 150), ventre=(220, 232, 250), padrao="raio", cor_padrao=(255, 230, 60), cauda="reta", H=.32, nadadeira=(255, 220, 80), curva=4, tam=0.85),
 "piranha-rubra-do-mangue": dict(dorso=(110, 116, 126), ventre=(220, 50, 40), padrao="rubra", cor_padrao=(226, 50, 40), dentes=True, H=.6, pico=.62, nariz=3, cauda="reta", tam=.82, iris=(255, 60, 40)),
 "peixe-fossil": dict(dorso=(100, 80, 60), ventre=(140, 116, 90), padrao="ossos", cauda="lobada", H=.38, nadadeira=(130, 116, 96), dorso_escuro=False),
 "carpa-dragao-jovem": dict(dorso=(230, 80, 30), ventre=(255, 210, 110), padrao="escamas", dorsal="dragao", nadadeira=(255, 180, 50), barbilhoes="longos", cor_barba=GOLD, cauda="veu", H=.4, curva=5),
 "peixe-sol-do-oasis-escondido": dict(dorso=(250, 180, 40), ventre=(255, 240, 150), padrao="espiral", cor_padrao=(255, 120, 30), H=.74, pico=.5, nariz=2, dorsal="alta", cauda="redonda", tam=.8, iris=(255, 120, 30)),
 "salmao-tempestade": dict(dorso=(84, 76, 110), ventre=(190, 196, 210), padrao="nuvens", cor_padrao=(230, 236, 246), n_manchas=7, gancho=True, H=.36, cima=1.2, cauda="reta", dorsal="corcova", nadadeira=(90, 96, 120), curva=-4),
 "poraque-das-mares": dict(forma="enguia", dorso=(50, 56, 66), ventre=(230, 160, 50), padrao="raio", cor_padrao=(255, 240, 90)),
 "peixe-cristal-das-profundezas": dict(forma="cristal", dorso=(130, 200, 250)),
 "carpa-dragao-ancestral": dict(dorso=(120, 60, 170), ventre=(250, 210, 120), padrao="escamas", dorsal="dragao", nadadeira=GOLD, barbilhoes="longos", cor_barba=GOLD, chifres=True, cauda="veu", H=.4, curva=5),
 "peixe-aquifero-ancestral": dict(dorso=(60, 170, 190), ventre=(200, 240, 240), padrao="pontos_claros", cor_padrao=(200, 255, 255), cauda="lobada", H=.38, nadadeira=(90, 200, 210), dorso_escuro=False, curva=-3),
 "salmao-raijin": dict(dorso=(240, 190, 50), ventre=(255, 240, 170), padrao="raio", cor_padrao=(60, 90, 220), gancho=True, H=.36, cima=1.2, cauda="reta", dorsal="corcova", nadadeira=(60, 90, 220), curva=5),
 "pirarucu-rei-dos-mangues": dict(dorso=(60, 80, 66), ventre=(200, 170, 110), padrao="traseira", cor_padrao=(230, 40, 40), cauda="redonda", cor_cauda=(230, 40, 40), coroa=True, H=.26, nariz=1.6, padrao2=None, nadadeira=GOLD, curva=1),
 "esturjao-petreo-milenar": dict(dorso=(120, 116, 112), ventre=(196, 192, 184), padrao="placas", cauda="hetero", barbilhoes=True, nariz=1.1, H=.24, nadadeira=GOLD, faixa_lateral=GOLD, curva=2, tam=1.05),
 "koi-celestial-dos-mil-lagos": dict(dorso=(252, 250, 246), ventre=(255, 255, 255), padrao="manchas", cor_padrao=(230, 60, 40), barbilhoes=True, cauda="veu", nadadeira=(250, 230, 230), H=.42, seed=4, dorso_escuro=False, curva=5),
 "enguia-trovao-primordial": dict(forma="enguia", dorso=(80, 40, 130), ventre=(150, 110, 210), padrao="raio", cor_padrao=(255, 250, 120)),
 # ---------------- mar
 "sardinha-prateada": dict(forma="cardume", dorso=(50, 100, 170), ventre=(230, 236, 244), faixa_lateral=(150, 190, 230), dorsal="baixa"),
 "tainha-de-mare": dict(dorso=(120, 130, 100), ventre=(226, 228, 220), padrao="faixas_long", cor_padrao=(70, 80, 60), dorsal="dupla", H=.3, nariz=4, iris=(240, 200, 60), tam=0.8, curva=-2),
 "camarao-de-areia": dict(forma="camarao", dorso=(240, 150, 120), ventre=CREAM, tam=.8),
 "cavala-azul": dict(dorso=(30, 130, 140), ventre=(230, 236, 240), padrao="tigre", cor_padrao=(10, 40, 50), finletas=(230, 220, 90), H=.3, dorsal="dupla", curva=3, tam=0.86),
 "lula-de-recife": dict(forma="lula", dorso=(244, 150, 120), ventre=CREAM),
 "linguado-areia": dict(forma="linguado", dorso=(196, 170, 120), ventre=CREAM),
 "atum-listrado": dict(dorso=(30, 50, 110), ventre=(226, 230, 240), padrao="listras_ventre", cor_padrao=(80, 90, 130), cauda="lunar", finletas=(230, 200, 70), H=0.44, pico=.48, pedunculo=.1, curva=0, tam=0.84),
 "peixe-espada-jovem": dict(dorso=(170, 180, 196), ventre=(236, 240, 246), bico=6, cauda="lunar", dorsal="alta", H=.24, nadadeira=(120, 130, 150), curva=0, tam=0.82),
 "baiacu-venenoso": dict(forma="baiacu", dorso=(176, 180, 70), ventre=(242, 236, 200), cor_padrao=(120, 50, 140)),
 "atum-gigante": dict(dorso=(20, 30, 70), ventre=(206, 212, 226), finletas=(255, 210, 50), cauda="lunar", H=0.46, pico=.48, pedunculo=.1, nadadeira=(40, 50, 90), faixa_lateral=(110, 140, 200), tam=1.05, curva=-1),
 "peixe-espada-real": dict(dorso=(100, 60, 160), ventre=(224, 212, 244), bico=8, cor_bico=GOLD, dorsal="vela", nadadeira=(160, 100, 220), cauda="lunar", H=.28, curva=-3),
 "lula-gigante-jovem": dict(forma="lula", dorso=(200, 50, 50), ventre=(250, 200, 190)),
 "marlim-azul": dict(dorso=(20, 50, 150), ventre=(220, 230, 246), padrao="barras", cor_padrao=(110, 180, 250), n_barras=12, bico=8, dorsal="vela", nadadeira=(40, 90, 200), cauda="lunar", H=.3, curva=4),
 "peixe-lanterna-abissal": dict(forma="lanterna", dorso=(46, 40, 70), ventre=(80, 70, 110)),
 "arraia-manta-celeste": dict(forma="raia", dorso=(50, 90, 190), ventre=(220, 230, 250), padrao="pontos_brancos"),
 "peixe-espada-celestial": dict(dorso=(200, 220, 255), ventre=(255, 255, 255), padrao="pontos_brancos", bico=8, cor_bico=(255, 250, 200), dorsal="vela", nadadeira=(150, 190, 255), cauda="lunar", H=.28, dorso_escuro=False, curva=4),
 "lula-colosso-abissal": dict(forma="lula", dorso=(40, 40, 96), ventre=(80, 80, 140), padrao="pontos_brancos"),
 "atum-imperador": dict(dorso=(40, 50, 150), ventre=(252, 226, 150), finletas=GOLD, cauda="lunar", cor_cauda=GOLD, coroa=True, H=.42, pico=.48, pedunculo=.1, nadadeira=GOLD, curva=3),
 "peixe-rei-do-redemoinho": dict(dorso=(20, 150, 150), ventre=(200, 250, 240), padrao="espiral", cor_padrao=(130, 240, 230), coroa=True, dorsal="alta", cauda="veu", H=.44, curva=4),
 # ---------------- neve (20/12)
 "wakasagi-do-gelo": dict(dorso=(170, 190, 200), ventre=(240, 246, 250), faixa_lateral=(200, 220, 240), dorsal="dupla", H=.24, nariz=3, tam=.6, curva=2, dorso_escuro=False),
 "capelim-prateado": dict(forma="cardume", dorso=(90, 130, 110), ventre=(236, 240, 244), faixa_lateral=(200, 220, 220), dorsal="baixa"),
 "truta-nival": dict(dorso=(150, 170, 180), ventre=(250, 236, 236), padrao="pintas", cor_padrao=(240, 150, 170), cauda="reta", H=.32, nadadeira=(230, 170, 170), curva=3, tam=.82),
 "caranguejo-real-do-gelo": dict(forma="caranguejo", dorso=(196, 70, 56), ventre=CREAM, tam=.95),
 "lucio-glacial": dict(dorso=(90, 120, 110), ventre=(226, 234, 230), padrao="pontos_claros", cor_padrao=(220, 240, 230), dentes=True, nariz=1.4, pico=.42, H=.22, dorsal="baixa", cauda="bifurcada", curva=0, tam=1.0),
 "bacalhau-do-norte": dict(dorso=(140, 130, 96), ventre=(236, 232, 220), padrao="pintas", cor_padrao=(100, 90, 60), faixa_lateral=(236, 232, 220), dorsal="dupla", barbilhoes=True, H=.32, cauda="reta", curva=-1, tam=.9),
 "salmao-de-geleira": dict(dorso=(70, 110, 140), ventre=(236, 210, 200), padrao="pintas", cor_padrao=(30, 40, 60), faixa_lateral=(230, 120, 110), gancho=True, cima=1.15, cauda="reta", dorsal="corcova", H=.34, curva=4),
 "halibute-gigante": dict(forma="linguado", dorso=(110, 100, 84), ventre=CREAM, tam=1.05),
 "taimen-da-geleira": dict(dorso=(110, 90, 70), ventre=(230, 190, 160), padrao="pintas", cor_padrao=(40, 30, 30), cor_cauda=(200, 60, 40), nadadeira=(200, 80, 50), cauda="reta", nariz=1.6, H=.26, curva=3, tam=1.05),
 "tubarao-dormente-do-gelo": dict(dorso=(96, 98, 104), ventre=(170, 172, 178), padrao="pontos_claros", cor_padrao=(150, 156, 166), cauda="hetero", nariz=1.6, pico=.5, H=.26, dorsal="baixa", olho_grande=False, iris=(160, 220, 240), curva=1, tam=1.05),
 "esturjao-branco-glacial": dict(dorso=(210, 220, 230), ventre=(250, 252, 255), padrao="placas", cauda="hetero", barbilhoes=True, nariz=1.1, H=.24, nadadeira=(170, 200, 230), dorso_escuro=False, curva=-1, tam=1.05),
 "orca-rei-do-mar-gelado": dict(dorso=(26, 26, 34), ventre=(244, 244, 248), cauda="lunar", dorsal="alta", nadadeira=(30, 30, 40), H=.36, pico=.5, nariz=2.5, anal=False, coroa=True, curva=2, tam=1.05),
 "narval-da-aurora": dict(dorso=(150, 160, 176), ventre=(230, 236, 246), padrao="arco", bico=9, cor_bico=(250, 246, 230), cauda="lunar", dorsal="baixa", H=.32, nariz=2.5, anal=False, curva=3),
 "celacanto-abissal-eterno": dict(dorso=(26, 40, 100), ventre=(70, 100, 160), padrao="pontos_brancos", cauda="lobada", nadadeira=(50, 80, 150), H=.38, iris=(120, 220, 255), curva=-2),
}

def desenha(c, sp, x0, y0, L):
    H = max(4, int(L * sp.get("H", .35)))
    f = ESPECIAL.get(sp.get("forma"))
    if f: return f(c, x0, y0, L, max(H, int(L * .42)), sp)
    return peixe(c, x0, y0, L, H, sp)

def fish_tile(p):
    rank = p["rank"]; sp = SP[slug(p["nome"])]; c = Px(34); random.seed(p["id"])
    if p.get("neve"):  # buraco no gelo (lago) ou placa de gelo no mar do norte
        c.ell(0, 20, 33, 32, (210, 226, 240)); c.ell(1, 21, 32, 31, (240, 246, 252))
        c.ell(5, 22, 28, 30, (30, 70, 120) if p["agua"] == "oceano" else (50, 110, 150)); c.ell(7, 23, 26, 29, (70, 140, 190) if p["agua"] == "doce" else (40, 96, 170))
        for x, y in ((3, 26), (30, 25), (16, 31)): c.px(x, y, (190, 210, 230))
    elif p["agua"] == "doce":
        c.ell(1, 21, 32, 32, (56, 120, 90)); c.ell(2, 22, 31, 31, (80, 170, 190)); c.ell(5, 23, 28, 29, (120, 200, 214))
        c.ell(23, 27, 28, 30, (70, 150, 70)); c.px(25, 28, (110, 190, 90))
        for x, h in ((3, 7), (5, 9), (30, 6)): c.line([(x, 25), (x, 25 - h)], (90, 130, 60)); c.rect(x, 25 - h, x, 25 - h + 2, (120, 80, 50))
    else:
        c.ell(0, 20, 33, 32, (24, 60, 120)); c.ell(2, 22, 31, 31, (40, 96, 170))
        for x in range(3, 30, 6): c.d.arc([x, 21, x + 6, 26], 200, 340, fill=(230, 245, 255, 255))
        c.d.arc([8, 26, 24, 31], 200, 340, fill=(150, 200, 240, 255))
    c.d.arc([6, 22, 28, 28], 180, 360, fill=(240, 250, 255, 255))
    for x, y in ((6, 19), (27, 18), (9, 16), (25, 15)): c.px(x, y, (220, 240, 255))
    fish = Px(34); L = int(29 * sp.get("tam", 1)); Hr = sp.get("H", .35)
    desenha(fish, sp, (34 - L) // 2 - 1, 8 if Hr < .45 else 6 if Hr < .6 else 3, L)
    fish.outline(); c.img.alpha_composite(fish.img)
    if RI[rank] >= 4: c.under(aura_layer(34, 17, 14, 16, mul(RANKC[rank], 1.1), 55 + 15 * (RI[rank] - 4)))
    if RI[rank] >= 4:
        for _ in range(RI[rank] - 3): c.sparkle(random.randint(3, 30), random.randint(1, 6), big=rank in ("S", "SS"))
    c.badge(rank); return c

def fish_sprite(p):
    rank = p["rank"]; sp = SP[slug(p["nome"])]; c = Px(40)
    if p.get("neve"):  # sobre gelo
        c.poly([(2, 30), (10, 25), (30, 24), (39, 27), (30, 32), (10, 33)], (200, 222, 240)); c.line([(4, 29), (37, 27)], (246, 250, 255))
        c.poly([(2, 30), (10, 25), (12, 26), (4, 30)], (230, 240, 250))
    else:
        c.poly([(2, 30), (10, 25), (30, 24), (39, 27), (30, 32), (10, 33)], (70, 140, 60)); c.line([(4, 29), (37, 27)], (120, 190, 90))
        c.poly([(2, 30), (10, 25), (12, 26), (4, 30)], (96, 170, 80))
    fish = Px(40); L = int(36 * sp.get("tam", 1)); Hr = sp.get("H", .35)
    desenha(fish, sp, (40 - L) // 2, 9 if Hr < .45 else 6 if Hr < .6 else 3, L)
    fish.outline(); c.img.alpha_composite(fish.img); c.outline()
    c.under(ground_shadow(40, 20, 34, 17, 3, 70))
    if RI[rank] >= 4:
        c.under(aura_layer(40, 20, 19, 20, RANKC[rank], 55 + 15 * (RI[rank] - 4)))
        random.seed(p["id"])
        for _ in range(RI[rank] - 3): c.sparkle(random.randint(4, 35), random.randint(2, 7), big=rank in ("S", "SS"))
    c.badge(rank); return c

def sprite_id(p): return "peixe-" + (p["id"][6:] if p["id"].startswith("peixe-") else p["id"])

if __name__ == "__main__":
    import json
    dados = json.load(open(sys.argv[1], encoding="utf-8")); out = sys.argv[2]
    os.makedirs(f"{out}/tiles", exist_ok=True); os.makedirs(f"{out}/itens", exist_ok=True)
    falta = [p["nome"] for p in dados["peixes"] if slug(p["nome"]) not in SP]
    assert not falta, falta
    for p in dados["peixes"]:
        fish_tile(p).save(f"{out}/tiles/{p['tile']}.png")
        fish_sprite(p).save(f"{out}/itens/{sprite_id(p)}.png", 2)
    print(len(dados["peixes"]))
