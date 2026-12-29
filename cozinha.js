// Balcão dos restaurantes e casas de chá do mapa: o jogador prepara bentos com os ingredientes do inventário
// e ouve a missão da casa. Missão cumprida (cena aprovada pela ADM) vale ryous e um bento. Missões em data/missoes-paradas.json.
import { collection, doc, getDoc, getDocs, query, runTransaction, serverTimestamp, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "./oauth.js";
import { bentoRecipeId } from "./mapa-provisoes.js?v=rotas1";
import { isBentoVegetable, RANK_ORDER } from "./coleta-regioes.js?v=4";
import { cyclePrice, ryous, staplePacks, staplePrices, stockCycle } from "./economia-exploracao.js?v=caixas1";
import { activeMission, bentoItem, endMission, GIVE_UP_DAYS, isMissionRequest, MISSION_HOURS, missionBackAt, missionDeadline, missionPrize, missionReward, missionRyous, missionState, owesBento, WAITING_LIMIT, waitMission } from "./missoes-paradas.js?v=3";
import { BOXES, boxUses } from "./caixas-bento.js?v=caixas1";
import { createStall } from "./cozinha-cena.js?v=cozinha1";

// O que o balcão prepara. Do rank B em diante a receita pede outros prédios (campo "onde" de data/oficios.json).
const COOK_RANKS = ["E", "D", "C"];
const REGIONS = { fogo:"Fogo", agua:"Água", ventos:"Vento", relampago:"Relâmpago", pedra:"Pedra" };
const SLOT_LABEL = { proteina:"Carne ou peixe", vegetal:"Vegetal" };
// Sobre o preço fixo da loja: ingredientes saem mais baratos; o bento pronto custa mais, mas serve mais gente.
const PANTRY_DISCOUNT = .15, READY_MARKUP = .25, READY_PEOPLE = 2;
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
  loadJson("data/oficios.json?v=revisao1"), loadJson("data/craft.json?v=revisao1"),
  loadJson("data/missoes-paradas.json?v=1"), loadJson("data/zonas-mundo.json?v=errantes1")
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

// Gasta os ingredientes e cria o bento no mesmo passo: ou acontece tudo, ou nada.
async function cook({ fichaId, stop, bento, lines, pantry, catalog }) {
  const items = collection(db, "player_inventory", fichaId, "items");
  const protein = lines.find(line => line.kind === "proteina");
  const bonus = catalog.profiles.get(pantry.get(protein?.chosen)?.origem);
  await runTransaction(db, async transaction => {
    const spends = [];
    let box = null;
    for (const [id, amount] of chosenAmounts(lines)) {
      let missing = amount;
      for (const docId of pantry.get(id).docs) {
        if (!missing) break;
        const ref = doc(items, docId), snapshot = await transaction.get(ref);
        const have = snapshot.exists() ? available(snapshot.data()) : 0, take = Math.min(have, missing);
        if (take) spends.push({ ref, remaining:have - take });
        // A caixa vai com o bento e volta vazia quando ele for gasto (caixas-bento.js).
        if (take && Object.hasOwn(BOXES, id)) box = { id, usados:boxUses(snapshot.data()) + 1 };
        missing -= take;
      }
      if (missing) throw new Error(`Faltou ${pantry.get(id).nome} no inventário. Confira os ingredientes e tente de novo.`);
    }
    // As regras do banco conferem que os ingredientes foram gastos neste bento.
    const cooked = doc(items);
    for (const { ref, remaining } of spends) {
      transaction.update(ref, { usadoEm:cooked.id, ...(remaining ? { quantidade:remaining } : { vendido:true, vendidoEm:serverTimestamp() }) });
    }
    transaction.set(cooked, { ...bentoItem(bento, { bonus, preparadoEm:stop.name, ...(box ? { caixa:box } : {}) }), ingredientes:spends.map(({ ref }) => ref.id), adquiridoEm:serverTimestamp() });
  });
}

// ---------- Despensa ----------
// Ingredientes de bento que a loja vende com preço fixo. Não mexe no estoque da loja.
function pantryGoods(catalog) {
  const used = new Set(catalog.bentos.filter(bento => COOK_RANKS.includes(bento.rank)).flatMap(bento => bento.receita)
    .flatMap(slot => slot.itens || []).map(entry => typeof entry === "string" ? entry : entry.novo || entry.item));
  return Object.entries(staplePrices).flatMap(([rank, prices]) => Object.entries(prices).filter(([id]) => used.has(id))
    .map(([id, price]) => {
      const pack = staplePacks[id] || 1, unit = Math.round(price / pack * (1 - PANTRY_DISCOUNT));
      return { ...catalog.byId.get(id), rank, full:price, pack, unit, price:unit * pack };
    }));
}
// Bentos prontos da região. E e D partem do preço fixo da loja; C e B, do preço sorteado na faixa da loja, que muda a cada ciclo dela.
const READY_RANKS = ["E", "D", "C", "B"];
function readyBentos(catalog, region) {
  const cycle = stockCycle();
  return READY_RANKS.flatMap(rank => {
    const bento = catalog.bentos.find(entry => entry.id === bentoRecipeId(rank, region));
    if (!bento) return [];
    const price = staplePrices[rank]?.bento || cyclePrice(rank, `oficio-${bento.id}:${cycle}`);
    return [{ id:bento.id, nome:bento.nome, icon:`assets/itens/${bento.sprite}.png`, rank, bento, cycle, price:Math.round(price * (1 + READY_MARKUP)) }];
  });
}
async function buyGood({ fichaId, stop, good, amount }) {
  if (good.cycle && good.cycle !== stockCycle()) throw new Error("Os preços acabaram de mudar. Saia do balcão e entre de novo.");
  return runTransaction(db, async transaction => {
    const ref = doc(db, "fichas", fichaId), snapshot = await transaction.get(ref);
    const balance = Number(snapshot.data()?.ryous || 0), left = balance - good.price * amount;
    if (left < 0) throw new Error(`Faltam ${ryous(-left)}.`);
    const bought = doc(collection(db, "player_inventory", fichaId, "items"));
    transaction.update(ref, { ryous:left, ultimaCompra:bought.id });
    transaction.set(bought, good.bento
      ? { ...bentoItem(good.bento, { bonus:`Serve ${READY_PEOPLE} pessoas.`, compradoEm:stop.name }), preco:good.price, pessoas:READY_PEOPLE, quantidade:amount, adquiridoEm:serverTimestamp() }
      : { nome:good.nome, descricao:good.funcao || "", icone:good.icon || "", preco:good.unit, ranking:good.rank, type:"Material",
      catalogId:good.id, quantidade:amount * good.pack, adquiridoEm:serverTimestamp(), compradoEm:stop.name });
    return left;
  });
}

// ---------- Missões ----------
// Uma aberta por vez. Regras e formato em missoes-paradas.js.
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
const acceptMission = ({ fichaId, stop, mission, bento }) => changeMissions(fichaId, state => {
  if (state.aberta) throw new Error(`Você já tem uma missão aberta: ${state.aberta.titulo}.`);
  if (Object.keys(state.esperando).length >= WAITING_LIMIT) throw new Error(`Você já tem ${WAITING_LIMIT} missões esperando a ADM.`);
  if (state.esperando[mission.id] || missionBackAt(state, mission.id) > Date.now()) throw new Error("Você já fez esta missão. Ela volta depois.");
  if (state.livreEm > Date.now()) throw new Error("Sua última missão não foi cumprida. Volte mais tarde.");
  return { ...state, aberta:{ id:mission.id, titulo:mission.titulo, texto:mission.texto, objetivo:mission.objetivo, rank:mission.rank,
    paradaId:stop.id, parada:stop.name, bento:bento.nome, bentoId:bento.id, aceitaEm:Date.now() } };
});
// Encerra a missão. Com a lista de bentos, ela foi cumprida; sem ela, o jogador desistiu ou perdeu o prazo.
// Normalmente é a avaliação da ADM que encerra e entrega o bento; aqui fica a garantia para a cena aprovada sem esse passo.
// Por aqui só sai o bento: as regras do banco não deixam o jogador creditar ryous na própria ficha.
const closeMission = (fichaId, id, bentos, cenaId) => changeMissions(fichaId, (state, transaction) => {
  const mission = activeMission(state, id);
  if (!mission) return state;
  if (bentos && owesBento(mission)) transaction.set(doc(collection(db, "player_inventory", fichaId, "items")),
    { ...missionReward(mission, bentos), cenaId, adquiridoEm:serverTimestamp() });
  return endMission(state, id, Boolean(bentos));
});

// Pedidos de XP desta ficha que citam missão de casa (campo "missao", gravado por solicitar_xp.js).
async function missionScenes(uid, fichaId) {
  const snapshot = await getDocs(query(collection(db, "xp_requests"), where("requesterId", "==", uid)));
  return snapshot.docs.map(entry => ({ ...entry.data(), id:entry.id })).filter(scene => scene.missao?.fichaId === fichaId && scene.status !== "cancelled");
}
function missionScene(scenes, mission) {
  const sent = scenes.filter(scene => isMissionRequest(scene, mission)), approved = sent.find(scene => APPROVED.includes(scene.status));
  return { status:approved ? "approved" : sent.length ? "pending" : "none", cenaId:(approved || sent[0])?.id };
}

// ---------- Janela ----------
let dialog = null, stall = null, session = 0, clock = 0;
const TABS = { cook:"🍱 Preparar bento", shop:"🛒 Comprar" };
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
    el("section", { className:"kitchen-tabs" }, el("div", { className:"kitchen-ranks", role:"group", "aria-label":"O que fazer no balcão" },
      Object.entries(TABS).map(([name, label]) => el("button", { type:"button", "data-tab":name, onclick:() => showTab(name) }, label)))),
    el("section", { className:"kitchen-cook" }),
    el("section", { className:"kitchen-shop", hidden:true }));
  dialog.addEventListener("close", () => { session++; clearInterval(clock); stall.stop(); });
  document.body.append(dialog);
  stall = createStall(canvas);
}
const showTab = active => {
  for (const name of Object.keys(TABS)) part(name).hidden = name !== active;
  for (const button of dialog.querySelectorAll("[data-tab]")) button.setAttribute("aria-pressed", String(button.dataset.tab === active));
};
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
  part("mission").hidden = part("tabs").hidden = true;
  part("cook").replaceChildren();
  part("shop").replaceChildren();
  showTab("cook");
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
  part("tabs").hidden = false;
  renderShop(context).catch(error => {
    if (!live()) return;
    console.warn("Despensa indisponível", error);
    part("shop").replaceChildren(el("p", {}, "Não deu para abrir a despensa agora. Saia do balcão e entre de novo."));
  });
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
  const active = [state.aberta, ...Object.values(state.esperando)].filter(Boolean);
  const scenes = active.length ? await missionScenes(uid, fichaId) : [];
  if (!live()) return;
  const waiting = [];
  for (const mission of active) {
    const { status, cenaId } = missionScene(scenes, mission), late = status === "none" && missionDeadline(mission) <= Date.now();
    if (status === "approved" || late) {
      state = await closeMission(fichaId, mission.id, late ? null : catalog.bentos, cenaId);
      if (!live()) return;
      const owed = missionRyous(mission) ? ` Peça à ADM os ${ryous(missionRyous(mission))} dela.` : "";
      say(late ? `O prazo da missão “${mission.titulo}” (${mission.parada}) acabou.` : mission.paradaId === stop.id ? `${capital(host)}: “${mission.titulo}: missão cumprida! Leve o seu bento.”${owed}` : `Missão “${mission.titulo}” (${mission.parada}) cumprida!${owed}`);
      continue;
    }
    if (mission.id === state.aberta?.id) {
      if (status === "none") continue;
      state = await changeMissions(fichaId, now => now.aberta?.id === mission.id ? waitMission(now, cenaId) : now);
      if (!live()) return;
    }
    if (state.esperando[mission.id]) waiting.push(waitingLine(mission, status));
  }
  context.waiting = waiting.length ? el("div", { className:"kitchen-waiting" }, waiting) : null;
  if (state.aberta) return showOpenMission(context, state.aberta);
  if (state.livreEm > Date.now()) {
    return showMission(el("p", {}, `Sua última missão não foi cumprida. As casas voltam a pedir ajuda em ${dateTime(state.livreEm)}.`), context.waiting);
  }
  if (Object.keys(state.esperando).length >= WAITING_LIMIT) {
    return showMission(el("p", {}, `Você já tem ${WAITING_LIMIT} missões esperando a ADM. Quando ela avaliar uma, as casas voltam a pedir ajuda.`), context.waiting);
  }
  const open = house.missoes.filter(mission => !state.esperando[mission.id] && missionBackAt(state, mission.id) <= Date.now());
  if (!open.length) {
    const back = house.missoes.map(mission => missionBackAt(state, mission.id)).filter(time => time > Date.now());
    return showMission(el("p", {}, `Você já ajudou esta casa em tudo. ${capital(host)} agradece!${back.length ? ` A próxima missão daqui volta em ${dateTime(Math.min(...back))}.` : ""}`), context.waiting);
  }
  const mission = open[Math.floor(Math.random() * open.length)];
  const bento = catalog.bentos.find(entry => entry.id === bentoRecipeId(mission.rank, house.regiao));
  const message = el("small", { className:"kitchen-message", role:"alert" });
  const accept = el("button", { type:"button", className:"kitchen-primary", onclick:async () => {
    accept.disabled = refuse.disabled = true;
    message.textContent = "Combinando…";
    try {
      const next = await acceptMission({ fichaId, stop, mission, bento });
      if (!live()) return;
      showOpenMission(context, next.aberta);
      say(`${capital(host)}: “Conto com você! Quando terminar, eu pago ${ryous(missionRyous(next.aberta))}, e um ${bento.nome} é por conta da casa.”`);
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
      el("span", {}, "Recompensa: ", el("b", {}, missionPrize({ rank:mission.rank, bento:bento.nome, bentoId:bento.id })), ", entregue quando a ADM aprovar a cena da missão.")),
    el("div", { className:"kitchen-actions" }, accept, refuse), message, context.waiting);
}
const dateTime = time => new Date(time).toLocaleString("pt-BR", { dateStyle:"short", timeStyle:"short" });
// Missão com a cena enviada. Se a ADM cancelou o pedido, o jogador ainda pode mandar outro dentro do prazo.
const waitingLine = (mission, status) => el("p", { className:"kitchen-note" }, status === "none"
  ? `⚠ ${mission.titulo} (${mission.parada}): o pedido foi cancelado. Envie de novo em Solicitar XP até ${dateTime(missionDeadline(mission))}.`
  : `⏳ ${mission.titulo} (${mission.parada}): cena enviada, esperando a ADM.${owesBento(mission) ? ` Quando ela aprovar, você recebe ${missionPrize(mission)}.` : ""}`);
function showOpenMission(context, mission) {
  const message = el("small", { className:"kitchen-message", role:"alert" });
  const giveUp = el("button", { type:"button", onclick:async () => {
    if (!giveUp.dataset.sure) {
      giveUp.dataset.sure = "1";
      giveUp.textContent = "Desistir mesmo";
      message.textContent = `Quem desiste não recebe a recompensa e só pode aceitar outra missão ${GIVE_UP_DAYS} dias depois de ter aceitado esta.`;
      return;
    }
    giveUp.disabled = true;
    try {
      await closeMission(context.fichaId, mission.id, null);
      if (context.live()) await renderMission(context);
    } catch (error) { message.textContent = error.message; giveUp.disabled = false; }
  } }, "Desistir");
  const deadline = missionDeadline(mission), left = el("b", { className:"kitchen-clock", role:"timer" }, timeLeft(deadline));
  showMission(
    el("h3", {}, `📜 Sua missão: ${mission.titulo} `, el("span", { className:"kitchen-rank" }, `Rank ${mission.rank}`)),
    el("p", {}, mission.texto),
    el("p", {}, el("b", {}, "Missão: "), mission.objetivo),
    el("p", {}, "⏳ Tempo restante: ", left),
    el("p", { className:"kitchen-note" }, `Pedido da casa ${mission.parada}. Escreva a cena, envie em Solicitar XP com esta missão marcada.${owesBento(mission) ? ` Recompensa: ${missionPrize(mission)}, quando a ADM aprovar.` : ""} Com a cena enviada, você já pode pegar outra.`),
    el("div", { className:"kitchen-actions" },
      el("a", { className:"kitchen-primary", href:"solicitar_xp.html" }, "Enviar a cena"), giveUp),
    message, context.waiting);
  clock = setInterval(() => {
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
  const rows = [];
  const shelf = goods => el("ul", {}, goods.map(good => {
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
        message.textContent = `${count * (good.pack || 1)}× ${good.nome} no seu inventário.`;
        context.pantry = await loadPantry(fichaId, catalog);
        if (live()) renderCook(context);
      } catch (error) { message.textContent = error.message; }
      for (const row of rows) row.update();
    });
    update();
    rows.push({ update });
    return el("li", {}, el("img", { src:good.icon, alt:"" }),
      el("span", {}, good.nome + (good.pack > 1 ? ` (${good.pack} unidades)` : ""), el("small", {}, good.full ? el("s", {}, ryous(good.full)) : `Rank ${good.rank} ·`, ` ${ryous(good.price)}`)), amount, buy);
  }));
  part("shop").replaceChildren(
    el("p", {}, "Você tem ", purse, "."), message,
    el("h3", {}, `🍱 Bento pronto: serve ${READY_PEOPLE} pessoas`), shelf(readyBentos(catalog, context.region)),
    el("small", { className:"kitchen-note" }, "Ao traçar a rota, escolha “2 pessoas (bento comprado em restaurante ou casa de chá)”. O preço dos ranks C e B muda junto com a loja, a cada 48 horas."),
    el("h3", {}, `🌾 Ingredientes: ${Math.round(PANTRY_DISCOUNT * 100)}% mais barato que na loja`), shelf(pantryGoods(catalog)),
    el("small", { className:"kitchen-note" }, "Carne, peixe e vegetais vêm da caça, da pesca e da coleta. Quando o bento é gasto, a caixa vazia volta para a sua bolsa."));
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
    el("div", { className:"kitchen-choices" }, ranks, region),
    el("div", { className:"kitchen-bento" }, el("img", { src:`assets/itens/${bento.sprite}.png`, alt:"" }),
      el("div", {}, el("b", {}, bento.nome), el("p", {}, bento.alcance), el("p", {}, `${bento.propriedade} ${bento.bonus_regiao}`))),
    list, el("div", { className:"kitchen-actions" }, button), message,
    el("small", { className:"kitchen-note" }, "Bentos de rank B em diante pedem outros prédios. ",
      el("a", { href:`oficios.html#bento/${bento.id}` }, "Ver receitas na Wiki")));
  check();
}
