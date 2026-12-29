// Mercadores que andam pelas rotas comerciais do mapa mundi. A posição sai só do relógio: todos os jogadores veem
// a mesma carroça no mesmo lugar, sem gravar nada no banco. Rotas e falas em data/mercadores.json.
// O jogador só vê o mercador que está perto de uma rota dele. Se o caminho dos dois se cruza, mas o mercador está longe,
// sabe só parte do nome da rota. A ADM vê todos, com o traçado. O mercado negro não tem rota própria: aparece dois dias
// por semana na estrada de outro mercador, os dois sorteados. O barqueiro do contrabando vem em outros dois dias e toma a rota
// de um dos barcos, sorteado; esse barco não navega naquele dia. As peças dos dois ficam em data/mercado-negro.json.
import { db } from "./oauth.js";
import { collection, doc, getDoc, getDocs, runTransaction, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { cyclePrice, ryous, stockCycle, stockCycleOffsetMs, stockLimits } from "./economia-exploracao.js?v=caixas1";
import { compraveis, contaDaVenda, venderAoMercador } from "./venda-mercador.js?v=2";
import { AVISOS, podeMentir, selarPeca } from "./selo-maldicao.js?v=1";
import { comprarDaLoja, readCatalogs, readKitStaples, storefrontRank } from "./loja-comum.js?v=revisao1";

const MINUTE = 60000, DAY = 24 * 60 * MINUTE;
const KM_PER_MINUTE = 100;   // passo da carroça no mapa, em tempo real
const REST_MS = 4 * MINUTE;  // parada em cada ponta antes de voltar
const SIGHT_KM = 150;        // distância até uma rota do jogador para o mercador ser visto
const SEA_SIGHT_KM = 300;    // no mar aberto se enxerga mais longe
const KM_PER_UNIT = 40;      // viewBox 150x100 = 6000x4000 km
// Uma banca por mercador; a cada dia (19h de Brasília) elas trocam de dono e de mercadoria.
const STALLS = [
  { nome:"Armas de estrada", tipos:["Armas"] },
  { nome:"Armaduras e proteções", tipos:["Armaduras"] },
  { nome:"Pergaminhos e selos", tipos:["Pergaminhos"] },
  { nome:"Remédios e fumaças", tipos:["Poção", "Consumível"] },
  { nome:"Comida de viagem", tipos:["Bento", "Material"] },
  { nome:"Carga misturada", tipos:["Armas", "Armaduras", "Pergaminhos", "Poção", "Consumível", "Bento"] }
];
const MIX = { E:3, D:2, C:1, B:1 };
const RARE_CHANCE = { B:.25 };  // rank B só aparece em um a cada quatro sorteios; A e S, nunca

const hash = text => {
  let value = 2166136261;
  for (const char of text) { value ^= char.charCodeAt(0); value = Math.imul(value, 16777619); }
  value ^= value >>> 15; value = Math.imul(value, 2246822507); value ^= value >>> 13;
  return value >>> 0;
};
const shuffled = (list, seed, key = item => item.id) => [...list].sort((a, b) => hash(`${seed}:${key(a)}`) - hash(`${seed}:${key(b)}`));
const plain = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(child => child != null && child !== false));
  return node;
};

