// Mapa da rota ao lado da cena, para a ADM conferir a viagem na avaliação: por onde passou, a distância e o que há por perto.
// As rotas vêm de map_routes (gravadas pelo jogador no mapa): todo texto é escapado e todo ponto vira número antes de desenhar.
import { db } from "./oauth.js";
import { encounterText, routeEncounters } from "./rota-encontros.js?v=revisao1";
import { encounterModel, encounterPlace, encounterSpots, encounterWho, tileName } from "./encontro-mapa.js?v=1";
import { drawTile, loadTileset, renderRegionMap } from "./mapa-tiles.js?v=legendas1";
import { AREA_ZONE } from "./mapa-clas.js?v=ruinas1";
import { spectreTiles } from "./perigos-mapa.js?v=revisao1";
import { BENTO_KM, bentosNeeded } from "./mapa-provisoes.js?v=rotas1";
import { collection, getDocs, limit, query } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const MAP_IMAGE = "assets/ninja-world-map.png";
const WIDTH_KM = 6000, HEIGHT_KM = 4000;  // mesma escala de WORLD_MAP em mapa.js
const NEAR_KM = 100;                      // "perto do caminho"
const MIN_VIEW = 36;                      // menor largura do recorte, em unidades do desenho (o mapa tem 150 x 100)
const COLORS = { commercial:"#74e59a", trail:"#ffd16a", sea:"#72d8ff", danger:"#ff6d63" };
const TYPES = { commercial:"Comercial", trail:"Trilha", sea:"Marítima", danger:"Perigosa" };
const ACTIVITIES = { caca:"Caçada", expedicao:"Expedição simples" };
const DURATIONS = { short:"menos de um dia de cena", whole:"um dia inteiro ou mais" };
const ICONS = { restaurante:"🍜", "casa-de-cha":"🍵", mina:"⛏", ervas:"🌿", cla:"🏯", vila:"🏘" };

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[c]);
const slug = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const km = value => `${Math.round(value).toLocaleString("pt-BR")} km`;
const kmBetween = (a, b) => Math.hypot((a.x - b.x) / 100 * WIDTH_KM, (a.y - b.y) / 100 * HEIGHT_KM);

export function routePoints(route) {
  const raw = route.points?.length >= 2 ? route.points : [route.start, route.end];
  return raw.map(point => ({ x:Number(point?.x), y:Number(point?.y) }))
    .filter(point => [point.x, point.y].every(value => Number.isFinite(value) && value >= 0 && value <= 100));
}

const inRing = (x, y, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
// Par-ou-ímpar entre os anéis: o Grande Mar tem furos onde fica a terra.
const areaAt = (areas, point) => areas.find(area => area.poligonos.filter(ring => inRing(point.x, point.y, ring)).length % 2 === 1);

// Regiões na ordem da viagem, com os km andados em cada uma.
export function crossedAreas(points, areas) {
  const crossed = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1], length = kmBetween(a, b);
    const steps = Math.max(1, Math.ceil(length / 15));
    for (let k = 0; k < steps; k++) {
      const t = (k + .5) / steps;
      const area = areaAt(areas, { x:a.x + (b.x - a.x) * t, y:a.y + (b.y - a.y) * t });
      if (!area) continue;
      if (crossed.at(-1)?.area === area) crossed.at(-1).km += length / steps;
      else crossed.push({ area, km:length / steps });
    }
  }
  return crossed;
}

// Menor distância do lugar ao caminho e em que altura da viagem ela acontece.
function nearRoute(place, points) {
  let best = { km:Infinity, along:0 }, walked = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1], length = kmBetween(a, b);
    const dx = (b.x - a.x) * WIDTH_KM, dy = (b.y - a.y) * HEIGHT_KM;
    const t = length ? Math.min(1, Math.max(0, ((place.x - a.x) * WIDTH_KM * dx + (place.y - a.y) * HEIGHT_KM * dy) / (dx * dx + dy * dy))) : 0;
    const distance = kmBetween(place, { x:a.x + (b.x - a.x) * t, y:a.y + (b.y - a.y) * t });
    if (distance < best.km) best = { km:distance, along:walked + length * t };
    walked += length;
  }
  return best;
}

