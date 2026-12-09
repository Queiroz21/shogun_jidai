"""Audit the current Skill tree using a read-only Firestore document snapshot."""

import argparse
from collections import Counter, defaultdict
from functools import lru_cache
from itertools import combinations
import json
from pathlib import Path


def unpack(value):
    kind, data = next(iter(value.items()))
    if kind == "mapValue":
        return {key: unpack(item) for key, item in data.get("fields", {}).items()}
    if kind == "arrayValue":
        return [unpack(item) for item in data.get("values", [])]
    return int(data) if kind == "integerValue" else data


def table(lines, headings, rows):
    def add(values):
        lines.append("| " + " | ".join(str(value).replace("|", "\\|").replace("`", "\\`").replace("\n", " ") for value in values) + " |")
    add(headings)
    add(["---"] * len(headings))
    for values in rows:
        add(values)
    lines.append("")


def audit(snapshot, budget=198, level=100):
    skills = unpack(snapshot["fields"].get("Skills") or snapshot["fields"]["skills"])
    nodes = {skill["id"]: skill for skill in skills}
    if len(nodes) != len(skills):
        raise ValueError("IDs duplicados na árvore.")
    children = defaultdict(list)
    for node in skills:
        children[node.get("parent")].append(node["id"])

    @lru_cache(maxsize=None)
    def subtree(key):
        return (key, *(item for child in children[key] for item in subtree(child)))

    @lru_cache(maxsize=None)
    def eye(key):
        parent = nodes[key].get("parent")
        return key if parent == "doujutsu" else eye(parent) if parent in nodes else ""

    def evaluate(targets, aliases=None):
        aliases = aliases or {}
        levels, access, unsupported, errors = {}, set(), set(), set()

        def visit(key, stage, stack):
            key = aliases.get(key, key)
            if levels.get(key, 0) >= stage:
                return
            if key in stack:
                errors.add("ciclo: " + " → ".join((*stack[stack.index(key):], key)))
                return
            if key not in nodes:
                errors.add(f"ID ausente: {key}")
                return
            node = nodes[key]
            if stage > node["max"]:
                errors.add(f"{key} exige estágio {stage}, máximo {node['max']}")
                return
            if eye(key):
                access.add(eye(key))
            requirements = node.get("requires") or []
            if requirements and "all" in requirements[0]:
                if len(requirements) != 1:
                    raise ValueError(f"{key}: há alternativas OR; o snapshot precisa de um resolvedor de alternativas.")
                requirements = requirements[0]["all"]
            for req in requirements:
                kind = req.get("type", "skill")
                required = req.get("level", req.get("lvl", 1))
                if kind == "skill":
                    visit(req["id"], required, (*stack, key))
                elif kind == "playerLevel":
                    if required > level:
                        errors.add(f"personagem precisa estar no nível {required}")
                elif kind in {"doujutsu", "clan", "element", "jinchuriki"}:
                    access.add(f"{kind}={req.get('value')}")
                else:
                    unsupported.add(f"{kind}={req.get('value')}")
            levels[key] = stage

        for key in dict.fromkeys(targets):
            if nodes[key]["max"]:
                visit(key, nodes[key]["max"], ())
        return sum(levels.values()), sorted(access), sorted(unsupported), sorted(errors)

    def status(result, empty=False):
        cost, access, unsupported, errors = result
        if empty:
            return "Sem estágios compráveis"
        if errors:
            return "Travado · " + "; ".join(errors)
        labels = [f"Sobram {budget - cost}" if cost <= budget else f"Faltam {cost - budget}"]
        if access:
            labels.append("exige " + ", ".join(access))
        if unsupported:
            labels.append("condição registrada que a compra atual não verifica: " + ", ".join(unsupported))
        return " · ".join(labels)

    def label(key):
        return "Mestre da Medicina" if key == "Mestre da Medicina" else nodes[key]["name"].strip()

    roots = list(children[None])
    anchors = [key for root in roots for key in children[root]]
    anchors += children["elemental"] + children["pesquisa_basica"]
    anchors = sorted(set(anchors), key=label)
    standalone = {key: evaluate([key]) for key in nodes}
    complete = {key: evaluate(subtree(key)) for key in nodes}
    lines = [
        f"# Simulação integral da árvore de Skills · nível {level}",
        "",
        f"Snapshot de game_data/skills_v1: {snapshot['updateTime']}. Orçamento: **{budget} pontos de Skill** no nível {level}" + (", conforme zero na criação e 2 por avanço." if budget == 2 * (level - 1) else ", como hipótese alternativa de orçamento.") + f" A progressão de atributos é separada: 100 iniciais e 8 por avanço, ou {100 + (level - 1) * 8} no nível {level}.",
        "",
        "Um estágio custa 1 ponto. O teste segue o campo de requisitos usado na compra e usa a posição na árvore para delimitar o ramo. Nó-guia com máximo zero não custa pontos. Para um ramo completo, entram todos os estágios compráveis do ramo e os requisitos externos alcançáveis. Acesso a dōjutsu é uma condição da ficha, conforme a visibilidade do portal. A soma não mede dano, cura ou eficácia em mesa.",
        "",
        "## Cobertura",
        "",
        f"- {len(nodes)} nós. {sum(node['max'] > 0 for node in skills)} compráveis.",
        f"- {sum(bool(standalone[key][3]) for key in nodes)} compras máximas travadas por pré-requisito.",
        f"- {sum(bool(complete[key][3]) for key in nodes)} ramificações com pelo menos uma compra travada.",
        "",
        "## Famílias e ramos principais",
        "",
    ]

    def branch_rows(keys):
        for key in keys:
            targets = subtree(key)
            count = sum(nodes[item]["max"] > 0 for item in targets)
            raw = sum(nodes[item]["max"] for item in targets)
            result = complete[key]
            yield label(key), key, count, raw, "—" if result[3] or not count else result[0], status(result, not count)

    table(lines, ["Ramo", "ID", "Compráveis", "Estágios dentro do ramo", "Custo completo", "Resultado"], branch_rows([*roots, *anchors]))

    cases = {
        "Médico humano · Primeiros Socorros, Medicina Intermediária e Cirurgião de Humanos": ("primeiros_socorros", "medicina_intermediaria", "cirurgiao_humanos"),
        "Medicina de campo completa · Primeiros Socorros e descendentes": subtree("primeiros_socorros"),
        "Médico de Chakra · Regeneração Avançada e descendentes": subtree("regeneracao_avancada"),
        "Médico de Chakra · Mestre da Medicina no cadastro atual": ("Mestre da Medicina",),
        "Full físico · todos os estágios compráveis": subtree("fisico"),
        "Lutador · Ofensiva e Resistência Corporal completas": (*subtree("movimentacao_ofensiva"), *subtree("resistencia_corporal")),
        "Lutador · Ofensiva e Bukijutsu completos": (*subtree("movimentacao_ofensiva"), *subtree("bukijutsu")),
        "Lutador · Ofensiva completa e Defesa até onde o cadastro permite": (
            *subtree("movimentacao_ofensiva"),
            *(key for key in subtree("movimentacao_defensiva") if not standalone[key][3]),
        ),
        "Físico completo até onde o cadastro permite": tuple(key for key in subtree("fisico") if not standalone[key][3]),
        "Sharingan · Mangekyō Eterno no máximo": ("mangekyou_sharingan_eterno",),
        "Byakugan · Byakugan Masterizado no máximo": ("byakugan_masterizado",),
        "Byakugan · Fechamento de Tenketsu Avançado no máximo": ("fechamento_de_tenketsu_avancado",),
        "Médico e lutador · medicina de campo e ofensiva completas": (*subtree("primeiros_socorros"), *subtree("movimentacao_ofensiva")),
        "Médico e dōjutsu · medicina de campo e Byakugan completo": (*subtree("primeiros_socorros"), *subtree("byakugan")),
        "Ocular e físico · Sharingan completo e ofensiva completa": (*subtree("sharingan"), *subtree("movimentacao_ofensiva")),
        "Ocular e físico · Mangekyō Eterno e ofensiva completa": ("mangekyou_sharingan_eterno", *subtree("movimentacao_ofensiva")),
        "Ocular e físico · Tenketsu Avançado e ofensiva completa": ("fechamento_de_tenketsu_avancado", *subtree("movimentacao_ofensiva")),
        "Carreira e dōjutsu · Byakugan, medicina de campo e Forja completas": (
            *subtree("byakugan"), *subtree("primeiros_socorros"), *subtree("forja")),
        "Três ramos · Akagan, medicina de campo e Forja completas": (
            *subtree("akagan"), *subtree("primeiros_socorros"), *subtree("forja")),
    }
    lines += ["## Personagens de referência", ""]
    case_rows = []
    for title, targets in cases.items():
        result = evaluate(targets)
        case_rows.append((title, "—" if result[3] else result[0], status(result)))
    repaired = evaluate(subtree("regeneracao_avancada"), {"mestre_de_medicina": "Mestre da Medicina"})
    case_rows.append(("Contraprova médica com alias de Mestre da Medicina corrigido na simulação", "—" if repaired[3] else repaired[0], status(repaired)))
    table(lines, ["Perfil", "Pontos", "Resultado"], case_rows)

    active = [key for key in anchors if complete[key][0] and not complete[key][3]]
    branches = {key: set(subtree(key)) for key in active}
    tests = {}
    for size in (2, 3):
        for bundle in combinations(active, size):
            if any(branches[first] & branches[second] for first, second in combinations(bundle, 2)):
                continue
            tests[bundle] = evaluate(item for key in bundle for item in subtree(key))
    lines += [
        "## Combinações de ramos",
        "",
        "Foram cruzadas todas as duplas e trincas de ramos principais com estágios e compra válida. Ramos que se contêm não entram no mesmo pacote. Pré-requisitos compartilhados só são pagos uma vez. Pacotes com vários dōjutsu mostram os acessos exigidos, sem presumir que a ficha pode acumulá-los.",
        "",
    ]
    for size in (2, 3):
        group = [result for bundle, result in tests.items() if len(bundle) == size]
        fits = [result for result in group if result[0] <= budget and not result[3]]
        counts = Counter("sem acesso especial" if not result[1] else "com acesso condicional" for result in fits)
        lines.append(f"- {size} ramos: {len(group)} pacotes. {len(fits)} cabem ({counts['sem acesso especial']} sem acesso especial e {counts['com acesso condicional']} condicionais).")
    lines += ["", f"### Pacotes que cabem em {budget} pontos", ""]
    table(lines, ["Ramos", "Pontos", "Resultado"], (
        (" + ".join(map(label, bundle)), cost, status((cost, access, unsupported, errors)))
        for bundle, (cost, access, unsupported, errors) in sorted(tests.items(), key=lambda item: (len(item[0]), item[1][0], item[0]))
        if cost <= budget and not errors
    ))
    lines += ["## Inventário por nó", "", "Custo da Skill no máximo inclui seus pré-requisitos. Custo do ramo inclui o subgrafo de filhos visíveis e seus pré-requisitos.", ""]
    table(lines, ["Skill", "ID", "Máximo", "Skill no máximo", "Situação da compra máxima", "Ramo completo", "Situação do ramo"], (
        (label(key), key, nodes[key]["max"], standalone[key][0] if nodes[key]["max"] and not standalone[key][3] else "—",
         status(standalone[key], not nodes[key]["max"]),
         complete[key][0] if complete[key][0] and not complete[key][3] else "—", status(complete[key], not complete[key][0] and not complete[key][3]))
        for key in sorted(nodes, key=lambda key: label(key).casefold())
    ))
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("report", type=Path)
    parser.add_argument("--level", type=int, default=100, help="Nível do personagem, de 1 a 100.")
    parser.add_argument("--budget", type=int, help="Orçamento de Skill; padrão: 2 pontos por avanço.")
    args = parser.parse_args()
    if not 1 <= args.level <= 100:
        parser.error("--level deve ficar entre 1 e 100")
    budget = args.budget if args.budget is not None else 2 * (args.level - 1)
    args.report.write_text(audit(json.loads(args.snapshot.read_text(encoding="utf-8")), budget, args.level), encoding="utf-8")