// ---------- Banca do dia ----------
export const merchantDay = (now = Date.now()) => Math.floor((now + stockCycleOffsetMs) / DAY);
export function stallFor(routes, route, day = merchantDay()) {
  return shuffled(STALLS, `banca:${day}`, stall => stall.nome)[routes.filter(other => !other.negro).indexOf(route) % STALLS.length];
}
// O preço é o mesmo da loja: fixo nos básicos, sorteado na faixa do rank nos outros.
export function goodsFor(route, stall, catalog, day = merchantDay(), cycle = stockCycle()) {
  const seen = new Set();
  const options = catalog.filter(item => {
    const name = plain(item.nome);
    // Peça criada por jogador em cena é dele: mercador não vende.
    return stall.tipos.includes(item.type) && !item.criador && !seen.has(name) && seen.add(name);
  });
  return Object.entries(MIX).flatMap(([rank, amount]) => {
    const seed = `${route.id}:${day}:${rank}`;
    if (RARE_CHANCE[rank] && hash(`raro:${seed}`) / 2 ** 32 >= RARE_CHANCE[rank]) return [];
    return shuffled(options.filter(item => storefrontRank(item) === rank), seed).slice(0, amount)
      .map(item => ({ ...item, cycle, preco:item.preco || cyclePrice(rank, `${item.id}:${cycle}`) }));
  });
}
const weekOf = day => [Math.floor((day + 3) / 7), (day + 3) % 7];
function visitDays(week, route) {
  const pairs = [0, 1, 2, 3, 4, 5, 6].flatMap(a => [0, 1, 2, 3, 4, 5, 6].filter(b => b >= a + 2).map(b => [a, b]));
  const days = pairs[hash(`semana:${week}`) % pairs.length];
  if (!route?.contrabando) return days;
  const free = pairs.filter(pair => !pair.some(other => days.includes(other)));
  return free[hash(`contrabando:${week}`) % free.length];
}
// Dois dias por semana, nunca seguidos na mesma semana, das 19h às 19h de Brasília, numa das estradas de terra.
// A semana começa no domingo às 19h. Devolve a estrada do dia, ou null quando ele não está em lugar nenhum.
// O contrabando segue a mesma regra na rota de um barco, sempre em dias que o mercado negro não usa.
export function blackVisit(routes, day = merchantDay(), route = null) {
  const [week, weekday] = weekOf(day);
  if (!visitDays(week, route).includes(weekday)) return null;
  const roads = routes.filter(other => !other.negro && Boolean(other.barco) === Boolean(route?.contrabando));
  return roads[hash(`estrada:${day}`) % roads.length];
}
// Número da visita do mercado negro: duas por semana, sempre crescendo.
export function visitNumber(day = merchantDay()) {
  const [week, weekday] = weekOf(day);
  return week * 2 + (weekday >= visitDays(week)[1] ? 1 : 0);
}
// Onde cada mercador anda hoje: null para quem está fora do mapa.
export function roadOf(routes, route, day = merchantDay()) {
  if (route.negro) return blackVisit(routes, day, route);
  const smuggler = route.barco && routes.find(other => other.contrabando);
  return smuggler && blackVisit(routes, day, smuggler) === route ? null : route;
}
// Junto das peças dele vão itens comuns, com preço e estoque da loja. O par de Sharingan fica por último.
const COMMON_MIX = { E:2, D:1, C:1, B:1 }, SEA_MIX = { E:3, D:2, C:2, B:1 };
export function commonGoodsFor(catalog, cycle = stockCycle(), who = "negro") {
  return Object.entries(who === "negro" ? COMMON_MIX : SEA_MIX).flatMap(([rank, amount]) => {
    const names = new Set();
    return shuffled(catalog.filter(item => !item.criador && storefrontRank(item) === rank), `${who}:comum:${cycle}`)
      .filter(item => !names.has(plain(item.nome)) && names.add(plain(item.nome))).slice(0, amount)
      .map(item => ({ ...item, cycle, preco:item.preco || cyclePrice(rank, `${item.id}:${cycle}`) }));
  });
}
// O contrabando leva o porão cheio: duas de cada rank até B, uma A e uma S.
const HOLD = { E:2, D:2, C:2, B:2, A:1, S:1 };
export function contrabandFor(pieces, cycle = stockCycle()) {
  return Object.entries(HOLD).flatMap(([rank, amount]) => shuffled(pieces.filter(item => item.ranking === rank), `contrabando:${cycle}`).slice(0, amount))
    .map(item => ({ ...item, venda:String(cycle) }));
}
// Mercado negro: duas de cada rank até A, uma S e o par de Sharingan até alguém levar.
// Cada rank é um saco embaralhado: a peça só volta depois que as outras saíram, e nunca na visita seguinte.
const CART = { E:2, D:2, C:2, B:2, A:2, S:1 }, FIRST_VISIT = 2974 * 2;  // semana de 27/12/2026
function drawFrom(pieces, amount, visit) {
  let bag = [], last = [];
  for (let turn = FIRST_VISIT; turn <= visit; turn++) {
    if (bag.length < amount) bag = [...bag, ...shuffled(pieces.filter(item => !bag.includes(item) && !last.includes(item)), `negro:${turn}`), ...last];
    last = bag.splice(0, amount);
  }
  return last;
}
export function blackGoodsFor(pieces, visit = visitNumber(), cycle = stockCycle()) {
  const drawn = Object.entries(CART).flatMap(([rank, amount]) => drawFrom(pieces.filter(item => item.ranking === rank && !item.unico), amount, visit));
  return [...drawn, ...pieces.filter(item => item.unico)].map(item => ({ ...item, venda:item.unico ? "unico" : String(cycle) }));
}
const riskName = item => item.contrabando ? "Risco" : "Maldição";
let blackMarket = null;
const loadBlackMarket = () => blackMarket ||= fetch("data/mercado-negro.json?v=maldicoes1").then(response => {
  if (!response.ok) throw new Error("Mercado negro indisponível.");
  return response.json();
}).then(({ aura, itens }) => itens.map(item => ({ ...item, icone:`assets/itens/${item.id}.png`,
  descricao:[item.historia, item.dano_base && `Dano ${item.dano_base}, +${item.bonus_tecnica} em técnica, arma ${item.classe}.`, item.def && `${item.slot}, DEF ${item.def}.`, `Efeito: ${item.efeito}`, `${riskName(item)}: ${item.maldicao}`, !item.contrabando && aura].filter(Boolean).join(" ") })))
  .catch(error => { blackMarket = null; throw error; });
