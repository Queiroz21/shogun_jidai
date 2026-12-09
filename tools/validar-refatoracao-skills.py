"""Valida e renderiza propostas de texto de Skills sem alterar o Firebase."""

import argparse
import json
from pathlib import Path
import runpy


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("snapshot", type=Path)
    parser.add_argument("proposal", type=Path)
    parser.add_argument("report", type=Path)
    args = parser.parse_args()
    unpack = runpy.run_path(str(Path(__file__).with_name("audit-skill-specializations.py")))["unpack"]
    snapshot = json.loads(args.snapshot.read_text(encoding="utf-8"))
    nodes = {node["id"]: node for node in unpack(snapshot["fields"].get("Skills") or snapshot["fields"]["skills"])}
    proposal = json.loads(args.proposal.read_text(encoding="utf-8"))
    if proposal["snapshot"] != snapshot["updateTime"]:
        parser.error("o snapshot da proposta não corresponde ao snapshot lido")
    ids = [item["id"] for item in proposal["skills"]]
    if len(ids) != len(set(ids)):
        parser.error("IDs duplicados na proposta")
    for item in proposal["skills"]:
        key = item["id"]
        if key not in nodes or nodes[key].get("max") != 5:
            parser.error(f"{key}: ID ausente ou máximo diferente de 5")
        if len(item["stages"]) != 5 or any(not isinstance(s, str) or not s.strip() or "\n" in s for s in item["stages"]):
            parser.error(f"{key}: são necessárias cinco frases de estágio não vazias e de uma linha")

    lines = [
        "# Refatoração da árvore de Skills · lote 01",
        "",
        "**Estado: proposta local.** Nenhuma descrição do Firebase foi alterada. Fonte da árvore: snapshot de " + proposal["snapshot"] + ".",
        "",
        f"Este lote propõe textos para {len(ids)} Skills. O portal lê descrições no formato `lvl N → ...`; cada Skill abaixo entrega cinco linhas completas. Requisitos, IDs, pais e custo de compra permanecem os do snapshot.",
        "",
        "## Regras de escrita aplicadas",
        "",
    ]
    lines.extend(f"- {principle}" for principle in proposal["principios"])
    lines += ["", "## Textos propostos", ""]
    for item in proposal["skills"]:
        node = nodes[item["id"]]
        lines += [
            f"### {node['name']} · `{item['id']}`",
            "",
            f"**Função:** {item['eixo']}. **Nota de revisão:** {item['observacao']}",
            "",
            "**Texto anterior:**",
            "",
            "> " + str(node.get("desc") or "(vazio)").replace("\n", "  \n> "),
            "",
            "**Texto proposto para o portal:**",
            "",
            "```text",
        ]
        lines.extend(f"lvl {stage} → {description}" for stage, description in enumerate(item["stages"], 1))
        lines += ["```", ""]
    lines += [
        "## Testes de Skill isolada antes de publicar",
        "",
        "1. **Selos:** seis selos com Distribuição 5 viram um; dois selos também terminam com um. A ação não muda. Palma e uma mão seguem permissões específicas.",
        "2. **Canalização:** Micro 3 alcança aplicação direta a 6 m. Um projétil usa alcance próprio; Fluida 3 sustenta durante até duas casas do único movimento comum da rodada.",
        "3. **Tanque:** Maykon tem 258 HP. Contra 32 HP físicos, guarda válida com Defesa Básica 5 e Resistência Corporal 5 deixa 22 HP recebidos e 236 HP finais. Resistência de Aço 5 compara 22 com limiar 25: conserva postura por dano, mas recebe HP. Sem guarda válida, recebe 27 HP e pode ser interrompido.",
        "4. **Pele de Chakra:** ativação 8 CH, manutenção 4 CH, mitigação de 6 HP no estágio 5 durante concentração. Confirmar acumulação e ordem com outras defesas antes de publicar.",
        "5. **Elementos:** Katon, Fūton e Suiton 5 de Maykon dão proficiência 5 no desempate de controle apropriado; não alteram seus 128 CH, CTR 31 ou dano de Jutsu.",
        "6. **Medicina:** Primeiros Socorros 3 pode estancar sangramento externo com material e ação. Cirurgião de Humanos 5 pode operar em condições apropriadas; nenhuma dessas compras recupera HP instantaneamente por si só.",
        "7. **Movimento:** Jogo de Pés 5 aumenta em cinco casas o limite do trajeto comum, mas não cria um segundo trajeto ou resposta. A velocidade base precisa ser fixada antes de recalcular a distância total de Sora.",
        "8. **Aparo:** Aparo de Mãos Nuas disputa uma resposta contra golpe desarmado. Se vencer, produz bloqueio parcial; não causa dano de retorno. Defesa Básica só mitiga depois desse resultado.",
        "",
        "## Pendências para o lote 02",
        "",
        "- Revisar os outros 12 nós compráveis sem descrição do snapshot. Este lote propõe texto para seis dos 18.",
        "- Separar defesa, resistência e estados nos demais ramos; resolver pré-requisitos ausentes e ciclos antes de recalcular especializações.",
        "- Recalcular as simulações históricas com o orçamento vigente de 2 pontos por avanço.",
    ]
    args.report.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{len(ids)} Skills válidas; {5 * len(ids)} estágios; snapshot preservado; relatório: {args.report}")


if __name__ == "__main__":
    main()
