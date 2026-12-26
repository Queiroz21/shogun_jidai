"""Gera data/clas-jutsus.json (os jutsus de referência de cada clã do RPG) e wiki-origem.js
(o clã de cada jutsu e quem o usa na obra, para os artigos da Wiki).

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
# Personagens que a fonte cita com e sem o sobrenome.
MESMA_PESSOA = {
    "Konohamaru": "Konohamaru Sarutobi", "Torune": "Torune Aburame", "Moegi": "Moegi Kazamatsuri", "Udon": "Udon Ise",
    "Katasuke": "Katasuke Tōno", "Yota": "Yota Otenki", "Yagura": "Yagura Karatachi",
}
# Artigos de wiki-fuinjutsu.js, wiki-kekkai.js e wiki-artigos.js cujo nome na fonte é outro.
TITULOS = {
    "parede-de-agua": "Estilo Água: Formação da Parede de Água",
    "selo-das-cem-forcas-selo-yin": "Selo das Cem Forças",
    "fuuinjutsu-octopus-hold-tinta-selante": "Fuuinjutsu: Octopus Hold",
    "tecnica-do-selo-do-ceifeiro-da-morte-liberar": "Selo do Ceifeiro da Morte: Liberar",
    "selamento-do-poder-de-darma-sen-no-rikyuu": "Fuuinjutsu do Poder de Darma: Sen no Rikyuu",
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
    return urllib.parse.unquote(url.split("/wiki/", 1)[1]).replace("_", " ").split("#")[0].replace("\\", "")


def campo_usuarios(texto):
    """Conteúdo do campo Usuários: vai até a próxima barra ou o fim da ficha, sem invadir o texto do artigo."""
    inicio = re.search(r"\|\s*Usuários\s*=", texto)
    if not inicio:
        return ""
    nivel, i = 0, inicio.end()
    while i < len(texto):
        par = texto[i:i + 2]
        if par in ("{{", "[["):
            nivel, i = nivel + 1, i + 2
        elif par in ("}}", "]]"):
            if not nivel:
                break
            nivel, i = nivel - 1, i + 2
        elif texto[i] == "|" and not nivel:
            break
        else:
            i += 1
    return re.sub(r"<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->", "", texto[inicio.end():i], flags=re.S)


def quem_usa(texto):
    """(personagens da obra, personagens só dos jogos, é jutsu básico, quem copia com o Sharingan). Parceiros, invocações e meios ficam de fora."""
    campo = campo_usuarios(texto)
    obra, jogos, copias = [], [], []
    for parte in re.split(r"<br\s*/?>|\n|\*", campo):
        midia = re.search(r"\{\{Aparição\|([^{}]*)", parte)
        limpa = re.sub(r"<small>.*?</small>", "", parte)
        while re.search(r"\{\{[^{}]*\}\}", limpa):
            limpa = re.sub(r"\{\{[^{}]*\}\}", "", limpa)
        # Entre parênteses fora do link vêm as invocações usadas: [[Ajisai]] ([[Urso Panda]]).
        links = []
        marcada = re.sub(r"\[\[([^\]]+)\]\]", lambda m: links.append(m[1]) or f"\0{len(links) - 1}\0", limpa)
        fora = re.findall("\0(\\d+)\0", re.sub(r"\([^()]*\)", "", marcada))
        nomes = [links[int(n)].split("|")[0].split("#")[0].strip() for n in fora]
        destino = jogos if midia and midia[1].strip() == "Game" else obra
        for nome in nomes:
            pessoa = MESMA_PESSOA.get(nome, nome)
            if nome and ":" not in nome.split(" ")[0] and pessoa not in destino:
                destino.append(pessoa)
                if "{{Modo Sharingan" in parte:
                    copias.append(pessoa)
    return obra, [n for n in jogos if n not in obra], "{{Jutsu Básico" in campo, copias


def parentes(texto, campo):
    """Jutsus citados num campo da ficha técnica: derivados (variações) ou parentes (técnicas de origem)."""
    trecho = re.search(r"\|\s*" + campo + r"\s*=(.*?)(?=\n\s*\||\n\}\}|\}\}\s*\n|$)", texto, re.S)
    links = re.findall(r"\[\[([^\]]+)\]\]", trecho[1]) if trecho else []
    return [x.split("|")[0].split("#")[0].strip() for x in links]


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

    extras = {}
    for nome in ("wiki-fuinjutsu.js", "wiki-kekkai.js"):
        artigos = (ROOT / nome).read_text(encoding="utf-8")
        for artigo in json.JSONDecoder().raw_decode(artigos[artigos.index("["):])[0]:
            extras[artigo["id"]] = TITULOS.get(artigo["id"], artigo["name"])
    extras["parede-de-agua"] = TITULOS["parede-de-agua"]
    extras.pop("formacao-da-parede-de-agua", None)  # entra na Wiki como parede-de-agua

    textos = baixar(sorted({titulo(j["source"]) for j in acervo} | set(extras.values())),
                    {"prop": "revisions", "rvprop": "content", "rvslots": "main"}, cache / "jutsus.json")
    nomes = sorted({u for p in textos.values() if p and p["text"]
                    for u in [*usuarios(p["text"]), *sum(quem_usa(p["text"])[:2], [])]})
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
    citados_por_jutsu = {}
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
        citados_por_jutsu[jutsu["id"]] = citados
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
    gravar_origem(acervo, extras, textos, saida, citados_por_jutsu, cla_da_fonte, cla_do_personagem, fichas)
    citados = {i for c in saida.values() for i in [*c["marca"], *c["estilo"], *(u[0] for u in c["usados"])]}
    jutsus = {j["id"]: [j["name"], ", ".join(j["elements"])] for j in acervo if j["id"] in citados}
    destino = ROOT / "data/clas-jutsus.json"
    destino.write_text(json.dumps({"fonte": "https://naruto.fandom.com/pt-br", "jutsus": jutsus, "clas": saida},
                                  ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def gravar_origem(acervo, extras, textos, clas_jutsus, citados, cla_da_fonte, cla_do_personagem, fichas):
    """wiki-origem.js: clã do jutsu, linhagem próxima, quem usa na obra e quem só usa nos jogos."""
    marca, estilo = defaultdict(list), defaultdict(list)
    for cla, grupos in clas_jutsus.items():
        for i in grupos["marca"]:
            marca[i].append(cla)
        for i in grupos["estilo"]:
            estilo[i].append(cla)

    def nome_do_cla(cla):
        nome = re.sub(r"^(?:clã|família)\s+(?:de\s+)?", "", cla, flags=re.I)
        return re.sub(r"\s*\(.*", "", nome).strip()

    def cla_exibido(pessoa):
        if pessoa in PERSONAGENS or cla_do_personagem(pessoa):
            return cla_do_personagem(pessoa) or ""
        for categoria in (fichas.get(pessoa) or {"cats": []})["cats"]:
            if re.match(r"Clã (?!d[eoa]s? )\S", categoria):
                return nome_do_cla(categoria)
        return ""

    indice, pessoas, jutsus = {}, [], {}
    artigos = [*((j["id"], titulo(j["source"])) for j in acervo), *extras.items()]
    por_titulo = {nome: i for i, nome in artigos}
    variacoes = defaultdict(set)
    for i, nome in artigos:
        texto = (textos.get(nome) or {}).get("text") or ""
        for derivado in parentes(texto, r"Jutsus?(?:\(s\))? [Dd]erivados?(?:\(s\))?"):
            variacoes[i].add(por_titulo.get(derivado))
        for origem in parentes(texto, r"Jutsu [Pp]arente(?:\(s\))?"):
            variacoes[por_titulo.get(origem)].add(i)

    def numero(pessoa):
        if pessoa not in indice:
            indice[pessoa] = len(pessoas)
            pessoas.append([pessoa, cla_exibido(pessoa)])
        return indice[pessoa]

    for i, nome in artigos:
        texto = (textos.get(nome) or {}).get("text") or ""
        obra, jogos, basico, copias = quem_usa(texto)
        # Clã que não existe no RPG (Ootsutsuki, Tenrou...) também é informação da fonte.
        ficha = [c for c in citados.get(i, re.findall(r"\{\{Ícone\|((?:Clã|Família) [^}|]*)", texto.split("\n== ")[0]))]
        clas = marca[i] or list(dict.fromkeys(cla_da_fonte(c) or nome_do_cla(c) for c in ficha))
        if not clas and nome.startswith("Estilo Cristal"):
            clas = ["Guren"]
        dados = {"clas": clas, "linhagem": [c for c in estilo[i] if c not in clas],
                 "obra": [numero(p) for p in obra], "jogos": [numero(p) for p in jogos], "basico": basico,
                 "copias": [numero(p) for p in copias], "variacoes": sorted(variacoes[i] - {None, i})}
        dados = {k: v for k, v in dados.items() if v}
        if dados:
            jutsus[i] = dados
    compacto = json.dumps({"pessoas": pessoas, "jutsus": jutsus}, ensure_ascii=False, separators=(",", ":"))
    (ROOT / "wiki-origem.js").write_text(
        "// Gerado por tools/clas/gerar-jutsus-clas.py. Não editar à mão. pessoas: [nome, clã]; obra e jogos: índices.\n"
        f"const jutsuOrigem = {compacto};\n", encoding="utf-8")
    com = sum(1 for d in jutsus.values() if d.get("obra") or d.get("jogos") or d.get("basico"))
    print(f"wiki-origem.js: {com} de {len(acervo) + len(extras)} com usuário, "
          f"{sum(1 for d in jutsus.values() if d.get('clas'))} com clã, {len(pessoas)} personagens")


if __name__ == "__main__":
    main()
