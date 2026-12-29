"""Gera data/oficios.json: caça (bestiário do usuário), pesca, bentos, poções, armas, armaduras,
pergaminhos e a estrutura de ofícios (para receber as próximas listas de criação/artesanato/confecção).

Uso: python -I gerar-oficios.py <bestiario.xlsx> <craft.json> <coleta-mundo.json> <saida.json>

Fonte de cada parte (campo "status" em cada bloco):
  - "planilha": veio da planilha "Bestiário de caça - Shōgun Jidai" (animais e armaduras).
  - "guia": veio do Guia 3 (craft.json: poções, ervas, minérios, madeiras, insumos).
  - "proposta": sugerido nesta versão (peixes, bentos, armas, pergaminhos, propriedades derivadas), aguarda ok do usuário.
Regra do usuário (08/12): não existe categoria Terra; "Terra" da planilha vira Pedra.
"""
import json, re, sys, unicodedata
import openpyxl

xlsx_path, craft_path, coleta_path, out_path = sys.argv[1:5]
craft = json.load(open(craft_path, encoding="utf-8"))
coleta = json.load(open(coleta_path, encoding="utf-8"))
ITEM = {i["id"]: i for i in craft["itens"]}
ITEM.update({m["id"]: m for m in coleta.get("minerios", [])})

