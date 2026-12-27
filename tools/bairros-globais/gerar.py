"""Escolhe o ponto dos 15 bairros dos clãs globais e grava data/bairros-globais.json.
Dentro da região, em terra, com folga da borda e longe do que já aparece no mapa. Uso: python3 tools/bairros-globais/gerar.py"""
import json, math, os, random
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."))
J = lambda f: json.load(open(f, encoding="utf-8"))
TEXTOS = {
 "floresta-do-fogo": ("Toca dos Viajantes", "Casas pequenas entre as raízes da árvore gigante. Quem chega sem clã na mata encontra teto, sopa e uma tábua com o nome dos que já passaram."),
 "ilhas-vulcanicas": ("Rua das Cinzas", "Uma rua só, coberta de cinza fina. Ferreiros de fora vieram pelo calor dos vulcões e nunca foram embora."),
 "ilhas-rubras": ("Pouso da Folha Rubra", "Hospedaria antiga cercada de casas novas. No outono sem fim das ilhas, os moradores varrem a rua três vezes por dia."),
 "cascatas-do-oeste": ("Beira da Cascata", "Casas de madeira onde o barulho da água cobre as conversas. Os curandeiros do bairro atendem de graça quem caiu nas pedras."),
 "pantanos-das-mares": ("Estacas da Maré", "Casas sobre estacas ligadas por tábuas. Quando a maré sobe, os vizinhos se visitam de barco."),
 "manguezal-do-leste": ("Porto das Raízes", "Pequeno porto preso às raízes do mangue. Todo barco que atraca deixa um nó na corda da entrada."),
 "deserto-dos-ventos": ("Sombra do Poço", "Barracas e casas de barro em volta de um poço. Quem chega bebe primeiro e conta a história depois."),
 "tundra-dos-ventos-gelados": ("Rua do Fogo Baixo", "Casas coladas umas nas outras para dividir o calor. O fogo da rua nunca apaga, e cada morador cuida dele uma noite."),
 "ilha-das-cerejeiras": ("Bairro das Pétalas", "Ruas estreitas cobertas de pétalas. Como nenhum clã manda na ilha, gente de toda parte abriu casa e oficina aqui."),
 "cordilheira-nevada": ("Abrigo do Passo Branco", "Casas de pedra num passo da montanha. Um sino toca na nevasca para guiar quem ainda está na trilha."),
 "picos-do-oeste": ("Degraus do Raio", "Casas em degraus na encosta, cada uma com sua haste de ferro contra os raios. Os estudiosos anotam cada queda."),
 "penhascos-dos-trovoes": ("Vão do Trovão", "Bairro escondido num vão das falésias. O eco avisa os moradores muito antes de alguém chegar."),
 "planalto-central": ("Encruzilhada de Pedra", "Casas em volta do cruzamento mais movimentado do planalto. Aqui se ouve notícia de todas as regiões."),
 "ilha-rochosa-do-sul": ("Cais da Rocha", "Casas de pedra baixa junto ao cais. Isolados pelo mar, os moradores aprenderam a consertar de tudo."),
 "campos-dos-rios": ("Bairro das Três Pontes", "Três pontes de madeira juntam casas de gente que nunca se conhecia. Cada ponte leva o nome de quem a consertou por último."),
}
def dentro(x, y, area):
    n = 0
    for r in area["poligonos"]:
        c = False
        for i in range(len(r)):
            (xi, yi), (xj, yj) = r[i], r[i - 1]
            if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
        n += c
    return n % 2 == 1
zonas = J("data/zonas-mundo.json"); coleta = J("data/coleta-mundo.json")
ocupados = [(p["x"], p["y"]) for f in ("assentamentos-errantes", "paradas", "territorios") for p in J(f"data/{f}.json")]
ocupados += [(p["x"], p["y"]) for p in zonas["clas_pontos"]] + [(a["rotulo"]["x"], a["rotulo"]["y"]) for a in zonas["areas"]]
ocupados += [(p["posicao"]["x"], p["posicao"]["y"]) for p in coleta["minas"] + coleta["locais_novos"]]
ocupados += [(p["posicao"]["x"], p["posicao"]["y"]) for p in coleta["locais_guia"].values() if p.get("posicao")]
mapa = Image.open("assets/ninja-world-map.png").convert("RGB"); W, H = mapa.size
def terra(x, y):  # como isSeaAt em mapa.js, em toda a volta do ponto
    for i in range(-3, 4):
        for j in range(-3, 4):
            px = (int((x + i * .25) / 100 * W), int((y + j * .35) / 100 * H))
            if not (0 <= px[0] < W and 0 <= px[1] < H): return False
            r, g, b = mapa.getpixel(px)
            if b > r + 12 and b >= g - 8: return False
    return True
saida = []; sorteio = random.Random("bairros-globais")
for area in zonas["areas"]:
    if area["id"] not in TEXTOS: continue
    pts = [p for r in area["poligonos"] for p in r]; xs, ys = zip(*pts); melhor = None
    for _ in range(6000):
        x, y = sorteio.uniform(min(xs), max(xs)), sorteio.uniform(min(ys), max(ys))
        if not all(dentro(x + i, y + j, area) for i, j in ((0, 0), (.8, 0), (-.8, 0), (0, .8), (0, -.8))): continue
        folga = min(math.hypot(x - a, y - b) for a, b in ocupados)
        if (melhor is None or folga > melhor[0]) and terra(x, y): melhor = (folga, x, y)
    folga, x, y = melhor; nome, texto = TEXTOS[area["id"]]; x, y = round(x, 1), round(y, 1); ocupados.append((x, y))
    saida.append({"id": f"base-global-{area['id']}", "area": area["id"], "categoria": area["categoria"], "name": nome, "description": texto, "x": x, "y": y})
    print(f"{area['nome']}: {nome} ({x}, {y}), folga {folga:.1f}")
assert len(saida) == len(TEXTOS)
open("data/bairros-globais.json", "w", encoding="utf-8").write(json.dumps(saida, ensure_ascii=False, indent=2) + "\n")
