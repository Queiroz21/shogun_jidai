"""Gera craft.json a partir do Guia 3 (docs/guia-3-craft-e-coleta-de-itens.md) + catálogo de prédios do mapa.

Uso: python -I gerar-craft.py <guia.md> <mapa.js> <saida.json>
Nada de custo é inventado: o que o guia não define fica como "pendente".
"""
import json, re, sys, unicodedata

guia_path, mapa_path, out_path = sys.argv[1:4]
guia = open(guia_path, encoding="utf-8").read().replace("‑", "-").replace("−", "-")
mapa = open(mapa_path, encoding="utf-8").read()

def slug(text):
    text = unicodedata.normalize("NFD", text)
    text = "".join(c for c in text if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")

def norm(text):  # chave para comparar nomes escritos de jeitos diferentes
    return slug(text).replace("-", "")

RANKS = ["E", "D", "C", "B", "A", "S", "SS"]

# ---------------- Regiões do guia ↔ zonas do mapa-mundi (mapa-tiles.js) ----------------
# Correspondência SUGERIDA (o guia não diz): confirmar com o usuário.
REGIOES = [
    {"id": "fogo", "nome": "Região do Fogo", "bioma": "Floresta Temperada Interna", "zonas": ["floresta"], "ancora": {"x": 34, "y": 44}, "local_base": "base-bosque"},
    {"id": "ventos", "nome": "Região dos Ventos", "bioma": "Zonas Semiáridas e Oásis Seco", "zonas": ["deserto"], "ancora": {"x": 68, "y": 42}, "local_base": "base-deserto"},
    {"id": "relampago", "nome": "Região do Relâmpago", "bioma": "Montanhas dos Picos Estrondosos", "zonas": ["montanha"], "ancora": {"x": 13, "y": 24}, "local_base": None},
    {"id": "agua", "nome": "Região da Água", "bioma": "Arquipélago das Marés Vivas", "zonas": ["pantano", "costa"], "ancora": {"x": 72, "y": 72}, "local_base": "base-pantano"},
    {"id": "pedra", "nome": "Região da Pedra", "bioma": "Terras das Rochas Antigas", "zonas": ["planalto"], "ancora": {"x": 50, "y": 49}, "local_base": "base-planalto"},
]
REG_BY_TITLE = {"Fogo": "fogo", "Ventos": "ventos", "Relâmpago": "relampago", "Água": "agua", "Pedra": "pedra"}
ZONAS_MAPA = ["vulcanico", "neve", "montanha", "deserto", "cerejeira", "outono", "pantano", "costa", "planalto", "floresta"]
for r in REGIOES:
    r["mapeamento"] = "sugerido"

itens = {}
def add_item(nome, **kw):
    iid = slug(nome)
    item = itens.get(iid)
    if not item:
        item = {"id": iid, "nome": nome, "aliases": [], "regioes": [], "locais": [], "usado_em": []}
        itens[iid] = item
    for k, v in kw.items():
        if k == "regioes":
            for reg in v:
                if reg not in item["regioes"]:
                    item["regioes"].append(reg)
        elif k not in item or item[k] in (None, ""):
            item[k] = v
    return item

# ---------------- 2. Recursos e madeiras por região ----------------
sections = re.split(r"\n### 2\.\d ", guia.split("## 3. Madeiras")[0])[1:]
for sec in sections:
    title = sec.split("\n", 1)[0]
    reg = REG_BY_TITLE[re.match(r"Região d[oa]s? (\S+)", title).group(1)]
    recursos, madeiras = sec.split("**Madeiras")
    for rank, nome, funcao in re.findall(r"^\| (E|D|C|B|A|S) \| ([^|]+?) \| ([^|]+?) \|$", recursos, re.M):
        add_item(nome, tipo="recurso", subtipo=slug(nome.split("-")[0]), rank=rank, funcao=funcao, regioes=[reg])
    for line in re.findall(r"^\| (?:E|D|C|B|A|S) \|.*$", madeiras, re.M):
        cells = [c.strip() for c in line.strip("|").split("|")]
        rank = cells[0]
        visual = cells[2] if len(cells) > 2 else None
        for nome in cells[1].split(";"):
            it = add_item(nome.strip(), tipo="madeira", rank=rank, regioes=[reg])
            if visual and not it.get("visual"):
                it["visual"] = visual

# ---------------- 4. Ervas medicinais e venenosas ----------------
ervas_txt = guia.split("## 4. Ervas")[1].split("## 5.")[0]
pendentes_antidoto = []
for bloco in re.split(r"\n### Rank ", ervas_txt)[1:]:
    rank = bloco.split("\n", 1)[0].strip()
    med, ven = bloco.split("**Venenosas**")
    for linha in re.findall(r"^- (.+)$", med, re.M):
        partes = [p.strip() for p in linha.split(" — ")]
        add_item(partes[0], tipo="erva-medicinal", rank=rank, funcao=partes[1] if len(partes) > 1 else None)
    for linha in re.findall(r"^- (.+)$", ven, re.M):
        partes = [p.strip() for p in linha.split(" — ")]
        efeito = None; antidoto = None
        for p in partes[1:]:
            m = re.match(r"(?:cura|neutraliza|corta com): (.+)", p)
            if m: antidoto = m.group(1).strip()
            else: efeito = p
        it = add_item(partes[0], tipo="erva-venenosa", rank=rank, funcao=efeito)
        pendentes_antidoto.append((it, antidoto, rank))

# apelidos usados no próprio guia (mesma erva escrita de outro jeito)
ALIASES = {
    "Erva Chakra Manso": "Erva de Chakra Manso", "Folha-Fria": "Folha-Fria Restauradora",
    "Raiz-Curativa": "Raiz-Curativa Densa", "Sopro-Vindo": "Flor Sopro Vindo", "Flor Sopro-Vindo": "Flor Sopro Vindo",
    "Semente Passo Longo": "Semente de Passo Longo", "Semente Passo-Longo": "Semente de Passo Longo",
    "Néctar Biju": "Néctar-Biju",
}
by_norm = {norm(it["nome"]): it for it in itens.values()}
def find(nome):
    nome = nome.strip()
    alvo = ALIASES.get(nome, nome)
    it = by_norm.get(norm(alvo))
    if it and nome.lower() != it["nome"].lower() and nome not in it["aliases"]:
        it["aliases"].append(nome)
    return it

for it, antidoto, rank in pendentes_antidoto:
    if antidoto:
        a = find(antidoto)
        it["antidoto"] = a["id"] if a else None
        if not a: it["antidoto_texto"] = antidoto
    elif rank == "SS":
        it["antidoto"] = None
        it["antidoto_regra"] = "qualquer erva medicinal SS (par combinável livre)"

# ---------------- 5. Locais de coleta ----------------
locais = []
locais_txt = guia.split("## 5. Locais")[1].split("## 6.")[0]
for bloco in re.split(r"\n### Região d[oa]s? ", locais_txt)[1:]:
    reg = REG_BY_TITLE[bloco.split("\n", 1)[0].strip()]
    for nome, desc in re.findall(r"^- \*\*(.+?)\*\* — (.+)$", bloco, re.M):
        m = re.search(r"(Recursos(?: \(todos venenosos\))?|Chances de coleta): (.+)$", desc)
        texto_rec = m.group(2) if m else ""
        descricao = desc[:m.start()].strip() if m else desc
        perigos = [m2.group(2) for m2 in re.finditer(r"(Perigo[^:]*|Riscos?|Cuidado|Desafio): ([^.]+)\.", descricao)]
        mm2 = re.search(r"perigo real de ([^.]+)\.", descricao)
        if mm2: perigos.append(mm2.group(1))
        recursos = []
        for nome_r, info in re.findall(r"([^,()]+?) \(([^)]+)\)", texto_rec):
            nome_r = nome_r.strip().rstrip(".")
            parts = [p.strip() for p in info.split(",")]
            rank = parts[0].split(";")[0].strip()
            chance = next((p for p in parts[1:] if "%" in p), None)
            veneno = "veneno" in info or "venenosos" in (m.group(1) if m else "")
            it = find(nome_r)
            if not it:  # aparece só no local, não está na lista de ervas
                it = add_item(nome_r, tipo="erva-venenosa" if veneno else ("erva-medicinal" if "cura" in info else "erva"), rank=rank,
                              funcao="cura" if "cura" in info else None, so_no_local=True)
                by_norm[norm(nome_r)] = it
            recursos.append({"item": it["id"], "rank": rank, "chance": chance})
        lid = slug(nome)
        locais.append({"id": lid, "nome": nome, "regiao": reg, "descricao": descricao,
                       "perigo": "; ".join(perigos) or None, "recursos": recursos,
                       "posicao": None, "posicao_status": "pendente (o guia não dá X-Y; a página desenha perto da região)"})
        for r in recursos:
            it = itens[r["item"]]
            if lid not in it["locais"]: it["locais"].append(lid)
            if reg not in it["regioes"]: it["regioes"].append(reg)

# ---------------- 6. Receitas ----------------
INSUMO_GENERICO = {"erva medicinal": "erva-medicinal", "erva venenosa": "erva-venenosa", "erva neutralizadora": "erva-neutralizadora", "erva": "erva"}
receitas = []
rec_txt = guia.split("## 6. Receitas")[1]
for bloco in re.split(r"\n\*\*Rank ", rec_txt)[1:]:
    rank = bloco.split(" ", 1)[0]
    versao = "V1" if rank in ("E", "D", "C") else "V2"
    for linha in re.findall(r"^\| (?!Item|---)(.+)$", bloco, re.M):
        cells = [c.strip() for c in linha.rstrip("|").split("|")]
        nome, craft, efeito, obs = (cells + [""] * 4)[:4]
        entrada, saida = [s.strip() for s in craft.split("→")]
        m = re.match(r"(\d+)\s+(.+)", saida)
        qtd_saida, unidade = (int(m.group(1)), m.group(2)) if m else (1, saida)
        ingredientes = []
        for parte in entrada.split(" + "):
            mm = re.match(r"(?:(\d+)×\s*)?(.+)", parte.strip())
            qtd = int(mm.group(1) or 1); nome_ing = mm.group(2).strip()
            if nome_ing in INSUMO_GENERICO:
                ingredientes.append({"categoria": INSUMO_GENERICO[nome_ing], "rank": rank, "qtd": qtd,
                                     "nota": "qualquer erva do tipo, no rank da receita (o guia não diz qual)"})
            else:
                it = find(nome_ing)
                if not it:
                    it = add_item(nome_ing[0].upper() + nome_ing[1:], tipo="insumo", rank=None, origem="pendente")
                    by_norm[norm(nome_ing)] = it
                ingredientes.append({"item": it["id"], "qtd": qtd})
        tipo = "pomada" if "Pomada" in nome else "pilula" if "Pílula" in nome else "veneno" if "Veneno" in nome else "antidoto" if "Antídoto" in nome else "elixir"
        prod = add_item(nome, tipo="consumivel", subtipo=tipo, rank=rank, funcao=efeito)
        rid = "receita-" + prod["id"]
        receitas.append({"id": rid, "versao": versao, "rank": rank, "produz": {"item": prod["id"], "qtd": qtd_saida, "unidade": unidade},
                         "ingredientes": ingredientes, "efeito": efeito, "observacoes": obs or None, "estacao": "pendente (o guia não diz onde se faz)"})
        prod["receita"] = rid
        for ing in ingredientes:
            if "item" in ing: itens[ing["item"]]["usado_em"].append(rid)

# ---------------- Minérios das minas dos lotes (docs/escalas) ----------------
for nome in ["Ferro", "Cobre", "Prata", "Ouro", "Cristal de Chakra"]:
    add_item(nome, tipo="minerio", rank=None, origem="mina em lote de vila (8% por lote novo)", funcao=None)

# ---------------- Prédios (VILLAGE_BUILDINGS de mapa.js) ----------------
predios = []
bloco = mapa.split("const VILLAGE_BUILDINGS = [")[1].split("].map(")[0]
for linha in re.findall(r"\{ id:.+\}", bloco):
    get = lambda k: (re.search(k + r':"([^"]*)"', linha) or re.search(k + r":(\d+)", linha))
    p = {"id": get("id").group(1), "nome": get("nome").group(1), "fase": int(get("fase").group(1)), "grupo": get("grupo").group(1)}
    if get("family"): p["melhora"] = get("family").group(1); p["nivel"] = int(get("nivel").group(1))
    p["construcao"] = {"status": "pendente", "materiais": [], "nota": "o Guia 3 não define custo de construção"}
    predios.append(p)

# itens sem fonte: listas de lacunas
for it in itens.values():
    it["loja"] = {"preco": None, "icone": f"assets/itens/{it['id']}.png"}
    it.setdefault("rank", None)

dados = {
    "versao": 1, "fonte": "Guia 3 — Craft e Coleta (Facebook, extraído 2026-12-03) + VILLAGE_BUILDINGS de mapa.js",
    "ranks": RANKS,
    "zonas_mapa": ZONAS_MAPA,
    "regioes": REGIOES,
    "locais": locais,
    "itens": sorted(itens.values(), key=lambda i: (i["tipo"], RANKS.index(i["rank"]) if i["rank"] in RANKS else 9, i["nome"])),
    "receitas": receitas,
    "predios": predios,
}
json.dump(dados, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(itens), "itens", len(locais), "locais", len(receitas), "receitas", len(predios), "prédios")
