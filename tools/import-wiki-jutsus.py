"""Build wiki source metadata from an exported NotebookLM archive."""

import argparse
import json
import re
import unicodedata
from pathlib import Path
from urllib.parse import urlparse
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
MEDIA = {
    "Manga": "Mangá", "Anime": "Anime", "Romance": "Romance",
    "Filme": "Filme", "OVA": "OVA", "Game": "Jogo", "Jogo": "Jogo",
}
ELEMENTS = {
    "agua": "Água", "fogo": "Fogo", "terra": "Terra", "raio": "Raio",
    "vento": "Vento", "madeira": "Madeira", "gelo": "Gelo", "cristal": "Cristal",
    "lava": "Fusão / Lava", "fusao": "Fusão / Lava", "dissolucao": "Dissolução",
    "fervura": "Ebulição / Vapor", "ebulicao": "Ebulição / Vapor", "vapor": "Ebulição / Vapor",
    "calor": "Calor / Queimadura", "queimadura": "Calor / Queimadura", "magnetismo": "Magnetismo",
    "explosao": "Explosão", "tempestade": "Tempestade",
    "poeira": "Poeira", "po": "Poeira", "chama": "Chama",
    "escuro": "Escuro", "aco": "Aço", "rapido": "Rápido / Velocidade",
    "velocidade": "Rápido / Velocidade", "tufao": "Tufão", "lama": "Lama",
    "yin yang": "Yin-Yang", "yin": "Yin", "yang": "Yang",
}
STYLES = {
    "fuinjutsu": "Fūinjutsu", "juinjutsu": "Juinjutsu",
    "kekkai ninjutsu": "Kekkai", "kekkaijutsu": "Kekkai",
    "ninjutsu medico": "Iryōjutsu", "iryojutsu": "Iryōjutsu",
    "doujutsu": "Dōjutsu", "dojutsu": "Dōjutsu", "shurikenjutsu": "Shurikenjutsu",
}
DEFERRED = re.compile(
    r"chibaku tensei|chibaku tenrai|chama uchiha|quatro nevoas negras|"
    r"barreira dos cinco selos|ligacao de pano|correntes.*(?:estatua demoniaca|adamantinas)|"
    r"tarjas? de selamento|liberacao do selo de cinco elementos|amuleto de selamento liberar|"
    r"fuinjutsu liberar|selo amaldicoado do (?:ceu|terra)|gozu tenno|"
    r"^karma$|amuleto da maldicao individual proibida"
)


def key(value):
    ascii_value = "".join(
        c for c in unicodedata.normalize("NFD", value.casefold())
        if not unicodedata.combining(c)
    )
    return re.sub(r"[^a-z0-9]+", " ", ascii_value).strip().replace("fuuinjutsu", "fuinjutsu")


def title_key(value):
    return re.sub(r"^(?:estilo (?:agua|fogo|terra|raio|vento|cristal) |fuinjutsu )", "", key(value))


def fields_of(block):
    return dict(re.findall(r"^-[ \t]+\*\*(.+?):\*\*[ \t]*([^\n]*)", block, re.M))


def available(value):
    return value and value not in {"---", "-", "–", "não consta", "Não consta"}


def list_values(values):
    return list(dict.fromkeys(value for value in values if value))


def load_existing(filename, variable):
    payload = (ROOT / filename).read_text(encoding="utf-8").strip()
    return json.loads(payload.removeprefix(f"const {variable} = ").removesuffix(";"))


def read_sources(archive):
    records = []
    for part in range(1, 4):
        name = f"jutsus_parte_{part}.md"
        source = archive.read(name).decode("utf-8-sig")
        blocks = re.split(r"^# (.+)$", source, flags=re.M)
        entries = [
            (title, fields_of(block), name)
            for title, block in zip(blocks[1::2], blocks[2::2])
            if block.lstrip().startswith("- **URL:**")
        ]
        if len(entries) != 918:
            raise ValueError(f"{name}: esperados 918 verbetes, obtidos {len(entries)}")
        records.extend(entries)
    name = "base_genjutsus_shogun_jidai.md"
    source = archive.read(name).decode("utf-8-sig")
    blocks = re.split(r"^# \d+\. (.+)$", source, flags=re.M)
    return records, [(title, fields_of(block), name) for title, block in zip(blocks[1::2], blocks[2::2])]


