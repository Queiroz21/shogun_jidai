# -*- coding: utf-8 -*-
"""Gera data/kit-inicial.json: kit de quem começa no RPG, por área de origem.
Comum a todos + escolha de 1 entre 2 armas e 1 entre 2 armaduras da área (ids de data/oficios.json).
Uso: python3 -I gerar-kit.py <data/oficios.json> <data/zonas-mundo.json> <saída data/kit-inicial.json>
"""
import json, sys
of = json.load(open(sys.argv[1], encoding="utf-8")); zm = json.load(open(sys.argv[2], encoding="utf-8"))
ARMAS = {a["id"]: a for a in of["armas"]}; ARM = {a["id"]: a for a in of["armaduras"]}
BENTOS = {b["id"]: b for b in of["bentos"]}; PERG = {p["id"]: p for p in of["pergaminhos"]}

# Área de origem -> (armas para escolher, armaduras para escolher, categoria dos bentos)
AREAS = {
    "floresta-do-fogo": (["kama-presa-riscada", "tanto-anel-de-cobra"], ["colete-do-javali-riscado", "touca-do-coelho-cinzento"], "fogo"),
    "ilhas-vulcanicas": (["kama-presa-riscada", "tanto-anel-de-cobra"], ["colete-do-javali-riscado", "botas-do-pato-de-lago"], "fogo"),
    "ilhas-rubras": (["kama-presa-riscada", "tanto-anel-de-cobra"], ["colete-do-javali-riscado", "luvas-do-esquilo-de-galho"], "fogo"),
    "cascatas-do-oeste": (["sai-espinha-azul", "kusari-fundo-ventosa"], ["colete-da-lagosta-escura", "luvas-do-caranguejo-pedra"], "agua"),
    "pantanos-das-mares": (["sai-espinha-azul", "kusari-fundo-ventosa"], ["colete-da-lagosta-escura", "capuz-do-peixe-prata"], "agua"),
    "manguezal-do-leste": (["sai-espinha-azul", "kusari-fundo-ventosa"], ["colete-da-lagosta-escura", "botas-da-gaivota-salina"], "agua"),
    "deserto-dos-ventos": (["fuma-lua-de-areia", "fukiya-asa-do-crepusculo"], ["colete-da-raposa-do-deserto", "capuz-do-lagarto-de-areia"], "ventos"),
    "tundra-dos-ventos-gelados": (["fuma-lua-de-areia", "fukiya-asa-do-crepusculo"], ["colete-da-raposa-do-deserto", "luvas-do-rato-do-deserto"], "ventos"),
    "ilha-das-cerejeiras": (["fuma-lua-de-areia", "fukiya-asa-do-crepusculo"], ["colete-da-raposa-do-deserto", "botas-do-passaro-da-duna"], "ventos"),
    "cordilheira-nevada": (["tekko-kagi-garra-de-carcara", "senbon-agulha-da-nevoa"], ["colete-da-raposa-montanhosa", "capuz-da-cabra-da-encosta"], "relampago"),
    "picos-do-oeste": (["tekko-kagi-garra-de-carcara", "senbon-agulha-da-nevoa"], ["colete-da-raposa-montanhosa", "luvas-do-roedor-de-pedra"], "relampago"),
    "penhascos-dos-trovoes": (["tekko-kagi-garra-de-carcara", "senbon-agulha-da-nevoa"], ["colete-da-raposa-montanhosa", "botas-do-passaro-do-penhasco"], "relampago"),
    "planalto-central": (["kama-lasca-de-quartzo", "kunai-pena-de-poeira"], ["ombreiras-da-raposa-da-pedra", "capuz-de-lagarto-pedra"], "pedra"),
    "ilha-rochosa-do-sul": (["kama-lasca-de-quartzo", "kunai-pena-de-poeira"], ["ombreiras-da-raposa-da-pedra", "botas-do-lagomorfo-rochoso"], "pedra"),
    "campos-dos-rios": (["kama-lasca-de-quartzo", "kunai-pena-de-poeira"], ["ombreiras-da-raposa-da-pedra", "luvas-do-cascalho-vivo"], "pedra"),
    # Errantes: peças trocadas ou saqueadas das categorias vizinhas.
    "refugio-do-degelo": (["tekko-kagi-garra-de-carcara", "fukiya-asa-do-crepusculo"], ["colete-da-raposa-do-deserto", "capuz-da-cabra-da-encosta"], "relampago"),
    "vale-dos-foragidos": (["tanto-anel-de-cobra", "sai-espinha-azul"], ["colete-do-javali-riscado", "luvas-do-caranguejo-pedra"], "fogo"),
    "savana-dos-sem-cla": (["fuma-lua-de-areia", "kama-lasca-de-quartzo"], ["colete-da-lagosta-escura", "botas-do-lagomorfo-rochoso"], "ventos"),
}
RYOUS = 10000  # 2 missões rank D pelo piso da faixa (5.000 cada, economia-exploracao.js)
# Ilha Rochosa do Sul só faz fronteira com o mar: os bentos C dela valem para a travessia curta até a costa vizinha.
TRAVESSIA_CURTA = {"ilha-rochosa-do-sul"}
# Bentos comuns: 3 C (ir à vizinha 3x) + 2 D + 2 E (rondar a própria área).
BENTOS_KIT = [("fronteira", 3), ("trilha", 2), ("patrulha", 2)]

