// Wiki de craft e coleta: lê data/craft.json (gerado do Guia 3 por tools/craft/gerar-craft.py).
import { constructionMaterialLabel, constructionRecipe, villageConstructionScale } from "./construcao-vila.js";
import { gatherLimit, itemReferencePrice, ryous } from "./economia-exploracao.js?v=coleta1";
import { COLLECT_KINDS, collectTileFor as regionalTile, itemAreas as regionalAreas, RANK_ORDER, regionItems, regionPoints } from "./coleta-regioes.js?v=5";
// Rotas: #regioes, #zona/<id>, (minas e locais novos vêm de data/coleta-mundo.json) #itens, #receitas, #predios, #regiao/<id>, #item/<id>, #local/<id>, #receita/<id>, #predio/<id>.
const DATA_URL = "data/craft.json?v=compartimento1";
const ZONES_URL = "data/zonas-mundo.json?v=clas3";  // 3 regiões por categoria em terra + o Grande Mar
const COLETA_URL = "data/coleta-mundo.json?v=origem1";  // faixas de rank por área, minas, minérios e locais novos
const claSlug = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[c]);
const fold = value => String(value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[‑-]/g, " ").toLowerCase();

const TYPE_LABEL = {
  recurso:"Recurso natural", madeira:"Madeira", "erva-medicinal":"Erva medicinal", "erva-venenosa":"Erva venenosa",
  erva:"Erva (tipo não definido)", consumivel:"Item criado", insumo:"Insumo de receita", minerio:"Minério", modulo:"Módulo de marionete"
};
const CATEGORY_LABEL = { "erva-medicinal":"erva medicinal", "erva-venenosa":"erva venenosa", "erva-neutralizadora":"erva neutralizadora", erva:"erva" };
const ITEM_GROUPS = {
  minerios: { label:"Minérios", types:["minerio"] },
  ervas: { label:"Ervas", types:["erva-medicinal", "erva-venenosa", "erva"] },
  madeiras: { label:"Madeiras", types:["madeira"] },
  recursos: { label:"Recursos naturais", types:["recurso"] },
  insumos: { label:"Insumos", types:["insumo"] },
  criados: { label:"Itens criados", types:["consumivel"] }
};
const REGION_COLOR = {};  // cor de cada categoria, vem de data/zonas-mundo.json

const article = document.getElementById("article");
const list = document.getElementById("list");
const status = document.getElementById("search-status");
const search = document.getElementById("search");
const regionFilter = document.getElementById("region-filter");
const typeFilter = document.getElementById("type-filter");
const rankFilter = document.getElementById("rank-filter");

let data, zones, coleta, item, region, place, recipe, building, area;
let ZONE_AT = () => null, ZONE_BY_ID = () => null;  // preenchidos quando mapa-tiles.js carrega
let fauna = null;  // animais de data/oficios.json (carregado à parte): caça de cada território
// Caça de uma ou mais áreas: tile + link para a wiki de caça. Área com fauna própria (neve e territórios errantes)
// mostra só a dela; as outras mostram os animais da categoria (os do bestiário, sem `areas`).
function huntFor(areaIds) {
  const all = fauna || [], hasOwn = id => all.some(a => a.areas?.includes(id));
  const categories = areaIds.filter(id => !hasOwn(id)).map(id => area.get(id)?.categoria);
  const rows = all.filter(a => a.areas?.length ? a.areas.some(id => areaIds.includes(id)) : categories.includes(a.regiao));
  if (!rows.length) return "";
  const order = ["E", "D", "C", "B", "A", "S", "SS"];
  rows.sort((a, b) => order.indexOf(a.rank) - order.indexOf(b.rank));
  const hostile = rows.some(a => a.errante) ? "<p>Todo animal errante é extremamente hostil: ataca quem entra no território, mesmo sem provocação.</p>" : "";
  return `<h2>Caça</h2>${hostile}<ul class="chain">${rows.map(a => `<li>${rankTag(a.rank)} <img class="mini" src="assets/oficios/tiles/${esc(a.tile)}.png?v=fauna-errante1" alt="" loading="lazy" width="34" height="34" style="vertical-align:middle;image-rendering:pixelated"> <a href="oficios.html#animal/${encodeURIComponent(a.id)}">${esc(a.nome)}</a>${a.comestivel ? "" : " <small>(não comestível)</small>"}${areaIds.length > 1 && a.areas?.length ? ` <small>· ${esc(area.get(a.areas[0])?.nome || "")}</small>` : ""}</li>`).join("")}</ul>`;
}

// Limite da coleta direta; o rank do minério depende do veio.
const GATHERED = ["recurso", "madeira", "minerio", "erva-medicinal", "erva-venenosa", "erva"];
const gatherText = entry => {
  if (!GATHERED.includes(entry.tipo)) return "";
  const limit = gatherLimit[entry.rank];
  const text = limit ? `${limit === 1 ? "" : "até "}${limit} por ninja, por cena` : "de 1 a 6 por ninja, por cena, conforme o rank do veio";
  return `<a href="exploracao.html#limite-de-coleta">${text}</a> · <a href="exploracao.html#coleta-no-caminho">Coleta no caminho</a>`;
};
const rankTag = rank => rank ? `<span class="rank">${esc(rank)}</span>` : "";
const pend = text => `<span class="pill pendente">${esc(text)}</span>`;
const link = (kind, id, label) => `<a href="#${kind}/${encodeURIComponent(id)}">${esc(label)}</a>`;
const itemLink = id => item.get(id) ? link("item", id, item.get(id).nome) : esc(id);
const itemSprite = (entry, lazy = false) => `<img class="sprite" src="${esc(entry.loja?.icone || `assets/itens/${entry.id}.png`)}" alt="${esc(entry.nome)}"${lazy ? ' loading="lazy"' : ""} onerror="this.hidden=true">`;
const regionLink = id => region.get(id) ? link("regiao", id, region.get(id).nome) : esc(id);
const placeLink = id => place.get(id) ? link("local", id, place.get(id).nome) : esc(id);
const recipeLink = id => recipe.get(id) ? link("receita", id, item.get(recipe.get(id).produz.item)?.nome || id) : esc(id);

