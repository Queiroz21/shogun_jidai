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
    return (score, score, reason)


def unknown(reason):
    return (1, 5, reason)


def detect(text, patterns, fallback):
    for score, pattern, reason in patterns:
        if re.search(pattern, text):
            return point(score, reason)
    return fallback


def rank_for(total, floor):
    return RANKS[max(floor, sum(total >= threshold for threshold in (7, 10, 13, 16, 19)))]


def mechanical_blocks(entry, fields, text, reach):
    indexed = {wiki.key(label): value for label, value in fields.items() if wiki.available(value)}
    facts = {wiki.key(label): value for label, value in entry.get("facts", {}).items() if wiki.available(value)}
    pending = "A definir"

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
    return {
        "identity": [
            f"Nome em português · {entry['name']}",
            f"Japonês romanizado · {entry.get('japanese') or value('romanizacao')}",
            f"Natureza · {listed(elements)}",
            f"Classificações · {listed(entry.get('styles'))}",
            f"Classe de ação na fonte · {value('classe', 'classe na fonte')}",
        ],
        "activation": [
            f"Chakra de conjuração · {value('custo de chakra na fonte', 'custo fixo de chakra')}",
            f"Chakra de manutenção por turno · {value('custo de manutencao por turno', 'chakra de manutencao por turno')}",
            f"Gatilho / selos · {triggers}",
            f"Requisitos registrados · {'; '.join(requirements) if requirements else explicit}",
        ],
        "combat": [
            f"Alcance · {reach or pending}",
            f"Duração · {value('duracao', 'duracao na fonte')}",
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
            f"Esquiva / substituição · {value('esquiva', 'substituicao', 'esquiva e substituicao')}",
            f"Bloqueio · {value('bloqueio', 'regras de bloqueio')}",
            f"Interação elemental · {value('interacao elemental', 'vantagem elemental')}",
            f"Quebra / cancelamento · {value('formas de quebra', 'cancelamento', 'forma de cancelamento')}",
            f"Recarga e fadiga · {value('recarga', 'cooldown', 'penalidades', 'fadiga')}",
        ],
    }