let mapData = null;
const loadJson = url => fetch(url).then(response => { if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`); return response.json(); });
function loadMapData() {
  return mapData ||= Promise.all([
    loadJson("data/zonas-mundo.json?v=errantes1"), loadJson("data/paradas.json?v=1"),
    loadJson("data/coleta-mundo.json?v=origem1"), loadJson("data/craft.json?v=revisao1"),
    getDocs(query(collection(db, "map_locations"), limit(300))).then(result => result.docs.map(item => item.data()))
      .catch(error => { console.error("Vilas indisponíveis no mapa da rota", error); return []; })
  ]).then(([zones, stops, collect, craft, saved]) => {
    const itemNames = new Map([...collect.minerios, ...craft.itens].map(item => [item.id, item.nome]));
    const resources = list => (list || []).map(entry => `${itemNames.get(entry.item) || entry.item} (${entry.rank})`).join(", ");
    // Povoado de clã já gravado no banco vale no lugar do ponto fixo do clã, como no mapa.
    const savedClans = new Set(saved.filter(item => item.cla).map(item => slug(item.cla)));
    const places = [
      ...(zones.clas_pontos || []).filter(clan => !savedClans.has(slug(clan.cla))).map(clan => ({ icon:"cla", name:`${clan.nome_local || "Base"} · ${clan.cla}`, x:clan.x, y:clan.y })),
      ...saved.map(item => ({ icon:item.cla ? "cla" : "vila", name:item.cla ? `${item.name} · ${item.cla}` : item.name, x:item.x, y:item.y })),
      ...stops.map(stop => ({ icon:stop.type, name:stop.name, x:stop.x, y:stop.y })),
      ...collect.minas.map(mine => ({ icon:"mina", name:mine.nome, ...mine.posicao, detail:resources(mine.recursos) })),
      ...collect.locais_novos.map(place => ({ icon:"ervas", name:place.nome, ...place.posicao, detail:resources(place.recursos) })),
      ...craft.locais.map(place => ({ icon:"ervas", name:place.nome, ...collect.locais_guia[place.id]?.posicao, detail:resources(place.recursos) }))
    ].map(place => ({ ...place, x:Number(place.x), y:Number(place.y) })).filter(place => Number.isFinite(place.x) && Number.isFinite(place.y));
    return { areas:zones.areas, bands:collect.faixas, places };
  }).catch(error => { mapData = null; throw error; });
}

// Mesma curva do mapa mundi (routePath em mapa.js), já em unidades 150 x 100 para o desenho não esticar.
function curve(points) {
  const p = points.map(point => ({ x:point.x * 1.5, y:point.y }));
  let path = `M ${p[0].x} ${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    path += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6}, ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6}, ${p2.x} ${p2.y}`;
  }
  return path;
}

// Recorte 3:2 em volta da rota, sem sair do mapa. whole = mapa inteiro.
function viewFor(points, whole) {
  if (whole) return { x:0, y:0, w:150, h:100 };
  const xs = points.map(point => point.x * 1.5), ys = points.map(point => point.y);
  const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
  const w = Math.min(150, Math.max(MIN_VIEW, (right - left) * 1.35, (bottom - top) * 1.35 * 1.5)), h = w / 1.5;
  return { x:Math.min(150 - w, Math.max(0, (left + right - w) / 2)), y:Math.min(100 - h, Math.max(0, (top + bottom - h) / 2)), w, h };
}

function drawRoute(route, points, near, areas, encounters, whole) {
  const view = viewFor(points, whole), unit = view.w / (whole ? 200 : 100);  // traços e letras acompanham o tamanho do quadro
  const color = COLORS[route.type] || COLORS.trail, path = curve(points);
  const text = (x, y, size, content, fill = "#fff") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" stroke="#0b1020" stroke-width="${size * .22}" paint-order="stroke" stroke-linejoin="round" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" font-weight="700">${content}</text>`;
  const pin = (point, fill, label, r) => `<circle cx="${point.x * 1.5}" cy="${point.y}" r="${r}" fill="${fill}" stroke="#0b1020" stroke-width="${unit * .5}"/><text x="${point.x * 1.5}" y="${point.y}" font-size="${r * 1.25}" fill="#0b1020" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" font-weight="700">${label}</text>`;
  const zones = areas.filter(area => area.categoria !== "mar").map(area => `<path d="${area.poligonos.map(ring => `M${ring.map(([x, y]) => `${x * 1.5} ${y}`).join("L")}Z`).join("")}" fill="none" stroke="#f1e4c3" stroke-opacity=".5" stroke-width="${unit * .3}" stroke-dasharray="${unit} ${unit}"/>`).join("");
  // Nome da região puxado para dentro do quadro quando o recorte o cortaria ao meio.
  const names = areas.filter(area => area.categoria !== "mar" && area.rotulo.x * 1.5 >= view.x && area.rotulo.x * 1.5 <= view.x + view.w).map(area => {
    const half = area.nome.length * unit * .85;
    return text(Math.min(view.x + view.w - half, Math.max(view.x + half, area.rotulo.x * 1.5)), area.rotulo.y, unit * 2.9, esc(area.nome), "#f7e9c4");
  }).join("");
  return `<svg viewBox="${view.x} ${view.y} ${view.w} ${view.h}" role="img" aria-label="Mapa da rota ${esc(route.name || "sem nome")}">
    <image href="${MAP_IMAGE}" x="0" y="0" width="150" height="100" preserveAspectRatio="none"/>${zones}${names}
    <path d="${path}" fill="none" stroke="#0b1020" stroke-width="${unit * 1.9}" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="${unit * 1.1}" stroke-linecap="round" stroke-linejoin="round"/>
    ${near.map((place, index) => pin(place, "#fff4ce", index + 1, unit * 2)).join("")}
    ${pin(points[0], "#74e59a", "P", unit * 2.7)}${pin(points.at(-1), "#ff9d8f", "C", unit * 2.7)}
    ${encounters.map((item, index) => `<g class="rota-inimigo" data-encontro="${index}"><title>${esc(encounterText(item))}. Clique para ver o lugar.</title>${pin(item, "#ff5a4d", `<tspan font-size="${unit * 2}">⚔${index + 1}</tspan>`, unit * 2.4)}</g>`).join("")}
  </svg>`;
}