def slug(text):
    text = unicodedata.normalize("NFD", str(text))
    text = "".join(c for c in text if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")

RANKS = ["E", "D", "C", "B", "A", "S", "SS"]
RI = {r: i for i, r in enumerate(RANKS)}
REG = {"Fogo": "fogo", "Água": "agua", "Vento": "ventos", "Relâmpago": "relampago", "Terra": "pedra", "Pedra": "pedra", "Errante": "errante"}
REG_NOME = {"fogo": "Fogo", "agua": "Água", "ventos": "Vento", "relampago": "Relâmpago", "pedra": "Pedra"}
GRUPO_PADRAO = {"E": "Comuns", "D": "Incomuns", "C": "Notáveis", "B": "Perigosos", "A": "Elite", "S": "Lendários"}

# ---------------------------------------------------------------- planilha
wb = openpyxl.load_workbook(xlsx_path, data_only=True)
rows = [r for r in wb["Animais"].iter_rows(min_row=2, values_only=True) if r[1]]
arm_rows = [r for r in wb["Armaduras"].iter_rows(min_row=2, values_only=True) if r[1]]
bioma_desc = {REG[r[0]]: (r[1], r[2]) for r in wb["Regiões"].iter_rows(min_row=2, values_only=True) if r[0] in REG}

# fauna da neve (tools/craft/neve.py, pedido de 20/12): entra como se fosse linha da planilha, marcada com neve=True
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import neve as NEVE
NEVE_NOMES = {}
for k, (nome, reg_txt, rank, onde, carne, comport, alq, recursos, desc) in enumerate(NEVE.ANIMAIS):
    rows.append((len(rows) + 1, nome, reg_txt, rank, None, carne or "", comport, alq, recursos, "Sim" if carne else "Não", onde, desc))
    NEVE_NOMES[nome] = NEVE.AREA_ANIMAL[reg_txt]

# fauna dos territórios errantes (tools/craft/errantes.py, pedido de 21/12): regiao "errante" + areas do território
import errantes as ERR
for area, lista in ERR.ANIMAIS.items():
    for nome, rank, onde, carne, comport, alq, recursos, desc in lista:
        rows.append((len(rows) + 1, nome, ERR.REGIAO, rank, None, carne or "", comport, alq, recursos, "Sim" if carne else "Não", onde, desc))

# ------------------------------------------- propriedades derivadas (proposta)
PERFIS = {
    # perfil: (bônus no bento, dias de conserva da carne crua)
    "leve":        ("Leveza: a cena de viagem conta 10% menos distância para o cansaço.", 2),
    "pesada":      ("Sustância: +10% Stamina máxima durante a viagem.", 2),
    "energetica":  ("Fôlego: recupera 5% de Stamina por dia de viagem.", 2),
    "nobre":       ("Moral alta: +1 no teste de foco/percepção em cena de viagem.", 2),
    "conserva":    ("Conserva: o bento dura +1 dia antes de estragar.", 4),
    "concentrada": ("Concentrada: meia porção basta (1 carne rende 2 bentos).", 3),
    "ritual":      ("Chakra vivo: recupera 5% de Chakra por dia de viagem.", 3),
    "proibida":    ("Carne proibida: recupera 10% de Chakra por dia, mas a 1ª noite dá náusea (−5% Stamina).", 3),
}
def perfil_carne(texto):
    t = slug(texto or "")
    for chave, perfil in (("proibida", "proibida"), ("ritual", "ritual"), ("sagrada", "ritual"), ("mitica", "ritual"),
                          ("lendaria", "ritual"), ("banquete", "nobre"), ("nobre", "nobre"), ("macia", "nobre"), ("delicada", "nobre"),
                          ("suave", "nobre"), ("energetica", "energetica"), ("stamina", "energetica"), ("nutritiva", "energetica"),
                          ("intensa", "energetica"), ("forte", "pesada"), ("pesada", "pesada"), ("gordurosa", "pesada"), ("densa", "pesada"),
                          ("abundante", "pesada"), ("rica", "pesada"), ("concentrada", "concentrada"), ("rara", "concentrada"),
                          ("exotica", "concentrada"), ("seca", "conserva"), ("salgada", "conserva"), ("rija", "conserva"),
                          ("firme", "conserva"), ("dura", "conserva"), ("resistente", "conserva"), ("leve", "leve"), ("magra", "leve"),
                          ("pequena", "leve"), ("simples", "leve"), ("basica", "leve"), ("branca", "leve"), ("elastica", "leve"),
                          ("torrado", "conserva"), ("pouco", "leve"), ("comestivel", "leve")):
        if chave in t:
            return perfil
    return "leve"

REGIAO_BONUS = {  # bônus que a proteína leva para o bento (ver "Avanço dos bentos por região")
    "fogo":      "Calor da Floresta: ignora a penalidade de frio leve e de noite na mata.",
    "agua":      "Maresia: não sofre sede nem enjoo em rota marítima.",
    "ventos":    "Sombra do Oásis: −50% de desgaste por calor e sede no deserto.",
    "relampago": "Ar das Alturas: ignora a penalidade de altitude e de tempestade.",
    "pedra":     "Pés de Pedra: ignora a penalidade de terreno pedregoso ou rachado.",
    "errante":   "Território errante: o bônus depende do território (veja errantes.py).",
}
PERIGO = {"E": "baixo", "D": "moderado", "C": "alto", "B": "perigoso", "A": "muito perigoso", "S": "letal", "SS": "apocalíptico"}
GRUPO_MIN = {"E": 1, "D": 1, "C": 2, "B": 2, "A": 3, "S": 4, "SS": 5}
PORCOES = {"E": 1, "D": 2, "C": 2, "B": 3, "A": 3, "S": 4, "SS": 5}

ARQUETIPOS = [  # palavra no nome -> desenho do tile
    ("tanuki", "lobo"), ("marta do", "roedor"), ("galo silvestre", "ave"), ("lince", "felino"), ("mamushi", "serpente"),
    ("cao selvagem", "lobo"), ("corvo", "rapina"), ("galinha", "ave"), ("gazela", "cabra"), ("chacal", "lobo"),
    ("mamba", "serpente"), ("bufalo", "boi"), ("guepardo", "felino"), ("elefante", "elefante"),  # errantes (21/12)
    ("mamute", "mamute"), ("boi", "boi"), ("alce", "cervo"), ("perdiz", "ave"), ("lemingue", "roedor"), ("arminho", "roedor"),
    ("glutao", "roedor"), ("tigre", "felino"),  # neve (20/12)
    ("baleia", "baleia"), ("leviat", "baleia"), ("verme", "verme"), ("colosso de areia", "colosso"), ("colosso terrano", "colosso"),
    ("guardiao", "colosso"), ("escorpiao", "escorpiao"), ("besouro", "inseto"), ("inseto", "inseto"), ("caranguejo", "caranguejo"),
    ("lagosta", "caranguejo"), ("mexilhao", "concha"), ("polvo", "polvo"), ("tubarao", "tubarao"), ("raia", "raia"),
    ("peixe", "peixe"), ("enguia", "serpente"), ("enguiote", "serpente"), ("moreia", "serpente"), ("serpente", "serpente"),
    ("cobra", "serpente"), ("salamandra", "lagarto"), ("lagarto", "lagarto"), ("crocodilo", "lagarto"), ("sapo", "sapo"),
    ("tartaruga", "tartaruga"), ("jabuti", "tartaruga"), ("foca", "foca"), ("morsa", "foca"), ("lontra", "foca"),
    ("urso", "urso"), ("javali", "javali"), ("javardo", "javali"), ("lobo", "lobo"), ("raposa", "lobo"), ("hiena", "lobo"),
    ("leao", "felino"), ("pantera", "felino"), ("leopardo", "felino"), ("jaguatirica", "felino"), ("felino", "felino"),
    ("doninha", "roedor"), ("rato", "roedor"), ("roedor", "roedor"), ("toupeira", "roedor"), ("esquilo", "roedor"),
    ("coelho", "coelho"), ("lebre", "coelho"), ("lagomorfo", "coelho"), ("canguru", "coelho"),
    ("cervo", "cervo"), ("veado", "cervo"), ("rena", "cervo"), ("corca", "cervo"), ("antilope", "cervo"),
    ("cabra", "cabra"), ("cabrito", "cabra"), ("emu", "ave-grande"), ("avestruz", "ave-grande"),
    ("coruja", "coruja"), ("aguia", "rapina"), ("condor", "rapina"), ("abutre", "rapina"), ("carcara", "rapina"),
    ("pato", "ave"), ("gaivota", "ave"), ("garca", "ave"), ("faisao", "ave"), ("passaro", "ave"), ("ave", "ave"),
]
def arquetipo(nome):
    n = slug(nome).replace("-", " ")
    for chave, arq in ARQUETIPOS:
        if slug(chave).replace("-", " ") in n:
            return arq
    return "lobo"

AQUATICOS = {"peixe", "serpente", "tubarao", "raia", "polvo", "caranguejo", "concha", "baleia", "foca"}
def metodo_caca(arq, comportamento, regiao):
    c = slug(comportamento or "")
    if regiao == "agua" and arq in AQUATICOS: return "rede, arpão ou pesca"
    if "armadilha" in c or "astuta" in c: return "armadilha"
    if arq in ("ave", "rapina", "coruja") or "voo" in c or "alcancar" in c: return "arco ou zarabatana"
    if "subterr" in c or "tunel" in c: return "escavação e armadilha de toca"
    if "manual" in c or "coleta" in c: return "captura manual"
    if "matilha" in c or "grupo" in c or "coordenad" in c: return "caçada em grupo"
    if "emboscad" in c or "furtiv" in c: return "rastreio e contra-emboscada"
    if "investida" in c or "frontal" in c or "combate" in c or "brutal" in c: return "combate direto (equipe)"
    return {"E": "arco ou armadilha simples", "D": "arco e rastreio", "C": "rastreio e emboscada"}.get(arq and "C", "caçada planejada")

def periodo(nome, comportamento):
    t = slug(f"{nome} {comportamento}")
    return "noturno" if ("noturn" in t or "coruja" in t or "crepusculo" in t) else "diurno"

def material_nome(texto, animal):
    """'Pele fina para bandagens' -> ('Pele fina', 'bandagens'); já com 'de X' fica como está."""
    texto = texto.strip().rstrip(".")
    m = re.split(r"\s+(?:para|usad[oa]s?|moíd[oa]s?|em pó|em)\s+", texto, maxsplit=1)
    base, uso = (m[0], m[1] if len(m) > 1 else "")
    if " de " in base.lower() and len(base.split()) >= 3:
        return base, uso
    return f"{base} de {animal}", uso

animais, materiais, por_nome = [], {}, {}
vistos = {}
for r in rows:
    num, nome, regiao_txt, rank, grupo, carne, comport, alq, recursos, comestivel, bioma, desc = (list(r) + [None] * 12)[:12]
    regiao = REG[regiao_txt]
    aid = slug(nome)
    if aid in vistos:  # mesmo nome em duas regiões (ex.: Inseto-Pedregoso)
        aid = f"{aid}-{regiao}"
    vistos[aid] = True
    arq = arquetipo(nome)
    come = str(comestivel).strip().lower().startswith("s")
    perfil = perfil_carne(carne) if come else None
    mats = []
    if come:
        mid = f"carne-de-{slug(nome)}" if not aid.endswith(regiao) or True else ""
        mid = f"carne-{aid}"
        materiais[mid] = {"id": mid, "nome": f"Carne de {nome}", "tipo": "proteina", "rank": rank, "regioes": [regiao],
                          "origem": aid, "uso": "proteína de bento" , "perfil": perfil, "status": "proposta"}
        mats.append(mid)
    if alq:
        parte = re.split(r"\s+(?:usad[oa]s?|moíd[oa]s?|em pó|para|em)\s+", alq.strip(), maxsplit=1)[0]
        mid = f"{slug(parte)}-{aid}"
        materiais[mid] = {"id": mid, "nome": f"{parte} de {nome}", "tipo": "alquimico", "rank": rank, "regioes": [regiao],
                          "origem": aid, "uso": alq, "status": "planilha"}
        mats.append(mid)
    for pedaco in re.split(r";", recursos or ""):
        if not pedaco.strip(): continue
        mnome, uso = material_nome(pedaco, nome)
        mid = slug(mnome)
        if mid in materiais and materiais[mid]["origem"] != aid:
            mid = f"{mid}-{regiao}"
        materiais[mid] = {"id": mid, "nome": mnome, "tipo": "material", "rank": rank, "regioes": [regiao],
                          "origem": aid, "uso": uso or "artesanato, armas e armaduras", "status": "planilha"}
        mats.append(mid)
    a = {
        "id": aid, "num": num, "nome": nome, "regiao": regiao, "rank": rank,
        "grupo": grupo or GRUPO_PADRAO.get(rank, ""), "bioma": bioma, "comestivel": come,
        "descricao": desc or "", "carne": carne or "", "comportamento": comport or "", "uso_alquimico": alq or "",
        "recursos": recursos or "", "arquetipo": arq, "tile": f"caca-{regiao}-{aid}",
        "caca": {"metodo": metodo_caca(arq, comport, regiao), "periodo": periodo(nome, comport), "perigo": PERIGO[rank],
                 "grupo_minimo": GRUPO_MIN[rank], "expedicoes": 1 if RI[rank] < 3 else 2,
                 "status": "proposta"},
        "bento": ({"proteina": True, "rank_max": rank, "perfil": perfil, "bonus_perfil": PERFIS[perfil][0],
                   "bonus_regiao": REGIAO_BONUS[regiao], "porcoes": PORCOES[rank], "conserva_dias": PERFIS[perfil][1],
                   "status": "proposta"} if come else {"proteina": False, "motivo": "não comestível: só alquimia e materiais"}),
        "pesca": regiao == "agua" and arq in AQUATICOS,
        "materiais": mats, "armaduras": [], "armas": [], "status": "planilha",
    }
    if nome in NEVE_NOMES:
        a["neve"] = True; a["areas"] = NEVE_NOMES[nome]; a["tile"] = f"caca-neve-{aid}"; a["status"] = "proposta"
        if come: a["bento"]["bonus_regiao"] = NEVE.BONUS
    if nome in ERR.AREA_ANIMAL:
        area = ERR.AREA_ANIMAL[nome]
        a["errante"] = True; a["areas"] = [area]; a["tile"] = f"caca-errante-{area}-{aid}"; a["status"] = "proposta"
        a["caca"]["perigo"] = f"extremamente hostil (ameaça de rank {rank})"
        if come: a["bento"]["bonus_regiao"] = ERR.BONUS[area]
    animais.append(a)
    por_nome[slug(nome)] = a

# texto final do comportamento (tools/craft/comportamentos.py); o método e o período já saíram do texto da planilha
import comportamentos as COMP
COMP.aplicar(animais)

# ---------------------------------------------------------------- armaduras (planilha)
def achar_animais(texto):
    achados = []
    for parte in re.split(r",", texto or ""):
        a = por_nome.get(slug(parte))
        if a: achados.append(a["id"])
    return achados

GENERICOS = {}
def achar_material(nome_mat, origem_ids, rank, regiao):
    s = slug(nome_mat)
    if s in materiais and materiais[s]["tipo"] != "proteina": return s
    cands = [m for m in materiais.values() if m["origem"] in origem_ids and m["tipo"] != "proteina"]
    palavras = [w for w in s.split("-") if len(w) > 3]
    best, score = None, 0
    for m in cands:
        if palavras and palavras[0][:4] not in m["id"]: continue  # o substantivo principal (pele, couro, penas…) tem de bater
        sc = sum(1 for w in palavras if w in m["id"])
        if sc > score: best, score = m["id"], sc
    if best: return best
    generico = " de " not in nome_mat.lower() and re.match(r"(linha|couro (simples|comum|fino|leve))", nome_mat.lower())
    if origem_ids and not generico:  # a planilha cita uma parte que a aba Animais não listou: cria a parte do animal
        mid = s if s not in materiais else f"{s}-{regiao}"
        materiais[mid] = {"id": mid, "nome": nome_mat, "tipo": "material", "rank": rank, "regioes": [regiao],
                          "origem": origem_ids[0], "uso": "armaduras (citado na aba Armaduras)", "status": "planilha"}
        return mid
    GENERICOS.setdefault(s, {"id": s, "nome": nome_mat, "tipo": "insumo-costura", "rank": rank, "regioes": [],
                              "origem": None, "uso": "costura de armaduras (genérico)", "status": "planilha"})
    return s

armaduras = []
for r in arm_rows:
    num, nome, regiao_txt, rank, slot, defesa, cat, receita, acab, origem, barra = (list(r) + [None] * 11)[:11]
    regiao = REG[regiao_txt]
    origem_ids = achar_animais(origem)
    ingred = []
    for linha in str(receita or "").split("\n"):
        m = re.match(r"\s*(\d+)\s*[×x]\s*(.+)", linha)
        if not m: continue
        qtd, mat = int(m.group(1)), m.group(2).strip()
        bm = re.match(r"Barra\s+([EDCBAS]{1,2})$", mat, re.I)
        if bm:
            ingred.append({"item": f"barra-{bm.group(1).lower()}", "qtd": qtd, "nome": mat}); continue
        ingred.append({"item": achar_material(mat, origem_ids, rank, regiao), "qtd": qtd, "nome": mat})
    aid = slug(nome)
    arm = {"id": aid, "num": num, "nome": nome, "regiao": regiao, "rank": rank, "slot": slot, "def": defesa,
           "categoria": cat, "ingredientes": ingred, "acabamento": acab or "", "animais": origem_ids,
           "usa_barra": str(barra).lower().startswith("s"), "oficio": "curtume", "sprite": f"armadura-{aid}", "status": "planilha"}
    armaduras.append(arm)
    for oid in origem_ids:
        next(a for a in animais if a["id"] == oid)["armaduras"].append(aid)

materiais.update(GENERICOS)

# ---------------------------------------------------------------- peixes (proposta)
# (nome, água, região, rank, habitat, carne, isca, período, parte alquímica, materiais, descrição)
P = [
 # E — água doce
 ("Lambari-de-Riacho","doce","fogo","E","riachos rasos da mata","Carne leve e macia","minhoca de barranco","diurno","Escamas (cola fraca)","Escamas miúdas","Peixinho prateado que anda em cardume perto das pedras do riacho."),
 ("Peixe-Gato do Oásis","doce","ventos","E","poças fundas dos oásis","Carne gordurosa","inseto-cascudo","noturno","Bigodes (reagente sensorial)","Pele lisa","Fica parado no lodo do oásis e só sai à noite para comer insetos."),
 ("Truta-Pedrisco","doce","relampago","E","córregos frios de encosta","Carne firme","larva de pedra","diurno","Óleo (base de pomada fria)","Escamas pintadas","Truta pequena de pintas cinzentas, some entre os seixos ao menor barulho."),
 ("Tilápia-do-Mangue","doce","agua","E","canais salobros do mangue","Carne macia","miolo de fruto-aquoso","diurno","Bile (digestivo simples)","Escamas largas","Resiste a água salobra e lamacenta; base da comida de quem vive no mangue."),
 ("Cascudo-de-Caverna","doce","pedra","E","rios subterrâneos","Carne rija","armadilha de cesto","noturno","Couraça (pó estabilizante)","Placas de couraça","Peixe de couro duro que gruda nas pedras dos rios escuros das cavernas."),
 # E — oceano
 ("Sardinha-Prateada","oceano","agua","E","cardumes da costa","Carne leve, ótima salgada","rede de mão","diurno","Óleo de sardinha","Escamas prateadas","O peixe mais comum das marés; salgada, aguenta dias na mochila."),
 ("Tainha-de-Maré","oceano","agua","E","bocas de rio e praias","Carne gordurosa","massa de farinha","diurno","Ovas (fortificante leve)","Espinhas finas","Salta fora d'água quando a maré enche; fácil de pegar com rede."),
 ("Camarão-de-Areia","oceano","agua","E","areia rasa da arrebentação","Carne doce e simples","peneira de praia","noturno","Casca (pó de cálcio)","Cascas finas","Crustáceo miúdo que se enterra na areia; vem aos montes na peneira."),
 # D — água doce
 ("Carpa-Malhada","doce","fogo","D","lagos e açudes da floresta","Carne nutritiva","bolinho de farinha","diurno","Escamas (filtro alquímico)","Escamas malhadas","Carpa grande e paciente; morde devagar e briga muito na vara."),
 ("Bagre-das-Dunas","doce","ventos","D","rios sazonais do deserto","Carne energética","isca de carne seca","noturno","Ferrão peitoral (veneno fraco)","Pele grossa de bagre","Enterra-se no leito seco esperando a chuva voltar."),
 ("Truta-Arco-Íris Serrana","doce","relampago","D","lagos de altitude","Carne nobre","mosca de pena","diurno","Escamas furta-cor (pigmento)","Escamas furta-cor","Muda de cor com a luz; pescadores da serra a usam como presente."),
 ("Peixe-Lama Saltador","doce","agua","D","lama dos pântanos","Carne elástica","captura manual","diurno","Muco (cola úmida)","Barbatanas duras","Anda na lama com as barbatanas e pula de poça em poça."),
 ("Enguia-Cega de Gruta","doce","pedra","D","lagos de gruta","Carne firme","isca de cheiro","noturno","Sangue (antídoto leve)","Couro liso","Sem olhos; caça pelo cheiro e pela vibração da água."),
 # D — oceano
 ("Cavala-Azul","oceano","agua","D","mar aberto perto da costa","Carne energética","isca de sardinha","diurno","Óleo azul (estimulante)","Escamas azuis","Rápida e forte; os cardumes passam como uma sombra azul."),
 ("Lula-de-Recife","oceano","agua","D","recifes rasos","Carne elástica","luz de lanterna à noite","noturno","Tinta de lula (tinta de pergaminho)","Bico de lula","Solta tinta preta ao fugir. A tinta vale ouro para os calígrafos."),
 ("Linguado-Areia","oceano","agua","D","fundo arenoso","Carne delicada","arpão raso","diurno","Pele camuflada (pigmento)","Pele camuflada","Achatado e da cor da areia; só se vê quando se mexe."),
 # C — água doce
 ("Carpa-Dourada de Templo","doce","fogo","C","lagos de santuários","Carne nobre","bolinho de arroz doce","diurno","Escamas douradas (foco)","Escamas douradas","Vive nos lagos dos santuários; pescar exige permissão do templo."),
 ("Peixe-Miragem","doce","ventos","C","oásis escondidos","Carne leve e fresca","isca de reflexo (espelho)","diurno","Corpo transparente (reagente de ilusão)","Escamas translúcidas","Quase invisível na água; dizem que aparece só para quem está com sede."),
 ("Salmão-Trovão","doce","relampago","C","cachoeiras da serra","Carne rica em stamina","isca viva","diurno","Músculo eletrizado (estimulante)","Escamas condutoras","Sobe cachoeiras contra a corrente; as escamas dão pequenos choques."),
 ("Pirarucu-do-Pântano","doce","agua","C","lagoas profundas do pântano","Carne abundante","arpão","diurno","Língua óssea (lixa alquímica)","Escamas gigantes","Respira fora d'água e chega a dois metros; cada escama parece uma placa."),
 ("Bagre-Rocha Cego","doce","pedra","C","rios dos cânions","Carne densa","isca de cheiro forte","noturno","Bile mineral (pó estabilizante)","Barbilhões grossos","Grande, cego e cheio de calcário nas escamas."),
 # C — oceano
 ("Atum-Listrado","oceano","agua","C","mar aberto","Carne forte","isca viva + linha reforçada","diurno","Sangue escuro (vigor)","Espinha dorsal","Puxa o barco por horas; precisa de dois pescadores."),
 ("Peixe-Espada Jovem","oceano","agua","C","correntes quentes","Carne branca","isca de lula","diurno","Bico ósseo (agulha alquímica)","Bico de espada","O bico já corta rede; jovem ainda, mas perigoso."),
 ("Baiacu-Venenoso","oceano","agua","C","recifes","Comestível só com preparo de mestre","isca de camarão","diurno","Fígado (veneno paralisante)","Pele espinhosa","Incha quando assustado. Mal preparado, mata quem come."),
 # B — água doce
 ("Esturjão-Musgo","doce","fogo","B","rios largos e lentos","Carne pesada","linha de fundo","noturno","Ovas negras (regeneração)","Placas de esturjão","Peixe antigo coberto de musgo; as ovas valem uma fortuna."),
 ("Peixe-Escorpião das Areias","doce","ventos","B","fundo dos oásis grandes","Carne exótica","isca de escorpião","noturno","Espinhos (veneno nervoso)","Espinhos dorsais","Espinhos venenosos nas costas; picada adormece o braço inteiro."),
 ("Truta-Relâmpago","doce","relampago","B","lagos de tempestade","Carne energética","isca metálica","diurno","Escamas carregadas (catalisador raiton)","Escamas de relâmpago","Aparece depois das tempestades; brilha quando sai da água."),
 ("Piranha-Rubra do Mangue","doce","agua","B","braços escuros do mangue","Carne intensa","isca de sangue","diurno","Dentes (lâminas finas)","Dentes de piranha","Ataca em cardume. Pescar sem armadura de mão é perder os dedos."),
 ("Peixe-Fóssil","doce","pedra","B","lagos de cratera","Carne densa e mineral","linha de fundo","noturno","Escamas petrificadas (estabilizante forte)","Escamas de pedra","Parece pedra viva. Vive há séculos nos lagos das crateras."),
 # B — oceano
 ("Atum-Gigante","oceano","agua","B","alto-mar","Carne de banquete","isca viva grande","diurno","Gordura do ventre (pomada durável)","Espinha gigante","Do tamanho de um barco pequeno; uma pesca alimenta uma vila."),
 ("Peixe-Espada Real","oceano","agua","B","correntes fundas","Carne nobre","isca de lula grande","diurno","Bico real (lâmina natural)","Bico real","Salta e golpeia com o bico; já furou cascos de barco."),
 ("Lula-Gigante Jovem","oceano","agua","B","abismo raso à noite","Carne elástica","luz de chakra","noturno","Tinta densa (tinta de chakra)","Ventosas grandes","Sobe do fundo à noite. A tinta densa segura selos melhor que qualquer outra."),
 # A — água doce
 ("Carpa-Dragão Jovem","doce","fogo","A","lago sagrado no coração da mata","Carne sagrada","oferenda + vara de bambu temperado","diurno","Escamas de dragão (foco de chakra)","Escamas de dragão","Dizem que a carpa que sobe a cascata do lago vira dragão. As jovens já têm bigodes de fogo."),
 ("Peixe-Sol do Oásis Escondido","doce","ventos","A","oásis que só aparece ao meio-dia","Carne concentrada","isca de luz","diurno","Bexiga solar (reagente de calor)","Escamas solares","Brilha como o sol; quem o pesca não sente calor por um dia."),
 ("Salmão-Tempestade","doce","relampago","A","nascentes no topo dos picos","Carne intensa","isca viva em tempestade","diurno","Coração elétrico (catalisador A)","Escamas de tempestade","Só sobe os rios durante tempestades. Cada salto é um raio."),
 ("Poraquê-das-Marés","doce","agua","A","rios negros do pântano","Carne rica","armadilha isolada","noturno","Órgão elétrico (paralisante)","Couro isolante","Peixe-elétrico enorme; um choque derruba um homem."),
 ("Peixe-Cristal das Profundezas","doce","pedra","A","lagos de cristal subterrâneos","Carne mineral rara","linha de cristal","noturno","Espinhas de cristal (foco)","Escamas de cristal","Corpo meio de pedra, meio de vidro. Vive onde nasce o cristal."),
 # A — oceano
 ("Marlim-Azul","oceano","agua","A","alto-mar distante","Carne nobre","isca viva grande + barco","diurno","Bico de marlim (lâmina A)","Bico de marlim","O rei da pesca em alto-mar. Briga por um dia inteiro."),
 ("Peixe-Lanterna Abissal","oceano","agua","A","abismo","Carne rara","luz de chakra","noturno","Lanterna viva (luz alquímica)","Lanterna abissal","A luz que carrega na testa nunca apaga, nem fora d'água."),
 ("Arraia-Manta Celeste","oceano","agua","A","mar aberto","Carne delicada","rede de chakra","diurno","Cartilagem (flexibilidade)","Couro de manta","Plana na água como uma ave no céu. Não ataca; foge."),
 # S — água doce
 ("Carpa-Dragão Ancestral","doce","fogo","S","cascata sagrada do lago","Carne sagrada","oferenda de clã + selo","diurno","Pérola do bigode (essência)","Escamas ancestrais","Mais velha que a vila. Pescá-la é uma lenda e uma ofensa ao mesmo tempo."),
 ("Peixe-Aquífero Ancestral","doce","ventos","S","rio subterrâneo sob as dunas","Carne mítica","descida ao aquífero","noturno","Fluido vital (S)","Escamas de areia","Nada debaixo do deserto. Onde ele vive, os oásis nunca secam."),
 ("Salmão-Raijin","doce","relampago","S","rio que corre no topo da nuvem","Carne lendária","isca de trovão (selada)","diurno","Coração do trovão","Escamas de raio","Visto só nas grandes tempestades. Dizem que leva o raio para dentro do rio."),
 ("Pirarucu-Rei dos Mangues","doce","agua","S","lagoa negra no meio do mangue","Carne de banquete","arpão de equipe","diurno","Língua real (lixa mítica)","Escamas reais","Do tamanho de uma canoa. Os povos do mangue o chamam de rei."),
 ("Esturjão-Pétreo Milenar","doce","pedra","S","lago no fundo do maior cânion","Carne proibida","linha de minério S","noturno","Ovas de pedra (regeneração S)","Placas milenares","Mil anos de calcário nas costas. Quase uma montanha que nada."),
 # S — oceano
 ("Peixe-Espada Celestial","oceano","agua","S","correntes do Mar do Redemoinho","Carne mítica","expedição em alto-mar","diurno","Bico celestial (lâmina S)","Bico celestial","O bico corta ondas. Marinheiros juram que já partiu um navio ao meio."),
 ("Lula-Colosso Abissal","oceano","agua","S","abismo do Mar do Sul","Carne proibida","descida ao abismo","noturno","Tinta abissal (tinta S)","Tentáculos colossais","Os tentáculos alcançam a superfície. A tinta dela escreve selos que não se apagam."),
 ("Atum-Imperador","oceano","agua","S","rota das baleias","Carne de banquete","frota de pesca","diurno","Sangue imperial (vigor S)","Espinha imperial","Uma lenda de pescador que de fato existe. Alimenta um exército."),
 # SS
 ("Koi-Celestial dos Mil Lagos","doce","fogo","SS","aparece em qualquer lago sagrado (evento)","Carne divina","evento da ADM","diurno","Escama celestial (desperta chakra)","Escamas celestiais","Aparece uma vez por geração. Quem o vê nunca mais pesca igual."),
 ("Enguia-Trovão Primordial","doce","relampago","SS","nascente da primeira tempestade (evento)","Carne primordial","evento da ADM","noturno","Núcleo do trovão","Couro primordial","Dizem que foi ela quem ensinou o raio a cair."),
 ("Peixe-Rei do Redemoinho","oceano","agua","SS","centro do Mar do Redemoinho (evento)","Carne divina","evento da ADM","diurno","Coroa de espinhas (essência SS)","Escamas do redemoinho","O redemoinho gira em volta dele. Ninguém voltou de lá para contar."),
 ("Celacanto Abissal Eterno","oceano","agua","SS","fossa mais funda do mar (evento)","Carne eterna","evento da ADM","noturno","Fóssil vivo (essência SS)","Escamas eternas","Mais velho que os bijuus. Não morre de velhice."),
]
NEVE_PEIXES = {slug(t[0]) for t in NEVE.PEIXES}
P += NEVE.PEIXES
EQUIP = {"E": "vara simples, rede de mão ou cesto", "D": "vara reforçada (linha grossa)", "C": "vara de bambu temperado ou arpão leve",
         "B": "arpão de ferro (Barra C) e barco pequeno", "A": "arpão de chakra (Barra B) e barco", "S": "expedição: barco, 3+ pessoas e arpão S",
         "SS": "evento da ADM"}
TAMANHO = {"E": "pequeno", "D": "médio", "C": "grande", "B": "grande", "A": "enorme", "S": "colossal", "SS": "lendário"}
AREAS_OCEANO = ["mar-grande"]  # 20/12: os três mares viraram o Grande Mar contínuo
peixes = []
for nome, agua, regiao, rank, habitat, carne, isca, per, alq, mat, desc in P:
    pid = slug(nome)
    perfil = perfil_carne(carne) if "divina" not in carne and "eterna" not in carne and "primordial" not in carne else "ritual"
    mats = []
    mid = f"carne-{pid}"
    materiais[mid] = {"id": mid, "nome": f"Carne de {nome}", "tipo": "proteina", "rank": rank, "regioes": [regiao],
                      "origem": pid, "uso": "proteína de bento", "perfil": perfil, "status": "proposta"}
    mats.append(mid)
    parte = alq.split(" (")[0]
    mid = f"{slug(parte)}-{pid}"
    materiais[mid] = {"id": mid, "nome": f"{parte} de {nome}", "tipo": "alquimico", "rank": rank, "regioes": [regiao],
                      "origem": pid, "uso": alq, "status": "proposta"}
    mats.append(mid)
    mid = slug(f"{mat} de {nome}")
    materiais[mid] = {"id": mid, "nome": f"{mat} de {nome}", "tipo": "material", "rank": rank, "regioes": [regiao],
                      "origem": pid, "uso": "artesanato, armas e armaduras", "status": "proposta"}
    mats.append(mid)
    bonus_reg = REGIAO_BONUS["agua"] if agua == "oceano" else REGIAO_BONUS[regiao]
    peixes.append({
        "id": pid, "nome": nome, "agua": agua, "regiao": regiao, "rank": rank, "habitat": habitat,
        "areas": AREAS_OCEANO if agua == "oceano" else None, "descricao": desc, "carne": carne, "tamanho": TAMANHO[rank],
        "pesca": {"isca": isca, "equipamento": EQUIP[rank], "periodo": per, "perigo": PERIGO[rank],
                  "grupo_minimo": GRUPO_MIN[rank] if agua == "oceano" else max(1, GRUPO_MIN[rank] - 1),
                  "expedicoes": 1 if RI[rank] < 3 else 2, "evento": rank == "SS"},
        "bento": {"proteina": "Baiacu" not in nome or True, "rank_max": rank, "perfil": perfil, "bonus_perfil": PERFIS[perfil][0],
                  "bonus_regiao": bonus_reg, "porcoes": PORCOES[rank], "conserva_dias": PERFIS[perfil][1] + (1 if agua == "oceano" else 0),
                  "aviso": "exige preparo de mestre (Restaurante e Casa de Chá); mal preparado, envenena (Veneno Muscular C)" if "Baiacu" in nome else None},
        "uso_alquimico": alq, "materiais": mats, "tile": f"pesca-{'doce' if agua == 'doce' else 'mar'}-{pid}", "status": "proposta",
    })
    if pid in NEVE_PEIXES:
        peixes[-1].update({"neve": True, "areas": [NEVE.AREAS["mar"]] if agua == "oceano" else ([NEVE.AREAS["tundra"]] if regiao == "ventos" else [NEVE.AREAS["cordilheira"]])})
        peixes[-1]["bento"]["bonus_regiao"] = NEVE.BONUS
        if "Tubarão" in nome: peixes[-1]["bento"]["aviso"] = "crua é venenosa: só serve fermentada (conserva) na Casa de Chá; sem preparo, envenena (Veneno Muscular C)"

# ---------------------------------------------------------------- barras e materiais de ofício (proposta)
MINERIO_POR_RANK = {}
for m in coleta.get("minerios", []):
    MINERIO_POR_RANK.setdefault(m["rank"], []).append(m["id"])
barras = []
for r in "E D C B A S".split():
    bid = f"barra-{r.lower()}"
    barras.append({"id": bid, "nome": f"Barra {r}", "tipo": "barra", "rank": r, "oficio": "ferraria",
                   "receita": [{"categoria": "minerio", "rank": r, "qtd": 2, "nota": "qualquer minério do rank (o elemento do minério passa para a peça)"},
                               {"item": "carvao-metal" if r in "ED" else "madeira", "qtd": 1, "nota": "combustível da forja"}],
                   "onde": "Oficina de Ferreiro (ou Departamento de Armas Ninja)", "status": "proposta",
                   "nota": "a planilha de armaduras usa 'Barra E' e 'Barra D'; aqui fica definido o que é uma barra"})

# ---------------------------------------------------------------- bentos (proposta)
TIERS = [
 # rank, nome, alcance (o que libera), duração, proteína qtd, extra (requisito especial), onde, propriedade da tier
 ("E", "de Patrulha", "Exploração dentro da área de partida, inclusive entre suas ilhas, até 150 km.", 1, 1,
  [{"novo": "caixa-de-bento-simples", "qtd": 1}], "Qualquer fogueira ou cozinha de casa (sem prédio)",
  "Nenhum bônus extra: é a marmita do dia a dia."),
 ("D", "de Trilha", "Viagem dentro da área de partida, inclusive entre suas ilhas e até a fronteira.", 2, 1,
  [{"novo": "caixa-de-bento-laqueada", "qtd": 1}], "Loja de Suprimentos (fase 2) ou Pousada",
  "Acampar recupera +5% de Stamina."),
 ("C", "de Fronteira", "Viajar a uma área adicional, incluindo travessia costeira para uma ilha ou costa vizinha e zonas errantes.", 3, 2,
  [{"novo": "caixa-de-bento-laqueada", "qtd": 1}, {"item": "pilula-menor-de-chakra", "qtd": 1}], "Restaurante e Casa de Chá",
  "Ignora 1 penalidade de terreno por cena."),
 ("B", "de Travessia", "Travessia por até duas áreas adicionais, inclusive por mar entre ilhas e costas.", 5, 2,
  [{"novo": "pergaminho-de-conservacao-b", "qtd": 1}, {"item": "pilula-pequena-de-stamina", "qtd": 1}], "Mercado Central (fase 3) + Sala de Fuinjutsu",
  "+10% de resistência a clima ruim (chuva, frio, calor)."),
 ("A", "de Expedição", "Expedição por três ou mais áreas adicionais, viagem com partida ou destino em mar aberto ou travessia marítima acima de 3.000 km.", 7, 3,
  [{"novo": "caixa-termica-de-chakra", "qtd": 1}, {"item": "pilulas-duplas-de-recuperacao", "qtd": 1}], "Laboratório Científico Ninja (fase 5)",
  "Recupera 10% de Chakra por dia de viagem."),
 ("S", "de Excursão", "Excursão para fora do país com passagem por duas ou mais áreas adicionais e retorno à partida, ou viagem acima de 4.000 km, inclusive por mar.", 15, 3,
  [{"novo": "pergaminho-de-armazenamento-s", "qtd": 1}, {"item": "pilula-media-total", "qtd": 1}], "Sala do Chakra Central (fase 7) ou cozinheiro mestre da vila",
  "Imune a Fadiga de Viagem e 1 descanso completo fora de casa."),
]
COMPLEMENTO = {"E": ["farinha", "agua"], "D": ["farinha", "oleo"], "C": ["farinha-verde", "agua-mineral"],
               "B": ["farelo", "oleo-frio"], "A": ["farinha-verde", "agua-pura", "oleo-raro"], "S": ["semente-do-degelo-eterno", "agua-ritual"]}
VEGETAIS = ("cogumelo", "raiz", "fruto", "baga", "semente")
REG_BENTO_NOME = {"fogo": "da Floresta", "agua": "das Marés", "ventos": "do Oásis", "relampago": "da Serra", "pedra": "da Pedra Viva"}
bentos = []
for rank, tnome, alcance, dias, pqtd, extra, onde, prop in TIERS:
    for reg in ["fogo", "agua", "ventos", "relampago", "pedra"]:
        vegs = [i["id"] for i in craft["itens"] if i.get("tipo") == "recurso" and reg in i["regioes"]
                and i["rank"] == rank and i["id"].split("-")[0] in VEGETAIS]
        prots = [a["id"] for a in animais if a["regiao"] == reg and a["comestivel"] and a["rank"] == rank] + \
                [p["id"] for p in peixes if (p["regiao"] == reg) and p["rank"] == rank]
        bentos.append({
            "id": f"bento-{slug(tnome)}-{reg}", "nome": f"Bento {tnome} {REG_BENTO_NOME[reg]}", "rank": rank, "regiao": reg,
            "alcance": alcance, "duracao_dias": dias, "porcoes": 1, "por_viajante": True,
            "receita": [
                {"papel": "proteína", "categoria": "proteina", "rank_min": rank, "qtd": pqtd, "exemplos": prots[:6],
                 "nota": "carne ou peixe comestível de rank igual ou maior; o perfil da carne dá um bônus"},
                {"papel": "vegetal", "categoria": "vegetal", "rank_min": rank, "qtd": 2 if RI[rank] >= 3 else 1, "exemplos": vegs,
                 "nota": "cogumelo, raiz, fruto, baga ou semente do rank (Guia 3)"},
                {"papel": "complemento", "itens": COMPLEMENTO[rank], "qtd": 1, "nota": "insumos do Guia 3"},
                {"papel": "requisito extra", "itens": extra, "nota": "pílula, tecnologia ou selo"},
            ],
            "onde": onde, "propriedade": prop, "bonus_regiao": REGIAO_BONUS[reg],
            "validade_dias": dias + 1, "oficio": "culinaria", "sprite": f"bento-{rank.lower()}-{reg}", "status": "proposta",
        })

# ---------------------------------------------------------------- armas (v2: refeitas uma a uma em equipamentos.py)
import equipamentos as EQ
MADEIRA_RANK = {}
for i in craft["itens"]:
    if i.get("tipo") == "madeira":
        for reg in i["regioes"]:
            MADEIRA_RANK.setdefault((reg, i["rank"]), i["id"])
# ids da v1 (11/12) na mesma posição região/rank, para migração
ANTIGAS = {tuple(k.split("|")): v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "armas-v1-ids.json"), encoding="utf-8")).items()}
def nome_item(iid):
    if iid in materiais: return materiais[iid]["nome"]
    if iid in ITEM: return ITEM[iid]["nome"]
    b = next((b for b in barras if b["id"] == iid), None)
    if b: return b["nome"]
    raise SystemExit(f"item inexistente: {iid}")
