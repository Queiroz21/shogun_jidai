"""Map the NotebookLM v5 export to published Wiki IDs without recalculating it."""

import argparse
import importlib.util
import json
import re
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

spec = importlib.util.spec_from_file_location("wiki_import", Path(__file__).with_name("import-wiki-jutsus.py"))
wiki = importlib.util.module_from_spec(spec)
spec.loader.exec_module(wiki)

ALIASES = {
    "selo-das-cem-forcas-selo-yin": "JUTSU_2206",
    "fuuinjutsu-octopus-hold-tinta-selante": "JUTSU_1383",
    "tecnica-do-selo-do-ceifeiro-da-morte-liberar": "JUTSU_2212",
    "selamento-do-poder-de-darma-sen-no-rikyuu": "JUTSU_1370",
    "parede-de-agua": "JUTSU_1161",
    "chicote-de-agua": "JUTSU_1143",
}
PILLARS = {
    "p1_complexidade": "P1 · Complexidade", "p2_alcance": "P2 · Alcance",
    "p3_impacto": "P3 · Impacto", "p4_custo": "P4 · Custo e risco",
}


def convert(source, wiki_entry):
    scores = source["peic_detalhado"]
    points = source["pontos_peic"]
    rank = re.fullmatch(r"Rank ([EDCBAS])", source["rank_peic"])
    if not rank or type(points) is not int or not 4 <= points <= 20 or any(
        type(scores[key]) is not int or not 1 <= scores[key] <= 5 for key in PILLARS
    ):
        raise ValueError(f"Pontuação inválida em {source['id']}")
    total = sum(scores[key] for key in PILLARS)
    params = source["parametros_rpg"]
    trigger = source["gatilho_aplicado"]
    source_rank = re.fullmatch(r"Rank ([EDCBAS])", source["rank_fonte"])
    return {
        "version": "5", "rank": rank[1], "points": str(points),
        "importId": source["id"], "importTrigger": trigger,
        "sourceRank": source_rank[1] if source_rank else "",
        "scoreNotice": f"O arquivo informa {points} pontos; os quatro pilares somam {total}." if total != points else "",
        "notes": [f"{label} ({scores[key]})" for key, label in PILLARS.items()],
        "identity": [
            f"Nome em português · {source['nome_portugues']}",
            f"Japonês romanizado na Wiki · {wiki_entry.get('japanese') or 'Não consta'}",
            f"Natureza · {source['elemento']}",
            f"Classificação · {source['classificacao']}",
        ],
        "activation": [
            f"Chakra de conjuração · {params['custo_chakra_conjuracao']} CH",
            f"Manutenção · {params['custo_chakra_manutencao']} CH/turno",
            f"Requisito de atributo · {params['requisito_pontos_atributo']} pontos",
        ],
        "combat": [
            f"Alcance registrado · {source.get('alcance_registrado') or 'Não consta'}",
            f"Duração padrão · {params['duracao_padrao']}",
            f"Resumo importado · {source.get('resumo_descricao') or 'Não consta'}",
        ],
        "resolution": [
            f"Defesa · {params['dificuldade_defesa']}",
            f"Recarga · {params['tempo_recarga_cooldown']} turno(s)",
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.output.resolve().is_relative_to(wiki.ROOT):
        parser.error("Grave a saída privada fora do repositório.")
    with ZipFile(args.archive) as archive:
        sources = json.loads(archive.read("jutsus_peic_v5_completo.json"))
    by_id = {record["id"]: record for record in sources}
    if len(by_id) != len(sources):
        raise ValueError("IDs duplicados no ZIP.")
    by_name = defaultdict(list)
    for record in sources:
        by_name[wiki.key(record["nome_portugues"])].append(record)
    wall, *kekkai = wiki.load_existing("wiki-kekkai.js", "kekkaiArticles")
    catalog = [
        *wiki.load_existing("wiki-acervo.js", "archiveJutsu"),
        *wiki.load_existing("wiki-fuinjutsu.js", "fuinjutsuArticles"),
        *kekkai, {**wall, "id": "parede-de-agua"},
        {"id": "chicote-de-agua", "name": "Chicote do Fluxo de Água", "japanese": "Suiton: Ryūsuiben"},
    ]
    output = {}
    used = set()
    for entry in catalog:
        alias = ALIASES.get(entry["id"])
        matches = [by_id[alias]] if alias else by_name[wiki.key(entry["name"])]
        if len(matches) != 1:
            raise ValueError(f"Correspondência não única para {entry['id']}: {len(matches)}")
        source = matches[0]
        output[entry["id"]] = convert(source, entry)
        used.add(source["id"])
    if len(output) != len(catalog):
        raise ValueError("IDs duplicados na Wiki.")
    args.output.write_text(json.dumps(output, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({"zip": len(sources), "wiki": len(output), "source_ids": len(used),
                      "outside_wiki": len(sources) - len(used),
                      "sum_mismatches": sum(bool(item["scoreNotice"]) for item in output.values())}))


if __name__ == "__main__":
    main()