function describe(route, { areas, bands, places }) {
  const points = routePoints(route);
  if (points.length < 2) return null;
  const near = places.map(place => ({ ...place, ...nearRoute(place, points) }))
    .filter(place => place.km <= NEAR_KM).sort((a, b) => a.along - b.along);
  return { points, near, areas, encounters:routeEncounters(route, areas, bands), crossed:crossedAreas(points, areas), total:points.slice(1).reduce((sum, point, i) => sum + kmBetween(points[i], point), 0) };
}

export function routeBentoSummary(route, logs = null) {
  if (route.bentoDispensado) return "Bento dispensado";
  const rank = route.bentoExigido;
  if (!BENTO_KM[rank]) return "Provisões sem registro. Confira a viagem e o histórico antes de lançar gastos.";
  const required = Number(route.bentoNecessarios) || (route.distanceKm > 0 ? bentosNeeded(rank, route.distanceKm) : 0);
  const minimum = required ? `Exigência: ${required}× Rank ${rank} ou cobertura equivalente de rank superior` : `Rank mínimo: ${rank}. Quantidade a conferir`;
  const group = route.bentoPessoas > 1 ? ` · preparo para ${route.bentoPessoas} pessoas${route.bentoCozinheiroNick ? ` por ${route.bentoCozinheiroNick}` : ""}` : "";
  const selected = Array.isArray(route.bentoSelecionados) ? route.bentoSelecionados : [];
  const selection = selected.length ? selected.map(item => `${item.quantidade}× ${item.nome} (${item.rank})`).join(", ")
    : route.bentoItens?.length ? route.bentoNome || `${route.bentoItens.length} unidade(s) da bolsa` : "";
  const relevant = logs?.filter(log => log.playerId === route.routeFichaId) || [];
  const expenses = relevant.flatMap(log => log.itemsRemoved || []);
  const ids = new Set(selected.length ? selected.map(item => item.itemId) : route.bentoItens || []);
  const recorded = expenses.filter(item => ids.has(item.itemId));
  const names = items => items.map(item => `${item.quantidade}× ${item.name}`).join(", ");
  const preparation = route.bentoEmCena ? "Preparo informado na cena. Confira os ingredientes"
    : selection ? `Selecionados: ${selection}`
    : route.bentoNome ? `Registro antigo: ${route.bentoNome}, quantidade selecionada a conferir` : "Nenhum item da bolsa registrado na rota";
  const history = logs === null ? "A seleção não é um débito. Confira o histórico antes de lançar"
    : recorded.length ? `Itens selecionados já debitados nesta cena: ${names(recorded)}. Confira o total antes de lançar novamente`
    : expenses.length ? `Outros gastos lançados nesta cena para essa ficha: ${names(expenses)}. Confira se incluem a viagem`
    : "Nenhum gasto registrado para essa ficha nesta cena";
  return `${minimum}${group}. ${preparation}. ${history}.`;
}

