// admin.js — Painel Administrativo para Admins

import { setupCaoAlfa } from "./admin-cao.js?v=cao1";
import { setupDesgaste } from "./admin-desgaste.js?v=revisao1";
import { xpParaNivel } from "./nivel-xp.js?v=1";
import { auth, db } from "./oauth.js";
import {
  doc, getDoc, updateDoc, setDoc, collection, getCountFromServer, getDocs, getDocsFromServer, addDoc, query, orderBy, where, limit, serverTimestamp, runTransaction, deleteField
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { alunosDoLider, lideresDaFamilia, mesmoAnimal, motivoSemVaga, normCla } from "./invocacoes-contratos.js?v=lideres1";
import { formasDaFamilia } from "./invocacoes-arvore.js?v=ritmo1";
import { stockEntries } from "./estoque-vila.js?v=flecha-sayuri1";
import { abrirAvaliacao, jutsuPendente, publicarFichas360, resumoJutsu, soJutsu } from "./admin-jutsu.js?v=texto1";
import { returnedBox } from "./caixas-bento.js?v=caixas1";
import { activeMission, endMission, isMissionRequest, missionPrize, missionReward, missionRyous, missionState, owesBento } from "./missoes-paradas.js?v=3";
import { gastarNasArmadilhas, mostrarFila, mostrarNaAvaliacao, prepararArmadilha } from "./admin-armadilhas.js?v=revisao1";
import { showRoutes, routeBentoSummary } from "./admin-rota.js?v=revisao1";
import { guardarReputacao, prepararReputacao, repetirReputacao, reputacaoDoFormulario, textoReputacao } from "./admin-reputacao.js?v=revisao1";

let currentUID = null;
let currentAdmin = false;
let currentAdminNick = null;
let players = [];
let xpItemCatalog = new Map();
let xpQueuedItems = [];
let xpPlayerInventory = [];
let xpInventoryOwner = null;
let xpInventoryLoad = 0;
const MANUAL_XP_ITEM = "__manual_xp_item__";
let xpLogs = [];
let skillsList = [];
let selectedSkill = null;
let currentRequirements = [];
let invocationsList = [];
// Animais da árvore nova (data/invocacoes.json). Só servem para contrato/XP na ficha; nunca são gravados em game_data.
let invocacoesArvore = [];
const invocacoesParaFichas = () => [
  ...invocationsList,
  ...invocacoesArvore.filter(a => !invocationsList.some(i => i.id === a.id || i.name === a.name))
];
async function carregarInvocacoesArvore() {
  try {
    const resp = await fetch("data/invocacoes.json?v=familias1");
    if (!resp.ok) return;
    const catalogo = await resp.json();
    invocacoesArvore = (catalogo.regioes || []).flatMap(regiao => (regiao.invocacoes || [])
      .filter(animal => !animal.bloqueada)
      .map(animal => ({
        id: animal.id,
        name: animal.nome,
        family: regiao.nome,
        region: regiao.id,
        evolucoes: animal.evolucoes || [],
        claNato: animal.cla_nato || null,
        claExclusivo: animal.cla_exclusivo || null,
        rotulo: `${animal.nome} (${regiao.nome}${regiao.tipo === "demonios" ? ", pacto" : ""}${animal.cla_exclusivo ? `, só clã ${animal.cla_exclusivo}` : animal.cla_nato ? `, nasce com ${animal.cla_nato}` : ""})`
      })));
    regrasContrato = catalogo.regras_contrato || regrasContrato;
  } catch (err) { invocacoesArvore = []; }
}

/* Regras de contrato: cada ficha tem 2 contratos (3 para alguns clãs), cada invocação tem até 3 líderes naturais
   e cada líder ensina até 4 alunos. O contrato de aluno também conta no limite da ficha. */
let regrasContrato = { lideres_por_invocacao: 3, alunos_por_lider: 4, contratos_por_pessoa: 2, clas_com_3_contratos: ["Hattori", "Kamizuru"] };
function contratosDaFicha(data) {
  const chaves = new Set();
  Object.values(data?.Familia_Invocação || {}).forEach(lista => {
    if (!Array.isArray(lista)) return;
    lista.forEach(registro => {
      const def = invocacoesParaFichas().find(d => mesmoAnimal(registro, d));
      chaves.add(normCla(def ? def.id : (registro?.id || registro?.name || registro)));
    });
  });
  invocacoesArvore.filter(d => d.claNato && normCla(d.claNato) === normCla(data?.cla)).forEach(d => chaves.add(normCla(d.id)));
  return chaves;
}
function limiteContratos(data) {
  return regrasContrato.clas_com_3_contratos.some(c => normCla(c) === normCla(data?.cla)) ? 3 : regrasContrato.contratos_por_pessoa;
}
// Devolve null se pode firmar o contrato novo, ou o motivo do bloqueio.
async function motivoBloqueioContrato(fichaId, data, definicao, mestreId = null) {
  if (definicao.claNato && normCla(definicao.claNato) === normCla(data?.cla)) return null;
  if (definicao.claExclusivo && normCla(definicao.claExclusivo) !== normCla(data?.cla)) {
    return `${definicao.name} é exclusiva do clã ${definicao.claExclusivo}.`;
  }
  const atuais = contratosDaFicha(data);
  if (atuais.has(normCla(definicao.id))) return null;
  const limite = limiteContratos(data);
  if (atuais.size >= limite) return `${data?.nick || "A ficha"} já tem ${atuais.size} de ${limite} contratos de invocação.`;
  const fichas = (await getDocs(collection(db, "fichas"))).docs.map(f => ({ ...f.data(), id: f.id }));
  return motivoSemVaga({ definicao, fichas, fichaId, mestreId, regras: regrasContrato });
}
let selectedInv = null;
let classificationsList = [];
let regionsObj = {};
let pendingJutsus = []; // Jutsus sendo adicionados à nova invocação
let editingJutsus = []; // Jutsus sendo editados na invocação selecionada
let activeXPRequestContext = null;

const MAX_PLAYER_LEVEL = 100;

const xpTotalForLevel = xpParaNivel;

function progressionAfterXP(currentLevel, currentPoints, totalXP) {
  const oldLevel = Math.max(1, Number(currentLevel) || 1);
  // Preserva a exceção das fichas de teste que já estavam acima do teto.
  const levelCap = oldLevel > MAX_PLAYER_LEVEL ? Number.POSITIVE_INFINITY : MAX_PLAYER_LEVEL;
  let level = oldLevel;
  while (level < levelCap && totalXP >= xpTotalForLevel(level + 1)) level++;
  const gainedLevels = level - oldLevel;
  return {
    level,
    gainedLevels,
    points: (Number(currentPoints) || 0) + gainedLevels * 2
  };
}

/* =========================================================
   AUTH CHECK
========================================================= */
onAuthStateChanged(auth, async user => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  currentUID = user.uid;
  const snap = await getDoc(doc(db, "fichas", currentUID));
  const userData = snap.data() ?? {};

  currentAdminNick = userData.nick || null;

  // Verifica se tem permissão admin
  if (!userData.admin) {
    document.body.innerHTML = `
      <div class="no-access">
        <h2>❌ Acesso Negado</h2>
        <p>Você não possui permissão para acessar o painel administrativo.</p>
        <a href="arvore_habilidade.html" style="color: #4af;">Voltar ao jogo</a>
      </div>
    `;
    return;
  }

  currentAdmin = true;

  // Inicializa a página
  initAdmin();
});

/* =========================================================
   INICIALIZAÇÃO DO PAINEL
========================================================= */
async function initAdmin() {
  // Carrega jogadores
  await loadPlayers();

  // Carrega solicitações enviadas pelos jogadores
  await loadXPRequests();

  // Histórico e prioridades da Wiki só carregam quando a ADM abre a aba; aqui vai só a contagem.
  countWikiPriorityRequests();

  // Carrega skills para edição
  await loadSkillsForEditing();

  // Carrega invocações para criação/edição
  await loadInvocationsForEditing();

  // Setup das abas
  setupTabs();

  // Setup do formulário de XP
  setupXPForm();

  // Setup de edição de skills
  setupSkillsEditor();

  // Setup invocações
  setupInvocationsEditor();

  // Setup editor de regiões
  setupRegionsEditor();

  // Setup abas de visualização (invocações e skills do jogador)
  setupInvocacoesJogadorTab();
  setupSkillsJogadorTab();
  // Setup forms for adding invocações and doujutsu to players
  setupAddInvocacaoPlayerForm();
  setupAddDoujutsuForm();
  setupCaoAlfa(db, () => players);
  setupDesgaste(db, () => players);
}

let wikiPriorityGroups = new Map();

async function countWikiPriorityRequests() {
  const counter = document.getElementById("wiki-priority-count");
  if (!counter) return;
  try {
    const abertos = await getCountFromServer(query(collection(db, "wiki_priority_votes"), where("status", "in", ["pending", "in_progress"])));
    if (!abasCarregadas.has("wiki-priority")) counter.textContent = `(${abertos.data().count})`;
  } catch (error) { console.warn("Contagem de prioridades indisponível", error); }
}

// O que cada aba busca no banco na primeira vez que é aberta.
const abasCarregadas = new Set();
const cargaDaAba = { logs:loadXPLogs, "wiki-priority":loadWikiPriorityRequests };
function carregarAba(nome) {
  if (!cargaDaAba[nome] || abasCarregadas.has(nome)) return;
  abasCarregadas.add(nome);
  cargaDaAba[nome]();
}

async function loadWikiPriorityRequests() {
  const container = document.getElementById("wiki-priority-list");
  const counter = document.getElementById("wiki-priority-count");
  if (!container || !counter) return;
  try {
    const snapshot = await getDocs(collection(db, "wiki_priority_votes"));
    wikiPriorityGroups = new Map();
    snapshot.forEach(vote => {
      const data = vote.data() || {};
      if (!data.articleId || data.status === "completed") return;
      if (!wikiPriorityGroups.has(data.articleId)) {
        wikiPriorityGroups.set(data.articleId, { articleId:data.articleId, articleName:data.articleName || data.articleId, category:data.category || "Wiki", votes:[] });
      }
      wikiPriorityGroups.get(data.articleId).votes.push({ ref:vote.ref, ...data });
    });
    const groups = [...wikiPriorityGroups.values()].sort((a, b) => b.votes.length - a.votes.length || a.articleName.localeCompare(b.articleName, "pt-BR"));
    counter.textContent = `(${groups.reduce((total, group) => total + group.votes.length, 0)})`;
    if (!groups.length) {
      container.innerHTML = '<p style="color:#888;">Nenhuma prioridade pendente.</p>';
      return;
    }
    container.innerHTML = groups.map(group => {
      const inProgress = group.votes.some(vote => vote.status === "in_progress");
      const names = group.votes.map(vote => escapeHTML(vote.requesterName || "Jogador")).join(", ");
      return `<article style="background:rgba(5,10,25,.72);border:1px solid rgba(255,179,71,.35);border-radius:10px;padding:14px;margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div><strong style="color:#ffb347">${escapeHTML(group.articleName)}</strong><small style="display:block;color:#9fb4ce">${escapeHTML(group.category)} · ${group.votes.length} pedido(s)</small></div>
          <a href="index.html#${encodeURIComponent(group.articleId)}" target="_blank" rel="noopener" style="color:#4af">Abrir ficha ↗</a>
        </div>
        <p style="color:#c7d1e2">Solicitantes: ${names}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="wiki-priority-action" data-article="${escapeHTML(group.articleId)}" data-status="in_progress" ${inProgress ? "disabled" : ""}>${inProgress ? "Em andamento" : "Marcar em andamento"}</button>
          <button type="button" class="wiki-priority-action" data-article="${escapeHTML(group.articleId)}" data-status="completed">Concluir pedidos</button>
        </div>
      </article>`;
    }).join("");
    container.querySelectorAll(".wiki-priority-action").forEach(button => button.addEventListener("click", async () => {
      const group = wikiPriorityGroups.get(button.dataset.article);
      if (!group) return;
      button.disabled = true;
      try {
        await Promise.all(group.votes.map(vote => updateDoc(vote.ref, { status:button.dataset.status, updatedAt:serverTimestamp() })));
        await loadWikiPriorityRequests();
      } catch (error) {
        button.disabled = false;
        alert(`Não foi possível atualizar os pedidos: ${error.message}`);
      }
    }));
  } catch (error) {
    container.innerHTML = `<p style="color:#f88;">Erro ao carregar prioridades: ${escapeHTML(error.message)}</p>`;
  }
}

/* =========================================================
   NORMALIZAÇÃO DE REQUISITOS / SKILLS
========================================================= */
function normalizeRequirement(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  const r = {};
  // Detect type
  r.type = raw.type || (raw.id || raw.name ? 'skill' : (raw.value && !(raw.lvl || raw.level) ? 'clan' : ((raw.lvl || raw.level) ? 'playerLevel' : 'unknown')));

  if (r.type === 'skill') {
    r.id = raw.id || raw.name || null;
    if (raw.name) r.name = raw.name;
    else if (raw.id && raw.displayName) r.name = raw.displayName;
    else r.name = raw.name || raw.id || null;
    r.lvl = Number(raw.lvl ?? raw.level ?? raw.lvl ?? 1);
  } else if (r.type === 'clan') {
    r.value = raw.value || raw.name || '';
  } else if (r.type === 'playerLevel') {
    r.lvl = Number(raw.lvl ?? raw.level ?? 1);
  } else {
    // Preserve data but prefer lvl field if present
    if (raw.lvl || raw.level) r.lvl = Number(raw.lvl ?? raw.level);
    if (raw.value) r.value = raw.value;
    if (raw.id) r.id = raw.id;
  }
  return r;
}

function normalizeRequirementsArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(normalizeRequirement);
}

function normalizeSkillObject(skill) {
  if (!skill || typeof skill !== 'object') return skill;
  const s = { ...skill };
  const rawReqs = s.requires ?? s.requirements ?? s.requisitos ?? [];
  s.requires = normalizeRequirementsArray(rawReqs);
  // remove alternate keys to keep canonical shape
  delete s.requirements;
  delete s.requisitos;
  return s;
}

// Safe getters for XP invocation region/family selects (may be removed from DOM)
function getXPRegionValue() {
  const el = document.getElementById('xp-inv-region');
  return el ? (el.value || null) : null;
}

function getXPFamilyValue() {
  const el = document.getElementById('xp-inv-family');
  return el ? (el.value || null) : null;
}

/* =========================================================
   INVOCACOES — CARREGAMENTO E EDIÇÃO
========================================================= */
async function loadInvocationsForEditing() {
  await carregarInvocacoesArvore();
  try {
    const snap = await getDoc(doc(db, "game_data", "invocacoes_v1"));
    if (!snap.exists()) {
      invocationsList = [];
      loadInvocationsSelect();
      return;
    }

    const data = snap.data();
    // Support structured document: classifications, regions, invocations
      // Normalize classifications: support old format (array of strings) and new (array of {id,name,desc})
      const rawClass = data.classifications || [];
      classificationsList = (rawClass || []).map(c => {
        if (!c) return null;
        if (typeof c === 'string') return { id: '', name: c, desc: '' };
        if (typeof c === 'object') return { id: (c.id || ''), name: (c.name || c.title || ''), desc: (c.desc || c.description || '') };
        return null;
      }).filter(Boolean);
    regionsObj = data.regions || {};

    // render classifications UI if present
    try { renderClassificationsList(); } catch (e) { /* ignore */ }

    let raw = data.Invocacoes ?? data.invocacoes ?? data.invocations ?? [];

    if (typeof raw === "object" && !Array.isArray(raw)) {
      raw = Object.entries(raw).map(([id, obj]) => ({ id, ...(obj || {}) }));
    }

    invocationsList = Array.isArray(raw) ? raw : [];
    loadInvocationsSelect();
    // populate hierarchical selects if present
    populateInvocationHierarchyOptions();
  } catch (err) {

  }
}

function loadInvocationsSelect() {
  const sel = document.getElementById("inv-select");
  if (!sel) return;
  sel.innerHTML = "<option value=''>-- Selecione uma Invocação --</option>";
  invocationsList.forEach((inv, idx) => {
    const opt = document.createElement("option");
    opt.value = idx;
    opt.textContent = `${inv.name || inv.id || `Inv ${idx}`}`;
    sel.appendChild(opt);
  });

  sel.addEventListener("change", (e) => {
    const idx = parseInt(e.target.value);
    if (isNaN(idx)) {
      document.getElementById("inv-editor").style.display = "none";
      return;
    }
    loadInvocationEditor(idx);
  });

  // Wire up create/save buttons
  document.getElementById("btn-create-inv")?.addEventListener("click", createNewInvocation);
  document.getElementById("btn-save-inv")?.addEventListener("click", saveInvocationChanges);
  document.getElementById("btn-create-skill")?.addEventListener("click", createNewSkill);
  document.getElementById("btn-add-jutsu")?.addEventListener("click", addJutsuToList);
  document.getElementById("btn-add-edit-jutsu")?.addEventListener("click", addJutsuToEditList);
}

// Global cascade functions for region/family/rank
function fillFamilies(regionKey, familySel, rankSel) {
  familySel.innerHTML = '<option value="">Família</option>';
  rankSel.innerHTML = '<option value="">Ranking</option>';
  if (!regionKey || !regionsObj[regionKey]) return;
  const families = regionsObj[regionKey].families || {};
  Object.keys(families).forEach(fk => {
    const fmeta = families[fk];
    const o = document.createElement('option'); o.value = fk; o.textContent = fmeta.name || fk; familySel.appendChild(o);
  });
}

function fillRanks(regionKey, familyKey, rankSel) {
  rankSel.innerHTML = '<option value="">Ranking</option>';
  if (!regionKey || !familyKey) return;
  const fam = regionsObj[regionKey]?.families?.[familyKey];
  if (!fam) return;
  const ranks = fam.rankings || {};
  Object.keys(ranks).forEach(rk => {
    const o = document.createElement('option'); o.value = rk; o.textContent = rk; rankSel.appendChild(o);
  });
}

function populateInvocationHierarchyOptions() {
  // classification - mostra ID e DESCRIÇÃO
  const clsSel = document.getElementById("new-inv-classification");
  const editCls = document.getElementById("inv-classification");
  if (clsSel) {
    clsSel.innerHTML = `<option value="">-- Selecione --</option>`;
    classificationsList.forEach(c => {
      const val = (c && c.name) ? c.name : c;
      // Build label to prefer: id - desc - name  |  id - name  |  name - desc  |  name
      let label = val;
      const hasId = !!(c && c.id);
      const hasDesc = !!(c && c.desc);
      const namePart = (c && c.name) ? c.name : val;
      if (hasId && hasDesc) label = `${c.id} - ${c.desc} - ${namePart}`;
      else if (hasId) label = `${c.id} - ${namePart}`;
      else if (hasDesc) label = `${namePart} - ${c.desc}`;
      else label = namePart;
      const o = document.createElement('option'); o.value = val; o.textContent = label; clsSel.appendChild(o);
    });
  }
  if (editCls) {
    editCls.innerHTML = `<option value="">-- Selecione --</option>`;
    classificationsList.forEach(c => {
      const val = (c && c.name) ? c.name : c;
      let label = val;
      const hasId = !!(c && c.id);
      const hasDesc = !!(c && c.desc);
      const namePart = (c && c.name) ? c.name : val;
      if (hasId && hasDesc) label = `${c.id} - ${c.desc} - ${namePart}`;
      else if (hasId) label = `${c.id} - ${namePart}`;
      else if (hasDesc) label = `${namePart} - ${c.desc}`;
      else label = namePart;
      const o = document.createElement('option'); o.value = val; o.textContent = label; editCls.appendChild(o);
    });
  }

  // regions
  const regionSel = document.getElementById('new-inv-region');
  const editRegion = document.getElementById('inv-region');
  const xpRegion = document.getElementById('xp-inv-region');
  const xpFamily = document.getElementById('xp-inv-family');
  if (regionSel) { regionSel.innerHTML = '<option value="">Região</option>'; }
  if (editRegion) { editRegion.innerHTML = '<option value="">Região</option>'; }
  if (xpRegion) { xpRegion.innerHTML = '<option value="">-- Selecione --</option>'; }
  if (xpFamily) { xpFamily.innerHTML = '<option value="">-- Selecione --</option>'; }

  Object.keys(regionsObj || {}).forEach(key => {
    const meta = regionsObj[key];
    if (regionSel) { const o = document.createElement('option'); o.value = key; o.textContent = meta.name || key; regionSel.appendChild(o); }
    if (editRegion) { const o = document.createElement('option'); o.value = key; o.textContent = meta.name || key; editRegion.appendChild(o); }
    if (xpRegion) { const o = document.createElement('option'); o.value = key; o.textContent = meta.name || key; xpRegion.appendChild(o); }
  });

  // wire cascade listeners
  const newRegion = document.getElementById('new-inv-region');
  const newFamily = document.getElementById('new-inv-family');
  const newRank = document.getElementById('new-inv-rank');
  const editRegionSel = document.getElementById('inv-region');
  const editFamily = document.getElementById('inv-family');
  const editRank = document.getElementById('inv-rank');

  if (newRegion && newFamily && newRank) {
    newRegion.addEventListener('change', (e) => fillFamilies(e.target.value, newFamily, newRank));
    newFamily.addEventListener('change', (e) => fillRanks(newRegion.value, e.target.value, newRank));
  }
  if (editRegionSel && editFamily && editRank) {
    editRegionSel.addEventListener('change', (e) => fillFamilies(e.target.value, editFamily, editRank));
    editFamily.addEventListener('change', (e) => fillRanks(editRegionSel.value, e.target.value, editRank));
  }
}

function loadInvocationEditor(idx) {
  selectedInv = invocationsList[idx];
  if (!selectedInv) return;
  document.getElementById("inv-name").value = selectedInv.name || "";
  document.getElementById("inv-classification").value = selectedInv.category || "";
  document.getElementById("inv-max").value = selectedInv.max || 1;
  document.getElementById("inv-desc").value = selectedInv.desc || "";
  document.getElementById("inv-icon").value = selectedInv.icon || "";

  // Set region/family/rank and trigger cascades
  const regionSel = document.getElementById("inv-region");
  const familySel = document.getElementById("inv-family");
  const rankSel = document.getElementById("inv-rank");

  const region = selectedInv.region || "";
  const family = selectedInv.family || "";
  const rank = selectedInv.rank || "";

  if (regionSel) {
    regionSel.value = region;
    if (familySel && rankSel) {
      fillFamilies(region, familySel, rankSel);
      if (family) {
        familySel.value = family;
        fillRanks(region, family, rankSel);
        if (rank) rankSel.value = rank;
      }
    }
  }

  // Carregar jutsus da invocação
  editingJutsus = selectedInv.jutsus ? JSON.parse(JSON.stringify(selectedInv.jutsus)) : [];
  renderEditJutsusList();

  document.getElementById("inv-editor").style.display = "block";
}

async function saveInvocationChanges() {
  if (!selectedInv) return;
  try {
    // capture old state for log
    const oldInv = Object.assign({}, selectedInv);

    selectedInv.name = document.getElementById("inv-name").value.trim();
    selectedInv.category = document.getElementById("inv-classification").value.trim();
    selectedInv.region = document.getElementById("inv-region")?.value?.trim() || null;
    selectedInv.family = document.getElementById("inv-family")?.value?.trim() || null;
    selectedInv.rank = document.getElementById("inv-rank")?.value?.trim() || null;
    selectedInv.max = parseInt(document.getElementById("inv-max").value) || 1;
    selectedInv.desc = document.getElementById("inv-desc").value;
    const iconValue = document.getElementById("inv-icon")?.value?.trim();
    if (iconValue) selectedInv.icon = iconValue;
    else delete selectedInv.icon;
    if (editingJutsus.length > 0) selectedInv.jutsus = [...editingJutsus];
    else delete selectedInv.jutsus;

    // Salva de volta no documento invocacoes_v1
    const ref = doc(db, "game_data", "invocacoes_v1");
    // Garantir array
    await updateDoc(ref, {
      invocacoes: invocationsList
    }).catch(async (err) => {
      // se update falhar porque doc não existe, cria com setDoc
      await setDoc(ref, { invocacoes: invocationsList }, { merge: true });
    });

    document.getElementById("inv-edit-message").textContent = "✅ Invocação salva";
    document.getElementById("inv-edit-message").classList.add("show");
    setTimeout(() => document.getElementById("inv-edit-message").classList.remove("show"), 3000);

    // Reload
    await loadInvocationsForEditing();

    // registrar log de edição
    try {
      await addDoc(collection(db, 'skill_logs'), {
        type: 'invocation', action: 'edit',
        itemId: selectedInv.id || null, itemName: selectedInv.name || null,
        adminId: currentUID, adminNick: currentAdminNick,
        oldData: oldInv, newData: selectedInv, date: new Date()
      });

    } catch (logErr) {


    }
  } catch (err) {

    document.getElementById("inv-edit-error").textContent = `Erro: ${err.message}`;
    document.getElementById("inv-edit-error").classList.add("show");
    setTimeout(() => document.getElementById("inv-edit-error").classList.remove("show"), 4000);
  }
}

/* =========================================================
   GERENCIADOR DE JUTSUS
   Adiciona e remove jutsus da invocação sendo criada
========================================================= */
function addJutsuToList() {
  const name = document.getElementById("new-jutsu-name")?.value?.trim();
  const level = parseInt(document.getElementById("new-jutsu-level")?.value) || 1;
  const element = document.getElementById("new-jutsu-element")?.value?.trim();
  const desc = document.getElementById("new-jutsu-desc")?.value?.trim() || "";

  if (!name) {
    alert("Nome do jutsu é obrigatório");
    return;
  }

  const jutsu = { name, unlockLevel: level };
  if (element) jutsu.element = element;
  if (desc) jutsu.description = desc;

  pendingJutsus.push(jutsu);
  renderJutsusList();

  // Limpar campos
  document.getElementById("new-jutsu-name").value = "";
  document.getElementById("new-jutsu-level").value = "1";
  document.getElementById("new-jutsu-element").value = "";
  document.getElementById("new-jutsu-desc").value = "";
  document.getElementById("new-jutsu-name").focus();
}

function removeJutsuFromList(index) {
  pendingJutsus.splice(index, 1);
  renderJutsusList();
}