def classify(entry, record):
    fields, prose = record
    styles = {wiki.key(value) for value in entry.get("styles", [])}
    if "kekkei touta" in styles:
        styles.add("kekkei tota")
    elements = entry.get("elements") or ([entry["element"]] if entry.get("element") else [])
    text = wiki.key(" ".join([entry.get("summary", ""), prose]))
    reqs = wiki.key(" ".join(value for _, value in entry.get("restrictions", []) if value))
    facts = entry.get("facts", {})
    floors = []
    if "kekkei tota" in styles:
        floors.append((5, "Kekkei Tōta"))
    if re.search(r"\bpoder(?:es)? (?:do|de) rikudou\b|\bsen(in|nin) modo dos seis caminhos\b", text):
        floors.append((5, "Poder de Rikudou"))
    if re.search(r"\b(?:morte inevitavel (?:do|de seu) usuario|usuario inevitavelmente morre|a custo da propria vida|ao custo da propria vida|sacrifica a propria vida)\b", text) or entry["id"] == "selo-do-ceifeiro-da-morte":
        floors.append((5, "Morte inevitável do usuário"))
    if "ninjutsu espaco tempo" in styles:
        floors.append((4, "Classificação Espaço-Tempo no acervo"))
    if re.search(r"\b(?:controla diretamente (?:a mente|a alma)|transfere a propria mente|possui o corpo do alvo|arranca a alma|extrai a alma|sela a alma|sequestra a alma)\b", text):
        floors.append((4, "Manipulação direta de mente ou alma"))
    elemental = {"Madeira", "Gelo", "Fusão / Lava", "Dissolução", "Ebulição / Vapor", "Calor / Queimadura", "Magnetismo", "Tempestade", "Explosão", "Cristal", "Chama", "Escuro", "Aço", "Rápido / Velocidade", "Tufão", "Lama"}
    if "hiden" in styles or ("kekkei genkai" in styles and elemental.intersection(elements)):
        training = re.search(r"\b(?:treinamento infantil|treino infantil|ensinad[ao] as criancas do cla)\b", text)
        floors.append((2 if training else 3, "Treino infantil catalogado" if training else "Hiden ou Kekkei Genkai elemental"))

    absolute = styles & {"kekkei genkai", "kekkei tota", "senjutsu", "dojutsu", "ninjutsu espaco tempo"}
    specialized = styles & {"hiden", "kyuuinjutsu", "kugutsujutsu"}
    p1 = detect(text + " " + reqs, [
        (5, r"\bcanaliza (?:diretamente )?o chakra (?:da|de uma) bijuu\b", "Canalização direta de chakra de Bijuu."),
        (4, r"\b(?:barreira complexa|absorve o chakra|marionete especial)\b", "Absorção, barreira complexa ou marionete especial descrita."),
        (3, r"\b(?:mudanca de forma complexa|infunde .*? chakra elemental|controle refinado de chakra)\b", "Forma complexa, infusão elemental ou controle refinado descrito."),
        (1, r"\b(?:tecnica basica da academia|ensinad[ao] na academia ninja)\b", "Técnica básica de academia indicada na descrição."),
    ], unknown("O acervo não detalha o controle ou os pré-requisitos de execução."))
    if absolute:
        p1 = point(5, "Categoria de execução avançada no acervo · " + ", ".join(sorted(absolute)) + ".")
    elif specialized and p1[0] < 4:
        p1 = point(4, "Categoria especializada no acervo · " + ", ".join(sorted(specialized)) + ".")
    elif p1[0] == 1 and len(elements) == 1 and elements[0] in {"Água", "Fogo", "Terra", "Raio", "Vento"}:
        p1 = (2, 5, f"Uma natureza básica identificada ({elements[0]}). Falta confirmar o controle exigido.")

    reach = fields.get("Alcance") or facts.get("Alcance na fonte") or facts.get("Alcance") or ""
    reach_key = wiki.key(reach)
    meters = re.findall(r"(\d+(?:[,.]\d+)?)\s*(?:metros?\b|m\b)", reach, re.I)
    categories = [(score, label) for score, label in ((1, "pessoal"), (2, "curto"), (3, "medio"), (4, "longo")) if re.search(rf"\b{label}\b", reach_key)]
    p2 = unknown("O alcance, a área e o número de alvos não estão claros.")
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
        (5, r"\b(?:desintegracao (?:atomica|molecular)|corrosao celular|nivel molecular|selamento permanente da alma|selamento permanente d[ae] bijuu)\b", "Desintegração, corrosão celular ou selamento permanente indicado."),
        (4, r"\b(?:orgaos vitais|bloqueia os tenketsu|paralisia total|risco de morte|destroi uma vila)\b", "Incapacitação total, ferimento crítico ou destruição de grande escala indicada."),
        (3, r"\b(?:paralisia temporaria|temporariamente paralisad[oa]|cegueira temporaria|dano pesado|ferimentos graves|incinera|destroi (?:paredes|rochas|estruturas))\b", "Controle temporário, dano pesado ou destruição de estrutura indicada."),
        (2, r"\b(?:cortes superficiais|pequenas queimaduras|rastreamento|rastreia|cura basica|ferimentos leves)\b", "Ferimento leve, rastreamento ou cura básica indicada."),
        (1, r"\b(?:sem dano direto|serve apenas como distracao|usad[ao] apenas para se esconder)\b", "Utilidade direta sem dano descrita."),
    ], unknown("O efeito descrito não estabelece um nível único de impacto na matriz."))
    p4 = detect(text, [
        (5, r"\b(?:cegueira progressiva|reduz (?:a|sua) expectativa de vida|lesoes permanentes (?:no|ao) usuario|morte inevitavel do usuario)\b", "Risco permanente ou fatal ao próprio usuário indicado."),
        (4, r"\b(?:consome (?:uma )?(?:enorme|imensa|grande) quantidade de chakra|esgota (?:todo )?o chakra|exaustao fisica|longa preparacao|dor muscular severa)\b", "Consumo alto, exaustão física ou preparação longa indicada."),
        (3, r"\b(?:pausa para recuperacao|restringe o uso de outras tecnicas|consumo moderado de chakra)\b", "Desgaste moderado ou restrição simultânea indicada."),
        (2, r"\b(?:baixo custo de chakra|baixo consumo de chakra|apos dezenas de repeticoes)\b", "Custo baixo ou desgaste tardio indicado."),
        (1, r"\b(?:consumo minimo de chakra|sem fadiga|gasto minimo de chakra)\b", "Consumo mínimo ou execução sem fadiga indicada."),
    ], unknown("A fonte não determina o desgaste do usuário independentemente do Rank."))
    if any(reason == "Morte inevitável do usuário" for _, reason in floors):
        p4 = point(5, "A execução leva à morte do usuário.")
    if entry["id"] == "selo-do-ceifeiro-da-morte":
        p3 = point(5, "Selamento de alma no Shinigami.")

    if wiki.key(entry.get("japanese", "")) in {"katon gokakyu no jutsu", "katon goukakyuu no jutsu", "goukakyuu no jutsu"} or wiki.key(entry["name"]) == "estilo fogo tecnica da grande bola de fogo":
        p1, p2, p3, p4 = (point(score, "Exemplo fixado na matriz · " + why) for score, why in (
            (2, "natureza Fogo e sequência de selos."), (3, "alcance médio."), (3, "dano térmico pesado."), (2, "custo padrão no exemplo.")))
    if entry["id"] == "acervo-estilo-po-tecnica-do-desprendimento-do-mundo-primitivo":
        p1, p2, p3, p4 = (point(score, "Exemplo da matriz para a forma simples · " + why) for score, why in (
            (5, "Kekkei Tōta."), (4, "alcance longo."), (5, "desintegração."), (4, "consumo massivo.")))

    pillars = (p1, p2, p3, p4)
    minimum = sum(low for low, _, _ in pillars)
    maximum = sum(high for _, high, _ in pillars)
    floor = max((value for value, _ in floors), default=0)
    low, high = rank_for(minimum, floor), rank_for(maximum, floor)
    basis = [f"P{index} · {label} ({lo if lo == hi else f'{lo}–{hi}'}) — {reason}" for index, (label, (lo, hi, reason)) in enumerate(zip(LABELS, pillars), 1)]
    return dict(
        version="2", rank=low if low == high else "", range=f"{low}–{high}" if low != high else low,
        points=str(minimum) if minimum == maximum else f"{minimum}–{maximum}",
        floor=" · ".join(f"{RANKS[value]} ({reason})" for value, reason in floors),
        notes=basis, source=entry.get("source") or fields.get("URL") or "",
        sourceRank=entry.get("rank") or "",
        **mechanical_blocks(entry, fields, text, reach),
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