async function buyBlack(fichaId, item) {
  if (!blackVisit(routes, merchantDay(), item.rota)) throw new Error("Ele já foi embora, e ninguém viu para onde.");
  if (!item.unico && item.venda !== String(stockCycle())) throw new Error("A carga já foi trocada. Feche e volte.");
  const ficha = doc(db, "fichas", fichaId), owned = doc(collection(db, "player_inventory", fichaId, "items"));
  const sale = doc(db, "mercado_negro", item.venda, "itens", item.id);
  const compra = await runTransaction(db, async transaction => {
    const player = await transaction.get(ficha), sold = await transaction.get(sale);
    const left = Number(player.data()?.ryous || 0) - item.preco;
    if (sold.exists()) throw new Error("Alguém já levou esta peça.");
    if (left < 0) throw new Error("Você não tem ryous suficientes.");
    transaction.update(ficha, { ryous:left, ultimaCompra:owned.id });
    transaction.set(sale, { fichaId, purchaseId:owned.id, price:item.preco, soldAt:serverTimestamp() });
    transaction.set(owned, { nome:item.nome, descricao:item.descricao, icone:item.icone, preco:item.preco, ranking:item.ranking,
      regiao:"Errante", type:item.type, catalogId:item.id, mercadoNegro:item.venda, adquiridoEm:serverTimestamp(), ...(podeMentir(item.id) ? { selavel:true } : {}) });
    return { ryous:left, restam:0 };
  });
  // A compra já valeu: se o selo falhar aqui, a bolsa refaz a conta quando for aberta.
  const sorte = podeMentir(item.id) ? await selarPeca(db, fichaId, owned.id).catch(() => null) : null;
  return { ...compra, aviso:AVISOS[sorte] };
}

// O que está à venda agora, com o que resta de cada item, e como comprar.
async function offerOf(route) {
  const day = merchantDay(), cycle = stockCycle(), docsOf = (...path) => getDocs(collection(db, ...path)).then(snapshot => snapshot.docs);
  const [catalog, sold] = await Promise.all([loadCatalog(), docsOf("store_stock", String(cycle), "items")]);
  const counts = new Map(sold.map(entry => [entry.id, entry.data().sold]));
  const withStock = items => items.map(item => ({ ...item, left:Math.max(0, stockLimits[storefrontRank(item)] - (counts.get(item.id) || 0)), buy:comprarDaLoja }));
  if (!route.negro) return withStock(goodsFor(route, stallFor(routes, route, day), catalog, day, cycle));
  const [pieces, ...gone] = await Promise.all([loadBlackMarket(), docsOf("mercado_negro", String(cycle), "itens"), ...(route.contrabando ? [] : [docsOf("mercado_negro", "unico", "itens")])]);
  const taken = new Set(gone.flat().map(entry => entry.id));
  const own = pieces.filter(item => Boolean(item.contrabando) === Boolean(route.contrabando));
  const marked = (route.contrabando ? contrabandFor(own, cycle) : blackGoodsFor(own, visitNumber(day), cycle)).map(item => ({ ...item, rota:route, marcada:true, left:taken.has(item.id) ? 0 : 1, buy:buyBlack }));
  if (route.contrabando) return [...marked.reverse(), ...withStock(commonGoodsFor(catalog, cycle, "contrabando"))];  // o mais raro abre a vitrine
  return [...shuffled([...marked.filter(item => !item.unico), ...withStock(commonGoodsFor(catalog, cycle, route.contrabando ? "contrabando" : "negro"))], `ordem:${cycle}`), ...marked.filter(item => item.unico)];
}
const loadCatalog = async () => {
  const [{ staples, crafted }, kit] = await Promise.all([readCatalogs, readKitStaples]);
  return [...staples, ...kit, ...crafted];
};

