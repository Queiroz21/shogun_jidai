"""Gera data/clas-jutsus.json: os jutsus de referência de cada clã do RPG.

Lê o acervo (wiki-acervo.js) e, para cada jutsu, a página de origem na Naruto Wiki em português
(classificação, usuários e primeiro parágrafo). Uso: python3 tools/clas/gerar-jutsus-clas.py [pasta-de-cache]

- marca:  técnica do próprio clã: a fonte diz, ou é da linhagem do clã e um membro dele usa.
- estilo: mesma linhagem ou estilo do clã (Madeira, Gelo, marionetes...), mas usada por outra pessoa na obra.
- usados: técnica que não é do clã, mas que um membro dele usa na obra (com o nome de quem usa).
"""
import concurrent.futures as cf
import json
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
API = "https://naruto.fandom.com/pt-br/api.php"

# Nome do clã na fonte -> clã do RPG (quando a grafia é diferente).
FONTE = {
    "Hoozuki": "Hōzuki", "Hyūga": "Hyuuga", "dos Kazekage": "Sabaku", "dos Raikage": "Clã Ē",
    "de Juugo": "Juugo", "Hōki": "Houki", "Hōzuki": "Hōzuki", "de Hanzou": "Hattori",
}
# Personagens sem categoria de clã na fonte.
PERSONAGENS = {
    "Guren": "Guren", "Guren (prisioneiro)": "Guren", "Kidoumaru": "Kidomaru", "Sakon": "Sakon",
    "Ukon": "Sakon", "Sakon e Ukon": "Sakon", "Kujaku": "Hoshi", "Sumaru": "Hoshi", "Natsuhi": "Hoshi",
    "Akahoshi": "Hoshi", "Terceiro Hoshikage": "Hoshi", "Buntan Kurosuki": "Kurosuki",
    "Genshō Ryūdōin": "Ryuudoin", "Jakō Ryūdōin": "Ryuudoin", "Monzaemon Chikamatsu": "Chikamatsu",
    "Ibiki Morino": "Morino", "Idate Morino": "Morino", "Mei Terumii": "Terumi", "Mei Terumi": "Terumi",
    "Quinto Mizukage": "Terumi", "Sakura Haruno": "Haruno",
    # Entraram na família por casamento, ou só têm um nome parecido com o do clã.
    "Karui": None, "Sai": None, "Kurenai Yuuhi": None, "Ranmaru": None, "Temari": "Sabaku", "Sakura": "Haruno",
    "Dez-Caudas de Kaguya": None,
}
LINHAGEM = {"Kekkei Genkai", "Hiden"}
# Nome da técnica que, na mão de um membro do clã, mostra que ela é do clã.
NOMES = {
    "Aburame": r"inset|mushi", "Akimichi": r"tamanho|expans|bala humana|tanque|borboleta",
    "Hoshi": r"kujaku|pavao", "Hoshigaki": r"tubar|samehada", "Hōzuki": r"hidrat",
    "Hyuuga": r"byakugan", "Shimura": r"vacuo",
    "Inuzuka": r"imitacao|canin|presa|lobo|\bcao\b|\bcaes\b|besta humana", "Kaguya": r"danca d|osso",
    "Kamizuru": r"abelha|colmeia|ferr", "Kidomaru": r"aranha|teia|aracni", "Nara": r"sombra",
    "Yamanaka": r"mente",
}
# Poderes que não são do clã de quem usa (Rinnegan, Jougan...).
ALHEIO = re.compile(r"rinnegan|jougan|tenseigan|seis caminhos|karma|nove-caudas|bijuu", re.I)
# A classificação automática erra nestes (conferido à mão na fonte).
FORA = {
    ("Kurosuki", "Doujutsu de Ranmaru"), ("Kurosuki", "Genjutsu: Fantasmas de Chakra"),
    ("Sarutobi", "Técnica das Forças Aliadas Shinobi"), ("Aburame", "Técnica das Forças Aliadas Shinobi"),
    ("Uzumaki", "Arte Eremita: Rasengan do Estilo Magnetismo"), ("Hoshigaki", "Estilo Terra: Deslocamento Subterrâneo"),
    ("Terumi", "Técnica das Forças Aliadas Shinobi"),
}


def sem_acento(texto):
    return "".join(c for c in unicodedata.normalize("NFD", texto) if not unicodedata.combining(c)).lower()


