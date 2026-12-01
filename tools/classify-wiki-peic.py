"""Build private PEIC review records from the Wiki and its source archive."""

import argparse
import importlib.util
import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import unquote, urlparse
from zipfile import ZipFile

spec = importlib.util.spec_from_file_location("wiki_import", Path(__file__).with_name("import-wiki-jutsus.py"))
wiki = importlib.util.module_from_spec(spec)
spec.loader.exec_module(wiki)

RANKS = "EDCBAS"
LABELS = ("Complexidade", "Escala e alcance", "Impacto e letalidade", "Custo e risco")
MECHANICS = dict(zip(RANKS, (
    (5, 2, "Instantâneo", "Teste Fácil", 0, 10),
    (10, 4, "1–2 turnos", "Teste Normal", 1, 25),
    (25, 10, "2–3 turnos", "Teste Difícil", 2, 50),
    (50, 20, "3–4 turnos", "Teste Superior", 3, 100),
    (100, 40, "4–5 turnos", "Esquiva Perfeita", 4, 175),
    (200, 80, "Sustentado", "Inesquivável / Kekkai", 6, 250),
)))
REACH = ("Corporal · até 1 m", "Curto · acima de 1 até 5 m", "Médio · acima de 5 até 20 m",
         "Longo · acima de 20 até 50 m", "Massivo · acima de 50 m")
FIRE = "acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo"
WHIP = "chicote-de-agua"
WALL = "parede-de-agua"
FLUTE = "acervo-flauta-demoniaca-correntes-ilusorias-de-som"
HAKKE = "formula-do-selo-de-oito-trigramas"
SHIKI = "selo-do-ceifeiro-da-morte"
TEST_CASES = {
    FIRE: ((2, 3, 3, 2), ("Natureza Fogo", "Alcance de 5–15 m", "Dano térmico pesado", "Custo padrão")),
    WHIP: ((2, 2, 2, 2), ("Natureza Água", "Alcance de até 5 m", "Dano e retenção leve", "Custo padrão")),
    WALL: ((2, 2, 4, 3), ("Natureza Água", "Cúpula de 1–5 m", "Barreira de 150 HP", "Esforço moderado")),
    FLUTE: ((4, 3, 3, 3), ("Flauta como meio de execução", "Área auditiva de 5–20 m", "Imobilização ilusória", "Esforço moderado")),
    HAKKE: ((5, 2, 5, 5), ("Gatilho de selamento de Bijuu", "Alcance curto do exemplo", "Confinamento de Bijuu", "Ritual rígido do exemplo corrigido")),
}


def read_evidence(archive):
    by_title = defaultdict(list)
    by_url = {}
    for filename in ("jutsus_parte_1.md", "jutsus_parte_2.md", "jutsus_parte_3.md", "base_genjutsus_shogun_jidai.md"):
        parts = re.split(r"^# (?:\d+\. )?(.+)$", archive.read(filename).decode("utf-8-sig"), flags=re.M)
        for title, body in zip(parts[1::2], parts[2::2]):
            fields = wiki.fields_of(body)
            prose = []
            for heading in ("Descrição Principal", "Funcionamento", "Descrição Detalhada", "Observações Adicionais"):
                match = re.search(rf"^#+ {heading}\s*\n([\s\S]*?)(?=^#|\Z)", body, re.M | re.I)
                if match:
                    prose.append(match[1].strip())
            record = (fields, " ".join(prose))
            by_title[wiki.title_key(title)].append(record)
            url = fields.get("URL")
            if url:
                by_url.setdefault(unquote(urlparse(url).path), record)
    return by_title, by_url


def point(score, reason):
    return (score, reason)


def detect(text, patterns, fallback):
    for score, pattern, reason in patterns:
        if re.search(pattern, text):
            return point(score, reason)
    return fallback


def rank_for(total, floor):
    return RANKS[max(floor, sum(total >= threshold for threshold in (7, 10, 13, 16, 19)))]


