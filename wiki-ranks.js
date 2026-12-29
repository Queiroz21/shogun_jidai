import { auth, db } from "./oauth.js";
import {
  FieldPath, collection, doc, getCountFromServer, getDocFromServer, getDocsFromServer, orderBy, query, runTransaction, serverTimestamp, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { completarDescricao, montarFicha360 } from "./jutsu-360.js?v=2";

const ranks = ["E", "D", "C", "B", "A", "S"];
const cacheTtl = 60 * 60 * 1000;
const diaTtl = 24 * cacheTtl;
const rankCache = new Map();
const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo"
});
let adminSession;

const classifiedKey = "shogun-jidai-ranks-aprovados";

// Rank oficial por jutsu. A lista fica um dia neste navegador. A cada hora só a quantidade é conferida (1 leitura);
// se entrou ou saiu algum Rank, a lista é lida de novo. A página do jutsu lê sempre o Rank dele direto no banco.
export async function listClassifiedJutsus() {
  const ranked = query(collection(db, "wiki_jutsu_ranks"), where("rank", "in", ranks));
  let guardada = null;
  try { guardada = JSON.parse(localStorage.getItem(classifiedKey)); } catch { /* sem lista guardada */ }
  if (Array.isArray(guardada?.entries)) {
    if (guardada.expiresAt > Date.now()) return new Map(guardada.entries);
    if (guardada.lidaEm > Date.now() - diaTtl) {
      const total = (await getCountFromServer(ranked)).data().count;
      if (total === guardada.entries.length) {
        try { localStorage.setItem(classifiedKey, JSON.stringify({ ...guardada, expiresAt: Date.now() + cacheTtl })); } catch { /* sem espaço */ }
        return new Map(guardada.entries);
      }
    }
  }
  const snapshot = await getDocsFromServer(ranked);
  const entries = snapshot.docs.map(entry => [entry.id, entry.data().rank]);
  try { localStorage.setItem(classifiedKey, JSON.stringify({ expiresAt: Date.now() + cacheTtl, lidaEm: Date.now(), entries })); } catch { /* sem espaço */ }
  return new Map(entries);
}

// Jutsus criados no RPG: a lista fica uma hora neste navegador.
const createdKey = "shogun-jidai-jutsus-criados";
export async function listCreatedJutsus() {
  try {
    const { expiresAt, entries } = JSON.parse(localStorage.getItem(createdKey));
    if (expiresAt > Date.now()) return entries;
  } catch { /* sem lista guardada */ }
  const snapshot = await getDocsFromServer(query(collection(db, "wiki_jutsu_fichas"), where("novo", "==", true)));
  const entries = snapshot.docs.map(entry => ({ id: entry.id, ...entry.data() }));
  try { localStorage.setItem(createdKey, JSON.stringify({ expiresAt: Date.now() + cacheTtl, entries })); } catch { /* sem espaço */ }
  return entries;
}

function appendBlocks(container, blocks, headingTag) {
  for (const [name, lines] of blocks) {
    if (!lines?.length) continue;
    const heading = document.createElement(headingTag);
    heading.textContent = name;
    const items = document.createElement("ul");
    for (const line of lines) {
      const item = document.createElement("li");
      item.textContent = line;
      items.append(item);
    }
    container.append(heading, items);
  }
}