armas = []
pos = {}
for reg, rank, tipo, nome, prim, sec, alq, desc, prop in EQ.W:
    rot, alcance, mod, madeira, _ = EQ.TIPO[tipo]; nbar = EQ.BARRAS[tipo][0]
    ing = [{"item": prim[0], "qtd": prim[1], "papel": "lâmina/peça principal"}, {"item": sec[0], "qtd": sec[1], "papel": "empunhadura/amarração"}]
    if alq: ing.append({"item": alq[0], "qtd": alq[1], "papel": "banho alquímico"})
    if nbar: ing.append({"item": f"barra-{rank.lower()}", "qtd": nbar, "papel": "metal"})
    if madeira:
        mad = MADEIRA_RANK.get((reg, rank)) or MADEIRA_RANK.get((reg, "A"))
        ing.append({"item": mad, "qtd": 1, "papel": "cabo/corpo"})
    for i in ing: nome_item(i["item"])
    k = pos.get((reg, rank), 0); pos[(reg, rank)] = k + 1
    aid = slug(nome)
    origens = []
    for iid in (prim[0], sec[0]) + ((alq[0],) if alq else ()):
        o = materiais.get(iid, {}).get("origem")
        if o and o not in origens: origens.append(o)
    arma = {"id": aid, "nome": nome, "tipo": rot.split(" (")[0], "tipo_desc": rot, "forma": tipo, "sprite": f"arma-{aid}",
            "regiao": reg, "rank": rank, **EQ.arma_stats(tipo, rank), "alcance": alcance,
            "descricao": desc, "propriedade": prop,
            "elemento": f"herda o elemento do minério da barra" if nbar else "sem metal: não herda elemento",
            "ingredientes": ing, "animais": origens, "oficio": "ferraria", "onde": "Oficina de Ferreiro / Departamento de Armas Ninja",
            "status": "proposta"}
    if tipo in EQ.RENDE: arma["rende"] = EQ.RENDE[tipo]
    if tipo in EQ.REQUISITO: arma["requisito"] = EQ.REQUISITO[tipo]
    antigos = ANTIGAS.get((reg, rank), [])
    if k < len(antigos): arma["id_antigo"] = antigos[k]
    armas.append(arma)
    for o in origens:
        a = next((x for x in animais if x["id"] == o), None)
        if a is not None: a["armas"].append(aid)

