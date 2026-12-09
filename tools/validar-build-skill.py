"""Confere orçamento e pré-requisitos de uma build de teste contra um snapshot de Skills."""

import argparse
import json
from pathlib import Path
import runpy


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("build", type=Path)
    args = parser.parse_args()
    unpack = runpy.run_path(str(Path(__file__).with_name("audit-skill-specializations.py")))["unpack"]
    raw = json.loads(args.snapshot.read_text(encoding="utf-8"))
    nodes = {node["id"]: node for node in unpack(raw["fields"].get("Skills") or raw["fields"]["skills"])}
    build = json.loads(args.build.read_text(encoding="utf-8"))
    levels = build["skills"]
    budget = 2 * (build["nivel"] - 1)
    errors = []

    for key, stage in levels.items():
        if key not in nodes:
            errors.append(f"{key}: ID ausente")
            continue
        node = nodes[key]
        if not isinstance(stage, int) or not 1 <= stage <= node["max"]:
            errors.append(f"{key}: estágio {stage} fora de 1–{node['max']}")
        for req in node.get("requires") or []:
            required = req.get("lvl", req.get("level", 1))
            if req.get("type", "skill") == "skill" and levels.get(req.get("id"), 0) < required:
                errors.append(f"{key}: precisa de {req.get('id')} {required}")

    total = sum(stage for stage in levels.values() if isinstance(stage, int))
    if total > budget:
        errors.append(f"orçamento excedido: {total} > {budget}")
    print(f"{build['personagem']}: nível {build['nivel']}; {len(levels)} Skills; {total}/{budget} pontos; {budget-total} livres")
    if errors:
        for error in errors:
            print("ERRO:", error)
        raise SystemExit(1)
    print("Pré-requisitos de Skill conferidos no snapshot.")


if __name__ == "__main__":
    main()