// ---------- Caminhada ----------
// Curva suave pelos pontos, a mesma das outras rotas do mapa, em unidades de 40 km iguais nos dois eixos.
function curve(points) {
  const p = points.map(([x, y]) => [x * 1.5, y]);
  return p.slice(1).reduce((path, end, index) => {
    const start = p[index], before = p[index - 1] || start, after = p[index + 2] || end;
    const c = axis => [start[axis] + (end[axis] - before[axis]) / 6, end[axis] - (after[axis] - start[axis]) / 6];
    const [x1, x2] = c(0), [y1, y2] = c(1);
    return `${path}C${x1} ${y1} ${x2} ${y2} ${end[0]} ${end[1]}`;
  }, `M${p[0][0]} ${p[0][1]}`);
}
// Onde o mercador está no trajeto: fração 0–1, se está parado e quanto falta para a próxima mudança.
export function journeyAt(route, km, now = Date.now()) {
  const walk = km / KM_PER_MINUTE * MINUTE, leg = walk + REST_MS;
  const time = (now + hash(route.id) % Math.round(2 * leg)) % (2 * leg);
  const back = time >= leg, inLeg = time % leg, walked = Math.min(1, inLeg / walk);
  return { fraction:back ? 1 - walked : walked, back, resting:inLeg >= walk, left:inLeg >= walk ? leg - inLeg : walk - inLeg };
}

// ---------- Quem o jogador vê ----------
const toKm = ({ x, y }) => ({ x:Number(x) * 60, y:Number(y) * 40 });
// Distância até a rota mais próxima do jogador, com as rotas já em km.
export function distanceToRoutes(point, paths) {
  const p = toKm(point);
  let nearest = Infinity;
  for (const path of paths) for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], dx = path[i].x - a.x, dy = path[i].y - a.y;
    const t = dx || dy ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))) : 0;
    nearest = Math.min(nearest, Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy));
  }
  return nearest;
}
export const partialName = name => `${name.slice(0, Math.ceil(name.length * .7)).trim()}…`;