for arma in EQ.armas_artesanais():
    for ingrediente in arma["ingredientes"]: nome_item(ingrediente["item"])
    armas.append(arma)

# ---------------------------------------------------------------- armaduras v2: nome, história, propriedade e materiais por peça
GEN_LINHA = re.compile(r"^linha", re.I); GEN_COURO = re.compile(r"^couro (simples|comum|fino|leve)$", re.I)
for arm in armaduras:
    nome, desc, prop, extra = EQ.A[arm["num"]]
    reg, rank = arm["regiao"], arm["rank"]
    arm["nome_planilha"] = arm["nome"]; arm["nome"] = nome
    arm["peca"] = nome.split(" ")[0]
    arm["descricao"] = desc; arm["propriedade"] = prop
    arm.update(EQ.armadura_stats(arm["slot"], rank, arm.get("acabamento")))
    novos = []
    for i in arm["ingredientes"]:
        if GEN_LINHA.match(i["nome"]):
            i = {"item": EQ.FIO[reg], "qtd": i["qtd"], "nome": nome_item(EQ.FIO[reg]), "papel": "fio de costura da região"}
        elif GEN_COURO.match(i["nome"]):
            i = {"item": EQ.COURO_BASE[reg], "qtd": i["qtd"], "nome": nome_item(EQ.COURO_BASE[reg]), "papel": "couro de base"}
        novos.append(i)
    if extra:
        novos.insert(min(2, len(novos)), {"item": extra[0], "qtd": extra[1], "nome": nome_item(extra[0]), "papel": "parte de outra criatura"})
        o = materiais.get(extra[0], {}).get("origem")
        if o and o not in arm["animais"]:
            arm["animais"].append(o)
            next(a for a in animais if a["id"] == o)["armaduras"].append(arm["id"])
    ac, papel = EQ.ACABAMENTO[reg][rank]
    if not any(i["item"] == ac for i in novos):
        novos.append({"item": ac, "qtd": 1, "nome": nome_item(ac), "papel": papel})
    arm["ingredientes"] = novos
    arm["versao"] = 2
