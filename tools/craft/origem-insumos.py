"""Grava em data/craft.json e data/coleta-mundo.json de onde vem cada insumo das receitas
(coleta ou fabricação) e cria o Carvão. Aprovado pelo Sr. Queiroz em 22/12.
Pode rodar de novo: refaz só os insumos listados aqui. Rode depois de gerar-craft.py e aplicar-neve.py.

Uso: python -I origem-insumos.py <craft.json> <coleta-mundo.json>
"""
import json, sys

craft_path, coleta_path = sys.argv[1:3]
craft = json.load(open(craft_path, encoding="utf-8"))
coleta = json.load(open(coleta_path, encoding="utf-8"))

# id: locais do guia, texto da origem, extras
COLETA = {
    "agua": {"origem": "qualquer rio, lago ou poço"},
    "agua-mineral": {"locais": ["vale-das-pedras-frias", "tunel-da-rocha-umida"]},
    "agua-forte": {"locais": ["lago-igneo", "cratera-fumegante"]},
    "argila": {"locais": ["pantano-nebuloso", "lago-igneo"], "origem": "margens de rio, além dos locais de coleta indicados"},
    "resina": {"origem": "sangria de Madeira Resinosa (rank B), em qualquer região",
               "coletado_de": ["madeira-resinosa", "madeira-resinosa-das-ilhas", "madeira-resinosa-solar",
                               "madeira-resinosa-condutora", "madeira-resinosa-mineralizada"]},
    "resina-inferior": {"origem": "sangria de Madeira Âmbar (rank D), em qualquer região",
                        "coletado_de": ["madeira-ambar", "madeira-ambar-umida", "madeira-ambar-ressecada",
                                        "madeira-ambar-nebulosa", "madeira-ambar-rochosa"]},
    "semente-fantasma": {"locais": ["cratera-fumegante"], "rank": "SS", "chance": "raríssima", "origem": "coleta raríssima na Cratera Fumegante"},
    "clara-da-aurora": {"locais": ["geleira-da-aurora"], "rank": "SS", "chance": "raríssima, só ao amanhecer",
                        "origem": "coleta raríssima na Geleira da Aurora, só ao amanhecer"},
}

def um(item, qtd):
    return {"item": item, "qtd": qtd}

def qualquer(nome, qtd, exemplos, **filtro):
    """Ingrediente genérico: qualquer item que passe no filtro (subtipos, tipo, rank, prefixo do id)."""
    rank = {"rank": filtro["rank"]} if "rank" in filtro else {}
    return {"nome": nome, "qtd": qtd, **rank, "filtro": filtro, "exemplos": exemplos}

RESTAURANTE, HOSPITAL = "restaurante-e-casa-de-cha", "hospital-ninja"
SANTUARIO, LABORATORIO, FERREIRO = "santuario-espiritual", "laboratorio-cientifico-ninja", "oficina-de-ferreiro"
liquen_c = lambda: qualquer("Líquen", 1, ["liquen-opaco", "liquen-prateado"], subtipos=["liquen"], rank="C")
luminar = lambda: qualquer("Líquen-Luminar", 1, ["liquen-luminar", "liquen-luminar-marinho"], prefixo="liquen-luminar", rank="A")

# id: (prédio, ingredientes, rendimento)
FABRICO = {
    "carvao": (FERREIRO, [qualquer("Madeira", 2, [], tipo="madeira", rank="E")], 1),
    "farinha": (RESTAURANTE, [qualquer("Raiz", 2, ["raiz-fibrosa", "raiz-umida"], subtipos=["raiz"], rank="E")], 2),
    "farelo": (RESTAURANTE, [qualquer("Fruto ou Baga (secos)", 2, ["fruto-miudo", "fruto-aquoso"], subtipos=["fruto", "baga"])], 1),
    "agua-pura": (HOSPITAL, [um("agua", 2), um("carvao", 1)], 1),
    "argila-refinada": (HOSPITAL, [um("argila", 2), um("agua-pura", 1)], 1),
    "farinha-verde": (HOSPITAL, [um("farinha", 1), qualquer("Musgo", 1, ["musgo-umido", "musgo-marinho"], subtipos=["musgo"], rank="E")], 1),
    "agua-ritual": (SANTUARIO, [um("agua-pura", 1), um("cristal-de-chakra", 1)], 3),
    "alcool": (LABORATORIO, [qualquer("Fruto", 3, ["fruto-miudo", "fruto-aquoso"], subtipos=["fruto"], rank="E"), um("agua", 1)], 1),
    "solvente": (LABORATORIO, [um("alcool", 1), liquen_c()], 1),
    "oleo": (RESTAURANTE, [qualquer("Semente-Oleosa", 2, ["semente-oleosa", "semente-oleosa-marinha"], prefixo="semente-oleosa", rank="D")], 1),
    "oleo-frio": (LABORATORIO, [um("semente-oleosa-serrana", 2), um("agua-mineral", 1)], 1),
    "oleo-raro": (LABORATORIO, [um("oleo", 2), luminar()], 1),
    "resina-pura": (LABORATORIO, [um("resina", 2), liquen_c()], 1),
    "po-estabilizante": (LABORATORIO, [qualquer("Musgo-Fixador", 2, ["musgo-fixador-mineral", "musgo-fixador-salino"], prefixo="musgo-fixador", rank="B")], 1),
    "base": (LABORATORIO, [luminar()], 1),
    "fluido": (LABORATORIO, [qualquer("Raiz-Primordial", 1, ["raiz-primordial", "raiz-primordial-das-mares"], prefixo="raiz-primordial", rank="S"), um("agua-ritual", 1)], 1),
}
# Prédio não é o único lugar: o Carvão também sai de qualquer fogo, e o Óleo, da Pousada e do Laboratório.
ALTERNATIVA = {"carvao": "qualquer fogo (fogueira ou jutsu Katon)", "oleo": "Pousada, Laboratório Científico Ninja"}