def chamar(params):
    dados = urllib.parse.urlencode({**params, "format": "json", "formatversion": "2"}).encode()
    for tentativa in range(4):
        try:
            pedido = urllib.request.Request(API, data=dados, headers={"User-Agent": "Mozilla/5.0 wiki-reader"})
            return json.load(urllib.request.urlopen(pedido, timeout=40))
        except OSError as erro:
            ultimo = erro
            time.sleep(2 * (tentativa + 1))
    raise ultimo


def paginas(titulos, prop):
    paginas_por_nome, nomes = {}, {t: t for t in titulos}
    params = {"action": "query", "titles": "|".join(titulos), "redirects": "1", **prop}
    while True:
        resposta = chamar(params)
        consulta = resposta["query"]
        for troca in consulta.get("normalized", []) + consulta.get("redirects", []):
            for nome in nomes:
                if nomes[nome] == troca["from"]:
                    nomes[nome] = troca["to"]
        for pagina in consulta["pages"]:
            atual = paginas_por_nome.setdefault(pagina["title"], {"cats": [], "text": None})
            atual["cats"] += [c["title"].split(":", 1)[1] for c in pagina.get("categories", [])]
            if pagina.get("revisions"):
                atual["text"] = pagina["revisions"][0]["slots"]["main"]["content"]
        if "continue" not in resposta:
            return {t: paginas_por_nome.get(nomes[t]) for t in titulos}
        params = {**params, **resposta["continue"]}


def baixar(titulos, prop, arquivo):
    if arquivo.exists():
        return json.loads(arquivo.read_text(encoding="utf-8"))
    lotes = [titulos[i:i + 50] for i in range(0, len(titulos), 50)]
    resultado = {}
    with cf.ThreadPoolExecutor(3) as executor:
        for parte in executor.map(lambda lote: paginas(lote, prop), lotes):
            resultado.update(parte)
    arquivo.write_text(json.dumps(resultado, ensure_ascii=False), encoding="utf-8")
    return resultado


def titulo(url):
    return urllib.parse.unquote(url.split("/wiki/", 1)[1]).replace("_", " ").split("#")[0]


def usuarios(texto):
    campo = re.search(r"\|\s*Usuários\s*=(.*?)(?=\n\s*\||\n?\}\}\s*\n|\n\n|$)", texto, re.S)
    if not campo:
        return []
    links = [x.split("|")[0].split("#")[0].strip() for x in re.findall(r"\[\[([^\]]+)\]\]", campo[1])]
    return list(dict.fromkeys(x for x in links if x and ":" not in x))


def abertura(texto):
    """Primeiro parágrafo do artigo, depois da ficha técnica."""
    corpo = texto.split("\n== ")[0]
    trecho = re.search(r"^[^|{\n\[]*'''.*$", corpo, re.M)
    return trecho[0] if trecho else ""


