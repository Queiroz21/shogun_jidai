"""Gera wiki-nomes.js: o nome japonês (rōmaji) de cada jutsu do acervo, para a busca achar "Gatsuga" em "Presa Sobre Presa".

Lê o campo Romaji da página de origem na Naruto Wiki em português, com o mesmo cache de gerar-jutsus-clas.py.
Uso: python3 tools/clas/gerar-nomes-japoneses.py [pasta-de-cache]
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("jutsus_clas", Path(__file__).with_name("gerar-jutsus-clas.py"))
fonte = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fonte)


def romaji(texto):
    campo = re.search(r"^\|\s*Romaji\s*=[ \t]*(.*?)(?=\n\s*\||\n?\}\}\s*$|\n\}\})", texto or "", re.S | re.M)
    if not campo:
        return ""
    valor = re.sub(r"<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>", "", campo[1], flags=re.S)
    valor = re.sub(r"\{\{[^{}]*\}\}", "", valor)
    valor = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]", r"\1", valor)
    valor = re.sub(r"<[^>]+>|'{2,}", "", re.split(r"<br\s*/?>", valor)[0])
    valor = re.sub(r"\s+", " ", valor).strip(" ,;")
    return valor if re.search(r"[A-Za-z]", valor) else ""


def main():
    cache = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "backups" / "naruto-wiki"
    cache.mkdir(parents=True, exist_ok=True)
    codigo = (ROOT / "wiki-acervo.js").read_text(encoding="utf-8")
    acervo = json.JSONDecoder().raw_decode(codigo[codigo.index("["):])[0]
    paginas = fonte.baixar(sorted({fonte.titulo(j["source"]) for j in acervo}),
                           {"prop": "revisions", "rvprop": "content", "rvslots": "main"}, cache / "nomes.json")
    nomes = {}
    for jutsu in acervo:
        nome = romaji((paginas.get(fonte.titulo(jutsu["source"])) or {}).get("text"))
        if nome:
            nomes[jutsu["id"]] = nome
    (ROOT / "wiki-nomes.js").write_text(
        "// Gerado por tools/clas/gerar-nomes-japoneses.py. Não editar à mão. Nome japonês de cada jutsu do acervo.\n"
        f"const jutsuNomes = {json.dumps(nomes, ensure_ascii=False, separators=(',', ':'))};\n", encoding="utf-8")
    print(f"wiki-nomes.js: {len(nomes)} de {len(acervo)} jutsus com nome japonês")


if __name__ == "__main__":
    main()
