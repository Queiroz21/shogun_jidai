import { auth, db } from "./oauth.js";
import {
  collection, doc, getDocFromServer, getDocsFromServer, orderBy, query, runTransaction, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const ranks = ["E", "D", "C", "B", "A", "S"];
const cacheTtl = 60 * 60 * 1000;
const rankCache = new Map();
const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo"
});
let adminSession;

function readRank(id, ref) {
  const cached = rankCache.get(id);
  if (cached?.expiresAt > Date.now()) return cached.value;

  const value = getDocFromServer(ref).then(snapshot => {
    const rank = snapshot.data()?.rank;
    return ranks.includes(rank) ? rank : "";
  });
  rankCache.set(id, { value, expiresAt: Date.now() + cacheTtl });
  value.catch(() => {
    if (rankCache.get(id)?.value === value) rankCache.delete(id);
  });
  return value;
}

async function getAdminUid() {
  await auth.authStateReady();
  const uid = auth.currentUser?.uid;
  if (!uid) {
    adminSession = undefined;
    return null;
  }
  if (adminSession?.uid !== uid) {
    const isAdmin = getDocFromServer(doc(db, "fichas", uid))
      .then(snapshot => snapshot.data()?.admin === true)
      .catch(error => {
        console.warn("Não foi possível verificar a permissão de edição da Wiki", error);
        if (adminSession?.isAdmin === isAdmin) adminSession = undefined;
        return false;
      });
    adminSession = { uid, isAdmin };
  }
  return await adminSession.isAdmin && auth.currentUser?.uid === uid ? uid : null;
}

async function showHistory(history, container) {
  const entries = await getDocsFromServer(query(history, orderBy("changedAt", "desc")));
  if (entries.empty) {
    container.textContent = "Nenhuma alteração registrada.";
    return;
  }
  const list = document.createElement("ol");
  for (const entry of entries.docs) {
    const { before, after, changedAt } = entry.data();
    const date = changedAt.toDate();
    const item = document.createElement("li");
    const time = document.createElement("time");
    time.dateTime = date.toISOString();
    time.textContent = dateFormat.format(date);
    item.append(time, ` — ${before || "Não definido"} → ${after || "Não definido"}`);
    list.append(item);
  }
  container.replaceChildren(list);
}

export async function mountJutsuRank(id, container, historyPanel) {
  const ref = doc(db, "wiki_jutsu_ranks", id);
  const history = collection(ref, "history");
  const refreshHistory = () => showHistory(history, historyPanel).catch(error => {
    console.warn("Não foi possível consultar o histórico do Rank", error);
    historyPanel.textContent = "Histórico indisponível.";
  });
  historyPanel.parentElement.addEventListener("toggle", () => {
    if (historyPanel.parentElement.open) refreshHistory();
  });
  if (historyPanel.parentElement.open) refreshHistory();
  const admin = getAdminUid();
  let saved = await readRank(id, ref);
  const display = document.createElement("span");
  display.textContent = saved || "Não definido";
  container.replaceChildren(display);

  const uid = await admin;
  if (!uid || !container.isConnected) return;

  const form = document.createElement("form");
  form.className = "rank-editor";
  const select = document.createElement("select");
  select.setAttribute("aria-label", "Editar Rank no Shogun Jidai");
  select.append(new Option("Não definido", ""), ...ranks.map(rank => new Option(rank, rank)));
  select.value = saved;

  const button = document.createElement("button");
  button.type = "submit";
  button.textContent = "Salvar Rank";
  button.disabled = true;
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  form.append(select, button, status);
  container.append(form);

  select.addEventListener("change", () => {
    status.textContent = "";
    button.disabled = select.value === saved;
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const rank = select.value;
    if (select.disabled || rank === saved || (rank && !ranks.includes(rank))) return;
    if (auth.currentUser?.uid !== uid) {
      status.textContent = "Entre novamente com sua conta de admin.";
      return;
    }

    select.disabled = true;
    button.disabled = true;
    status.textContent = "Salvando…";
    try {
      const change = doc(history);
      await runTransaction(db, async transaction => {
        const snapshot = await transaction.get(ref);
        const before = snapshot.data()?.rank ?? "";
        if (before === rank) return;
        transaction.set(ref, { rank, historyId: change.id });
        transaction.set(change, { before, after: rank, changedAt: serverTimestamp() });
      });
      rankCache.set(id, { value: Promise.resolve(rank), expiresAt: Date.now() + cacheTtl });
      saved = rank;
      display.textContent = rank || "Não definido";
      status.textContent = "Rank salvo.";
      if (historyPanel.parentElement.open) await refreshHistory();
    } catch (error) {
      console.warn("Não foi possível salvar o Rank do jutsu", error);
      status.textContent = "Não foi possível salvar. Tente novamente.";
    } finally {
      select.disabled = false;
      button.disabled = select.value === saved;
    }
  });
}