function routeCard(route, info, index, logs) {
  if (!info) return `<article class="rota-cena"><strong>🗺 ${esc(route.name || "Rota sem nome")}</strong><p>Esta rota não tem pontos válidos para desenhar.</p></article>`;
  const first = info.crossed[0]?.area.nome || "Área sem nome", last = info.crossed.at(-1)?.area.nome || "Área sem nome";
  const activity = [ACTIVITIES[route.atividade], route.rankAtividade ? `rank ${route.rankAtividade}` : "", DURATIONS[route.duracaoCena]].filter(Boolean).join(", ");
  const places = info.near.map(place => `<li>${ICONS[place.icon]} <b>${esc(place.name)}</b>, a ${km(place.km)} do caminho${place.detail ? `<small>${esc(place.detail)}</small>` : ""}</li>`).join("");
  return `<article class="rota-cena">
    <strong>🗺 ${esc(route.name || "Rota sem nome")}</strong>
    <button type="button" class="rota-mapa" data-rota-ampliar="${index}" title="Ver no mapa inteiro">${drawRoute(route, info.points, info.near, info.areas, info.encounters, false)}</button>
    <p class="rota-legenda"><b class="partida">P</b> partida <b class="chegada">C</b> chegada · toque no mapa para ver o mundo inteiro</p>
    <dl>
      <dt>Trajeto</dt><dd>${esc(first)} até ${esc(last)}</dd>
      <dt>Distância</dt><dd>≈ ${km(info.total)} · ${TYPES[route.type] || "Trilha"}</dd>
      <dt>Regiões</dt><dd>${info.crossed.map(item => `${esc(item.area.nome)} (${km(item.km)})`).join(", ") || "Sem região definida"}</dd>
      ${activity ? `<dt>Atividade</dt><dd>${esc(activity)}</dd>` : ""}
      <dt>Bentos</dt><dd>${esc(routeBentoSummary(route, logs))}</dd>
      ${route.companheiroNick ? `<dt>Viajantes</dt><dd>${esc(route.viajanteNick)} e ${esc(route.companheiroNick)}</dd>` : ""}
    </dl>
    ${info.encounters.length ? `<div class="rota-encontros"><b>⚔ Encontros que a cena precisa contar (${info.encounters.length})</b><ol>${info.encounters.map((item, at) => `<li><button type="button" class="rota-ver-encontro" data-rota="${index}" data-encontro="${at}">${esc(encounterText(item))}</button></li>`).join("")}</ol><small>Clique num encontro para ver o lugar e os inimigos. O jogador pode lutar, fugir ou negociar.</small></div>` : ""}
    ${places ? `<details open><summary>Lugares a até ${NEAR_KM} km do caminho (${info.near.length})</summary><ol>${places}</ol></details>` : `<p class="rota-legenda">Nenhum lugar marcado a até ${NEAR_KM} km do caminho.</p>`}
  </article>`;
}

function dialogOf(id) {
  let dialog = document.getElementById(id);
  if (!dialog) {
    dialog = document.createElement("dialog");
    dialog.id = id;
    dialog.addEventListener("click", event => { if (event.target === dialog || event.target.closest("[data-fechar]")) dialog.close(); });
    document.body.append(dialog);
  }
  return dialog;
}
function openWorld(route, info) {
  const dialog = dialogOf("rota-mundo");
  dialog.innerHTML = `<header><strong>🗺 ${esc(route.name || "Rota sem nome")} · ≈ ${km(info.total)}</strong><button type="button" data-fechar>Fechar</button></header>${drawRoute(route, info.points, info.near, info.areas, info.encounters, true)}`;
  dialog.querySelectorAll("[data-encontro]").forEach(pin => pin.addEventListener("click", () => openEncounter(route, info, Number(pin.dataset.encontro))));
  dialog.showModal();
}

