import { observeSession, db, loadLinkedFichaIds } from "./oauth.js";
import { stageStockChange, stockCatalog, villageBalances } from "./estoque-vila.js";
import {
  collection, doc, getDoc, getDocs, limit, orderBy, query, runTransaction, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const byId = id => document.getElementById(id);
const character = byId("stock-character");
const village = byId("stock-village");
const form = byId("stock-form");
const status = byId("stock-status");
const save = byId("stock-save");
let catalog = new Map();
let session, villages = new Map(), revision = 0, personalRead = 0, villageRead = 0;

function showTable(element, labels, rows, empty) {
  element.replaceChildren();
  if (!rows.length) {
    element.textContent = empty;
    return;
  }
  const table = document.createElement("table");
  const head = table.createTHead().insertRow();
  for (const label of labels) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = label;
    head.append(cell);
  }
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value;
  }
  element.append(table);
}

async function loadCatalog() {
  catalog = await stockCatalog();
  byId("stock-catalog").replaceChildren(...[...catalog].sort((a, b) => a[1].localeCompare(b[1], "pt-BR"))
    .map(([id, name]) => new Option(name, id)));
}

async function loadPersonal() {
  const read = ++personalRead;
  const owner = character.value;
  const table = byId("personal-items");
  table.textContent = "Carregando inventário…";
  try {
    const snap = await getDocs(collection(db, "player_inventory", owner, "items"));
    if (read !== personalRead) return;
    const rows = snap.docs.map(item => item.data())
      .filter(item => !item.consumido && !item.vendido)
      .map(item => [item.nome ?? "Item", item.ranking ?? item.rank ?? "—", item.quantidade ?? item.quantity ?? 1,
        item.forSale ? "À venda" : "Disponível"]);
    showTable(table, ["Item", "Rank", "Quantidade", "Estado"], rows, "Inventário sem itens ativos.");
  } catch (error) {
    if (read === personalRead) table.textContent = "Não foi possível ler o inventário desta ficha.";
    console.error(error);
  }
}

async function loadGuild() {
  const read = ++villageRead;
  const selected = village.value;
  const current = villages.get(selected);
  const items = byId("guild-items");
  const history = byId("stock-history");
  form.hidden = true;
  history.replaceChildren();
  items.replaceChildren();
  if (!current) {
    status.textContent = villages.size
      ? "Você não faz parte desta vila. Só quem é da vila ou do clã deposita no estoque; escolha uma das suas vilas acima."
      : "Você ainda não faz parte de uma vila. Só quem é da vila ou do clã consulta e deposita no estoque.";
    return;
  }
  status.textContent = "Carregando estoque…";
  try {
    const [balances, changes] = await Promise.all([
      villageBalances(selected),
      getDocs(query(collection(db, "guild_stock", selected, "history"), orderBy("createdAt", "desc"), limit(15)))
    ]);
    if (read !== villageRead) return;
    showTable(items, ["Item", "Saldo"], balances
      .map(item => [catalog.get(item.id) ?? item.id, item.quantity]), "Nenhum saldo no estoque.");
    showTable(history, ["Data", "Item", "Saldo anterior → novo", "Motivo"], changes.docs.map(entry => {
      const change = entry.data();
      return [change.createdAt?.toDate().toLocaleString("pt-BR") ?? "—", catalog.get(change.itemId) ?? change.itemId,
        `${change.before} → ${change.after}`, change.reason];
    }), "Nenhuma movimentação.");
    const canWrite = current.creatorId === session.uid || (current.vices ?? []).includes(session.uid);
    for (const option of byId("stock-operation").options) option.disabled = option.value !== "add" && !canWrite;
    if (!canWrite) {
      byId("stock-operation").value = "add";
      byId("stock-quantity").min = 1;
    }
    form.hidden = false;
    status.textContent = canWrite ? "Você pode registrar entradas, gastos e correções." : "Você pode consultar o saldo e registrar entradas.";
  } catch (error) {
    if (read === villageRead) status.textContent = "Não foi possível ler o estoque desta vila.";
    console.error(error);
  }
}

// Vila criada pela própria ADM (bases de clã, Hinode) não torna a ADM parte dela. Igual a isStockMember nas regras.
const createdByStaff = place => place.creatorId === place.publishedBy || place.creatorNick === "Administração";

