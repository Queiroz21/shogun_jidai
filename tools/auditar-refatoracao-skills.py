"""Gera inventário de qualidade das Skills a partir de um snapshot do Firestore."""

import argparse
from collections import Counter, defaultdict
import json
from pathlib import Path
import re
import runpy


STAGE_LINE = re.compile(r"^lvl\s+([1-5])\s*→\s*\S", re.IGNORECASE)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("report", type=Path)
    args = parser.parse_args()
    unpack = runpy.run_path(str(Path(__file__).with_name("audit-skill-specializations.py")))["unpack"]
    snapshot = json.loads(args.snapshot.read_text(encoding="utf-8"))
    skills = unpack(snapshot["fields"].get("Skills") or snapshot["fields"]["skills"])
    nodes = {skill["id"]: skill for skill in skills}
    buyable = [skill for skill in skills if skill.get("max", 0) > 0]

    def root(skill):
        key = skill["id"]
        seen = set()
        while key in nodes and key not in seen:
            seen.add(key)
            parent = nodes[key].get("parent")
            if not parent or parent not in nodes:
                return nodes[key]["name"]
            key = parent
        return "Ciclo estrutural"

    def first_branch(skill):
        key = skill["id"]
        seen = set()
        while key in nodes and key not in seen:
            seen.add(key)
            parent = nodes[key].get("parent")
            if not parent or parent not in nodes or not nodes[parent].get("parent"):
                return nodes[key]["name"]
            key = parent
        return "Ciclo estrutural"

    rows = []
    branch_counts = defaultdict(Counter)
    first_branch_counts = defaultdict(Counter)
    issue_counts = Counter()
    for skill in sorted(buyable, key=lambda item: (root(item).casefold(), item["name"].casefold())):
        desc = str(skill.get("desc") or "")
        stages = [int(match.group(1)) for line in desc.splitlines() if (match := STAGE_LINE.match(line.strip()))]
        issues = []
        if not desc.strip():
            issues.append("sem descrição")
        elif stages != [1, 2, 3, 4, 5]:
            issues.append(f"estágios explícitos {len(stages)}/5")
        if "%" in desc:
            issues.append("percentual a conferir")
        if re.search(r"\b1/[2345]\b", desc):
            issues.append("fração de custo/efeito a conferir")
        if re.search(r"\b(?:jutsu|jutsus|técnica|técnicas)\b", desc, re.IGNORECASE):
            issues.append("acoplamento com técnica")
        if re.search(r"\b(?:indesvi[aá]ve(?:l|is)|indisvi[aá]ve(?:l|is)|inesquiv[aá]ve(?:l|is)|inevit[aá]ve(?:l|is)|impossível de esquivar)\b", desc, re.IGNORECASE):
            issues.append("efeito absoluto")
        for req in skill.get("requires") or []:
            if req.get("type", "skill") == "skill" and req.get("id") not in nodes:
                issues.append(f"requisito ausente: {req.get('id')}")
            if req.get("id") == skill["id"]:
                issues.append("auto-requisito")
        category = root(skill)
        branch_name = first_branch(skill)
        branch_counts[category]["total"] += 1
        branch_counts[category]["sem estágio completo"] += stages != [1, 2, 3, 4, 5]
        branch_counts[category]["sem descrição"] += not desc.strip()
        first_branch_counts[(category, branch_name)]["total"] += 1
        first_branch_counts[(category, branch_name)]["sem estágio completo"] += stages != [1, 2, 3, 4, 5]
        first_branch_counts[(category, branch_name)]["sem descrição"] += not desc.strip()
        for issue in issues:
            issue_counts[issue] += 1
        rows.append((category, skill["name"], skill["id"], skill.get("parent", ""), ", ".join(issues) or "formato explícito"))

    lines = [
        "# Auditoria para refatoração da árvore de Skills",
        "",
        f"Fonte: snapshot de `game_data/skills_v1` em {snapshot['updateTime']}. Leitura local; nenhuma mudança no Firebase.",
        "",
        f"- {len(skills)} nós totais; {len(buyable)} compráveis.",
        f"- {issue_counts['sem descrição']} compráveis sem descrição; {sum(c['sem estágio completo'] for c in branch_counts.values())} sem as cinco linhas `lvl N →` completas.",
        f"- {issue_counts['percentual a conferir']} usam percentual; {issue_counts['fração de custo/efeito a conferir']} usam fração; {issue_counts['acoplamento com técnica']} mencionam técnica/Jutsu; {issue_counts['efeito absoluto']} apresentam termo absoluto de evasão.",
        "- As flags são triagem de texto, não decisão de balanceamento. Uma Skill pode aparecer em várias contagens.",
        "",
        "## Por árvore",
        "",
        "| Árvore | Compráveis | Sem cinco estágios explícitos | Sem descrição |",
        "|---|---:|---:|---:|",
    ]
    for category, counts in sorted(branch_counts.items(), key=lambda item: item[0].casefold()):
        lines.append(f"| {category} | {counts['total']} | {counts['sem estágio completo']} | {counts['sem descrição']} |")
    lines += [
        "",
        "## Ramos logo abaixo das árvores",
        "",
        "Cada Skill é contada no primeiro galho que a contém; a tabela ajuda a escolher a ordem de refatoração no mapa navegável.",
        "",
        "| Árvore | Primeiro ramo | Compráveis | Sem cinco estágios explícitos | Sem descrição |",
        "|---|---|---:|---:|---:|",
    ]
    for (category, branch), counts in sorted(first_branch_counts.items(), key=lambda item: (item[0][0].casefold(), item[0][1].casefold())):
        lines.append(f"| {category} | {branch} | {counts['total']} | {counts['sem estágio completo']} | {counts['sem descrição']} |")
    lines += [
        "",
        "## Inventário de triagem",
        "",
        "| Árvore | Skill | ID | Pai | Pontos de revisão |",
        "|---|---|---|---|---|",
    ]
    for row in rows:
        lines.append("| " + " | ".join(str(value).replace("|", "/").replace("\n", " ") for value in row) + " |")
    args.report.write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
