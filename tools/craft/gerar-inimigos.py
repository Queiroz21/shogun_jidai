# Tiles de BANDIDOS e ninjas inimigos do mapa local (34px, camada objeto, fundo transparente, selo de rank no canto).
# Os quatro tipos são os da Roleta de encontros (expedicoes-modelo.js), de E a B, mais o bandido rank A, a surpresa de 2% dos mapas novos.
# O rank A tem um espectro de 3x3 tiles atrás dele (espectro-<tipo>-<linha>-<coluna>, só em "pos": não aparece como peça no editor). Entram no fim do atlas sem mexer nas posições antigas.
# Rodar de novo substitui só os desenhos. Uso, na raiz do repositório: python3 tools/craft/gerar-inimigos.py [amostra.png]
import json, math, sys
from PIL import Image, ImageDraw
from pixel_base import Px, RANKC, aura_layer, ground_shadow, mix, mul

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

# Rank A: a mesma arma do tipo, com armadura negra, ombreiras, manto rasgado e olhos acesos.
ESPECTRO = {"batedor": (70, 226, 150), "guardiao": (255, 150, 40), "conjurador": (178, 96, 255), "combatente": (255, 58, 48)}
def elite(p, tipo):
    luz, negro, ouro = ESPECTRO[tipo], (44, 36, 46), (226, 172, 66)
    p.poly([(9, 16), (24, 16), (29, 31), (25, 28), (22, 32), (17, 29), (12, 32), (8, 28), (4, 31)], mul(luz, .45))   # manto
    p.rect(12, 25, 15, 31, negro); p.rect(18, 25, 21, 31, negro)
    p.poly([(10, 16), (23, 16), (22, 26), (11, 26)], (66, 54, 64)); p.rect(11, 22, 22, 23, ouro); p.rect(16, 17, 17, 21, luz)
    p.poly([(5, 19), (8, 14), (12, 16), (11, 20)], negro); p.poly([(28, 19), (25, 14), (21, 16), (22, 20)], negro)
    p.line([(5, 19), (8, 14)], ouro); p.line([(28, 19), (25, 14)], ouro)
    p.ell(12, 5, 21, 15, negro); p.rect(13, 9, 20, 11, (18, 12, 18))                                                # elmo e máscara
    for x in (14, 18): p.rect(x, 10, x + 1, 10, mix(luz, (255, 255, 255), .55))
    if tipo == "batedor":
        p.poly([(10, 11), (13, 3), (20, 3), (23, 11), (20, 7), (13, 7)], (34, 60, 50))
        for a, b in (((6, 23), (1, 10)), ((27, 23), (32, 10))): p.line([a, b], ACO, 2); p.line([a, (a[0], a[1] + 2)], ouro, 2)
    elif tipo == "guardiao":
        p.poly([(12, 8), (7, 1), (15, 5)], ouro); p.poly([(21, 8), (26, 1), (18, 5)], ouro)
        p.line([(29, 31), (29, 6)], MADEIRA, 1); p.poly([(26, 9), (29, 0), (32, 9)], ACO)
        p.ell(0, 14, 12, 28, ouro); p.ell(2, 16, 10, 26, negro); p.ell(4, 18, 8, 24, luz)
    elif tipo == "conjurador":
        p.poly([(5, 9), (16, 0), (17, 0), (28, 9)], (52, 34, 70)); p.line([(6, 9), (27, 9)], ouro)
        for x, y in ((3, 20), (29, 20)): p.ell(x - 2, y - 2, x + 3, y + 3, luz); p.rect(x, y, x + 1, y + 1, (255, 255, 255))
    else:
        p.poly([(13, 6), (10, 0), (16, 4)], (120, 20, 24)); p.poly([(20, 6), (23, 0), (17, 4)], (120, 20, 24)); p.line([(12, 7), (21, 7)], ouro)
        p.line([(25, 21), (32, 1)], ACO, 2); p.line([(22, 20), (28, 22)], ouro, 1); p.line([(8, 21), (2, 30)], ACO, 2)

