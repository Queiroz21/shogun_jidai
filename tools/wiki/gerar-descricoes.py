"""Gera data/jutsus-descricoes/<grupo>.json: descrição completa dos jutsus cujo resumo a planilha da PEIC
cortou em 300 letras. O site troca o texto cortado pelo completo ao montar a Ficha 360° (wiki-ranks.js).

A fonte é a abertura da página de cada jutsu na Naruto Wiki em português.
Uso: python3 tools/wiki/gerar-descricoes.py [pasta-de-cache]
"""
import html
import importlib.util
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("jutsus_clas", ROOT / "tools/clas/gerar-jutsus-clas.py")
fonte = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fonte)

LIMITE = 300  # onde a planilha cortou
GRUPOS = 32   # o mesmo número de descricaoCompleta, em jutsu-360.js


def sem_ficha_tecnica(texto):
    inicio = re.search(r"\{\{\s*Jutsu\s*[\n|]", texto)
    if not inicio:
        return texto
    nivel, i = 0, inicio.start()
    while i < len(texto):
        par = texto[i:i + 2]
        if par in ("{{", "}}"):
            nivel, i = nivel + (1 if par == "{{" else -1), i + 2
            if not nivel:
                break
        else:
            i += 1
    return texto[:inicio.start()] + "\n" + texto[i:]


def predefinicao(achado):
    nome, *partes = [p.strip() for p in achado[1].split("|")]
    if nome.lower() == "tradução":
        return partes[0]
    if nome.lower() == "w":
        return partes[-1]
    return ""


def abertura(texto):
    texto = re.sub(r"<!--.*?-->|<ref[^>]*/>|<ref.*?</ref>|<gallery.*?</gallery>|^\{\|.*?^\|\}", "", texto, flags=re.S | re.M)
    texto = re.split(r"\n==", sem_ficha_tecnica(texto))[0]
    texto = re.sub(r"\[\[(?:Arquivo|Ficheiro|Imagem|File|Image|Categoria|[a-z]{2,3}(?:-[a-z]+)?):(?:[^\[\]]|\[\[[^\]]*\]\])*\]\]", "", texto, flags=re.I)
    texto = re.sub(r"\[\[:?(?:[^\]|]*\|)?([^\]|]*)\]\]", r"\1", texto)
    texto = re.sub(r"\[https?://\S+\s+([^\]]+)\]", r"\1", texto)
    while re.search(r"\{\{[^{}]*\}\}", texto):
        texto = re.sub(r"\{\{([^{}]*)\}\}", predefinicao, texto)
    texto = re.sub(r"<br\s*/?>", " ", texto)
    texto = html.unescape(re.sub(r"<[^>]+>|'{2,}", "", texto))
    texto = re.sub(r"^[*#:;]+\s*", "", texto, flags=re.M)
    return re.sub(r"\s+([,.;:!?)])", r"\1", re.sub(r"\s+", " ", texto)).strip()


def grupo(jutsu):
    return sum(map(ord, jutsu)) % GRUPOS


def main():
    cache = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "backups" / "naruto-wiki"
    cache.mkdir(parents=True, exist_ok=True)

    def artigos(nome):
        texto = (ROOT / nome).read_text(encoding="utf-8")
        return json.JSONDecoder().raw_decode(texto[texto.index("["):])[0]

    titulos = {j["id"]: fonte.titulo(j["source"]) for j in artigos("wiki-acervo.js")}
    for nome in ("wiki-fuinjutsu.js", "wiki-kekkai.js"):
        titulos.update({a["id"]: fonte.TITULOS.get(a["id"], a["name"]) for a in artigos(nome)})
    titulos["parede-de-agua"] = fonte.TITULOS["parede-de-agua"]
    titulos.pop("formacao-da-parede-de-agua", None)  # entra na Wiki como parede-de-agua

    paginas = fonte.baixar(sorted(set(titulos.values())), {"prop": "revisions", "rvprop": "content", "rvslots": "main"}, cache / "jutsus.json")
    grupos = [{} for _ in range(GRUPOS)]
    for jutsu, titulo in sorted(titulos.items()):
        texto = abertura((paginas.get(titulo) or {}).get("text") or "")
        if len(texto) > LIMITE - 20:  # folga: a limpeza do texto muda algumas letras
            grupos[grupo(jutsu)][jutsu] = texto
    destino = ROOT / "data/jutsus-descricoes"
    shutil.rmtree(destino, ignore_errors=True)
    destino.mkdir()
    for numero, textos in enumerate(grupos):
        (destino / f"{numero}.json").write_text(json.dumps(textos, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"{sum(map(len, grupos))} descrições completas de {len(titulos)} jutsus")


if __name__ == "__main__":
    main()