function renderJutsusList() {
  const container = document.getElementById("jutsus-list");
  if (!container) return;

  if (pendingJutsus.length === 0) {
    container.innerHTML = `<em style="color: #888;">Nenhum jutsu adicionado ainda</em>`;
    return;
  }

  let html = `<div style="display: flex; flex-direction: column; gap: 6px;">`;
  pendingJutsus.forEach((jutsu, idx) => {
    html += `
      <div style="background: rgba(15, 136, 136, 0.1); border-left: 3px solid #0f8; padding: 6px 8px; border-radius: 3px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <strong style="color: #0f8;">${jutsu.name}</strong>
          <div style="font-size: 0.8rem; color: #aaa;">Nível ${jutsu.unlockLevel}${jutsu.element ? ` • ${jutsu.element}` : ''}</div>
          ${jutsu.description ? `<div style="font-size: 0.75rem; color: #888; margin-top: 2px;">${jutsu.description}</div>` : ''}
        </div>
        <button onclick="removeJutsuFromList(${idx})" class="btn-submit" style="width: auto; background: #f66; padding: 4px 8px;">✕</button>
      </div>
    `;
  });
  html += `</div>`;
  container.innerHTML = html;
}

/* =========================================================
   GERENCIADOR DE JUTSUS (EDIÇÃO)
   Função para editar jutsus de invocação já criada
========================================================= */
function addJutsuToEditList() {
  const name = document.getElementById("edit-jutsu-name")?.value?.trim();
  const level = parseInt(document.getElementById("edit-jutsu-level")?.value) || 1;
  const element = document.getElementById("edit-jutsu-element")?.value?.trim();
  const desc = document.getElementById("edit-jutsu-desc")?.value?.trim() || "";

  if (!name) {
    alert("Nome do jutsu é obrigatório");
    return;
  }

  const jutsu = { name, unlockLevel: level };
  if (element) jutsu.element = element;
  if (desc) jutsu.description = desc;

  editingJutsus.push(jutsu);
  renderEditJutsusList();

  // Limpar campos
  document.getElementById("edit-jutsu-name").value = "";
  document.getElementById("edit-jutsu-level").value = "1";
  document.getElementById("edit-jutsu-element").value = "";
  document.getElementById("edit-jutsu-desc").value = "";
  document.getElementById("edit-jutsu-name").focus();
}

function removeJutsuFromEditList(index) {
  editingJutsus.splice(index, 1);
  renderEditJutsusList();
}

function renderEditJutsusList() {
  const container = document.getElementById("edit-jutsus-list");
  if (!container) return;

  if (editingJutsus.length === 0) {
    container.innerHTML = `<em style="color: #888;">Nenhum jutsu adicionado ainda</em>`;
    return;
  }

  let html = `<div style="display: flex; flex-direction: column; gap: 6px;">`;
  editingJutsus.forEach((jutsu, idx) => {
    html += `
      <div style="background: rgba(15, 136, 136, 0.1); border-left: 3px solid #0f8; padding: 6px 8px; border-radius: 3px; display: flex; justify-content: space-between; align-items: center;">
        <div>
          <strong style="color: #0f8;">${jutsu.name}</strong>
          <div style="font-size: 0.8rem; color: #aaa;">Nível ${jutsu.unlockLevel}${jutsu.element ? ` • ${jutsu.element}` : ''}</div>
          ${jutsu.description ? `<div style="font-size: 0.75rem; color: #888; margin-top: 2px;">${jutsu.description}</div>` : ''}
        </div>
        <button onclick="removeJutsuFromEditList(${idx})" class="btn-submit" style="width: auto; background: #f66; padding: 4px 8px;">✕</button>
      </div>
    `;
  });
  html += `</div>`;
  container.innerHTML = html;
}

async function createNewInvocation(e) {
  e?.preventDefault();
  try {
    const id = document.getElementById("new-inv-id").value.trim();
    const name = document.getElementById("new-inv-name").value.trim();
    const category = (document.getElementById("new-inv-classification")?.value || document.getElementById("new-inv-category")?.value || "").trim();
    const region = document.getElementById("new-inv-region")?.value?.trim() || null;
    const family = document.getElementById("new-inv-family")?.value?.trim() || null;
    const rank = document.getElementById("new-inv-rank")?.value?.trim() || null;
    const max = parseInt(document.getElementById("new-inv-max").value) || 1;
    const desc = document.getElementById("new-inv-desc").value || "";
    const icon = document.getElementById("new-inv-icon")?.value?.trim() || null;

    if (!id || !name) {
      document.getElementById("create-inv-error").textContent = "ID e Nome são obrigatórios";
      document.getElementById("create-inv-error").classList.add("show");
      setTimeout(() => document.getElementById("create-inv-error").classList.remove("show"), 3000);
      return;
    }

    // Inserir na lista local e salvar
    const newInv = { id, name, category, max, desc };
    if (region) newInv.region = region;
    if (family) newInv.family = family;
    if (rank) newInv.rank = rank;
    if (icon) newInv.icon = icon;
    if (pendingJutsus.length > 0) newInv.jutsus = [...pendingJutsus];

    invocationsList.push(newInv);
    const ref = doc(db, "game_data", "invocacoes_v1");
    await updateDoc(ref, { invocacoes: invocationsList }).catch(async () => {
      await setDoc(ref, { invocacoes: invocationsList }, { merge: true });
    });

    // registrar criação no histórico
    try {
      await addDoc(collection(db, 'skill_logs'), {
        type: 'invocation', action: 'create',
        itemId: id, itemName: name,
        adminId: currentUID, adminNick: currentAdminNick,
        newData: newInv, date: new Date()
      });
    } catch (logErr) {
      // O histórico é complementar; uma falha nele não impede a criação.
    }

    document.getElementById("create-inv-message").textContent = `✅ Invocação ${name} criada`;
    document.getElementById("create-inv-message").classList.add("show");
    setTimeout(() => document.getElementById("create-inv-message").classList.remove("show"), 3000);

    // limpar campos e recarregar select
    document.getElementById("new-inv-id").value = "";
    document.getElementById("new-inv-name").value = "";
    if (document.getElementById("new-inv-classification")) document.getElementById("new-inv-classification").value = "";
    if (document.getElementById("new-inv-region")) document.getElementById("new-inv-region").value = "";
    if (document.getElementById("new-inv-family")) document.getElementById("new-inv-family").value = "";
    if (document.getElementById("new-inv-rank")) document.getElementById("new-inv-rank").value = "";
    document.getElementById("new-inv-desc").value = "";
    document.getElementById("new-inv-icon").value = "";
    document.getElementById("new-inv-max").value = "1";
    document.getElementById("new-jutsu-name").value = "";
    document.getElementById("new-jutsu-level").value = "1";
    document.getElementById("new-jutsu-element").value = "";
    document.getElementById("new-jutsu-desc").value = "";
    pendingJutsus = [];
    renderJutsusList();
    await loadInvocationsForEditing();
  } catch (err) {

  }
}

// Try to upload example JSON into Firestore (used by admin button)
async function uploadExampleToFirestore() {
  const msgEl = document.getElementById('create-inv-message');
  const errEl = document.getElementById('create-inv-error');
  msgEl.classList.remove('show'); errEl.classList.remove('show');

  // embedded fallback example (matches data/invocacoes_v1.example.json)
  const embedded = {
    version: 'v1',
    classifications: ["Errante","Relâmpago","Fogo","Água","Vento","Terra","Demônios"],
    regions: {
      paises: {
        name: 'Países',
        families: {
          marsupianos: {
            name: 'Marsupianos',
            rankings: { S: [], A: [], B: [], C: [], D: [] }
          }
        }
      }
    },
    invocations: [
      {
        id: 'kurama', name: 'Kurama', classification: 'Demônios', region: 'paises', family: 'marsupianos', rank: 'S',
        jutsus: [{ name: 'Rasengan Selvagem', unlockLevel: 1 }], masters: { main: [], taught: [] }, teachableSkills: []
      }
    ]
  };

  let data = null;
  try {
    const res = await fetch('data/invocacoes_v1.example.json');
    if (res.ok) data = await res.json();
    else data = embedded;
  } catch (err) {
    data = embedded;
  }

  try {
    const ref = doc(db, 'game_data', 'invocacoes_v1');
    // Try update first, otherwise set
    await updateDoc(ref, data).catch(async () => {
      await setDoc(ref, data, { merge: true });
    });

    msgEl.textContent = '✅ Exemplo gravado em game_data/invocacoes_v1';
    msgEl.classList.add('show');
    setTimeout(() => msgEl.classList.remove('show'), 3000);
    // reload into UI
    await loadInvocationsForEditing();
  } catch (err) {

    errEl.textContent = 'Erro ao gravar no Firestore: ' + (err.message || err.code || 'permission-denied');
    errEl.classList.add('show');
    setTimeout(() => errEl.classList.remove('show'), 5000);
  }
}

// Wire upload-example button
document.getElementById('btn-upload-example')?.addEventListener('click', (e) => {
  e.preventDefault();
  uploadExampleToFirestore();
});

async function createNewSkill(e) {
  e?.preventDefault();
  try {
    const id = document.getElementById("new-skill-id").value.trim();
    const name = document.getElementById("new-skill-name").value.trim();
    const parent = document.getElementById("new-skill-parent").value.trim();
    const max = parseInt(document.getElementById("new-skill-max").value) || 1;
    const desc = document.getElementById("new-skill-desc").value || "";

    if (!id || !name) {
      document.getElementById("create-skill-error").textContent = "ID e Nome são obrigatórios";
      document.getElementById("create-skill-error").classList.add("show");
      setTimeout(() => document.getElementById("create-skill-error").classList.remove("show"), 3000);
      return;
    }

    // Criar objeto da skill e adicionar ao array local
    const newSkill = { id, name, parent, max, desc };
    skillsList.push(newSkill);

    // Salvar no documento skills_v1 (respeitar chave existente Skills vs skills)
    const ref = doc(db, "game_data", "skills_v1");
    try {
      const snap = await getDoc(ref);
      const dataBefore = snap.exists() ? snap.data() : {};
      const keyName = dataBefore && dataBefore.Skills ? 'Skills' : 'skills';
      const payloadSkills = skillsList.map(normalizeSkillObject);
      const payload = { [keyName]: payloadSkills };
      await updateDoc(ref, payload);
    } catch (errUpdate) {
      try {
        const payloadSkills = skillsList.map(normalizeSkillObject);
        const snap = await getDoc(ref);
        const dataBefore = snap.exists() ? snap.data() : {};
        const keyName = dataBefore && dataBefore.Skills ? 'Skills' : 'skills';
        const payload = { [keyName]: payloadSkills };
        await setDoc(ref, payload, { merge: true });
      } catch (errSet) {
        throw errSet;
      }
    }

    // Registrar criação no histórico (skill_logs)
    try {
      await addDoc(collection(db, "skill_logs"), {
        type: 'skill', action: 'create',
        itemId: id, itemName: name,
        adminId: currentUID, adminNick: currentAdminNick,
        newData: newSkill,
        date: new Date()
      });
    } catch (logErr) {
      // O histórico é complementar; uma falha nele não impede a criação.
    }

    document.getElementById("create-skill-message").textContent = `✅ Habilidade ${name} criada`;
    document.getElementById("create-skill-message").classList.add("show");
    setTimeout(() => document.getElementById("create-skill-message").classList.remove("show"), 3000);

    // limpar campos e recarregar selects
    document.getElementById("new-skill-id").value = "";
    document.getElementById("new-skill-name").value = "";
    document.getElementById("new-skill-parent").value = "";
    document.getElementById("new-skill-desc").value = "";
    await loadSkillsForEditing();
  } catch (err) {

  }
}

function setupInvocationsEditor() {
  // Buttons wired in loadInvocationsSelect
}

/* =========================================================
   AUTOCOMPLETE: Parent (create skill) - in-memory filtering
   Uses `skillsList` already loaded; does NOT hit the DB on input.
========================================================= */
function setupParentAutocomplete() {
  const input = document.getElementById('new-skill-parent');
  const box = document.getElementById('parent-suggestions');
  if (!input || !box) return;

  const options = Array.from(new Set(skillsList.map(s => (s.name || s.id || '').trim()).filter(Boolean))).sort();

  function renderList(matches) {
    if (!matches || matches.length === 0) { box.style.display = 'none'; box.innerHTML = ''; return; }
    box.innerHTML = '';
    matches.slice(0, 40).forEach(m => {
      const div = document.createElement('div');
      div.className = 'suggestion-item';
      div.textContent = m;
      div.addEventListener('click', () => {
        input.value = m; box.style.display = 'none'; box.innerHTML = '';
      });
      box.appendChild(div);
    });
    box.style.display = 'block';
  }

  input.addEventListener('input', (e) => {
    const q = (e.target.value || '').toLowerCase().trim();
    if (!q) { renderList([]); return; }
    const matches = options.filter(o => o.toLowerCase().includes(q));
    renderList(matches);
  });

  // close suggestions on blur (allow click to register)
  input.addEventListener('blur', () => setTimeout(() => { box.style.display = 'none'; box.innerHTML = ''; }, 150));
}

/* =========================================================
   CLASSIFICATIONS UI + Save
========================================================= */
function renderClassificationsList() {
  const container = document.getElementById('classifications-list');
  if (!container) return;
  container.innerHTML = '';
  container.style.cssText = 'display: flex; flex-direction: column; gap: 10px;';
  (classificationsList || []).forEach((c, idx) => {
    const chip = document.createElement('div');
    chip.className = 'classification-chip';
    chip.style.cssText = 'display: flex; align-items: stretch; gap: 10px; padding: 12px; background: rgba(170, 136, 255, 0.1); border: 1px solid #a8f; border-radius: 6px;';

    // Info section (left)
    const infoDiv = document.createElement('div');
    infoDiv.style.cssText = 'flex: 1; display: flex; flex-direction: column; justify-content: center;';

    const title = document.createElement('strong');
    title.textContent = `${c.id} - ${c.name}`;
    title.style.cssText = 'color: #a8f; font-size: 0.95rem; margin-bottom: 4px;';

    const desc = document.createElement('div');
    desc.textContent = c.desc || '(sem descrição)';
    desc.style.cssText = 'color: #ccc; font-size: 0.85rem; line-height: 1.4;';

    infoDiv.appendChild(title);
    infoDiv.appendChild(desc);
    chip.appendChild(infoDiv);

    // Button section (right)
    const btnDiv = document.createElement('div');
    btnDiv.style.cssText = 'display: flex; gap: 6px; align-items: center;';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Editar';
    editBtn.className = 'btn-submit';
    editBtn.style.cssText = 'padding: 6px 10px; background: #4af; font-size: 0.85rem; min-width: 70px;';
    editBtn.addEventListener('click', () => openClassificationEditor(idx));

    const remBtn = document.createElement('button');
    remBtn.textContent = 'Remover';
    remBtn.className = 'btn-submit';
    remBtn.style.cssText = 'padding: 6px 10px; background: #f66; font-size: 0.85rem; min-width: 70px;';
    remBtn.addEventListener('click', () => {
      classificationsList.splice(idx, 1);
      renderClassificationsList();
      populateInvocationHierarchyOptions();
    });

    btnDiv.appendChild(editBtn);
    btnDiv.appendChild(remBtn);
    chip.appendChild(btnDiv);
    container.appendChild(chip);
  });
}

function openClassificationEditor(idx) {
  const item = classificationsList[idx];
  if (!item) return;
  // create modal-like inline editor below the chips
  let editor = document.getElementById('classification-editor');
  if (!editor) {
    editor = document.createElement('div'); editor.id = 'classification-editor'; editor.className = 'section-card';
    editor.style.marginTop = '8px';
    editor.innerHTML = `
      <div class="section-header"><h4 style="margin:0; color:#4af;">Editar Classificação</h4></div>
      <div style="display:flex; gap:8px; align-items:center; margin-top:8px;">
        <input id="edit-class-id" placeholder="ID" style="flex:0.8" />
        <input id="edit-class-name" placeholder="Nome" style="flex:1" />
        <input id="edit-class-desc" placeholder="Descrição" style="flex:2" />
        <button id="btn-save-class-edit" class="btn-submit">💾 Salvar</button>
        <button id="btn-cancel-class-edit" class="btn-submit" style="background:#888;">Cancelar</button>
      </div>
    `;
    document.getElementById('classifications-list')?.parentElement?.appendChild(editor);
    document.getElementById('btn-cancel-class-edit').addEventListener('click', () => { editor.remove(); });
  }
  document.getElementById('edit-class-id').value = item.id || '';
  document.getElementById('edit-class-name').value = item.name || '';
  document.getElementById('edit-class-desc').value = item.desc || '';
  document.getElementById('btn-save-class-edit').onclick = async () => {
    const newId = document.getElementById('edit-class-id').value.trim();
    const newName = document.getElementById('edit-class-name').value.trim();
    const newDesc = document.getElementById('edit-class-desc').value.trim();
    if (!newName) return alert('Nome é obrigatório');
    // update in place
    classificationsList[idx] = { id: newId, name: newName, desc: newDesc };
    renderClassificationsList();
    populateInvocationHierarchyOptions();
    editor.remove();
  };
}

document.getElementById('btn-add-classification')?.addEventListener('click', (e) => {
  e.preventDefault();
  const id = (document.getElementById('new-classification-id')?.value || '').trim();
  const name = (document.getElementById('new-classification-name')?.value || '').trim();
  const desc = (document.getElementById('new-classification-desc')?.value || '').trim();
  if (!name) return alert('Preencha o nome da classificação');
  classificationsList = classificationsList || [];
  if (classificationsList.find(c => (c.name || '').toLowerCase() === name.toLowerCase())) return alert('Classificação já existe');
  classificationsList.push({ id, name, desc });
  document.getElementById('new-classification-id').value = '';
  document.getElementById('new-classification-name').value = '';
  document.getElementById('new-classification-desc').value = '';
  renderClassificationsList();
  populateInvocationHierarchyOptions();
});

document.getElementById('btn-save-classifications')?.addEventListener('click', saveClassificationsToFirestore);

async function saveClassificationsToFirestore() {
  try {
    const ref = doc(db, 'game_data', 'invocacoes_v1');
    await updateDoc(ref, { classifications: classificationsList }).catch(async () => {
      await setDoc(ref, { classifications: classificationsList }, { merge: true });
    });
    alert('Classificações salvas com sucesso.');
    populateInvocationHierarchyOptions();
    // log
    try {
      await addDoc(collection(db, 'skill_logs'), {
        type: 'classifications', action: 'save', adminId: currentUID, adminNick: currentAdminNick,
        newData: classificationsList, date: new Date()
      });
    } catch (logErr) {  }
  } catch (err) {

    alert('Erro ao salvar classificações: ' + (err.message || err.code || ''));
  }
}

/* =========================================================
   SETUP REGIONS EDITOR
========================================================= */
function setupRegionsEditor() {
  document.getElementById('btn-add-region')?.addEventListener('click', () => {
    const key = document.getElementById('new-region-key').value.trim();
    const name = document.getElementById('new-region-name').value.trim();
    if (!key || !name) return alert('Preencha chave e nome da região');
    if (!regionsObj) regionsObj = {};
    if (regionsObj[key]) return alert('Região já existe com essa chave');
    regionsObj[key] = { name, families: {} };
    renderRegionsList();
    document.getElementById('new-region-key').value = '';
    document.getElementById('new-region-name').value = '';
  });

  document.getElementById('btn-add-family')?.addEventListener('click', () => {
    const regionKey = getSelectedRegionKey();
    if (!regionKey) return alert('Selecione uma região primeiro');
    const famKey = document.getElementById('new-family-key').value.trim();
    const famName = document.getElementById('new-family-name').value.trim();
    const famDesc = document.getElementById('new-family-description').value.trim();
    const famIcon = document.getElementById('new-family-icon').value.trim();
    if (!famKey || !famName) return alert('Preencha chave e nome da família');
    const region = regionsObj[regionKey];
    region.families = region.families || {};
    if (region.families[famKey]) return alert('Família já existe');
    region.families[famKey] = { name: famName, rankings: {} };
    if (famDesc) region.families[famKey].description = famDesc;
    if (famIcon) region.families[famKey].icon = famIcon;
    renderRegionsList();
    document.getElementById('new-family-key').value = '';
    document.getElementById('new-family-name').value = '';
    document.getElementById('new-family-description').value = '';
    document.getElementById('new-family-icon').value = '';
    populateFamilySelect(regionKey);
  });

  document.getElementById('btn-add-ranking')?.addEventListener('click', () => {
    const regionKey = getSelectedRegionKey();
    if (!regionKey) return alert('Selecione uma região primeiro');
    const famKey = document.getElementById('family-select').value;
    if (!famKey) return alert('Selecione uma família');
    const ranking = document.getElementById('new-ranking-key').value.trim();
    if (!ranking) return alert('Preencha o ranking (ex: S)');
    const fam = regionsObj[regionKey].families[famKey];
    fam.rankings = fam.rankings || {};
    if (fam.rankings[ranking]) return alert('Ranking já existe');
    fam.rankings[ranking] = [];
    renderRegionsList();
    document.getElementById('new-ranking-key').value = '';
    showFamilyDetails(regionKey, famKey);
  });

  document.getElementById('btn-save-regions')?.addEventListener('click', saveRegionsToFirestore);

  // family select change
  document.getElementById('family-select')?.addEventListener('change', (e) => {
    const regionKey = getSelectedRegionKey();
    const famKey = e.target.value;
    if (regionKey && famKey) showFamilyDetails(regionKey, famKey);
  });

  renderRegionsList();
}

function getSelectedRegionKey() {
  // find selected region radio
  const radios = document.querySelectorAll('input[name="region-radio"]');
  for (const r of radios) if (r.checked) return r.value;
  return null;
}

function renderRegionsList() {
  const container = document.getElementById('regions-list');
  if (!container) return;
  container.innerHTML = '';
  Object.keys(regionsObj || {}).forEach(key => {
    const meta = regionsObj[key];
    const div = document.createElement('div');
    div.style.padding = '6px';
    div.style.borderBottom = '1px solid rgba(74,170,255,0.06)';
    div.innerHTML = `
      <label style="display:flex; align-items:center; gap:8px;">
        <input type="radio" name="region-radio" value="${key}"> <strong style="color:#4af;">${meta.name}</strong>
        <small style="color:#aaa; margin-left:8px;">(${key})</small>
      </label>
    `;
    container.appendChild(div);
  });

  // when region selection changes, populate family select
  const radios = document.querySelectorAll('input[name="region-radio"]');
  radios.forEach(r => r.addEventListener('change', () => {
    const regionKey = getSelectedRegionKey();
    populateFamilySelect(regionKey);
  }));
}

function populateFamilySelect(regionKey) {
  const sel = document.getElementById('family-select');
  sel.innerHTML = '<option value="">-- Selecione --</option>';
  if (!regionKey) return;
  const fams = regionsObj[regionKey].families || {};
  Object.keys(fams).forEach(k => {
    const o = document.createElement('option'); o.value = k; o.textContent = fams[k].name || k; sel.appendChild(o);
  });
}

function showFamilyDetails(regionKey, famKey) {
  const details = document.getElementById('family-details');
  if (!regionKey || !famKey) { details.innerHTML = '<em style="color:#888;">Selecione uma família para ver rankings</em>'; return; }
  const fam = regionsObj[regionKey].families[famKey];
  let html = `<h4 style="margin:0 0 8px 0;">${fam.name} (${famKey})</h4>`;
  html += '<div style="margin-bottom:8px;"><strong>Rankings:</strong></div>';
  const ranks = Object.keys(fam.rankings || {});
  if (ranks.length === 0) html += '<p style="color:#888;">Nenhum ranking definido.</p>';
  else {
    html += '<ul style="color:#eee;">';
    ranks.forEach(rk => html += `<li>${rk} <button data-rk="${rk}" class="btn-remove-rank" style="margin-left:8px; background:#f66;">Remover</button></li>`);
    html += '</ul>';
  }
  details.innerHTML = html;

  // wire remove buttons
  details.querySelectorAll('.btn-remove-rank').forEach(btn => btn.addEventListener('click', (e) => {
    const rk = e.target.dataset.rk;
    delete fam.rankings[rk];
    showFamilyDetails(regionKey, famKey);
    renderRegionsList();
  }));
}

async function saveRegionsToFirestore() {
  const msgEl = document.getElementById('regions-message');
  const errEl = document.getElementById('regions-error');
  msgEl.classList.remove('show'); errEl.classList.remove('show');
  try {
    const ref = doc(db, 'game_data', 'invocacoes_v1');
    await updateDoc(ref, { regions: regionsObj }).catch(async () => {
      await setDoc(ref, { regions: regionsObj }, { merge: true });
    });
    msgEl.textContent = '✅ Regiões salvas'; msgEl.classList.add('show');
    // popup de confirmação para feedback imediato
    try { alert('Regiões salvas com sucesso.'); } catch(e) { /* ignore */ }
    setTimeout(() => msgEl.classList.remove('show'), 3000);
    // refresh hierarchy
    populateInvocationHierarchyOptions();

    // registrar log de alteração de regiões
    try {
      await addDoc(collection(db, 'skill_logs'), {
        type: 'regions', action: 'save',
        adminId: currentUID, adminNick: currentAdminNick,
        newData: regionsObj, date: new Date()
      });
    } catch (logErr) {  }
  } catch (err) {

    errEl.textContent = 'Erro ao salvar: ' + (err.message || err.code || ''); errEl.classList.add('show');
    // popup de erro
    try { alert('Erro ao salvar regiões: ' + (err.message || err.code || '')); } catch(e) { /* ignore */ }
    setTimeout(() => errEl.classList.remove('show'), 5000);
  }
}

/* =========================================================
   CARREGAMENTO DE SKILLS PARA EDIÇÃO
========================================================= */
async function loadSkillsForEditing() {
  try {

    const skillsRef = doc(db, "game_data", "skills_v1");
    const snap = await getDoc(skillsRef);

    if (!snap.exists()) {

      skillsList = [];
      showSkillsError("Documento skills_v1 não encontrado no Firebase");
      return;
    }

    const data = snap.data();

    // 1) Pega Skills com tolerância a maiúsculo/minúsculo
    let rawSkills = data.Skills ?? data.skills;

    // 2) Se vier como objeto/mapa, converte para array
    if (rawSkills && !Array.isArray(rawSkills) && typeof rawSkills === "object") {
      rawSkills = Object.entries(rawSkills).map(([id, skill]) => ({
        id,
        ...(skill ?? {})
      }));
    }

    // 3) Se ainda não for array, loga o formato real pra você ver
    if (!Array.isArray(rawSkills)) {


      showSkillsError("Formato inválido no documento skills_v1. Revise a estrutura no GodMode.");
      skillsList = [];
      return;
    }

    skillsList = rawSkills.map(normalizeSkillObject);
    // Ordenar A -> Z pelo nome (se houver) ou id
    skillsList.sort((a, b) => (a.name || a.id || '').localeCompare(b.name || b.id || '', 'pt-BR', { sensitivity: 'base' }));
    loadSkillsSelect();
    // setup parent autocomplete using the loaded skills (client-side only)
    try { setupParentAutocomplete(); } catch (e) { /* ignore */ }

  } catch (error) {

    showSkillsError(`Erro: ${error.message}`);
  }
}

