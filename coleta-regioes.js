// Vegetais, recursos naturais e madeiras por região: usado pelo mapa mundi (mapa-zonas.js), pelos mapas locais (mapa.js) e pela wiki (craft.js).
// O que cada região tem sai das faixas de rank de data/coleta-mundo.json e das regiões de cada item em data/craft.json.
export const RANK_ORDER = ["E", "D", "C", "B", "A", "S", "SS"];
export const COLLECT_KINDS = {
  vegetais:{ icon:"🍄", label:"Vegetais e recursos naturais", short:"Vegetais", tipo:"recurso", cor:"#7ddc5a" },
  madeira:{ icon:"🪵", label:"Madeiras", short:"Madeiras", tipo:"madeira", cor:"#ffb35c" }
};
const REGION_LABEL = { fogo:"Fogo", agua:"Água", ventos:"Vento", relampago:"Relâmpago", pedra:"Pedra" };
const SUBTYPE_LABEL = { cogumelo:"Cogumelos", raiz:"Raízes", musgo:"Musgos", liquen:"Líquens", fruto:"Frutos", baga:"Bagas", semente:"Sementes" };
const RARE_LABEL = { cogumelo:"raros", raiz:"raras", musgo:"raros", liquen:"raros", fruto:"raros", baga:"raras", semente:"raras" };
// Os subtipos que entram como vegetal nos bentos (musgo e líquen são reagentes).
const BENTO_SUBTYPES = ["cogumelo", "raiz", "fruto", "baga", "semente"];

// Itens da neve (bioma "neve") ficam só nas áreas deles; os comuns usam ranks_base nas áreas de neve.
const bandRanks = (band, entry) => band.bioma && entry.bioma !== band.bioma ? band.ranks_base || band.ranks : band.ranks;
export const itemAreas = (entry, bands) => entry.areas?.length ? entry.areas
  : [...new Set(bands.filter(band => entry.regioes.includes(band.categoria) && bandRanks(band, entry).includes(entry.rank)).map(band => band.area))];
export function regionItems(areaId, kind, items, bands) {
  return items.filter(entry => entry.tipo === COLLECT_KINDS[kind].tipo && itemAreas(entry, bands).includes(areaId))
    .sort((a, b) => RANK_ORDER.indexOf(a.rank) - RANK_ORDER.indexOf(b.rank) || a.nome.localeCompare(b.nome, "pt"));
}
export const isBentoVegetable = entry => entry.tipo === "recurso" && BENTO_SUBTYPES.includes(entry.subtipo);

// Um ponto de vegetais e um de madeira por região de terra (X-Y em % do mapa mundi).
const POINTS = {
  "floresta-do-fogo":{ madeira:[28, 36.5], vegetais:[22.7, 45.5] },
  "ilhas-vulcanicas":{ madeira:[87.1, 24.6], vegetais:[91.1, 26.1] },
  "ilhas-rubras":{ madeira:[51.9, 85.3], vegetais:[57.9, 91.3] },
  "cascatas-do-oeste":{ madeira:[7.1, 80.6], vegetais:[9.1, 66.6] },
  "pantanos-das-mares":{ madeira:[65.8, 69], vegetais:[67.8, 74.5] },
  "manguezal-do-leste":{ madeira:[76.6, 60], vegetais:[77.6, 52] },
  "deserto-dos-ventos":{ madeira:[58.2, 34.5], vegetais:[59.7, 28] },
  "tundra-dos-ventos-gelados":{ madeira:[52.4, 14.5], vegetais:[55.4, 9.5] },
  "ilha-das-cerejeiras":{ madeira:[31.5, 83], vegetais:[37.4, 90] },
  "cordilheira-nevada":{ madeira:[22.7, 21.1], vegetais:[23.7, 13.6] },
  "picos-do-oeste":{ madeira:[19.1, 27], vegetais:[12, 37.2] },
  "penhascos-dos-trovoes":{ madeira:[9, 58.2], vegetais:[14.2, 58.4] },
  "planalto-central":{ madeira:[44, 51.2], vegetais:[51.1, 38] },
  "ilha-rochosa-do-sul":{ madeira:[20.5, 91.8], vegetais:[18.6, 87.6] },
  "campos-dos-rios":{ madeira:[39.2, 62.2], vegetais:[39.7, 68.2] },
  "refugio-do-degelo":{ madeira:[38.9, 24.4], vegetais:[44.8, 32] },
  "vale-dos-foragidos":{ madeira:[24.5, 69.5], vegetais:[28.4, 53.9] },
  "savana-dos-sem-cla":{ madeira:[54.3, 55.3], vegetais:[55.8, 61.3] }
};
export function regionPoints(areas, items, bands) {
  return areas.flatMap(area => Object.keys(COLLECT_KINDS).flatMap(kind => {
    const point = POINTS[area.id]?.[kind], found = point ? regionItems(area.id, kind, items, bands) : [];
    return found.length ? [{ id:`${kind}-${area.id}`, kind, area:area.id, categoria:area.categoria, nome:`${COLLECT_KINDS[kind].short} · ${area.nome}`,
      posicao:{ x:point[0], y:point[1] }, recursos:found.map(entry => ({ item:entry.id, rank:entry.rank })) }] : [];
  }));
}