def main():
    cache = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "backups" / "naruto-wiki"
    cache.mkdir(parents=True, exist_ok=True)
    fonte = (ROOT / "wiki-acervo.js").read_text(encoding="utf-8")
    acervo = json.JSONDecoder().raw_decode(fonte[fonte.index("["):])[0]
    clas = [c["id"] for c in json.loads((ROOT / "data/clas.json").read_text(encoding="utf-8"))["clas"]]

    textos = baixar(sorted({titulo(j["source"]) for j in acervo}),
                    {"prop": "revisions", "rvprop": "content", "rvslots": "main"}, cache / "jutsus.json")
    nomes = sorted({u for p in textos.values() if p and p["text"] for u in usuarios(p["text"])})
    fichas = baixar(nomes, {"prop": "categories", "cllimit": "500"}, cache / "usuarios.json")

    por_chave = {sem_acento(c): c for c in clas}

    def cla_da_fonte(nome):
        nome = re.sub(r"^(?:clã|família)\s+", "", nome.strip(), flags=re.I)
        return FONTE.get(nome) or por_chave.get(sem_acento(nome))

    def cla_do_personagem(nome):
        if nome in PERSONAGENS:
            return PERSONAGENS[nome]
        # O sobrenome vem antes da categoria: quem entrou no clã por casamento fica no de nascença.
        partes = nome.split(" (")[0].split()
        if len(partes) > 1 and cla_da_fonte(partes[-1]):
            return cla_da_fonte(partes[-1])
        for categoria in (fichas.get(nome) or {"cats": []})["cats"]:
            if re.match(r"(?:Clã|Família) ", categoria) and cla_da_fonte(categoria):
                return cla_da_fonte(categoria)
        return None

    def linhagem(jutsu, donos):
        """Estilos e linhagens que definem um clã do RPG."""
        tipos = set(jutsu["elements"]) | set(jutsu["styles"])
        nome = sem_acento(" ".join([jutsu["name"], jutsu["japanese"], *jutsu["aliases"]]))
        achados = set()
        if "Madeira" in tipos: achados.add("Senju")
        if "Gelo" in tipos: achados.add("Yuki")
        if "Cristal" in tipos: achados.add("Guren")
        if "Punho Suave" in tipos: achados.add("Hyuuga")
        if "Kugutsujutsu" in tipos: achados.add("Chikamatsu")
        if tipos & {"Fusão / Lava", "Dissolução", "Ebulição / Vapor"}: achados.add("Terumi")
        if tipos & {"Areia", "Magnetismo"} and "Sabaku" in donos: achados.add("Sabaku")
        if re.search(r"sharingan|susanoo|amaterasu|tsukuyomi|izanagi|izanami|kotoamatsukami|kamui", nome): achados.add("Uchiha")
        achados |= {cla for cla, padrao in NOMES.items() if cla in donos and re.search(padrao, nome)}
        return achados

    por_categoria = {p: cla_do_personagem(p) for p in nomes if p not in PERSONAGENS and cla_do_personagem(p)
                     and not cla_da_fonte(p.split(" (")[0].split()[-1])}
    print("clã só pela categoria (conferir casamentos):", por_categoria)
    marca, estilo, usados = defaultdict(set), defaultdict(set), defaultdict(dict)
    sem_pagina = 0
    for jutsu in acervo:
        pagina = textos.get(titulo(jutsu["source"]))
        texto = (pagina or {}).get("text") or ""
        sem_pagina += not texto
        quem = defaultdict(list)
        lista = usuarios(texto)
        for personagem in lista:
            cla = cla_do_personagem(personagem)
            if cla and personagem.split(" (")[0] not in quem[cla]:
                quem[cla].append(personagem.split(" (")[0])
        ficha = texto.split("\n== ")[0]
        citados = re.findall(r"\{\{Ícone\|((?:Clã|Família) [^}|]*)", ficha)
        frase = abertura(texto)
        citados += re.findall(r"(?:técnica|jutsu|kekkei genkai|hiden|marca|arte|estilo)[^.\[]{0,60}\[\[((?:clã|família) [^\]|#]+)", frase, re.I)
        donos = {cla_da_fonte(c) for c in citados} - {None}
        mesma = linhagem(jutsu, quem)
        donos |= mesma & set(quem)
        mesma -= donos
        if not donos and not mesma and not ALHEIO.search(jutsu["name"] + ficha + frase) and set(jutsu["styles"]) & LINHAGEM and len(quem) == 1 \
                and sum(map(len, quem.values())) == len(lista):
            donos = set(quem)
        donos = {c for c in donos if (c, jutsu["name"]) not in FORA}
        mesma = {c for c in mesma if (c, jutsu["name"]) not in FORA}
        for cla in donos:
            marca[cla].add(jutsu["id"])
        for cla in mesma:
            estilo[cla].add(jutsu["id"])
        if "Jutsu Básico" in jutsu["styles"] or len(quem) > 3:
            continue  # técnica comum a muitos clãs não serve de referência
        for cla, personagens in quem.items():
            if not donos and not mesma:
                usados[cla][jutsu["id"]] = personagens

    ordem = {j["id"]: sem_acento(j["name"]) for j in acervo}
    saida = {}
    for cla in clas:
        if marca[cla] or estilo[cla] or usados[cla]:
            saida[cla] = {
                "marca": sorted(marca[cla], key=ordem.get),
                "estilo": sorted(estilo[cla], key=ordem.get),
                "usados": [[i, usados[cla][i]] for i in sorted(usados[cla], key=ordem.get)],
            }
        print(f"{cla:14} marca {len(marca[cla]):3}  estilo {len(estilo[cla]):3}  usados {len(usados[cla]):3}")
    print("jutsus sem página na fonte:", sem_pagina)
    citados = {i for c in saida.values() for i in [*c["marca"], *c["estilo"], *(u[0] for u in c["usados"])]}
    jutsus = {j["id"]: [j["name"], ", ".join(j["elements"])] for j in acervo if j["id"] in citados}
    destino = ROOT / "data/clas-jutsus.json"
    destino.write_text(json.dumps({"fonte": "https://naruto.fandom.com/pt-br", "jutsus": jutsus, "clas": saida},
                                  ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