/* =========================================================
   CARREGA SELECT DE SKILLS
========================================================= */
function loadSkillsSelect() {
  const select = document.getElementById("skill-select");
  if (!select) return;

  select.innerHTML = `<option value="">-- Selecione uma Habilidade --</option>`;

  skillsList.forEach((skill, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = `${skill.name || skill.id || `Skill ${index}`}`;
    select.appendChild(option);
  });

  // Event listener para mudar de skill
  select.addEventListener("change", (e) => {
    const index = parseInt(e.target.value);
    if (isNaN(index)) {
      document.getElementById("skill-editor").style.display = "none";
      return;
    }
    loadSkillEditor(index);
  });
}

/* =========================================================
   ATUALIZA DROPDOWN DE ÁRVORE GUIA (based on category)
========================================================= */
function updateSkillTreeOptions() {
  const category = document.getElementById("skill-category").value;
  const treeSelect = document.getElementById("skill-tree");

  if (!category) {
    treeSelect.innerHTML = `<option value="">Selecione uma categoria primeiro</option>`;
    return;
  }

  // Encontrar skills que são guiadoras (max === 0) nesta categoria
  const guides = skillsList.filter(s => s.parent === category && s.max === 0);

  treeSelect.innerHTML = `<option value="">-- Selecione uma árvore guia --</option>`;

  if (guides.length === 0) {
    treeSelect.innerHTML += `<option disabled>Nenhuma árvore guia encontrada</option>`;
    return;
  }

  guides.forEach((guide, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = guide.name || guide.id || `Guia ${index}`;
    treeSelect.appendChild(option);
  });
}

/* =========================================================
   ATUALIZA SELECT DE SKILLS DA CATEGORIA/ÁRVORE GUIA
========================================================= */
function updateSkillsInCategory() {
  const category = document.getElementById("skill-category").value;
  const treeIndex = document.getElementById("skill-tree").value;
  const select = document.getElementById("skill-select");

  if (!category || !treeIndex) {
    select.innerHTML = `<option value="">Selecione uma categoria e árvore</option>`;
    return;
  }

  // Pegar a skill guia selecionada
  const guides = skillsList.filter(s => s.parent === category && s.max === 0);
  const selectedGuide = guides[parseInt(treeIndex)];

  if (!selectedGuide) {
    select.innerHTML = `<option value="">Guia não encontrada</option>`;
    return;
  }

  // Encontrar todas as skills filhas dessa guia (recursivamente)
  const getDescendants = (parentId) => {
    let descendants = [];
    const children = skillsList.filter(s => s.parent === parentId);
    children.forEach(child => {
      descendants.push(child);
      descendants = descendants.concat(getDescendants(child.id));
    });
    return descendants;
  };

  const treeSkills = [selectedGuide, ...getDescendants(selectedGuide.id)];

  select.innerHTML = `<option value="">-- Selecione uma Habilidade --</option>`;

  skillsList.forEach((skill, index) => {
    if (treeSkills.find(s => s.id === skill.id)) {
      const option = document.createElement("option");
      option.value = index;
      option.textContent = `${skill.name || skill.id}`;
      select.appendChild(option);
    }
  });
}

/* =========================================================
   ATUALIZA COMBOBOX DUPLA (Skills Prontas vs Manutenção)
   Padroniza visual com árvore: verde (#0f8) pronta, laranja (#f8a) manutenção
========================================================= */
function updateSkillsCombobox() {
  const category = document.getElementById("skill-category").value;
  const readySelect = document.getElementById("skills-ready");
  const maintenanceSelect = document.getElementById("skills-maintenance");

  // Filtrar skills por categoria se selecionada
  let categorySkills = skillsList;
  if (category) {
    categorySkills = skillsList.filter(s => s.parent === category || s.id === category);
  }

  // Separar em prontas (max === 5) e em manutenção (max !== 5 e max !== 0)
  const ready = categorySkills.filter(s => s.max === 5);
  const maintenance = categorySkills.filter(s => s.max !== 5 && s.max !== 0);

  // ===== ATUALIZAR LISTA DE PRONTAS (VERDE #0f8) =====
  readySelect.innerHTML = "";

  if (ready.length === 0) {
    const option = document.createElement("option");
    option.disabled = true;
    option.textContent = "Nenhuma skill pronta";
    readySelect.appendChild(option);
  } else {
    const optgroup = document.createElement("optgroup");
    optgroup.label = "✅ PRONTAS (Nível Máx: 5)";

    ready.forEach((skill) => {
      const option = document.createElement("option");
      option.value = skillsList.indexOf(skill);
      option.textContent = skill.name || skill.id;
      option.style.color = "#0f8";  // verde
      option.style.fontWeight = "bold";
      optgroup.appendChild(option);
    });

    readySelect.appendChild(optgroup);
  }

  // ===== ATUALIZAR LISTA DE MANUTENÇÃO (LARANJA #f8a) =====
  maintenanceSelect.innerHTML = "";

  if (maintenance.length === 0) {
    const option = document.createElement("option");
    option.disabled = true;
    option.textContent = "Nenhuma skill em manutenção";
    maintenanceSelect.appendChild(option);
  } else {
    const optgroup = document.createElement("optgroup");
    optgroup.label = "🔧 EM MANUTENÇÃO";

    maintenance.forEach((skill) => {
      const option = document.createElement("option");
      option.value = skillsList.indexOf(skill);

      // Verificar se está completa: deve ter TODOS os níveis de 1 até max
      const maxLevel = skill.max || 0;
      let isComplete = true;

      if (maxLevel > 0) {
        const desc = skill.desc || "";
        // Procurar por padrões: "lvl 1 →", "lvl 1 ->", "lvl 1 -", "nivel 1", "level 1", etc.
        for (let i = 1; i <= maxLevel; i++) {
          // Padrão flexível: qualquer variante de "lvl/nivel/level" seguido do número
          const pattern = new RegExp(`(lvl|nivel|level)\\s+${i}\\s*[→>-]|${i}\\s*[→>-]\\s*lvl|nível\\s+${i}|skill\\s+nivel\\s+${i}`, "i");
          if (!pattern.test(desc)) {
            isComplete = false;
            break;
          }
        }
      }

      const status = isComplete ? "✅" : "⚠️";

      option.textContent = `${status} ${skill.name || skill.id} (lvl: ${maxLevel})`;
      option.style.color = "#f8a";  // laranja
      option.style.fontWeight = "bold";
      optgroup.appendChild(option);
    });

    maintenanceSelect.appendChild(optgroup);
  }

  // ===== LISTENERS PARA MOSTRAR DESCRIÇÕES LADO A LADO =====
  readySelect.addEventListener("change", (e) => {
    const index = parseInt(e.target.value);
    if (!isNaN(index) && skillsList[index]) {
      showReadyDescription(skillsList[index]);
    }
  });

  maintenanceSelect.addEventListener("change", (e) => {
    const index = parseInt(e.target.value);
    if (!isNaN(index) && skillsList[index]) {
      showMaintenanceDescription(skillsList[index]);
      // Selecionar automaticamente no editor
      document.getElementById("skill-select").value = index;
      const event = new Event("change", { bubbles: true });
      document.getElementById("skill-select").dispatchEvent(event);
    }
  });
}

/* =========================================================
   MOSTRA DESCRIÇÃO FORMATADA DA SKILL PRONTA (PADRÃO)
========================================================= */
function showReadyDescription(skill) {
  const descDiv = document.getElementById("ready-desc");
  if (!descDiv) return;

  const name = skill.name || skill.id || "Sem nome";
  const desc = skill.desc || "Sem descrição";

  // Parsear descrição no formato "lvl N → conteúdo"
  const formatted = formatSkillDescription(desc);

  descDiv.innerHTML = `<strong style="color: #0f8;">${name}</strong>\n\n${formatted}`;
}

/* =========================================================
   MOSTRA DESCRIÇÃO FORMATADA DA SKILL EM MANUTENÇÃO
========================================================= */
function showMaintenanceDescription(skill) {
  const descDiv = document.getElementById("maintenance-desc");
  if (!descDiv) return;

  const name = skill.name || skill.id || "Sem nome";
  const desc = skill.desc || "Sem descrição";
  const maxLevel = skill.max || 0;

  // Parsear descrição no formato "lvl N → conteúdo"
  const formatted = formatSkillDescription(desc);

  // Adicionar indicador de quantos níveis estão definidos
  const lines = (desc || "").split("\n").filter(l => l.trim().match(/^lvl\s+\d+\s*→/i));
  const status = lines.length === maxLevel ? "✅ Completa" : `⚠️ Incompleta (${lines.length}/${maxLevel})`;

  descDiv.innerHTML = `<strong style="color: #f8a;">${name}</strong> <span style="color: #f99; font-size: 0.9rem;">${status}</span>\n\n${formatted}`;
}

/* =========================================================
   FORMATA DESCRIÇÃO NO PADRÃO "lvl N → descrição"
========================================================= */
function formatSkillDescription(desc) {
  if (!desc) return "<em style='color: #888;'>Sem descrição</em>";

  // Dividir por linhas e processar formato "lvl N → ..."
  const lines = desc.split("\n").map(l => l.trim()).filter(l => l);

  let formatted = "";
  let hasLevelFormat = false;

  lines.forEach(line => {
    const match = line.match(/^lvl\s+(\d+)\s*→\s*(.+)$/i);
    if (match) {
      hasLevelFormat = true;
      const level = match[1];
      const content = match[2];
      formatted += `<strong style="color: #4af;">Lvl ${level}:</strong> ${content}<br>`;
    } else {
      formatted += line + "<br>";
    }
  });

  // Se não tiver formato de nível, exibir como está
  if (!hasLevelFormat) {
    formatted = lines.join("<br>");
  }

  return formatted;
}

/* =========================================================
   CARREGA EDITOR DE SKILL
========================================================= */
function loadSkillEditor(skillIndex) {
  selectedSkill = skillsList[skillIndex];

  // Guardar estado original para detectar alterações
  window.skillEditorBackup = {
    id: selectedSkill.id,
    name: selectedSkill.name || selectedSkill.id || "",
    desc: selectedSkill.desc || "",
    requires: selectedSkill.requires ?? selectedSkill.requirements ?? selectedSkill.requisitos ?? []
  };

  // Suporta múltiplos nomes de campo: requires, requirements, requisitos
  const reqsField = selectedSkill.requires ?? selectedSkill.requirements ?? selectedSkill.requisitos ?? [];
  currentRequirements = Array.isArray(reqsField) ? JSON.parse(JSON.stringify(reqsField)) : [];




  // Campo EDITÁVEL de nome
  document.getElementById("skill-name").value = selectedSkill.name || selectedSkill.id || "";

  // Exibe o parent (habilidade pai)
  let parentName = "Nenhuma (Root)";
  if (selectedSkill.parent) {
    const parentDef = skillsList.find(s => s.id === selectedSkill.parent);
    if (parentDef) {
      parentName = parentDef.name || parentDef.id || selectedSkill.parent;
    } else {
      parentName = selectedSkill.parent + " (não encontrada)";
    }
  }
  document.getElementById("skill-parent").value = parentName;

  document.getElementById("skill-desc").value = selectedSkill.desc || "";

  renderRequirementsList();

  // Preencher o select de skills para requisitos
  populateSkillSelect();

  document.getElementById("skill-editor").style.display = "block";
}

/* =========================================================
   RENDERIZA LISTA DE REQUISITOS
========================================================= */
function renderRequirementsList() {
  const list = document.getElementById("requirements-list");
  if (!list) return;

  if (!Array.isArray(currentRequirements) || currentRequirements.length === 0) {
    list.innerHTML = "<div style='background: rgba(255, 136, 136, 0.1); padding: 12px; border-radius: 4px; color: #f88;'><strong>⚠️ Nenhum requisito definido</strong><br><small style=\"color: #aaa;\">Esta habilidade não tem pré-requisitos.</small></div>";
    return;
  }

  // Contar quantos requisitos já existiam no backup
  const backup = window.skillEditorBackup || {};
  const originalCount = (backup.requires || []).length;
  const newCount = currentRequirements.length - originalCount;

  let html = `<div style="background: rgba(74, 170, 255, 0.05); border: 1px solid rgba(74, 170, 255, 0.2); border-radius: 4px; padding: 10px; margin-bottom: 12px;">
    <strong style="color: #4af;">📋 Total: ${currentRequirements.length} requisito(s)</strong>`;

  if (newCount > 0) {
    html += ` <span style="color: #0f8;"> (+${newCount} novo(s))</span>`;
  }
  html += `</div>`;

  html += currentRequirements.map((req, idx) => {
    if (!req) {

      return '';
    }

    // Se for string, exibir como está
    if (typeof req === 'string') {
      return `
        <div style="background: rgba(74, 170, 255, 0.1); padding: 10px; border-radius: 4px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; border-left: 3px solid #4af;">
          <span>• <strong>${req}</strong></span>
          <div style="display: flex; gap: 6px;">
            <button onclick="removeRequirement(${idx})" style="background: #f66; border: none; color: white; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-size: 0.9rem;">✕ Remover</button>
          </div>
        </div>
      `;
    }

    // Se for objeto
    if (typeof req === 'object') {
      let label = "";
      let color = "#4af";
      // Detectar tipo mesmo se undefined - observar campos presentes
      const reqType = req.type || (req.id || req.name ? "skill" : (req.value && !req.lvl && !req.level ? "clan" : ((req.lvl || req.level) && !req.id ? "playerLevel" : "desconhecido")));

      const lvlVal = req.lvl ?? req.level ?? 1;

      if (reqType === "skill" || reqType === undefined) {
        const skillDisplay = req.name || req.id || "?";
        label = `🔗 <strong>Skill:</strong> ${skillDisplay} <span style="color: #aaa;"> | Nível ${lvlVal}</span>`;
        color = "#4af";
      } else if (reqType === "clan") {
        label = `🏯 <strong>Clã:</strong> ${req.value || "?"}`;
        color = "#f8a";
      } else if (reqType === "playerLevel") {
        label = `👤 <strong>Nível Char:</strong> ${lvlVal}`;
        color = "#8af";
      } else {
        // Tipo desconhecido - mostrar o máximo de info possível
        const infoDisplay = req.value || req.name || req.id || Object.keys(req).join(",");
        label = `❓ <strong>Tipo não definido:</strong> ${infoDisplay}`;
        color = "#fa8";
      }

      return `
        <div style="background: rgba(74, 170, 255, 0.1); padding: 10px; border-radius: 4px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; border-left: 4px solid ${color};">
          <span>${label}</span>
          <div style="display: flex; gap: 6px;">
            <button onclick="editRequirement(${idx})" style="background: #4af; border: none; color: white; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-size: 0.9rem;">✏️ Editar</button>
            <button onclick="removeRequirement(${idx})" style="background: #f66; border: none; color: white; padding: 4px 8px; border-radius: 3px; cursor: pointer; font-size: 0.9rem;">✕ Remover</button>
          </div>
        </div>
      `;
    }

    return '';
  }).filter(Boolean).join("");

  list.innerHTML = html;
}

window.addNewRequirement = function() {
  const typeSelect = document.getElementById("req-type");
  const skillSelect = document.getElementById("req-value-skill");
  const textInput = document.getElementById("req-value");
  const levelInput = document.getElementById("req-level");

  const type = typeSelect?.value;
  let value = "";

  // Obter valor de acordo com o tipo
  if (type === "skill") {
    value = skillSelect?.value?.trim();
    if (!value) {
      alert("❌ Selecione uma skill!");
      return;
    }
  } else if (type === "clan") {
    value = textInput?.value?.trim();
    if (!value) {
      alert("❌ Digite o nome do clã!");
      return;
    }
  } else if (type === "playerLevel") {
    value = parseInt(levelInput?.value) || null;
    if (value === null || value < 1) {
      alert("❌ Digite um nível válido (número maior que 0)!");
      return;
    }
  } else {
    // Tipo undefined ou desconhecido
    alert(`❌ Tipo de requisito não reconhecido: "${type}"`);
    return;
  }

  const level = parseInt(levelInput?.value) || 1;

  // Validar e processar requisito
  if (type === "skill") {
    const skillExists = skillsList.find(s => s.id === value || s.name === value);
    if (!skillExists) {
      alert(`❌ Skill não encontrada: "${value}"`);
      return;
    }
    // Usar ID da skill para consistência
    const skillId = skillExists.id || skillExists.name;
    currentRequirements.push({
      type: "skill",
      id: skillId,
      name: skillExists.name || skillId,
      lvl: level
    });

  } else if (type === "clan") {
    currentRequirements.push({
      type: "clan",
      value: value
    });

  } else if (type === "playerLevel") {
    currentRequirements.push({
      type: "playerLevel",
      lvl: value
    });

  }

  renderRequirementsList();

  // Limpar campos
  skillSelect.value = "";
  textInput.value = "";
  levelInput.value = "";
  typeSelect.value = "skill";
  // Disparar mudança para resetar a UI
  typeSelect.dispatchEvent(new Event("change"));
};

window.removeRequirement = function(idx) {
  currentRequirements.splice(idx, 1);
  renderRequirementsList();
};

window.editRequirement = function(idx) {
  const req = currentRequirements[idx];
  if (!req) return;

  const typeSelect = document.getElementById("req-type");
  const skillSelect = document.getElementById("req-value-skill");
  const textInput = document.getElementById("req-value");
  const levelInput = document.getElementById("req-level");

  // Detectar tipo mesmo se undefined
  let reqType = req.type;
  if (!reqType) {
    if (req.id || req.name) {
      reqType = "skill";
    } else if (req.value && !req.level) {
      reqType = "clan";
    } else if (req.level && !req.id) {
      reqType = "playerLevel";
    }
  }

  // Carregar valores nos campos
  if (reqType === "skill" || reqType === undefined) {
    typeSelect.value = "skill";
    typeSelect.dispatchEvent(new Event("change"));
    skillSelect.value = req.id || "";
    levelInput.value = req.lvl || req.level || 1;
  } else if (reqType === "clan") {
    typeSelect.value = "clan";
    typeSelect.dispatchEvent(new Event("change"));
    textInput.value = req.value || "";
  } else if (reqType === "playerLevel") {
    typeSelect.value = "playerLevel";
    typeSelect.dispatchEvent(new Event("change"));
    levelInput.value = req.lvl || req.level || 1;
  } else {
    alert(`❌ Não foi possível identificar o tipo do requisito`);
    return;
  }

  // Remover item atual
  currentRequirements.splice(idx, 1);
  renderRequirementsList();

  // Scroll para o formulário de requisitos
  document.getElementById("req-type").scrollIntoView({ behavior: 'smooth', block: 'center' });
};

/* =========================================================
   SETUP EDITOR DE SKILLS
========================================================= */
function setupSkillsEditor() {
  const btnAddReq = document.getElementById("btn-add-req");
  const btnSaveSkill = document.getElementById("btn-save-skill");
  const skillCategory = document.getElementById("skill-category");
  const skillTree = document.getElementById("skill-tree");
  const skillsReady = document.getElementById("skills-ready");
  const skillsMaintenance = document.getElementById("skills-maintenance");
  const reqTypeSelect = document.getElementById("req-type");

  if (btnAddReq) {
    btnAddReq.addEventListener("click", addNewRequirement);
  }

  if (btnSaveSkill) {
    btnSaveSkill.addEventListener("click", saveSkillChanges);
  }

  // Gerenciar alternância entre select de skill e campo de texto
  if (reqTypeSelect) {
    reqTypeSelect.addEventListener("change", (e) => {
      const skillSelect = document.getElementById("req-value-skill");
      const textInput = document.getElementById("req-value");
      const levelInput = document.getElementById("req-level");
      const labelSkill = document.getElementById("label-skill");
      const labelText = document.getElementById("label-text");
      const labelLevel = document.getElementById("label-level");

      // Esconder tudo
      if (skillSelect) skillSelect.style.display = "none";
      if (textInput) textInput.style.display = "none";
      if (levelInput) levelInput.style.display = "none";
      if (labelSkill) labelSkill.style.display = "none";
      if (labelText) labelText.style.display = "none";
      if (labelLevel) labelLevel.style.display = "none";

      // Mostrar campos específicos por tipo
      if (e.target.value === "skill") {
        if (skillSelect) skillSelect.style.display = "block";
        if (levelInput) levelInput.style.display = "block";
        if (labelSkill) labelSkill.style.display = "block";
        if (labelLevel) { labelLevel.style.display = "block"; labelLevel.textContent = "Nível Mínimo (da skill):"; }
        populateSkillSelect();
      } else if (e.target.value === "clan") {
        if (textInput) textInput.style.display = "block";
        if (labelText) labelText.style.display = "block";
        if (textInput) textInput.placeholder = "Ex: Uchiha, Senju, etc...";
        // Para clan, não mostra nível
      } else if (e.target.value === "playerLevel") {
        if (levelInput) levelInput.style.display = "block";
        if (labelLevel) { labelLevel.style.display = "block"; labelLevel.textContent = "Nível do Personagem:"; }
        // Para playerLevel, só mostra nível
      }
    });
    // Trigger inicial para mostrar skill por padrão
    reqTypeSelect.dispatchEvent(new Event("change"));
  }

  // Listeners para filtros duplos
  if (skillCategory) {
    skillCategory.addEventListener("change", () => {
      updateSkillTreeOptions();
      updateSkillsCombobox();
    });
  }

  if (skillTree) {
    skillTree.addEventListener("change", () => {
      updateSkillsInCategory();
      updateSkillsCombobox();
    });
  }

  if (skillsReady) {
    skillsReady.addEventListener("change", (e) => {
      if (e.target.value) {
        document.getElementById("skill-select").value = e.target.value;
        const skillSelect = document.getElementById("skill-select");
        const event = new Event("change", { bubbles: true });
        skillSelect.dispatchEvent(event);
      }
    });
  }

  if (skillsMaintenance) {
    skillsMaintenance.addEventListener("change", (e) => {
      if (e.target.value) {
        document.getElementById("skill-select").value = e.target.value;
        const skillSelect = document.getElementById("skill-select");
        const event = new Event("change", { bubbles: true });
        skillSelect.dispatchEvent(event);
      }
    });
  }
}

// Preenche o select de skills com todas as skills disponíveis
function populateSkillSelect() {
  const skillSelect = document.getElementById("req-value-skill");
  if (!skillSelect) return;

  skillSelect.innerHTML = '<option value="">-- Selecione uma skill --</option>';
  skillsList.forEach(skill => {
    const opt = document.createElement("option");
    opt.value = skill.id || skill.name;
    opt.textContent = `${skill.name || skill.id}${skill.max ? ` (max: ${skill.max})` : ''}`;
    skillSelect.appendChild(opt);
  });
}

// Inicializar combobox de comparação
updateSkillsCombobox();



/* =========================================================
   SALVA MUDANÇAS DA SKILL
========================================================= */
async function saveSkillChanges() {
  if (!selectedSkill) {
    alert("❌ Nenhuma skill selecionada!");
    return;
  }

  try {
    const newName = document.getElementById("skill-name").value.trim();
    const newDesc = document.getElementById("skill-desc").value.trim();




    // Validar nome não vazio
    if (!newName) {
      alert("❌ O nome da habilidade não pode estar vazio!");
      return;
    }

    // Carregar backup para comparação
    const backup = window.skillEditorBackup || {};
    const oldName = backup.name || selectedSkill.name || "";
    const oldDesc = backup.desc || selectedSkill.desc || "";
    const oldRequires = backup.requires || [];

    // Normalizar requisitos para comparação (usa `lvl` como padrão)
    const normalizedOldReq = normalizeRequirementsArray(oldRequires);
    const normalizedCurrentReq = normalizeRequirementsArray(currentRequirements);

    // Detectar quais campos foram alterados
    const changes = {};
    if (newName !== oldName) changes.name = { old: oldName, new: newName };
    if (newDesc !== oldDesc) changes.desc = { old: oldDesc, new: newDesc };
    if (JSON.stringify(normalizedCurrentReq) !== JSON.stringify(normalizedOldReq)) {
      changes.requires = { old: normalizedOldReq, new: normalizedCurrentReq };
    }

    // Se nenhuma mudança, avisar
    if (Object.keys(changes).length === 0) {
      alert("ℹ️ Nenhuma alteração detectada.");
      return;
    }



    // Atualizar skill local
    if (changes.name) selectedSkill.name = newName;
    if (changes.desc) selectedSkill.desc = newDesc;
    if (changes.requires) selectedSkill.requires = normalizedCurrentReq;




    // ================== SALVAR NO FIREBASE ==================

    const skillsRef = doc(db, "game_data", "skills_v1");

    // Detectar qual chave o documento atual usa (Skills vs skills)
    const snapBeforeSave = await getDoc(skillsRef);
    const serverDataBefore = snapBeforeSave.exists() ? snapBeforeSave.data() : {};
    const keyName = serverDataBefore && serverDataBefore.Skills ? 'Skills' : 'skills';
    try {
      // Preparar payload com requisitos normalizados em cada skill
      const payloadSkills = skillsList.map(s => {
        const copy = { ...s };
        const rawReqs = copy.requires ?? copy.requirements ?? copy.requisitos ?? [];
        copy.requires = normalizeRequirementsArray(rawReqs);
        delete copy.requirements;
        delete copy.requisitos;
        return copy;
      });

      const payload = { [keyName]: payloadSkills };
      await updateDoc(skillsRef, payload);

    } catch (dbErr) {

      try {

        const payload = { [keyName]: skillsList };
        await setDoc(skillsRef, payload, { merge: true });
      } catch (setErr) {
        throw setErr;
      }
    }

    // ================== REGISTRAR LOG ==================
    try {
      // Criar sumário legível das mudanças
      const changeSummary = {};
      if (changes.name) {
        changeSummary.nome = `"${changes.name.old}" → "${changes.name.new}"`;
      }
      if (changes.desc) {
        const oldPreview = changes.desc.old.substring(0, 50) + (changes.desc.old.length > 50 ? '...' : '');
        const newPreview = changes.desc.new.substring(0, 50) + (changes.desc.new.length > 50 ? '...' : '');
        changeSummary.descricao = `"${oldPreview}" → "${newPreview}"`;
      }
      if (changes.requires) {
        changeSummary.requisitos = `${changes.requires.old.length} → ${changes.requires.new.length} item(ns)`;
      }

      const logEntry = {
        type: 'skill',
        action: 'update',
        itemId: selectedSkill.id,
        skillName: selectedSkill.name,
        adminId: currentUID,
        adminNick: currentAdminNick,
        timestamp: new Date().toISOString(),
        date: new Date(),
        changes: changes,
        changeSummary: changeSummary,
        changesCount: Object.keys(changes).length,
        fieldLabels: Object.keys(changes).map(f => {
          if (f === 'name') return 'Nome';
          if (f === 'desc') return 'Descrição';
          if (f === 'requires') return 'Requisitos';
          return f;
        }).join(', ')
      };

      await addDoc(collection(db, "skill_logs"), logEntry);

    } catch (logErr) {

    }

    const fieldLabels = Object.keys(changes).map(f => {
      if (f === 'name') return 'Nome';
      if (f === 'desc') return 'Descrição';
      if (f === 'requires') return 'Requisitos';
      return f;
    }).join(', ');

    showSkillsSuccess(`✅ "${selectedSkill.name}" salvo! (${fieldLabels})`);

    // ================== RECARREGAR LISTA ==================

    await loadSkillsForEditing();


    // Comparar o que o servidor retornou com o que salvamos localmente
    const serverSkill = skillsList.find(s => s.id === selectedSkill.id) || skillsList.find(s => s.id === (window.skillEditorBackup && window.skillEditorBackup.id));

    if (serverSkill) {
      const srvReq = serverSkill.requires ?? serverSkill.requirements ?? serverSkill.requisitos ?? [];
      const localReq = selectedSkill.requires ?? selectedSkill.requirements ?? selectedSkill.requisitos ?? [];

      if (JSON.stringify(srvReq) !== JSON.stringify(localReq)) {

        showSkillsError("⚠️ Salvo localmente, mas servidor retornou dados diferentes. Verifique regras/console/network.");
      }
    }

    // Limpar backup e fechar editor
    window.skillEditorBackup = null;
    document.getElementById("skill-editor").style.display = "none";
    document.getElementById("skill-editor").innerHTML = "";

  } catch (error) {




    showSkillsError(`❌ Erro: ${error.message}\n\nCódigo: ${error.code}\n\nVerifique o console para mais detalhes.`);
  }
}