def article(title, fields, file):
    classifications = list_values(
        STYLES.get(key(value), value.strip())
        for field in ("Classificação", "Classificação 2", "Classificação Secundária")
        for value in fields.get(field, "").split(",") if available(value.strip())
    )
    element_text = fields.get("Elemento / Natureza de Chakra") or fields.get("Elemento", "")
    element_key = key(element_text)
    has_yin_yang = bool(re.search(r"\byin yang\b", element_key))
    element_key = re.sub(r"\byin yang\b", "", element_key)
    elements = list_values(label for value, label in ELEMENTS.items() if re.search(rf"\b{value}\b", element_key))
    if has_yin_yang:
        elements.append("Yin-Yang")
    if re.search(r"\bareia\b", key(title)):
        elements.append("Areia")
    media = list_values(
        label for field, label in MEDIA.items()
        if any(key(k).split(" ")[0] == key(field) and available(v) for k, v in fields.items())
        or re.search(rf"\b{key(field)}\b", key(fields.get("Origem / Mídia", "")))
    )
    rank = re.fullmatch(r"(?:Rank\s*)?([EDCBAS])", fields.get("Rank", ""), re.I)
    roman = fields.get("Romanização")
    alternate_names = list_values(
        fields.get(field) for field in ("Dublagem", "Crunchyroll", "Tradução Literal")
        if available(fields.get(field))
    )
    if not available(roman):
        alias = re.search(r"[\u3040-\u9fff][^,;()]*,\s*([^;()]+)\)", fields.get("Outros", ""))
        roman = alias.group(1).strip() if alias else ""
    facts = {
        label: fields[field] for field, label in {
            "Classe": "Classe na fonte", "Alcance": "Alcance na fonte",
            "Selos Manuais": "Selos na fonte", "Duração": "Duração na fonte",
            "Meio de Transmissão": "Meio de transmissão na fonte",
        }.items() if available(fields.get(field))
    }
    restriction_fields = (
        "Requisitos Gerais", "Habilidade Necessária", "Dōjutsu Necessário",
        "Kekkei Genkai Necessária", "Equipamento Necessário", "Condição Especial",
    )
    restrictions = [
        [field, fields[field]] for field in restriction_fields if available(fields.get(field))
    ]
    url = fields.get("URL", "")
    source = url if urlparse(url).scheme == "https" and urlparse(url).hostname == "naruto.fandom.com" else ""
    return {
        "name": title, "japanese": roman if available(roman) else "",
        "aliases": alternate_names, "styles": classifications, "elements": elements,
        "rank": rank.group(1) if rank else "", "media": media, "facts": facts,
        "restrictions": restrictions, "source": source, "reference": file,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    args = parser.parse_args()
    curated = [
        *load_existing("wiki-fuinjutsu.js", "fuinjutsuArticles"),
        *load_existing("wiki-kekkai.js", "kekkaiArticles"),
        {"name": "Chicote do Fluxo de Água", "japanese": "Suiton: Ryūsuiben"},
    ]
    reserved_names = {title_key(entry["name"]) for entry in curated}
    reserved_names.add(title_key("Formação da Barreira de Selamento dos Quatro Cantos"))
    reserved_aliases = {key(entry["japanese"]) for entry in curated if entry.get("japanese")}

    with ZipFile(args.archive) as archive:
        general, genjutsu = read_sources(archive)
    entries = {}
    excluded = {"deferred": 0, "curated": 0}
    for title, fields, file in [*general, *genjutsu]:
        if DEFERRED.search(key(title)):
            excluded["deferred"] += 1
            continue
        entry = article(title, fields, file)
        normalized = title_key(title)
        if normalized in reserved_names or key(entry["japanese"]) in reserved_aliases:
            excluded["curated"] += 1
            continue
        identity = key(title)
        if identity in entries:
            previous = entries[identity]
            for field in ("styles", "elements", "media", "aliases"):
                entry[field] = list_values(previous[field] + entry[field])
            for field in ("japanese", "rank", "source", "restrictions"):
                entry[field] = entry[field] or previous[field]
            entry["facts"] = {**previous["facts"], **entry["facts"]}
        entries[identity] = entry

    for identity, entry in entries.items():
        entry["id"] = "acervo-" + identity.replace(" ", "-")
    payload = json.dumps(list(entries.values()), ensure_ascii=False, separators=(",", ":"))
    (ROOT / "wiki-acervo.js").write_text("const archiveJutsu = " + payload + ";\n", encoding="utf-8")
    print(json.dumps({
        "general": len(general), "genjutsu": len(genjutsu),
        "imported": len(entries), **excluded,
    }))


if __name__ == "__main__":
    main()