// O mesmo mapinha que o jogador abre no mapa mundi, só para olhar: o lugar do encontro com os inimigos.
async function openEncounter(route, info, index) {
  const item = info.encounters[index], place = encounterPlace({ route, item, index }), dialog = dialogOf("rota-encontro");
  dialog.innerHTML = `<header><strong>⚔ ${esc(place.name)}</strong><button type="button" data-fechar>Fechar</button></header>
    <p>${esc(place.description)}</p><p><b>${encounterWho(item)}:</b> ${esc(item.papeis.join(", "))}</p>
    <p class="rota-lugar-nome" aria-live="polite">Carregando o lugar…</p><div class="rota-lugar" tabindex="0" aria-label="Mapa do lugar"></div>`;
  if (!dialog.open) dialog.showModal();
  const line = dialog.querySelector(".rota-lugar-nome"), view = dialog.querySelector(".rota-lugar");
  try {
    const tileset = await loadTileset(), { manifest } = tileset, area = areaAt(info.areas, item);
    const model = encounterModel(place, area && area.categoria !== "mar" ? AREA_ZONE[area.id] : null, manifest), spots = encounterSpots(place, model, manifest);
    const canvas = document.createElement("canvas"), pieces = new Map((model.startPieces || []).map(piece => [`${piece.x},${piece.y}`, piece.type.slice(2)]));
    renderRegionMap(canvas, model, tileset);
    if (!view.isConnected) return;
    const cell = canvas.width / 50, context = canvas.getContext("2d");
    pieces.forEach((tile, key) => { const [x, y] = key.split(",").map(Number); drawTile(context, tileset, tile, x, y, cell); });
    spots.forEach(spot => {
      const spectre = spectreTiles(spot);
      spectre.forEach(part => drawTile(context, tileset, part.tile, part.x, part.y, cell));
      if (!spectre.length) {
        context.beginPath(); context.arc((spot.x + .5) * cell, (spot.y + .5) * cell, cell * .56, 0, Math.PI * 2);
        context.fillStyle = "#ff5a4d55"; context.fill(); context.lineWidth = 2; context.strokeStyle = "#ff5a4d"; context.stroke();
      }
      drawTile(context, tileset, spot.tile, spot.x, spot.y, cell);
    });
    view.append(canvas);
    const nameAt = (x, y) => {
      const enemy = spots.find(spot => spot.x === x && spot.y === y || spectreTiles(spot).some(part => part.x === x && part.y === y));
      if (enemy) return `⚔ ${enemy.group.papeis[0]} rank ${item.rank}${item.origem ? ` · ${item.origem}` : ""}`;
      const tile = pieces.get(`${x},${y}`) || model.drawn[y * 50 + x], road = /^ps?-(\d+)-/.exec(tile);
      return road ? manifest.materials[road[1]] : manifest.tiles[tile] ? tileName(manifest.tiles[tile]) : "";
    };
    const point = event => {
      const box = canvas.getBoundingClientRect(), x = Math.floor((event.clientX - box.left) / box.width * 50), y = Math.floor((event.clientY - box.top) / box.height * 50);
      if (x >= 0 && y >= 0 && x < 50 && y < 50) line.textContent = nameAt(x, y);
    };
    canvas.addEventListener("pointermove", point);
    canvas.addEventListener("click", point);
    line.textContent = "Passe o mouse ou toque em qualquer coisa para ver o nome.";
    const target = spots[0] || { x:25, y:25 };
    view.scrollTo((target.x + .5) * cell - view.clientWidth / 2, (target.y + .5) * cell - view.clientHeight / 2);
  } catch (error) {
    console.error("Falha ao desenhar o encontro da rota", error);
    line.textContent = "Não foi possível carregar o mapa deste lugar. A avaliação continua funcionando normalmente.";
  }
}

// Desenha as rotas dentro de box. stillValid evita que uma cena aberta antes escreva por cima da atual.
export async function showRoutes(box, routes, stillValid = () => true, logs = null) {
  box.innerHTML = '<p class="rota-legenda">Carregando o mapa da rota…</p>';
  try {
    const data = await loadMapData();
    if (!stillValid()) return;
    const infos = routes.map(route => describe(route, data));
    box.innerHTML = routes.map((route, index) => routeCard(route, infos[index], index, logs)).join("");
    box.querySelectorAll("[data-rota-ampliar]").forEach(button => button.addEventListener("click", event => {
      const route = routes[button.dataset.rotaAmpliar], info = infos[button.dataset.rotaAmpliar], enemy = event.target.closest("[data-encontro]");
      if (enemy) openEncounter(route, info, Number(enemy.dataset.encontro)); else openWorld(route, info);
    }));
    box.querySelectorAll(".rota-ver-encontro").forEach(button => button.addEventListener("click", () =>
      openEncounter(routes[button.dataset.rota], infos[button.dataset.rota], Number(button.dataset.encontro))));
  } catch (error) {
    console.error("Falha ao desenhar a rota da cena", error);
    if (stillValid()) box.innerHTML = '<p class="rota-legenda">Não foi possível carregar o mapa da rota. A avaliação continua funcionando normalmente.</p>';
  }
}