function showSkillsSuccess(message) {
  const el = document.getElementById("skills-message");
  const errorEl = document.getElementById("skills-error");
  errorEl.classList.remove("show");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3000);
}

function showSkillsError(message) {
  const el = document.getElementById("skills-error");
  const msgEl = document.getElementById("skills-message");
  msgEl.classList.remove("show");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3000);
}

/* =========================================================
   GERENCIAMENTO DE ABAS
========================================================= */
function setupTabs() {
  const container = document.querySelector('.tabs-container');
  if (!container) return;
  const groups = [...container.querySelectorAll("[data-admin-group]")];
  const panels = [...container.querySelectorAll("[data-admin-panel]")];
  const tabBtns = [...container.querySelectorAll(".tab-btn")];
  const lastTab = new Map();

  function selectGroup(group) {
    for (const button of groups) {
      const active = button.dataset.adminGroup === group;
      button.classList.toggle("active", active);
      button.setAttribute("aria-expanded", String(active));
    }
    for (const panel of panels) panel.hidden = panel.dataset.adminPanel !== group;
  }

  for (const button of groups) {
    button.addEventListener("click", () => {
      const group = button.dataset.adminGroup;
      const panel = panels.find(panel => panel.dataset.adminPanel === group);
      (lastTab.get(group) || panel?.querySelector(".tab-btn"))?.click();
    });
  }

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const tabName = btn.dataset.tab;
      carregarAba(tabName);
      const group = btn.closest("[data-admin-panel]")?.dataset.adminPanel;
      if (group) {
        selectGroup(group);
        lastTab.set(group, btn);
      }

      tabBtns.forEach(button => {
        button.classList.toggle("active", button === btn);
        button.setAttribute("aria-pressed", String(button === btn));
      });
      document.querySelectorAll(".tab-content").forEach(t => t.classList.remove("active"));

      // Compatibilidade: alguns conteúdos usam id="nome-tab" e outros id="nome"
      const tabEl = document.getElementById(`${tabName}-tab`) || document.getElementById(tabName);
      if (tabEl) tabEl.classList.add("active");
    });
  });
}

/* =========================================================
   CARREGA LISTA DE JOGADORES
========================================================= */
function mostrarJogadores() {
  // Ordena por nome A->Z (nick ou id)
  players.sort((a, b) => ('' + (a.nick || a.id || '')).localeCompare('' + (b.nick || b.id || ''), 'pt-BR', { sensitivity: 'base' }));
  loadPlayersSelect();
  renderPlayersGrid();
}

// Depois de mexer em um jogador, lê só a ficha dele, em vez de todas de novo.
async function recarregarJogador(id) {
  const ficha = await getDoc(doc(db, "fichas", id));
  if (!ficha.exists()) return;
  const antes = players.find(player => player.id === id);
  players = [...players.filter(player => player.id !== id), { ...antes, ...ficha.data(), id }];
  mostrarJogadores();
}

async function loadPlayers() {
  try {

    const playersRef = collection(db, "players");
    const snap = await getDocs(playersRef);

    players = [];
    snap.forEach(docSnap => {
      players.push({
        id: docSnap.id,
        ...docSnap.data()
      });
    });

    // remover duplicatas por id (caso a query retorne duas vezes o mesmo documento)
    const seen = new Set();
    players = players.filter(p => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });

    // A ficha, e não o registro auxiliar em players, determina se pode receber XP.
    const fichasSnap = await getDocs(collection(db, "fichas"));
    const fichasById = new Map(fichasSnap.docs.map(item => [item.id, item.data()]));
    const playersById = new Map(players.map(player => [player.id, player]));
    players = [...players.map(player => {
      const ficha = fichasById.get(player.id);
      return ficha ? { ...player, ...ficha, id:player.id } : { ...player, atributosBase:null };
    }), ...fichasSnap.docs.filter(item => !playersById.has(item.id)).map(item => ({ ...item.data(), id:item.id }))];

    mostrarJogadores();

  } catch (error) {




    // Mostrar mensagem amigável ao usuário
    const container = document.getElementById("players-container");
    if (container) {
      let mensagem = "❌ Erro ao carregar jogadores.\n\n";

      if (error.code === "permission-denied") {
        mensagem += "Possíveis causas:\n" +
          "1. Você fez login antes de as regras do Firebase serem atualizadas\n" +
          "2. Seu usuário não tem permissão de admin\n\n" +
          "📌 Solução: Faça logout e login novamente para atualizar suas permissões.";
      } else {
        mensagem += `Erro técnico: ${error.message}`;
      }

      container.innerHTML = `
        <div style="
          background: rgba(200, 0, 0, 0.2);
          border: 1px solid #f66;
          color: #f88;
          padding: 20px;
          border-radius: 8px;
          white-space: pre-wrap;
          font-family: monospace;
          font-size: 0.9rem;
          line-height: 1.5;
        ">${mensagem}</div>
      `;
    }
  }
}

/* =========================================================
   CARREGA SELECT DE JOGADORES
========================================================= */
function loadPlayersSelect() {
  const select = document.getElementById("xp-player");
  if (!select) return;

  // Limpa opções
  select.innerHTML = `<option value="">Selecione um jogador...</option>`;

  // Adiciona cada jogador (garantindo não repetir IDs caso o array ainda contenha duplicatas)
  const seenIds = new Set();
  players.forEach(player => {
    if (seenIds.has(player.id)) return;
    seenIds.add(player.id);
    const option = document.createElement("option");
    option.value = player.id;
    const frozen = player.progressionStatus === "legacy_frozen" || !player.atributosBase;
    option.textContent = `${player.nick || "Desconhecido"} - ${player.cla || "Sem clã"}${frozen ? " · LEGADO CONGELADO" : ""}`;
    option.disabled = frozen;
    select.appendChild(option);
  });
}

/* =========================================================
   RENDERIZA GRID DE JOGADORES
========================================================= */
function renderPlayersGrid() {
  const container = document.getElementById("players-container");
  if (!container) return;

  if (players.length === 0) {
    container.innerHTML = "<p style='color: #888;'>Nenhum jogador encontrado.</p>";
    return;
  }

  container.innerHTML = "";

  players.forEach(player => {
    const card = document.createElement("div");
    card.className = "player-card";
    card.innerHTML = `
      <h3>${escapeHTML(player.nick || "Desconhecido")}</h3>
      <p><strong>Clã:</strong> ${escapeHTML(player.cla || "Sem clã")}</p>
      <p><strong>XP:</strong> ${Number(player.xp) || 0}</p>
      <p><strong>Nível:</strong> ${Number(player.nivel) || 1}</p>
      <p><strong>Pontos:</strong> ${Number(player.pontos) || 0}</p>
    `;
    container.appendChild(card);
  });
}

/* =========================================================
   SETUP DO FORMULÁRIO DE XP
========================================================= */
function setupXPForm() {
  const form = document.getElementById("xp-form");
  const commentField = document.getElementById("xp-comment");
  const xpAmountField = document.getElementById("xp-amount");
  const charCount = document.getElementById("xp-char-count");
  const submitBtn = document.getElementById("xp-submit");
  let submitting = false;

  // XP e ryous são campos de texto, sem setinhas: num campo "number", rolar a página
  // ou apertar as setas do teclado mudava o valor já digitado (800 virava 797).
  for (const [campo, maximo] of [[xpAmountField, 50000], [document.getElementById("xp-ryous"), 999999]]) {
    campo.addEventListener("input", () => {
      const digitos = campo.value.replace(/\D/g, "");
      campo.value = digitos && String(Math.min(Number(digitos), maximo));
      updateFormValidity();
    });
  }

  // Atualiza contador de caracteres
  commentField.addEventListener("input", () => {
    const count = commentField.value.length;
    charCount.textContent = `${count} caracteres · mínimo 15`;

    // Muda cor se menos de 15 caracteres
    if (count < 15) {
      charCount.classList.add("warning");
    } else {
      charCount.classList.remove("warning");
    }

    updateFormValidity();
  });

  // Função para validar e atualizar botão
  function updateFormValidity() {
    const playerId = document.getElementById("xp-player").value;
    const xpAmount = xpAmountField.value;
    const commentLength = commentField.value.length;

    const isValid = playerId && xpAmount && commentLength >= 15;
    submitBtn.disabled = submitting || !isValid;
  }

  // Atualiza validação quando muda o select de jogador
  document.getElementById("xp-player").addEventListener("change", (e) => {
    updateFormValidity();
    if (document.getElementById("xp-used-invocation").checked) mostrarInvocacoesDaFicha(e.target.value);
  });
  document.getElementById("xp-request-context-clear").addEventListener("click", () => clearXPRequestContext());

  // Handler do checkbox de invocação
  const xpUsedCheckbox = document.getElementById("xp-used-invocation");
  const invocationSelector = document.getElementById("invocation-selector");
  // optional elements for expanding the XP form (may not exist in minimal layout)
  const xpFormDetails = document.getElementById("xp-form-details");
  const xpOpenFullTrigger = document.getElementById("xp-open-full-trigger");

  function toggleInvocationsDisplay(show) {
    if (invocationSelector) invocationSelector.style.display = show ? 'block' : 'none';
  }

  if (xpUsedCheckbox) {
    xpUsedCheckbox.addEventListener("change", (e) => {
      toggleInvocationsDisplay(e.target.checked);
      if (e.target.checked) mostrarInvocacoesDaFicha(document.getElementById("xp-player").value);
    });
  }

  if (xpOpenFullTrigger) {
    xpOpenFullTrigger.addEventListener('click', () => {
      const currently = xpFormDetails.style.display === 'block';
      xpFormDetails.style.display = currently ? 'none' : 'block';
    });
  }
  // Close button inside details
  const xpCloseDetails = document.getElementById('xp-open-full');
  if (xpCloseDetails) xpCloseDetails.addEventListener('click', () => { if (xpFormDetails) xpFormDetails.style.display = 'none'; });

  // Handler do select de região para popular família (apenas se o select existir)
  const xpInvRegionEl = document.getElementById("xp-inv-region");
  if (xpInvRegionEl) {
    xpInvRegionEl.addEventListener("change", () => {
      populateInvocationFamilies();
    });
  }

  // Handler do checkbox de bônus de árvore
  document.getElementById("xp-add-tree-bonus").addEventListener("change", (e) => {
    document.getElementById("tree-bonus-selector").style.display = e.target.checked ? "block" : "none";
    if (e.target.checked) populateTreeSelect();
  });

  // Populando select de árvores
  function populateTreeSelect() {
    const treeSelect = document.getElementById("xp-tree");
    treeSelect.innerHTML = `<option value="">-- Selecione --</option>`;

    // Adiciona as "guias de árvores" - skills com max === 0
    skillsList.filter(s => s.max === 0).forEach(guide => {
      const opt = document.createElement("option");
      opt.value = guide.id;
      opt.textContent = guide.name || guide.id;
      treeSelect.appendChild(opt);
    });
  }

  // Popula select de perks (usando skillsList como fonte simples)
  function populatePerkSelect() {
    const perkSel = document.getElementById('xp-perk-select');
    if (!perkSel) return;
    perkSel.innerHTML = `<option value="">-- Selecione --</option>`;
    (skillsList || []).forEach(s => {
      const opt = document.createElement('option'); opt.value = s.id || s.name; opt.textContent = s.name || s.id; perkSel.appendChild(opt);
    });
  }

  // Handler: adicionar pontos em árvore para o jogador selecionado
  document.getElementById('btn-add-tree-points')?.addEventListener('click', async () => {
    const playerId = document.getElementById('xp-player').value;
    const treeId = document.getElementById('xp-tree').value;
    const points = parseInt(document.getElementById('xp-tree-points').value) || 0;
    if (!playerId) return alert('Selecione um jogador primeiro');
    if (!treeId || points <= 0) return alert('Selecione uma árvore e um número de pontos válido');
    try {
      const fichRef = doc(db, 'fichas', playerId);
      const snap = await getDoc(fichRef);
      const data = snap.exists() ? snap.data() : {};
      const treeXp = data.treeXp || {};
      treeXp[treeId] = (treeXp[treeId] || 0) + points;
      await updateDoc(fichRef, { treeXp });
      alert(`Adicionados ${points} pontos à árvore ${treeId} do jogador.`);
    } catch (err) {

      alert('Erro ao adicionar pontos na árvore: ' + (err.message || err.code || ''));
    }
  });

  // Handler: adicionar perk points ao jogador
  document.getElementById('btn-add-perk')?.addEventListener('click', async () => {
    const playerId = document.getElementById('xp-player').value;
    const perkId = document.getElementById('xp-perk-select').value;
    const points = parseInt(document.getElementById('xp-perk-points').value) || 0;
    if (!playerId) return alert('Selecione um jogador primeiro');
    if (!perkId || points <= 0) return alert('Selecione um perk e um número de pontos válido');
    try {
      const fichRef = doc(db, 'fichas', playerId);
      const snap = await getDoc(fichRef);
      const data = snap.exists() ? snap.data() : {};
      const perks = data.perks || {};
      perks[perkId] = (perks[perkId] || 0) + points;
      await updateDoc(fichRef, { perks });
      alert(`Adicionados ${points} pontos ao perk ${perkId} do jogador.`);
    } catch (err) {

      alert('Erro ao adicionar perk points: ' + (err.message || err.code || ''));
    }
  });

  // Inicializações de selects específicos da aba
  try { populateTreeSelect(); } catch(e){}
  try { populatePerkSelect(); } catch(e){}

  // Populando região e família da invocação
  function populateInvocationRegions() {
    const regionSelect = document.getElementById("xp-inv-region");
    const familySelect = document.getElementById("xp-inv-family");
    if (!regionSelect && !familySelect) return; // nothing to populate

    if (regionSelect) regionSelect.innerHTML = `<option value="">-- Selecione --</option>`;
    if (familySelect) familySelect.innerHTML = `<option value="">-- Selecione --</option>`;

    Object.keys(regionsObj || {}).forEach(key => {
      const meta = regionsObj[key];
      const opt = document.createElement("option");
      opt.value = key;
      opt.textContent = meta.name || key;
      if (regionSelect) regionSelect.appendChild(opt);
    });
  }

  // Populando famílias baseado na região selecionada
  function populateInvocationFamilies() {
    const regionKey = getXPRegionValue();
    const familySelect = document.getElementById("xp-inv-family");
    if (!familySelect) return;

    familySelect.innerHTML = `<option value="">-- Selecione --</option>`;

    if (!regionKey || !regionsObj[regionKey]) return;

    const families = regionsObj[regionKey].families || {};
    Object.keys(families).forEach(fk => {
      const fmeta = families[fk];
      const opt = document.createElement("option");
      opt.value = fk;
      opt.textContent = fmeta.name || fk;
      familySelect.appendChild(opt);
    });
  }

  // Handler: adicionar família rapidamente a partir do formulário de XP
  document.getElementById('btn-add-xp-family')?.addEventListener('click', async (e) => {
    e?.preventDefault();
    const regionKey = getXPRegionValue();
    const famKey = (document.getElementById('xp-new-family-key').value || '').trim();
    const famName = (document.getElementById('xp-new-family-name').value || '').trim();
    if (!regionKey) return alert('Selecione uma região antes de adicionar uma família.');
    if (!famKey || !famName) return alert('Preencha chave e nome da família.');
    try {
      regionsObj[regionKey] = regionsObj[regionKey] || { name: regionKey, families: {} };
      regionsObj[regionKey].families = regionsObj[regionKey].families || {};
      if (regionsObj[regionKey].families[famKey]) return alert('Família já existe nessa região');
      regionsObj[regionKey].families[famKey] = { name: famName, rankings: {} };
      // salvar no Firestore
      const ref = doc(db, 'game_data', 'invocacoes_v1');
      await updateDoc(ref, { regions: regionsObj }).catch(async () => {
        await setDoc(ref, { regions: regionsObj }, { merge: true });
      });
      populateInvocationHierarchyOptions();
      populateInvocationFamilies();
      document.getElementById('xp-new-family-key').value = '';
      document.getElementById('xp-new-family-name').value = '';
      alert('Família adicionada com sucesso.');
    } catch (err) {

      alert('Erro ao adicionar família: ' + (err.message || err.code || ''));
    }
  });

  // Handler: adicionar invocação rapidamente a partir do formulário de XP
  document.getElementById('btn-add-xp-inv')?.addEventListener('click', async (e) => {
    e?.preventDefault();
    const invId = (document.getElementById('xp-new-inv-id').value || '').trim();
    const invName = (document.getElementById('xp-new-inv-name').value || '').trim();
    const regionKey = getXPRegionValue() || null;
    const familyKey = getXPFamilyValue() || null;
    if (!invId || !invName) return alert('Preencha id e nome da invocação.');
    try {
      invocationsList = invocationsList || [];
      // avoid duplicates
      if (invocationsList.find(i => (i.id || '').toLowerCase() === invId.toLowerCase())) return alert('Invocação com esse id já existe');
      const newInv = { id: invId, name: invName, category: '', max: 1, desc: '', region: regionKey, family: familyKey };
      invocationsList.push(newInv);
      const ref = doc(db, 'game_data', 'invocacoes_v1');
      await updateDoc(ref, { invocacoes: invocationsList }).catch(async () => {
        await setDoc(ref, { invocacoes: invocationsList }, { merge: true });
      });
      await loadInvocationsForEditing();
      document.getElementById('xp-new-inv-id').value = '';
      document.getElementById('xp-new-inv-name').value = '';
      alert('Invocação adicionada com sucesso.');
    } catch (err) {

      alert('Erro ao adicionar invocação: ' + (err.message || err.code || ''));
    }
  });

  // Listeners para checkboxes de items
  const conseguiuItemCheckbox = document.getElementById("xp-conseguiu-item");
  const gastouItemCheckbox = document.getElementById("xp-gastou-item");
  const itemAddSection = document.getElementById("item-add-section");
  const itemRemoveSection = document.getElementById("item-remove-section");
  document.getElementById("xp-item-search").addEventListener("input", renderXPItemOptions);
  document.getElementById("xp-item-select").addEventListener("change", syncXPCustomItem);
  document.getElementById("xp-item-remove-search").addEventListener("input", renderXPInventoryOptions);

  if (conseguiuItemCheckbox) {
    conseguiuItemCheckbox.addEventListener("change", async (e) => {
      if (e.target.checked) {
        itemAddSection.style.display = "block";
        await carregarItensLojaAdmin();
      } else {
        itemAddSection.style.display = "none";
      }
    });
  }

  if (gastouItemCheckbox) {
    gastouItemCheckbox.addEventListener("change", async (e) => {
      const playerId = document.getElementById("xp-player").value;
      if (e.target.checked) {
        itemRemoveSection.style.display = "block";
        await carregarInventarioJogadorAdmin(playerId);
      } else {
        itemRemoveSection.style.display = "none";
      }
    });
  }

  // Atualizar inventário quando mudado jogador
  document.getElementById("xp-player").addEventListener("change", async (e) => {
    if (gastouItemCheckbox && gastouItemCheckbox.checked) {
      await carregarInventarioJogadorAdmin(e.target.value);
    }
  });

  // Submissão do formulário
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitting) return;

    const playerId = document.getElementById("xp-player").value;
    const xpAmount = parseInt(document.getElementById("xp-amount").value);
    const ryous = parseInt(document.getElementById("xp-ryous").value) || 0;
    const comment = document.getElementById("xp-comment").value;
    const adminNote = document.getElementById("xp-admin-note").value.trim();
    const usedInvocation = document.getElementById("xp-used-invocation").checked;

    // Coleta múltiplas invocações selecionadas
    let invocationsUsed = [];
    let invocationForms = [];
    let invocationRegion = null;
    let invocationFamily = null;
    if (usedInvocation) {
      ({ familias:invocationsUsed, formas:invocationForms } = invocacoesMarcadas());
      if (!invocationsUsed.length) {
        showXPError("Marque qual invocação foi usada ou desmarque ‘Usou Invocação?’ antes de confirmar o XP.");
        return;
      }
      invocationRegion = getXPRegionValue();
      invocationFamily = getXPFamilyValue();
    }

    // Coleta bônus de árvore
    let treeBonus = null;
    const hasTreeBonus = document.getElementById("xp-add-tree-bonus").checked;
    if (hasTreeBonus) {
      const treeId = document.getElementById("xp-tree").value;
      const treePoints = parseInt(document.getElementById("xp-tree-points").value) || 0;
      if (treeId && treePoints > 0) {
        treeBonus = { treeId, points: treePoints };
      }
    }

    // Validações finais
    if (!playerId) {
      showXPError("Selecione um jogador!");
      return;
    }

    let reputacao;
    try { reputacao = reputacaoDoFormulario(); } catch (error) { showXPError(error.message); return; }
    // XP 0 só serve para lançar ou corrigir AP e Fama.
    if (!(xpAmount >= (reputacao ? 0 : 1) && xpAmount <= 50000)) {
      showXPError("Digite uma quantidade válida de XP (1 a 50000)! O XP só pode ser 0 quando a cena vale AP ou Fama.");
      return;
    }

    if (comment.length < 15) {
      showXPError("O comentário deve ter pelo menos 15 caracteres!");
      return;
    }

    if (usedInvocation && invocationsUsed.length === 0) {
      showXPError("Selecione pelo menos um animal usado na cena!");
      return;
    }

    // Inclui também a seleção atual para impedir que itens marcados sejam esquecidos no formulário.
    if (conseguiuItemCheckbox?.checked) {
      const select = document.getElementById("xp-item-select");
      const search = document.getElementById("xp-item-search").value.trim();
      if (select.value && !adicionarItemAoFormXP()) return;
      if (!xpQueuedItems.length || (search && !select.value && document.getElementById("xp-item-search").value.trim())) {
        showXPError("Selecione o item recebido ou desmarque ‘Conseguiu Item?’ antes de confirmar o XP.");
        return;
      }
    }
    const itemsAdicionados = conseguiuItemCheckbox?.checked ? [...xpQueuedItems] : [];

    // Coleta items removidos
    let itemsRemovidos = [];
    const itemsRemoveList = document.getElementById("xp-items-remove-list");
    if (gastouItemCheckbox?.checked && itemsRemoveList) {
      const select = document.getElementById("xp-item-remove-select");
      if (select.value && !removerItemDoFormXP()) return;
      const items = itemsRemoveList.querySelectorAll("[data-item-remove-id]");
      items.forEach(item => {
        const itemId = item.getAttribute("data-item-remove-id");
        const qty = parseInt(item.getAttribute("data-qty")) || 1;
        if (itemId) itemsRemovidos.push({ itemId, quantidade: qty });
      });
      if (!itemsRemovidos.length || document.getElementById("xp-item-remove-search").value.trim()) {
        showXPError("Selecione o item gasto ou desmarque ‘Gastou Item?’ antes de confirmar o XP.");
        return;
      }
    }

    // Processa
    submitting = true;
    updateFormValidity();
    try {
      await addXPToPlayer(playerId, xpAmount, ryous, comment, usedInvocation, invocationsUsed, invocationRegion, invocationFamily, treeBonus, itemsAdicionados, itemsRemovidos, reputacao, adminNote, invocationForms);
    } finally {
      submitting = false;
      updateFormValidity();
    }
  });
}

/* =========================================================
   INVOCAÇÕES DA FICHA NO FORM DE XP
========================================================= */
// Mostra só o que a ficha tem: contratos firmados e as famílias que nascem com o clã dela.
function mostrarInvocacoesDaFicha(playerId) {
  const lista = document.getElementById("xp-invocation-list");
  const novo = document.getElementById("xp-invocation-nova");
  const novoSelect = document.getElementById("xp-invocation-new");
  const avisoLimite = document.getElementById("xp-invocation-limite");
  const data = players.find(p => p.id === playerId);
  const aviso = texto => { const p = document.createElement("p"); p.textContent = texto; lista.replaceChildren(p); };

  novo.open = false;
  novo.hidden = true;
  avisoLimite.hidden = true;
  novoSelect.replaceChildren(new Option("Nenhum", ""));
  if (!data) return aviso("Escolha o jogador para ver as invocações dele.");

  const contratos = contratosDaFicha(data);
  const registros = Object.values(data.Familia_Invocação || {}).filter(Array.isArray).flat();
  const catalogo = invocacoesParaFichas();
  const daFicha = catalogo.filter(def => contratos.has(normCla(def.id)));

  if (!daFicha.length) aviso(`${data.nick || "Esta ficha"} ainda não tem contrato de invocação.`);
  else lista.replaceChildren(...daFicha.map(def => blocoDaFamilia(def, registros.find(r => mesmoAnimal(r, def)))));
  const caixas = lista.querySelectorAll("input");
  if (caixas.length === 1) caixas[0].checked = true;

  const limite = limiteContratos(data);
  if (contratos.size >= limite) {
    avisoLimite.textContent = `Já usa os ${limite} contratos que pode ter.`;
    avisoLimite.hidden = false;
    return;
  }
  catalogo
    .filter(def => !contratos.has(normCla(def.id)) && (!def.claExclusivo || normCla(def.claExclusivo) === normCla(data.cla)))
    .forEach(def => novoSelect.add(new Option(def.rotulo || def.name || def.id, def.id || def.name)));
  novo.hidden = false;
}

