import { db } from "./oauth.js";
import { collection, doc, getDocs, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

let catalogRequest;
export function stockEntries() {
  catalogRequest ??= Promise.all(["craft", "coleta-mundo", "oficios"].map(async file => {
    const response = await fetch(`data/${file}.json${file === "oficios" ? "?v=flecha-sayuri1" : file === "craft" ? "?v=travessias1" : ""}`);
    if (!response.ok) throw new Error("Catálogo indisponível.");
    return response.json();
  })).then(([craft, gathering, trades]) => new Map([
    craft.itens, gathering.minerios, trades.animais, trades.peixes, trades.materiais,
    trades.materiais_oficio, trades.barras, trades.bentos, trades.armas, trades.armaduras, trades.pergaminhos
  ].flat().map(entry => [entry.id, entry]))).catch(error => {
    catalogRequest = undefined;
    throw error;
  });
  return catalogRequest;
}

export async function stockCatalog() {
  const entries = await stockEntries();
  return new Map([...entries].map(([id, entry]) => [id, entry.nome]));
}

export async function villageBalances(villageId) {
  const snap = await getDocs(collection(db, "guild_stock", villageId, "items"));
  return snap.docs.map(record => ({ id:record.id, quantity:record.data().quantity })).filter(row => row.quantity > 0);
}

export async function stageStockChanges(transaction, changes) {
  const pending = await Promise.all(changes.map(async ({ villageId, itemId, operation, quantity, reason, actor, bag }) => {
    if (!/^[a-z0-9_-]{1,100}$/.test(itemId) || !Number.isInteger(quantity) ||
        quantity < (operation === "set" ? 0 : 1) || quantity > 100000 ||
        !["add", "spend", "set"].includes(operation) || reason.length < 3 || reason.length > 160) {
      throw new RangeError("Informe um código, uma quantidade e um motivo válidos.");
    }
    const balance = doc(db, "guild_stock", villageId, "items", itemId);
    const history = doc(collection(db, "guild_stock", villageId, "history"));
    const item = await transaction.get(balance);
    const before = item.exists() ? item.data().quantity : 0;
    const after = operation === "set" ? quantity : before + (operation === "add" ? quantity : -quantity);
    if (after < 0 || after > 100000 || after === before) throw new RangeError(`Saldo inválido para ${itemId}. Confira o estoque atual.`);
    return { balance, history, itemId, before, after, reason, actor, bag };
  }));
  for (const { balance, history, itemId, before, after, reason, actor, bag } of pending) {
    transaction.set(balance, { quantity:after, movementId:history.id });
    transaction.set(history, { itemId, before, after, reason, actor, createdAt:serverTimestamp(), ...bag });
  }
  return pending.map(({ history, itemId, after }) => ({ historyId:history.id, itemId, after }));
}

export function stageStockChange(transaction, change) {
  return stageStockChanges(transaction, [change]);
}