# insumos genéricos que ninguém mais usa saem da lista de materiais
usados = {i["item"] for a in armaduras for i in a["ingredientes"]}
for k in [k for k, m in materiais.items() if m["tipo"] == "insumo-costura" and k not in usados]: del materiais[k]

# ---------------------------------------------------------------- pergaminhos (proposta)
seis = "E D C B A S".split()
PAPEL = [("papel-de-fibra", "Papel de Fibra", "E", [{"categoria": "madeira", "rank": "E", "qtd": 1}, {"item": "agua", "qtd": 1}]),
         ("papel-de-seda-musgo", "Papel de Seda-Musgo", "D", [{"item": "seda-musgo", "qtd": 2}, {"item": "resina-inferior", "qtd": 1}]),
         ("papel-de-casca-antiga", "Papel de Casca Antiga", "C", [{"categoria": "madeira", "rank": "C", "qtd": 1}, {"item": "resina-inferior", "qtd": 1}]),
         ("papel-de-chakra", "Papel de Chakra", "B", [{"categoria": "madeira", "rank": "B", "qtd": 1}, {"item": "po-estabilizante", "qtd": 1}, {"item": "agua-pura", "qtd": 1}]),
         ("papel-de-raiz-viva", "Papel de Raiz Viva", "A", [{"categoria": "madeira", "rank": "A", "qtd": 1}, {"item": "resina-pura", "qtd": 1}]),
         ("papel-primevo", "Papel Primevo", "S", [{"categoria": "madeira", "rank": "S", "qtd": 1}, {"item": "agua-ritual", "qtd": 1}])]