// Players que têm o jutsu, ou uma variação dele, na ficha. versions: [{ id, name }], o próprio jutsu primeiro.
// A leitura das fichas exige login.
export async function showJutsuUsers(versions, container) {
  const title = document.createElement("h2");
  title.textContent = "Aqui no RPG";
  const message = document.createElement("p");
  container.replaceChildren(title, message);
  await auth.authStateReady();
  if (!auth.currentUser) {
    const login = document.createElement("a");
    login.href = "login.html";
    login.textContent = "Entre na sua conta";
    message.append(login, " para ver os players que já têm este jutsu.");
    return;
  }
  message.textContent = "Consultando fichas…";
  try {
    // Jutsu na ficha sempre tem Rank, então variação sem Rank dispensa a consulta.
    const classified = versions.length > 1 ? await listClassifiedJutsus() : new Map();
    const consulted = versions.filter(({ id }, index) => index === 0 || classified.has(id));
    const found = await Promise.all(consulted.map(async version => {
      const snapshot = await getDocsFromServer(query(collection(db, "fichas"), where(new FieldPath("jutsus", version.id, "rank"), "in", ranks)));
      return snapshot.docs.map(entry => entry.data()).filter(ficha => ficha.progressionStatus !== "legacy_frozen")
        .sort((a, b) => (Number(b.nivel) || 1) - (Number(a.nivel) || 1) || String(a.nick).localeCompare(String(b.nick), "pt-BR"))
        .map(ficha => ({ version, ficha }));
    }));
    const players = found.flat();
    if (!players.length) {
      message.textContent = versions.length > 1
        ? "Nenhum player aprendeu este jutsu nem as variações dele ainda." : "Nenhum player aprendeu este jutsu ainda.";
      return;
    }
    const table = document.createElement("table");
    const header = table.createTHead().insertRow();
    for (const name of ["Player", "Clã", "Nível", "Versão", "Na ficha desde"]) {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = name;
      header.append(cell);
    }
    const body = table.createTBody();
    for (const { version, ficha } of players) {
      const learned = ficha.jutsus[version.id].aprendidoEm?.toDate?.();
      const row = body.insertRow();
      for (const value of [ficha.nick || "Sem nome", ficha.cla || "Sem clã", Number(ficha.nivel) || 1,
        version === versions[0] ? "Original" : version.name,
        learned ? learned.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—"]) row.insertCell().textContent = value;
    }
    message.replaceWith(table);
  } catch (error) {
    console.warn("Não foi possível consultar quem usa o jutsu", error);
    message.textContent = "Lista indisponível agora.";
  }
}

// Clã e usuários na obra. Vêm dos artigos da Wiki, por isso valem também para as fichas já publicadas.
function originLines(id) {
  const facts = typeof articles === "undefined" ? undefined : articles.find(article => article.id === id)?.facts;
  return ["Clã", "Linhagem ligada a", "Usuários na obra"].filter(label => facts?.[label]).map(label => `${label} · ${facts[label]}`);
}

// Detalhamento público: aparece para todos quando a staff define o Rank da técnica.
export async function showPublicSheet(id, rank, container) {
  container.replaceChildren();
  if (!ranks.includes(rank)) return;
  const read = name => getDocFromServer(doc(db, name, id)).then(snapshot => snapshot.data()).catch(error => {
    console.warn(`Não foi possível consultar ${name}`, error);
  });
  const [sheet, detail, { gastoDoJutsu }] = await Promise.all([
    read("wiki_jutsu_fichas"), read("wiki_jutsu_360"), import("./jutsu-custo.js?v=revisao1")
  ]);
  const combat = await completarDescricao(id, detail?.combat);
  if (container.dataset.rank !== rank) return;
  const ch = line => Number(String(line ?? "").match(/·\s*(\d+)\s*CH/)?.[1]);
  const sourceCost = ch(detail?.activation?.[0]);
  const cost = gastoDoJutsu({}, { rank, ...(sheet
    ? { custo: sheet.custo, custoRank: sheet.custoRank, manutencao: sheet.manutencao }
    : Number.isFinite(sourceCost) ? { custo: sourceCost, custoRank: detail.rank, manutencao: ch(detail.activation[1]) || 0 } : {}) });
  const isCost = line => /^(Chakra de conjuração|Manutenção) ·/.test(line);
  const natures = sheet?.naturezas?.length ? [`Natureza · ${sheet.naturezas.join(", ")}`] : [];
  const blocks = [
    ["1. Identificação e elemento", [...(detail?.identity ?? (sheet ? [`Nome · ${sheet.nome}`, ...natures] : [])), ...originLines(id)]],
    ["2. Métricas de nível", [`Rank no Shogun Jidai · ${rank}`]],
    ["3. Custos e ativação", [`Chakra de conjuração · ${cost.custo} CH`,
      ...(cost.manutencao ? [`Manutenção · ${cost.manutencao} CH/turno`] : []),
      ...(detail?.activation ?? []).filter(line => !isCost(line))]],
    ["4. Combate e efeitos", combat ?? (sheet?.descricao ? [sheet.descricao] : [])],
    ["5. Defesa e resolução", detail?.resolution ?? []],
    ["Transformação · parâmetros por estágio", detail?.stages ?? []]
  ];
  const title = document.createElement("h2");
  title.textContent = "Ficha 360°";
  container.append(title);
  if (detail?.revisar) {
    const note = document.createElement("p");
    note.className = "sheet-note";
    note.textContent = "A staff definiu o Rank. Combate, defesa e requisitos ainda podem ser ajustados.";
    container.append(note);
  }
  appendBlocks(container, blocks, "h3");
}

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
    const { before, after, changedAt, reason, adminName } = entry.data();
    const date = changedAt.toDate();
    const item = document.createElement("li");
    const time = document.createElement("time");
    time.dateTime = date.toISOString();
    time.textContent = dateFormat.format(date);
    item.append(time, ` — ${before || "Não definido"} → ${after || "Não definido"}`);
    const author = document.createElement("span");
    author.className = "rank-history-author";
    author.textContent = adminName ? `Por ${adminName}` : "Admin não registrado nesta alteração";
    item.append(author);
    if (reason) {
      const note = document.createElement("p");
      note.className = "rank-history-reason";
      note.textContent = reason;
      item.append(note);
    }
    list.append(item);
  }
  container.replaceChildren(list);
}