// ---------- Tiles de coleta ----------
const inBand = (rank, faixa) => { const [from, to] = String(faixa || "").split("-"), i = RANK_ORDER.indexOf(rank); return i >= RANK_ORDER.indexOf(from) && i <= RANK_ORDER.indexOf(to || from); };
// Tile de coleta que representa um item no mapa (veio do minério, erva do rank, recurso do subtipo, árvore de corte da região).
export function collectTileFor(entry, tiles) {
  for (const [name, t] of Object.entries(tiles)) {
    if (t.c !== "coleta") continue;
    if (t.item ? t.item === entry.id
      : t.g === "erva" ? name.startsWith(entry.tipo + "-") && t.rank === entry.rank
      : t.g === "recurso" ? entry.tipo === "recurso" && name.startsWith(`coleta-${entry.subtipo}-`) && inBand(entry.rank, t.faixa)
      : t.g === "madeira" ? entry.tipo === "madeira" && entry.regioes.includes(t.regiao) && inBand(entry.rank, t.faixa)
      : false) return name;
  }
  return null;
}
// O que um mapa local mostra: os itens da região agrupados pelo tile que os representa.
export function localCollectGroups(areaId, items, bands, tiles) {
  const groups = new Map();
  Object.keys(COLLECT_KINDS).forEach(kind => regionItems(areaId, kind, items, bands).forEach(entry => {
    // Nas terras geladas toda árvore de corte é o pinheiro (o tile dos Ventos é árvore de savana).
    const cold = kind === "madeira" && bands.some(band => band.area === areaId && band.bioma === "neve");
    const tile = collectTileFor(cold ? { ...entry, regioes:["relampago"] } : entry, tiles);
    if (!tile) return;
    if (!groups.has(tile)) groups.set(tile, { tile, kind, items:[], nome:kind === "madeira" ? `Árvore de corte ${{ jovem:"jovem", madura:"madura", ancestral:"ancestral" }[tile.split("-").at(-1)]}` : `${SUBTYPE_LABEL[entry.subtipo]}${tile.endsWith("-raro") ? ` ${RARE_LABEL[entry.subtipo]}` : ""}` });
    groups.get(tile).items.push(entry);
  }));
  // Território errante junta árvores de várias regiões: o nome diz de qual é cada uma.
  const woods = [...groups.values()].filter(group => group.kind === "madeira");
  if (new Set(woods.map(group => tiles[group.tile].regiao)).size > 1) woods.forEach(group => { group.nome += ` (${REGION_LABEL[tiles[group.tile].regiao]})`; });
  return [...groups.values()].map(group => {
    const ranks = [...new Set(group.items.map(entry => entry.rank))].sort((a, b) => RANK_ORDER.indexOf(a) - RANK_ORDER.indexOf(b));
    return { ...group, ranks:ranks.length > 1 ? `${ranks[0]}–${ranks.at(-1)}` : ranks[0] };
  });
}
// Espalha os grupos em chão livre. `random` tem semente: o mesmo local mostra sempre os mesmos pontos, sem gravar nada no banco.
export function placeCollectSpots(model, groups, random) {
  const size = model.terrain.length, spots = [];
  const free = (x, y) => x > 1 && y > 1 && x < size - 2 && y < size - 2 && ["g", "s"].includes(model.terrain[y][x]);
  const far = (x, y, gap) => spots.every(spot => Math.max(Math.abs(spot.x - x), Math.abs(spot.y - y)) >= gap);
  groups.forEach(group => {
    for (let patch = 0; patch < (group.kind === "madeira" ? 2 : 1); patch++) {
      for (let tries = 0; tries < 200; tries++) {
        const x = Math.floor(random() * size), y = Math.floor(random() * size);
        if (!free(x, y) || !far(x, y, tries < 120 ? 5 : 2)) continue;
        const around = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1]].filter(([dx, dy]) => free(x + dx, y + dy)).slice(0, group.kind === "madeira" ? 3 : 2);
        around.forEach(([dx, dy]) => spots.push({ x:x + dx, y:y + dy, tile:group.tile, group }));
        break;
      }
    }
  });
  return spots;
}
