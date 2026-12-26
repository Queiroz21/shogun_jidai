// Mercadores que andam pelas rotas comerciais do mapa mundi. A posição sai só do relógio: todos os jogadores veem
// a mesma carroça no mesmo lugar, sem gravar nada no banco. Rotas e falas em data/mercadores.json.
import { db } from "./oauth.js";
import { collection, doc, getDoc, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { cyclePrice, ryous, stockCycle, stockCycleOffsetMs, stockLimits } from "./economia-exploracao.js?v=caixas1";
import { comprarDaLoja, readCatalogs, readKitStaples, storefrontRank } from "./loja-comum.js?v=mercadores1";

const MINUTE = 60000, DAY = 24 * 60 * MINUTE;
const KM_PER_MINUTE = 150;   // passo da carroça no mapa, em tempo real
const REST_MS = 4 * MINUTE;  // parada em cada ponta antes de voltar
const KM_PER_UNIT = 40;      // viewBox 150x100 = 6000x4000 km
// Uma banca por mercador; a cada dia (19h de Brasília) elas trocam de dono e de mercadoria.
const STALLS = [
  { nome:"Armas de estrada", tipos:["Armas"] },
  { nome:"Armaduras e proteções", tipos:["Armaduras"] },
  { nome:"Pergaminhos e selos", tipos:["Pergaminhos"] },
  { nome:"Remédios e fumaças", tipos:["Poção", "Consumível"] },
  { nome:"Comida de viagem", tipos:["Bento", "Material"] }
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
  return shuffled(STALLS, `banca:${day}`, stall => stall.nome)[routes.indexOf(route) % STALLS.length];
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

let merchants = [], routes = [], options = null, stage = null, list = null;
const whereText = ({ route, now }) => {
  const minutes = Math.max(1, Math.ceil(now.left / MINUTE)), place = now.back ? route.de : route.para;
  return now.resting ? `Parado em ${place}, parte em ${minutes} min` : `A caminho de ${place}, chega em ${minutes} min`;
};
function step() {
  if (document.hidden) return;
  for (const merchant of merchants) {
    const { route, line, km, pin } = merchant;
    const now = merchant.now = journeyAt(route, km), length = line.getTotalLength(), at = now.fraction * length;
    const point = line.getPointAtLength(at);
    merchant.x = point.x / 1.5; merchant.y = point.y;
    pin.style.left = `${merchant.x}%`; pin.style.top = `${merchant.y}%`;
    pin.classList.toggle("parado", now.resting);
    // O lado só vira com avanço de verdade, para a carroça não tremer em trechos quase verticais.
    const ahead = line.getPointAtLength(Math.max(0, Math.min(length, at + (now.back ? -1.5 : 1.5))));
    if (!now.resting && Math.abs(ahead.x - point.x) > .35) pin.classList.toggle("para-esquerda", ahead.x < point.x);
    pin.hidden = !options.canSee(merchant);
  }
}
function renderList() {
  if (document.hidden) return;
  for (const merchant of merchants) {
    merchant.card.hidden = merchant.pin.hidden;
    merchant.status.textContent = whereText(merchant);
  }
  list.querySelector("p").hidden = merchants.some(merchant => !merchant.pin.hidden);
}

// view: canSee(ponto), busy() enquanto se traça rota ou posiciona algo, fichaId() e focus(ponto).
export async function startMerchants(view) {
  const response = await fetch("data/mercadores.json?v=mercadores1");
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
    line.setAttribute("d", curve(route.pontos));
    if (route.barco) line.classList.add("mar");
    svg.append(line);
    const sprite = `url("assets/map-icons/mercadores/${route.sprite}.png?v=1")`;
    const icon = el("i"); icon.style.backgroundImage = sprite;
    const pin = el("button", { type:"button", className:"merchant-pin", title:`${route.mercador} · ${route.nome}` }, icon, el("span", { textContent:route.mercador }));
    pin.dataset.merchant = route.id;
    const status = el("small");
    const card = el("button", { type:"button", className:"location-card merchant-card" }, el("span", {}, el("strong", { textContent:`${route.barco ? "⛵" : "🐂"} ${route.mercador}` }), el("small", { textContent:route.nome }), status));
    const merchant = { route, line, pin, card, status, sprite, km:line.getTotalLength() * KM_PER_UNIT };
    pin.addEventListener("click", event => {
      if (options.busy()) return;  // o toque segue para o mapa e marca o ponto
      event.stopPropagation();
      openStall(merchant);
    });
    card.addEventListener("click", () => { if (!options.busy()) options.focus(merchant); });
    pins.append(pin); list.append(card);
    return merchant;
  });
  step(); renderList();
  setInterval(step, 200);
  setInterval(renderList, 5000);
  document.addEventListener("visibilitychange", () => { step(); renderList(); });
  window.addEventListener("map-knowledge-changed", () => { step(); renderList(); });
  window.dispatchEvent(new Event("map-knowledge-changed"));  // aplica o filtro salvo (mapa-zonas.js)
}

