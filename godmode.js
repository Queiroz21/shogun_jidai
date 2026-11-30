import { auth, db, requireAuth } from "./oauth.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  Bytes, DocumentReference, GeoPoint, Timestamp, collection, deleteField, doc, getDoc,
  getDocs, writeBatch
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

requireAuth();

const editor = document.getElementById("json-editor");
const pathInput = document.getElementById("collection-path");
const modeInput = document.getElementById("write-mode");
const logElement = document.getElementById("god-log");
const applyButton = document.getElementById("btn-apply");
const exportButton = document.getElementById("btn-export");

let currentDocuments = new Map();
let previewOperations = [];
let previewSignature = "";
let jinchuurikiCleanup = null;

const PROJECT_COLLECTIONS = [
  "fichas", "players", "game_data", "user_account_links", "xp_requests",
  "notifications", "xp_logs", "skill_logs", "loja_logs", "market_logs",
  "market_listings", "market_offers", "market_transactions", "player_inventory",
  "clas", "map_locations", "map_submissions", "map_region_designs", "map_routes",
  "map_secret_locations", "map_bijuu_state", "map_bijuu_encounters"
];

const log = message => {
  const time = new Date().toLocaleTimeString("pt-BR");
  logElement.textContent = `[${time}] ${message}\n${logElement.textContent}`;
};

function showCollectionNames(names, source) {
  const uniqueNames = [...new Set(names)].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const list = document.getElementById("collection-select");
  const currentPath = pathInput.value.trim();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Selecione uma coleção…";
  list.replaceChildren(placeholder, ...uniqueNames.map(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    return option;
  }));
  list.value = uniqueNames.includes(currentPath) ? currentPath : "";
  document.getElementById("collections-status").textContent = uniqueNames.length
    ? `${uniqueNames.length} coleção(ões) encontrada(s) — ${source}.`
    : "Nenhuma coleção acessível foi encontrada.";
}

async function discoverCollections() {
  const status = document.getElementById("collections-status");
  status.textContent = "Preparando lista…";
  showCollectionNames(PROJECT_COLLECTIONS, "configuradas no projeto, sem consultar o banco");
  log(`Coleções configuradas: ${PROJECT_COLLECTIONS.length}. Nenhuma leitura foi usada para montar esta lista.`);
}

function collectionRefFromPath(rawPath) {
  const parts = rawPath.trim().replace(/^\/+|\/+$/g, "").split("/").filter(Boolean);
  if (!parts.length || parts.length % 2 === 0) {
    throw new Error("O caminho precisa terminar em uma coleção.");
  }
  return collection(db, ...parts);
}

function encodeValue(value) {
  if (value instanceof Timestamp) return { __firestoreType: "timestamp", millis: value.toMillis() };
  if (value instanceof GeoPoint) return { __firestoreType: "geopoint", latitude: value.latitude, longitude: value.longitude };
  if (value instanceof DocumentReference) return { __firestoreType: "reference", path: value.path };
  if (value instanceof Bytes) return { __firestoreType: "bytes", base64: value.toBase64() };
  if (Array.isArray(value)) return value.map(encodeValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, encodeValue(item)]));
  }
  return value;
}

function decodeValue(value) {
  if (Array.isArray(value)) return value.map(decodeValue);
  if (!value || typeof value !== "object") return value;

  if (value.__firestoreType === "timestamp") return Timestamp.fromMillis(Number(value.millis));
  if (value.__firestoreType === "geopoint") return new GeoPoint(Number(value.latitude), Number(value.longitude));
  if (value.__firestoreType === "reference") return doc(db, value.path);
  if (value.__firestoreType === "bytes") return Bytes.fromBase64String(value.base64);
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, decodeValue(item)]));
}

function sortValue(value) {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortValue(value[key])]));
  }
  return value;
}

const comparable = value => JSON.stringify(sortValue(value));

function normalizeImport(json) {
  const parsed = JSON.parse(json);
  const records = Array.isArray(parsed)
    ? parsed
    : Object.entries(parsed).map(([id, data]) => ({ id, data }));

  const ids = new Set();
  return records.map((record, index) => {
    if (!record || typeof record !== "object" || typeof record.id !== "string") {
      throw new Error(`Registro ${index + 1}: campo "id" inválido.`);
    }
    if (!record.id.trim() || record.id.includes("/")) {
      throw new Error(`Registro ${index + 1}: o id não pode estar vazio nem conter "/".`);
    }
    if (!record.data || typeof record.data !== "object" || Array.isArray(record.data)) {
      throw new Error(`Registro ${index + 1}: campo "data" inválido.`);
    }
    if (ids.has(record.id)) throw new Error(`ID duplicado no JSON: ${record.id}`);
    ids.add(record.id);
    return { id: record.id, data: record.data };
  });
}