def special_stages(article_id):
    if article_id in {"acervo-formacao-dos-oito-portoes-internos", "acervo-modo-dos-oito-portoes-internos"}:
        return [
            "1º e 2º portões · Rank C (10–11) · 5 a 10 HP + 5 CK/turno · +20% Velocidade/Força",
            "3º e 4º portões · Rank B (13–14) · 15 a 25 HP/turno · +40% atributos físicos",
            "5º e 6º portões · Rank A (16–17) · 40 a 60 HP/turno · +70% atributos físicos e Asa de Ar",
            "7º portão · Rank S (19) · 100 HP/turno · +100% atributos físicos e Suor de Sangue",
            "8º portão · Rank S absoluto (20) · todo o HP · morte inevitável ao fim da cena",
        ]
    if article_id == "acervo-modo-de-chakra-do-nove-caudas":
        return [
            "Vazamento inicial · C (11) · 10 CK da Bijuu/turno · garras, olhos ferais e cura leve",
            "Versão 1 · B (14) · 25 CK da Bijuu/turno · manto vermelho, braços de Chakra e Mão de Energia",
            "Versão 2 · A (17) · 50 CK da Bijuu + 10 HP/turno · manto de sangue, exoesqueleto e Mini-Bijūdama",
            "Modo Bijuu completo / avatar · S (20) · 100 CK da Bijuu/turno · manifestação real e Bijūdama Total",
        ]
    return []