def espectro(tipo):  # vulto gigante de chakra atrás do bandido: 3x3 tiles, com ele de pé no meio da linha de baixo
    n, cor = 102, ESPECTRO[tipo]; mascara = Image.new("L", (n, n), 0); d = ImageDraw.Draw(mascara); C = 51
    d.polygon([(C - 15, 34), (C + 15, 34), (C + 38, 46), (C + 44, 70), (C + 33, 99), (C - 33, 99), (C - 44, 70), (C - 38, 46)], fill=255)  # ombros e corpo
    d.ellipse([C - 17, 13, C + 17, 45], fill=255)
    if tipo == "batedor":  # lobo: orelhas em pé e garras
        d.polygon([(C - 17, 28), (C - 19, 2), (C - 4, 16)], fill=255); d.polygon([(C + 17, 28), (C + 19, 2), (C + 4, 16)], fill=255)
        for s in (-1, 1):
            for k in range(3): d.polygon([(C + s * (34 + k * 4), 66), (C + s * (40 + k * 4), 66), (C + s * (43 + k * 3), 84 - k * 4)], fill=255)
    elif tipo == "guardiao":  # touro: chifres largos
        for s in (-1, 1): d.polygon([(C + s * 13, 22), (C + s * 34, 20), (C + s * 41, 2), (C + s * 27, 12), (C + s * 12, 14)], fill=255)
    elif tipo == "conjurador":  # serpente: capelo aberto
        d.ellipse([C - 29, 8, C + 29, 54], fill=255); d.polygon([(C - 12, 12), (C, 0), (C + 12, 12)], fill=255)
    else:  # oni: chifres altos e lâmina espectral
        for s in (-1, 1): d.polygon([(C + s * 4, 17), (C + s * 16, 21), (C + s * 21, 0)], fill=255)
        d.polygon([(C + 36, 62), (C + 42, 64), (C + 49, 10), (C + 44, 6)], fill=255)
    m, img = mascara.load(), Image.new("RGBA", (n, n), (0, 0, 0, 0)); p = img.load()
    # Halo de fogo em volta: a distância até o vulto, com línguas que sobem.
    alvo = [(x, y) for y in range(0, n, 2) for x in range(0, n, 2) if m[x, y]]
    for y in range(n):
        some = max(0, min(1, (n - 4 - y) / 26))  # a base se desfaz em fumaça, sem borda reta
        for x in range(n):
            borda = min(x, y + 6, n - 1 - x, n - 1 - y + 4) / 6
            if m[x, y]:
                claro = 1 - y / n; onda = math.sin(x * .35 + math.sin(y * .22) * 2.2) * .12
                p[x, y] = mix(mul(cor, .42), cor, max(0, min(1, claro + onda))) + (int((172 - 60 * y / n) * some),)
                if any(not (0 <= x + a < n and 0 <= y + b < n and m[x + a, y + b]) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): p[x, y] = mix(cor, (255, 255, 255), .5) + (int(225 * some),)
            else:
                perto = min(math.hypot(x - a, (y - b) * (.62 if y < b else 1)) for a, b in alvo)
                alcance = 9 + 5 * math.sin(x * .55 + y * .16) + 3 * math.sin(x * 1.3)
                if perto < alcance: p[x, y] = mix(cor, (255, 236, 170), .3) + (int(max(0, min(1, borda)) * (150 if perto < alcance * .5 else 80) * some),)
    d = ImageDraw.Draw(img); risco = mix(cor, (255, 255, 255), .25) + (150,); brilho = (255, 250, 220, 255)
    for s in (-1, 1): d.polygon([(C + s * 4, 31), (C + s * 13, 25), (C + s * 12, 31)], fill=brilho)                 # olhos
    d.polygon([(C - 10, 36), (C + 10, 36), (C + 6, 42), (C - 6, 42)], fill=mul(cor, .16) + (235,))                    # boca
    for x in (-8, -3, 2, 7): d.polygon([(C + x - 2, 36), (C + x + 2, 36), (C + x, 40)], fill=brilho)
    for s in (-1, 1):  # peito e braços
        d.line([(C + s * 5, 52), (C + s * 20, 57), (C + s * 27, 51)], fill=risco); d.line([(C + s * 29, 58), (C + s * 27, 76)], fill=risco)
    return img

def desenhar(tipo, rank):
    p = Px(34)
    if rank == "A": elite(p, tipo)
    else: globals()[tipo](p, RANKC[rank])
    p.shade(); p.outline((22, 14, 18))
    p.under(ground_shadow(34, 17, 30, 10, 3))
    if rank == "B": p.under(aura_layer(34, 17, 18, 17, (255, 70, 60), 120))
    p.badge(rank)
    return p.img

def colar(nome, img):
    global atlas, k
    if nome not in man["pos"]: man["pos"][nome] = [k % cols, k // cols]; k += 1
    x, y = man["pos"][nome]
    if (y + 1) * T > atlas.height:
        maior = Image.new("RGBA", (atlas.width, (y + 1) * T), (0, 0, 0, 0)); maior.paste(atlas, (0, 0)); atlas = maior; man["rows"] = y + 1
    atlas.paste(img, (x * T, y * T))
    return [x, y]

atlas = Image.open(ATLAS).convert("RGBA"); man = json.load(open(MANIFEST, encoding="utf-8")); T, cols = man["size"], man["cols"]
folha = Image.new("RGBA", (4 * 136 + 306, 4 * 306), (92, 116, 62, 255))
k = max(y * cols + x for x, y in man["pos"].values()) + 1
for rank in RANKS + "A":  # o A por último, para não mudar a posição dos que já existem
    for i, tipo in enumerate(TIPOS):
        nome, img = f"inimigo-{tipo}-{rank.lower()}", desenhar(tipo, rank)
        man["tiles"][nome] = {"p": colar(nome, img), "c": "inimigo", "n": f"Inimigo: {TIPOS[tipo]} (rank {rank})", "l": "objeto", "g": "inimigo", "rank": rank, "papel": TIPOS[tipo]}
        if rank != "A":
            g = img.resize((136, 136), Image.NEAREST); folha.paste(g, (RANKS.index(rank) * 136, i * 306 + 150), g)
            continue
        vulto = espectro(tipo)
        for linha in range(3):
            for coluna in range(3): colar(f"espectro-{tipo}-{linha}-{coluna}", vulto.crop((coluna * T, linha * T, (coluna + 1) * T, (linha + 1) * T)))
        vulto.alpha_composite(img, (T, 2 * T)); g = vulto.resize((306, 306), Image.NEAREST); folha.paste(g, (4 * 136, i * 306), g)
atlas.save(ATLAS, optimize=True)
json.dump(man, open(MANIFEST, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
if len(sys.argv) > 1: folha.convert("RGB").save(sys.argv[1])
print("atlas", atlas.size, "linhas", man["rows"], "tiles", len(man["pos"]))
