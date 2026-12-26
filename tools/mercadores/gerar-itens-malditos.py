"""Sprites das peças do mercado negro (40 px exportados em 80), com aura verde. Lê data/mercado-negro.json.
Uso: python tools/mercadores/gerar-itens-malditos.py  ->  assets/itens/<id>.png"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/craft"))
from pixel_base import Px, aura_layer, mul  # noqa: E402

GREEN, GLOW, DEEP = (76, 214, 122), (190, 255, 210), (24, 92, 54)
STEEL, DARK, BONE = (150, 162, 168), (46, 46, 58), (222, 214, 190)
BLOOD, WOOD, PAPER, GOLD = (140, 30, 38), (92, 62, 44), (206, 192, 150), (196, 152, 62)


def kunai(c):
    c.poly([(33, 4), (24, 9), (17, 20), (21, 23), (30, 15)], STEEL)
    c.line([(32, 5), (19, 21)], (96, 110, 116))
    c.line([(18, 21), (9, 31)], BLOOD, 3)
    for i in range(4): c.line([(16 - i * 2, 21 + i * 3), (18 - i * 2, 25 + i * 3)], BONE)
    c.ell(4, 29, 11, 36, STEEL); c.ell(6, 31, 9, 34, DEEP)
    for i in range(6): c.px(22 + i, 17 - i, BLOOD)


def boneca(c):
    c.poly([(13, 19), (27, 19), (31, 35), (9, 35)], (98, 58, 78)); c.rect(12, 26, 28, 28, GOLD)
    c.line([(12, 21), (6, 28)], BONE, 3); c.line([(28, 21), (34, 28)], BONE, 3)
    c.ell(11, 5, 29, 21, BONE); c.poly([(10, 13), (11, 5), (20, 2), (29, 5), (30, 13), (25, 8), (15, 8)], DARK)
    c.rect(14, 12, 16, 14, (20, 20, 26)); c.rect(24, 12, 26, 14, (20, 20, 26)); c.px(15, 13, GREEN); c.px(25, 13, GREEN)
    c.line([(15, 18), (25, 18)], BLOOD)
    for x in range(16, 26, 2): c.line([(x, 17), (x, 19)], BLOOD)


def sal(c):
    c.poly([(11, 14), (29, 14), (34, 34), (6, 34)], (120, 104, 84)); c.poly([(13, 6), (27, 6), (24, 14), (16, 14)], (138, 120, 96))
    c.line([(14, 14), (26, 14)], BLOOD, 2); c.ell(14, 19, 26, 31, (232, 240, 234)); c.ell(17, 22, 23, 28, (120, 104, 84)); c.rect(19, 24, 21, 26, GREEN)
    for x, y in ((4, 36), (8, 37), (31, 37), (35, 36), (37, 34)): c.px(x, y, (232, 240, 234))


def mascara(c):
    c.ell(8, 4, 32, 36, (196, 206, 204)); c.poly([(8, 4), (32, 4), (28, 9), (12, 9)], (74, 110, 118))
    c.poly([(12, 16), (18, 14), (18, 19), (13, 19)], (16, 24, 26)); c.poly([(28, 16), (22, 14), (22, 19), (27, 19)], (16, 24, 26))
    c.line([(15, 19), (15, 32)], GREEN, 2); c.line([(25, 19), (25, 30)], GREEN, 2)
    c.line([(16, 28), (24, 28)], BLOOD, 2); c.line([(20, 5), (22, 11), (20, 15)], (92, 104, 104))


def tanto(c):
    c.poly([(34, 5), (30, 5), (16, 20), (19, 23)], STEEL); c.line([(33, 6), (18, 22)], (226, 236, 236))
    c.line([(14, 18), (21, 25)], GOLD, 2); c.line([(16, 23), (7, 33)], DARK, 4)
    for i in range(4): c.px(14 - i * 2, 25 + i * 2, BONE)
    c.line([(9, 34), (14, 37), (22, 34), (29, 37), (35, 33)], BLOOD); c.line([(31, 22), (31, 30)], STEEL); c.px(31, 21, GLOW)


def pote(c):
    c.ell(7, 14, 33, 36, (64, 58, 72)); c.rect(12, 9, 28, 16, (84, 76, 94)); c.poly([(10, 9), (30, 9), (27, 4), (13, 4)], BONE)
    c.line([(11, 11), (29, 11)], BLOOD, 2); c.ell(14, 19, 26, 31, BONE); c.rect(17, 23, 18, 25, DARK); c.rect(22, 23, 23, 25, DARK); c.line([(18, 28), (22, 28)], DARK)
    c.line([(28, 9), (31, 15), (30, 21)], GREEN, 2)


def odachi(c):
    c.poly([(37, 2), (32, 3), (12, 24), (16, 28), (35, 8)], (118, 126, 134)); c.line([(35, 4), (14, 26)], (206, 216, 218))
    c.line([(9, 22), (18, 31)], DARK, 3); c.line([(12, 28), (4, 36)], BLOOD, 4)
    c.line([(24, 12), (29, 18)], BONE, 3); c.line([(28, 17), (30, 27)], BONE, 2); c.px(26, 14, BLOOD); c.px(27, 15, BLOOD); c.line([(30, 27), (28, 31)], BONE)


def haori(c):
    k = (48, 78, 92)
    c.poly([(14, 5), (26, 5), (37, 14), (34, 24), (29, 21), (31, 36), (9, 36), (11, 21), (6, 24), (3, 14)], k)
    c.poly([(16, 5), (24, 5), (20, 18)], (14, 22, 28)); c.line([(20, 18), (20, 36)], (24, 42, 52), 2)
    for x in range(11, 31, 6): c.line([(x, 32), (x + 3, 29), (x + 5, 32)], (170, 210, 214))
    for x, y in ((8, 28), (33, 29), (13, 38), (26, 38), (20, 39)): c.px(x, y, GREEN); c.px(x, y - 1, GLOW)
    c.line([(9, 13), (13, 11)], (104, 146, 156)); c.line([(31, 13), (27, 11)], (104, 146, 156))


def lanterna(c):
    c.line([(20, 2), (20, 7)], STEEL); c.ell(16, 1, 24, 7, STEEL); c.ell(18, 3, 22, 6, DARK)
    c.poly([(10, 11), (30, 11), (26, 6), (14, 6)], DARK); c.rect(11, 11, 29, 31, (30, 88, 56)); c.poly([(9, 31), (31, 31), (28, 36), (12, 36)], DARK)
    c.ell(14, 14, 26, 30, GREEN); c.poly([(20, 12), (25, 23), (20, 29), (15, 23)], GLOW); c.rect(18, 21, 19, 23, DARK); c.rect(21, 21, 22, 23, DARK)
    for x in (11, 29): c.line([(x, 11), (x, 31)], DARK, 2)


def saque(c):
    c.ell(10, 16, 30, 37, (70, 50, 46)); c.ell(14, 7, 26, 19, (84, 60, 54)); c.rect(18, 2, 22, 8, BONE); c.line([(14, 16), (26, 16)], BLOOD, 3)
    c.rect(15, 21, 25, 32, PAPER)
    for y in (23, 26, 29): c.line([(17, y), (23, y)], BLOOD)
    c.ell(29, 30, 38, 36, STEEL); c.ell(31, 31, 36, 33, GREEN)


def kusarigama(c):
    c.line([(8, 36), (20, 12)], WOOD, 3); c.poly([(18, 13), (22, 5), (31, 3), (38, 9), (30, 8), (24, 13), (21, 16)], STEEL)
    for x, y in ((11, 33), (15, 35), (19, 33), (22, 30), (26, 29), (29, 26), (31, 23)): c.ell(x, y, x + 3, y + 3, (120, 126, 134)); c.px(x + 1, y + 1, DARK)
    c.rect(28, 15, 36, 23, GOLD); c.rect(31, 18, 33, 21, DARK); c.line([(30, 15), (30, 12), (34, 12), (34, 15)], STEEL)


def manoplas(c):
    for x in (3, 21):
        c.poly([(x + 2, 36), (x + 13, 36), (x + 14, 22), (x + 1, 22)], (74, 54, 58)); c.rect(x, 14, x + 15, 24, (98, 72, 72))
        for i in range(5): c.line([(x + 1 + i * 3, 14), (x + 1 + i * 3, 7 + abs(i - 2))], (98, 72, 72), 2); c.px(x + 1 + i * 3, 6 + abs(i - 2), BONE)
        c.line([(x, 20), (x + 15, 20)], BLOOD); c.line([(x + 3, 28), (x + 12, 28)], GOLD)
    c.line([(37, 19), (39, 13)], GREEN, 2); c.line([(3, 19), (1, 13)], GREEN, 2)


def pergaminho(c):
    skin = (196, 152, 122)
    c.poly([(9, 8), (31, 8), (33, 32), (7, 32)], skin); c.line([(4, 7), (36, 7)], (142, 98, 78), 5); c.line([(4, 33), (36, 33)], (142, 98, 78), 5)
    for x in (4, 36): c.ell(x - 2, 4, x + 2, 9, DARK); c.ell(x - 2, 30, x + 2, 35, DARK)
    for y in (13, 17, 25, 28): c.line([(12, y), (17, y - 1), (22, y + 1), (28, y)], BLOOD)
    c.ell(15, 18, 25, 24, BONE); c.ell(18, 19, 22, 23, GREEN); c.px(20, 21, DARK)


def naginata(c):
    c.line([(4, 37), (24, 15)], WOOD, 3); c.poly([(22, 16), (26, 6), (36, 2), (34, 11), (26, 19)], STEEL); c.line([(25, 15), (35, 4)], (230, 238, 238))
    veil = (226, 226, 220)
    c.poly([(20, 17), (25, 21), (24, 30), (29, 37), (18, 33), (16, 24)], veil); c.line([(21, 21), (22, 32)], (176, 180, 176)); c.line([(19, 18), (26, 20)], BLOOD, 2)
    c.ell(16, 20, 20, 24, BLOOD)


def armadura(c):
    k = (52, 52, 64)
    c.poly([(11, 11), (29, 11), (31, 27), (9, 27)], k); c.poly([(3, 11), (11, 10), (10, 20), (2, 21)], (78, 32, 38)); c.poly([(37, 11), (29, 10), (30, 20), (38, 21)], (78, 32, 38))
    for y in (15, 19, 23): c.line([(11, y), (29, y)], GOLD)
    for x in (9, 17, 25): c.rect(x, 28, x + 6, 36, (78, 32, 38)); c.line([(x, 32), (x + 6, 32)], GOLD)
    c.ell(14, 1, 26, 12, k); c.rect(16, 6, 24, 11, (6, 14, 10)); c.px(18, 8, GLOW); c.px(22, 8, GLOW)
    c.line([(14, 3), (10, 0)], GOLD, 2); c.line([(26, 3), (30, 0)], GOLD, 2)


def pilula(c):
    c.poly([(20, 36), (6, 21), (6, 12), (12, 7), (20, 12), (28, 7), (34, 12), (34, 21)], (150, 34, 46)); c.poly([(11, 11), (15, 11), (10, 19), (9, 15)], (222, 110, 112))
    c.line([(20, 13), (18, 20), (22, 25), (19, 32)], GREEN, 2); c.line([(22, 25), (29, 21)], GREEN); c.line([(18, 20), (11, 24)], GREEN)
    c.rect(18, 3, 22, 11, (112, 26, 38))


def katana(c):
    c.ell(18, 1, 39, 22, (62, 176, 100)); c.ell(21, 4, 36, 19, (112, 226, 148))
    c.poly([(36, 4), (33, 4), (13, 24), (16, 27)], (34, 58, 48)); c.line([(35, 5), (15, 26)], GLOW)
    c.line([(10, 22), (18, 30)], GOLD, 3); c.line([(13, 27), (4, 36)], (22, 34, 28), 4)
    for i in range(4): c.px(11 - i * 2, 29 + i * 2, GREEN)


def sino(c):
    k = (108, 96, 62)
    c.line([(20, 2), (20, 8)], BLOOD, 3); c.poly([(14, 8), (26, 8), (30, 20), (34, 31), (6, 31), (10, 20)], k); c.rect(5, 30, 35, 33, mul(k, .7))
    c.line([(12, 15), (28, 15)], mul(k, 1.35)); c.poly([(24, 9), (21, 17), (25, 21), (22, 30), (24, 30), (27, 21), (23, 17)], (8, 18, 12))
    c.ell(13, 19, 20, 26, mul(k, .7)); c.ell(15, 21, 18, 24, GREEN); c.ell(12, 32, 28, 36, (8, 18, 12))


def sharingan(c):
    c.rect(10, 2, 30, 7, WOOD); c.rect(7, 7, 33, 36, (52, 92, 78)); c.rect(9, 9, 31, 34, (24, 58, 48))
    for x, y in ((10, 11), (19, 21)):
        c.ell(x, y, x + 11, y + 11, (236, 230, 222)); c.ell(x + 2, y + 2, x + 9, y + 9, (206, 28, 36)); c.rect(x + 5, y + 5, x + 6, y + 6, (14, 10, 14))
        for dx, dy in ((5, 3), (3, 7), (8, 7)): c.px(x + dx, y + dy, (14, 10, 14))
    c.line([(10, 9), (10, 34)], (150, 210, 184)); c.rect(24, 4, 29, 17, PAPER); c.line([(26, 6), (26, 15)], BLOOD); c.rect(8, 25, 14, 28, PAPER); c.line([(9, 27), (13, 27)], BLOOD)


def main():
    for item in json.loads((ROOT / "data/mercado-negro.json").read_text(encoding="utf-8"))["itens"]:
        c = Px(40)
        globals()[item["forma"]](c)
        c.shade()
        c.outline((12, 20, 16))
        c.under(aura_layer(40, 20, 20, 21, GREEN, 150))
        c.sparkle(5, 6, GLOW)
        c.sparkle(35, 27, GLOW)
        c.badge(item["ranking"])
        c.save(ROOT / f"assets/itens/{item['id']}.png", 2)


if __name__ == "__main__":
    main()
