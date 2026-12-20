"""Grava a flora da neve (tools/craft/neve.py) em data/craft.json e os locais/faixas em data/coleta-mundo.json.
Pode rodar de novo: tira o que é da neve e põe de volta.

Uso: python -I aplicar-neve.py <craft.json> <coleta-mundo.json>
Depois rode gerar-oficios.py (os bentos pegam os vegetais novos do craft.json).
"""
import json, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import neve as NEVE

craft_path, coleta_path = sys.argv[1:3]
craft = json.load(open(craft_path, encoding="utf-8"))
coleta = json.load(open(coleta_path, encoding="utf-8"))

def slug(text):
    text = unicodedata.normalize("NFD", str(text))
    text = "".join(c for c in text if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")

# ---- itens
craft["itens"] = [i for i in craft["itens"] if i.get("bioma") != NEVE.BIOMA]
existentes = {i["id"] for i in craft["itens"]}
local_de = {}
for loc in NEVE.LOCAIS:
    for iid in loc["recursos"]:
        local_de.setdefault(slug(iid), []).append(loc["id"])
novos = []
for f in NEVE.FLORA:
    iid = slug(f["nome"])
    assert iid not in existentes, f"id já existe: {iid}"
    item = {"id": iid, "nome": f["nome"], "aliases": [], "regioes": f["regioes"], "locais": [], "usado_em": [], "tipo": f["tipo"]}
    if f["subtipo"]: item["subtipo"] = f["subtipo"]
    item["rank"] = f["rank"]
    item["funcao"] = f["funcao"]
    if f["antidoto"]: item["antidoto"] = f["antidoto"]
    item.update({"descricao": f["descricao"], "bioma": NEVE.BIOMA, "areas": f["areas"], "status": "proposta",
                 "loja": {"preco": None, "icone": f"assets/itens/{iid}.png"}})
    novos.append(item)
ids = {i["id"] for i in novos}
for i in novos:
    assert not i.get("antidoto") or i["antidoto"] in ids, i["antidoto"]
craft["itens"] += novos

# ---- locais de coleta e faixas de rank
coleta["locais_novos"] = [l for l in coleta["locais_novos"] if l.get("bioma") != NEVE.BIOMA]
for l in coleta["locais_novos"]:  # locais que já existiam: tira o que a neve pôs antes
    if l.get("recursos_neve"):
        l["recursos"] = [r for r in l["recursos"] if r["item"] not in l["recursos_neve"]]; del l["recursos_neve"]
existe = {l["id"]: l for l in coleta["locais_novos"]}
rank = {i["id"]: i["rank"] for i in craft["itens"]}
for loc in NEVE.LOCAIS:
    recs = [{"item": slug(i), "rank": rank[slug(i)]} for i in loc["recursos"]]
    if loc["id"] in existe:
        alvo = existe[loc["id"]]; alvo["recursos"] += recs; alvo["recursos_neve"] = [r["item"] for r in recs]
    else:
        assert "nome" in loc, f"local {loc['id']} não existe e não tem dados"
        coleta["locais_novos"].append({k: v for k, v in loc.items() if k != "recursos"} | {"recursos": recs, "proposta": True, "bioma": NEVE.BIOMA})
for faixa in coleta["faixas"]:
    if faixa["area"] in NEVE.FAIXAS and not faixa.get("errante"):
        faixa.setdefault("ranks_base", faixa["ranks"])  # ranks que valem para os itens comuns da categoria (antes da neve)
        faixa["ranks"] = NEVE.FAIXAS[faixa["area"]]; faixa["bioma"] = NEVE.BIOMA

json.dump(craft, open(craft_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(coleta, open(coleta_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("itens da neve:", len(novos), "locais:", len(NEVE.LOCAIS), "itens no craft:", len(craft["itens"]))
