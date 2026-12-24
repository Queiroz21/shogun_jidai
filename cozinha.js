// Balcão dos restaurantes e casas de chá do mapa: o jogador prepara bentos com os ingredientes do inventário
// e ouve a missão da casa. Aceitar a missão paga um bento de viagem. Missões em data/missoes-paradas.json.
import { collection, doc, getDoc, getDocs, query, runTransaction, serverTimestamp, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./oauth.js";
import { bentoRecipeId } from "./mapa-provisoes.js?v=bento2";
import { isBentoVegetable, RANK_ORDER } from "./coleta-regioes.js?v=4";
import { ryous, staplePrices } from "./economia-exploracao.js?v=carrossel2";
import { createStall } from "./cozinha-cena.js?v=cozinha1";

// O que o balcão prepara. Do rank B em diante a receita pede outros prédios (campo "onde" de data/oficios.json).
const COOK_RANKS = ["E", "D", "C"];
const REGIONS = { fogo:"Fogo", agua:"Água", ventos:"Vento", relampago:"Relâmpago", pedra:"Pedra" };
const SLOT_LABEL = { proteina:"Carne ou peixe", vegetal:"Vegetal" };
const GIVE_UP_DAYS = 3;  // espera, desde o aceite, de quem desistiu ou perdeu o prazo
const HOUR = 3600000, DAY = 24 * HOUR;
const MISSION_HOURS = { E:2, D:6, C:12 };  // prazo em tempo real, do aceite até a cena ser enviada
const TEA_DISCOUNT = .15;  // casa de chá: desconto sobre o preço fixo da loja
const APPROVED = ["completed", "approved"];

const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.flat().filter(child => child != null && child !== false));
  return node;
};
const plain = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
const rankAtLeast = (rank, minimum) => RANK_ORDER.indexOf(rank || "E") >= RANK_ORDER.indexOf(minimum);
const missionDeadline = mission => mission.aceitaEm + MISSION_HOURS[mission.rank] * HOUR;
const timeLeft = time => {
  const total = Math.max(0, Math.floor((time - Date.now()) / 1000)), two = value => String(value).padStart(2, "0");
  return `${two(Math.floor(total / 3600))}:${two(Math.floor(total / 60) % 60)}:${two(total % 60)}`;
};
const capital = text => text.charAt(0).toUpperCase() + text.slice(1);