// Uma família do contrato, com uma caixa para cada forma que a ficha já pode chamar (Noir rank E, Muur rank C...).
function blocoDaFamilia(def, registro) {
  const chave = def.id || def.name;
  const formas = formasDaFamilia(invocacoesArvore.find(a => mesmoAnimal(def, a)), registro);
  const bloco = document.createElement("div");
  bloco.className = "xp-familia";
  const titulo = document.createElement("strong");
  titulo.textContent = def.name || chave;
  const detalhe = document.createElement("small");
  detalhe.textContent = [def.family, registro ? `afinidade ${Number(registro.afinidade || 0)}` : "nasce com o clã"].filter(Boolean).join(" · ");
  bloco.append(titulo, detalhe);

  const caixaDe = (nome, texto, dados = {}) => {
    const cartao = document.createElement("label");
    cartao.className = "xp-invocacao";
    const caixa = document.createElement("input");
    caixa.type = "checkbox";
    caixa.value = chave;
    Object.assign(caixa.dataset, dados);
    const rotulo = document.createElement("span");
    const rank = document.createElement("small");
    rank.textContent = texto;
    rotulo.append(nome, rank);
    cartao.append(caixa, rotulo);
    return cartao;
  };
  const liberadas = formas.filter(f => f.liberada);
  // Família criada à mão pela ADM não tem formas: marca a família.
  if (liberadas.length) bloco.append(...liberadas.map(f => caixaDe(f.nome, `Rank ${f.rank}`, { forma:f.nome, rank:f.rank })));
  else bloco.append(caixaDe(def.name || chave, "Família sem formas cadastradas"));

  const fechadas = formas.filter(f => !f.liberada);
  if (fechadas.length) {
    const mais = document.createElement("details");
    const resumo = document.createElement("summary");
    resumo.textContent = "Usou uma forma que não está aqui?";
    const escolha = document.createElement("select");
    escolha.dataset.familia = chave;
    escolha.setAttribute("aria-label", `Outra forma de ${def.name || chave}`);
    escolha.add(new Option("Nenhuma", ""));
    fechadas.forEach(f => {
      const opcao = new Option(`${f.nome} (rank ${f.rank})`, f.nome);
      opcao.dataset.rank = f.rank;
      escolha.add(opcao);
    });
    const ajuda = document.createElement("small");
    ajuda.textContent = "A afinidade ainda não libera estas. A escolhida fica liberada na ficha ao salvar o XP.";
    mais.append(resumo, escolha, ajuda);
    bloco.append(mais);
  }
  return bloco;
}

// familias recebem a afinidade; formas dizem qual animal apareceu; liberar é a forma que a ADM soltou antes da afinidade.
function invocacoesMarcadas() {
  const formas = [...document.querySelectorAll("#xp-invocation-list input:checked")]
    .map(c => ({ familia:c.value, nome:c.dataset.forma || "", rank:c.dataset.rank || "" }));
  document.querySelectorAll("#xp-invocation-list select").forEach(s => {
    if (s.value) formas.push({ familia:s.dataset.familia, nome:s.value, rank:s.selectedOptions[0].dataset.rank, liberar:true });
  });
  const nova = document.getElementById("xp-invocation-new").value;
  return { familias:[...new Set([...formas.map(f => f.familia), nova].filter(Boolean))], formas:formas.filter(f => f.nome) };
}
const textoFormas = formas => formas.map(f => `${f.nome}, rank ${f.rank}`).join("; ");

/* =========================================================
   FORM: ADICIONAR INVOCAÇÃO AO JOGADOR
========================================================= */
function setupAddInvocacaoPlayerForm() {
  const form = document.getElementById('add-inv-player-form');
  const playerSel = document.getElementById('inv-player-select');
  const invSel = document.getElementById('inv-select-to-add');
  const mestreSel = document.getElementById('inv-mestre-select');
  if (!form || !playerSel || !invSel || !mestreSel) return;

  // Quem pode ensinar a família escolhida, com as vagas de aluno que restam.
  function refreshMestres() {
    const definicao = invocacoesParaFichas().find(i => i.id === invSel.value || i.name === invSel.value);
    mestreSel.replaceChildren(new Option("Líder: conquistou o contrato em cena", ""));
    if (!definicao) return;
    const limite = regrasContrato.alunos_por_lider ?? 4;
    lideresDaFamilia(definicao, players).filter(p => p.id !== playerSel.value).forEach(p => {
      const alunos = alunosDoLider(definicao, players, p);
      const opcao = new Option(`Aluno de ${p.nick || p.id} (${alunos} de ${limite} alunos)`, p.id);
      opcao.disabled = alunos >= limite;
      mestreSel.add(opcao);
    });
  }
  playerSel.addEventListener('change', refreshMestres);
  invSel.addEventListener('change', refreshMestres);

  // populate options
  function refresh() {
    // players
    playerSel.innerHTML = '<option value="">Selecione um jogador...</option>';
    players.forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.nick || p.id; playerSel.appendChild(o); });
    // invocations
    invSel.innerHTML = '<option value="">Selecione uma invocação...</option>';
    invocacoesParaFichas().forEach(inv => { const o = document.createElement('option'); o.value = inv.id || inv.name; o.textContent = inv.rotulo || inv.name || inv.id; invSel.appendChild(o); });
  }

  refresh();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const playerId = playerSel.value;
    const invId = invSel.value;
    if (!playerId) return alert('Selecione um jogador');
    if (!invId) return alert('Selecione uma invocação');
    try {
      const fichRef = doc(db, 'fichas', playerId);
      const snap = await getDoc(fichRef);
      const data = snap.exists() ? snap.data() : {};

      // Encontrar a invocação para pegar a família
      const invocation = invocacoesParaFichas().find(i => i.id === invId || i.name === invId);
      if (!invocation) return alert('Invocação não encontrada no banco');

      // Criar estrutura Familia_Invocação
      let familiaInvocacao = data.Familia_Invocação || {};
      const familia = invocation.family || 'Sem Família';

      if (!familiaInvocacao[familia]) {
        familiaInvocacao[familia] = [];
      }

      // Verificar se já existe
      const exists = familiaInvocacao[familia].find(a => a.id === invId || a.name === invocation.name);
      if (exists) return alert('Jogador já possui essa invocação');
      const mestreId = mestreSel.value;
      const mestre = players.find(p => p.id === mestreId);
      const bloqueio = await motivoBloqueioContrato(playerId, data, invocation, mestreId);
      if (bloqueio) return alert(`Contrato não firmado: ${bloqueio}`);

      // Adicionar novo animal à família com afinidade inicial 1
      familiaInvocacao[familia].push({
        id: invId,
        name: invocation.name,
        afinidade: 1,
        ...(mestreId ? { papel: "aluno", mestreId, mestreNick: mestre?.nick || mestreId } : { papel: "lider" })
      });

      await updateDoc(fichRef, { Familia_Invocação: familiaInvocacao });
      document.getElementById('add-inv-player-message').textContent = `✅ ${invocation.name} adicionado à família ${familia}.`;
      setTimeout(() => document.getElementById('add-inv-player-message').textContent = '', 3000);
      await recarregarJogador(playerId);
      refreshMestres();
    } catch (err) {

      const code = err.code || err.message || '';
      if ((code + '').toLowerCase().includes('permission') || (code + '').toLowerCase().includes('missing')) {
        alert('Erro: Permissão negada ao gravar na ficha do jogador.\n\nVerifique no Firestore Console se: \n- Seu usuário (uid) tem o campo `admin: true` em `fichas/{seuUid}`;\n- As regras do Firestore permitem que administradores escrevam em `fichas/*`.');
      } else {
        alert('Erro ao adicionar invocação ao jogador: ' + (err.message || err.code || ''));
      }
    }
  });
}

/* =========================================================
   FORM: ADICIONAR DOUJUTSU AO JOGADOR
========================================================= */
function setupAddDoujutsuForm() {
  const form = document.getElementById('add-doujutsu-form');
  const playerSel = document.getElementById('dj-player-select');
  const djSel = document.getElementById('dj-skill-select');
  if (!form || !playerSel || !djSel) return;

  function refresh() {
    playerSel.innerHTML = '<option value="">Selecione um jogador...</option>';
    players.forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.nick || p.id; playerSel.appendChild(o); });
    djSel.innerHTML = '<option value="">Selecione um Doujutsu...</option>';
    // prefer skills with parent doujutsu or name includes doujutsu
    const doujs = skillsList.filter(s => (s.parent && s.parent.toLowerCase?.() === 'doujutsu') || (s.category && s.category.toLowerCase?.() === 'doujutsu') || (s.id && s.id.toLowerCase?.().includes('douj')));
    doujs.forEach(s => { const o = document.createElement('option'); o.value = s.id || s.name; o.textContent = s.name || s.id; djSel.appendChild(o); });
  }

  refresh();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const playerId = playerSel.value;
    const skillId = djSel.value;
    if (!playerId) return alert('Selecione um jogador');
    if (!skillId) return alert('Selecione um Doujutsu');
    try {
      const fichRef = doc(db, 'fichas', playerId);
      const snap = await getDoc(fichRef);
      const data = snap.exists() ? snap.data() : {};
      const skills = data.skills || {};
      if (skills[skillId]) return alert('Jogador já possui esse doujutsu');
      const def = skillsList.find(s => (s.id || s.name) === skillId) || { id: skillId, name: skillId, max: 5 };
      skills[skillId] = { name: def.name || skillId, level: 1, max: def.max || 5 };
      await updateDoc(fichRef, { skills });
      document.getElementById('add-doujutsu-message').textContent = '✅ Doujutsu adicionado.';
      setTimeout(() => document.getElementById('add-doujutsu-message').textContent = '', 3000);
      await recarregarJogador(playerId);
    } catch (err) {

      alert('Erro: ' + (err.message || err.code || ''));
    }
  });
}

/* =========================================================
   ADICIONA XP AO JOGADOR
========================================================= */
const boxAward = box => ({ itemId:box.catalogId, name:`${box.nome} (vazia)`, quantidade:box.quantidade });
const xpAdminNote = log => log.adminNote ? `<br><strong>Comentário da ADM</strong><br>${escapeHTML(log.adminNote)}` : "";
async function addXPToPlayer(playerId, amount, ryous, comment, usedInvocation, invocationsUsed = [], invocationRegion = null, invocationFamily = null, treeBonus = null, itemsAdicionados = [], itemsRemovidos = [], reputacao = null, adminNote = "", invocationForms = []) {
  let credited = false;
  try {
    let invocationXpPerAnimal = 0;
    if (activeXPRequestContext && activeXPRequestContext.playerId !== playerId) throw new Error("O jogador selecionado não corresponde à solicitação vinculada.");
    const requestId = activeXPRequestContext?.requestId || null;
    const requestRef = requestId ? doc(db, "xp_requests", requestId) : null;
    const sceneRoutes = requestRef ? await getDocs(query(collection(db, "map_routes"), where("sceneId", "==", requestId))) : null;
    const logRef = doc(collection(db, "xp_logs"));
    const mission = requestId ? await activeXPRequestContext.mission : null;
    const armadilhas = requestId ? (await activeXPRequestContext.armadilhas)() : [];
    const missionDone = Boolean(mission && document.getElementById("xp-mission-done")?.checked);
    const awardedItems = itemsAdicionados.map(({ itemId, name, quantidade }) => ({ itemId, name, quantidade }));
    const inventoryAwards = itemsAdicionados.map(item => ({ ref:doc(collection(db, "player_inventory", playerId, "items")),
      data:{ ...item.inventory, quantidade:item.quantidade, adquiridoEm:serverTimestamp() } }));
    if (missionDone && mission.reward) {
      ryous += missionRyous(mission.open);
      awardedItems.push({ itemId:mission.reward.catalogId, name:mission.reward.nome, quantidade:1 });
      inventoryAwards.push({ ref:doc(collection(db, "player_inventory", playerId, "items")), data:{ ...mission.reward, adquiridoEm:serverTimestamp() } });
    }
    const removalQuantities = new Map();
    for (const item of itemsRemovidos) {
      if (!Number.isSafeInteger(item.quantidade) || item.quantidade < 1) throw new Error("Quantidade de gasto inválida.");
      removalQuantities.set(item.itemId, (removalQuantities.get(item.itemId) || 0) + item.quantidade);
    }
    gastarNasArmadilhas(armadilhas, removalQuantities);
    const { playerData, progression, spentItems, boxes, ganhos } = await runTransaction(db, async transaction => {
      const ficha = await transaction.get(doc(db, "fichas", playerId));
      const player = ficha.exists() ? ficha : await transaction.get(doc(db, "players", playerId));
      if (!player.exists()) throw new Error("Jogador não encontrado.");
      const playerData = player.data();
      if (!ficha.exists() || !ficha.data().atributosBase || ficha.data().progressionStatus === "legacy_frozen") {
        throw new Error("Esta ficha é legado congelado e não pode receber XP.");
      }
      // Só encerra a missão que a cena traz ou que a ADM marcou como cumprida.
      const missions = missionState(playerData), endsMission = mission && (mission.linked || missionDone);
      if (endsMission && activeMission(missions, mission.open.id)?.aceitaEm !== mission.open.aceitaEm) throw new Error("A missão do jogador mudou. Abra a avaliação de novo.");
      const newXP = (Number(playerData.xp) || 0) + amount;
      const progression = progressionAfterXP(playerData.nivel, playerData.pontos, newXP);
      const gravarReputacao = reputacao ? await prepararReputacao(transaction, reputacao, { fichaId:playerId, comentario:comment, autor:currentUID }) : null;
      const aprovarArmadilhas = await Promise.all(armadilhas.map(item => prepararArmadilha(transaction, item, { pedidoId:requestId, cena:activeXPRequestContext.sceneUrl })));
      let requestUpdate, routeOwner, approvedRoutes = [];
      if (requestRef) {
        const request = await transaction.get(requestRef);
        if (!request.exists() || !["pending", "in_review"].includes(request.data().status)) throw new Error("Esta solicitação não está mais pendente.");
        routeOwner = request.data().requesterFichaId || request.data().requesterId;
        const participants = request.data()?.participants || [];
        const participant = participants.find(item => item.id === playerId);
        if (!participant || participant.status === "evaluated" || participant.status === "cancelled") throw new Error("Esta avaliação já foi concluída ou o participante não está na solicitação.");
        const evaluated = participants.map(item => item.id === playerId
          ? { ...item, status: "evaluated", xpGranted: amount, evaluatedAt: new Date(), evaluatorId: currentUID } : item);
        const completed = evaluated.every(item => item.status === "evaluated");
        if (completed) {
          const refs = new Map((sceneRoutes?.docs || []).map(route => [route.id, route.ref]));
          for (const id of request.data().routeIds || []) refs.set(id, doc(db, "map_routes", id));
          const snapshots = await Promise.all([...refs.values()].map(ref => transaction.get(ref)));
          approvedRoutes = snapshots.filter(route => route.exists() && route.data().sceneId === requestId && route.data().sceneApproved !== true);
        }
        requestUpdate = { participants: evaluated,
          status: completed ? "completed" : "in_review",
          ...(endsMission ? { missao:{ id:mission.open.id, titulo:mission.open.titulo, objetivo:mission.open.objetivo, parada:mission.open.parada,
            rank:mission.open.rank, bento:mission.open.bento, fichaId:playerId, aceitaEm:mission.open.aceitaEm, cumprida:missionDone } } : {}),
          updatedAt: serverTimestamp() };
      }

      const routeSpends = new Map();
      for (const snapshot of approvedRoutes) {
        const route = snapshot.data();
        if (route.bentoDispensado || route.bentoEmCena) continue;
        const owner = route.routeFichaId || route.createdBy;
        const items = route.bentoSelecionados?.length ? route.bentoSelecionados
          : (route.bentoItens || []).map(itemId => ({ itemId, quantidade:1 }));
        for (const { itemId, quantidade } of items) {
          if (!owner || owner !== routeOwner || typeof itemId !== "string" || !itemId || !Number.isSafeInteger(quantidade) || quantidade < 1) {
            throw new Error("Uma rota tem provisões inválidas. Confira o bento antes de concluir a cena.");
          }
          const byItem = routeSpends.get(owner) || new Map();
          byItem.set(itemId, (byItem.get(itemId) || 0) + quantidade);
          routeSpends.set(owner, byItem);
        }
      }
      const provision = routeSpends.get(routeOwner);
      if (provision?.size) {
        // The request was read in this transaction. Any earlier evaluation and its XP log
        // were committed together before that read. On a retry, read the logs again.
        const logs = await getDocsFromServer(query(collection(db, "xp_logs"), where("requestId", "==", requestId)));
        for (const log of logs.docs) {
          const { playerId: buyer, itemsRemoved } = log.data();
          if (buyer !== routeOwner) continue;
          for (const { itemId, quantidade } of itemsRemoved || []) {
            const remaining = provision.get(itemId);
            if (!remaining || !Number.isSafeInteger(quantidade) || quantidade < 1) continue;
            if (quantidade >= remaining) provision.delete(itemId);
            else provision.set(itemId, remaining - quantidade);
          }
        }
        if (!provision.size) routeSpends.delete(routeOwner);
      }
      const own = new Map(removalQuantities);
      for (const [id, qty] of routeSpends.get(playerId) || []) own.set(id, Math.max(qty, own.get(id) || 0));
      const expenses = new Map(routeSpends);
      expenses.set(playerId, own);
      const inventorySpends = (await Promise.all([...expenses].flatMap(([owner, items]) => [...items].map(async ([itemId, quantidade]) => {
        const ref = doc(db, "player_inventory", owner, "items", itemId);
        const snapshot = await transaction.get(ref);
        const data = snapshot.data();
        if (!snapshot.exists() || xpAvailableQuantity(data) < quantidade) {
          throw new Error(`Saldo insuficiente de ${data?.nome || itemId} na bolsa que forneceu o item.`);
        }
        if (routeSpends.get(owner)?.has(itemId) && !/^bento$/i.test(data.type || data.tipo || "") && !/^bento\b/i.test(data.nome || "")) {
          throw new Error("O item selecionado na rota não é um bento.");
        }
        return { owner, ref, itemId, name:data.nome || data.name || itemId, quantidade,
          box:returnedBox(data, quantidade), remaining:xpAvailableQuantity(data) - quantidade };
      }))));
      for (const route of approvedRoutes) transaction.update(route.ref, { sceneApproved:true, sceneApprovedAt:serverTimestamp() });
      if (requestUpdate) transaction.update(requestRef, requestUpdate);
      transaction.update(player.ref, { xp: newXP, ryous: (Number(playerData.ryous) || 0) + ryous,
        nivel: progression.level, pontos: progression.points, ...(endsMission ? { missaoParada:endMission(missions, mission.open.id, missionDone) } : {}) });
      for (const award of inventoryAwards) transaction.set(award.ref, award.data);
      for (const spend of inventorySpends) transaction.update(spend.ref, spend.remaining > 0
        ? { quantidade:spend.remaining } : { vendido:true, vendidoEm:serverTimestamp() });
      // A caixa do bento gasto volta vazia para a bolsa.
      const ownSpends = inventorySpends.filter(spend => spend.owner === playerId);
      const boxes = ownSpends.flatMap(({ box }) => box || []);
      for (const { owner, box } of inventorySpends) {
        if (box) transaction.set(doc(collection(db, "player_inventory", owner, "items")), { ...box, adquiridoEm:serverTimestamp() });
      }
      for (const owner of routeSpends.keys()) {
        if (owner === playerId) continue;
        const routeItems = inventorySpends.filter(spend => spend.owner === owner);
        transaction.set(doc(collection(db, "notifications")), {
          receiverId:owner, requestId, type:"route_bento_spent", createdAt:serverTimestamp(),
          title:"Bento da rota descontado", message:"A cena vinculada à rota foi aprovada.",
          details:{ itemsRemoved:routeItems.map(({ itemId, name, quantidade }) => ({ itemId, name, quantidade })),
            itemsAdded:routeItems.flatMap(({ box }) => box ? [boxAward(box)] : []) }
        });
      }
      aprovarArmadilhas.forEach(aprovar => aprovar());
      const ganhos = gravarReputacao?.() ?? {};
      const spentItems = ownSpends.map(({ itemId, name, quantidade }) => ({ itemId, name, quantidade }));
      transaction.set(logRef, {
        playerId, playerNick:playerData.nick || playerData.nome || playerId,
        playerClan:playerData.cla || playerData.clan || "Nenhum", xpAmount:amount, ryous, newXPTotal:newXP,
        adminId:currentUID, adminNick:currentAdminNick || "Admin", xpComment:comment,
        ...(adminNote ? { adminNote } : {}),
        usedInvocation, invocationsUsed, invocationsCount:invocationsUsed.length,
        invocationForms:invocationForms.map(({ familia, nome, rank }) => ({ familia, nome, rank })),
        invocationRegion:invocationRegion || null, treeBonus:treeBonus || null,
        itemsAdded:[...awardedItems, ...boxes.map(boxAward)], itemsRemoved:spentItems,
        ...(routeSpends.size ? { bentosDaRota:inventorySpends
          .filter(({ owner, itemId }) => routeSpends.get(owner)?.has(itemId))
          .map(({ owner, itemId, name }) => ({ fichaId:owner, itemId, name, quantidade:routeSpends.get(owner).get(itemId) })) } : {}),
        dateAdded:serverTimestamp(), date:serverTimestamp(), source:"fichas",
        ...(armadilhas.length ? { armadilhas:armadilhas.map(({ armadilha }) => ({ id:armadilha.id, nome:armadilha.nome })) } : {}),
        ...ganhos, ...(requestId ? { requestId } : {})
      });
      return { playerData, progression, spentItems, boxes, ganhos };
    });
    credited = true;
    awardedItems.push(...boxes.map(boxAward));

    // Atualiza invocações com 50% do XP (dividido entre elas, arredondado pra cima)
    if (usedInvocation && invocationsUsed.length > 0) {
      const xpPerInvocation = Math.ceil((amount * 0.5) / invocationsUsed.length);
      invocationXpPerAnimal = xpPerInvocation;
      try {
        // O catálogo global é somente a definição. Cadastro e progresso ficam na ficha.
        const fichRef = doc(db, "fichas", playerId);
        const fichSnap = await getDoc(fichRef);
        if (!fichSnap.exists()) throw new Error("Ficha do jogador não encontrada");
        const fichaData = fichSnap.data() || {};
        const familiaInvocacao = fichaData.Familia_Invocação || {};

        for (const invocationId of invocationsUsed) {
          const definition = invocacoesParaFichas().find(inv =>
            inv.id === invocationId || inv.name === invocationId
          );
          if (!definition) continue;

          const family = definition.family || "Sem Família";
          if (!Array.isArray(familiaInvocacao[family])) {
            familiaInvocacao[family] = [];
          }

          // O contrato pode estar guardado em outra família: procura na ficha toda para não duplicar.
          let animal = Object.values(familiaInvocacao).filter(Array.isArray).flat().find(item =>
            item.id === definition.id || item.name === definition.name
          );

          if (!animal) {
            const bloqueio = await motivoBloqueioContrato(playerId, fichaData, definition);
            if (bloqueio) {
              alert(`XP da invocação não aplicado: ${bloqueio}`);
              continue;
            }
            animal = {
              id: definition.id || invocationId,
              name: definition.name || invocationId,
              afinidade: 0,
              cadastradoEm: new Date(),
              cadastradoPor: currentUID
            };
            familiaInvocacao[family].push(animal);
          }

          animal.afinidade = Number(animal.afinidade || 0) + xpPerInvocation;
          animal.ultimoXpEm = new Date();
          const novas = invocationForms.filter(f => f.liberar && f.familia === invocationId).map(f => f.nome);
          if (novas.length) animal.formas = [...new Set([...(animal.formas || []), ...novas])];
        }

        await updateDoc(fichRef, { Familia_Invocação: familiaInvocacao });

        // Adicionar bonus em árvore especifica se selecionado
        if (treeBonus && treeBonus.treeId && treeBonus.points > 0) {
          const currentTreeXp = playerData.treeXp || {};
          currentTreeXp[treeBonus.treeId] = (currentTreeXp[treeBonus.treeId] || 0) + treeBonus.points;
          await updateDoc(fichRef, { treeXp: currentTreeXp });
        }
      } catch (err) {

      }
    }

    try {
      await createXPUpdateNotification(playerId, {
        xpAmount: amount,
        ryous,
        invocationsUsed,
        invocationForms,
        invocationXpPerAnimal,
        treeBonus,
        itemsAdded: awardedItems,
        itemsRemoved: spentItems,
        levelBefore: progression.level - progression.gainedLevels,
        levelAfter: progression.level,
        ganhos,
        requestId
      });
    } catch (notificationError) {
      console.error("Falha ao avisar o jogador", notificationError);
      alert("O XP foi creditado, mas o aviso ao jogador não pôde ser criado. Avise o jogador por fora.");
    }
    guardarReputacao(requestId);
    try {
      if (requestId) {
        clearXPRequestContext();
        await loadXPRequests();
      }
    } catch (requestError) {

    }

    // Feedback
    showXPSuccess(`✅ ${amount} XP para ${playerData.nick || playerData.nome || playerId}. Nível ${progression.level} · ${progression.gainedLevels * 2} Perks concedidos. ${reputacao ? `${textoReputacao(ganhos)}. ` : ""}${armadilhas.length ? `Armadilha aprovada: ${armadilhas.map(({ armadilha }) => armadilha.nome).join(", ")}. ` : ""}${awardedItems.length ? `Itens entregues: ${xpItemsText(awardedItems)}.` : "Nenhum item entregue."}`);

    // Limpa formulário
    document.getElementById("xp-form").reset();
    clearXPItemQueue();
    document.getElementById("xp-char-count").textContent = "0 caracteres · mínimo 15";
    document.getElementById("invocation-selector").style.display = "none";
    document.getElementById("xp-submit").disabled = true;

    // Atualiza lista
    await recarregarJogador(playerId);
    // O histórico já aberto é relido; o fechado carrega quando a ADM abrir a aba.
    if (abasCarregadas.has("logs")) await loadXPLogs();

  } catch (error) {
    console.error("Falha ao registrar XP", error);
    if (credited) {
      clearXPRequestContext();
      document.getElementById("xp-form").reset();
      clearXPItemQueue();
      showXPError(`XP registrado, mas houve uma falha após o crédito: ${error.message || error.code || "erro desconhecido"}.`);
    } else {
      showXPError(`Não foi possível registrar o XP: ${error.message || error.code || "erro desconhecido"}.`);
    }
  }
}

// =========================================================
// Helpers para items no admin
// =========================================================
function clearXPItemQueue() {
  xpQueuedItems = [];
  xpPlayerInventory = [];
  xpInventoryOwner = null;
  xpInventoryLoad++;
  document.getElementById("xp-items-list").replaceChildren();
  document.getElementById("xp-items-remove-list").replaceChildren();
  document.getElementById("item-add-section").style.display = "none";
  document.getElementById("item-remove-section").style.display = "none";
  renderXPItemOptions();
  renderXPInventoryOptions();
}