function createExportPayload() {
  return [...currentDocuments.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, data]) => ({ id, data }));
}

function safeFileName(path) {
  return path.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-|-$/g, "") || "firestore";
}

function downloadJson(payload, prefix) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${prefix}-${stamp}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function invalidatePreview() {
  previewOperations = [];
  previewSignature = "";
  applyButton.disabled = true;
}

function updateStats(stats = { total: 0, create: 0, update: 0, same: 0 }) {
  Object.entries(stats).forEach(([key, value]) => {
    const element = document.getElementById(`stat-${key}`);
    if (element) element.textContent = value;
  });
}

async function loadCollection({ updateEditor = true } = {}) {
  const ref = collectionRefFromPath(pathInput.value);
  log(`Carregando ${pathInput.value}…`);
  const snapshot = await getDocs(ref);
  currentDocuments = new Map(snapshot.docs.map(item => [item.id, encodeValue(item.data())]));
  if (updateEditor) editor.value = JSON.stringify(createExportPayload(), null, 2);
  exportButton.disabled = false;
  invalidatePreview();
  updateStats({ total: currentDocuments.size, create: 0, update: 0, same: currentDocuments.size });
  log(`${currentDocuments.size} documento(s) carregado(s).`);
}

function previewChanges() {
  collectionRefFromPath(pathInput.value);
  const records = normalizeImport(editor.value);
  const merge = modeInput.value === "merge";
  const stats = { total: records.length, create: 0, update: 0, same: 0 };

  previewOperations = records.map(record => {
    const current = currentDocuments.get(record.id);
    if (!current) {
      stats.create++;
      return { ...record, action: "create" };
    }

    const expected = merge ? { ...current, ...record.data } : record.data;
    const action = comparable(current) === comparable(expected) ? "same" : "update";
    stats[action]++;
    return { ...record, action };
  });

  previewSignature = comparable({ path: pathInput.value, mode: modeInput.value, records });
  applyButton.disabled = stats.create + stats.update === 0;
  updateStats(stats);
  log(`Simulação: ${stats.create} criação(ões), ${stats.update} atualização(ões), ${stats.same} sem mudança.`);
}

async function applyChanges() {
  const records = normalizeImport(editor.value);
  const signature = comparable({ path: pathInput.value, mode: modeInput.value, records });
  if (!previewSignature || signature !== previewSignature) {
    throw new Error("O conteúdo mudou. Execute a simulação novamente.");
  }

  const writable = previewOperations.filter(item => item.action !== "same");
  if (!writable.length) return;
  const confirmed = window.confirm(
    `Aplicar ${writable.length} alteração(ões) em "${pathInput.value}"?\n\nUm backup será baixado antes da gravação.`
  );
  if (!confirmed) return;

  downloadJson(createExportPayload(), `backup-${safeFileName(pathInput.value)}`);
  const ref = collectionRefFromPath(pathInput.value);
  const merge = modeInput.value === "merge";
  applyButton.disabled = true;

  for (let offset = 0; offset < writable.length; offset += 400) {
    const chunk = writable.slice(offset, offset + 400);
    const batch = writeBatch(db);
    chunk.forEach(record => {
      const documentRef = doc(ref, record.id);
      const decodedData = decodeValue(record.data);
      if (merge) batch.set(documentRef, decodedData, { merge: true });
      else batch.set(documentRef, decodedData);
    });
    await batch.commit();
    log(`Lote ${Math.floor(offset / 400) + 1}: ${chunk.length} documento(s) gravado(s).`);
  }

  await loadCollection();
  log("Importação concluída com sucesso.");
}

async function runSafely(action) {
  try {
    document.body.classList.add("godmode-busy");
    await action();
  } catch (error) {

    log(`ERRO: ${error.message || error}`);
    alert(error.message || "Ocorreu um erro no GodMode.");
  } finally {
    document.body.classList.remove("godmode-busy");
  }
}