async function start(user) {
  const currentRevision = ++revision;
  ++personalRead;
  ++villageRead;
  session = user;
  for (const id of ["personal-stock", "guild-stock", "stock-form"]) byId(id).hidden = true;
  byId("stock-login").hidden = Boolean(user);
  byId("stock-auth").textContent = user ? "Carregando fichas e vilas…" : "";
  if (!user) return;
  const locations = collection(db, "map_locations");
  const ids = await loadLinkedFichaIds(user.uid);
  const sheets = await Promise.all(ids.map(id => getDoc(doc(db, "fichas", id))));
  // Ninja do clã deposita no povoado do próprio clã, menos quem começou como errante. Igual a isClanMember nas regras.
  const clans = [...new Set([user.uid, ...ids.filter(id => id !== user.uid).slice(-3)]
    .map(id => sheets[ids.indexOf(id)]?.data())
    .filter(sheet => sheet?.cla && sheet.progressionStatus !== "legacy_frozen" && sheet.origem?.tipo !== "errante")
    .map(sheet => sheet.cla))];
  const [owned, joined, clan] = await Promise.all([
    getDocs(query(locations, where("creatorId", "==", user.uid))),
    getDocs(query(locations, where("members", "array-contains-any", ids.slice(0, 30)))),
    clans.length ? getDocs(query(locations, where("cla", "in", clans))) : { docs:[] }
  ]);
  if (currentRevision !== revision) return;
  villages = new Map([...owned.docs.filter(location => !createdByStaff(location.data())), ...clan.docs, ...joined.docs].filter(location => location.data().type === "vila")
    .map(location => [location.id, location.data()]));
  village.replaceChildren(...[...villages].map(([id, value]) => new Option(value.name ?? id, id)));
  const requestedVillage = new URLSearchParams(location.search).get("vila");
  if (villages.has(requestedVillage)) village.value = requestedVillage;
  else if (requestedVillage) village.selectedIndex = -1;
  const saved = localStorage.getItem("selectedFichaUID");
  // Fichas ativas primeiro: a ficha antiga (congelada) não recebe itens e abriria uma bolsa vazia.
  const isActive = sheet => Boolean(sheet.data().atributosBase) && sheet.data().progressionStatus !== "legacy_frozen";
  const available = sheets.filter(sheet => sheet.exists()).sort((a, b) => isActive(b) - isActive(a));
  character.replaceChildren(...available.map(sheet =>
    new Option(`${sheet.data().nick ?? "Ficha"}${isActive(sheet) ? "" : " (ficha antiga)"}`, sheet.id)));
  const selected = available.find(sheet => sheet.id === saved);
  if (selected && (isActive(selected) || !available.some(isActive))) character.value = saved;
  byId("stock-auth").textContent = "";
  byId("personal-stock").hidden = !character.value;
  byId("guild-stock").hidden = false;
  if (character.value) await loadPersonal();
  if (currentRevision === revision) await loadGuild();
}

character.addEventListener("change", loadPersonal);
village.addEventListener("change", loadGuild);
byId("stock-operation").addEventListener("change", event => {
  byId("stock-quantity").min = event.target.value === "set" ? 0 : 1;
});
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (form.hidden || save.disabled || !session) return;
  const itemId = byId("stock-item").value.trim();
  const quantity = byId("stock-quantity").valueAsNumber;
  const reason = byId("stock-reason").value.trim();
  const operation = byId("stock-operation").value;
  const selected = village.value;
  if (!/^[a-z0-9_-]{1,100}$/.test(itemId) || !Number.isInteger(quantity) ||
      quantity < (operation === "set" ? 0 : 1) || quantity > 100000 || reason.length < 3 || reason.length > 160) {
    status.textContent = "Informe um código em minúsculas, uma quantidade válida e o motivo.";
    return;
  }
  const actor = session.uid;
  save.disabled = true;
  village.disabled = true;
  status.textContent = "Registrando movimentação…";
  try {
    await runTransaction(db, transaction => stageStockChange(transaction, {
      villageId:selected, itemId, operation, quantity, reason, actor
    }));
    form.reset();
    byId("stock-quantity").min = 1;
    if (session?.uid === actor && village.value === selected) {
      await loadGuild();
      status.textContent = "Movimentação registrada.";
    }
  } catch (error) {
    if (session?.uid === actor) status.textContent = error instanceof RangeError
      ? error.message : "Não foi possível registrar a movimentação. Confira sua permissão e tente de novo.";
    console.error(error);
  } finally {
    save.disabled = false;
    village.disabled = false;
  }
});

loadCatalog().catch(console.warn).finally(() => observeSession(user => {
  start(user).catch(error => {
    byId("stock-auth").textContent = "Não foi possível carregar fichas e vilas.";
    console.error(error);
  });
}));