# Itens novos (não existiam no catálogo).
NOVOS = {
    "kunai-comum-e": {"nome": "Kunai Comum E", "rank": "E", "type": "Armas", "peso_kg": 0.3, "atk": 5,
                      "descricao": "Kunai simples de ferro, sem enfeite. Arremesso ou corte curto; também serve de ferramenta."},
    "kunai-comum-d": {"nome": "Kunai Comum D", "rank": "D", "type": "Armas", "peso_kg": 0.3, "atk": 5,
                      "descricao": "Kunai de aço bem temperado. Não lasca contra lâminas e equipamentos de rank D."},
    "shuriken-comum-e": {"nome": "Shuriken Comum E", "rank": "E", "type": "Armas", "peso_kg": 0.2, "atk": 5,
                         "descricao": "Estrela de arremesso de quatro pontas, de ferro."},
    "shuriken-comum-d": {"nome": "Shuriken Comum D", "rank": "D", "type": "Armas", "peso_kg": 0.2, "atk": 5,
                         "descricao": "Estrela de arremesso de aço, mais afiada e equilibrada."},
    "bomba-de-fumaca-simples": {"nome": "Bomba de Fumaça Simples", "rank": "E", "type": "Consumível", "peso_kg": 0.2,
                                "descricao": "Ao estourar, cria uma nuvem de 3 m por 2 turnos: quem está dentro tem −2 para acertar e perceber. Serve para fugir."},
}

# Prateleira fixa da loja (rank E; a regra do banco aceita 1.000 a 2.500 ryous).
LOJA_E = {"shuriken-comum-e": 1000, "kunai-comum-e": 1200, "bomba-de-fumaca-simples": 1500}

def item_arma(i):
    a = ARMAS[i]; return {"id": i, "nome": a["nome"], "rank": a["rank"], "type": "Armas", "sprite": a["sprite"], "peso_kg": a["peso_kg"],
                          "resumo": f"{a['tipo']} · ATK {a['atk']} · {a['classe']} · {a['peso_kg']} kg", "descricao": a["descricao"], "propriedade": a["propriedade"]}
# Prateleira fixa da loja (rank E; a regra do banco aceita 1.000 a 2.500 ryous).
LOJA_E = {"shuriken-comum-e": 1000, "kunai-comum-e": 1200, "bomba-de-fumaca-simples": 1500}