const areaLink = id => area.get(id) ? link("zona", id, area.get(id).nome) : esc(id);
const areasOf = categoryId => zones.areas.filter(entry => entry.categoria === categoryId);
// Áreas onde um recurso/madeira aparece, pelas faixas de rank de data/coleta-mundo.json.
const itemAreas = entry => regionalAreas(entry, coleta.faixas);
const PIN_ICON = { mina:"⛏", ervas:"🌿" };

// ---------------- Imagens: sprites dos itens, prédios e tiles do mapa ----------------
const BUILDING_COLORS = ["vermelho", "azul", "verde", "amarelo", "laranja", "roxo", "rosa", "preto"];
const buildingSrc = (id, color = BUILDING_COLORS[0]) => `assets/predios/${id}-${color}.png?v=predios2`;
const spriteSrc = entry => entry.loja?.icone || `assets/itens/${entry.id}.png`;
const sprite = (entry, cls = "sprite") => `<img class="${cls}" src="${esc(spriteSrc(entry))}" alt="" loading="lazy" onerror="this.hidden=true">`;
let tileset = null;  // { manifest, image } do atlas do mapa local (mapa-tiles.js); null enquanto não carrega
const TILE_FAMILY_LABEL = { chao:"Chão", natureza:"Natureza", agua:"Água", cerca:"Cercas e muros", objeto:"Objetos", coleta:"Coleta" };

// Um tile do atlas desenhado por CSS (recorte do atlas.png).
function tileImg(name, size = 40) {
  const t = tileset?.manifest.tiles[name];
  if (!t) return "";
  const [col, row] = tileset.manifest.pos?.[name] || t.p, m = tileset.manifest;
  return `<span class="tile" role="img" aria-label="${esc(t.n)}" title="${esc(t.n)}" style="width:${size}px;height:${size}px;background-image:url('${esc(tileset.image.src)}');background-size:${m.cols * size}px ${m.rows * size}px;background-position:${-col * size}px ${-row * size}px"></span>`;
}
const collectTileFor = entry => tileset ? regionalTile(entry, tileset.manifest.tiles) : null;
function collectTilesFor(itemIds) {
  const names = [...new Set(itemIds.map(id => item.get(id)).filter(Boolean).map(collectTileFor).filter(Boolean))];
  return names.length ? `<h2>Tiles de coleta no mapa</h2><div class="tile-grid">${names.map(name => `<figure>${tileImg(name, 48)}<figcaption>${esc(tileset.manifest.tiles[name].n)}</figcaption></figure>`).join("")}</div>` : "";
}
// Paleta de tiles de um bioma do mapa local (o que o editor oferece naquela região), agrupada por família.
function biomeTiles(zone) {
  if (!tileset || !zone) return "";
  const own = [...zone.ground, ...zone.patch, ...zone.trees, ...zone.bushes, ...zone.rocks, ...zone.flowers, zone.canopy, zone.water, zone.fence].filter(Boolean);
  const groups = {};
  Object.entries(tileset.manifest.tiles).forEach(([name, t]) => {
    if (t.c === "coleta") return;
    if (/-[01]{4}$/.test(name) && !name.endsWith("-1111")) return;  // autotile: mostra só a peça cheia
    const base = name.replace(/-[01]{4}$/, "");
    if (!own.some(id => name === id || base === id || name.startsWith(`${id}-`))) return;
    (groups[t.c] ||= []).push(name);
  });
  const blocks = Object.entries(groups).map(([family, names]) => `<div class="tile-row"><span>${esc(TILE_FAMILY_LABEL[family] || family)}</span>${names.map(name => tileImg(name)).join("")}</div>`).join("");
  return blocks ? `<h2>Tiles do mapa local · ${esc(zone.icon || "")} ${esc(zone.name)}</h2><div class="tile-palette">${blocks}</div><p class="craft-map-note">${esc(zone.tip || "")}</p>` : "";
}