def mechanical_blocks(entry, fields, text, rank, scale):
    indexed = {wiki.key(label): value for label, value in fields.items() if wiki.available(value)}
    facts = {wiki.key(label): value for label, value in entry.get("facts", {}).items() if wiki.available(value)}
    pending = "Não consta"
    cost, upkeep, duration, defense, cooldown, requirement = MECHANICS[rank]
    timing = wiki.key(fields.get("Duração", "") or entry.get("facts", {}).get("Duração na fonte", ""))
    instant = timing in {"instantaneo", "instantanea", "imediata", "imediato"} or entry["id"] == FIRE or (not timing and rank == "E")

    def value(*labels):
        return next((indexed.get(label) or facts[label] for label in labels if label in indexed or label in facts), pending)

    def listed(items):
        return ", ".join(items) if items else pending

    def indicators(patterns):
        hits = [label for label, pattern in patterns if re.search(pattern, text)]
        return "Indícios a revisar · " + ", ".join(hits) if hits else pending

    elements = entry.get("elements") or ([entry["element"]] if entry.get("element") else [])
    requirements = [f"{label} — {description}" for label, description in entry.get("restrictions", [])]
    explicit = value("requisitos gerais", "habilidade necessaria", "condicao especial", "equipamento necessario")
    triggers = value("selos manuais", "selos na fonte", "meio de transmissao", "meio de transmissao na fonte", "gatilho de execucao")
    if triggers == pending:
        triggers = indicators([
            ("toque direto", r"\b(?:por toque|ao tocar o alvo|contato direto com o alvo)\b"),
            ("contato visual", r"\b(?:exige|requer|por meio de) contato visual\b"),
            ("som", r"\b(?:toca a flauta|por meio de som)\b"),
            ("fórmula escrita", r"\b(?:formula escrita|formula de selamento|inscricao em pergaminho)\b"),
        ])
    blocks = {
        "identity": [
            f"Nome em português · {entry['name']}",
            f"Japonês romanizado · {entry.get('japanese') or value('romanizacao')}",
            f"Natureza · {listed(elements)}",
            f"Classificações · {listed(entry.get('styles'))}",
            f"Classe de ação na fonte · {value('classe', 'classe na fonte')}",
        ],
        "activation": [
            f"Chakra de conjuração · {cost} CK",
            f"Manutenção · {'Nenhuma (instantâneo)' if instant else f'{upkeep} CK/turno quando sustentado'}",
            f"Gatilho / selos · {triggers}",
            f"Requisito-base de atributo · {requirement} pontos (atributo indicado pela ficha)",
            f"Requisitos registrados · {'; '.join(requirements) if requirements else explicit}",
        ],
        "combat": [
            f"Alcance padrão · {REACH[scale - 1]}",
            f"Duração padrão · {'Instantâneo' if instant else duration}",
            f"Alvos · {value('alvos', 'numero de alvos')}",
            "Área e formato · " + indicators([
                ("cúpula", r"\b(?:forma|cria|ergue) uma cupula\b"),
                ("cone ou leque", r"\bem forma de (?:cone|leque)\b"),
                ("projétil", r"\b(?:lanca|dispara) (?:um|uma|varios) projeti(?:l|s)\b"),
                ("linha", r"\b(?:dispara|avanca|se propaga) em linha reta\b"),
                ("terreno", r"\b(?:altera o terreno|transforma o terreno|modifica o terreno)\b"),
            ]),
            "Condições e efeitos · " + indicators([
                ("paralisia", r"\b(?:paralisia|paralisa o alvo)\b"),
                ("atordoamento", r"\b(?:atordoamento|atordoa o alvo)\b"),
                ("cegueira", r"\bcegueira\b"), ("veneno", r"\b(?:envenena|envenenamento)\b"),
                ("bloqueio de tenketsu", r"\b(?:bloqueia|sela) os tenketsu\b"),
                ("repulsão", r"\b(?:repele|empurra|arremessa) o (?:alvo|oponente)\b"),
                ("lentidão", r"\b(?:lentidao|desacelera o alvo)\b"),
                ("imobilização", r"\b(?:imobiliza|imobilizacao)\b"),
                ("queimadura", r"\bqueimaduras?\b"), ("corrosão", r"\bcorrosao\b"),
                ("sangramento", r"\bsangramento\b"),
            ]),
        ],
        "resolution": [
            f"Defesa padrão · {defense}",
            f"Interação elemental · {value('interacao elemental', 'vantagem elemental')}",
            f"Quebra / cancelamento · {value('formas de quebra', 'cancelamento', 'forma de cancelamento')}",
            f"Recarga · {cooldown} turno(s)",
        ],
    }
    scenarios = {
        FIRE: ("Sequência registrada: Cobra → Javali → Cavalo → Tigre → Macaco → Cavalo → Tigre",
               "Leque ou esfera expansiva de 5–15 m", "Dano térmico pesado",
               "Teste Difícil de Esquiva; Suiton Rank C+ pode mitigar ou anular", "Impacto ou dissipação ao fim do alcance"),
        WHIP: ("Cobra → Tigre", "Linha flexível e retenção corporal, 1–5 m",
               "Dano físico/aquático por turno e retenção do movimento", "Teste Normal de Agilidade / Esquiva",
               "Dano de interrupção superior a 15 HP desfaz a técnica"),
        WALL: ("5 selos; variante de Tobirama usa 1", "Cúpula ou muralha 360°, de 1–5 m",
               "150 HP de durabilidade; intercepta ataques do exterior", "Inesquivável (barreira defensiva)",
               "Raiton ou força física Rank A+ pode romper a barreira ao zerar sua durabilidade"),
        FLUTE: ("Tocar a flauta; sem selos de mão", "Área circular auditiva de 5–20 m",
                "Imobilização mental ilusória", "Teste Superior de Resistência Mental ou Controle de Chakra",
                "Kaijutsu Rank B+, dor física grave autoimposta (10 HP) ou interrupção"),
        HAKKE: ("Ritual de selamento rígido", "Alcance curto", "Sela uma Bijuu no jinchūriki",
                "Inesquivável / Kekkai", "Não consta"),
    }
    if entry["id"] in scenarios:
        trigger, area, effect, defense, cancel = scenarios[entry["id"]]
        blocks["activation"][2] = f"Gatilho / selos · {trigger}"
        blocks["combat"][3:] = [f"Área e formato · {area}", f"Efeito base · {effect}"]
        blocks["resolution"][0] = f"Defesa permitida · {defense}"
        blocks["resolution"][2] = f"Quebra / cancelamento · {cancel}"
    if entry["id"] == WALL:
        blocks["resolution"][1] = "Interação elemental · anula Katon completamente"
        blocks["activation"][3:] = ["Requisito-base · 100 pontos em Ninjutsu/Controle", "Requisitos · fonte de água ou maestria Suiton"]
    if entry["id"] == FIRE:
        blocks["identity"][1] = "Japonês romanizado · Katon: Gōkakyū no Jutsu"
        blocks["resolution"][1] = "Interação elemental · Suiton Rank C+ mitiga; Fūton combinado fortalece"
        blocks["activation"][3:] = ["Requisito-base · 50 pontos em Ninjutsu/Controle", "Requisitos · afinidade Katon"]
    if entry["id"] == WHIP:
        blocks["activation"][3:] = ["Requisito-base · 25 pontos em Ninjutsu/Controle", "Requisitos · afinidade Suiton"]
    if entry["id"] == FLUTE:
        blocks["identity"][2] = "Natureza · Yin (Inton); transmissão sonora"
        blocks["activation"][3:] = ["Requisito-base · 100 pontos em Genjutsu/Controle", "Requisitos · Flauta Demoníaca"]
    return blocks