const sightOf = route => route.barco ? SEA_SIGHT_KM : SIGHT_KM;
let merchants = [], routes = [], options = null, stage = null, list = null, playerPaths = [];
const whereText = ({ road, now }) => {
  const minutes = Math.max(1, Math.ceil(now.left / MINUTE)), place = now.back ? road.de : road.para;
  return now.resting ? `Parado em ${place}, parte em ${minutes} min` : `A caminho de ${place}, chega em ${minutes} min`;
};
// Põe o mercador numa estrada (a dele ou, no mercado negro, a sorteada). Sem estrada, ele não está no mapa.
function takeRoad(merchant, road) {
  const { line } = merchant;
  merchant.road = road;
  merchant.samples = []; merchant.rumor = false;
  line.setAttribute("d", road ? curve(road.pontos) : "");
  if (!road) return;
  const length = line.getTotalLength();
  merchant.km = length * KM_PER_UNIT;
  merchant.samples = Array.from({ length:Math.ceil(length) + 1 }, (_, i) => line.getPointAtLength(Math.min(i, length))).map(point => ({ x:point.x / 1.5, y:point.y }));
}
// Só a ADM lê isto: quando e onde o mercado negro volta.
function nextVisitText(route) {
  if (!route.negro) return "O contrabandista tomou a rota hoje. Volta às 19h.";
  let day = merchantDay();
  while (!blackVisit(routes, day, route)) day++;
  const date = new Date(day * DAY - stockCycleOffsetMs).toLocaleDateString("pt-BR", { weekday:"long", day:"2-digit", month:"2-digit", timeZone:"America/Sao_Paulo" });
  return `Volta ${date}, às 19h. ${route.barco ? "Rota" : "Estrada"}: ${blackVisit(routes, day, route).nome}.`;
}
function learnRoutes() {
  playerPaths = options.routes().filter(path => path.length > 1).map(path => path.map(toKm));
  for (const merchant of merchants) merchant.rumor = merchant.samples.some(point => distanceToRoutes(point, playerPaths) <= sightOf(merchant.route));
}
function step() {
  if (document.hidden) return;
  const all = options.seesAll();
  for (const merchant of merchants) {
    const { route, line, pin } = merchant;
    const visit = roadOf(routes, route);
    if (merchant.road !== visit) { takeRoad(merchant, visit); learnRoutes(); renderCard(merchant); }
    if (!merchant.road) { pin.hidden = true; pin.style.left = pin.style.top = ""; merchant.seen = false; continue; }
    const { km } = merchant;
    const now = merchant.now = journeyAt(route, km), length = line.getTotalLength(), at = now.fraction * length;
    const point = line.getPointAtLength(at);
    merchant.x = point.x / 1.5; merchant.y = point.y;
    const seen = all || merchant.rumor && distanceToRoutes(merchant, playerPaths) <= sightOf(route);
    pin.hidden = !seen;
    line.style.display = all ? "" : "none";
    if (seen !== merchant.seen) { merchant.seen = seen; renderCard(merchant); }
    if (!seen) { pin.style.left = pin.style.top = ""; continue; }  // a posição não fica nem escondida na página
    pin.style.left = `${merchant.x}%`; pin.style.top = `${merchant.y}%`;
    pin.classList.toggle("parado", now.resting);
    // O lado só vira com avanço de verdade, para a carroça não tremer em trechos quase verticais.
    const ahead = line.getPointAtLength(Math.max(0, Math.min(length, at + (now.back ? -1.5 : 1.5))));
    if (!now.resting && Math.abs(ahead.x - point.x) > .35) pin.classList.toggle("para-esquerda", ahead.x < point.x);
  }
}
// À vista: nome e destino, e o toque leva até ele. Só rumor: parte do nome da rota, sem dizer onde.
const markOf = route => route.contrabando ? "🏴‍☠️" : route.negro ? "🎭" : route.barco ? "⛵" : "🐂";
function renderCard(merchant) {
  const { route, card, title, trail, status, seen, rumor } = merchant;
  const away = !merchant.road && options.seesAll();
  card.hidden = !seen && !rumor && !away;
  card.disabled = !seen;
  title.textContent = seen ? `${markOf(route)} ${route.mercador}` : `❔ ${partialName(route.nome)}`;
  trail.textContent = seen ? route.nome : "Um mercador cruza uma rota sua.";
  status.textContent = seen ? whereText(merchant) : "Ninguém sabe onde ele está agora.";
  if (away) { title.textContent = `${markOf(route)} ${route.mercador}`; trail.textContent = "Fora do mapa (só a ADM lê isto)."; status.textContent = nextVisitText(route); }
  list.querySelector("p").hidden = merchants.some(entry => !entry.card.hidden);
}
function refresh() {
  learnRoutes();
  step();
  merchants.forEach(renderCard);
}

// view: routes() com os pontos das rotas descobertas pelo jogador, seesAll() para a ADM, busy() enquanto se traça rota
// ou posiciona algo, fichaId() e focus(ponto).
export async function startMerchants(view) {
  const response = await fetch("data/mercadores.json?v=mercadores5");
  if (!response.ok) throw new Error("Rotas dos mercadores indisponíveis.");
  routes = await response.json();
  options = view;
  stage = document.getElementById("map-stage");
  list = document.getElementById("merchant-list");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.id = "merchant-routes";
  svg.setAttribute("viewBox", "0 0 150 100"); svg.setAttribute("preserveAspectRatio", "none"); svg.setAttribute("aria-hidden", "true");
  const pins = el("div", { id:"map-merchants" });
  stage.insertBefore(svg, document.getElementById("map-fog"));
  document.getElementById("map-markers").before(pins);
  merchants = routes.map(route => {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.style.display = "none";
    if (route.barco) line.classList.add("mar");
    if (route.negro) line.classList.add("negro");
    if (route.contrabando) line.classList.add("contrabando");
    svg.append(line);
    const sprite = `url("assets/map-icons/mercadores/${route.sprite}.png?v=1")`;
    const icon = el("i"); icon.style.backgroundImage = sprite;
    const pin = el("button", { type:"button", hidden:true, className:`merchant-pin${route.negro ? " negro" : ""}${route.contrabando ? " contrabando" : ""}`, title:route.mercador }, icon, el("span", { textContent:route.mercador }));
    pin.dataset.merchant = route.id;
    const title = el("strong"), trail = el("small"), status = el("small");
    const card = el("button", { type:"button", hidden:true, className:"location-card merchant-card" }, el("span", {}, title, trail, status));
    const merchant = { route, line, pin, card, title, trail, status, sprite };
    takeRoad(merchant, roadOf(routes, route));
    pin.addEventListener("click", event => {
      if (options.busy()) return;  // o toque segue para o mapa e marca o ponto
      event.stopPropagation();
      openStall(merchant);
    });
    card.addEventListener("click", () => { if (!options.busy()) options.focus(merchant); });
    pins.append(pin); list.append(card);
    return merchant;
  });
  refresh();
  setInterval(step, 200);
  setInterval(() => { if (!document.hidden) merchants.forEach(renderCard); }, 5000);
  document.addEventListener("visibilitychange", step);
  window.addEventListener("map-knowledge-changed", refresh);
  window.dispatchEvent(new Event("map-knowledge-changed"));  // aplica o filtro salvo (mapa-zonas.js)
}