async function carregarItensLojaAdmin() {
  const status = document.getElementById("xp-item-catalog-status");
  status.textContent = "Carregando catálogo do estoque e da loja…";
  const [stock, shop] = await Promise.allSettled([stockEntries(), getDoc(doc(db, "game_data", "loja_v1"))]);
  const catalog = new Map();
  if (stock.status === "fulfilled") {
    for (const [id, item] of stock.value) catalog.set(id, { ...item, id });
  }
  if (shop.status === "fulfilled" && shop.value.exists()) {
    for (const item of shop.value.data().itens || []) {
      const id = item.id || item.nome || item.name;
      if (id) catalog.set(id, { ...catalog.get(id), ...item, id });
    }
  }
  xpItemCatalog = catalog;
  status.textContent = `${catalog.size.toLocaleString("pt-BR")} itens disponíveis${stock.status === "rejected" || shop.status === "rejected" ? " · Um catálogo não pôde ser carregado. Você ainda pode digitar um item." : ""}.`;
  renderXPItemOptions();
}

const xpItemFold = value => String(value || "").normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

function renderXPItemOptions() {
  const search = document.getElementById("xp-item-search").value.trim();
  const filter = xpItemFold(search);
  const select = document.getElementById("xp-item-select");
  const previous = select.value;
  const matches = [...xpItemCatalog.values()]
    .filter(item => xpItemFold(`${item.nome || item.name} ${item.id} ${Array.isArray(item.aliases) ? item.aliases.join(" ") : item.aliases || ""}`).includes(filter))
    .sort((a, b) => String(a.nome || a.name).localeCompare(String(b.nome || b.name), "pt-BR"));
  const options = matches.map(item => new Option(`${item.nome || item.name} [${item.ranking || item.rank || "E"}]`, item.id));
  if (search && !matches.some(item => xpItemFold(item.nome || item.name) === filter)) {
    options.push(new Option(`Item personalizado: ${search}`, MANUAL_XP_ITEM));
  }
  select.replaceChildren(new Option("— Selecione um item —", ""), ...options);
  if (options.some(option => option.value === previous) && previous !== MANUAL_XP_ITEM) select.value = previous;
  else if (options.length === 1) select.value = options[0].value;
  else if (search) {
    const exact = matches.find(item => xpItemFold(item.nome || item.name) === filter);
    if (exact) select.value = exact.id;
  }
  syncXPCustomItem();
}

function syncXPCustomItem() {
  document.getElementById("xp-item-custom-rank-field").hidden = document.getElementById("xp-item-select").value !== MANUAL_XP_ITEM;
}

function xpInventoryItem(item, manualRank = "E") {
  const type = item.type || (item.dano_base != null ? "Armas" : item.def != null ? "Armaduras" : item.porcoes != null ? "Bento"
    : item.familia && item.id?.startsWith("pergaminho") ? "Pergaminhos" : item.tipo || "Material");
  const price = Number(item.preco ?? item.price ?? item.loja?.preco ?? 0);
  return {
    nome: item.nome || item.name, descricao: item.descricao || item.desc || item.funcao || item.uso || item.efeito || item.alcance || "",
    icone: item.icone || item.loja?.icone || (item.sprite ? `assets/itens/${item.sprite}.png` : ""),
    preco: Number.isFinite(price) && price >= 0 ? price : 0, ranking:item.ranking || item.rank || manualRank, type,
    ...(item.id ? { catalogId:item.id } : {}),
    ...(item.regiao ? { regiao:item.regiao } : {}),
    ...(item.propriedade ? { propriedade:item.propriedade } : {})
  };
}

async function carregarInventarioJogadorAdmin(playerId) {
  const load = ++xpInventoryLoad;
  const sel = document.getElementById("xp-item-remove-select");
  const container = document.getElementById("xp-items-remove-list");
  xpPlayerInventory = [];
  xpInventoryOwner = playerId || null;
  container.replaceChildren();
  document.getElementById("xp-item-remove-search").value = "";
  sel.replaceChildren(new Option(playerId ? "Carregando inventário…" : "Selecione um jogador primeiro", ""));
  if (!playerId) return;
  try {
    const invRef = collection(db, 'player_inventory', playerId, 'items');
    const invSnap = await getDocs(invRef);
    if (load !== xpInventoryLoad) return;
    xpPlayerInventory = invSnap.docs.map(item => ({ ...item.data(), id:item.id })).filter(item => xpAvailableQuantity(item) > 0);
    renderXPInventoryOptions();
  } catch (err) {
    if (load === xpInventoryLoad) sel.replaceChildren(new Option("Não foi possível carregar o inventário", ""));
  }
}

function xpAvailableQuantity(item) {
  const quantity = item.quantidade ?? 1;
  return !item.vendido && !item.forSale && !item.consumido && Number.isSafeInteger(quantity) && quantity > 0 ? quantity : 0;
}

function xpQueuedRemovalQuantity(id) {
  return [...document.querySelectorAll("#xp-items-remove-list [data-item-remove-id]")]
    .filter(row => row.dataset.itemRemoveId === id).reduce((total, row) => total + Number(row.dataset.qty), 0);
}

function renderXPInventoryOptions() {
  const search = xpItemFold(document.getElementById("xp-item-remove-search").value);
  const select = document.getElementById("xp-item-remove-select");
  const previous = select.value;
  const matches = xpPlayerInventory.filter(item => xpItemFold(item.nome || item.name).includes(search))
    .map(item => ({ item, available:xpAvailableQuantity(item) - xpQueuedRemovalQuantity(item.id) }))
    .filter(row => row.available > 0)
    .sort((a, b) => String(a.item.nome || a.item.name).localeCompare(String(b.item.nome || b.item.name), "pt-BR"));
  select.replaceChildren(new Option(matches.length ? "— Selecione um item —" : "Nenhum item disponível encontrado", ""),
    ...matches.map(({item, available}) => new Option(`${item.nome || item.name} [${item.ranking || item.rank || "E"}] (×${available})`, item.id)));
  if (matches.some(row => row.item.id === previous)) select.value = previous;
  else if (matches.length === 1) select.value = matches[0].item.id;
}

// Funções chamadas pelos botões + adicionar/remoção do formulário
function adicionarItemAoFormXP() {
  const sel = document.getElementById('xp-item-select');
  const qty = Number(document.getElementById('xp-item-qty').value);
  const list = document.getElementById('xp-items-list');
  if (!sel || !list) return false;
  if (!sel.value) { alert('Selecione um item para adicionar'); return false; }
  if (!Number.isInteger(qty) || qty < 1 || qty > 999) { alert("Informe uma quantidade inteira de 1 a 999."); return false; }
  const manual = sel.value === MANUAL_XP_ITEM;
  const item = manual ? { nome:document.getElementById("xp-item-search").value.trim(), type:"Item personalizado" } : xpItemCatalog.get(sel.value);
  if (!item || !(item.nome || item.name)) { alert("Informe ou selecione o nome do item."); return false; }
  const inventory = xpInventoryItem(item, manual ? document.getElementById("xp-item-custom-rank").value : "E");
  const award = { itemId:item.id || inventory.nome, name:inventory.nome, quantidade:qty, inventory };
  xpQueuedItems.push(award);
  const div = document.createElement('div');
  div.style.padding = '6px';
  div.style.borderBottom = '1px solid rgba(255,255,255,0.04)';
  div.textContent = `${award.name} [${inventory.ranking}] ×${qty} `;
  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "Remover";
  remove.addEventListener("click", () => {
    xpQueuedItems = xpQueuedItems.filter(item => item !== award);
    div.remove();
  });
  div.appendChild(remove);
  list.appendChild(div);
  document.getElementById("xp-item-search").value = "";
  document.getElementById("xp-item-qty").value = "1";
  sel.value = "";
  renderXPItemOptions();
  sel.value = "";
  syncXPCustomItem();
  return true;
}
window.adicionarItemAoFormXP = adicionarItemAoFormXP;

function removerItemDoFormXP() {
  const sel = document.getElementById('xp-item-remove-select');
  const qty = Number(document.getElementById('xp-item-remove-qty').value);
  const list = document.getElementById('xp-items-remove-list');
  if (!sel || !list) return false;
  if (!sel.value) { alert('Selecione um item para remover'); return false; }
  const id = sel.value;
  const item = xpPlayerInventory.find(entry => entry.id === id);
  if (!item || xpInventoryOwner !== document.getElementById("xp-player").value) { alert("Selecione o item do jogador atual."); return false; }
  const remaining = xpAvailableQuantity(item) - xpQueuedRemovalQuantity(id);
  if (!Number.isInteger(qty) || qty < 1 || qty > Math.min(999, remaining)) { alert(`Informe uma quantidade de 1 a ${Math.min(999, remaining)}.`); return false; }
  const div = document.createElement('div');
  div.setAttribute('data-item-remove-id', id);
  div.setAttribute('data-qty', qty);
  div.style.padding = '6px';
  div.style.borderBottom = '1px solid rgba(255,255,255,0.04)';
  div.textContent = `${item.nome || item.name} ×${qty} `;
  const undo = document.createElement("button");
  undo.type = "button";
  undo.textContent = "Desfazer";
  undo.addEventListener("click", () => { div.remove(); renderXPInventoryOptions(); });
  div.appendChild(undo);
  list.appendChild(div);
  document.getElementById("xp-item-remove-search").value = "";
  document.getElementById("xp-item-remove-qty").value = "1";
  sel.value = "";
  renderXPInventoryOptions();
  sel.value = "";
  return true;
}
window.removerItemDoFormXP = removerItemDoFormXP;


/* =========================================================
   MOSTRA MENSAGEM DE SUCESSO
========================================================= */
function showXPSuccess(message) {
  const messageEl = document.getElementById("xp-message");
  const errorEl = document.getElementById("xp-error");

  errorEl.classList.remove("show");
  messageEl.textContent = message;
  messageEl.classList.add("show");

  setTimeout(() => {
    messageEl.classList.remove("show");
  }, 4000);
}

/* =========================================================
   MOSTRA MENSAGEM DE ERRO
========================================================= */
function showXPError(message) {
  const errorEl = document.getElementById("xp-error");
  const messageEl = document.getElementById("xp-message");

  messageEl.classList.remove("show");
  errorEl.textContent = message;
  errorEl.classList.add("show");
}

/* =========================================================
   CARREGA HISTÓRICO DE XP
========================================================= */
async function loadXPLogs() {
  try {

    const logsRef = collection(db, "xp_logs");
    const logsQuery = query(logsRef, orderBy("dateAdded", "desc"), limit(30));
    const snap = await getDocs(logsQuery);

    xpLogs = [];
    snap.forEach(docSnap => {
      xpLogs.push(docSnap.data());
    });

    renderLogs(); // render all combined logs

  } catch (error) {


    const container = document.getElementById("logs-container");
    if (container) {
      container.innerHTML = `
        <div style="
          background: rgba(200, 0, 0, 0.2);
          border: 1px solid #f66;
          color: #f88;
          padding: 20px;
          border-radius: 8px;
        ">⚠️ Erro ao carregar histórico: ${error.message}</div>
      `;
    }
  }
}

/* =========================================================
   RENDERIZA HISTÓRICO DE XP
========================================================= */
function renderXPLogs() {
  const container = document.getElementById("logs-container");
  if (!container) return;

  if (xpLogs.length === 0) {
    container.innerHTML = "<p style='color: #888;'>Nenhum registro ainda.</p>";
    return;
  }

  let html = "<table style='width: 100%; border-collapse: collapse; color: #eee;'>";
  html += `
    <thead>
      <tr style="background: rgba(74, 170, 255, 0.1); border-bottom: 2px solid #4af;">
        <th style="padding: 12px; text-align: left; color: #4af;">Jogador</th>
        <th style="padding: 12px; text-align: center; color: #4af;">XP</th>
        <th style="padding: 12px; text-align: left; color: #4af;">Comentário / Itens</th>
        <th style="padding: 12px; text-align: left; color: #4af;">Admin</th>
        <th style="padding: 12px; text-align: left; color: #4af;">Data</th>
      </tr>
    </thead>
    <tbody>
  `;

  xpLogs.slice(0, 50).forEach(log => {
    const date = new Date(log.dateAdded?.toDate?.() || log.dateAdded);
    const dateStr = date.toLocaleString("pt-BR");
    const adminNick = log.adminNick || "Admin";

    // build comment + itens summary
    let commentText = escapeHTML(log.xpComment || log.comment || "") + xpAdminNote(log);
    const parts = [];
    if (log.itemsAdded && log.itemsAdded.length > 0) {
      parts.push('📦 +' + escapeHTML(xpItemsText(log.itemsAdded)));
    }
    if (log.itemsRemoved && log.itemsRemoved.length > 0) {
      parts.push('❌ ' + escapeHTML(xpItemsText(log.itemsRemoved)));
    }
    if (parts.length) {
      commentText += (commentText ? '<br>' : '') + parts.join(' | ');
    }

    html += `
      <tr style="border-bottom: 1px solid rgba(74, 170, 255, 0.1);">
        <td style="padding: 12px;">${escapeHTML(log.playerNick)} - ${escapeHTML(log.playerClan)}</td>
        <td style="padding: 12px; text-align: center; color: #0f8;">+${log.xpAmount || log.xpAdded || 0}</td>
        <td style="padding: 12px; font-size: 0.9rem; color: #aaa; white-space: pre-wrap; overflow-wrap: anywhere;">${commentText}</td>
        <td style="padding: 12px; font-size: 0.9rem; color: #4af;">${adminNick}</td>
        <td style="padding: 12px; font-size: 0.9rem; color: #888;">${dateStr}</td>
      </tr>
    `;
  });

  html += "</tbody></table>";
  container.innerHTML = html;
}

/* =========================================================
   RENDERIZA HISTÓRICO COMBINADO (XP + Skills + Invocações + Regiões)
========================================================= */
async function renderLogs() {
  const container = document.getElementById("logs-container");
  if (!container) return;

  try {
    // Carrega skill_logs (skills, invocações, regiões, classificações)
    const skillLogsQuery = query(collection(db, "skill_logs"), orderBy("date", "desc"), limit(30));
    const skillLogSnap = await getDocs(skillLogsQuery);
    const skillLogs = [];
    skillLogSnap.forEach(docSnap => skillLogs.push(docSnap.data()));

    // Carrega loja_logs (itens criados/alterados) para exibir no histórico
    const lojaLogsQuery = query(collection(db, "loja_logs"), orderBy("date", "desc"), limit(30));
    const lojaLogSnap = await getDocs(lojaLogsQuery);
    const lojaLogs = [];
    lojaLogSnap.forEach(docSnap => lojaLogs.push(docSnap.data()));

    // Carrega market_logs (transações entre jogadores)
    const marketLogsQuery = query(collection(db, "market_logs"), orderBy("date", "desc"), limit(30));
    const marketLogSnap = await getDocs(marketLogsQuery);
    const marketLogs = [];
    marketLogSnap.forEach(docSnap => marketLogs.push(docSnap.data()));

    // Combina XP logs com skill logs, loja logs e market logs, ordena por data
    const allLogs = [
      ...xpLogs.map(l => ({ type: 'xp', ...l })),
      ...skillLogs.map(l => ({ type: l.type || 'skill', ...l })),
      ...lojaLogs.map(l => ({ type: l.type || 'item', ...l })),
      ...marketLogs.map(l => ({ type: 'market', ...l }))
    ].sort((a, b) => {
      const dateA = (a.date || a.dateAdded)?.toDate?.() || new Date(a.date || a.dateAdded);
      const dateB = (b.date || b.dateAdded)?.toDate?.() || new Date(b.date || b.dateAdded);
      return dateB - dateA;
    });

    if (allLogs.length === 0) {
      container.innerHTML = "<p style='color: #888;'>Nenhum registro ainda.</p>";
      return;
    }

    let html = "<div style='display: flex; flex-direction: column; gap: 12px;'>";

    allLogs.slice(0, 100).forEach(log => {
      const dateObj = (log.date || log.dateAdded)?.toDate?.() || new Date(log.date || log.dateAdded);
      const dateStr = dateObj.toLocaleString("pt-BR");
      const adminNick = log.adminNick || log.adminId || "Admin?";

      if (log.type === 'xp') {
        // XP Log - com detalhes de Ryous e invocação
        const xpAmount = log.xpAmount || 0;
        const playerName = escapeHTML(log.playerNick || log.playerId || "Jogador?");
        const comment = escapeHTML(log.xpComment || log.comment || "(sem comentário)");
        const ryous = log.ryous || 0;

        // Formata invocações usadas
        let invocationsDisplay = '';
        if (log.usedInvocation && log.invocationsUsed && log.invocationsUsed.length > 0) {
          const xpPerInv = Math.ceil((xpAmount * 0.5) / log.invocationsUsed.length);
          invocationsDisplay = `✓ ${escapeHTML(log.invocationsUsed.join(', '))}${log.invocationForms?.length ? ` [${escapeHTML(textoFormas(log.invocationForms))}]` : ""} (${xpPerInv} XP cada)`;
        } else {
          invocationsDisplay = '✗ Nenhuma';
        }

        // Formata mudanças de inventário se houver
        let itemsDisplay = '';
        if (log.itemsAdded && log.itemsAdded.length > 0) {
          itemsDisplay += '📦 +' + escapeHTML(xpItemsText(log.itemsAdded));
        }
        if (log.itemsRemoved && log.itemsRemoved.length > 0) {
          if (itemsDisplay) itemsDisplay += ' | ';
          itemsDisplay += '❌ ' + escapeHTML(xpItemsText(log.itemsRemoved));
        }

        html += `
          <div style="background: rgba(0,200,100,0.1); border-left: 4px solid #0c8; padding: 12px; border-radius: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: start;">
              <div style="flex: 1;">
                <div style="color: #0f8; font-weight: bold; font-size: 0.95rem;">+${xpAmount} XP → ${playerName}</div>
                <div style="color: #ccc; font-size: 0.85rem; margin-top: 4px;">
                  💰 Ryous: ${ryous > 0 ? '+' + ryous : '0'} | 🐉 Invocação: ${invocationsDisplay}
                </div>
                ${itemsDisplay ? `<div style="color: #ccc; font-size: 0.85rem; margin-top: 4px;">${itemsDisplay}</div>` : ''}
                <div style="color: #aaa; font-size: 0.85rem; margin-top: 6px; line-height: 1.4; white-space: pre-wrap; overflow-wrap: anywhere;">
                  💬 <em>"${comment}"</em>${xpAdminNote(log)}
                </div>
              </div>
              <div style="text-align: right; color: #888; font-size: 0.8rem; white-space: nowrap; margin-left: 12px;">
                <div>👤 ${adminNick}</div>
                <div>${dateStr}</div>
              </div>
            </div>
          </div>
        `;
      } else if (log.type === 'skill') {
        // Skill Create/Edit - com detalhes da ação
        const action = log.action === 'create' ? 'Criada' : 'Atualizada';
        const skillName = log.itemName || log.skillName || 'Skill?';
        let details = '';

        if (log.action === 'create') {
          details = `✨ Nova habilidade: <strong>${skillName}</strong>`;
        } else if (log.action === 'update') {
          // Mostrar mudanças de forma legível
          const changes = log.changes || {};
          const changeSummary = log.changeSummary || {};
          const fieldList = Object.keys(changes).map(f => {
            if (f === 'name') return '📛 Nome';
            if (f === 'desc') return '📝 Descrição';
            if (f === 'requires') return '🔗 Requisitos';
            return f;
          }).join(' • ');

          details = `Alterou <strong>${skillName}</strong>: ${fieldList}`;

          // Se tiver sumário de mudanças, mostrar
          if (Object.keys(changeSummary).length > 0) {
            details += '<div style="color: #aaa; font-size: 0.85rem; margin-top: 6px; line-height: 1.5; font-family: monospace;">';
            Object.entries(changeSummary).forEach(([field, change]) => {
              details += `<div>• ${field}: ${change}</div>`;
            });
            details += '</div>';
          }
        } else {
          details = `📝 <strong>${skillName}</strong> modificada`;
        }

        html += `
          <div style="background: rgba(74,170,255,0.08); border-left: 4px solid #4af; padding: 12px; border-radius: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: start;">
              <div style="flex: 1;">
                <div style="color: #4af; font-weight: bold; font-size: 0.95rem;">Habilidade ${action}</div>
                <div style="color: #ddd; font-size: 0.9rem; margin-top: 4px;">${details}</div>
              </div>
              <div style="text-align: right; color: #888; font-size: 0.8rem; white-space: nowrap; margin-left: 12px;">
                <div>👤 ${adminNick}</div>
                <div>${dateStr}</div>
              </div>
            </div>
          </div>
        `;
      } else if (log.type === 'invocation') {
        // Invocation Create/Edit
        const action = log.action === 'create' ? 'Criada' : 'Editada';
        const invName = log.itemName || log.itemId || 'Invocação?';
        const details = log.action === 'create' ? `🐉 Nova invocação: <strong>${invName}</strong>` : `📝 Invocação <strong>${invName}</strong> modificada`;
        html += `
          <div style="background: rgba(255,100,200,0.08); border-left: 4px solid #f8a; padding: 12px; border-radius: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: start;">
              <div style="flex: 1;">
                <div style="color: #f8a; font-weight: bold; font-size: 0.95rem;">Invocação ${action}</div>
                <div style="color: #ddd; font-size: 0.9rem; margin-top: 4px;">${details}</div>
              </div>
              <div style="text-align: right; color: #888; font-size: 0.8rem; white-space: nowrap; margin-left: 12px;">
                <div>👤 ${adminNick}</div>
                <div>${dateStr}</div>
              </div>
            </div>
          </div>
        `;
        } else if (log.type === 'item' || log.type === 'loja' || log.type === 'market') {
          let details = '';
          let title = '';

          if (log.type === 'market') {
            // venda entre jogadores
            // O registro só guarda o nome; o clã vem da ficha, e assim vale também para as vendas antigas.
            const nomeComCla = (id, nick) => {
              const ficha = players.find(player => player.id === id);
              return `<strong>${escapeHTML(ficha?.nick || nick || id || 'Jogador?')}</strong> (${escapeHTML(ficha?.cla || 'Sem clã')})`;
            };
            const seller = nomeComCla(log.sellerId, log.sellerNick);
            const buyer = nomeComCla(log.buyerId, log.buyerNick);
            const price = log.price || 0;
            const marketPrice = log.marketPrice || 0;
            details = `🛒 <strong>${escapeHTML(log.itemName || 'Item?')}</strong> vendido por ${price}Ry (mercado ${marketPrice}Ry) de ${seller} ➜ ${buyer}`;
            title = 'Venda P2P';
          } else {
            // Loja item create/edit
            const action = log.action === 'create' ? 'Criado' : (log.action === 'edit' ? 'Atualizado' : 'Modificado');
            const itemName = log.itemName || (log.newData && log.newData.nome) || 'Item?';
            title = `Item ${action}`;
            if (log.action === 'create') {
              const price = log.newData?.preco ?? log.price ?? '';
              const tipo = log.newData?.type ?? log.type ?? '';
              details = `🛒 <strong>${itemName}</strong> criado — Preço: ${price} • Tipo: ${tipo}`;
            } else if (log.action === 'edit') {
              const oldD = log.oldData || {};
              const newD = log.newData || {};
              const changed = Object.keys(newD).filter(k => JSON.stringify(oldD[k]) !== JSON.stringify(newD[k]));
              if (changed.length === 0) changed.push(' (sem mudanças detectadas)');
              details = `✏️ <strong>${itemName}</strong> atualizado — Campos: ${changed.join(', ')}`;
            } else {
              details = `📝 Ação: ${log.action || 'unknown'} em <strong>${itemName}</strong>`;
            }
          }

          html += `
            <div style="background: rgba(200,150,50,0.06); border-left: 4px solid #fa8; padding: 12px; border-radius: 6px;">
              <div style="display: flex; justify-content: space-between; align-items: start;">
                <div style="flex: 1;">
                  <div style="color: #fa8; font-weight: bold; font-size: 0.95rem;">${title}</div>
                  <div style="color: #ddd; font-size: 0.9rem; margin-top: 4px;">${details}</div>
                  <div style="color: #aaa; font-size: 0.85rem; margin-top: 6px; line-height: 1.4;">${log.note || ''}</div>
                </div>
                <div style="text-align: right; color: #888; font-size: 0.8rem; white-space: nowrap; margin-left: 12px;">
                  <div>👤 ${adminNick}</div>
                  <div>${dateStr}</div>
                </div>
              </div>
            </div>
          `;
        } else if (log.type === 'regions') {
        // Regions Save - com detalhes de quantas regiões/famílias/rankings
        const regionsData = log.newData || {};
        const regionCount = Object.keys(regionsData).length;
        let familyCount = 0;
        Object.values(regionsData).forEach(r => {
          familyCount += Object.keys((r.families || {})).length;
        });
        html += `
          <div style="background: rgba(255,180,0,0.08); border-left: 4px solid #fa8; padding: 12px; border-radius: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: start;">
              <div style="flex: 1;">
                <div style="color: #fa8; font-weight: bold; font-size: 0.95rem;">Regiões Salvas</div>
                <div style="color: #ddd; font-size: 0.9rem; margin-top: 4px;">
                  🗺️ ${regionCount} região(ões) • 👨‍👩‍👧‍👦 ${familyCount} família(s)
                </div>
              </div>
              <div style="text-align: right; color: #888; font-size: 0.8rem; white-space: nowrap; margin-left: 12px;">
                <div>👤 ${adminNick}</div>
                <div>${dateStr}</div>
              </div>
            </div>
          </div>
        `;
      } else if (log.type === 'classifications') {
        // Classifications Save
        const classData = log.newData || [];
        const classCount = classData.length;
        const classList = classData.slice(0, 3).map(c => c.name || c).join(', ');
        html += `
          <div style="background: rgba(150,100,255,0.08); border-left: 4px solid #a8f; padding: 12px; border-radius: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: start;">
              <div style="flex: 1;">
                <div style="color: #a8f; font-weight: bold; font-size: 0.95rem;">Classificações Salvas</div>
                <div style="color: #ddd; font-size: 0.9rem; margin-top: 4px;">
                  📂 ${classCount} classificação(ões): <em>${classList}${classCount > 3 ? '...' : ''}</em>
                </div>
              </div>
              <div style="text-align: right; color: #888; font-size: 0.8rem; white-space: nowrap; margin-left: 12px;">
                <div>👤 ${adminNick}</div>
                <div>${dateStr}</div>
              </div>
            </div>
          </div>
        `;
      }
    });

    html += "</div>";
    container.innerHTML = html;
  } catch (err) {

    container.innerHTML = `<div style="color: #f88;">Erro ao carregar logs: ${err.message}</div>`;
  }
}

