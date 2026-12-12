import { observeSession, db, loadLinkedFichaIds } from "./oauth.js";
import {
  collection, doc, getDoc, getDocs, limit, orderBy, query, runTransaction, serverTimestamp, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const byId = id => document.getElementById(id);
const character = byId("stock-character");
const village = byId("stock-village");
const form = byId("stock-form");
const status = byId("stock-status");
const save = byId("stock-save");
const catalog = new Map();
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
  const files = ["craft", "coleta-mundo", "oficios"];
  const [craft, gathering, trades] = await Promise.all(files.map(async file => {
    const response = await fetch(`data/${file}.json`);
    if (!response.ok) throw new Error("Catálogo indisponível.");
    return response.json();
  }));
  for (const entries of [craft.itens, gathering.minerios, trades.animais, trades.peixes, trades.materiais,
    trades.materiais_oficio, trades.barras, trades.bentos, trades.armas, trades.armaduras, trades.pergaminhos]) {
    for (const entry of entries) catalog.set(entry.id, entry.nome);
  }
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
    status.textContent = "Entre em uma vila ou assentamento para consultar o estoque do grupo.";
    return;
  }
  status.textContent = "Carregando estoque…";
  try {
    const [balances, changes] = await Promise.all([
      getDocs(collection(db, "guild_stock", selected, "items")),
      getDocs(query(collection(db, "guild_stock", selected, "history"), orderBy("createdAt", "desc"), limit(15)))
    ]);
    if (read !== villageRead) return;
    showTable(items, ["Item", "Saldo"], balances.docs.filter(item => item.data().quantity > 0)
      .map(item => [catalog.get(item.id) ?? item.id, item.data().quantity]), "Nenhum saldo no estoque.");
    showTable(history, ["Data", "Item", "Saldo anterior → novo", "Motivo"], changes.docs.map(entry => {
      const change = entry.data();
      return [change.createdAt?.toDate().toLocaleString("pt-BR") ?? "—", catalog.get(change.itemId) ?? change.itemId,
        `${change.before} → ${change.after}`, change.reason];
    }), "Nenhuma movimentação.");
    const canWrite = current.creatorId === session.uid || (current.vices ?? []).includes(session.uid);
    form.hidden = !canWrite;
    status.textContent = canWrite ? "Você pode registrar entradas, gastos e correções." : "Consulta disponível. Movimentações são feitas pela liderança.";
  } catch (error) {
    if (read === villageRead) status.textContent = "Não foi possível ler o estoque desta vila.";
    console.error(error);
  }
}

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
  const [ids, owned, joined] = await Promise.all([
    loadLinkedFichaIds(user.uid),
    getDocs(query(locations, where("creatorId", "==", user.uid))),
    getDocs(query(locations, where("members", "array-contains", user.uid)))
  ]);
  const sheets = await Promise.all(ids.map(id => getDoc(doc(db, "fichas", id))));
  if (currentRevision !== revision) return;
  villages = new Map([...owned.docs, ...joined.docs].filter(location => location.data().type === "vila")
    .map(location => [location.id, location.data()]));
  village.replaceChildren(...[...villages].map(([id, value]) => new Option(value.name ?? id, id)));
  const saved = localStorage.getItem("selectedFichaUID");
  character.replaceChildren(...sheets.filter(sheet => sheet.exists())
    .map(sheet => new Option(sheet.data().nick ?? "Ficha", sheet.id)));
  if ([...character.options].some(option => option.value === saved)) character.value = saved;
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
  const balance = doc(db, "guild_stock", selected, "items", itemId);
  const history = doc(collection(db, "guild_stock", selected, "history"));
  save.disabled = true;
  village.disabled = true;
  status.textContent = "Registrando movimentação…";
  try {
    await runTransaction(db, async transaction => {
      const item = await transaction.get(balance);
      const before = item.exists() ? item.data().quantity : 0;
      const after = operation === "set" ? quantity : before + (operation === "add" ? quantity : -quantity);
      if (after < 0 || after > 100000 || after === before) throw new RangeError("Saldo insuficiente, acima do limite ou sem alteração.");
      transaction.set(balance, { quantity:after, movementId:history.id });
      transaction.set(history, { itemId, before, after, reason, actor, createdAt:serverTimestamp() });
    });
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