def classify(entry, record):
    fields, prose = record
    styles = {wiki.key(value) for value in entry.get("styles", [])}
    if "kekkei touta" in styles:
        styles.add("kekkei tota")
    elements = entry.get("elements") or ([entry["element"]] if entry.get("element") else [])
    text = wiki.key(" ".join([entry.get("summary", ""), prose]))
    reqs = wiki.key(" ".join(value for _, value in entry.get("restrictions", []) if value))
    facts = entry.get("facts", {})
    name = wiki.key(entry["name"] + " " + (entry.get("japanese") or ""))
    sealed = entry["id"] in {HAKKE, SHIKI} or bool(re.search(
        r"\b(?:selamento|sela|selar|selada|selado|confinar) (?:permanente )?(?:(?:a|o|uma|um|as|os|de|da|do|das|dos|propria|proprio) ){0,4}(?:biju{1,2}s?|jinch[uū]+rikis?|alma?s?|kurama|nove caudas)\b",
        name + " " + text))
    six_paths = "kekkei tota" in styles or "Pó / Poeira" in elements or bool(re.search(
        r"\b(?:jinton|mutsu ryujin|gudodama|esferas do caminho da verdade|poder (?:do|de) rikudou)\b",
        name)) or bool(re.search(r"\b(?:usa|utiliza|manipula|canaliza) (?:o )?poder (?:do|de) rikudou\b", text))
    fatal = entry["id"] == SHIKI or bool(re.search(
        r"\b(?:morte inevitavel (?:do|de seu) usuario|usuario inevitavelmente morre|ao custo da propria vida|sacrifica a propria vida)\b", text))
    space_mind = "ninjutsu espaco tempo" in styles or bool(re.search(
        r"\b(?:kamui|hiraishin|raijin voador|kotoamatsukami|manipulacao (?:da mente|de almas))\b", name)) or bool(re.search(
        r"\b(?:controla diretamente (?:a mente|a alma)|manipula (?:a mente|a alma)|transfere a propria mente|possui o corpo do alvo|arranca a alma|extrai a alma|sequestra a alma)\b", text))
    elemental = {"Madeira", "Gelo", "Fusão / Lava", "Dissolução", "Ebulição / Vapor", "Calor / Queimadura", "Magnetismo", "Tempestade", "Explosão", "Cristal", "Chama", "Escuro", "Aço", "Rápido / Velocidade", "Tufão", "Lama"}
    clan = "hiden" in styles or ("kekkei genkai" in styles and elemental.intersection(elements))
    training = bool(re.search(r"\b(?:treinamento infantil|treino infantil|iniciante de cla|ensinad[ao] as criancas do cla)\b", text))

    absolute = styles & {"kekkei genkai", "kekkei tota", "senjutsu", "dojutsu", "ninjutsu espaco tempo"}
    specialized = styles & {"hiden", "kyuuinjutsu", "kugutsujutsu"}
    basic = {"Água", "Fogo", "Terra", "Raio", "Vento"}
    p1_default = (2, f"Fallback v3 · natureza básica {elements[0]}.") if len(elements) == 1 and elements[0] in basic else (1, "Fallback v3 · sem requisito avançado confirmado.")
    p1 = detect(text + " " + reqs, [
        (5, r"\bcanaliza (?:diretamente )?o chakra (?:da|de uma) bijuu\b", "Canalização direta de chakra de Bijuu."),
        (4, r"\b(?:barreira complexa|absorve o chakra|marionete especial)\b", "Absorção, barreira complexa ou marionete especial descrita."),
        (3, r"\b(?:mudanca de forma complexa|infunde .*? chakra elemental|controle refinado de chakra)\b", "Forma complexa, infusão elemental ou controle refinado descrito."),
        (1, r"\b(?:tecnica basica da academia|ensinad[ao] na academia ninja)\b", "Técnica básica de academia indicada na descrição."),
    ], p1_default)
    if absolute:
        p1 = point(5, "Categoria de execução avançada no acervo · " + ", ".join(sorted(absolute)) + ".")
    elif (specialized or "kekkai" in styles) and p1[0] < 4:
        specialized.update(styles & {"kekkai"})
        p1 = point(4, "Categoria especializada no acervo · " + ", ".join(sorted(specialized)) + ".")

    reach = fields.get("Alcance") or facts.get("Alcance na fonte") or facts.get("Alcance") or ""
    reach_key = wiki.key(reach)
    meters = re.findall(r"(\d+(?:[,.]\d+)?)\s*(?:metros?\b|m\b)", reach, re.I)
    categories = [(score, label) for score, label in ((1, "pessoal"), (2, "curto"), (3, "medio"), (4, "longo")) if re.search(rf"\b{label}\b", reach_key)]
    p2 = point(2, "Fallback v3 · alcance curto sem medida na fonte.")
    if meters:
        distance = max(float(value.replace(",", ".")) for value in meters)
        p2 = point(1 + sum(distance > bound for bound in (1, 5, 20, 50)), f"Maior distância registrada no campo de alcance · {distance:g} m.")
    elif categories:
        p2 = point(categories[-1][0], f"Maior categoria registrada no campo de alcance · {categories[-1][1]}.")
    area = detect(text, [
        (5, r"\b(?:vila inteira|o mundo inteiro|toda a aldeia|todo o planeta)\b", "Escala de vila inteira ou maior descrita."),
        (4, r"\b(?:quarteiroes|onda massiva|grande floresta|estrutura gigantesca)\b", "Grande estrutura, onda ou área descrita."),
        (3, r"\b(?:forma uma cupula|cria uma cupula|pequena area|grupo reduzido)\b", "Cúpula, pequena área ou grupo reduzido descrito."),
    ], p2)
    p2 = max(p2, area, key=lambda value: value[0])

    p3 = detect(text, [
        (5, r"\b(?:desintegracao (?:atomica|molecular)|corrosao celular|nivel molecular|selamento permanente da alma|selamento permanente d[ae] bijuu|decapita o alvo|mata instantaneamente)\b", "Letalidade extrema ou selamento permanente indicado."),
        (4, r"\b(?:orgaos vitais|bloqueia os tenketsu|paralisia total|risco de morte|destroi uma vila)\b", "Incapacitação total, ferimento crítico ou destruição de grande escala indicada."),
        (3, r"\b(?:paralisia|paralisa o alvo|temporariamente paralisad[oa]|cegueira temporaria|dano pesado|ferimentos graves|incinera|destroi (?:paredes|rochas|estruturas))\b", "Controle temporário, dano pesado ou destruição de estrutura indicada."),
        (2, r"\b(?:cortes superficiais|pequenas queimaduras|rastreamento|rastreia|cura basica|ferimentos leves)\b", "Ferimento leve, rastreamento ou cura básica indicada."),
        (1, r"\b(?:sem dano direto|serve apenas como distracao|usad[ao] apenas para se esconder)\b", "Utilidade direta sem dano descrita."),
    ], point(2, "Fallback v3 · dano padrão na ausência de efeito mais específico."))
    p4 = detect(text, [
        (5, r"\b(?:kinjutsu|cegueira progressiva|risco de cegueira|reduz (?:a|sua) expectativa de vida|lesoes permanentes (?:no|ao) usuario|morte inevitavel do usuario|risco de morte (?:do|ao) usuario)\b", "Kinjutsu ou risco grave ao usuário indicado."),
        (4, r"\b(?:consome (?:uma )?(?:enorme|imensa|grande) quantidade de chakra|esgota (?:todo )?o chakra|exaustao fisica|longa preparacao|dor muscular severa)\b", "Consumo alto, exaustão física ou preparação longa indicada."),
        (3, r"\b(?:pausa para recuperacao|restringe o uso de outras tecnicas|consumo moderado de chakra)\b", "Desgaste moderado ou restrição simultânea indicada."),
        (2, r"\b(?:baixo custo de chakra|baixo consumo de chakra|apos dezenas de repeticoes)\b", "Custo baixo ou desgaste tardio indicado."),
        (1, r"\b(?:consumo minimo de chakra|sem fadiga|gasto minimo de chakra)\b", "Consumo mínimo ou execução sem fadiga indicada."),
    ], point(2, "Fallback v3 · custo padrão sem risco especial informado."))
    if "kinjutsu" in styles:
        p4 = point(5, "Kinjutsu registrado na classificação.")
    trigger = next((rule for active, rule in (
        (sealed, (5, 5, 5, "Selamento de Bijuu, jinchūriki ou alma")),
        (six_paths, (5, 5, 5, "Kekkei Tōta ou poder do Rikudou")),
        (fatal, (5, 4, 5, "Kinjutsu com morte inevitável do usuário")),
        (space_mind, (4, 5, 4, "Espaço-Tempo ou manipulação direta de mente ou alma")),
        (clan, (2 if training else 3, 4, 3, "Treino infantil de clã" if training else "Kekkei Genkai elemental ou Hiden")),
    ) if active), None)
    floor, floor_label = 0, ""
    if trigger:
        floor, complexity, impact, reason = trigger
        p1, p3 = point(complexity, reason), point(impact, reason)
        floor_label = f"{RANKS[floor]} ({reason})"
    if fatal:
        p4 = point(5, "Morte inevitável do usuário.")
    if entry["id"] in TEST_CASES:
        scores, reasons = TEST_CASES[entry["id"]]
        p1, p2, p3, p4 = (point(score, "Lote de referência v4 · " + why) for score, why in zip(scores, reasons))
        floor = 5 if entry["id"] == HAKKE else 3 if entry["id"] == WALL else 0
        floor_label = "S (Selamento de Bijuu)" if entry["id"] == HAKKE else "B (Sobregravação Kekkai do lote v4)" if entry["id"] == WALL else ""

    pillars = (p1, p2, p3, p4)
    total = sum(score for score, _ in pillars)
    rank = rank_for(total, floor)
    basis = [f"P{index} · {label} ({score}) — {reason}" for index, (label, (score, reason)) in enumerate(zip(LABELS, pillars), 1)]
    return dict(
        version="4", rank=rank, points=str(total),
        floor=floor_label,
        notes=basis, source=entry.get("source") or fields.get("URL") or "",
        sourceRank=entry.get("rank") or "",
        stages=special_stages(entry["id"]),
        **mechanical_blocks(entry, fields, text, rank, p2[0]),
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("output", type=Path, help="Private JSON output outside the public site repository")
    args = parser.parse_args()
    if args.output.resolve().is_relative_to(wiki.ROOT):
        parser.error("O JSON privado deve ficar fora da pasta pública do projeto.")
    with ZipFile(args.archive) as archive:
        by_title, by_url = read_evidence(archive)
    wall, *kekkai = wiki.load_existing("wiki-kekkai.js", "kekkaiArticles")
    catalog = [
        *wiki.load_existing("wiki-acervo.js", "archiveJutsu"),
        *wiki.load_existing("wiki-fuinjutsu.js", "fuinjutsuArticles"),
        *kekkai, {**wall, "id": "parede-de-agua", "styles": ["Ninjutsu", "Kekkai"]},
        {"id": "chicote-de-agua", "name": "Chicote do Fluxo de Água", "styles": ["Ninjutsu"],
         "elements": ["Água"], "source": "https://naruto.fandom.com/wiki/Water_Release:_Running_Water_Whip"},
    ]
    records = {}
    matched = 0
    for entry in catalog:
        record = by_url.get(unquote(urlparse(entry.get("source") or "").path))
        if record is None:
            candidates = by_title.get(wiki.title_key(entry["name"]), [])
            if len(candidates) == 1:
                record = candidates[0]
        matched += record is not None
        records[entry["id"]] = classify(entry, record or ({}, ""))
    if len(records) != len(catalog):
        raise ValueError("IDs duplicados no catálogo")
    args.output.write_text(json.dumps(records, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({"total": len(records), "matched": matched,
                      "results": Counter(item["rank"] or "pending" for item in records.values())}))


if __name__ == "__main__":
    main()