// ---------- Banca ----------
// Movimento de cada peça marcada (mapa.css).
const ITEM_FX = { pilula:"bate", sino:"treme", boneca:"treme", manoplas:"treme", lanterna:"chama", pote:"chama", saque:"chama", haori:"goteja", mascara:"goteja",
  kunai:"fio", tanto:"fio", odachi:"fio", kusarigama:"fio", naginata:"fio", katana:"fio", sharingan:"olhos",
  faca:"fio", arpao:"fio", sabre:"fio", fumo:"chama", barril:"treme", bussola:"treme", colete:"goteja", luvas:"goteja",
  gancho:"fio", moeda:"flutua", besta:"fio", tempestade:"raio", manto:"goteja", carranca:"treme", canhao:"treme", kraken:"bate", couraca:"flutua", olho:"olhos", tridente:"raio", ovo:"bate" };
let dialog = null, visit = 0;
function buildDialog() {
  dialog = el("dialog", { id:"merchant-dialog" });
  dialog.setAttribute("aria-labelledby", "merchant-title");
  dialog.addEventListener("close", () => { visit++; });
  document.body.append(dialog);
}
// Aba "Vender da bolsa": os itens que o mercador compra, com o preço de um e do lote inteiro. Dois toques para vender.
async function fillBag({ list, message, fichaId, live, onSold }) {
  list.replaceChildren(el("li", { className:"merchant-empty", textContent:"Abrindo a bolsa…" }));
  let bag;
  try {
    bag = (await getDocs(collection(db, "player_inventory", fichaId, "items"))).docs.map(entry => ({ ...entry.data(), id:entry.id }));
  } catch (error) {
    console.warn("Bolsa indisponível", error);
    if (live()) list.replaceChildren(el("li", { className:"merchant-empty", textContent:"Não deu para abrir a bolsa agora. Toque em “Vender da bolsa” de novo." }));
    return;
  }
  if (!live()) return;
  const free = bag.filter(item => !item.vendido && !item.forSale && !item.consumido && (item.quantidade ?? 1) > 0);
  const byName = new Map();
  for (const item of free) { const key = `${item.nome}|${item.ranking}`; byName.set(key, [...(byName.get(key) || []), item]); }
  const groups = [...byName.values()].map(items => ({ items, amount:compraveis(items) }));
  const wanted = groups.filter(({ amount }) => amount).sort((a, b) => a.items[0].nome.localeCompare(b.items[0].nome, "pt-BR"));
  const refused = groups.length - wanted.length;
  const buttons = [];
  const reset = () => buttons.forEach(button => button.reset());
  const sellButton = (items, amount, label) => {
    const text = `${label} · ${ryous(contaDaVenda(items, amount).total)}`, button = el("button", { type:"button", textContent:text });
    let sure = false;
    button.reset = () => { sure = false; button.disabled = false; button.textContent = text; button.classList.remove("certeza"); };
    button.addEventListener("click", async () => {
      if (!sure) { reset(); sure = true; button.textContent = "Confirmar venda"; button.classList.add("certeza"); return; }
      buttons.forEach(other => { other.disabled = true; });
      message.textContent = "Contando as moedas…";
      let result;
      try {
        const { ryous:balance, total } = await venderAoMercador(fichaId, items, amount);
        result = `Você vendeu ${amount}× ${items[0].nome} por ${ryous(total)}.`;
        if (live()) onSold(balance);
      } catch (error) { result = error.message; }
      if (!live()) return;
      await fillBag({ list, message, fichaId, live, onSold });
      message.textContent = result;
    });
    buttons.push(button);
    return button;
  };
  list.replaceChildren(...wanted.map(({ items, amount }) => el("li", {}, el("img", { src:items[0].icone || "assets/icons/kuchiyose.png", alt:"", loading:"lazy" }),
    el("div", {}, el("strong", { textContent:items[0].nome }), el("small", { className:"merchant-rank", textContent:`Rank ${items[0].ranking}` }), el("small", { textContent:`${amount} na bolsa` })),
    el("div", { className:"merchant-sell" }, sellButton(items, 1, amount > 1 ? "Vender 1" : "Vender"), amount > 1 && sellButton(items, amount, `Vender ${amount}`)))),
    ...(refused || !wanted.length ? [el("li", { className:"merchant-empty", textContent:`${wanted.length ? "" : "Nada na sua bolsa interessa a ele agora. "}${refused ? `Ele não compra ${refused} ${refused > 1 ? "itens" : "item"} seu${refused > 1 ? "s" : ""}: matéria-prima, comida caseira, kit inicial, itens roubados, amaldiçoados ou de rank S.` : ""}` })] : []));
}
async function openStall(merchant) {
  if (!dialog) buildDialog();
  const { route, road, sprite } = merchant, turn = ++visit, live = () => turn === visit && dialog.open;
  const cart = el("i", { className:"merchant-cart" }); cart.style.backgroundImage = sprite;
  const close = el("button", { type:"button", className:"merchant-close", textContent:"×", onclick:() => dialog.close() });
  close.setAttribute("aria-label", "Fechar");
  const purse = el("p", { className:"merchant-purse" }), message = el("p", { className:"merchant-message" }), shelf = el("ul"), selling = el("ul", { hidden:true });
  const tabs = el("div", { className:"merchant-tabs", hidden:true });
  message.setAttribute("role", "status");
  dialog.classList.toggle("negro", Boolean(route.negro));
  dialog.classList.toggle("contrabando", Boolean(route.contrabando));
  dialog.replaceChildren(
    el("header", {}, el("div", {}, el("h2", { id:"merchant-title", textContent:route.mercador }), el("small", { textContent:`${route.nome}: ${road.de} ↔ ${road.para}` })), close),
    el("div", { className:`merchant-road${route.barco ? " mar" : ""}` }, cart),
    el("p", { className:"merchant-speech", textContent:`“${route.fala}”` }),
    el("h3", { textContent:route.contrabando ? "Contrabando do porão" : route.negro ? "Peças que ninguém reclamou" : stallFor(routes, route).nome }),
    ...(route.negro ? [el("p", { textContent:route.contrabando ? "Carga roubada, proibida ou salva de naufrágio. Quem leva a peça leva o problema junto."
      : "Uma aura esverdeada envolve algumas peças. Nenhum ninja sensorial soube dizer que chakra é esse." })] : []), purse, tabs, shelf, selling, message,
    el("p", { className:"merchant-note", textContent:route.negro ? "Das peças marcadas, só existe uma de cada. Ele parte às 19h (Brasília), e ninguém sabe quando volta."
      : "A mercadoria muda todo dia às 19h (Brasília). O estoque é o mesmo da loja. Ele paga 15% abaixo da loja pelo que comprar de você." }));
  message.textContent = route.contrabando ? "O porão range…" : route.negro ? "As trancas se abrem sozinhas…" : "Abrindo a lona…";
  if (!dialog.open) dialog.showModal();
  try {
    const fichaId = options.fichaId();
    const [goods, ficha] = await Promise.all([offerOf(route), getDoc(doc(db, "fichas", fichaId))]);
    if (!live()) return;
    let balance = Number(ficha.data()?.ryous || 0);
    const frozen = ficha.data()?.progressionStatus === "legacy_frozen";  // o banco recusa compra de ficha legada
    const rows = goods.map(item => {
      let { left } = item, sure = false;
      const stock = el("small"), buy = el("button", { type:"button" });
      const update = () => {
        stock.textContent = item.marcada ? (left ? "Peça única" : "Alguém já levou") : left ? `Restam ${left}` : "Esgotado";
        buy.disabled = frozen || !left || balance < item.preco;
        buy.textContent = !left ? (item.marcada ? "Levada" : "Esgotado") : frozen || balance < item.preco ? ryous(item.preco) : sure ? "Confirmar compra" : `Comprar · ${ryous(item.preco)}`;
        buy.classList.toggle("certeza", sure && !buy.disabled);
      };
      buy.addEventListener("click", async () => {
        if (!sure) { rows.forEach(row => row.reset()); sure = true; update(); return; }
        sure = false;
        rows.forEach(row => row.lock());
        message.textContent = "Fechando negócio…";
        try {
          let aviso;
          ({ ryous:balance, restam:left, aviso } = await item.buy(fichaId, item));
          message.textContent = [`${item.nome} foi para a sua bolsa.`, aviso].filter(Boolean).join(" ");
        } catch (error) {
          message.textContent = error.code === "permission-denied" ? "O banco recusou a compra. Nenhum ryou foi gasto." : error.message;
        }
        purse.textContent = `Você tem ${ryous(balance)}`;
        rows.forEach(row => row.update());
      });
      const image = el("img", { src:item.icone || "assets/icons/kuchiyose.png", alt:"", loading:"lazy" });
      const frame = el("div", { className:"merchant-image" }, image, ...(item.marcada ? [el("i"), el("i"), el("i")] : []));
      const node = el("li", { className:item.marcada ? `marcada rank-${item.ranking.toLowerCase()} fx-${ITEM_FX[item.forma] || "flutua"}` : "" }, frame, el("div", {}, item.marcada && el("small", { className:"merchant-seal", textContent:`${item.contrabando ? "Contrabando" : "Amaldiçoado"} · rank ${item.ranking}` }), el("strong", { textContent:item.nome + (item.pacote > 1 ? ` (${item.pacote} unidades)` : "") }),
        el("small", { className:"merchant-rank", textContent:`Rank ${storefrontRank(item)} · ${ryous(item.preco)}` }), ...(item.marcada
          ? [el("p", { textContent:item.historia }), item.dano_base || item.def ? el("p", { textContent:item.dano_base ? `Dano ${item.dano_base} · +${item.bonus_tecnica} em técnica · arma ${item.classe}` : `${item.slot} · DEF ${item.def}` }) : null,
            el("p", { className:"merchant-effect", textContent:`✦ Efeito especial: ${item.efeito}` }), el("p", { className:"merchant-curse", textContent:`${riskName(item)}: ${item.maldicao}` })]
          : [el("p", { textContent:item.descricao || "" })]), stock), buy);
      return { node, update, lock:() => { buy.disabled = true; }, reset:() => { sure = false; update(); } };
    });
    // As carroças comuns também compram da bolsa. A bolsa só é lida quando o jogador abre a aba.
    if (!route.negro && !frozen) {
      const showBag = () => fillBag({ list:selling, message, fichaId, live, onSold(value) {
        balance = value;
        purse.textContent = `Você tem ${ryous(balance)}`;
        rows.forEach(row => row.update());
      } });
      const choose = (chosen, sell) => {
        for (const tab of tabs.children) tab.setAttribute("aria-pressed", String(tab === chosen));
        shelf.hidden = sell; selling.hidden = !sell; message.textContent = "";
        if (sell) showBag();
      };
      const buyTab = el("button", { type:"button", textContent:"Comprar", onclick:() => choose(buyTab, false) });
      const sellTab = el("button", { type:"button", textContent:"Vender da bolsa", onclick:() => choose(sellTab, true) });
      buyTab.setAttribute("aria-pressed", "true"); sellTab.setAttribute("aria-pressed", "false");
      tabs.append(buyTab, sellTab);
      tabs.hidden = false;
    }
    rows.forEach(row => row.update());
    shelf.replaceChildren(...rows.map(row => row.node));
    purse.textContent = `Você tem ${ryous(balance)}`;
    message.textContent = frozen ? "Esta ficha é antiga e está congelada. Para comprar, troque de ficha em “Jogando como”." : goods.length ? "" : "Não há nada à venda agora. Tente de novo mais tarde.";
  } catch (error) {
    console.warn("Mercador indisponível", error);
    if (live()) message.textContent = "Não deu para abrir a banca agora. Feche e toque no mercador de novo.";
  }
}