TINTA = [("tinta-de-carvao", "Tinta de Carvão", "E", [{"item": "carvao-metal", "qtd": 1}, {"item": "agua", "qtd": 1}]),
         ("tinta-de-lula", "Tinta de Lula", "D", [{"item": "tinta-de-lula-lula-de-recife", "qtd": 1}, {"item": "oleo", "qtd": 1}]),
         ("tinta-elemental", "Tinta Elemental", "C", [{"categoria": "minerio", "rank": "C", "qtd": 1, "nota": "o elemento do minério vira o elemento do selo"}, {"item": "solvente", "qtd": 1}]),
         ("tinta-de-chakra", "Tinta de Chakra", "B", [{"item": "tinta-densa-lula-gigante-jovem", "qtd": 1}, {"categoria": "minerio", "rank": "B", "qtd": 1}]),
         ("tinta-dourada", "Tinta Dourada", "A", [{"categoria": "minerio", "rank": "A", "qtd": 1}, {"item": "oleo-raro", "qtd": 1}]),
         ("tinta-abissal", "Tinta Abissal", "S", [{"item": "tinta-abissal-lula-colosso-abissal", "qtd": 1}, {"categoria": "minerio", "rank": "S", "qtd": 1}])]
PINCEL = [("pincel-de-cauda", "Pincel de Cauda", "E", [{"item": "cauda-de-esquilo-de-galho", "qtd": 1}, {"categoria": "madeira", "rank": "E", "qtd": 1}]),
          ("pincel-de-pena-silenciosa", "Pincel de Pena Silenciosa", "C", [{"item": "penas-silenciosas-de-coruja-marrom", "qtd": 2}, {"categoria": "madeira", "rank": "C", "qtd": 1}]),
          ("pincel-real", "Pincel Real", "A", [{"item": "penas-reais-de-abutre-rei-silencioso", "qtd": 1}, {"categoria": "madeira", "rank": "A", "qtd": 1}])]
def pincel_para(rank):
    return "pincel-real" if RI[rank] >= 4 else "pincel-de-pena-silenciosa" if RI[rank] >= 2 else "pincel-de-cauda"
materiais_oficio = []
for lst, tipo in ((PAPEL, "papel"), (TINTA, "tinta"), (PINCEL, "pincel")):
    for mid, nome, rank, rec in lst:
        materiais_oficio.append({"id": mid, "nome": nome, "tipo": tipo, "rank": rank, "receita": rec, "oficio": "caligrafia",
                                 "sprite": f"{tipo}-{rank.lower()}", "status": "proposta"})
for nome, sp, rank, rec, desc in [
    ("Caixa de Bento Simples", "caixa-bento-e", "E", [{"categoria": "madeira", "rank": "E", "qtd": 1}], "Caixinha de madeira com tampa. Volta para a bolsa quando o bento é gasto: aguenta 3 usos."),
    ("Caixa de Bento Laqueada", "caixa-bento-d", "D", [{"categoria": "madeira", "rank": "D", "qtd": 1}, {"item": "resina-inferior", "qtd": 1}], "Laqueada com resina inferior, não deixa a comida estragar por 3 dias. Volta para a bolsa quando o bento é gasto: aguenta 5 usos."),
    ("Caixa Térmica de Chakra", "caixa-bento-a", "A", [{"categoria": "madeira", "rank": "A", "qtd": 1}, {"item": "barra-b", "qtd": 1}, {"categoria": "minerio", "rank": "B", "qtd": 1}], "Tecnologia do Laboratório: um selo de chakra mantém o bento fresco por 7 dias. Volta para a bolsa quando o bento é gasto: aguenta 10 usos."),
]:
    materiais_oficio.append({"id": slug(nome), "nome": nome, "tipo": "recipiente", "rank": rank, "receita": rec, "descricao": desc,
                             "oficio": "artesanato", "sprite": sp, "status": "proposta"})

# Pergaminho de Técnica: números das Regras (regras.html#pergaminho-de-tecnica).
TECNICA = {"C": ("3 alunos", 14), "B": ("2 alunos", 14), "A": ("1 aluno", 30), "S": ("1 aluno", 30)}
PERG = [
 # id-base, nome, ranks, extra por rank (função), efeito, onde, requisito
 ("pergaminho-em-branco", "Pergaminho em Branco", seis, lambda r: [], "Base de todos os outros. Sem selo, é só papel bom.", "Qualquer mesa de caligrafia", None),
 ("etiqueta-explosiva", "Etiqueta Explosiva", seis, lambda r: [{"item": "carvao-metal" if RI[r] < 2 else None, "categoria": None if RI[r] < 2 else "minerio", "rank": None if RI[r] < 2 else r, "qtd": 1}, {"item": "semente-oleosa", "qtd": 1}],
  "Explode ao comando. Dano: E 20 · D 30 · C 55 · B 80 · A 110 · S 160 (área pequena).", "Loja de Armas e Pergaminhos (fase 4)", "Fuinjutsu rank do pergaminho - 1"),
 ("pergaminho-de-mensagem", "Pergaminho de Mensagem", ["E", "D"], lambda r: [{"item": "agua", "qtd": 1}],
  "Leva uma mensagem curta até alguém do seu clã ou vila (no jogo: aviso para o nick escolhido).", "Centro de Comunicação Ninja (fase 5) ou corvo/invocação", None),
 ("pergaminho-de-conservacao", "Pergaminho de Conservação", ["B"], lambda r: [{"item": "resina-pura", "qtd": 1}],
  "Sela comida: o bento não estraga enquanto estiver selado. Requisito do Bento B.", "Sala de Fuinjutsu", "Fuinjutsu C"),
 ("pergaminho-de-armazenamento", "Pergaminho de Armazenamento", seis, lambda r: [{"item": "resina-inferior" if RI[r] < 3 else "resina-pura", "qtd": 1}],
  "Guarda itens dentro do selo: E 3 · D 5 · C 10 · B 20 · A 40 · S 80 itens. A partir do B, pausa a validade da comida.", "Sala de Fuinjutsu", "Fuinjutsu rank do pergaminho - 1"),
 ("pergaminho-de-mapa", "Pergaminho de Mapa", ["D", "C", "B", "A"], lambda r: [{"categoria": "minerio", "rank": "E", "qtd": 1, "nota": "pó para a tinta não borrar"}],
  "Copia as rotas que você descobriu para entregar a outro jogador (é o 'compartilhar mapa' do mapa mundi). D 1 rota · C 3 · B 10 · A todas.", "Arquivo da Vila (fase 2)", None),
 ("pergaminho-de-selo-medico", "Pergaminho de Selo Médico", ["C", "B", "A", "S"], lambda r: [{"categoria": "erva-medicinal", "rank": r, "qtd": 2}],
  "Guarda uma pomada do mesmo rank para abrir no meio da luta sem gastar ação de preparo.", "Hospital Ninja (fase 4)", "Ninjutsu médico ou Fuinjutsu C"),
 ("pergaminho-de-barreira", "Pergaminho de Barreira", ["B", "A", "S"], lambda r: [{"categoria": "minerio", "rank": r, "qtd": 1}],
  "Levanta uma barreira de 1 turno: bloqueia B 200 · A 350 · S 500 de dano.", "Sala de Fuinjutsu", "Fuinjutsu B"),
 ("pergaminho-de-tecnica", "Pergaminho de Técnica", ["C", "B", "A", "S"], lambda r: [{"item": "agua-ritual" if RI[r] >= 4 else "agua-pura", "qtd": 1}],
  lambda r: f"Vem em branco. Depois de escrito, guarda um jutsu de rank {r} e ensina {TECNICA[r][0]}. O uso é gasto ao começar o treino, e a ADM aprova.",
  "Arquivo da Vila / Biblioteca", lambda r: f"para escrever, ter o jutsu na ficha há {TECNICA[r][1]} dias"),
 ("pergaminho-de-invocacao", "Pergaminho de Contrato de Invocação", ["A", "S"], lambda r: [{"categoria": "proteina", "rank": r, "qtd": 1, "nota": "oferenda (carne ou peixe do rank)"}, {"item": "agua-ritual", "qtd": 1}],
  "Contrato de invocação (ver página Invocações). Precisa do clã/animal do contrato e aprovação da ADM.", "Santuário Espiritual (fase 6)", "aprovação da ADM"),
 ("pergaminho-proibido", "Pergaminho Proibido", ["S"], lambda r: [{"item": "clara-da-aurora", "qtd": 1}, {"categoria": "minerio", "rank": "S", "qtd": 1}],
  "Técnica proibida selada. Só a liderança da vila guarda; abrir sem permissão é crime.", "Sala dos Pergaminhos Proibidos / Torre dos Selos Antigos (fase 7)", "aprovação da ADM + líder da vila"),
]
PAPEL_R = {p[2]: p[0] for p in PAPEL}; TINTA_R = {t[2]: t[0] for t in TINTA}
pergaminhos = []
for base, nome, ranks, extra, efeito, onde, req in PERG:
    for r in ranks:
        ing = [{"item": PAPEL_R[r], "qtd": 1}]
        if base != "pergaminho-em-branco":
            ing += [{"item": TINTA_R[r], "qtd": 1}, {"item": pincel_para(r), "qtd": 1, "nota": "ferramenta, não gasta"}]
        for e in extra(r):
            ing.append({k: v for k, v in e.items() if v is not None})
        pergaminhos.append({"id": f"{base}-{r.lower()}", "familia": base, "nome": f"{nome} {r}", "rank": r,
                            "ingredientes": ing, "efeito": efeito(r) if callable(efeito) else efeito, "onde": onde,
                            "requisito": req(r) if callable(req) else req,
                            "sprite": f"perg-{re.sub(r'^(pergaminho-de-|pergaminho-|etiqueta-)', '', base)}-{r.lower()}",
                            "tile": f"pergaminho-perdido-{r.lower()}", "oficio": "caligrafia", "status": "proposta"})