async function showPeic(id, panel) {
  panel.hidden = false;
  const heading = document.createElement("h2");
  heading.textContent = "Classificação PEIC - IA";
  const result = document.createElement("p");
  result.textContent = "Consultando classificação…";
  panel.append(heading, result);

  try {
    const snapshot = await getDocFromServer(doc(db, "wiki_jutsu_peic", id));
    if (!snapshot.exists()) {
      result.textContent = "Esta técnica ainda não foi processada pela matriz.";
      return;
    }
    const { rank, range, points, floor, notes, version, sourceRank, identity, activation, combat, resolution, stages, importId, importTrigger, scoreNotice } = snapshot.data();
    const classification = rank && Number(version) >= 3 ? `Rank calculado no RPG: ${rank}`
      : rank ? `Rank sugerido: ${rank}` : `Rank a revisar · faixa ${range}`;
    result.textContent = `${classification} · ${points} pontos. Matriz v${version}.`;
    if (floor) {
      const minimum = document.createElement("p");
      minimum.textContent = `Pisos registrados: ${floor}`;
      panel.append(minimum);
    }
    for (const line of [importId && `NotebookLM · ${importId}`, importTrigger && `Gatilho informado: ${importTrigger}`, scoreNotice]) {
      if (!line) continue;
      const detail = document.createElement("p");
      detail.textContent = line;
      panel.append(detail);
    }
    const rationale = document.createElement("details");
    const label = document.createElement("summary");
    label.textContent = importId ? "Pontuação por pilar no arquivo" : "Justificativa da classificação";
    const list = document.createElement("ul");
    list.className = "peic-reasons";
    for (const note of notes) {
      const item = document.createElement("li");
      const separator = note.indexOf(" — ");
      if (separator === -1) {
        item.textContent = note;
      } else {
        const pillar = document.createElement("strong");
        pillar.textContent = note.slice(0, separator);
        const reason = document.createElement("p");
        reason.textContent = note.slice(separator + 3);
        item.append(pillar, reason);
      }
      list.append(item);
    }
    rationale.append(label, list);
    panel.append(rationale);

    if (identity && activation && combat && resolution) {
      const draft = document.createElement("details");
      const title = document.createElement("summary");
      title.textContent = "Ficha 360° · revisão da staff";
      draft.append(title);
      const blocks = [
        ["1. Identificação e elemento", [...identity, ...originLines(id)]],
        ["2. Métricas de nível", [`Rank na fonte · ${sourceRank || "Não informado"}`, classification, `${points} pontos na matriz`]],
        ["3. Custos e ativação", activation],
        ["4. Combate e efeitos", await completarDescricao(id, combat)],
        ["5. Defesa e resolução", resolution],
      ];
      if (stages?.length) blocks.push(["Transformação · parâmetros por estágio", stages]);
      appendBlocks(draft, blocks, "h3");
      panel.append(draft);
    }
  } catch (error) {
    console.warn("Não foi possível consultar a Classificação PEIC", error);
    result.textContent = "Classificação indisponível.";
  }
}