// ---------- Catálogo ----------
let catalogPromise = null;
const loadJson = async url => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Não foi possível carregar ${url}`);
  return response.json();
};
const loadCatalog = () => catalogPromise ||= Promise.all([
  loadJson("data/oficios.json?v=animais2"), loadJson("data/craft.json?v=consumiveis3"),
  loadJson("data/missoes-paradas.json?v=1"), loadJson("data/zonas-mundo.json?v=clas3")
]).then(([oficios, craft, missions, zones]) => {
  const byId = new Map(), byName = new Map(), profiles = new Map();
  const add = (entry, kind, icon) => {
    const item = { id:entry.id, nome:entry.nome, funcao:entry.funcao, rank:entry.rank || "E", kind, icon, origem:entry.origem || entry.id };
    byId.set(entry.id, item);
    if (!byName.has(plain(entry.nome))) byName.set(plain(entry.nome), item);
  };
  for (const entry of craft.itens) add(entry, isBentoVegetable(entry) ? "vegetal" : "item", entry.loja?.icone);
  for (const entry of [...oficios.materiais_oficio, ...oficios.pergaminhos]) add(entry, "item", `assets/itens/${entry.sprite || entry.id}.png`);
  for (const animal of [...oficios.animais, ...oficios.peixes]) if (animal.bento?.proteina) {
    add(animal, "proteina", animal.sprite && `assets/itens/${animal.sprite}.png`);
    profiles.set(animal.id, animal.bento.bonus_perfil);
  }
  for (const entry of oficios.materiais) if (entry.tipo === "proteina" && profiles.has(entry.origem)) add(entry, "proteina");
  return { bentos:oficios.bentos, byId, byName, profiles, missions, areas:zones.areas };
}).catch(error => { catalogPromise = null; throw error; });

// ---------- Inventário ----------
const available = item => {
  if (!item || item.vendido || item.forSale || item.consumido) return 0;
  const amount = Number(item.quantidade ?? 1);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : 0;
};
// Junta as pilhas do mesmo ingrediente. O item da loja traz prefixo no catalogId; o entregue pela ADM pode vir só com o nome.
async function loadPantry(fichaId, catalog) {
  const snapshot = await getDocs(collection(db, "player_inventory", fichaId, "items"));
  const pantry = new Map();
  for (const entry of snapshot.docs) {
    const item = entry.data(), amount = available(item);
    if (!amount) continue;
    const known = catalog.byId.get(String(item.catalogId || "").replace(/^(basico-|oficio-)/, "")) || catalog.byName.get(plain(item.nome));
    if (!known) continue;
    const stack = pantry.get(known.id) || { ...known, icon:item.icone || known.icon, total:0, docs:[] };
    stack.total += amount;
    stack.docs.push(entry.id);
    pantry.set(known.id, stack);
  }
  return pantry;
}

// Uma linha por unidade pedida: { label, options } com as pilhas do jogador que servem ali, da mais simples para a mais rara.
function recipeLines(bento, catalog, pantry) {
  const simpleFirst = (a, b) => RANK_ORDER.indexOf(a.rank) - RANK_ORDER.indexOf(b.rank) || a.nome.localeCompare(b.nome, "pt");
  return bento.receita.flatMap(slot => {
    if (slot.categoria) {
      const options = [...pantry.values()].filter(item => item.kind === slot.categoria && rankAtLeast(item.rank, slot.rank_min)).sort(simpleFirst);
      return Array.from({ length:slot.qtd }, () => ({ label:`${SLOT_LABEL[slot.categoria]} rank ${slot.rank_min} ou maior`, options, kind:slot.categoria }));
    }
    return slot.itens.flatMap(entry => {
      const id = typeof entry === "string" ? entry : entry.novo || entry.item;
      const quantity = (typeof entry === "string" ? slot.qtd : entry.qtd) || 1;
      return Array.from({ length:quantity }, () => ({ label:catalog.byId.get(id)?.nome || id, options:pantry.has(id) ? [pantry.get(id)] : [], kind:"item" }));
    });
  });
}
// Escolha inicial: a primeira pilha que ainda tem unidade livre.
function fillLines(lines) {
  const used = new Map();
  for (const line of lines) {
    line.chosen = line.options.find(item => (used.get(item.id) || 0) < item.total)?.id || "";
    if (line.chosen) used.set(line.chosen, (used.get(line.chosen) || 0) + 1);
  }
  return lines;
}
function chosenAmounts(lines) {
  const amounts = new Map();
  for (const line of lines) if (line.chosen) amounts.set(line.chosen, (amounts.get(line.chosen) || 0) + 1);
  return amounts;
}

const bentoItem = (bento, extra) => ({
  nome:bento.nome, descricao:[bento.propriedade, bento.bonus_regiao, extra.bonus].filter(Boolean).join(" "),
  icone:`assets/itens/${bento.sprite}.png`, preco:0, ranking:bento.rank, regiao:bento.regiao, type:"Bento", catalogId:bento.id,
  quantidade:1, adquiridoEm:serverTimestamp(), ...extra.origin
});

// Gasta os ingredientes e cria o bento no mesmo passo: ou acontece tudo, ou nada.
async function cook({ fichaId, stop, bento, lines, pantry, catalog }) {
  const items = collection(db, "player_inventory", fichaId, "items");
  const protein = lines.find(line => line.kind === "proteina");
  const bonus = catalog.profiles.get(pantry.get(protein?.chosen)?.origem);
  await runTransaction(db, async transaction => {
    const spends = [];
    for (const [id, amount] of chosenAmounts(lines)) {
      let missing = amount;
      for (const docId of pantry.get(id).docs) {
        if (!missing) break;
        const ref = doc(items, docId), snapshot = await transaction.get(ref);
        const have = snapshot.exists() ? available(snapshot.data()) : 0, take = Math.min(have, missing);
        if (take) spends.push({ ref, remaining:have - take });
        missing -= take;
      }
      if (missing) throw new Error(`Faltou ${pantry.get(id).nome} no inventário. Confira os ingredientes e tente de novo.`);
    }
    for (const { ref, remaining } of spends) {
      transaction.update(ref, remaining ? { quantidade:remaining } : { vendido:true, vendidoEm:serverTimestamp() });
    }
    transaction.set(doc(items), bentoItem(bento, { bonus, origin:{ preparadoEm:stop.name } }));
  });
}

// ---------- Despensa da casa de chá ----------
// Ingredientes de bento que a loja vende com preço fixo, com desconto. Não mexe no estoque da loja.
function teaGoods(catalog) {
  const used = new Set(catalog.bentos.filter(bento => COOK_RANKS.includes(bento.rank)).flatMap(bento => bento.receita)
    .flatMap(slot => slot.itens || []).map(entry => typeof entry === "string" ? entry : entry.novo || entry.item));
  return Object.entries(staplePrices).flatMap(([rank, prices]) => Object.entries(prices).filter(([id]) => used.has(id))
    .map(([id, price]) => ({ ...catalog.byId.get(id), rank, full:price, price:Math.round(price * (1 - TEA_DISCOUNT)) })));
}
async function buyGood({ fichaId, stop, good, amount }) {
  return runTransaction(db, async transaction => {
    const ref = doc(db, "fichas", fichaId), snapshot = await transaction.get(ref);
    const balance = Number(snapshot.data()?.ryous || 0), left = balance - good.price * amount;
    if (left < 0) throw new Error(`Faltam ${ryous(-left)}.`);
    transaction.update(ref, { ryous:left });
    transaction.set(doc(collection(db, "player_inventory", fichaId, "items")), {
      nome:good.nome, descricao:good.funcao || "", icone:good.icon || "", preco:good.price, ranking:good.rank, type:"Material",
      catalogId:good.id, quantidade:amount, adquiridoEm:serverTimestamp(), compradoEm:stop.name });
    return left;
  });
}

// ---------- Missões ----------
// Ficam em fichas/{id}.missaoParada = { aberta, feitas:[ids], livreEm }. Uma aberta por vez.
const missionState = ficha => ({ aberta:null, feitas:[], livreEm:0, ...(ficha?.missaoParada || {}) });

async function changeMissions(fichaId, change) {
  return runTransaction(db, async transaction => {
    const ref = doc(db, "fichas", fichaId), snapshot = await transaction.get(ref);
    if (!snapshot.exists()) throw new Error("Ficha não encontrada.");
    if (snapshot.data().progressionStatus === "legacy_frozen") throw new Error("Esta ficha é antiga e está congelada. Use a sua ficha nova.");
    const next = change(missionState(snapshot.data()), transaction);
    transaction.update(ref, { missaoParada:next });
    return next;
  });
}
const acceptMission = ({ fichaId, stop, mission, bento }) => changeMissions(fichaId, (state, transaction) => {
  if (state.aberta) throw new Error(`Você já tem uma missão aberta: ${state.aberta.titulo}.`);
  if (state.feitas.includes(mission.id)) throw new Error("Você já fez esta missão.");
  if (state.livreEm > Date.now()) throw new Error("Sua última missão não foi cumprida. Volte mais tarde.");
  transaction.set(doc(collection(db, "player_inventory", fichaId, "items")),
    bentoItem(bento, { origin:{ presenteDe:stop.name, missaoId:mission.id } }));
  return { ...state, aberta:{ id:mission.id, titulo:mission.titulo, texto:mission.texto, objetivo:mission.objetivo, rank:mission.rank,
    paradaId:stop.id, parada:stop.name, bento:bento.nome, aceitaEm:Date.now() } };
});
// Missão encerrada não volta a ser oferecida. Quem desiste ou perde o prazo fica com o bento, mas espera para pegar outra.
const closeMission = (fichaId, id, failed) => changeMissions(fichaId, state => state.aberta?.id !== id ? state : {
  aberta:null, feitas:[...state.feitas, id], livreEm:failed ? state.aberta.aceitaEm + GIVE_UP_DAYS * DAY : 0 });

// Situação da missão aberta conforme o pedido de XP que a cita (campo "missao", gravado por solicitar_xp.js).
async function missionScene(uid, fichaId, mission) {
  const snapshot = await getDocs(query(collection(db, "xp_requests"), where("requesterId", "==", uid)));
  const scenes = snapshot.docs.map(entry => entry.data())
    .filter(scene => scene.missao?.id === mission.id && scene.missao.fichaId === fichaId && scene.status !== "cancelled");
  return scenes.some(scene => APPROVED.includes(scene.status)) ? "approved" : scenes.length ? "pending" : "none";
}

// ---------- Janela ----------
let dialog = null, stall = null, session = 0, clock = 0;
const part = name => dialog.querySelector(`.kitchen-${name}`);

function buildDialog() {
  const canvas = el("canvas", { className:"kitchen-scene", width:240, height:120, role:"img" });
  dialog = el("dialog", { id:"kitchen-dialog", "aria-labelledby":"kitchen-title" },
    el("header", {}, el("h2", { id:"kitchen-title" }),
      el("button", { type:"button", className:"kitchen-close", "aria-label":"Sair do balcão", onclick:() => dialog.close() }, "×")),
    el("div", { className:"kitchen-stage" }, canvas,
      el("button", { type:"button", className:"kitchen-skip", hidden:true, onclick:() => stall.skip() }, "Pular")),
    el("p", { className:"kitchen-speech", role:"status" }),
    el("section", { className:"kitchen-mission", hidden:true }),
    el("section", { className:"kitchen-cook" }),
    el("section", { className:"kitchen-shop", hidden:true }));
  dialog.addEventListener("close", () => { session++; clearInterval(clock); stall.stop(); });
  document.body.append(dialog);
  stall = createStall(canvas);
}
const say = text => { part("speech").textContent = text; };

async function play(bento, icons) {
  dialog.classList.add("is-cooking");
  part("skip").hidden = false;
  await stall.cook({ bento:`assets/itens/${bento.sprite}.png`, icons, onStep:say });
  part("skip").hidden = true;
  dialog.classList.remove("is-cooking");
}

// stop = marcador do mapa (id, name, type, x, y); area = região do mapa mundi onde ele está.
export async function openKitchen({ stop, area, uid, fichaId }) {
  if (!dialog) buildDialog();
  const turn = ++session, live = () => turn === session && dialog.open;
  document.getElementById("kitchen-title").textContent = stop.name;
  dialog.dataset.type = stop.type;
  part("mission").hidden = part("shop").hidden = true;
  part("cook").replaceChildren();
  part("skip").hidden = true;
  dialog.classList.remove("is-cooking");
  say("Entre, a panela já está no fogo…");
  stall.start({ type:stop.type, woman:false });
  if (!dialog.open) dialog.showModal();
  let catalog, pantry;
  try {
    catalog = await loadCatalog();
    pantry = await loadPantry(fichaId, catalog);
  } catch (error) {
    if (live()) say(`Não deu para abrir a cozinha: ${error.message}`);
    return;
  }
  if (!live()) return;
  const house = catalog.missions[stop.id];  // paradas criadas pela ADM cozinham, mas não têm missões
  const host = house?.dono || "a cozinha";
  stall.start({ type:stop.type, woman:/^(dona|tia|a dona)/i.test(host) });
  say(house ? `${capital(host)}: “Puxe um banco! O que vai querer levar para a estrada?”` : "Puxe um banco! O que vai querer levar para a estrada?");

  const context = { stop, uid, fichaId, catalog, host, house, live, pantry, rank:"E",
    fixedRegion:REGIONS[area?.categoria] ? area.categoria : "",
    region:REGIONS[area?.categoria] ? area.categoria : house?.regiao || "fogo" };
  renderCook(context);
  if (stop.type === "casa-de-cha") renderShop(context).catch(error => console.warn("Despensa indisponível", error));
  if (house) renderMission(context).catch(error => {
    if (!live()) return;
    console.warn("Missão da casa indisponível", error);
    showMission(el("p", {}, "Não deu para carregar a missão da casa agora. A cozinha funciona normalmente."));
  });
}

const showMission = (...content) => { clearInterval(clock); part("mission").hidden = false; part("mission").replaceChildren(...content.filter(Boolean)); };

async function renderMission(context) {
  const { stop, uid, fichaId, catalog, house, host, live } = context;
  let state = missionState((await getDoc(doc(db, "fichas", fichaId))).data());
  if (state.aberta) {
    const status = await missionScene(uid, fichaId, state.aberta);
    if (!live()) return;
    const done = state.aberta, late = status === "none" && missionDeadline(done) <= Date.now();
    if (status !== "approved" && !late) return showOpenMission(context, done, status);
    state = await closeMission(fichaId, done.id, late);
    if (!live()) return;
    say(late ? `O prazo da missão “${done.titulo}” (${done.parada}) acabou.` : done.paradaId === stop.id ? `${capital(host)}: “${done.titulo}: missão cumprida! Obrigado pela ajuda.”` : `Missão “${done.titulo}” (${done.parada}) cumprida!`);
  }
  if (!live()) return;
  if (state.livreEm > Date.now()) {
    return showMission(el("p", {}, `Sua última missão não foi cumprida. As casas voltam a pedir ajuda em ${new Date(state.livreEm).toLocaleString("pt-BR", { dateStyle:"short", timeStyle:"short" })}.`));
  }
  const open = house.missoes.filter(mission => !state.feitas.includes(mission.id));
  if (!open.length) return showMission(el("p", {}, `Você já ajudou esta casa em tudo. ${capital(host)} agradece!`));
  const mission = open[Math.floor(Math.random() * open.length)];
  const bento = catalog.bentos.find(entry => entry.id === bentoRecipeId(mission.rank, house.regiao));
  const message = el("small", { className:"kitchen-message", role:"alert" });
  const accept = el("button", { type:"button", className:"kitchen-primary", onclick:async () => {
    accept.disabled = refuse.disabled = true;
    message.textContent = "Combinando…";
    try {
      const next = await acceptMission({ fichaId, stop, mission, bento });
      if (!live()) return;
      showOpenMission(context, next.aberta, "none");
      await play(bento, []);
      if (live()) say(`${capital(host)}: “Este ${bento.nome} é por conta da casa. Boa viagem!” O bento já está no seu inventário.`);
    } catch (error) {
      message.textContent = error.message;
      accept.disabled = refuse.disabled = false;
    }
  } }, "Aceitar missão");
  const refuse = el("button", { type:"button", onclick:() => {
    part("mission").hidden = true;
    say(`${capital(host)}: “Sem problema! Na próxima visita eu conto outra.”`);
  } }, "Agora não");
  showMission(
    el("h3", {}, `📜 ${mission.titulo} `, el("span", { className:"kitchen-rank" }, `Rank ${mission.rank}`)),
    el("p", {}, mission.texto),
    el("p", {}, el("b", {}, "Missão: "), mission.objetivo),
    el("p", {}, el("b", {}, "Prazo: "), `${MISSION_HOURS[mission.rank]} horas em tempo real, a partir do aceite. O relógio para quando você envia a cena em Solicitar XP.`),
    el("p", { className:"kitchen-reward" }, el("img", { src:`assets/itens/${bento.sprite}.png`, alt:"" }),
      el("span", {}, "Se aceitar, a casa paga o bento da viagem: ", el("b", {}, bento.nome), ", na hora.")),
    el("div", { className:"kitchen-actions" }, accept, refuse), message);
}
function showOpenMission(context, mission, status) {
  const message = el("small", { className:"kitchen-message", role:"alert" });
  const giveUp = el("button", { type:"button", onclick:async () => {
    if (!giveUp.dataset.sure) {
      giveUp.dataset.sure = "1";
      giveUp.textContent = "Desistir mesmo";
      message.textContent = `Você fica com o bento, mas só poderá aceitar outra missão ${GIVE_UP_DAYS} dias depois de ter aceitado esta.`;
      return;
    }
    giveUp.disabled = true;
    try {
      await closeMission(context.fichaId, mission.id, true);
      if (context.live()) await renderMission(context);
    } catch (error) { message.textContent = error.message; giveUp.disabled = false; }
  } }, "Desistir");
  const deadline = missionDeadline(mission), left = el("b", { className:"kitchen-clock", role:"timer" }, timeLeft(deadline));
  showMission(
    el("h3", {}, `📜 Sua missão: ${mission.titulo} `, el("span", { className:"kitchen-rank" }, `Rank ${mission.rank}`)),
    el("p", {}, mission.texto),
    el("p", {}, el("b", {}, "Missão: "), mission.objetivo),
    status === "pending" ? null : el("p", {}, "⏳ Tempo restante: ", left),
    el("p", { className:"kitchen-note" }, status === "pending"
      ? "O relógio parou: a cena já foi enviada e espera a validação. Quando a ADM aprovar, a missão se encerra e as casas voltam a pedir ajuda."
      : `Pedido da casa ${mission.parada}. Escreva a cena, envie em Solicitar XP e marque esta missão no formulário.`),
    status === "pending" ? null : el("div", { className:"kitchen-actions" },
      el("a", { className:"kitchen-primary", href:"solicitar_xp.html" }, "Enviar a cena"), giveUp),
    message);
  if (status !== "pending") clock = setInterval(() => {
    left.textContent = timeLeft(deadline);
    if (deadline > Date.now()) return;
    clearInterval(clock);
    renderMission(context).catch(error => { message.textContent = error.message; });
  }, 1000);
}

async function renderShop(context) {
  const { catalog, fichaId, stop, live } = context;
  let balance = Number((await getDoc(doc(db, "fichas", fichaId))).data()?.ryous || 0);
  if (!live()) return;
  const purse = el("b", {}, ryous(balance)), message = el("small", { className:"kitchen-message", role:"status" });
  const rows = teaGoods(catalog).map(good => {
    const amount = el("input", { type:"number", min:1, max:99, value:1, "aria-label":`Quantidade de ${good.nome}` });
    const buy = el("button", { type:"button" });
    const update = () => { const count = Number(amount.value), ok = Number.isInteger(count) && count >= 1 && count <= 99;
      buy.disabled = !ok || good.price * count > balance; buy.textContent = ok ? `Comprar · ${ryous(good.price * count)}` : "Comprar"; };
    amount.addEventListener("input", update);
    buy.addEventListener("click", async () => {
      const count = Number(amount.value);
      buy.disabled = true;
      message.textContent = "Comprando…";
      try {
        balance = await buyGood({ fichaId, stop, good, amount:count });
        if (!live()) return;
        purse.textContent = ryous(balance);
        message.textContent = `${count}× ${good.nome} no seu inventário.`;
        context.pantry = await loadPantry(fichaId, catalog);
        if (live()) renderCook(context);
      } catch (error) { message.textContent = error.message; }
      for (const row of rows) row.update();
    });
    update();
    return { update, node:el("li", {}, el("img", { src:good.icon, alt:"" }),
      el("span", {}, good.nome, el("small", {}, el("s", {}, ryous(good.full)), ` ${ryous(good.price)}`)), amount, buy) };
  });
  part("shop").replaceChildren(el("h3", {}, `🏮 Despensa da casa: ${Math.round(TEA_DISCOUNT * 100)}% mais barato que na loja`),
    el("p", {}, "Você tem ", purse, "."), el("ul", {}, rows.map(row => row.node)), message);
  part("shop").hidden = false;
}

function renderCook(context) {
  const { catalog, pantry, stop, fichaId, host, live } = context;
  const bento = catalog.bentos.find(entry => entry.id === bentoRecipeId(context.rank, context.region));
  const lines = fillLines(recipeLines(bento, catalog, pantry));
  const message = el("small", { className:"kitchen-message", role:"alert" });
  const ranks = el("div", { className:"kitchen-ranks", role:"group", "aria-label":"Rank do bento" }, COOK_RANKS.map(rank =>
    el("button", { type:"button", "aria-pressed":String(rank === context.rank), onclick:() => { context.rank = rank; renderCook(context); } }, `Rank ${rank}`)));
  // Nas zonas errantes não há receita própria: a casa sabe fazer a de qualquer região.
  const region = context.fixedRegion ? null : el("label", { className:"kitchen-region" }, "Receita de ",
    el("select", { onchange:event => { context.region = event.target.value; renderCook(context); } },
      Object.entries(REGIONS).map(([id, nome]) => el("option", { value:id, selected:id === context.region }, nome))));

  const button = el("button", { type:"button", className:"kitchen-primary" }, "Preparar bento");
  const check = () => {
    const amounts = chosenAmounts(lines);
    const missing = lines.filter(line => !line.chosen).length;
    const over = [...amounts].find(([id, amount]) => amount > pantry.get(id).total);
    button.disabled = Boolean(missing || over);
    message.textContent = missing ? `Falta${missing > 1 ? "m" : ""} ${missing} ingrediente${missing > 1 ? "s" : ""} no seu inventário.`
      : over ? `Você só tem ${pantry.get(over[0]).total}× ${pantry.get(over[0]).nome}.` : "";
  };
  const list = el("ul", { className:"kitchen-slots" }, lines.map(line => {
    const icon = el("img", { alt:"" });
    const showIcon = () => { const src = pantry.get(line.chosen)?.icon; icon.hidden = !src; if (src) icon.src = src; };
    icon.addEventListener("error", () => { icon.hidden = true; });
    showIcon();
    const choice = !line.options.length ? el("span", { className:"kitchen-missing" }, "você não tem")
      : line.kind === "item" ? el("span", {}, line.chosen ? `✓ você tem ${line.options[0].total}` : `você só tem ${line.options[0].total}`)
      : el("select", { "aria-label":line.label, onchange:event => { line.chosen = event.target.value; showIcon(); check(); } },
        line.chosen ? null : el("option", { value:"" }, "Escolha"),
        line.options.map(item => el("option", { value:item.id, selected:item.id === line.chosen }, `${item.nome} (${item.rank}) · ${item.total}×`)));
    return el("li", { className:line.chosen ? "is-ready" : "" }, icon, el("span", {}, line.label), choice);
  }));

  button.addEventListener("click", async () => {
    button.disabled = true;
    message.textContent = "Separando os ingredientes…";
    try {
      await cook({ fichaId, stop, bento, lines, pantry, catalog });
      const icons = lines.map(line => pantry.get(line.chosen).icon);
      if (!live()) return;
      message.textContent = "";
      await play(bento, icons);
      if (!live()) return;
      say(`${capital(host)}: “${bento.nome}, prontinho!” Ele já está no seu inventário.`);
      context.pantry = await loadPantry(fichaId, catalog);
      if (live()) renderCook(context);
    } catch (error) {
      if (!live()) return;
      message.textContent = error.message;
      button.disabled = false;
    }
  });

  part("cook").replaceChildren(
    el("h3", {}, "🍱 Preparar um bento"), el("div", { className:"kitchen-choices" }, ranks, region),
    el("div", { className:"kitchen-bento" }, el("img", { src:`assets/itens/${bento.sprite}.png`, alt:"" }),
      el("div", {}, el("b", {}, bento.nome), el("p", {}, bento.alcance), el("p", {}, `${bento.propriedade} ${bento.bonus_regiao}`))),
    list, el("div", { className:"kitchen-actions" }, button), message,
    el("small", { className:"kitchen-note" }, "Bentos de rank B em diante pedem outros prédios. ",
      el("a", { href:`oficios.html#bento/${bento.id}` }, "Ver receitas na Wiki")));
  check();
}
