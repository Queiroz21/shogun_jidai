import { fichasAtivas } from "./fichas-ativas.js?v=1";
import { auth, db, requireAuth } from "./oauth.js";
import { fichaAtiva, trocarFicha } from "./ficha-ativa.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, where, writeBatch
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { escapar, montarBusca } from "./jutsu-catalogo.js?v=revisao1";
import { FONTES, faltaParaORank, fillersDoJutsu, explicarTreino, lerTreinos, linkValido } from "./jutsu-aprendizado.js?v=molde3";
import { LIMITES, armadilhasPendentes } from "./armadilhas.js?v=revisao1";
import { isMissionRequest, missionDeadline, missionPrize, missionState, owesBento } from "./missoes-paradas.js?v=3";

requireAuth();
let currentUser = null;
let currentFicha = null;
let currentFichaId = null;
let fichas = [];
let cachedNotifications = [];
let pendingRoutes = [];
const MAX_ROUTES_PER_REQUEST = 5;

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
})[char]);

// O modelo de atributos define se a ficha pertence à progressão atual.
// O marcador pode ainda não existir em fichas anteriores à migração.
const isActiveFicha = ficha => ficha?.atributosBase && typeof ficha.atributosBase === "object"
  && !Array.isArray(ficha.atributosBase) && ficha.progressionStatus !== "legacy_frozen";

function formatDate(timestamp) {
  const date = timestamp?.toDate?.() || (timestamp ? new Date(timestamp) : null);
  return date && !Number.isNaN(date.valueOf()) ? date.toLocaleString("pt-BR") : "agora";
}

async function loadFichas() {
  fichas = (await fichasAtivas({ precisa:currentFichaId }))
    .toSorted((a, b) => String(a.nick || a.id).localeCompare(String(b.nick || b.id), "pt-BR"));

  document.getElementById("participants-list").innerHTML = fichas.map(ficha => {
    const isSelf = ficha.id === currentFichaId;
    return `<label class="participant-option">
      <input type="checkbox" value="${escapeHtml(ficha.id)}" ${isSelf ? "checked disabled" : ""}>
      <span>${escapeHtml(ficha.nick || ficha.id)}<small style="display:block;color:#8290a8">${escapeHtml(ficha.cla || "Sem clã")}</small></span>
    </label>`;
  }).join("");
}

let myRequests = [];
const isJutsuOnly = () => document.querySelector('[name="request-kind"]:checked').value === "jutsu";

