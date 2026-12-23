# -*- coding: utf-8 -*-
"""Aplica as armas de equipamentos.py em data/oficios.json sem regerar o resto (neve, errantes e ajustes manuais ficam como estão).

Atualiza as barras e o rendimento das armas que já existem e acrescenta as que faltam. Pode rodar de novo sem duplicar.
Uso, na raiz do repositório: python3 -I tools/craft/atualizar-armas.py
"""
import json, os, re, sys, unicodedata
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import equipamentos as EQ
RAIZ = os.path.join(AQUI, "..", ".."); ALVO = os.path.join(RAIZ, "data", "oficios.json")

def slug(t):
    t = unicodedata.normalize("NFD", t); t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")

d = json.load(open(ALVO, encoding="utf-8"))
craft = json.load(open(os.path.join(RAIZ, "data", "craft.json"), encoding="utf-8"))
madeira = {}
for i in craft["itens"]:
    if i.get("tipo") == "madeira":
        for reg in i["regioes"]: madeira.setdefault((reg, i["rank"]), i["id"])
materiais = {m["id"]: m for m in d["materiais"]}; animais = {a["id"]: a for a in d["animais"]}
armas = {a["id"]: a for a in d["armas"]}
novas = 0
for reg, rank, tipo, nome, prim, sec, alq, desc, prop in EQ.W:
    rot, alcance, _, tem_madeira, _ = EQ.TIPO[tipo]; nbar = EQ.BARRAS[tipo][0]; aid = slug(nome)
    arma = armas.get(aid)
    if arma:
        for i in arma["ingredientes"]:
            if i.get("papel") == "metal": i["qtd"] = nbar
    else:
        ing = [{"item": prim[0], "qtd": prim[1], "papel": "lâmina/peça principal"}, {"item": sec[0], "qtd": sec[1], "papel": "empunhadura/amarração"}]
        if alq: ing.append({"item": alq[0], "qtd": alq[1], "papel": "banho alquímico"})
        if nbar: ing.append({"item": f"barra-{rank.lower()}", "qtd": nbar, "papel": "metal"})
        if tem_madeira: ing.append({"item": madeira[(reg, rank)], "qtd": 1, "papel": "cabo/corpo"})
        origens = []
        for parte in (prim, sec, alq):
            if not parte: continue
            m = materiais[parte[0]]  # KeyError = material inexistente
            if m["rank"] != rank: raise SystemExit(f"{nome}: {parte[0]} é rank {m['rank']}, arma é {rank}")
            if m.get("origem") and m["origem"] not in origens: origens.append(m["origem"])
        arma = {"id": aid, "nome": nome, "tipo": rot.split(" (")[0], "tipo_desc": rot, "forma": tipo, "sprite": f"arma-{aid}",
                "regiao": reg, "rank": rank, **EQ.arma_stats(tipo, rank), "alcance": alcance, "descricao": desc, "propriedade": prop,
                "elemento": "herda o elemento do minério da barra", "ingredientes": ing, "animais": origens, "oficio": "ferraria",
                "onde": "Oficina de Ferreiro / Departamento de Armas Ninja", "status": "proposta"}
        d["armas"].append(arma); armas[aid] = arma; novas += 1
        for o in origens:
            if aid not in animais[o]["armas"]: animais[o]["armas"].append(aid)
    if tipo in EQ.RENDE: arma["rende"] = EQ.RENDE[tipo]
    if tipo in EQ.REQUISITO: arma["requisito"] = EQ.REQUISITO[tipo]
for arma in EQ.armas_artesanais():
    for ingrediente in arma["ingredientes"]:
        if ingrediente["item"] not in {i["id"] for i in craft["itens"]} and ingrediente["item"] not in materiais:
            raise SystemExit(f"Ingrediente inexistente: {ingrediente['item']}")
    if arma["id"] in armas:
        armas[arma["id"]].update(arma)
    else:
        d["armas"].append(arma)
        armas[arma["id"]] = arma
        novas += 1
cat = next(c for c in d["categorias"] if c["id"] == "armas")
cat["resumo"] = f"{len(d['armas'])} armas com nome, história e efeito próprio: cada região tem seu estilo de luta."
regra = ("Metal por tipo, igual em todo rank: kunai e shuriken 1 barra (rende 3), senbon 1 (rende 40), arco 2, machado de mão e fūma 3, "
         "espada longa e besta 4, katana e maça 5, espada pesada 6, foice dupla 7, machado gigante 8, espada colossal 10, canhão naval 30. "
         "Cada barra leva 2 minérios do rank dela.")
if regra not in cat["como_funciona"]: cat["como_funciona"].insert(1, regra)
regra_artesanal = "Equipamentos artesanais criados e validados em cena seguem a receita própria indicada no item."
if regra_artesanal not in cat["como_funciona"]: cat["como_funciona"].append(regra_artesanal)
open(ALVO, "w", encoding="utf-8").write(json.dumps(d, ensure_ascii=False, indent=1))
print(f"{len(d['armas'])} armas, {novas} novas")
