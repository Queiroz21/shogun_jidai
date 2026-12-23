# Tiles de BANDIDOS e ninjas inimigos do mapa local (34px, camada objeto, fundo transparente, selo de rank no canto).
# Os quatro tipos são os da Roleta de encontros (expedicoes-modelo.js), de E a B, e entram no fim do atlas sem mexer nas posições antigas.
# Rodar de novo substitui só os desenhos. Uso, na raiz do repositório: python3 tools/craft/gerar-inimigos.py [amostra.png]
import json, sys
from PIL import Image
from pixel_base import Px, RANKC, aura_layer, ground_shadow, mul

ATLAS, MANIFEST = "assets/map-tiles/atlas.png", "assets/map-tiles/manifest.json"
TIPOS = {"batedor": "Batedor", "guardiao": "Guardião", "conjurador": "Conjurador", "combatente": "Combatente"}
RANKS = "EDCB"
PELE, ACO, MADEIRA = (226, 178, 138), (206, 214, 224), (120, 78, 44)

def pessoa(p, roupa, calca, cor, largo=0):
    p.rect(13, 25, 15, 30, calca); p.rect(18, 25, 20, 30, calca)                 # pernas
    p.poly([(12 - largo, 16), (21 + largo, 16), (22 + largo, 26), (11 - largo, 26)], roupa)  # tronco
    p.rect(11 - largo, 22, 22 + largo, 23, cor)                                   # faixa na cor do rank
    p.ell(12, 6, 21, 15, PELE)                                                    # cabeça

def rosto(p, y=10):
    p.px(15, y, (30, 22, 26)); p.px(18, y, (30, 22, 26))

def batedor(p, cor):  # capuz, máscara e duas adagas
    r = (62, 74, 66); pessoa(p, r, (44, 46, 52), cor)
    p.poly([(11, 11), (13, 5), (20, 5), (22, 11), (20, 8), (13, 8)], r); p.rect(12, 12, 21, 15, mul(r, .8)); rosto(p)
    p.line([(10, 18), (6, 21)], r, 3); p.line([(23, 18), (27, 21)], r, 3)
    p.line([(5, 21), (3, 14)], ACO, 2); p.line([(28, 21), (30, 14)], ACO, 2)

def guardiao(p, cor):  # corpo largo, elmo e escudo
    r = (122, 84, 58); pessoa(p, r, (70, 54, 46), cor, 2)
    p.poly([(10, 9), (13, 4), (20, 4), (23, 9)], (112, 118, 130)); p.rect(16, 2, 17, 4, cor); rosto(p, 11)
    p.line([(24, 18), (28, 22)], r, 4); p.line([(29, 28), (29, 7)], MADEIRA, 1); p.poly([(27, 9), (29, 3), (31, 9)], ACO)
    p.ell(2, 15, 13, 27, MADEIRA); p.ell(4, 17, 11, 25, mul(MADEIRA, 1.35)); p.ell(6, 19, 9, 23, cor)

def conjurador(p, cor):  # manto comprido, chapéu de palha e chakra nas mãos
    r = (78, 58, 112); pessoa(p, r, (48, 40, 70), cor)
    p.poly([(12, 23), (21, 23), (25, 31), (8, 31)], r); rosto(p, 12)
    p.poly([(7, 10), (16, 2), (17, 2), (26, 10)], (206, 174, 104)); p.line([(8, 10), (25, 10)], (160, 126, 70))
    p.line([(11, 18), (15, 21)], r, 3); p.line([(22, 18), (18, 21)], r, 3); p.ell(14, 18, 19, 22, (150, 226, 255)); p.px(16, 20, (255, 255, 255))

def combatente(p, cor):  # bandana riscada e katana erguida
    r = (138, 48, 46); pessoa(p, r, (46, 42, 50), cor)
    p.poly([(12, 9), (13, 5), (20, 5), (21, 9)], (46, 32, 28)); p.rect(12, 8, 21, 9, cor); p.line([(21, 9), (25, 12)], cor, 1); rosto(p, 11)
    p.line([(10, 18), (9, 23)], r, 3); p.line([(23, 18), (26, 16)], r, 3)
    p.line([(26, 17), (31, 3)], ACO, 2); p.line([(24, 15), (28, 17)], (214, 170, 70), 1)

def desenhar(tipo, rank):
    p = Px(34); globals()[tipo](p, RANKC[rank]); p.shade(); p.outline((22, 14, 18))
    p.under(ground_shadow(34, 17, 30, 10, 3))
    if rank == "B": p.under(aura_layer(34, 17, 18, 17, (255, 70, 60), 120))
    p.badge(rank)
    return p.img

atlas = Image.open(ATLAS).convert("RGBA"); man = json.load(open(MANIFEST, encoding="utf-8")); T, cols = man["size"], man["cols"]
folha = Image.new("RGBA", (4 * 136, 4 * 136), (92, 116, 62, 255))
usados = {tuple(pos) for pos in man["pos"].values()}
k = max(y * cols + x for x, y in usados) + 1
for i, tipo in enumerate(TIPOS):
    for j, rank in enumerate(RANKS):
        nome, img = f"inimigo-{tipo}-{rank.lower()}", desenhar(tipo, rank)
        if nome not in man["pos"]: man["pos"][nome] = [k % cols, k // cols]; k += 1
        x, y = man["pos"][nome]
        if (y + 1) * T > atlas.height:
            maior = Image.new("RGBA", (atlas.width, (y + 1) * T), (0, 0, 0, 0)); maior.paste(atlas, (0, 0)); atlas = maior; man["rows"] = y + 1
        atlas.paste(img, (x * T, y * T))
        man["tiles"][nome] = {"p": [x, y], "c": "inimigo", "n": f"Inimigo: {TIPOS[tipo]} (rank {rank})", "l": "objeto", "g": "inimigo", "rank": rank, "papel": TIPOS[tipo]}
        g = img.resize((136, 136), Image.NEAREST); folha.paste(g, (j * 136, i * 136), g)
atlas.save(ATLAS, optimize=True)
json.dump(man, open(MANIFEST, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
if len(sys.argv) > 1: folha.convert("RGB").save(sys.argv[1])
print("atlas", atlas.size, "linhas", man["rows"], "tiles", len(man["pos"]))