itens = {i["id"]: i for i in craft["itens"]}
if "carvao" not in itens:
    itens["carvao"] = {"id": "carvao", "nome": "Carvão", "aliases": [], "regioes": [], "locais": [], "usado_em": [], "tipo": "insumo", "rank": "E",
                       "funcao": "madeira queimada; ferve e filtra a água", "loja": {"preco": None, "icone": "assets/itens/carvao.png"}}
    craft["itens"].append(itens["carvao"])
if "resina-inferior" not in itens:
    itens["resina-inferior"] = {"id": "resina-inferior", "nome": "Resina Inferior", "aliases": [], "regioes": [], "locais": [], "usado_em": [], "tipo": "insumo", "rank": None,
                                "funcao": "laca caixas de bento, papéis e pergaminhos até o rank C", "loja": {"preco": None, "icone": "assets/itens/resina-inferior.png"}}
    craft["itens"].insert(craft["itens"].index(itens["resina"]) + 1, itens["resina-inferior"])
# Só se compra na loja, por metro (28/12, pedido do Sr. Queiroz). Preço em economia-exploracao.js.
if "fio-de-aco" not in itens:
    itens["fio-de-aco"] = {"id": "fio-de-aco", "nome": "Fio de Aço (metro)", "aliases": ["fio de aço", "fio ninja", "arame"], "regioes": [], "locais": [], "usado_em": [], "tipo": "insumo", "rank": "E", "unidade": "metro",
                           "funcao": "fio fino e resistente para armar gatilhos e prender alvos em armadilhas; quem é preso escapa com AGI ou FOR contra a TEC de quem armou",
                           "loja": {"preco": None, "icone": "assets/itens/fio-de-aco.png"}, "origem": "loja comum, vendido por metro"}
    craft["itens"].append(itens["fio-de-aco"])
predios = {p["id"]: p["nome"] for p in craft["predios"]}
locais_craft = {l["id"]: l for l in craft["locais"]}
locais_novos = {l["id"]: l for l in coleta["locais_novos"]}

for iid in [*COLETA, *FABRICO]:
    for campo in ("origem", "coletado_de", "ingredientes", "estacao", "predio", "fogo", "produz"):
        itens[iid].pop(campo, None)

for iid, dados in COLETA.items():
    item = itens[iid]
    item["rank"] = dados.get("rank")
    item["locais"], item["regioes"] = [], []
    for campo in ("origem", "coletado_de"):
        if campo in dados: item[campo] = dados[campo]
    assert all(m in itens for m in dados.get("coletado_de", []))
    for lid in dados.get("locais", []):
        local = locais_craft.get(lid) or locais_novos[lid]
        if lid in locais_craft:  # nos locais novos quem liga o item é a página, ao carregar
            item["locais"].append(lid)
            if local["regiao"] not in item["regioes"]: item["regioes"].append(local["regiao"])
        local["recursos"] = [r for r in local["recursos"] if r["item"] != iid] + [
            {"item": iid, "rank": item["rank"]} | ({"chance": dados.get("chance")} if lid in locais_craft or "chance" in dados else {})]

def passa(item, f):
    return (("tipo" not in f or item["tipo"] == f["tipo"]) and ("subtipos" not in f or item.get("subtipo") in f["subtipos"])
            and ("rank" not in f or item["rank"] == f["rank"]) and ("prefixo" not in f or item["id"].startswith(f["prefixo"])))

for iid, (predio, ingredientes, rende) in FABRICO.items():
    for ing in ingredientes:
        if "filtro" in ing:
            serve = [i["id"] for i in craft["itens"] if passa(i, ing["filtro"])]
            ing["exemplos"] = ing["exemplos"] or serve[:2]
            assert set(ing["exemplos"]) <= set(serve), (iid, ing["exemplos"], serve)
        else:
            assert ing["item"] in itens, ing["item"]
    fogo = {"fogo": ALTERNATIVA[iid]} if iid in ALTERNATIVA else {}
    itens[iid].update({"ingredientes": ingredientes, "predio": predio, **fogo,
                       "estacao": " ou ".join([*fogo.values(), predios[predio]]),
                       "produz": {"item": iid, "qtd": rende, "unidade": "unidade" if rende == 1 else "unidades"}})

for path, dados in ((craft_path, craft), (coleta_path, coleta)):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(dados, f, ensure_ascii=False, indent=1)
print("coleta:", len(COLETA), "fabricados:", len(FABRICO), "pendentes:", [i["id"] for i in craft["itens"] if i.get("origem") == "pendente"])