export async function mountJutsuRank(id, container, historyPanel, peicPanel, onRankSaved, onRankRead = () => {}) {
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
  admin.then(uid => {
    if (uid && peicPanel.isConnected) return showPeic(id, peicPanel);
  });
  let saved = await readRank(id, ref);
  const display = document.createElement("span");
  display.textContent = saved || "Não definido";
  container.replaceChildren(display);
  onRankRead(saved);

  const uid = await admin;
  if (!uid || !container.isConnected) return;

  const form = document.createElement("form");
  form.className = "rank-editor";
  const select = document.createElement("select");
  select.setAttribute("aria-label", "Editar Rank no Shogun Jidai");
  select.append(new Option("Não definido", ""), ...ranks.map(rank => new Option(rank, rank)));
  select.value = saved;

  const reasonLabel = document.createElement("label");
  reasonLabel.textContent = "Justificativa da staff";
  const reasonInput = document.createElement("textarea");
  reasonInput.required = true;
  reasonInput.maxLength = 600;
  reasonInput.rows = 3;
  reasonInput.placeholder = "Explique por que este Rank foi escolhido.";
  const visibility = document.createElement("small");
  visibility.textContent = "A justificativa aparece no histórico público da técnica.";
  reasonLabel.append(reasonInput, visibility);

  const button = document.createElement("button");
  button.type = "submit";
  button.textContent = "Salvar Rank";
  button.disabled = true;
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  form.append(select, reasonLabel, button, status);
  container.append(form);

  const updateButton = () => {
    button.disabled = select.disabled || select.value === saved || !reasonInput.value.trim();
  };
  select.addEventListener("change", updateButton);
  reasonInput.addEventListener("input", updateButton);
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const rank = select.value;
    const reason = reasonInput.value.trim();
    if (select.disabled || rank === saved || (rank && !ranks.includes(rank)) || !reason || reason.length > 600) return;
    if (auth.currentUser?.uid !== uid) {
      status.textContent = "Entre novamente com sua conta de admin.";
      return;
    }

    select.disabled = true;
    reasonInput.disabled = true;
    button.disabled = true;
    status.textContent = "Salvando…";
    try {
      const adminSnapshot = await getDocFromServer(doc(db, "fichas", uid));
      const adminData = adminSnapshot.data();
      const adminName = adminData?.nick || adminData?.nome || auth.currentUser?.email;
      if (!adminData?.admin || !adminName) throw new Error("Conta administradora sem identificação");
      const change = doc(history);
      const changed = await runTransaction(db, async transaction => {
        const snapshot = await transaction.get(ref);
        const before = snapshot.data()?.rank ?? "";
        if (before === rank) return false;
        const detail = rank && montarFicha360((await transaction.get(doc(db, "wiki_jutsu_peic", id))).data(), rank);
        if (detail) transaction.set(doc(db, "wiki_jutsu_360", id), detail);
        transaction.set(ref, { rank, historyId: change.id });
        transaction.set(change, { before, after: rank, changedAt: serverTimestamp(), reason, adminUid: uid, adminName });
        return true;
      });
      rankCache.set(id, { value: Promise.resolve(rank), expiresAt: Date.now() + cacheTtl });
      saved = rank;
      try { localStorage.removeItem(classifiedKey); } catch { /* armazenamento bloqueado */ }
      display.textContent = rank || "Não definido";
      if (changed) reasonInput.value = "";
      status.textContent = changed ? "Rank e justificativa salvos." : "O Rank já foi atualizado. Nenhuma nova entrada foi criada.";
      onRankSaved(rank);
      if (historyPanel.parentElement.open) await refreshHistory();
    } catch (error) {
      console.warn("Não foi possível salvar o Rank do jutsu", error);
      status.textContent = "Não foi possível salvar. Tente novamente.";
    } finally {
      select.disabled = false;
      reasonInput.disabled = false;
      updateButton();
    }
  });
}