/* =========================================================
   INVOCAÇÕES DO JOGADOR - ABA
========================================================= */
function setupInvocacoesJogadorTab() {
  const select = document.getElementById("inv-jogador-select");
  if (!select) return;

  select.innerHTML = `<option value="">-- Selecione um jogador --</option>`;
  players.forEach(player => {
    const opt = document.createElement("option");
    opt.value = player.id;
    opt.textContent = `${player.nick || "Desconhecido"} - ${player.cla || "Sem clã"}`;
    select.appendChild(opt);
  });

  select.addEventListener("change", async (e) => {
    const playerId = e.target.value;
    if (playerId) {
      await renderInvocacoesJogador(playerId);
    } else {
      document.getElementById("inv-jogador-list").innerHTML = "";
    }
  });
}

async function renderInvocacoesJogador(playerId) {
  try {
    const playerRef = doc(db, "fichas", playerId);
    const playerSnap = await getDoc(playerRef);

    if (!playerSnap.exists()) {
      document.getElementById("inv-jogador-list").innerHTML = `<p style="color: #f88;">Jogador não encontrado</p>`;
      return;
    }

    const playerData = playerSnap.data();
    const familiaInvocacao = playerData.Familia_Invocação || {};

    if (Object.keys(familiaInvocacao).length === 0) {
      document.getElementById("inv-jogador-list").innerHTML = `<p style="color: #888;">Este jogador não possui invocações.</p>`;
      return;
    }

    let html = `<div style="display: flex; flex-direction: column; gap: 16px;">`;
    Object.entries(familiaInvocacao).forEach(([familia, animais]) => {
      html += `<div style="background: rgba(74, 170, 255, 0.05); border: 1px solid rgba(74, 170, 255, 0.2); border-radius: 6px; padding: 12px;">`;
      html += `<div style="color: #4af; font-weight: bold; margin-bottom: 8px;">🐾 ${escapeHTML(familia)}</div>`;

      if (Array.isArray(animais) && animais.length > 0) {
        html += `<div style="display: flex; flex-wrap: wrap; gap: 8px;">`;
        animais.forEach(animal => {
          const afinidade = Number(animal.afinidade) || 0;
          html += `<div style="background: rgba(255, 150, 0, 0.1); border: 1px solid #f80; border-radius: 4px; padding: 6px 12px; font-size: 0.9rem;">
            <span style="color: #ff8; font-weight: bold;">${escapeHTML(animal.name)}</span>
            <span style="color: #faa;">Afinidade: ${afinidade}</span>
            <span style="color: #aac;">${animal.papel === "aluno" ? `Aluno de ${escapeHTML(animal.mestreNick || "?")}` : "Líder"}</span>
          </div>`;
        });
        html += `</div>`;
      } else {
        html += `<p style="color: #888; font-size: 0.9rem; margin: 0;">(nenhum animal)</p>`;
      }

      html += `</div>`;
    });
    html += `</div>`;

    document.getElementById("inv-jogador-list").innerHTML = html;
  } catch (err) {

    document.getElementById("inv-jogador-list").innerHTML = `<p style="color: #f88;">Erro ao carregar invocações: ${err.message}</p>`;
  }
}

/* =========================================================
   SKILLS DO JOGADOR - ABA
========================================================= */
function setupSkillsJogadorTab() {
  const select = document.getElementById("skills-jogador-select");
  if (!select) return;

  select.innerHTML = `<option value="">-- Selecione um jogador --</option>`;
  players.forEach(player => {
    const opt = document.createElement("option");
    opt.value = player.id;
    opt.textContent = `${player.nick || "Desconhecido"} - ${player.cla || "Sem clã"}`;
    select.appendChild(opt);
  });

  select.addEventListener("change", async (e) => {
    const playerId = e.target.value;
    if (playerId) {
      await renderSkillsJogador(playerId);
    } else {
      document.getElementById("skills-jogador-list").innerHTML = "";
    }
  });
}

// Função para migrar skills de formato legado (número) para objeto estruturado
async function migrateSkillsIfNeeded(playerId, playerSkills) {
  let needsUpdate = false;
  const migratedSkills = {};

  Object.entries(playerSkills).forEach(([skillId, skillData]) => {
    if (typeof skillData === 'number' || typeof skillData === 'string') {
      // Formato legado: salvo como número ou string simples
      // Converter para objeto estruturado
      const levelValue = parseInt(skillData) || 0;
      const skillDef = skillsList.find(s => s.id === skillId || s.name === skillId);

      migratedSkills[skillId] = {
        level: levelValue,
        max: skillDef?.max || 5,
        name: skillDef?.name || skillId
      };
      needsUpdate = true;

    } else {
      // Já em formato correto
      migratedSkills[skillId] = skillData;
    }
  });

  // Se houve mudanças, salvar de volta no Firestore
  if (needsUpdate) {
    try {

      const fichRef = doc(db, 'fichas', playerId);
      await updateDoc(fichRef, { skills: migratedSkills });

    } catch (err) {

    }
  }

  return migratedSkills;
}

async function renderSkillsJogador(playerId) {
  try {
    const playerRef = doc(db, "fichas", playerId);
    const playerSnap = await getDoc(playerRef);

    if (!playerSnap.exists()) {
      document.getElementById("skills-jogador-list").innerHTML = `<p style="color: #f88;">Jogador não encontrado</p>`;
      return;
    }

    const playerData = playerSnap.data();
    let playerSkills = playerData.skills || {};

    // Migrar skills legados se necessário
    playerSkills = await migrateSkillsIfNeeded(playerId, playerSkills);

    if (Object.keys(playerSkills).length === 0) {
      document.getElementById("skills-jogador-list").innerHTML = `<p style="color: #888;">Este jogador não possui skills.</p>`;
      return;
    }

    let html = `<div style="display: flex; flex-direction: column; gap: 10px;">`;
    Object.entries(playerSkills).forEach(([skillId, skillData]) => {

      // Be tolerant to different field names across versions
      const rawLevel = skillData?.level ?? skillData?.lvl ?? skillData?.value ?? skillData?.points;
      const rawMax = skillData?.max ?? skillData?.maxLevel ?? skillData?.limit;



      const level = (rawLevel !== undefined && rawLevel !== null) ? rawLevel : 0;
      const maxLevel = (rawMax !== undefined && rawMax !== null) ? rawMax : 5;


      const progress = Math.round((Math.max(level, 0) / (maxLevel || 1)) * 100);

      // Busca o nome da skill no skillsList se não tiver no skillData
      let skillName = (skillData && (skillData.name || skillData.title)) || null;
      if (!skillName) {
        const skillDef = skillsList.find(s => s.id === skillId || s.name === skillId);
        skillName = skillDef ? (skillDef.name || skillDef.title || skillId) : skillId;
      }

      html += `
        <div style="background: rgba(74, 170, 255, 0.1); border: 1px solid #4af; border-radius: 6px; padding: 12px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <div style="color: #4af; font-weight: bold; font-size: 0.95rem;">⭐ ${escapeHTML(skillName)}</div>
            <div style="color: #aaa; font-size: 0.85rem; font-weight: bold;"><span style="color: #0f8;">${Number(level) || 0}</span>/${Number(maxLevel) || 0}</div>
          </div>
          <div style="background: rgba(0, 0, 0, 0.3); border-radius: 4px; height: 6px; overflow: hidden;">
            <div style="background: linear-gradient(to right, #4af, #0f8); height: 100%; width: ${progress}%;"></div>
          </div>
        </div>
      `;
    });
    html += `</div>`;

    document.getElementById("skills-jogador-list").innerHTML = html;
  } catch (err) {

    document.getElementById("skills-jogador-list").innerHTML = `<p style="color: #f88;">Erro ao carregar skills: ${err.message}</p>`;
  }
}

/* =========================================================
   NAVEGAÇÃO — BOTÕES DE HEADER
========================================================= */
document.getElementById("btnPerfil")?.addEventListener("click", () => {
  window.location.href = "perfil.html";
});

document.getElementById("btnLoja")?.addEventListener("click", () => {
  window.location.href = "loja.html";
});

document.getElementById("btnInvocacoes")?.addEventListener("click", () => {
  window.location.href = "invocacoes.html";
});

document.getElementById("btnHabilidades")?.addEventListener("click", () => {
  window.location.href = "arvore_habilidade.html";
});
/* =========================================================
   LOJA - CRIAR / EDITAR ITEMS
========================================================= */

let lojaItens = [];
let itemLojaEditar = null;

// Carregar items da loja quando carrega a página
async function carregarItensLoja() {
  try {
    const lojaRef = doc(db, "game_data", "loja_v1");
    const lojaSnap = await getDoc(lojaRef);
    if (lojaSnap.exists()) {
      const data = lojaSnap.data();
      let raw = data.itens;
      if (Array.isArray(raw)) {
        lojaItens = raw;
      } else if (raw && typeof raw === 'object') {
        // legacy format may have been an object/map instead of array
        lojaItens = Object.values(raw);

      } else {
        lojaItens = [];
      }

    } else {
      lojaItens = [];

    }
  } catch (err) {

    // se falhar, mantemos variável anterior para evitar sobrescrever com vazio
  }
}