# ---------------------------------------------------------------- poções e recursos (Guia 3)
pocoes = [{"id": i["id"], "nome": i["nome"], "rank": i["rank"], "subtipo": i.get("subtipo"), "funcao": i.get("funcao"),
           "receita": i.get("receita"), "status": "guia"} for i in craft["itens"] if i.get("tipo") == "consumivel"]
recursos = {
    "medicinal": [i["id"] for i in craft["itens"] if i.get("tipo") == "erva-medicinal"],
    "veneno": [i["id"] for i in craft["itens"] if i.get("tipo") == "erva-venenosa"],
    "minerio": [m["id"] for m in coleta.get("minerios", [])],
    "vegetal": [i["id"] for i in craft["itens"] if i.get("tipo") == "recurso" and i["id"].split("-")[0] in VEGETAIS],
    "madeira": [i["id"] for i in craft["itens"] if i.get("tipo") == "madeira"],
}

# ---------------------------------------------------------------- avanço dos bentos por região
avanco = []
for reg in ["fogo", "agua", "ventos", "relampago", "pedra"]:
    linha = {"regiao": reg, "nome": REG_NOME[reg], "bonus": REGIAO_BONUS[reg], "ranks": []}
    for r in seis:
        linha["ranks"].append({
            "rank": r,
            "carnes": sum(1 for a in animais if a["regiao"] == reg and a["comestivel"] and a["rank"] == r),
            "peixes": sum(1 for p in peixes if p["regiao"] == reg and p["rank"] == r),
            "vegetais": sum(1 for i in craft["itens"] if i.get("tipo") == "recurso" and reg in i["regioes"] and i["rank"] == r and i["id"].split("-")[0] in VEGETAIS),
        })
    avanco.append(linha)