// ---------- Banca ----------
let dialog = null, visit = 0;
function buildDialog() {
  dialog = el("dialog", { id:"merchant-dialog" });
  dialog.setAttribute("aria-labelledby", "merchant-title");
  dialog.addEventListener("close", () => { visit++; });
  document.body.append(dialog);
}
async function openStall(merchant) {
  if (!dialog) buildDialog();
  const { route, sprite } = merchant, turn = ++visit, live = () => turn === visit && dialog.open;
  const day = merchantDay(), stall = stallFor(routes, route, day);
  const cart = el("i", { className:`merchant-cart${route.barco ? " mar" : ""}` }); cart.style.backgroundImage = sprite;
  const close = el("button", { type:"button", className:"merchant-close", textContent:"×", onclick:() => dialog.close() });
  close.setAttribute("aria-label", "Fechar");
  const purse = el("p", { className:"merchant-purse" }), message = el("p", { className:"merchant-message" }), shelf = el("ul");
  message.setAttribute("role", "status");
  dialog.replaceChildren(
    el("header", {}, el("div", {}, el("h2", { id:"merchant-title", textContent:route.mercador }), el("small", { textContent:`${route.nome}: ${route.de} ↔ ${route.para}` })), close),
    el("div", { className:`merchant-road${route.barco ? " mar" : ""}` }, cart),
    el("p", { className:"merchant-speech", textContent:`“${route.fala}”` }),
    el("h3", { textContent:stall.nome }), purse, shelf, message,
    el("p", { className:"merchant-note", textContent:"A mercadoria muda todo dia às 19h (Brasília). O estoque é o mesmo da loja." }));
  message.textContent = "Abrindo a lona…";
  if (!dialog.open) dialog.showModal();
  try {
    const fichaId = options.fichaId(), cycle = stockCycle();
    const [catalog, ficha, sold] = await Promise.all([loadCatalog(), getDoc(doc(db, "fichas", fichaId)), getDocs(collection(db, "store_stock", String(cycle), "items"))]);
    if (!live()) return;
    const counts = new Map(sold.docs.map(entry => [entry.id, entry.data().sold]));
    const goods = goodsFor(route, stall, catalog, day, cycle);
    let balance = Number(ficha.data()?.ryous || 0);
    const rows = goods.map(item => {
      let left = Math.max(0, stockLimits[storefrontRank(item)] - (counts.get(item.id) || 0)), sure = false;
      const stock = el("small"), buy = el("button", { type:"button" });
      const update = () => {
        stock.textContent = left ? `Restam ${left}` : "Esgotado";
        buy.disabled = !left || balance < item.preco;
        buy.textContent = !left ? "Esgotado" : balance < item.preco ? "Ryous insuficientes" : sure ? "Confirmar compra" : `Comprar · ${ryous(item.preco)}`;
        buy.classList.toggle("certeza", sure && !buy.disabled);
      };
      buy.addEventListener("click", async () => {
        if (!sure) { rows.forEach(row => row.reset()); sure = true; update(); return; }
        sure = false;
        rows.forEach(row => row.lock());
        message.textContent = "Fechando negócio…";
        try {
          ({ ryous:balance, restam:left } = await comprarDaLoja(fichaId, item));
          message.textContent = `${item.nome} foi para a sua bolsa.`;
        } catch (error) {
          message.textContent = error.code === "permission-denied" ? "O banco recusou a compra. Nenhum ryou foi gasto." : error.message;
        }
        purse.textContent = `Você tem ${ryous(balance)}`;
        rows.forEach(row => row.update());
      });
      const image = el("img", { src:item.icone || "assets/icons/kuchiyose.png", alt:"", loading:"lazy" });
      const node = el("li", {}, image, el("div", {}, el("strong", { textContent:item.nome + (item.pacote > 1 ? ` (${item.pacote} unidades)` : "") }),
        el("small", { className:"merchant-rank", textContent:`Rank ${storefrontRank(item)} · ${ryous(item.preco)}` }), el("p", { textContent:item.descricao || "" }), stock), buy);
      return { node, update, lock:() => { buy.disabled = true; }, reset:() => { sure = false; update(); } };
    });
    rows.forEach(row => row.update());
    shelf.replaceChildren(...rows.map(row => row.node));
    purse.textContent = `Você tem ${ryous(balance)}`;
    message.textContent = goods.length ? "" : "A carroça está vazia agora. Tente de novo mais tarde.";
  } catch (error) {
    console.warn("Mercador indisponível", error);
    if (live()) message.textContent = "Não deu para abrir a banca agora. Feche e toque no mercador de novo.";
  }
}