// Alterna entre o pedido de XP e o pedido retroativo, que leva só o jutsu e a cena.
function applyRequestKind() {
  const only = isJutsuOnly();
  const summary = document.getElementById("scene-summary");
  document.getElementById("source-field").hidden = !only;
  document.getElementById("jutsu-marcar").hidden = only;
  document.getElementById("pending-routes-field").hidden = only || pendingRoutes.length === 0;
  document.getElementById("scene-summary-label").textContent = only ? "Observação (opcional)" : "Resumo da participação *";
  summary.placeholder = only ? "Algo que ajude a ADM a conferir…" : "Resuma o que aconteceu e a participação dos jogadores…";
  summary.required = !only;
  if (only) summary.removeAttribute("minlength");
  else summary.minLength = 30;
  if (only) {
    document.getElementById("source-request").innerHTML = '<option value="">Vou colar o link da cena</option>' + myRequests
      .filter(item => item.status === "completed" && item.requesterFichaId === currentFichaId)
      .map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(formatDate(item.createdAt))} · ${escapeHtml(String(item.summary || "Sem resumo").slice(0, 60))}</option>`).join("");
    jutsuMarcado.checked = true;
  } else {
    jutsuMarcado.checked = false;
  }
  applySourceRequest();
  renderJutsuLearners();
  renderMissionField();
  renderTraps();
}

let linkManual = null;

function applySourceRequest() {
  const source = isJutsuOnly() && myRequests.find(item => item.id === document.getElementById("source-request").value);
  const url = document.getElementById("scene-url");
  url.readOnly = Boolean(source);
  if (!source) {
    if (linkManual !== null) {
      url.value = linkManual;
      linkManual = null;
    }
    return;
  }
  if (linkManual === null) linkManual = url.value;
  url.value = source.sceneUrl || "";
  const present = new Set((source.participants || []).map(item => item.id));
  document.querySelectorAll("#participants-list input:not(:disabled)").forEach(input => { input.checked = present.has(input.value); });
  renderJutsuLearners();
}

const jutsuMarcado = document.getElementById("jutsu-aprendido");
const jutsuBusca = montarBusca(document.getElementById("jutsu-busca"), { onChange:escolhido => {
  document.getElementById("jutsu-descricao-campo").hidden = !escolhido || Boolean(escolhido.articleId);
  lerRankDoJutsu(escolhido);
} });
const jutsuFonte = document.getElementById("jutsu-fonte");
jutsuFonte.innerHTML = '<option value="">Escolha</option>' + Object.entries(FONTES).map(([id, nome]) => `<option value="${id}">${nome}</option>`).join("");
let jutsuRank = "";
let consultaDoRank = 0;
async function lerRankDoJutsu(escolhido) {
  const vez = ++consultaDoRank;
  jutsuRank = "";
  renderJutsuConta();
  if (!escolhido?.articleId) return;
  const rank = await getDoc(doc(db, "wiki_jutsu_ranks", escolhido.articleId)).then(snap => snap.data()?.rank || "").catch(() => "");
  if (vez !== consultaDoRank) return;
  jutsuRank = rank;
  renderJutsuConta();
}
// Conta para quem está pedindo. A ADM vê a conta de cada participante.
function renderJutsuConta() {
  const fonte = jutsuFonte.value;
  document.getElementById("jutsu-origem-campo").hidden = !["mestre", "pergaminho"].includes(fonte);
  document.getElementById("jutsu-mestre-aviso").hidden = fonte !== "mestre";
  document.getElementById("jutsu-origem-titulo").textContent = fonte === "mestre" ? "Quem foi o mestre? *" : "Quem escreveu o pergaminho? *";
  if (fonte === "mestre") document.getElementById("jutsu-origem").setAttribute("aria-describedby", "jutsu-mestre-aviso");
  else document.getElementById("jutsu-origem").removeAttribute("aria-describedby");
  const feitos = new Set([document.getElementById("scene-url").value.trim(), ...lerTreinos(document.getElementById("jutsu-treinos").value)].filter(Boolean)).size;
  const total = fillersDoJutsu(currentFicha, jutsuRank, fonte);
  const falta = jutsuRank ? faltaParaORank(currentFicha, jutsuRank) : [];
  const conta = document.getElementById("jutsu-conta");
  conta.classList.toggle("jutsu-aviso", Boolean(falta.length || total && feitos < total));
  conta.textContent = !jutsuBusca.valor() || !fonte ? "" : !jutsuRank ? "Este jutsu ainda não tem Rank oficial. A ADM define o Rank e confere os fillers."
    : `Rank ${jutsuRank}. ${explicarTreino(currentFicha, jutsuRank, fonte)} Links informados: ${feitos} de ${total}.${falta.length ? ` Falta na ficha: ${falta.join(" e ")}.` : ""}`;
}
["input", "change"].forEach(tipo => document.getElementById("request-form").addEventListener(tipo, renderJutsuConta));
let jutsuDesmarcados = new Set();

// Lista quem está na cena. Todos começam marcados; o jogador tira quem não aprendeu.
function renderJutsuLearners() {
  document.getElementById("jutsu-campos").hidden = !jutsuMarcado.checked;
  if (!jutsuMarcado.checked) return;
  document.getElementById("jutsu-quem").innerHTML = [...document.querySelectorAll("#participants-list input:checked")].map(input => {
    const ficha = fichas.find(item => item.id === input.value);
    return `<label><input type="checkbox" value="${escapar(input.value)}" ${jutsuDesmarcados.has(input.value) ? "" : "checked"}><span>${escapar(ficha?.nick || input.value)}</span></label>`;
  }).join("");
}
jutsuMarcado.addEventListener("change", renderJutsuLearners);
document.querySelectorAll('[name="request-kind"]').forEach(input => input.addEventListener("change", applyRequestKind));
document.getElementById("source-request").addEventListener("change", applySourceRequest);
document.getElementById("participants-list").addEventListener("change", renderJutsuLearners);
document.getElementById("jutsu-quem").addEventListener("change", event => {
  if (event.target.checked) jutsuDesmarcados.delete(event.target.value);
  else jutsuDesmarcados.add(event.target.value);
});

function readLearnedJutsu() {
  if (!jutsuMarcado.checked) return null;
  const escolhido = jutsuBusca.valor();
  if (!escolhido) throw new Error("Escolha o jutsu na lista da busca.");
  const descricao = escolhido.articleId ? "" : document.getElementById("jutsu-descricao").value.trim();
  if (!escolhido.articleId && descricao.length < 20) throw new Error("Descreva o jutsu novo com pelo menos 20 caracteres.");
  const aprendizes = [...document.querySelectorAll("#jutsu-quem input:checked")].map(input => input.value);
  if (!aprendizes.length) throw new Error("Marque quem aprendeu o jutsu.");
  const fonte = jutsuFonte.value;
  if (!fonte) throw new Error("Diga como o jutsu foi aprendido.");
  const origem = ["mestre", "pergaminho"].includes(fonte) ? document.getElementById("jutsu-origem").value.trim() : "";
  if (!origem && fonte === "mestre") throw new Error("Escreva o nick do mestre.");
  if (!origem && fonte === "pergaminho") throw new Error("Escreva quem fez o pergaminho.");
  const cena = document.getElementById("scene-url").value.trim();
  const treinos = lerTreinos(document.getElementById("jutsu-treinos").value).filter(link => link !== cena);
  if (treinos.length > 10 || !treinos.every(linkValido)) throw new Error("Informe até 10 links de fillers, um por linha, começando com http.");
  return { articleId:escolhido.articleId, nome:escolhido.nome, descricao, aprendizes, fonte, origem, treinos, status:"pending" };
}

function jutsuStatusLine(jutsu) {
  if (!jutsu) return "";
  const [cor, texto] = jutsu.status === "approved" ? ["#73e69a", `aprovado · Rank ${jutsu.rank}`]
    : jutsu.status === "refused" ? ["#ff9a9a", `não aprovado: ${jutsu.motivo}`] : ["#ffca7a", "aguardando a ADM"];
  return `<small style="display:block;color:${cor};margin-bottom:4px">📜 ${escapeHtml(jutsu.nome)} · ${escapeHtml(texto)}</small>`;
}

async function loadMyRequests() {
  const snapshot = await getDocs(query(
    collection(db, "xp_requests"),
    where("requesterId", "==", currentUser.uid),
    orderBy("createdAt", "desc"),
    limit(30)
  ));
  const requests = snapshot.docs.map(item => ({ id: item.id, ...item.data() }))
    .filter(item => (item.requesterFichaId || item.requesterId) === currentFichaId)
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  myRequests = requests;
  renderMissionField();
  renderTraps();
  if (isJutsuOnly()) applyRequestKind();
  const container = document.getElementById("my-requests");
  if (!requests.length) {
    container.innerHTML = '<p class="request-help">Nenhuma solicitação desta ficha.</p>';
    return;
  }
  container.innerHTML = requests.map(request => {
    const jutsuOnly = request.tipo === "jutsu";
    const completed = ["completed", "jutsu_done"].includes(request.status);
    const cancelled = request.status === "cancelled";
    const evaluated = (request.participants || []).filter(item => item.status === "evaluated").length;
    const cena = /^https?:\/\//i.test(request.sceneUrl || "") ? request.sceneUrl : "";
    return `<div class="status-item" id="pedido-${escapeHtml(request.id)}">
      <span class="status-pill ${completed ? "completed" : ""}">${cancelled ? "Cancelada" : completed ? "Concluída" : "Em avaliação"}</span>
      <strong style="display:block;margin:7px 0">${jutsuOnly ? "Pedido só de jutsu" : `${evaluated}/${(request.participants || []).length} participante(s)`}</strong>
      ${request.routeIds?.length ? `<small style="display:block">${request.routeIds.length} rota(s) vinculada(s)</small>` : ""}
      ${request.armadilhas?.length ? `<small style="display:block">🪤 ${escapeHtml(request.armadilhas.map(trap => trap.nome).join(", "))}</small>` : ""}
      ${cancelled ? `<p class="cancel-reason"><strong>Motivo do cancelamento</strong><br>${escapeHtml(request.cancelReason || "Motivo não informado.")}</p>
        ${cena ? `<a href="${escapeHtml(cena)}" target="_blank" rel="noopener noreferrer">Abrir cena ↗</a>` : ""}` : jutsuStatusLine(request.jutsu)}
      <small>${formatDate(request.createdAt)}</small>
    </div>`;
  }).join("");
  if (location.hash.startsWith("#pedido-")) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ block:"start" });
  }
}

// Missões aceitas em restaurantes e casas de chá do mapa (cozinha.js) sem pedido enviado: a aberta e as que tiveram o pedido cancelado.
// Cada cena cumpre uma missão, que vai junto com o pedido e se encerra na aprovação.
function openMissions() {
  const { aberta, esperando } = missionState(currentFicha);
  return [aberta, ...Object.values(esperando)].filter(mission => mission
    && !myRequests.some(request => request.status !== "cancelled" && request.missao?.fichaId === currentFichaId && isMissionRequest(request, mission)));
}
const chosenMission = () => openMissions().find(mission => mission.id === document.querySelector("#stop-mission-field input:checked")?.value) || null;
function renderMissionField() {
  document.getElementById("stop-mission-field")?.remove();
  const missions = openMissions();
  if (!missions.length || isJutsuOnly()) return;
  const field = document.createElement("div");
  field.id = "stop-mission-field"; field.className = "request-field";
  field.append(...missions.map(mission => missionOption(mission, missions.length === 1)));
  field.addEventListener("change", event => {
    for (const other of field.querySelectorAll("input")) if (event.target.checked && other !== event.target) other.checked = false;
  });
  document.getElementById("pending-routes-field").before(field);
}
function missionOption(mission, only) {
  const label = document.createElement("label"), check = document.createElement("input"), text = document.createElement("span");
  label.className = "pending-route-option";
  check.type = "checkbox"; check.value = mission.id;
  const late = missionDeadline(mission) <= Date.now();
  check.disabled = late;
  check.checked = only && !late;
  text.textContent = late ? `O prazo da missão “${mission.titulo}”, da casa ${mission.parada}, acabou.`
    : `Esta cena cumpre a missão “${mission.titulo}”, da casa ${mission.parada}: ${mission.objetivo} Envie até ${new Date(missionDeadline(mission)).toLocaleString("pt-BR", { dateStyle:"short", timeStyle:"short" })}.${owesBento(mission) ? ` Recompensa: ${missionPrize(mission)}, quando a ADM aprovar.` : ""}`;
  label.append(check, text);
  return label;
}

// Armadilhas da ficha esperando a ADM. A que já está em outro pedido aberto não aparece de novo.
let pendingTraps = null;
async function loadTraps() {
  pendingTraps = await armadilhasPendentes(db, currentFichaId).catch(error => { console.error("Falha ao carregar as armadilhas", error); return null; });
  renderTraps();
}
const chosenTraps = () => isJutsuOnly() ? [] : [...document.querySelectorAll("#trap-list input:checked")].map(input => pendingTraps.find(trap => trap.id === input.value));
function renderTraps() {
  document.getElementById("trap-field").hidden = isJutsuOnly() || !pendingTraps;
  if (!pendingTraps) return;
  const checked = new Set([...document.querySelectorAll("#trap-list input:checked")].map(input => input.value));
  const sent = new Set(myRequests.filter(request => ["pending", "in_review"].includes(request.status)).flatMap(request => (request.armadilhas || []).map(trap => trap.id)));
  const free = pendingTraps.filter(trap => !sent.has(trap.id));
  document.getElementById("trap-list").innerHTML = free.map(trap => `<label class="pending-route-option"><input type="checkbox" value="${escapeHtml(trap.id)}" ${checked.has(trap.id) ? "checked" : ""}>
    <span>${escapeHtml(trap.nome)}<small style="display:block;color:#ffca7a">Dano ${Number(trap.dano)} · esperando a ADM</small></span></label>`).join("");
  document.getElementById("trap-help").innerHTML = `${free.length ? "Marque a que nasceu nesta cena. A ADM aprova junto com o XP, e os itens dela saem da sua bolsa. Falta alguma?" : "Cadastre a armadilha na sua ficha e volte aqui para marcar."} <a href="perfil.html#profile-panel-armadilhas">Abrir Minhas Armadilhas</a>`;
}

async function loadPendingRoutes() {
  const snapshot = await getDocs(query(collection(db, "map_routes"), where("createdBy", "==", currentUser.uid)));
  pendingRoutes = snapshot.docs.map(item => ({ id:item.id, ...item.data() }))
    .filter(route => route.routeFichaId === currentFichaId && route.scenePending === true && route.sceneApproved !== true);
  const field = document.getElementById("pending-routes-field");
  field.hidden = pendingRoutes.length === 0 || isJutsuOnly();
  document.getElementById("pending-routes-list").innerHTML = pendingRoutes.map(route =>
    `<label class="pending-route-option">${route.sceneId ? "" : `<input type="checkbox" data-pending-route value="${escapeHtml(route.id)}">`}
      <span>${escapeHtml(route.name || "Rota")}<small style="display:block;color:#ffca7a">${route.sceneId ? "Vinculada · aguardando avaliação" : "Aguardando vínculo com uma cena"} · ${Number(route.distanceKm || 0).toLocaleString("pt-BR")} km</small></span></label>`
  ).join("");
}

async function loadNotifications() {
  const snapshot = await getDocs(query(
    collection(db, "notifications"),
    where("receiverId", "==", currentFichaId),
    orderBy("createdAt", "desc"),
    limit(30)
  ));
  cachedNotifications = snapshot.docs.map(item => item.data())
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
    .slice(0, 30);
  renderNotifications();
}

function renderNotifications() {
  const selectedLimit = Number(document.getElementById("notification-limit").value) || 10;
  const notices = cachedNotifications.slice(0, Math.min(selectedLimit, 30));
  const container = document.getElementById("notifications-list");
  if (!notices.length) {
    container.innerHTML = '<p class="request-help">Nenhuma notificação.</p>';
    return;
  }
  container.innerHTML = notices.map(notice => {
    const details = notice.details || {};
    const invocations = (details.invocations || []).map(item => `${escapeHtml(item.name)}: +${Number(item.xp || 0)} afinidade`).join(" · ");
    const itemsAdded = (details.itemsAdded || []).map(item => `${escapeHtml(item.name || item.itemId)} ×${Number(item.quantidade || 1)}`).join(", ");
    const itemsRemoved = (details.itemsRemoved || []).map(item => `${escapeHtml(item.name || item.itemId)} ×${Number(item.quantidade || 1)}`).join(", ");
    const detailLines = [
      details.levelAfter > details.levelBefore ? `<span class="notice-positive">Subiu de nível: ${Number(details.levelBefore)} para ${Number(details.levelAfter)}</span>` : "",
      details.xpAmount ? `<span class="notice-positive">XP recebido: +${Number(details.xpAmount)}</span>` : "",
      details.ryous ? `<span class="notice-positive">Ryous recebidos: +${Number(details.ryous)}</span>` : "",
      invocations ? `<span>Invocações: ${invocations}</span>` : "",
      itemsAdded ? `<span class="notice-positive">Itens recebidos: ${itemsAdded}</span>` : "",
      itemsRemoved ? `<span class="notice-negative">Itens gastos: ${itemsRemoved}</span>` : "",
      details.treeBonus?.points ? `<span>Bônus de árvore: +${Number(details.treeBonus.points)} em ${escapeHtml(details.treeBonus.treeId)}</span>` : "",
      details.reputacao ? `<span>${escapeHtml(details.reputacao)}</span>` : ""
    ].filter(Boolean).join("");
    return `<div class="notice-item">
    <strong>${escapeHtml(notice.title || "XP atualizado")}</strong>
    <p style="margin:5px 0">${escapeHtml(notice.message)}</p>
    ${detailLines ? `<div class="notice-details">${detailLines}</div>` : ""}
    ${/^[a-z0-9_-]+\.html(#[a-z0-9_/-]+)?$/i.test(notice.link || "") ? `<p><a href="${escapeHtml(notice.link)}">${escapeHtml(notice.linkLabel || "Clique aqui para conferir")}</a></p>` : ""}
    <small>${formatDate(notice.createdAt)}</small>
  </div>`;
  }).join("");
}

document.getElementById("notification-limit").addEventListener("change", renderNotifications);

document.getElementById("switch-active-ficha").addEventListener("click", () => {
  const fichaId = document.getElementById("active-ficha-select").value;
  trocarFicha(fichaId);
});

async function showLegacyNotice(linkedIds, unavailable = false) {
  document.getElementById("request-card-title").textContent = unavailable ? "Ficha indisponível" : "Ficha legado";
  if (unavailable) document.getElementById("legacy-request-description").textContent = "A ficha selecionada não está disponível nesta conta. Escolha uma ficha ativa para criar uma solicitação de XP.";
  document.getElementById("request-form").hidden = true;
  document.getElementById("legacy-request-notice").hidden = false;
  const linkedFichas = await Promise.all(linkedIds.filter(id => id !== currentFichaId)
    .map(async id => {
      const snapshot = await getDoc(doc(db, "fichas", id));
      return snapshot.exists() && isActiveFicha(snapshot.data())
        ? { id, nick: snapshot.data().nick || id } : null;
    }));
  const activeFichas = linkedFichas.filter(Boolean);
  document.getElementById("active-ficha-switch").hidden = activeFichas.length === 0;
  document.getElementById("no-active-ficha").hidden = activeFichas.length > 0;
  document.getElementById("active-ficha-select").innerHTML = activeFichas
    .map(ficha => `<option value="${escapeHtml(ficha.id)}">${escapeHtml(ficha.nick)}</option>`).join("");
}

document.getElementById("request-form").addEventListener("submit", async event => {
  event.preventDefault();
  // event.currentTarget é limpo pelo navegador após o primeiro await.
  const form = event.currentTarget;
  const button = form.querySelector("button[type=submit]");
  const message = document.getElementById("request-message");
  if (!currentUser || !currentFichaId || !isActiveFicha(currentFicha) || form.hidden) return;
  button.disabled = true;
  message.textContent = "Enviando…";

  try {
    const sceneUrl = document.getElementById("scene-url").value.trim();
    const jutsu = readLearnedJutsu();
    const jutsuOnly = isJutsuOnly();
    const sourceRequestId = jutsuOnly ? document.getElementById("source-request").value : "";
    const routeIds = jutsuOnly ? [] : [...document.querySelectorAll('[data-pending-route]:checked')].map(input => input.value);
    if (routeIds.length > MAX_ROUTES_PER_REQUEST) throw new Error(`Vincule até ${MAX_ROUTES_PER_REQUEST} rotas por solicitação.`);
    const selectedIds = [currentFichaId, ...Array.from(
      document.querySelectorAll('#participants-list input:checked:not(:disabled)')
    ).map(input => input.value)];
    const uniqueIds = [...new Set(selectedIds)];
    const currentParticipants = await Promise.all(uniqueIds.map(async id => {
      const snapshot = await getDoc(doc(db, "fichas", id));
      if (!snapshot.exists() || !isActiveFicha(snapshot.data())) {
        throw new Error("Uma das fichas selecionadas é legada ou não está disponível. Recarregue a página.");
      }
      return { id, ...snapshot.data() };
    }));
    const participants = uniqueIds.map(id => {
      const ficha = currentParticipants.find(item => item.id === id);
      return { id, nick: ficha?.nick || id, status: "pending" };
    });

    const mission = chosenMission();
    if (mission && missionDeadline(mission) <= Date.now()) { renderMissionField(); throw new Error(`O prazo da missão “${mission.titulo}” acabou. Envie de novo sem ela.`); }
    const traps = chosenTraps();
    if (traps.length > LIMITES.porPedido) throw new Error(`Marque até ${LIMITES.porPedido} armadilhas por solicitação.`);
    const requestRef = doc(collection(db, "xp_requests"));
    const batch = writeBatch(db);
    batch.set(requestRef, {
      requesterId: currentUser.uid,
      requesterFichaId: currentFichaId,
      requesterNick: currentFicha.nick || currentUser.uid,
      sceneUrl,
      summary: document.getElementById("scene-summary").value.trim(),
      participants,
      status: jutsuOnly ? "jutsu_pending" : "pending",
      ...(jutsuOnly ? { tipo: "jutsu" } : {}),
      ...(sourceRequestId ? { sourceRequestId } : {}),
      createdAt: serverTimestamp(),
      ...(routeIds.length ? { routeIds } : {}),
      ...(jutsu ? { jutsu } : {}),
      ...(traps.length ? { armadilhas:traps.map(({ id, nome }) => ({ id, nome })) } : {}),
      ...(mission ? { missao:{ id:mission.id, titulo:mission.titulo, objetivo:mission.objetivo, parada:mission.parada, rank:mission.rank, bento:mission.bento, fichaId:currentFichaId, aceitaEm:mission.aceitaEm } } : {})
    });
    for (const routeId of routeIds) {
      const pending = pendingRoutes.find(route => route.id === routeId && !route.sceneId);
      if (!pending) throw new Error("Uma rota já foi vinculada. Recarregue a página.");
      const travelers = [...new Set([currentUser.uid, currentFichaId, ...(pending.companheiros || []), ...participants.map(item => item.id)])].slice(0, 30);
      batch.update(doc(db, "map_routes", routeId), { sceneId:requestRef.id, sceneUrl, travelers, sceneApproved:false });
    }
    await batch.commit();

    linkManual = null;
    form.reset();
    jutsuDesmarcados = new Set();
    jutsuBusca.limpar();
    renderJutsuConta();
    applyRequestKind();
    await Promise.all([loadMyRequests(), loadPendingRoutes()]);
    message.textContent = "Solicitação enviada para avaliação.";
  } catch (error) {

    message.textContent = `Erro: ${error.message}`;
  } finally {
    button.disabled = false;
  }
});


onAuthStateChanged(auth, async user => {
  const form = document.getElementById("request-form");
  const submit = form.querySelector("button[type=submit]");
  form.hidden = true;
  submit.disabled = true;
  currentFicha = null;
  if (!user) return;
  currentUser = user;
  const { id, ids:linkedIds } = await fichaAtiva(user.uid);
  currentFichaId = id;
  document.getElementById("request-app").hidden = false;
  const fichaSnapshot = await getDoc(doc(db, "fichas", currentFichaId));
  if (!fichaSnapshot.exists()) {
    await Promise.all([showLegacyNotice(linkedIds, true), loadMyRequests()]);
    return;
  }
  currentFicha = fichaSnapshot.data();
  if (!isActiveFicha(currentFicha)) {
    await Promise.all([showLegacyNotice(linkedIds), loadMyRequests(), loadNotifications()]);
    return;
  }
  void Promise.allSettled([loadMyRequests(), loadNotifications()]);
  await Promise.all([loadFichas(), loadPendingRoutes(), loadTraps()]);
  document.getElementById("request-card-title").textContent = `Nova solicitação · ${currentFicha.nick || "Ficha ativa"}`;
  form.hidden = false;
  submit.disabled = false;
});
