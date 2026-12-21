# -*- coding: utf-8 -*-
"""Sprites dos itens novos do kit inicial (kunai/shuriken comuns E e D, bomba de fumaça simples). 40 px exportados em 80 px.
Uso: python3 -I gerar-sprites-kit.py <pasta saída (assets/itens)>
"""
import math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "craft"))
from pixel_base import Px, ground_shadow, mul

OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
METAL = {"E": (150, 140, 128), "D": (178, 182, 188)}
CABO = {"E": (120, 92, 64), "D": (60, 70, 96)}

def fim(c, r):
    c.shade(); c.outline(); c.under(ground_shadow(40, 20, 36, 15, 3, 60)); c.badge(r); return c

def kunai(r):
    c = Px(40); M, S = METAL[r], CABO[r]
    c.poly([(22, 17), (34, 5), (26, 19)], M); c.poly([(22, 17), (24, 13), (34, 5)], mul(M, 1.2))
    c.line([(12, 27), (23, 17)], S, 3)
    for k in range(4): c.line([(13 + k * 2, 24 + k * -2 + 2), (15 + k * 2, 26 + k * -2 + 2)], mul(S, .6))
    c.d.ellipse([5, 28, 11, 34], outline=M + (255,), width=2)
    return fim(c, r)

def shuriken(r):
    c = Px(40); M = METAL[r]
    for k in range(4):
        a = k * math.pi / 2 + .4
        tip = (20 + 15 * math.cos(a), 19 + 15 * math.sin(a)); s1 = (20 + 6 * math.cos(a + .8), 19 + 6 * math.sin(a + .8))
        c.poly([(20, 19), tip, s1], M)
        c.poly([tip, (20 + 10 * math.cos(a), 19 + 10 * math.sin(a)), (20 + 11 * math.cos(a - .25), 19 + 11 * math.sin(a - .25))], mul(M, 1.2))
    c.ell(16, 15, 24, 23, mul(M, .8)); c.ell(18, 17, 22, 21, (24, 20, 26))
    return fim(c, r)

def bomba():
    c = Px(40)
    c.ell(7, 12, 31, 35, (96, 96, 104)); c.ell(11, 16, 21, 24, (130, 130, 140))
    c.rect(17, 8, 22, 13, (150, 120, 80)); c.line([(20, 8), (24, 3)], (200, 180, 140), 1)
    for (x, y, s, g) in ((25, 4, 2, 200), (29, 3, 3, 214), (34, 5, 3, 226), (31, 9, 2, 190)): c.ell(x - s, y - s, x + s, y + s, (g, g, g + 6))
    c.rect(9, 22, 29, 25, (190, 60, 50))
    return fim(c, "E")

for r in ("E", "D"):
    kunai(r).save(f"{OUT}/kunai-comum-{r.lower()}.png", 2)
    shuriken(r).save(f"{OUT}/shuriken-comum-{r.lower()}.png", 2)
bomba().save(f"{OUT}/bomba-de-fumaca-simples.png", 2)
print("ok")