function insidePolygon(x, y, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
// Par-ou-ímpar entre todos os anéis: o Grande Mar tem furos onde fica a terra.
const insideArea = (x, y, entry) => entry.poligonos.filter(ring => insidePolygon(x, y, ring)).length % 2 === 1;

// Posição de cada local: X-Y do JSON se existir; senão um anel em volta do centro da 1ª área da categoria,
// encolhido até cair dentro dela (provisório).
function placePosition(entry) {
  if (entry.posicao) return { ...entry.posicao, provisoria:false };
  const siblings = data.locais.filter(other => other.regiao === entry.regiao && !other.posicao);
  const index = siblings.indexOf(entry), home = areasOf(entry.regiao)[0];
  const anchor = home ? home.rotulo : region.get(entry.regiao).ancora;
  const angle = (index / siblings.length) * Math.PI * 2 - Math.PI / 2;
  for (let scale = 1; scale > 0.1; scale -= 0.1) {
    const x = anchor.x + Math.cos(angle) * 6.5 * scale, y = anchor.y + Math.sin(angle) * 9.5 * scale;
    if (!home || insideArea(x, y, home)) return { x, y, provisoria:true };
  }
  return { x:anchor.x, y:anchor.y, provisoria:true };
}

// Mapa: todas as áreas desenhadas (SVG em % da imagem). regions = categorias em destaque; areas = áreas em destaque.
// kinds = pinos de vegetais e madeiras que entram (um de cada por região).
function worldMap({ regions = [], places = [], areas = [], kinds = Object.keys(COLLECT_KINDS) } = {}) {
  const focus = regions.length || areas.length;
  const isOn = entry => regions.includes(entry.categoria) || areas.includes(entry.id);
  const shapes = zones.areas.map(entry => {
    const cls = `zone${entry.categoria === "errante" ? " errante" : ""}${isOn(entry) ? " ativa" : focus ? " apagada" : ""}`;
    return `<a href="#zona/${entry.id}" aria-label="${esc(entry.nome)}"><path class="${cls}" fill-rule="evenodd" style="--zone:${REGION_COLOR[entry.categoria]}"
      d="${entry.poligonos.map(ring => "M" + ring.map(([x, y]) => `${x} ${y}`).join("L") + "Z").join("")}"><title>${esc(entry.nome)} · ${esc(region.get(entry.categoria).nome)}</title></path></a>`;
  }).join("");
  const labels = zones.areas.map(entry => `<a class="zone-label${entry.categoria === "errante" ? " errante" : ""}${isOn(entry) ? " ativa" : focus ? " apagada" : ""}" href="#zona/${entry.id}"
      style="left:${entry.rotulo.x}%;top:${entry.rotulo.y}%;--zone:${REGION_COLOR[entry.categoria]}">${entry.categoria === "errante" ? "◇ " : ""}${esc(entry.nome)}</a>`).join("");
  const pins = data.locais.map(entry => {
    const pos = placePosition(entry), on = places.includes(entry.id);
    if ((places.length || regions.length || areas.length) && !on && !regions.includes(entry.regiao)) return "";
    return `<a class="pin${on ? " ativa" : ""}${on && places.length === 1 ? " solo" : ""}" href="#local/${entry.id}" style="left:${pos.x}%;top:${pos.y}%" aria-label="${esc(entry.nome)}">${PIN_ICON[entry.tipo] || "📍"}<span>${esc(entry.nome)}</span></a>`;
  }).join("");
  const collectPins = regionPoints(zones.areas, data.itens, coleta.faixas)
    .filter(point => kinds.includes(point.kind) && (!focus || regions.includes(point.categoria) || areas.includes(point.area)))
    .map(point => `<a class="pin collect-pin" href="#zona/${point.area}/${point.kind}" style="left:${point.posicao.x}%;top:${point.posicao.y}%;--selo:${COLLECT_KINDS[point.kind].cor}" aria-label="${esc(point.nome)}">${COLLECT_KINDS[point.kind].icon}<span>${esc(point.nome)} (${point.recursos.length})</span></a>`)
    .join("");
  // As bases são os mesmos pontos fixos usados pelo mapa jogável, sem posições calculadas aqui.
  const clanPins = (zones.clas_pontos || [])
    .filter(base => !focus || regions.includes(base.categoria) || areas.includes(base.area))
    .map(base => `<a class="pin clan-pin" href="clas.html#${claSlug(base.cla)}" style="left:${base.x}%;top:${base.y}%" aria-label="Base ${esc(base.cla)}: ${esc(base.nome_local || base.cla)} · X ${base.x}, Y ${base.y}">🏯<span>${esc(base.cla)} · ${esc(base.nome_local || base.cla)} · X ${base.x}, Y ${base.y}</span></a>`)
    .join("");
  const anyProvisional = data.locais.some(entry => !entry.posicao);
  const legend = zones.categorias.map(entry => `<a href="#regiao/${entry.id}" style="--zone:${entry.cor}"${regions.includes(entry.id) ? ' class="ativa"' : ""}>${esc(entry.nome)}</a>`).join("");
  return `<div class="craft-map"><img src="assets/ninja-world-map.png" alt="Mapa mundi dividido em regiões">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="false">${shapes}</svg>${labels}${pins}${collectPins}${clanPins}</div>
    <p class="craft-symbols"><b>Legenda</b> ${kinds.map(kind => `<span><i class="collect-pin" style="--selo:${COLLECT_KINDS[kind].cor}">${COLLECT_KINDS[kind].icon}</i> ${esc(COLLECT_KINDS[kind].label)}</span>`).join("")}<span>🌿 Ervas</span><span>⛏ Minas</span><span>🏯 Bases de clã</span></p>
    <nav class="craft-legend" aria-label="Categorias">${legend}</nav>
    ${anyProvisional ? `<p class="craft-map-note">O mundo todo é dividido em ${zones.areas.length} regiões de ${zones.categorias.length} categorias. Os pinos dos locais estão em posição provisória (o guia não dá X-Y); a posição certa entra no campo <code>posicao</code> do JSON.</p>` : ""}`;
}

function facts(rows) {
  return `<aside class="facts"><dl>${rows.filter(([, value]) => value).map(([label, value]) => `<dt>${esc(label)}</dt><dd>${value}</dd>`).join("")}</dl></aside>`;
}

// Quais ervas servem para um ingrediente genérico ("2× erva medicinal" no rank da receita) e onde achar.
function eligibleFor(ingredient) {
  const types = ingredient.categoria === "erva-neutralizadora" ? ["erva-medicinal"] :
    ingredient.categoria === "erva" ? ["erva-medicinal", "erva-venenosa"] : [ingredient.categoria];
  return data.itens.filter(entry => types.includes(entry.tipo) && entry.rank === ingredient.rank);
}

// Insumo fabricado: ingrediente genérico ("2× Raiz rank E") aceita qualquer item que passe no filtro.
const passesFilter = (entry, f) => (!f.tipo || entry.tipo === f.tipo) && (!f.subtipos || f.subtipos.includes(entry.subtipo))
  && (!f.rank || entry.rank === f.rank) && (!f.prefixo || entry.id.startsWith(f.prefixo));
const suppliesFor = entry => data.itens.filter(other => other.ingredientes?.some(i => i.item === entry.id || i.filtro && passesFilter(entry, i.filtro)));
const stationLinks = entry => [entry.fogo && esc(entry.fogo), link("predio", entry.predio, building.get(entry.predio)?.nome || entry.predio)].filter(Boolean).join(" ou ");
function supplyBody(entry) {
  const { qtd, unidade } = entry.produz;
  return `<p>${entry.ingredientes.map(i => `${i.qtd}× ${i.item ? itemLink(i.item) : `${esc(i.nome)}${i.rank ? ` rank ${esc(i.rank)}` : ""}`}`).join(" + ")} → <strong>${qtd} ${esc(unidade)}</strong></p>
    <p><strong>Onde se faz:</strong> ${stationLinks(entry)}</p>
    <h3>Cadeia de criação</h3><ul class="chain">${entry.ingredientes.map(ingredientChain).join("")}</ul>`;
}

function ingredientChain(ingredient) {
  if (ingredient.filtro) {
    const options = data.itens.filter(entry => passesFilter(entry, ingredient.filtro));
    return `<li><strong>${ingredient.qtd}× ${esc(ingredient.nome)}${ingredient.rank ? ` rank ${esc(ingredient.rank)}` : ""}</strong> — qualquer um destes:
      <ul>${options.map(entry => `<li>${sprite(entry, "mini")} ${itemLink(entry.id)} ${rankTag(entry.rank)}${entry.regioes.length ? ` — ${entry.regioes.map(regionLink).join(", ")}` : ""}</li>`).join("")}</ul></li>`;
  }
  if (ingredient.item) {
    const entry = item.get(ingredient.item);
    const where = entry.locais.length ? `coleta em ${entry.locais.map(placeLink).join(", ")}` :
      entry.regioes.length ? `${entry.regioes.map(regionLink).join(", ")}` :
      entry.receita ? `criado pela receita ${recipeLink(entry.receita)}` :
      entry.ingredientes ? `fabricado em: ${stationLinks(entry)}` :
      entry.origem && entry.origem !== "pendente" ? esc(entry.origem) : pend("origem pendente");
    return `<li>${sprite(entry, "mini")} <strong>${ingredient.qtd}× ${itemLink(ingredient.item)}</strong> ${rankTag(entry.rank)} — ${where}</li>`;
  }
  const options = eligibleFor(ingredient);
  const note = ingredient.categoria === "erva-neutralizadora" ? " (a que neutraliza o veneno alvo)" : "";
  return `<li><strong>${ingredient.qtd}× ${esc(CATEGORY_LABEL[ingredient.categoria])} rank ${esc(ingredient.rank)}</strong>${note} — qualquer uma destas:
    <ul>${options.map(entry => `<li>${sprite(entry, "mini")} ${itemLink(entry.id)} — ${entry.locais.length ? entry.locais.map(placeLink).join(", ") : pend("sem local no guia")}</li>`).join("") || `<li>${pend("nenhuma erva desse rank no guia")}</li>`}</ul></li>`;
}

// ---------------- Páginas ----------------
function regionPage(entry) {
  const own = data.itens.filter(other => other.regioes.includes(entry.id));
  const table = (rows, withVisual) => `<table class="craft"><thead><tr><th>Rank</th><th>Nome</th><th>${withVisual ? "Visual" : "Função"}</th></tr></thead><tbody>
    ${rows.map(other => `<tr><td>${rankTag(other.rank)}</td><td>${sprite(other, "mini")} ${itemLink(other.id)}</td><td>${esc(withVisual ? other.visual || "—" : other.funcao || "—")}</td></tr>`).join("")}</tbody></table>`;
  const places = data.locais.filter(other => other.regiao === entry.id);
  const tiles = (entry.zonas || []).join(", ");
  const own_areas = areasOf(entry.id);
  const errantRules = entry.id === "errante" ? `<h2>Quem são os errantes</h2><ul>${zones.regras_errantes.map(rule => `<li>${esc(rule)}</li>`).join("")}</ul>` : "";
  return `<p class="category">Categoria de região</p><h1>${esc(entry.nome)}</h1><p class="intro">${esc(entry.bioma)}</p>
    ${worldMap({ regions:[entry.id], places:places.map(other => other.id) })}
    <div class="content"><div>
      ${errantRules}
      ${huntFor(own_areas.map(other => other.id))}
      ${(entry.zonas || []).map(id => biomeTiles(ZONE_BY_ID(id))).join("")}
      ${collectTilesFor(own.map(other => other.id))}
      <h2>Regiões no mapa</h2><ul class="chain">${own_areas.map(other => `<li><strong>${areaLink(other.id)}</strong> — ${esc(other.descricao)}</li>`).join("")}</ul>
      <h2>Locais de coleta</h2>
      ${places.length ? `<ul class="chain">${places.map(other => `<li><strong>${placeLink(other.id)}</strong>${other.perigo ? ` — perigo: ${esc(other.perigo)}` : ""}<ul>${other.recursos.map(r => `<li>${rankTag(r.rank)} ${itemLink(r.item)}${r.chance ? ` (${esc(r.chance)})` : ""}</li>`).join("")}</ul></li>`).join("")}</ul>` : `<p>${pend("O guia não lista locais de coleta nesta região")}</p>`}
      ${own.length || entry.id !== "errante" ? `<h2>Recursos naturais</h2>${table(own.filter(other => other.tipo === "recurso"))}
      <h2>Madeiras</h2>${table(own.filter(other => other.tipo === "madeira"), true)}` : `<p>${pend("os territórios errantes têm os itens D–C das categorias vizinhas (veja cada região)")}</p>`}
    </div>${facts([["Regiões no mapa", String(own_areas.length)], ["Área do mundo", `${own_areas.reduce((sum, other) => sum + other.area_pct, 0).toFixed(1)}%`], ["Biomas de tiles", tiles ? `${esc(tiles)} <span class="pill sugerido">sugerido</span>` : ""], ["Local principal", entry.local_base ? esc(entry.local_base) : pend("nenhum")], ["Itens na região", String(own.length)]])}</div>`;
}

function areaPage(entry) {
  const category = region.get(entry.categoria);
  const places = data.locais.filter(other => other.area ? other.area === entry.id : other.regiao === entry.categoria && insideArea(placePosition(other).x, placePosition(other).y, entry));
  const bands = coleta.faixas.filter(f => f.area === entry.id);
  const collected = Object.keys(COLLECT_KINDS).map(kind => [kind, regionItems(entry.id, kind, data.itens, coleta.faixas)]).filter(([, rows]) => rows.length);
  return `<p class="category">Região · ${regionLink(entry.categoria)}</p><h1>${entry.categoria === "errante" ? "◇ " : ""}${esc(entry.nome)}</h1><p class="intro">${esc(entry.descricao)}</p>
    <p><a href="exploracao.html">Regras de exploração e negociação com NPCs</a></p>
    ${worldMap({ areas:[entry.id], places:places.map(other => other.id) })}
    <div class="content"><div>
      ${entry.categoria === "errante" ? `<h2>Território errante</h2><p>Nenhum clã de região manda aqui. É onde vivem os ninjas sem afiliação e os que renegaram o próprio clã. ${link("regiao", "errante", "Regras dos errantes")}.</p>` : ""}
      ${biomeTiles(ZONE_AT(entry.rotulo))}
      ${huntFor([entry.id])}
      ${collectTilesFor([...collected.flatMap(([, rows]) => rows.map(it => it.id)), ...places.flatMap(other => other.recursos.map(r => r.item))])}
      <h2>Locais de coleta e minas</h2>${places.length ? `<ul class="chain">${places.map(other => `<li>${PIN_ICON[other.tipo] || "📍"} ${placeLink(other.id)}${other.perigo ? ` — perigo: ${esc(other.perigo)}` : ""}<ul>${other.recursos.map(r => `<li>${rankTag(r.rank)} ${itemLink(r.item)}</li>`).join("")}</ul></li>`).join("")}</ul>` : `<p>${pend("nenhum local definido nesta região ainda")}</p>`}
      ${collected.length ? `${entry.categoria === "errante" ? `<p>${esc(coleta.regra_errante)}</p>` : ""}${collected.map(([kind, rows]) => `<h2 id="coleta-${kind}">${COLLECT_KINDS[kind].icon} ${esc(COLLECT_KINDS[kind].label)}</h2><ul class="chain">${RANK_ORDER.map(rank => [rank, rows.filter(it => it.rank === rank)]).filter(([, same]) => same.length).map(([rank, same]) => `<li>${rankTag(rank)} ${same.map(it => itemLink(it.id)).join(", ")}</li>`).join("")}</ul>`).join("")}` : `<h2>Vegetais e madeiras</h2><p>${pend("sem recursos nesta região")}</p>`}
      ${(zones.clas_pontos || []).some(c => c.area === entry.id) ? `<h2>Bases de clã aqui</h2><ul class="chain">${(zones.clas_pontos || []).filter(c => c.area === entry.id).map(c => `<li><strong>${esc(c.nome_local || c.cla)}</strong> — clã <a href="clas.html#${claSlug(c.cla)}">${esc(c.cla)}</a> · Povoado${c.bloqueado ? " <small>(bloqueado)</small>" : ""}${c.descricao ? `<br>${esc(c.descricao)}` : ""}${c.lider ? `<br><small>Líder (NPC): ${esc(c.lider.nome)}, nível ${esc(c.lider.nivel)}. ${esc(c.lider.especializacao)} ${esc(c.lider.jeito)}</small>` : ""}</li>`).join("")}</ul>` : ""}
      ${entry.categoria === "mar" ? `<p>O Grande Mar não tem região dominante: ninguém funda vila no mar.</p>` : ""}
      <h2>Faz divisa com</h2><p>${entry.vizinhas.map(areaLink).join(", ")}</p>
    </div>${facts([["Categoria", regionLink(entry.categoria)], ["Área do mundo", `${entry.area_pct}%`], ["Id", `<code>${esc(entry.id)}</code>`]])}</div>`;
}

function placePage(entry) {
  const pos = placePosition(entry);
  return `<p class="category">${entry.tipo === "mina" ? "Mina" : "Local de coleta"} · ${entry.area ? `${areaLink(entry.area)} · ` : ""}${regionLink(entry.regiao)}${entry.proposta ? ` <span class="pill sugerido">local novo</span>` : ""}</p><h1>${PIN_ICON[entry.tipo] || ""} ${esc(entry.nome)}</h1><p class="intro">${esc(entry.descricao)}</p>
    ${entry.area ? worldMap({ areas:[entry.area], places:[entry.id] }) : worldMap({ regions:[entry.regiao], places:[entry.id] })}
    <div class="content"><div><h2>O que se coleta</h2>
      <table class="craft"><thead><tr><th>Rank</th><th>Item</th><th>Tipo</th><th>Chance</th></tr></thead><tbody>
      ${entry.recursos.map(r => { const other = item.get(r.item); return `<tr><td>${rankTag(r.rank)}</td><td>${sprite(other, "mini")} ${itemLink(r.item)}</td><td class="${other.tipo === "erva-venenosa" ? "veneno" : ""}">${esc(TYPE_LABEL[other.tipo])}</td><td>${esc(r.chance || "—")}</td></tr>`; }).join("")}
      </tbody></table>
      ${collectTilesFor(entry.recursos.map(r => r.item))}
      ${biomeTiles(ZONE_AT(pos))}</div>
    ${facts([["Região", regionLink(entry.regiao)], ["Perigo", esc(entry.perigo || "—")], ["Posição no mapa", pos.provisoria ? pend("provisória") : `X ${pos.x} · Y ${pos.y}`]])}</div>`;
}

function itemPage(entry) {
  const usedIn = [...new Set(entry.usado_em)];
  const cures = data.itens.filter(other => other.antidoto === entry.id);
  const produced = entry.receita ? recipe.get(entry.receita) : null;
  const where = [...entry.locais.map(placeLink)];
  const supplies = suppliesFor(entry);
  const areas = ["recurso", "madeira"].includes(entry.tipo) ? itemAreas(entry) : [...new Set(entry.locais.map(id => place.get(id)?.area).filter(Boolean))];
  return `<p class="category">${esc(TYPE_LABEL[entry.tipo] || entry.tipo)}${entry.subtipo ? ` · ${esc(entry.subtipo)}` : ""}</p>
    <div class="item-art">${sprite(entry, "sprite")}${collectTileFor(entry) ? `<span class="item-tile">${tileImg(collectTileFor(entry), 72)}<small>no mapa</small></span>` : ""}</div>
    <h1>${esc(entry.nome)} ${rankTag(entry.rank)}</h1>
    ${entry.funcao ? `<p class="intro">${esc(entry.funcao)}</p>` : ""}
    ${entry.descricao ? `<p>${entry.bioma === "neve" ? "❄ " : ""}${esc(entry.descricao)}</p>` : ""}
    ${areas.length ? worldMap({ areas, places:entry.locais, kinds:Object.keys(COLLECT_KINDS).filter(kind => COLLECT_KINDS[kind].tipo === entry.tipo) }) : entry.locais.length || entry.regioes.length ? worldMap({ regions:entry.regioes, places:entry.locais }) : ""}
    <div class="content"><div>
      ${produced ? `<h2>Como criar</h2>${recipeBody(produced)}` : entry.ingredientes ? `<h2>Como criar</h2>${supplyBody(entry)}` : ""}
      ${where.length ? `<h2>Onde coletar</h2><p>${where.join(", ")}</p>` : areas.length && ["recurso", "madeira"].includes(entry.tipo) ? `<h2>Onde coletar</h2><p>${areas.map(areaLink).join(", ")}</p>` : entry.regioes.length ? `<h2>Onde coletar</h2><p>Em qualquer ponto da ${entry.regioes.map(regionLink).join(", ")} (o guia não dá um local específico).</p>` : ""}
      ${entry.origem ? `<h2>Origem</h2><p>${entry.origem === "pendente" ? pend("o guia não diz de onde vem") : esc(entry.origem[0].toUpperCase() + entry.origem.slice(1))}${entry.coletado_de ? `: ${entry.coletado_de.map(itemLink).join(", ")}` : ""}</p>` : ""}
      ${entry.tipo === "erva-venenosa" ? `<h2>Antídoto</h2><p>${entry.antidoto ? itemLink(entry.antidoto) : entry.antidoto_regra ? esc(entry.antidoto_regra) : pend("o guia não define")}</p>` : ""}
      ${cures.length ? `<h2>Neutraliza</h2><p class="veneno">${cures.map(other => itemLink(other.id)).join(", ")}</p>` : ""}
      ${usedIn.length ? `<h2>Usado em</h2><p>${usedIn.map(recipeLink).join(", ")}</p>` : ""}
      ${supplies.length ? `<h2>Serve para fabricar</h2><p>${supplies.map(other => itemLink(other.id)).join(", ")}</p>` : ""}
      ${["erva-medicinal", "erva-venenosa"].includes(entry.tipo) ? `<h2>Serve como ingrediente genérico</h2><p>${data.receitas.filter(r => r.ingredientes.some(i => i.categoria && i.rank === entry.rank && eligibleFor(i).includes(entry))).map(r => recipeLink(r.id)).join(", ") || "—"}</p>` : ""}
    </div>${facts([
      ["Id", `<code>${esc(entry.id)}</code>`], ["Rank", rankTag(entry.rank) || "—"],
      ["Regiões", entry.regioes.map(regionLink).join(", ") || "—"],
      ["Também escrito", entry.aliases.map(esc).join(", ")],
      ["Visual", esc(entry.visual)],
      ["Coleta direta", gatherText(entry)],
      ["Preço de referência", ryous(itemReferencePrice(entry.rank))],
      ["Fonte", entry.so_no_local ? `${pend("só aparece na lista de locais")}` : ""]
    ])}</div>`;
}

function recipeBody(entry) {
  return `<p>${entry.ingredientes.map(i => `${i.qtd}× ${i.item ? itemLink(i.item) : esc(CATEGORY_LABEL[i.categoria])}`).join(" + ")} → <strong>${entry.produz.qtd} ${esc(entry.produz.unidade)}</strong></p>
    <p><strong>Efeito:</strong> ${esc(entry.efeito)}${entry.observacoes ? `<br><strong>Obs.:</strong> ${esc(entry.observacoes)}` : ""}</p>
    <h3>Cadeia de criação</h3><ul class="chain">${entry.ingredientes.map(ingredientChain).join("")}</ul>
    <p><strong>Onde se faz:</strong> ${entry.estacao && !entry.estacao.startsWith("pendente") ? esc(entry.estacao) : pend("o guia não diz (prédio/estação pendente)")}</p>`;
}

function recipePage(entry) {
  const product = item.get(entry.produz.item);
  return `<p class="category">Receita ${esc(entry.versao)} · rank ${esc(entry.rank)}</p><h1>${esc(product.nome)} ${rankTag(entry.rank)}</h1>
    <div class="content"><div>${recipeBody(entry)}</div>${facts([["Produz", itemLink(product.id)], ["Versão", esc(entry.versao)], ["Id", `<code>${esc(entry.id)}</code>`]])}</div>`;
}

function constructionList(entry, phase) {
  return constructionRecipe(entry, phase).map(material => {
    const label = esc(constructionMaterialLabel(material));
    const href = material.kind === "wood" ? "#itens/madeiras" : material.kind === "mineral" ? "#itens/minerios"
      : item.has(material.itemId) ? `#item/${material.itemId}` : `oficios.html#oficio/${material.itemId}`;
    return `<li><strong>${material.quantity} un.</strong> <a href="${href}">${label}</a></li>`;
  }).join("");
}

function buildingPage(entry) {
  return `<p class="category">Prédio da vila · ${entry.fase ? `fase ${entry.fase}` : "livre"}${entry.melhora ? ` · melhoria de ${link("predio", entry.melhora, data.predios.find(p => p.id === entry.melhora)?.nome || entry.melhora)}` : ""}</p>
    <h1>${esc(entry.nome)}</h1>
    <figure class="building-art"><img id="building-img" src="${buildingSrc(entry.id)}" alt="${esc(entry.nome)}" onerror="this.closest('figure').hidden=true">
      <figcaption>Cor do clã: ${BUILDING_COLORS.map((color, i) => `<button type="button" class="swatch swatch-${color}" data-color="${color}" aria-pressed="${i === 0}" title="${color}"></button>`).join("")}</figcaption></figure>
    <div class="content"><div><h2>Materiais de construção</h2>
      ${entry.fase ? "" : `<label>Escala atual da vila <select id="building-scale">${villageConstructionScale.map(({ name }, index) => `<option value="${index + 1}">${name}</option>`).join("")}</select></label>`}
      <ul class="chain" id="building-materials">${constructionList(entry, entry.fase || 1)}</ul>
      <p>Qualquer madeira ou minério que alcance o rank indicado serve. Procure na sua região ou negocie o lote com um NPC, que não segue o <a href="exploracao.html#limite-de-coleta">limite da coleta direta</a>. Registre as entradas no estoque da vila antes de construir.</p>
      <p>Se um membro com Senjutsu e Mokuton liberado participar, líder ou vice pode registrar a contribuição no mapa e dispensar a madeira. Os outros materiais continuam exigidos.</p>
    </div>${facts([["Id", `<code>${esc(entry.id)}</code>`], ["Fase", entry.fase ? String(entry.fase) : "livre"], ["Grupo", esc(entry.grupo)], ["Nível", entry.nivel ? String(entry.nivel) : ""]])}</div>`;
}

function overview(tab) {
  const intro = {
    regioes:["Regiões do mundo", "A terra é dividida em 6 categorias (Fogo, Água, Vento, Relâmpago, Pedra e Errante), com 3 regiões cada; em volta de tudo fica o Grande Mar, sem região dominante. Toque numa região no mapa."],
    locais:["Lugares de coleta", "Escolha o que procura e negocie a quantidade com um NPC em troca de ajuda, missão ou outros bens. Na coleta direta, o limite por item depende do rank."],
    itens:[currentItemGroup ? ITEM_GROUPS[currentItemGroup].label : "Itens", "Escolha uma categoria ou busque um item pelo nome."],
    receitas:["Receitas", "Receitas V1 (E a C) e V2 (B a SS), com a cadeia de coleta de cada ingrediente."],
    predios:["Prédios", `${data.predios.length} prédios da vila. Do Povoado em diante, as obras pedem lotes maiores de madeira, minérios e insumos. Divida a coleta em cenas e negocie materiais de outras regiões quando necessário.`]
  }[tab];
  const gallery = tab === "predios" ? `<div class="building-grid">${data.predios.map(e => `<a href="#predio/${e.id}"><img src="${buildingSrc(e.id)}" alt="" loading="lazy" onerror="this.hidden=true"><span>${esc(e.nome)}</span><small>${e.fase ? `fase ${e.fase}` : "livre"}</small></a>`).join("")}</div>`
    : tab === "itens" ? '<div id="item-gallery" class="item-gallery"></div>'
    : ["regioes", "locais"].includes(tab) ? worldMap() : "";
  const rule = ["regioes", "locais"].includes(tab)
    ? '<p><a href="exploracao.html#coleta-no-caminho">Coleta no caminho</a> · Você pode tentar colher um recurso de rank maior na mesma cena sem gastar outra expedição. Quanto maior o rank do recurso, maior a chance de falhar.</p>'
    : "";
  return `<p class="category">Craft e coleta</p><h1>${esc(intro[0])}</h1><p class="intro">${esc(intro[1])}</p>${rule}${gallery}`;
}

// ---------------- Lista lateral ----------------
function entries(tab) {
  if (tab === "regioes") return [
    ...data.regioes.map(e => ({ href:`#regiao/${e.id}`, label:e.nome, sub:`categoria · ${areasOf(e.id).length} regiões`, regions:[e.id], text:e.nome + " " + e.bioma })),
    ...zones.areas.map(e => ({ href:`#zona/${e.id}`, label:`${e.categoria === "errante" ? "◇" : "▸"} ${e.nome}`, sub:region.get(e.categoria).nome, regions:[e.categoria], text:e.nome + " " + e.descricao }))
  ];
  if (tab === "locais") return data.locais.map(e => ({
    href:`#local/${e.id}`, label:e.nome, sub:region.get(e.regiao)?.nome, regions:[e.regiao],
    text:[e.nome, e.descricao, ...e.recursos.map(r => item.get(r.item)?.nome)].join(" ")
  }));
  if (tab === "receitas") return data.receitas.map(e => ({ href:`#receita/${e.id}`, label:item.get(e.produz.item).nome, sub:`${e.versao} · rank ${e.rank}`, rank:e.rank, text:item.get(e.produz.item).nome }));
  if (tab === "predios") return data.predios.map(e => ({ thumb:buildingSrc(e.id), href:`#predio/${e.id}`, label:e.nome, sub:e.fase ? `fase ${e.fase}` : `livre · ${e.grupo}`, text:e.nome }));
  const group = ITEM_GROUPS[currentItemGroup];
  return data.itens.filter(e => !group || group.types.includes(e.tipo))
    .map(e => ({ entry:e, thumb:spriteSrc(e), href:`#item/${e.id}`, label:e.nome, sub:`${TYPE_LABEL[e.tipo] || e.tipo}${e.rank ? " · " + e.rank : ""}`, rank:e.rank, type:e.tipo, regions:e.regioes, text:[e.nome, ...e.aliases, e.funcao].join(" ") }));
}

let currentTab = "regioes";
let currentItemGroup = "";
function renderList() {
  const query = fold(search.value).trim();
  let rows = entries(currentTab);
  rows = rows.filter(row => (!query || fold(row.text + " " + row.label).includes(query))
    && (!regionFilter.value || (row.regions || []).includes(regionFilter.value))
    && (!typeFilter.value || row.type === typeFilter.value)
    && (!rankFilter.value || row.rank === rankFilter.value));
  status.textContent = `${rows.length} resultado${rows.length === 1 ? "" : "s"}`;
  list.innerHTML = rows.slice(0, 400).map(row => `<a href="${row.href}"${location.hash === row.href ? " aria-current=\"page\"" : ""}>${row.thumb ? `<img class="thumb" src="${esc(row.thumb)}" alt="" loading="lazy" onerror="this.hidden=true">` : ""}${esc(row.label)}<small>${esc(row.sub)}</small></a>`).join("");
  const gallery = document.getElementById("item-gallery");
  if (gallery) gallery.innerHTML = rows.length ? rows.map(row => `<a href="${row.href}" class="item-card">
    ${itemSprite(row.entry, true)}<strong>${esc(row.label)}</strong><small>${esc(row.sub)}</small>
  </a>`).join("") : "<p>Nenhum item encontrado.</p>";
}

function route(keepScroll) {
  const [kind, raw, section] = location.hash.slice(1).split("/");
  const id = decodeURIComponent(raw || "");
  const previousTab = currentTab;
  if (["regioes", "locais", "itens", "receitas", "predios"].includes(kind)) currentTab = kind;
  if (kind === "regiao" || kind === "zona") currentTab = "regioes"; if (kind === "local") currentTab = "locais";
  if (kind === "item") currentTab = "itens"; if (kind === "receita") currentTab = "receitas"; if (kind === "predio") currentTab = "predios";
  currentItemGroup = kind === "itens" && Object.hasOwn(ITEM_GROUPS, id) ? id
    : kind === "item" ? Object.keys(ITEM_GROUPS).find(key => ITEM_GROUPS[key].types.includes(item.get(id)?.tipo)) || "" : "";
  if (previousTab !== currentTab || kind === "itens") typeFilter.value = "";
  if (previousTab !== currentTab) {
    search.value = "";
    regionFilter.value = "";
    rankFilter.value = "";
  }
  regionFilter.disabled = !["regioes", "locais", "itens"].includes(currentTab);
  rankFilter.disabled = !["itens", "receitas"].includes(currentTab);
  typeFilter.disabled = currentTab !== "itens" || Boolean(currentItemGroup);
  if (typeFilter.disabled) typeFilter.value = "";
  document.querySelectorAll(".craft-tabs a").forEach(a => a.toggleAttribute("aria-current", a.dataset.tab === currentTab));
  const page = kind === "regiao" && region.get(id) ? regionPage(region.get(id))
    : kind === "zona" && area.get(id) ? areaPage(area.get(id))
    : kind === "local" && place.get(id) ? placePage(place.get(id))
    : kind === "item" && item.get(id) ? itemPage(item.get(id))
    : kind === "receita" && recipe.get(id) ? recipePage(recipe.get(id))
    : kind === "predio" && building.get(id) ? buildingPage(building.get(id))
    : overview(currentTab);
  const groupLinks = [["", "Todos"], ...Object.entries(ITEM_GROUPS).map(([key, group]) => [key, group.label])];
  article.innerHTML = (currentTab === "itens" ? `<nav class="craft-tabs item-tabs" aria-label="Categorias de itens">
    ${groupLinks.map(([key, label]) => `<a href="#itens${key ? "/" + key : ""}"${key === currentItemGroup ? ' aria-current="page"' : ""}>${esc(label)}</a>`).join("")}
  </nav>` : "") + page;
  document.getElementById("building-scale")?.addEventListener("change", event => {
    document.getElementById("building-materials").innerHTML = constructionList(building.get(id), Number(event.target.value));
  });
  renderList();
  if (raw && keepScroll !== true) window.scrollTo({ top:0 });
  // #zona/<id>/madeira abre a região já na lista dela.
  if (section && keepScroll !== true) document.getElementById(`coleta-${section}`)?.scrollIntoView();
}

function fillSelect(select, label, options) {
  select.innerHTML = `<option value="">${label}</option>` + options.map(([value, text]) => `<option value="${esc(value)}">${esc(text)}</option>`).join("");
}

const getJson = url => fetch(url).then(response => { if (!response.ok) throw new Error(`${url}: ${response.status}`); return response.json(); });
Promise.all([getJson(DATA_URL), getJson(ZONES_URL), getJson(COLETA_URL)]).then(([json, zoneJson, coletaJson]) => {
  data = json; zones = zoneJson; coleta = coletaJson;
  // Categoria que o Guia 3 não tem (Errante) entra como região sem itens próprios.
  zones.categorias.forEach(cat => {
    REGION_COLOR[cat.id] = cat.cor;
    const known = data.regioes.find(entry => entry.id === cat.id);
    if (!known) data.regioes.push({ id:cat.id, nome:{ errante:"Territórios Errantes" }[cat.id] || cat.nome, bioma:cat.descricao, zonas:[], local_base:null, ancora:areasOf(cat.id)[0]?.rotulo || { x:50, y:50 } });
  });
  area = new Map(zones.areas.map(e => [e.id, e]));
  // Coleta: posições fixas dos locais do guia, minérios do guia, minas e locais novos.
  Object.entries(coleta.locais_guia).forEach(([id, pos]) => Object.assign(data.locais.find(e => e.id === id) || {}, pos, { tipo:"ervas" }));
  const known = new Set(data.itens.map(e => e.id));
  coleta.minerios.filter(e => !known.has(e.id)).forEach(e => data.itens.push({ id:e.id, nome:e.nome, aliases:[], regioes:[], locais:[], usado_em:[], tipo:"minerio",
    subtipo:e.afinidade ? `afinidade ${e.afinidade}` : "", rank:e.rank, funcao:e.funcao, visual:e.cor, loja:{ preco:null, icone:`assets/itens/${e.id}.png` } }));
  [...coleta.minas, ...coleta.locais_novos].forEach(e => {
    data.locais.push({ id:e.id, nome:e.nome, tipo:e.tipo, regiao:e.categoria, area:e.area, descricao:e.descricao, perigo:null, posicao:e.posicao, recursos:e.recursos, proposta:!!e.proposta });
    e.recursos.forEach(r => { const it = data.itens.find(x => x.id === r.item); if (!it) return;
      if (!it.locais.includes(e.id)) it.locais.push(e.id); if (!it.regioes.includes(e.categoria)) it.regioes.push(e.categoria); });
  });
  item = new Map(data.itens.map(e => [e.id, e]));
  region = new Map(data.regioes.map(e => [e.id, e]));
  place = new Map(data.locais.map(e => [e.id, e]));
  recipe = new Map(data.receitas.map(e => [e.id, e]));
  building = new Map(data.predios.map(e => [e.id, e]));
  fillSelect(regionFilter, "Todas", data.regioes.map(e => [e.id, e.nome]));
  fillSelect(typeFilter, "Todos", Object.entries(TYPE_LABEL));
  fillSelect(rankFilter, "Todos", data.ranks.map(r => [r, r]));
  [search, regionFilter, typeFilter, rankFilter].forEach(el => el.addEventListener("input", renderList));
  document.getElementById("craft-search").addEventListener("submit", event => { event.preventDefault(); list.querySelector("a")?.click(); });
  window.addEventListener("hashchange", route);
  article.addEventListener("click", event => {
    const swatch = event.target.closest("[data-color]");
    if (!swatch) return;
    const img = document.getElementById("building-img");
    img.src = buildingSrc(location.hash.split("/")[1], swatch.dataset.color);
    article.querySelectorAll("[data-color]").forEach(b => b.setAttribute("aria-pressed", String(b === swatch)));
  });
  route();
  // Tiles do mapa local: carregados à parte, para a wiki funcionar mesmo se o atlas falhar.
  getJson("data/oficios.json?v=vespa1").then(json => { fauna = json.animais; route(true); })
    .catch(error => console.warn("Caça indisponível na wiki:", error));
  import("./mapa-tiles.js?v=paradas1").then(async tiles => {
    ZONE_AT = pos => pos ? tiles.zoneFor(pos) : null;
    ZONE_BY_ID = id => tiles.ZONES.find(zone => zone.id === id);
    tileset = await tiles.loadTileset();
    route(true);
  }).catch(error => console.warn("Tiles do mapa indisponíveis na wiki:", error));
}).catch(error => {
  article.innerHTML = `<p role="alert">Não foi possível carregar os dados de craft (${esc(error.message)}).</p>`;
});