def item_armadura(i):
    a = ARM[i]; return {"id": i, "nome": a["nome"], "rank": a["rank"], "type": "Armaduras", "sprite": a["sprite"], "peso_kg": a["peso_kg"],
                        "resumo": f"{a['slot']} · DEF {a['def']} · {a['peso_kg']} kg", "descricao": a.get("descricao", ""), "propriedade": a["propriedade"]}
def novo(i, qtd):
    n = NOVOS[i]; return {"id": i, "qtd": qtd, "sprite": i, **{k: v for k, v in n.items() if k != "atk"}}

comum = [novo("kunai-comum-d", 2), novo("kunai-comum-e", 3), novo("shuriken-comum-e", 10), novo("shuriken-comum-d", 5)]
e = PERG["etiqueta-explosiva-e"]
comum.append({"id": e["id"], "qtd": 1, "nome": e["nome"], "rank": "E", "type": "Pergaminhos", "sprite": e["sprite"], "peso_kg": 0.05, "descricao": e["efeito"]})
comum.append(novo("bomba-de-fumaca-simples", 2))
pocoes = {p["id"]: p for p in of["pocoes"]}
for pid, q in (("pomada-simples", 2), ("antidoto-leve", 1)):
    p = pocoes[pid]; comum.append({"id": pid, "qtd": q, "nome": p["nome"], "rank": p["rank"], "type": "Consumível", "sprite": pid, "peso_kg": 0.1, "descricao": p["funcao"]})

# Extra: quem nasce na categoria Vento ou é de clã marionetista (receitas-marionetes.js) leva 3 doses de veneno básico.
v = pocoes["veneno-irritante"]
extras = [{"motivo": "Vento ou clã marionetista", "categorias": ["ventos"], "clas": ["Chikamatsu", "Ryuudoin", "Shirogane"],
           "itens": [{"id": v["id"], "qtd": 3, "nome": v["nome"], "rank": v["rank"], "type": "Consumível", "sprite": v["id"], "peso_kg": 0.1, "descricao": v["funcao"]}]}]

areas_ok = {a["id"]: a for a in zm["areas"]}
saida_areas = {}
for area, (armas, armaduras, cat) in AREAS.items():
    assert area in areas_ok, area
    assert all(ARMAS[i]["rank"] == "D" for i in armas), area  # armas medianas = rank D (decisão do usuário)
    bentos = []
    for faixa, q in BENTOS_KIT:
        b = BENTOS[f"bento-de-{faixa}-{cat}"]
        bentos.append({"id": b["id"], "qtd": q, "nome": b["nome"], "rank": b["rank"], "type": "Bento", "sprite": b["sprite"], "peso_kg": 0.6, "descricao": b["alcance"],
                       **({"travessiaCurta": True} if area in TRAVESSIA_CURTA and faixa == "fronteira" else {})})
    saida_areas[area] = {"nome": areas_ok[area]["nome"], "categoria": areas_ok[area]["categoria"],
                         "armas": [item_arma(i) for i in armas], "armaduras": [item_armadura(i) for i in armaduras], "bentos": bentos}
faltando = [a["id"] for a in zm["areas"] if a["categoria"] != "mar" and a["id"] not in AREAS]
assert not faltando, faltando

out = {"versao": 1, "_leia": "Gerado por tools/kit-inicial/gerar-kit.py. O jogador escolhe 1 arma e 1 armadura da área de origem; o resto vem igual. Entregue uma vez por ficha (fichas.kitInicial).",
       "ryous": RYOUS, "comum": comum, "extras": extras, "areas": saida_areas}
out["loja_basica"] = [{"id": i, "nome": NOVOS[i]["nome"], "descricao": NOVOS[i]["descricao"], "type": NOVOS[i]["type"],
                       "icone": f"assets/itens/{i}.png", "preco": p} for i, p in LOJA_E.items()]
json.dump(out, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("areas", len(saida_areas), "comum", len(comum))