async function auditJinchuurikis() {
  const [fichasSnapshot, encountersSnapshot] = await Promise.all([
    getDocs(collection(db, "fichas")),
    getDocs(collection(db, "map_bijuu_encounters"))
  ]);
  const fichas = fichasSnapshot.docs
    .filter(item => item.data().biju != null || item.data().bijuuEncounterId != null)
    .map(item => ({ id:item.id, data:encodeValue(item.data()) }));
  const encounters = encountersSnapshot.docs.map(item => ({ id:item.id, data:encodeValue(item.data()) }));
  jinchuurikiCleanup = { fichas, encounters };
  document.getElementById("jinchuuriki-count").textContent = `${fichas.length} ficha(s) vinculada(s) e ${encounters.length} encontro(s) registrado(s).`;
  document.getElementById("btn-clear-jinchuurikis").disabled = fichas.length + encounters.length === 0;
  log(`Auditoria Jinchuuriki: ${fichas.length} ficha(s), ${encounters.length} encontro(s). Nenhuma gravação realizada.`);
}

async function clearAllJinchuurikis() {
  if (!jinchuurikiCleanup) throw new Error("Faça a auditoria antes da limpeza.");
  const { fichas, encounters } = jinchuurikiCleanup;
  if (!fichas.length && !encounters.length) return;
  const confirmed = window.confirm(
    `Limpar ${fichas.length} Jinchuuriki(s) e apagar ${encounters.length} registro(s) de encontro?\n\nAs fichas e os demais dados serão preservados. Um backup será baixado antes da limpeza.`
  );
  if (!confirmed) return;
  downloadJson({ fichas, map_bijuu_encounters:encounters }, "backup-jinchuurikis");
  const operations = [
    ...fichas.map(item => ({ type:"update", ref:doc(db, "fichas", item.id) })),
    ...encounters.map(item => ({ type:"delete", ref:doc(db, "map_bijuu_encounters", item.id) }))
  ];
  for (let offset = 0; offset < operations.length; offset += 400) {
    const batch = writeBatch(db);
    operations.slice(offset, offset + 400).forEach(operation => {
      if (operation.type === "update") batch.update(operation.ref, { biju:deleteField(), bijuuEncounterId:deleteField() });
      else batch.delete(operation.ref);
    });
    await batch.commit();
  }
  jinchuurikiCleanup = null;
  document.getElementById("btn-clear-jinchuurikis").disabled = true;
  document.getElementById("jinchuuriki-count").textContent = "Limpeza concluída: nenhuma ficha permanece vinculada.";
  log(`Limpeza concluída: ${fichas.length} ficha(s) desvinculada(s) e ${encounters.length} encontro(s) apagado(s).`);
}

document.getElementById("btn-load").addEventListener("click", () => runSafely(() => loadCollection()));
document.getElementById("btn-refresh-collections").addEventListener("click", () => {
  if (auth.currentUser) runSafely(() => discoverCollections());
});
document.getElementById("collection-select").addEventListener("change", event => {
  const collectionName = event.target.value;
  if (!collectionName) return;
  pathInput.value = collectionName;
  invalidatePreview();
  log(`Coleção selecionada: ${collectionName}. Clique em Carregar para consultar os documentos.`);
});
document.getElementById("btn-export").addEventListener("click", () => {
  downloadJson(createExportPayload(), safeFileName(pathInput.value));
  log("Exportação JSON gerada.");
});
document.getElementById("btn-preview").addEventListener("click", () => runSafely(async () => previewChanges()));
applyButton.addEventListener("click", () => runSafely(applyChanges));
document.getElementById("btn-audit-jinchuurikis").addEventListener("click", () => runSafely(auditJinchuurikis));
document.getElementById("btn-clear-jinchuurikis").addEventListener("click", () => runSafely(clearAllJinchuurikis));
[editor, pathInput, modeInput].forEach(element => element.addEventListener("input", invalidatePreview));

document.getElementById("btnAdmin")?.addEventListener("click", () => location.href = "admin.html");
document.getElementById("btnLogout")?.addEventListener("click", async () => {
  await signOut(auth);
  location.href = "index.html";
});

onAuthStateChanged(auth, async user => {
  if (!user) return;
  const adminSnapshot = await getDoc(doc(db, "fichas", user.uid));
  if (!adminSnapshot.exists() || adminSnapshot.data().admin !== true) {
    document.body.innerHTML = "<main style='padding:80px 20px;text-align:center'><h1>Acesso negado</h1><p>Esta ferramenta é exclusiva para administradores.</p><a href='arvore_habilidade.html' style='color:#4af'>Voltar ao jogo</a></main>";
    return;
  }

  document.getElementById("godmode-app").hidden = false;
  document.getElementById("btnGodMode")?.removeAttribute("hidden");
  log(`Acesso autorizado para ${adminSnapshot.data().nick || user.uid}.`);
  await discoverCollections();
});