CATEGORIAS = [
 {"id": "caca", "nome": "Caça", "icone": "🏹", "oficio": "caca", "resumo": "Animais do bestiário: carne para bentos, partes para alquimia e couro/ossos para armas e armaduras.",
  "como_funciona": ["Cada região tem seus animais (planilha do bestiário): Fogo 38, Água 30, Vento 30, Relâmpago 30, Pedra 30.",
                    "Caçar gasta expedição (mesma regra da coleta: você escolhe o animal e o site sorteia quanto rende). Rank B ou maior gasta 2 expedições.",
                    "Rank C ou maior pede grupo (C 2 · A 3 · S 4 pessoas). Animal não comestível só dá partes (alquimia e equipamento).",
                    f"Territórios errantes (Refúgio do Degelo, Vale dos Foragidos e Savana dos Sem-Clã): {sum(1 for a in animais if a.get('errante'))} animais próprios, 10 em cada, do E ao S. A carne leva o bônus do território. {ERR.HOSTIL}",
                    f"Neve (Tundra dos Ventos Gelados e Cordilheira Nevada): {sum(1 for a in animais if a.get('neve'))} animais de frio, borda E–C e interior B–S. Carne da neve dá o bônus Sangue Quente."]},
 {"id": "pesca", "nome": "Pesca", "icone": "🎣", "oficio": "caca", "resumo": "Peixes de água doce (rios, lagos, oásis, grutas) e de oceano, do rank E ao SS.",
  "como_funciona": ["Água doce existe em todas as regiões; oceano só nos mares e na costa.",
                    "Cada peixe pede isca e equipamento do rank (vara simples no E até expedição com barco no S).",
                    "SS só aparece em evento da ADM.",
                    "Na neve se pesca por um buraco no gelo dos lagos; no mar gelado do norte, só da costa ou de barco reforçado.",
                    "Lulas dão a tinta dos pergaminhos; peixes com espinho dão venenos."]},
 {"id": "recursos", "nome": "Recursos", "icone": "🌿", "oficio": "coleta", "resumo": "Ervas medicinais, ervas venenosas e minérios (Guia 3), além de vegetais e madeiras.",
  "como_funciona": ["Medicinal vira pomada, pílula e antídoto; veneno vira veneno de arma; minério vira barra na forja.",
                    "Vegetais (cogumelo, raiz, fruto, baga, semente) entram no bento.",
                    "Tudo está na página Craft e coleta, com os lugares de coleta e os tiles do mapa local."]},
 {"id": "bento", "nome": "Bento", "icone": "🍱", "oficio": "culinaria", "resumo": "Marmita de viagem. Sem o bento do rank certo, a rota não sai.",
  "como_funciona": ["Bento = proteína + vegetal + complemento + requisito extra (pílula, tecnologia ou selo).",
                    "A mesma progressão vale em terra e nas travessias costeiras: E e D na área de partida, C uma área adicional, B duas, A três ou mais ou mar aberto, S excursão internacional ou mais de 4.000 km.",
                    "Cada viajante da cena precisa do próprio bento. Cada bento sustenta um limite de km (E 150, D 1.000, C 1.500, B 2.500, A 3.500, S 7.500): rota mais longa pede mais bentos.",
                    "A carne escolhida dá um bônus (perfil) e a região dela dá outro.",
    "Comer um bento de rank D ou maior num descanso remove Exaustão: 1 stack no D e no C, 2 no B, toda no A e no S."]},
 {"id": "pocao", "nome": "Poção", "icone": "🧪", "oficio": "alquimia", "resumo": "Pomadas, pílulas, antídotos, venenos e elixires das receitas V1 e V2 do Guia 3.",
  "como_funciona": ["Receitas V1 (E–C) e V2 (B–SS) usam ervas do rank e insumos (água, óleo, resina…).",
                    "Partes de animais e peixes (sangue, gordura, bile, glândulas) entram como reforço nas receitas (proposta).",
                    "Onde se faz cada receita ainda está pendente no Guia 3."]},
 {"id": "armas", "nome": "Armas", "icone": "🗡", "oficio": "ferraria", "resumo": "60 armas com nome, história e efeito próprio: cada região tem seu estilo de luta.",
  "como_funciona": ["Cada arma = parte principal de uma criatura (lâmina, ponta, peso) + parte de outra criatura (cabo, corda, borla) + banho alquímico (do rank C para cima) + barra de metal + madeira da região (armas com cabo).",
                    "Estilo por região: Fogo = caçadores da mata (foices, arcos, lanças) · Água = pescadores (agulhas, arpões, correntes, leques) · Vento = nômades (estrelas de vento, zarabatanas, leques) · Relâmpago = guerreiros da serra (garras de escalar, espadas longas, arcos) · Pedra = mineiros (porretes, martelos, estrepes).",
                    "Golpe comum: dano da arma pelo rank (média: E 12 · D 16 · C 20 · B 24 · A 28 · S 32; leve bate 2 a menos, pesada 4 a mais) + 1 a cada 10 pontos do atributo. Técnica com arma: golpe do rank + 1 a cada 8 pontos + bônus da arma (E 2 · D 4 · C 6 · B 8 · A 10 · S 12). Leve usa AGI, média usa o maior entre FOR e AGI, pesada usa FOR. O golpe comum custa 3, 4 ou 5 de Vigor.",
                    "Peso pelo tipo da arma (leves até 0,6 kg, pesadas 2,2 kg ou mais), +10% no C, +20% no B e +30% no A e S. Regra completa em Regras › Armas e armaduras.",
                    "O elemento do minério da barra passa para a arma (zarabatanas não têm metal).",
                    "Equipamentos artesanais criados e validados em cena seguem a receita própria indicada no item."]},
 {"id": "armaduras", "nome": "Armaduras", "icone": "🛡", "oficio": "curtume", "resumo": "90 peças da planilha, cada uma com nome de peça japonesa, história e efeito próprio.",
  "como_funciona": ["Slots: cabeça, tórax, mãos, pernas, pés e ombros. O nome começa pela peça: Zukin/Kabuto/Menpō (cabeça), Haramaki/Dō/Ō-yoroi (tórax), Tekkō/Kote/Yugake (mãos), Suneate/Haidate/Hakama (pernas), Waraji/Tabi/Jika-tabi (pés), Sode/Jinbaori (ombros).",
                    "Receita = partes do animal da planilha + uma parte de outra criatura da mesma região + fio, couro e acabamento da própria região (nada de 'linha comum').",
                    "DEF = HP a menos em cada golpe físico recebido. Tórax: E 2 · D 4 · C 6 · B 9 · A 12 · S 15. Outras peças: E 1 · D 2 · C 3 · B 4 · A 5 · S 7. As seis dão efeito, mas na DEF contam o tórax e as 3 outras de maior valor. Armadura e guarda juntas nunca tiram mais da metade do golpe.",
                    "Desgaste do conjunto: 0 ou 1 marca, Intacta (100% da DEF); 2 ou 3, Avariada (50%); 4, Rompida (sem DEF). O reparo é feito depois da cena, com Tecer e Costurar, Reparo e Reaproveitamento ou Tratamento Térmico.",
                    "Armadura não reduz dano de jutsu, a não ser que o efeito da peça diga (materiais especiais). Em jutsu físico com elemento (ex.: soco de chamas), ela reduz só a parte física.",
                    "Algumas peças pedem Barra de metal (coluna 'usa barra' da planilha)."]},
 {"id": "pergaminhos", "nome": "Pergaminhos", "icone": "📜", "oficio": "caligrafia", "resumo": "Papel + tinta + pincel + o ingrediente do selo. Etiquetas, armazenamento, mapas, selos médicos, barreiras, técnicas e contratos.",
  "como_funciona": ["Papel vem da madeira; tinta vem de carvão, lula ou minério; pincel vem de cauda e penas de animais.",
                    "O rank do pergaminho é o rank do papel e da tinta.",
                    "Do rank B para cima pede conhecimento de Fuinjutsu.",
                    "Pergaminhos perdidos também aparecem no mapa local (ruínas, santuários) para coletar.",
                    "O Pergaminho de Técnica registra um Jutsu para estudo. Veja quem pode escrever e quantos alunos ele ensina em Regras, Aprendizado de Jutsus."]},
]
OFICIOS = [
 {"id": "caca", "nome": "Caça e pesca", "faz": ["carne e peixe", "partes alquímicas", "materiais"], "predios": ["Armazém Pequeno (estoque)"], "status": "proposta"},
 {"id": "coleta", "nome": "Coleta", "faz": ["ervas", "minérios", "madeiras", "vegetais"], "predios": [], "status": "guia"},
 {"id": "culinaria", "nome": "Culinária", "faz": ["bentos"], "predios": ["Loja de Suprimentos", "Pousada", "Restaurante e Casa de Chá", "Mercado Central", "Laboratório Científico Ninja", "Sala do Chakra Central"], "status": "proposta"},
 {"id": "alquimia", "nome": "Alquimia", "faz": ["poções"], "predios": ["Hospital Ninja", "Laboratório Científico Ninja"], "status": "guia (onde fazer pendente)"},
 {"id": "ferraria", "nome": "Ferraria", "faz": ["barras", "armas"], "predios": ["Oficina de Ferreiro", "Departamento de Armas Ninja", "Armazém nível 3 (Depósito de Armas)"], "status": "proposta"},
 {"id": "curtume", "nome": "Curtume e costura", "faz": ["armaduras"], "predios": ["Oficina de Ferreiro (peças com barra)"], "status": "planilha"},
 {"id": "caligrafia", "nome": "Caligrafia e selos", "faz": ["papel", "tinta", "pincel", "pergaminhos"], "predios": ["Sala de Fuinjutsu", "Loja de Armas e Pergaminhos", "Arquivo da Vila", "Torre dos Selos Antigos"], "status": "proposta"},
 {"id": "artesanato", "nome": "Artesanato", "faz": ["caixas de bento"], "predios": [], "status": "aguardando a lista do usuário"},
 {"id": "confeccao", "nome": "Confecção", "faz": [], "predios": [], "status": "aguardando a lista do usuário"},
]

REGRAS_VIAGEM = {
 "status": "proposta",
 "faixas": [  # a ordem importa: a primeira que couber define o bento mínimo
   {"rank": "E", "regra": "uma única área terrestre, inclusive entre suas ilhas, até 150 km"},
   {"rank": "D", "regra": "uma única área terrestre, inclusive entre suas ilhas"},
   {"rank": "C", "regra": "entra em uma área terrestre além da de partida, inclusive por mar"},
   {"rank": "B", "regra": "passa por duas áreas terrestres além da de partida, inclusive por mar"},
   {"rank": "A", "regra": "três ou mais áreas terrestres adicionais, partida ou destino em mar aberto, ou travessia marítima acima de 3.000 km"},
   {"rank": "S", "regra": "sai do país, passa por duas ou mais áreas terrestres adicionais e volta à partida, ou percorre mais de 4.000 km"},
 ],
 "bloqueio": "Ao concluir uma rota, o mapa confere o inventário da ficha: sem bentos do rank exigido (ou maior) que somem a distância, a rota não é salva e aparece o aviso.",
 "penalidade": "Viagem feita por fora (cena de viagem enviada antes de traçar a rota): o mapa avisa e marca a rota como 'feita depois da cena'. A ADM aplica Fadiga de Viagem: −25% do XP da cena e −15% de Stamina e Chakra na próxima cena. Reincidência dobra.",
 "consumo": "Quando a ADM aprova a cena, os bentos da rota são dados como comidos e as caixas vazias voltam para a bolsa.",
}

for p in peixes:  # sprite do item (gerar-peixes.py desenha com este nome)
    p["sprite"] = "peixe-" + (p["id"][6:] if p["id"].startswith("peixe-") else p["id"])

out = {
    "versao": 1, "fonte": "Bestiário de caça - Shōgun Jidai (planilha do usuário, 11/12) + Guia 3 + propostas",
    "regra_terra": "a planilha usa 'Terra'; aqui virou Pedra (não existe categoria Terra)",
    "regioes": {r: {"nome": REG_NOME[r], "bioma": (bioma_desc.get(r) or ("", ""))[0], "descricao": (bioma_desc.get(r) or ("", ""))[1] or ""} for r in REG_NOME},
    "categorias": CATEGORIAS, "oficios": OFICIOS, "perfis_carne": {k: v[0] for k, v in PERFIS.items()},
    "bonus_regiao": REGIAO_BONUS, "regras_viagem": REGRAS_VIAGEM,
    "neve": {"nome": "Neve", "icone": "❄", "bonus": NEVE.BONUS, "areas": list(NEVE.FAIXAS), "faixas": NEVE.FAIXAS,
             "regra": "Borda (sul da Tundra, sopé da Cordilheira, costa gelada) E–C; interior e picos B–S. Os itens ficam na categoria da área.",
             "animais": [a["id"] for a in animais if a.get("neve")], "peixes": [p["id"] for p in peixes if p.get("neve")], "status": "proposta"},
    "errantes": {"nome": "Territórios errantes", "icone": "◇", "areas": ERR.AREAS, "nomes": ERR.NOMES, "bonus": ERR.BONUS,
                 "regra": "Cada território errante tem a própria fauna (10 bichos, E a S). Os bichos só aparecem no território deles. " + ERR.HOSTIL,
                 "animais": {area: [a["id"] for a in animais if a.get("areas") == [area] and a.get("errante")] for area in ERR.AREAS}, "status": "proposta"},
    "avanco_bentos": avanco,
    "animais": animais, "peixes": peixes, "materiais": sorted(materiais.values(), key=lambda m: (RI.get(m["rank"], 9), m["id"])),
    "materiais_oficio": materiais_oficio, "barras": barras, "bentos": bentos, "pocoes": pocoes, "recursos": recursos,
    "armas": armas, "armaduras": armaduras, "pergaminhos": pergaminhos,
}
texto = json.dumps(out, ensure_ascii=False, indent=1)
# A planilha escreve "lendável"; corrige só o texto exibido (os ids ficam como estão).
for errado, certo in (("errões lendáveis", "errões lendários"), ("enas lendáveis", "enas lendárias"), ("errão lendável", "errão lendário")):
    texto = texto.replace(errado, certo)
open(out_path, "w", encoding="utf-8").write(texto)
print({k: len(v) for k, v in out.items() if isinstance(v, list)})
semlink = [(a["id"], i["nome"]) for a in armaduras for i in a["ingredientes"] if not i["item"]]
print("ingredientes de armadura sem material ligado:", len(semlink), semlink[:12])