// Renderizar lista de items para editar
async function renderizarItensLoja() {
  const container = document.getElementById("item-loja-list");
  if (!container) return;


  await carregarItensLoja();


  if (lojaItens.length === 0) {
    container.innerHTML = '<p style="color: #888;">Nenhum item cadastrado ainda.</p>';
    return;
  }

  container.innerHTML = '';
  lojaItens.forEach((item, idx) => {
    // Cria o bloco do item
    const itemBlock = document.createElement('div');
    itemBlock.className = 'item-block-admin';
    itemBlock.style.background = 'rgba(74, 170, 255, 0.1)';
    itemBlock.style.padding = '12px';
    itemBlock.style.marginBottom = '10px';
    itemBlock.style.borderRadius = '6px';
    itemBlock.style.borderLeft = '3px solid #4af';
    itemBlock.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <strong style="color: #4af;">${item.nome}</strong>
          <div style="font-size: 12px; color: #aaa; margin-top: 4px;">
            💰 ${item.preco} Ryous | 📍 ${item.regiao || 'Geral'} | 🏷️ ${item.type || '—'}
          </div>
          <div style="font-size: 12px; color: #aaa; margin-top: 2px;">
            ${item.descricao || '(sem descrição)'}
          </div>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn-editar-item-loja" data-idx="${idx}" style="padding: 6px 12px; background: #4af; border: none; border-radius: 4px; color: #000; font-weight: bold; cursor: pointer;">✏️ Editar</button>
          <button onclick="deletarItemLoja(${idx})" style="padding: 6px 12px; background: #ff6b6b; border: none; border-radius: 4px; color: #fff; font-weight: bold; cursor: pointer;">🗑️ Deletar</button>
        </div>
      </div>
    `;

    container.appendChild(itemBlock);
  });
  // Adiciona listeners para os botões de editar
  container.querySelectorAll('.btn-editar-item-loja').forEach(btn => {
    btn.addEventListener('click', function() {
      const idx = parseInt(this.getAttribute('data-idx'));
      // O bloco do item é o parentNode do botão
      abrirEditarItemLoja(idx, this.closest('.item-block-admin'));
    });
  });
}

// Abrir edição de item
window.abrirEditarItemLoja = function(idx, afterElem) {

  // Remove editor antigo
  const existingEditor = document.getElementById("item-loja-editor");
  if (existingEditor) existingEditor.remove();
  itemLojaEditar = idx;
  const item = lojaItens[idx];

  if (!item) {
    alert('Erro: item não encontrado para edição');
    return;
  }
  const editor = document.createElement("div");
  editor.id = "item-loja-editor";
  editor.style.cssText = "background: rgba(10, 20, 50, 0.9); border: 2px solid #4af; border-radius: 8px; padding: 20px; margin-top: 10px; margin-bottom: 10px;";
  editor.innerHTML = `
    <div style="color: #4af; font-weight: bold; margin-bottom: 15px;">Editando: ${item.nome}</div>
    <div class="form-group">
      <label for="edit-item-nome">Nome *</label>
      <input type="text" id="edit-item-nome" value="${item.nome}" required>
    </div>
    <div class="form-group">
      <label for="edit-item-descricao">Descrição</label>
      <textarea id="edit-item-descricao" rows="3">${item.descricao || ''}</textarea>
    </div>
    <div class="form-group">
      <label for="edit-item-icone">URL do Ícone</label>
      <input type="url" id="edit-item-icone" value="${item.icone || ''}">
    </div>
    <div class="form-group">
      <label for="edit-item-preco">Preço (Ryous) *</label>
      <input type="number" id="edit-item-preco" min="1" value="${item.preco}" required>
    </div>
    <div class="form-group">
      <label for="edit-item-type">Tipo/Categoria</label>
      <select id="edit-item-type" required>
        <option value="">Selecione o tipo</option>
        <option value="Caça" ${item.type === 'Caça' ? 'selected' : ''}>Caça</option>
        <option value="Recursos" ${item.type === 'Recursos' ? 'selected' : ''}>Recursos</option>
        <option value="Bento" ${item.type === 'Bento' ? 'selected' : ''}>Bento</option>
        <option value="Poção" ${item.type === 'Poção' ? 'selected' : ''}>Poção</option>
        <option value="Armas" ${item.type === 'Armas' ? 'selected' : ''}>Armas</option>
        <option value="Armaduras" ${item.type === 'Armaduras' ? 'selected' : ''}>Armaduras</option>
        <option value="Pergaminhos" ${item.type === 'Pergaminhos' ? 'selected' : ''}>Pergaminhos</option>
      </select>
    </div>
    <div class="form-group">
      <label for="edit-item-regiao">Região</label>
      <select id="edit-item-regiao">
        <option value="Geral" ${item.regiao === 'Geral' ? 'selected' : ''}>Geral</option>
        <option value="Fogo" ${item.regiao === 'Fogo' ? 'selected' : ''}>Fogo</option>
        <option value="Água" ${item.regiao === 'Água' ? 'selected' : ''}>Água</option>
        <option value="Vento" ${item.regiao === 'Vento' ? 'selected' : ''}>Vento</option>
        <option value="Terra" ${item.regiao === 'Terra' ? 'selected' : ''}>Terra</option>
        <option value="Raio" ${item.regiao === 'Raio' ? 'selected' : ''}>Raio</option>
      </select>
    </div>
    <div style="display: flex; gap: 10px; margin-top: 15px;">
      <button type="button" onclick="salvarEdicaoItemLoja()" style="flex: 1; padding: 10px; background: #0f8; border: none; border-radius: 4px; color: #000; font-weight: bold; cursor: pointer;">✓ Salvar</button>
      <button type="button" onclick="fecharEditorItemLoja()" style="flex: 1; padding: 10px; background: #666; border: none; border-radius: 4px; color: #fff; font-weight: bold; cursor: pointer;">✕ Cancelar</button>
    </div>
  `;
  // Insere o editor logo após o item clicado
  if (afterElem && afterElem.parentNode) {

    afterElem.parentNode.insertBefore(editor, afterElem.nextSibling);
  } else {

    document.getElementById("item-loja-list").appendChild(editor);
  }

};

// Salvar edição de item
window.salvarEdicaoItemLoja = async function() {
  const nome = document.getElementById("edit-item-nome").value.trim();
  const descricao = document.getElementById("edit-item-descricao").value.trim();
  const icone = document.getElementById("edit-item-icone").value.trim();
  const preco = Number(document.getElementById("edit-item-preco").value);
  const regiao = document.getElementById("edit-item-regiao").value;
  const type = document.getElementById("edit-item-type").value;

  if (!nome || preco <= 0 || !type) {
    alert("❌ Nome, preço e tipo são obrigatórios!");
    return;
  }

  const oldItem = { ...lojaItens[itemLojaEditar] };
  lojaItens[itemLojaEditar] = { id: lojaItens[itemLojaEditar].id, nome, descricao, icone, preco, regiao, type };

  try {
    await updateDoc(doc(db, "game_data", "loja_v1"), { itens: lojaItens });
    // Registrar log de edição
    try {
      await addDoc(collection(db, 'loja_logs'), {
        type: 'item', action: 'edit',
        itemId: lojaItens[itemLojaEditar].id,
        itemName: nome,
        adminId: currentUID,
        adminNick: currentAdminNick,
        oldData: oldItem,
        newData: lojaItens[itemLojaEditar],
        date: new Date()
      });
    } catch (logErr) {

    }
    alert("✅ Item atualizado com sucesso!");
    fecharEditorItemLoja();
    renderizarItensLoja();
  } catch (err) {

    alert("❌ Erro ao salvar!");
  }
};

// Fechar editor
window.fecharEditorItemLoja = function() {
  const editor = document.getElementById("item-loja-editor");
  if (editor) editor.remove();
  itemLojaEditar = null;
};

// Deletar item
window.deletarItemLoja = async function(idx) {
  if (!confirm("Tem certeza que quer deletar este item?")) return;

  lojaItens.splice(idx, 1);

  try {
    await updateDoc(doc(db, "game_data", "loja_v1"), { itens: lojaItens });
    alert("✅ Item deletado com sucesso!");
    renderizarItensLoja();
  } catch (err) {

    alert("❌ Erro ao deletar!");
  }
};

// Formulário para criar novo item
const createItemForm = document.getElementById("create-item-loja-form");
if (createItemForm) {
  createItemForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // ensure we have the latest list before mutating; avoids wiping older items
    await carregarItensLoja();

    const nome = document.getElementById("item-nome").value.trim();
    const descricao = document.getElementById("item-descricao").value.trim();
    const icone = document.getElementById("item-icone").value.trim();
    const preco = Number(document.getElementById("item-preco").value);
    const regiao = document.getElementById("item-regiao").value;
    const type = document.getElementById("item-type").value;

    if (!nome || preco <= 0 || !type) {
      alert("❌ Nome, preço e tipo são obrigatórios!");
      return;
    }

    try {
      const newItem = {
        id: Date.now().toString(), // ID único baseado em timestamp
        nome,
        descricao,
        icone,
        preco,
        regiao,
        type,
        criadoEm: new Date()
      };

      lojaItens.push(newItem);

      // Criar ou atualizar documento loja_v1
      const lojaRef = doc(db, "game_data", "loja_v1");
      await setDoc(lojaRef, { itens: lojaItens }, { merge: true });

      // Registrar log de criação
      try {
        await addDoc(collection(db, 'loja_logs'), {
          type: 'item', action: 'create',
          itemId: newItem.id,
          itemName: nome,
          adminId: currentUID,
          adminNick: currentAdminNick,
          newData: newItem,
          date: new Date()
        });
      } catch (logErr) {

      }

      // Feedback
      const msgEl = document.getElementById("item-create-message");
      msgEl.style.backgroundColor = "rgba(0, 255, 100, 0.2)";
      msgEl.style.borderLeft = "3px solid #0f8";
      msgEl.style.color = "#0f8";
      msgEl.textContent = "✅ Item criado com sucesso!";
      msgEl.style.display = "block";

      setTimeout(() => {
        msgEl.style.display = "none";
        createItemForm.reset();
      }, 3000);

      // Atualizar lista de edição
      renderizarItensLoja();
    } catch (err) {

      alert("❌ Erro ao criar item!");
    }
  });
}

// Inicializar funções relacionadas à loja imediatamente (script está no final do body)
// garantir que
// 1. `lojaItens` esteja preenchido antes de qualquer criação ou edição
// 2. listener para a aba de editar seja sempre registrado
// Não confiamos mais em DOMContentLoaded porque o script é carregado após o evento.
{
  const editLojaTab = document.querySelector('[data-tab="edit-item-loja"]');
  if (editLojaTab) {
    editLojaTab.addEventListener('click', () => {
      renderizarItensLoja();
    });
  }
  // Carrega dados assim que possível para popular `lojaItens`.
  carregarItensLoja();
}

/* =========================================================
   TRANSAÇÕES P2P - SISTEMA DE APROVAÇÃO ADMIN
========================================================= */

async function loadPendingTransactions() {
  const container = document.getElementById('transactions-list');
  const countBadge = document.getElementById('pending-count');

  if (!container) return;

  container.innerHTML = '<div class="loading">Carregando transações...</div>';

  try {
    const q = query(
      collection(db, 'market_transactions'),
      where('status', '==', 'pending')
    );
    const snapshot = await getDocs(q);

    const transactions = [];
    snapshot.forEach(doc => {
      transactions.push({ id: doc.id, ...doc.data() });
    });

    if (countBadge) {
      countBadge.textContent = transactions.length;
    }

    // atualizar contador na aba
    const tabCount = document.getElementById('tab-transaction-count');
    if (tabCount) {
      tabCount.textContent = `(${transactions.length})`;
    }

    if (transactions.length === 0) {
      container.innerHTML = '<div style="padding: 20px; text-align: center; color: #888;">Nenhuma transação pendente</div>';
      return;
    }

    container.innerHTML = transactions.map(tx => `
      <div class="section-card" style="margin-bottom: 12px;">
        <div style="display: flex; gap: 12px; align-items: start;">
          <img src="${/^https?:\/\//i.test(String(tx.itemIcon || "")) || String(tx.itemIcon || "").startsWith("assets/") ? escapeHTML(tx.itemIcon) : 'assets/icons/kuchiyose.png'}" alt="${escapeHTML(tx.itemName)}"
               style="width: 60px; height: 60px; border-radius: 8px; object-fit: cover; border: 1px solid rgba(74,170,255,0.3);">
          <div style="flex: 1;">
            <h4 style="margin: 0 0 8px 0; color: #4af;">${escapeHTML(tx.itemName)}</h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 0.9rem;">
              <div><strong style="color: #0f8;">Comprador:</strong> ${escapeHTML(tx.buyerNick)}</div>
              <div><strong style="color: #f80;">Vendedor:</strong> ${escapeHTML(tx.sellerNick)}</div>
              <div><strong>Preço:</strong> ${Number(tx.price || 0)} 💰</div>
              <div><strong>Qtd:</strong> ${Number(tx.unitPrice == null ? 1 : tx.quantidade)}</div>
            </div>
            ${tx.description ? `<p style="margin: 8px 0 0 0; padding: 8px; background: rgba(0,0,0,0.3); border-radius: 4px; font-size: 0.85rem; color: #aaa;">${escapeHTML(tx.description)}</p>` : ''}
          </div>
        </div>
        <div style="display: flex; gap: 8px; margin-top: 12px;">
          <button onclick="approveTransaction('${tx.id}')"
                  style="flex: 1; padding: 10px; background: linear-gradient(135deg, #0f8, #0c6); border: none; border-radius: 6px; color: #fff; font-weight: bold; cursor: pointer;">
            ✓ Aprovar
          </button>
          <button onclick="rejectTransaction('${tx.id}')"
                  style="flex: 1; padding: 10px; background: linear-gradient(135deg, #f66, #c44); border: none; border-radius: 6px; color: #fff; font-weight: bold; cursor: pointer;">
            ✗ Rejeitar
          </button>
        </div>
      </div>
    `).join('');

  } catch (err) {

    container.innerHTML = '<div style="padding: 20px; color: #f66;">Erro ao carregar transações</div>';
  }
}

window.approveTransaction = async function(txId) {
  if (!confirm('Aprovar esta transação?')) return;

  try {
    const txRef = doc(db, "market_transactions", txId);
    const logRef = doc(collection(db, "market_logs"));
    await runTransaction(db, async transaction => {
      const tx = (await transaction.get(txRef)).data();
      if (!tx || tx.status !== "pending") throw new Error("Transação indisponível.");
      const listingRef = doc(db, "market_listings", tx.listingId);
      const sellerRef = doc(db, "fichas", tx.sellerId);
      const [listingSnap, sellerSnap, adminSnap] = await Promise.all([
        transaction.get(listingRef), transaction.get(sellerRef), transaction.get(doc(db, "fichas", currentUID))
      ]);
      const listing = listingSnap.data();
      const count = tx.unitPrice == null ? 1 : Number(tx.quantidade);
      if (!listing || listing.status !== "pending" || listing.sellerId !== tx.sellerId ||
          (listing.pendingBuyer && listing.pendingBuyer !== tx.buyerId) ||
          (listing.pendingTransaction && listing.pendingTransaction !== txId) ||
          !Number.isSafeInteger(count) || count < 1 || count > Number(listing.quantidade || 1) ||
          !Number.isSafeInteger(tx.price) || tx.price <= 0 ||
          (tx.unitPrice != null && (tx.unitPrice !== listing.precoVenda || tx.price !== tx.unitPrice * count))) {
        throw new Error("Quantidade, preço ou anúncio inválido.");
      }
      const ids = listing.inventoryItemIds?.length ? listing.inventoryItemIds : [listing.sellerItemId].filter(Boolean);
      const sellerItems = await Promise.all(ids.map(id => transaction.get(doc(db, "player_inventory", tx.sellerId, "items", id))));
      const quantities = { ...listing.inventoryQuantities };
      const remainingIds = [];
      let remaining = count;
      for (const snap of sellerItems) {
        const item = snap.data();
        const reserved = Number(quantities[snap.id] ?? 1);
        const stock = Number(item?.quantidade ?? 1);
        if (!item || item.vendido || item.consumido || !item.forSale || item.listingId !== tx.listingId ||
            !Number.isSafeInteger(reserved) || reserved <= 0 || stock < reserved) throw new Error("Estoque reservado inválido.");
        const sold = Math.min(remaining, reserved);
        if (sold) {
          const left = reserved - sold;
          if (stock === sold) transaction.update(snap.ref, { vendido: true, vendidoEm: serverTimestamp(), soldTo: tx.buyerId, forSale: false });
          else transaction.update(snap.ref, { quantidade: stock - sold, forSale: left > 0, listingId: left > 0 ? tx.listingId : null });
          const { vendido, forSale, soldTo, vendidoEm, listingId, vendaMercador, ...details } = item;
          transaction.set(doc(collection(db, "player_inventory", tx.buyerId, "items")), {
            ...details, deJogador: true, quantidade: sold, preco: tx.marketPrice || item.preco || 0, adquiridoEm: serverTimestamp()
          });
          remaining -= sold;
        }
        if (reserved > sold) {
          remainingIds.push(snap.id);
          quantities[snap.id] = reserved - sold;
        } else delete quantities[snap.id];
      }
      if (remaining) throw new Error("Estoque insuficiente para concluir o pedido.");
      const left = Number(listing.quantidade || 1) - count;
      transaction.update(sellerRef, { ryous: Number(sellerSnap.data()?.ryous || 0) + tx.price });
      transaction.update(listingRef, {
        quantidade: left, inventoryItemIds: remainingIds, inventoryQuantities: quantities,
        status: left ? "active" : "sold", pendingBuyer: null, pendingTransaction: null,
        ...(left ? {} : { buyerId: tx.buyerId, soldDate: serverTimestamp(), salePrice: tx.price })
      });
      const admin = adminSnap.data() || {};
      transaction.set(logRef, {
        sellerId: tx.sellerId, buyerId: tx.buyerId, itemName: tx.itemName, price: tx.price,
        marketPrice: tx.marketPrice || 0, quantidade: count, description: tx.description || "",
        sellerNick: tx.sellerNick || "", buyerNick: tx.buyerNick || "", date: serverTimestamp(),
        approvedBy: currentUID, adminId: currentUID, adminNick: admin.nick || admin.nome || "Admin"
      });
      transaction.update(txRef, { status: "approved", approvedAt: serverTimestamp(), approvedBy: currentUID });
      // Avisos na mesma gravação: só existem se a venda foi mesmo concluída. O pop-up sai em portal-notifications.js.
      const item = `${tx.itemName || "Item"} ×${count}`;
      const price = `${tx.price.toLocaleString("pt-BR")} ryous`;
      const notify = (receiverId, type, title, message, details) => transaction.set(doc(collection(db, "notifications")), {
        receiverId, type, title, message, details, transactionId: txId, read: false, createdAt: serverTimestamp()
      });
      notify(tx.buyerId, "market_purchase", "Compra concluída",
        `Você comprou ${item} de ${tx.sellerNick || "outro jogador"} por ${price}. O item já está na sua bolsa.`,
        { itemsAdded: [{ name: tx.itemName || "Item", quantidade: count }] });
      notify(tx.sellerId, "market_sale", "Venda concluída",
        `${tx.buyerNick || "Outro jogador"} comprou ${item} por ${price}. O valor já está na sua ficha.`,
        { ryous: tx.price });
    });

    alert('✅ Transação aprovada com sucesso!');
    loadPendingTransactions();

  } catch (err) {

    alert('❌ Erro ao aprovar transação: ' + err.message);
  }
};

window.rejectTransaction = async function(txId) {
  if (!confirm('Rejeitar esta transação? O dinheiro será devolvido ao comprador.')) return;

  try {
    const txRef = doc(db, "market_transactions", txId);
    await runTransaction(db, async transaction => {
      const tx = (await transaction.get(txRef)).data();
      if (!tx || tx.status !== "pending") throw new Error("Transação indisponível.");
      const buyerRef = doc(db, "fichas", tx.buyerId);
      const listingRef = doc(db, "market_listings", tx.listingId);
      const [buyerSnap, listingSnap] = await Promise.all([transaction.get(buyerRef), transaction.get(listingRef)]);
      const listing = listingSnap.data();
      if (!listing || listing.status !== "pending" ||
          (listing.pendingTransaction && listing.pendingTransaction !== txId) ||
          !Number.isSafeInteger(tx.price) || tx.price <= 0) throw new Error("Pedido inválido.");
      transaction.update(buyerRef, { ryous: Number(buyerSnap.data()?.ryous || 0) + tx.price });
      transaction.update(listingRef, { status: "active", pendingBuyer: null, pendingTransaction: null });
      transaction.update(txRef, { status: "rejected", rejectedAt: serverTimestamp(), rejectedBy: currentUID });
    });

    alert('✅ Transação rejeitada. Ryous devolvidos ao comprador.');
    loadPendingTransactions();

  } catch (err) {

    alert('❌ Erro ao rejeitar transação: ' + err.message);
  }
};

// Registrar listener para a aba de transações
{
  const transactionsTab = document.querySelector('[data-tab="transactions"]');
  if (transactionsTab) {
    transactionsTab.addEventListener('click', () => {
      loadPendingTransactions();
    });
  }
}

async function createXPUpdateNotification(playerId, update) {
  const invocations = (update.invocationsUsed || []).map(invocationId => {
    const definition = invocacoesParaFichas().find(invocation =>
      invocation.id === invocationId || invocation.name === invocationId
    );
    const formas = textoFormas((update.invocationForms || []).filter(f => f.familia === invocationId));
    return {
      id: definition?.id || invocationId,
      name: `${definition?.name || invocationId}${formas ? ` (${formas})` : ""}`,
      xp: update.invocationXpPerAnimal || 0
    };
  });

  await addDoc(collection(db, "notifications"), {
    receiverId: playerId,
    requestId: update.requestId || null,
    type: "character_updated",
    title: "Ficha atualizada",
    message: update.xpAmount ? `${update.xpAmount} XP foram cadastrados na sua ficha.` : "Sua reputação mudou.",
    details: {
      xpAmount: update.xpAmount || 0,
      ryous: update.ryous || 0,
      levelBefore: update.levelBefore || 0,
      levelAfter: update.levelAfter || 0,
      invocations,
      itemsAdded: (update.itemsAdded || []).map(item => ({ itemId: item.itemId, name: item.name || item.itemId, quantidade: item.quantidade || 1 })),
      itemsRemoved: (update.itemsRemoved || []).map(item => ({ itemId: item.itemId, name: item.name || item.itemId, quantidade: item.quantidade || 1 })),
      treeBonus: update.treeBonus || null,
      reputacao: textoReputacao(update.ganhos)
    },
    read: false,
    createdAt: serverTimestamp()
  });
}

/* =========================================================
   SOLICITAÇÕES DE XP
========================================================= */
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

// O link da cena é escrito pelo jogador: só abre endereço de site.
const sceneHref = url => /^https?:\/\//i.test(String(url ?? "")) ? String(url) : "#";

const xpItemsText = items => items.map(item => `${item.name || item.itemId} ×${Number(item.quantidade) || 1}`).join(", ");

// Itens de cada avaliação, lidos do histórico de XP (vale também para cenas antigas e entregas posteriores).
async function loadXPRequestItems(requestIds) {
  const chunks = [];
  for (let index = 0; index < requestIds.length; index += 30) chunks.push(requestIds.slice(index, index + 30));
  const snapshots = await Promise.all(chunks.map(ids => getDocs(query(collection(db, "xp_logs"), where("requestId", "in", ids)))));
  const items = new Map();
  for (const log of snapshots.flatMap(snapshot => snapshot.docs.map(entry => entry.data()))) {
    const key = `${log.requestId}/${log.playerId}`;
    const entry = items.get(key) || { added:[], removed:[] };
    entry.added.push(...(log.itemsAdded || []));
    entry.removed.push(...(log.itemsRemoved || []));
    entry.reputacao = [entry.reputacao, textoReputacao(log)].filter(Boolean).join(". ");
    items.set(key, entry);
  }
  return items;
}

function xpRequestItemsHTML(items, requestId, playerId) {
  const line = (color, text) => `<small style="display:block;color:${color}">${escapeHTML(text)}</small>`;
  if (!items) return line("#ffca7a", "Não foi possível carregar os itens desta avaliação.");
  const entry = items.get(`${requestId}/${playerId}`);
  if (!entry) return line("#9fb4ce", "Itens: sem registro no histórico");
  return (entry.added.length ? line("#6fda8a", `Itens entregues: ${xpItemsText(entry.added)}`) : line("#9fb4ce", "Nenhum item entregue"))
    + (entry.removed.length ? line("#ffb3a7", `Itens gastos: ${xpItemsText(entry.removed)}`) : "")
    + (entry.reputacao ? line("#ffca7a", entry.reputacao) : "");
}

async function loadXPRequests() {
  const container = document.getElementById("xp-requests-list");
  const approvedContainer = document.getElementById("xp-approved-list");
  if (!container) return;

  try {
    const snapshot = await getDocs(query(
      collection(db, "xp_requests"),
      orderBy("createdAt", "desc"),
      limit(100)
    ));
    const requests = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    // Um jutsu sem avaliação mantém a solicitação na fila, mesmo com todo o XP já entregue.
    const pendingRequests = requests.filter(request => jutsuPendente(request) || (!soJutsu(request) && request.status !== "completed" && request.status !== "cancelled" &&
      (request.participants || []).some(item => item.status !== "evaluated")));
    const approvedRequests = requests.filter(request => request.status !== "cancelled" && !pendingRequests.includes(request) &&
      (["completed", "jutsu_done"].includes(request.status) || (request.participants || []).every(item => item.status === "evaluated")));
    const pendingCount = pendingRequests.reduce((total, request) =>
      total + (soJutsu(request) ? 0 : (request.participants || []).filter(item => item.status !== "evaluated").length) + (jutsuPendente(request) ? 1 : 0), 0);
    const count = document.getElementById("xp-request-count");
    if (count) count.textContent = `(${pendingCount})`;
    const approvedCount = document.getElementById("xp-approved-count");
    if (approvedCount) approvedCount.textContent = `(${approvedRequests.length})`;

    mostrarFila(players, pendingRequests);
    if (!requests.length) {
      container.innerHTML = '<p style="color:#888">Nenhuma solicitação recebida.</p>';
      return;
    }

    // Itens das avaliações: os dos pedidos na fila agora; os dos aprovados só quando a ADM abre essa lista.
    const itensDe = lista => loadXPRequestItems(lista.filter(request =>
      (request.participants || []).some(item => item.status === "evaluated")).map(request => request.id)).catch(error => {
      console.error("Falha ao carregar os itens das avaliações", error);
      return null;
    });
    const pendingItems = await itensDe(pendingRequests);

    // Cena já aprovada que o jogador apontou em um pedido retroativo de jutsu.
    const sourceScenes = new Map(await Promise.all(requests.filter(request => soJutsu(request) && request.sourceRequestId).map(async request => {
      const source = requests.find(item => item.id === request.sourceRequestId)
        || (await getDoc(doc(db, "xp_requests", request.sourceRequestId)).catch(() => null))?.data();
      return [request.id, source];
    })));
    const sourceLine = request => {
      const source = sourceScenes.get(request.id);
      if (!source) return "";
      const granted = (source.participants || []).filter(item => item.status === "evaluated").map(item => `${item.nick || item.id} ${Number(item.xpGranted || 0)} XP`).join(", ");
      return `<p style="color:#6fda8a">✓ Cena já aprovada${source.createdAt?.toDate ? `, enviada em ${source.createdAt.toDate().toLocaleDateString("pt-BR")}` : ""}. ${escapeHTML(granted)}</p>
        <p style="white-space:pre-wrap;color:#9fb4ce">Resumo da cena: ${escapeHTML(source.summary || "Sem resumo")}</p>`;
    };

    // Rotas pendentes ligadas às cenas: mostram à ADM qual bento a viagem exigiu e se ele foi preparado na cena.
    const pendingRoutes = await getDocs(query(collection(db, "map_routes"), where("scenePending", "==", true)))
      .then(result => result.docs.map(item => item.data())).catch(error => { console.error("Falha ao carregar as rotas das cenas", error); return []; });
    const bentoLines = request => pendingRoutes.filter(route => route.sceneId === request.id).map(route =>
      `<p><strong>🍱 ${escapeHTML(route.name || "Rota")}</strong> · ${escapeHTML(routeBentoSummary(route))}</p>`).join("");

    const renderRequests = (list, requestItems) => list.map(request => {
      const participants = soJutsu(request) ? "" : (request.participants || []).map(participant => {
        const evaluated = participant.status === "evaluated";
        return `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px;border:1px solid rgba(74,170,255,.18);border-radius:7px">
          <span><strong>${escapeHTML(participant.nick || participant.id)}</strong>${evaluated ? `<small style="display:block;color:#6fda8a">Avaliado: ${Number(participant.xpGranted || 0)} XP</small>${xpRequestItemsHTML(requestItems, request.id, participant.id)}` : '<small style="display:block;color:#ffca7a">Pendente</small>'}</span>
          <button class="btn-evaluate-xp" data-request-id="${escapeHTML(request.id)}" data-player-id="${escapeHTML(participant.id)}" ${evaluated ? "disabled" : ""} style="padding:7px 10px">${evaluated ? "Concluído" : "Avaliar"}</button>
        </div>`;
      }).join("");

      return `<article style="background:rgba(5,10,25,.72);border:1px solid rgba(74,170,255,.3);border-radius:10px;padding:14px;margin-bottom:12px" data-xp-request="${escapeHTML(request.id)}">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
          <strong style="color:#4af">${escapeHTML(request.requesterNick || request.requesterId)}${soJutsu(request) ? ' <small style="color:#ffca7a">· só jutsu, sem XP</small>' : ""}</strong>
          <a href="${escapeHTML(sceneHref(request.sceneUrl))}" target="_blank" rel="noopener noreferrer" style="color:#ffb347">Abrir cena ↗</a>
        </div>
        <p style="white-space:pre-wrap;color:#c7d1e2">${escapeHTML(request.summary || (soJutsu(request) ? "" : "Sem resumo"))}</p>
        ${sourceLine(request)}
        ${request.routeIds?.length ? `<p style="color:#ffca7a">${request.routeIds.length} rota(s) vinculada(s) a esta cena.</p>` : ""}
        ${bentoLines(request)}
        ${pendingRoutes.some(route => route.sceneId === request.id) ? `<details class="rota-na-lista" data-rota-cena="${escapeHTML(request.id)}"><summary>🗺 Ver a rota no mapa</summary><div></div></details>` : ""}
        ${request.armadilhas?.length ? `<p style="color:#ffe0a3">🪤 Armadilha criada nesta cena: ${escapeHTML(request.armadilhas.map(item => item.nome).join(", "))}. Confira em “Avaliar”.</p>` : ""}
        ${request.missao ? `<p style="padding:8px 10px;border:1px solid #ffcf71;border-radius:7px;color:#ffe0a3">📜 Missão da casa ${escapeHTML(request.missao.parada)} (rank ${escapeHTML(request.missao.rank)}): ${escapeHTML(request.missao.titulo)}. Objetivo: ${escapeHTML(request.missao.objetivo)} ${request.missao.cumprida === undefined ? `Recompensa: ${escapeHTML(missionPrize({ ...request.missao, bentoId:true }))}. Confirme em “Avaliar” se a cena cumpriu a missão.` : request.missao.cumprida ? "✓ Missão cumprida." : "Missão não cumprida."}</p>` : ""}
        <div style="display:grid;gap:7px">${participants}</div>
        <div class="jutsu-bloco" style="margin:12px 0 0">${resumoJutsu(request)}<div data-jutsu-form></div></div>
        ${pendingRequests.includes(request) && !["completed", "jutsu_done"].includes(request.status) ? `<button type="button" class="btn-cancel-xp" data-request-id="${escapeHTML(request.id)}" style="margin-top:12px;padding:8px 12px;border:1px solid #d66;color:#ffc6c6;background:#3e1d26;border-radius:6px">Cancelar solicitação</button>` : ""}
      </article>`;
    }).join("");
    container.innerHTML = pendingRequests.length ? renderRequests(pendingRequests, pendingItems) : '<p style="color:#888">Nenhuma solicitação pendente.</p>';

    container.querySelectorAll(".btn-evaluate-xp:not(:disabled)").forEach(button => {
      button.addEventListener("click", () => prepareXPRequestEvaluation(
        requests.find(request => request.id === button.dataset.requestId),
        button.dataset.playerId
      ));
    });
    const ligarBotoes = lista => {
    lista.querySelectorAll("[data-jutsu-request]").forEach(button => {
      button.addEventListener("click", () => {
        button.hidden = true;
        abrirAvaliacao(button.closest(".jutsu-bloco").querySelector("[data-jutsu-form]"),
          requests.find(request => request.id === button.dataset.jutsuRequest), loadXPRequests);
      });
    });
    // O mapa só é montado quando a ADM abre, para a lista continuar leve.
    lista.querySelectorAll("[data-rota-cena]").forEach(details => {
      details.addEventListener("toggle", () => showRoutes(details.querySelector("div"),
        pendingRoutes.filter(route => route.sceneId === details.dataset.rotaCena)), { once:true });
    });
    };
    ligarBotoes(container);
    const approvedSection = document.getElementById("xp-approved-section");
    if (approvedContainer && approvedSection) {
      let montada = false;
      const mostrarAprovados = async () => {
        if (montada || !approvedSection.open) return;
        montada = true;
        if (!approvedRequests.length) { approvedContainer.innerHTML = '<p style="color:#888">Nenhuma solicitação aprovada.</p>'; return; }
        approvedContainer.innerHTML = '<p style="color:#888">Carregando…</p>';
        const items = await itensDe(approvedRequests);
        if (approvedSection.ontoggle !== mostrarAprovados) return; // a lista foi recarregada enquanto isso
        approvedContainer.innerHTML = renderRequests(approvedRequests, items);
        ligarBotoes(approvedContainer);
      };
      approvedSection.ontoggle = mostrarAprovados;
      mostrarAprovados();
    }
    container.querySelectorAll(".btn-cancel-xp").forEach(button => {
      button.addEventListener("click", async () => {
        const request = requests.find(item => item.id === button.dataset.requestId);
        if (!request) return;
        const motivo = await pedirMotivoCancelamento(request);
        if (!motivo) return;
        button.disabled = true;
        try {
          await cancelXPRequest(request.id, motivo);
          if (activeXPRequestContext?.requestId === request.id) clearXPRequestContext();
          await loadXPRequests();
        } catch (error) {
          button.disabled = false;
          alert(`Não foi possível cancelar a solicitação: ${error.message}`);
        }
      });
    });
  } catch (error) {

    container.innerHTML = `<p style="color:#f88">Erro: ${escapeHTML(error.message)}</p>`;
  }
}

document.getElementById("publicar-360")?.addEventListener("click", async event => {
  const status = document.getElementById("publicar-360-status");
  event.target.disabled = true;
  try {
    const { publicadas, semAvaliacao } = await publicarFichas360(text => { status.textContent = text; });
    status.textContent = `${publicadas} ficha(s) publicada(s).${semAvaliacao ? ` ${semAvaliacao} jutsu(s) aprovado(s) não têm avaliação para copiar.` : ""}`;
  } catch (error) {
    console.error("Falha ao publicar as Fichas 360°", error);
    status.textContent = `Não foi possível publicar: ${error.message}`;
  } finally { event.target.disabled = false; }
});

function pedirMotivoCancelamento(request) {
  const dialogo = document.getElementById("cancelar-xp");
  const campo = document.getElementById("cancelar-xp-motivo");
  dialogo.returnValue = "";
  campo.value = "";
  campo.setCustomValidity("");
  campo.oninput = () => campo.setCustomValidity(campo.value.trim() ? "" : "Informe o motivo do cancelamento.");
  document.getElementById("cancelar-xp-titulo").textContent = `Cancelar solicitação de ${request.requesterNick || "XP"}?`;
  document.getElementById("cancelar-xp-voltar").onclick = () => dialogo.close();
  return new Promise(resolve => {
    dialogo.onclose = () => resolve(dialogo.returnValue === "cancelar" ? campo.value.trim() : "");
    dialogo.showModal();
  });
}

async function cancelXPRequest(requestId, motivo) {
  if (!motivo.trim()) throw new Error("Informe o motivo do cancelamento.");
  const requestRef = doc(db, "xp_requests", requestId);
  const sceneRoutes = await getDocs(query(collection(db, "map_routes"), where("sceneId", "==", requestId)));
  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(requestRef);
    const request = snapshot.data();
    if (!snapshot.exists() || !["pending", "in_review", "jutsu_pending"].includes(request.status)) throw new Error("A solicitação não está mais pendente.");
    const routeRefs = new Map(sceneRoutes.docs.map(route => [route.id, route.ref]));
    for (const id of request.routeIds || []) routeRefs.set(id, doc(db, "map_routes", id));
    const routes = await Promise.all([...routeRefs.values()].map(ref => transaction.get(ref)));
    for (const route of routes) {
      const data = route.data();
      if (!route.exists() || data.sceneId !== requestId || data.sceneApproved === true || data.createdBy !== request.requesterId) continue;
      const routeFichaId = data.routeFichaId || request.requesterFichaId || request.requesterId;
      transaction.update(route.ref, { routeFichaId, scenePending:true, sceneApproved:false,
        sceneId:deleteField(), sceneUrl:deleteField(), sceneApprovedAt:deleteField(),
        travelers:[...new Set([data.createdBy, routeFichaId, ...(data.companheiros || [])])], lastCancelledSceneId:requestId });
    }
    transaction.update(requestRef, { status:"cancelled", cancelledAt:serverTimestamp(), cancelledBy:currentUID,
      cancelReason:motivo, participants:(request.participants || []).map(participant =>
        participant.status === "evaluated" ? participant : { ...participant, status:"cancelled" }) });
    const resumo = String(request.summary || request.jutsu?.nome || "").trim();
    const cena = resumo.length > 100 ? resumo.slice(0, 100) + "…" : resumo;
    transaction.set(doc(collection(db, "notifications")), {
      receiverId:request.requesterFichaId || request.requesterId,
      requestId, type:"xp_cancelled", createdAt:serverTimestamp(),
      title:soJutsu(request) ? "Pedido de jutsu cancelado" : "Solicitação de XP cancelada",
      message:[cena, motivo].filter(Boolean).join("\n\n"),
      link:`solicitar_xp.html#pedido-${requestId}`, linkLabel:"Ver solicitação e abrir a cena"
    });
  });
}

function clearXPRequestContext() {
  activeXPRequestContext = null;
  document.getElementById("xp-admin-note").value = "";
  document.getElementById("xp-request-context").hidden = true;
  document.getElementById("xp-request-routes").hidden = true;
  document.getElementById("xp-player").disabled = false;
  document.getElementById("xp-submit").textContent = "Adicionar XP";
}

// Mostra na avaliação a missão aberta do jogador (restaurantes e casas de chá do mapa) e a recompensa que a aprovação entrega.
// Devolve { open, linked, reward }, ou null quando não há missão a encerrar. "linked": o jogador marcou a missão ao enviar a cena.
async function showRequestMission(request, playerId, context) {
  let box = document.getElementById("xp-request-mission");
  if (!box) {
    box = document.createElement("div");
    box.id = "xp-request-mission";
    box.style.cssText = "margin-top:10px;padding:10px;border:1px solid #ffcf71;border-radius:7px;color:#ffe0a3;text-align:left";
    document.getElementById("xp-request-context").append(box);
  }
  const line = (tag, text, css = "margin:6px 0") => {
    const node = document.createElement(tag);
    node.textContent = text; node.style.cssText = `display:block;${css}`;
    return node;
  };
  const show = (...content) => { if (activeXPRequestContext === context) { box.replaceChildren(...content); box.hidden = !content.length; } };
  const sent = request.missao?.fichaId === playerId ? request.missao : null;
  show(...(sent ? ["Carregando a missão…"] : []));
  try {
    const missions = missionState((await getDoc(doc(db, "fichas", playerId))).data());
    const open = sent ? activeMission(missions, sent.id) : missions.aberta;
    if (!open || (sent && !isMissionRequest(request, open))) {
      show(...(sent ? [`📜 A missão “${sent.titulo}”, da casa ${sent.parada}, já foi encerrada. Nenhuma recompensa será entregue por ela.`] : []));
      return null;
    }
    let reward = null;
    if (owesBento(open)) {
      const response = await fetch("data/oficios.json?v=revisao1");
      if (!response.ok) throw new Error("não foi possível carregar os bentos");
      reward = missionReward(open, (await response.json()).bentos);
    }
    const label = line("label", "", "color:inherit;text-align:left"), check = document.createElement("input");
    check.type = "checkbox"; check.id = "xp-mission-done"; check.checked = Boolean(sent);
    check.style.cssText = "width:auto;margin:0 8px 0 0";
    label.append(check, `A cena cumpriu a missão. ${reward ? `Ao confirmar, o jogador recebe ${missionPrize(open)}. Os ryous da missão entram sozinhos: não some no campo Ryous.` : `${open.bento} já foi entregue no aceite, pela regra antiga; não será entregue de novo.`}`);
    show(line("strong", `📜 ${open.titulo} · rank ${open.rank} · ${open.parada}`, ""), line("p", `Objetivo: ${open.objetivo}`),
      ...(sent ? [] : [line("p", "O jogador está com esta missão aberta, mas não a marcou nesta cena.")]), label,
      ...(sent ? [line("small", "Desmarcada, o XP é dado sem a recompensa e a missão se encerra como não cumprida.", "margin-top:6px")] : []));
    return { open, linked:Boolean(sent), reward };
  } catch (error) {
    console.error("Falha ao carregar a missão da cena", error);
    show(`Não foi possível carregar a missão desta cena: ${error.message}. Desvincule e abra a avaliação de novo antes de confirmar.`);
    throw error;
  }
}

// Rotas da cena ao lado do formulário. Sem rota, o painel não aparece.
async function showRequestRoutes(context) {
  const panel = document.getElementById("xp-request-routes"), current = () => activeXPRequestContext === context;
  panel.hidden = true;
  try {
    const snapshot = await getDocs(query(collection(db, "map_routes"), where("sceneId", "==", context.requestId)));
    if (!current() || snapshot.empty) return;
    panel.hidden = false;
    const logs = await getDocs(query(collection(db, "xp_logs"), where("requestId", "==", context.requestId)))
      .then(result => result.docs.map(item => item.data()))
      .catch(error => { console.error("Falha ao conferir gastos da cena", error); return null; });
    if (!current()) return;
    await showRoutes(document.getElementById("xp-request-routes-list"), snapshot.docs.map(item => item.data()), current, logs);
  } catch (error) {
    console.error("Falha ao carregar as rotas da cena", error);
    if (!current()) return;
    panel.hidden = false;
    document.getElementById("xp-request-routes-list").textContent = "Não foi possível carregar a rota desta cena.";
  }
}

function prepareXPRequestEvaluation(request, playerId) {
  if (!request || request.status === "cancelled") return;
  const playerSelect = document.getElementById("xp-player");
  const option = [...playerSelect.options].find(item => item.value === playerId);
  if (!option) {
    alert("Este participante não foi encontrado na lista de jogadores do Admin.");
    return;
  }
  if (option.disabled) {
    alert("Esta ficha é legada ou está indisponível para receber XP.");
    return;
  }

  activeXPRequestContext = { requestId: request.id, playerId, sceneUrl:request.sceneUrl };
  const contexto = activeXPRequestContext;
  contexto.armadilhas = mostrarNaAvaliacao(request, { ...players.find(player => player.id === playerId), id:playerId }, () => activeXPRequestContext === contexto);
  activeXPRequestContext.mission = showRequestMission(request, playerId, activeXPRequestContext);
  activeXPRequestContext.mission.catch(() => {});  // a falha aparece no quadro e volta ao confirmar
  showRequestRoutes(activeXPRequestContext);
  repetirReputacao(request.id);
  document.querySelector('[data-tab="xp"]')?.click();
  playerSelect.value = playerId;
  playerSelect.dispatchEvent(new Event("change", { bubbles: true }));
  playerSelect.disabled = true;
  document.getElementById("xp-request-context").hidden = false;
  document.getElementById("xp-request-context-title").textContent = `Solicitação vinculada · ${option.textContent}`;
  const sceneLink = document.getElementById("xp-request-context-link");
  sceneLink.href = sceneHref(request.sceneUrl);
  document.getElementById("xp-submit").textContent = "Confirmar XP da solicitação";
  document.getElementById("xp-comment").value = `Cena: ${request.sceneUrl}\n\n${request.summary}`;
  document.getElementById("xp-admin-note").value = "";
  document.getElementById("xp-comment").dispatchEvent(new Event("input", { bubbles: true }));
  document.getElementById("xp-amount").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
