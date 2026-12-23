// app.js — FINAL CORRIGIDO (XP + LEVEL UP + POPUP)

import { auth, db, requireAuth, loadLinkedFichaIds } from "./oauth.js";
import { pontosPorAvanco } from "./ficha-base.js";
import { avisarSubidaDeNivel } from "./subida-nivel.js?v=1";
import { PONTOS_EXTRAS_DE_CLA_ATIVOS, reservaPara, resumoReservas, escolherEspecialidadeHaruno } from "./clan-pontos.js?v=sem-extras1";
import {
  doc, getDoc, updateDoc, collection, getDocs, runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

// ======== PROTEÇÃO: Verificar se usuário está logado ========
requireAuth();

let currentUID = null;
let currentFichaUID = null;
let skillsState = {};
let userData = {};
let skills = [];
let currentCategory = "fisico";
let lastScroll = { left: 0, top: 0 };
let openNodes = new Set();
let highlightedSkillId = null;

// Textos aprovados que precisam aparecer de forma idêntica na árvore e na Wiki.
// O cadastro remoto continua responsável por posição, custo e requisitos.
const afinidadeElementalDesc = nome => ({ desc: `Descrição: Autoriza o aprendizado progressivo de ${nome}; o Rank geral de Molde, nível e demais requisitos da ficha continuam obrigatórios.
lvl 1 → Aprenda ${nome} Rank E em Jutsus compatíveis.
lvl 2 → Aprenda ${nome} Rank D, cumpridos os requisitos gerais.
lvl 3 → Aprenda ${nome} Rank C, cumpridos os requisitos gerais.
lvl 4 → Aprenda ${nome} Rank B, cumpridos os requisitos gerais.
lvl 5 → Aprenda ${nome} Rank A e obtenha a Chave ${nome} para requisitos de Kekkei Genkai.
Regras fixas:
• A afinidade não ensina Jutsus nem concede Kekkei Genkai sozinha.
• Rank S exige Domínio elemental 5, Mestre do Molde 5 e nível 35.` });
const skillPresentationOverrides = {
  moldar_chakra_1: { desc: `Descrição: Aumenta a Complexidade de Molde máxima. Cada Jutsu exige também seu Rank, nível e requisitos próprios.
lvl 1 → Complexidade 1; autoriza Rank E.
lvl 2 → Complexidade 2.
lvl 3 → Complexidade 3; autoriza Rank D a partir do nível 3.
lvl 4 → Complexidade 4.
lvl 5 → Complexidade 5.
Regras fixas:
• Não ensina Jutsu nem altera custo, dano, alcance ou duração.
• O aprendizado por filler segue a regra publicada na Wiki.` },
  moldar_chakra_2: { desc: `Descrição: Amplia o Molde para estruturas intermediárias; Rank, nível e requisitos próprios continuam obrigatórios.
lvl 1 → Complexidade 6; autoriza Rank C a partir do nível 8.
lvl 2 → Complexidade 7.
lvl 3 → Complexidade 8.
lvl 4 → Complexidade 9.
lvl 5 → Complexidade 10.
Regras fixas:
• Não ensina Jutsu nem altera custo, dano, alcance ou duração.
• Exige Moldar Chakra Básico 5.` },
  moldar_chakra_3: { desc: `Descrição: Amplia o Molde para estruturas avançadas; Rank, nível e requisitos próprios continuam obrigatórios.
lvl 1 → Complexidade 11; autoriza Rank B a partir do nível 15.
lvl 2 → Complexidade 12.
lvl 3 → Complexidade 13.
lvl 4 → Complexidade 14.
lvl 5 → Complexidade 15.
Regras fixas:
• Não ensina Jutsu nem altera custo, dano, alcance ou duração.
• Exige Moldar Chakra Intermediário 5.` },
  moldar_chakra_4: { desc: `Descrição: Conclui a formação geral de Molde; especializações e requisitos da técnica continuam obrigatórios.
lvl 1 → Complexidade 16; autoriza Rank A a partir do nível 25.
lvl 2 → Complexidade 17.
lvl 3 → Complexidade 18.
lvl 4 → Complexidade 19.
lvl 5 → Complexidade 20; autoriza Rank S a partir do nível 35.
Regras fixas:
• Não concede elemento, Jutsu ou desconto global.
• Exige Moldar Chakra Avançado 5.` },
  distribuicao_selo_mao: { desc: `Descrição: Reduz a preparação por selos sem remover as demais condições da técnica.
lvl 1 → Reduza 1 selo, até o mínimo de 1.
lvl 2 → Reduza 2 selos, até o mínimo de 1.
lvl 3 → Reduza 3 selos, até o mínimo de 1.
lvl 4 → Reduza 4 selos; use palma ou contato quando a ficha permitir.
lvl 5 → Reduza 5 selos; use uma mão quando a ficha permitir e ainda restar um selo.
Regras fixas:
• Não elimina materiais, preparação, concentração ou outras condições.
• Uma técnica que exige selos conserva o mínimo de um selo.` },
  chakra_pes: { desc: `Descrição: Sustenta o corpo sobre superfícies compatíveis mediante controle de Chakra.
lvl 1 → Escale superfícies sólidas inclinadas ou verticais.
lvl 2 → Caminhe sobre água calma.
lvl 3 → Aplique aderência por mãos ou outra parte corporal compatível.
lvl 4 → Atravesse superfícies instáveis ou móveis; pode haver confronto de CTR.
lvl 5 → Corra em velocidade normal sobre superfícies compatíveis.
Regras fixas:
• Ativação de referência: 5 Chakra; manutenção em combate: 2 Chakra por turno.
• Não concede voo, ação adicional ou bônus de deslocamento.
• Superfícies destrutivas continuam causando suas consequências.` },
  canalizacao_micro: { desc: `Descrição: Aplica Chakra diretamente a distância em técnicas e mecanismos compatíveis.
lvl 1 → 2 casas retas (4 m) ou 1 diagonal (2 m).
lvl 2 → 4 casas retas (8 m) ou 2 diagonais (4 m).
lvl 3 → 6 casas retas (12 m) ou 3 diagonais (6 m).
lvl 4 → 8 casas retas (16 m) ou 4 diagonais (8 m).
lvl 5 → 10 casas retas (20 m) ou 5 diagonais (10 m).
Regras fixas:
• Cada casa diagonal consome 2 pontos do alcance; frações arredondam para baixo.
• O alcance efetivo é o menor entre Skill, técnica, equipamento e condições da cena.
• Funciona com fios de Chakra, marionetes, armadilhas, selos e transferências compatíveis.
• Não atravessa paredes nem aumenta dano, área, duração ou alvos.` },
  fluxo_chakra: { desc: `Descrição: Define por onde o usuário consegue direcionar e sustentar uma aplicação de Chakra.
lvl 1 → Direcione Chakra para ferramenta ou objeto compatível.
lvl 2 → Direcione Chakra pelo próprio corpo.
lvl 3 → Direcione Chakra por forma externa ou construção compatível.
lvl 4 → Direcione Chakra para outro ser vivo quando a técnica permitir.
lvl 5 → Mude o ponto de aplicação no mesmo alvo, objeto ou meio quando permitido.
Regras fixas:
• Não amplia duração, dano ou número de alvos.
• Não permite sustentar duas técnicas incompatíveis.` },
  canalizacao_fluida: { desc: `Descrição: Amplia as opções de orientação, movimento e duração durante uma manutenção externa.
lvl 1 → Redirecione a orientação de uma técnica sustentada.
lvl 2 → Reposicione a aplicação em uma casa válida sem trocar de alvo.
lvl 3 → Libere a primeira extensão de duração prevista pela técnica.
lvl 4 → Mova-se normalmente durante a manutenção quando a técnica permitir.
lvl 5 → Use extensões adicionais de duração ou reposicionamento previstas na ficha.
Regras fixas:
• Não concede ataque extra, dano adicional ou troca gratuita de alvo.
• Custos, concentração e ações da técnica continuam valendo.` },
  jutsu_continuo: { desc: `Descrição: Permite sustentar uma técnica explicitamente marcada como contínua, pagando sua manutenção.
lvl 1 → Sustente Jutsu contínuo até Rank E.
lvl 2 → Sustente Jutsu contínuo até Rank D.
lvl 3 → Sustente Jutsu contínuo até Rank C.
lvl 4 → Sustente Jutsu contínuo até Rank B.
lvl 5 → Sustente Jutsu contínuo até Rank A; Rank S conserva regra própria.
Regras fixas:
• Custos, duração, concentração e ações da ficha continuam obrigatórios.
• Manter o efeito não repete dano nem concede outro ataque gratuitamente.` },
  manipulacao_refinada: { desc: `Descrição: Em cada estágio, domine permanentemente uma nova categoria de ajuste autorizada pelo Jutsu.
lvl 1 → Escolha 1 categoria: direção, origem, forma, distribuição ou trajetória.
lvl 2 → Domine 2 categorias diferentes no total.
lvl 3 → Domine 3 categorias diferentes no total.
lvl 4 → Domine 4 categorias diferentes no total.
lvl 5 → Domine as 5 categorias.
Regras fixas:
• Registre as escolhas na ficha; cada Jutsu precisa autorizar o ajuste usado.
• Não aumenta dano, área, alcance, duração ou número total de alvos.` },
  katon: afinidadeElementalDesc('Katon'),
  suiton: afinidadeElementalDesc('Suiton'),
  raiton: afinidadeElementalDesc('Raiton'),
  fuuton: afinidadeElementalDesc('Fuuton'),
  doton: afinidadeElementalDesc('Doton'),
  estocada_distante: {
    desc: `Descrição: Antes de uma estocada com arma de haste longa, avance em linha reta até o limite do estágio, pagando o movimento normalmente.
lvl 1 → Avance até 1 casa antes da estocada.
lvl 2 → Avance até 1 casa antes da estocada.
lvl 3 → Avance até 2 casas antes da estocada.
lvl 4 → Avance até 2 casas antes da estocada.
lvl 5 → Avance até 3 casas; a primeira casa desse avanço não consome movimento.
Regras fixas:
• Exige trajetória livre e arma de haste longa compatível.
• O avanço deve terminar dentro do alcance válido da estocada.
• Não atravessa obstáculos, não faz curvas e não concede uma segunda estocada.`
  }
};

const MAX_PLAYER_LEVEL = 100;

// Fichas de teste que já estavam acima do teto permanecem acima dele e podem
// continuar avançando. Fichas comuns nunca ultrapassam o nível 100.
function progressionLevelCap(currentLevel = 1) {
  return Number(currentLevel) > MAX_PLAYER_LEVEL ? Number.POSITIVE_INFINITY : MAX_PLAYER_LEVEL;
}

function isLegacyFrozen(data = userData) {
  return data?.progressionStatus === "legacy_frozen";
}

function showLegacyFrozenNotice() {
  if (!isLegacyFrozen() || document.getElementById("legacy-frozen-notice")) return;
  const notice = document.createElement("div");
  notice.id = "legacy-frozen-notice";
  notice.setAttribute("role", "status");
  notice.style.cssText = "position:sticky;top:0;z-index:9999;padding:12px 18px;background:#3a2605;border:1px solid #f0a52b;color:#ffe2a6;text-align:center;font-weight:700";
  notice.textContent = "Ficha legado — disponível apenas para consulta. XP, níveis, atributos e Skills estão congelados.";
  document.body.prepend(notice);
}

/* =========================================================
   XP — PROGRESSÃO REAL (100, 300, 600…)
   Usado em: render(), checkLevelUp()
========================================================= */
function xpToReachLevel(level) {
  return 100 * (level - 1) * level / 2;
}

// Calcula o nível atual baseado no XP total
// Usado em: checkLevelUp()
function calculateLevelFromXP(xp) {
  let level = 1;
  while (level < MAX_PLAYER_LEVEL && xp >= xpToReachLevel(level + 1)) {
    level++;
  }
  return level;
}

/* =========================================================
   UTIL — NORMALIZA DOUJUTSUS
   Tolerância pra campo que pode ser "doujutsus" ou "doujutsu"
   Usado em: renderTreeByCategory()
========================================================= */
function normalizeDoujutsus() {
  if (Array.isArray(userData.doujutsus)) return userData.doujutsus;
  if (Array.isArray(userData.doujutsu)) return userData.doujutsu;
  if (typeof userData.doujutsu === "string") return [userData.doujutsu];
  return [];
}

/* =========================================================
   LOAD SKILLS
   Carrega do Firestore (game_data/skills_v1)
   Tolerância: Skills (maiúsculo) ou skills (minúsculo)
   Usado em: onAuthStateChanged auth listener
========================================================= */
//OLD VERSION -> PRIMEIRO JSON
// async function loadSkills() {
//   const snap = await getDocs(collection(db, "skill_tree"));
//   const loaded = snap.docs.map(d => d.data());

//   loaded.forEach(s => {
//     s.level = skillsState[s.id] ?? 0;
//     s.requires = s.requires ?? [];
//     s.max = s.max ?? 5;
//   });

//   return loaded;
// }
async function loadSkills() {
  const snap = await getDoc(doc(db, "game_data", "skills_v1"));

  if (!snap.exists()) {
    throw new Error("Documento game_data/skills_v1 não encontrado");
  }

  const data = snap.data();

  // 1) pega Skills com tolerância a maiúsculo/minúsculo
  let rawSkills = data.Skills ?? data.skills;

  // 2) se vier como objeto/mapa, converte para array
  // Ex: { fisico: {...}, mental: {...} } -> [{id:"fisico",...}, {id:"mental",...}]
  if (rawSkills && !Array.isArray(rawSkills) && typeof rawSkills === "object") {
    rawSkills = Object.entries(rawSkills).map(([id, skill]) => ({
      id,
      ...(skill ?? {})
    }));
  }

  // 3) se ainda não for array, loga o formato real pra você ver
  if (!Array.isArray(rawSkills)) {

    throw new Error("Formato inválido: Skills não é array nem objeto");
  }

  const loaded = rawSkills;

  loaded.forEach(s => {
    Object.assign(s, skillPresentationOverrides[s.id] ?? {});
    s.level = Number(skillsState[s.id]) || 0;
    s.requires = s.requires ?? [];
    // ✅ NÃO forçar max = 5 (mantém max 0 nas skills-guia)
    s.max = s.max ?? 0;
  });

  return loaded;
}



/* =========================================================
   AUTH
========================================================= */
onAuthStateChanged(auth, async user => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  currentUID = user.uid;

  // Verificar se há ficha selecionada em localStorage (para múltiplas fichas)
  const selectedFichaUID = localStorage.getItem("selectedFichaUID");
  const fichaACarregar = selectedFichaUID || currentUID;
  currentFichaUID = fichaACarregar;

  const snap = await getDoc(doc(db, "fichas", fichaACarregar));
  userData = snap.data() ?? {};

  userData.nick ??= "Sem Nome";
  userData.cla ??= "Nenhum";
  userData.xp ??= 0;
  userData.nivel ??= 1;
  userData.pontos ??= 0;
  userData.skills ??= {};

  // Garantir que os níveis salvos sejam números (evita [object Object])
  const cleanedSkills = Object.fromEntries(
    Object.entries(userData.skills).map(([k,v]) => [k, Number(v) || 0])
  );
  // se a limpeza mudou algo, envia de volta ao Firestore para corrigir a ficha
  if (!isLegacyFrozen() && JSON.stringify(cleanedSkills) !== JSON.stringify(userData.skills)) {
    await updateDoc(doc(db, "fichas", fichaACarregar), { skills: cleanedSkills });
  }
  userData.skills = cleanedSkills;
  showLegacyFrozenNotice();



  // Carregar fichas disponíveis e popular dropdown
  await carregarFichasDisponiveis();

  // Mostra botão admin se usuário for admin (só da conta principal)
  const principalSnap = await getDoc(doc(db, "fichas", currentUID));
  const principalData = principalSnap.data() ?? {};
  if (principalData.admin) {
    const btnAdmin = document.getElementById("btnAdmin");
    if (btnAdmin) {
      btnAdmin.style.display = "block";
    }
  }

  // sanear skillsState também
  skillsState = Object.fromEntries(
    Object.entries(userData.skills).map(([k,v]) => [k, Number(v) || 0])
  );
  skills = await loadSkills();
  if (PONTOS_EXTRAS_DE_CLA_ATIVOS && userData.cla === "Haruno" && !userData.especialidadeHaruno && !isLegacyFrozen()) {
    escolherEspecialidadeHaruno(skills, async raiz => {
      await updateDoc(doc(db, "fichas", fichaACarregar), { especialidadeHaruno: raiz });
      userData.especialidadeHaruno = raiz;
      render();
    });
  }

  await checkLevelUp();
  render(skillFromLink());
  document.getElementById("skill-search-input").disabled = false;
  document.getElementById("skill-search-submit").disabled = false;
  avisarSubidaDeNivel(currentFichaUID, userData, () => { location.href = "perfil.html#level-attributes-setup"; });
});

function skillFromLink() {
  const target = new URLSearchParams(location.search).get("skill");
  return openSkillPath(target);
}

function skillPath(target, byId, tabs, allowedDoujutsus) {
  let current = byId.get(target);
  const path = [];
  const visited = new Set();
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    path.unshift(current);
    const tab = tabs.find(button => button.dataset.cat === current.parent);
    if (tab) {
      if (tab.dataset.cat === "doujutsu" && !allowedDoujutsus.includes(current.id)) return null;
      return { tab, path };
    }
    current = byId.get(current.parent);
  }
  return null;
}

function openSkillPath(target) {
  const byId = new Map(skills.map(skill => [skill.id, skill]));
  const tabs = [...document.querySelectorAll("#categoryBar [data-cat]")];
  const result = skillPath(target, byId, tabs, normalizeDoujutsus());
  if (!result) return null;
  currentCategory = result.tab.dataset.cat;
  for (const button of tabs) {
    button.classList.toggle("active", button === result.tab);
    button.setAttribute("aria-pressed", String(button === result.tab));
  }
  for (const ancestor of result.path.slice(0, -1)) {
    for (const sibling of skills) if (sibling.parent === ancestor.parent && sibling.id !== ancestor.id) openNodes.delete(sibling.id);
    openNodes.add(ancestor.id);
  }
  highlightedSkillId = target;
  return target;
}

const searchSkillName = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function findSkills(query) {
  const normalized = searchSkillName(query);
  if (!normalized) return [];
  const terms = normalized.split(" ");
  const byId = new Map(skills.map(skill => [skill.id, skill]));
  const tabs = [...document.querySelectorAll("#categoryBar [data-cat]")];
  const allowedDoujutsus = normalizeDoujutsus();
  return skills.flatMap(skill => {
    const name = searchSkillName(skill.name);
    const id = searchSkillName(skill.id);
    if (!terms.every(term => name.includes(term) || id.includes(term))) return [];
    const result = skillPath(skill.id, byId, tabs, allowedDoujutsus);
    return result ? [{ skill, ...result, exact:name === normalized || id === normalized }] : [];
  }).sort((a, b) => Number(b.exact) - Number(a.exact) || String(a.skill.name ?? a.skill.id).localeCompare(String(b.skill.name ?? b.skill.id), "pt-BR"));
}

const skillSearchForm = document.getElementById("skill-search");
const skillSearchInput = document.getElementById("skill-search-input");
const skillSearchResults = document.getElementById("skill-search-results");
const skillSearchStatus = document.getElementById("skill-search-status");

function chooseSkill(result) {
  const id = openSkillPath(result.skill.id);
  if (!id) return;
  skillSearchInput.value = result.skill.name;
  skillSearchResults.replaceChildren();
  skillSearchResults.hidden = true;
  skillSearchStatus.textContent = `Localizada: ${result.skill.name} · ${result.tab.textContent.trim()}`;
  renderTreeByCategory(id);
  const viewport = document.getElementById("tree-viewport");
  viewport.focus({ preventScroll:true });
  viewport.scrollIntoView({ block:"nearest", behavior:"smooth" });
}

function showSkillMatches(confirm = false) {
  const matches = findSkills(skillSearchInput.value);
  const exact = matches.filter(result => result.exact);
  if (confirm && (matches.length === 1 || exact.length === 1)) {
    chooseSkill(exact[0] ?? matches[0]);
    return;
  }
  skillSearchResults.replaceChildren();
  skillSearchResults.hidden = !matches.length;
  skillSearchStatus.textContent = !skillSearchInput.value.trim() ? "" : matches.length
    ? `${matches.length} ${matches.length === 1 ? "habilidade encontrada. Selecione para abrir." : "habilidades encontradas. Selecione para abrir."}`
    : "Nenhuma habilidade encontrada. Tente outra parte do nome.";
  for (const result of matches) {
    const button = document.createElement("button");
    button.type = "button";
    const name = document.createElement("strong");
    name.textContent = result.skill.name;
    const path = document.createElement("small");
    path.textContent = [result.tab.textContent.trim(), ...result.path.slice(0, -1).map(ancestor => ancestor.name)].join(" › ");
    button.append(name, path);
    button.addEventListener("click", () => chooseSkill(result));
    skillSearchResults.append(button);
  }
}

skillSearchInput.addEventListener("input", () => showSkillMatches());
skillSearchForm.addEventListener("submit", event => {
  event.preventDefault();
  showSkillMatches(true);
});

/* =========================================================
   MÚLTIPLAS FICHAS - CARREGAR E TROCAR
========================================================= */
async function carregarFichasDisponiveis() {
  try {
    const selectFicha = document.getElementById("selectFicha");
    if (!selectFicha) return;

    // Buscar linked accounts do UID autenticado
    const fichasUIDs = await loadLinkedFichaIds(currentUID);

    // Carregar dados de todas as fichas
    const fichasCarregadas = [];
    for (const uid of fichasUIDs) {
      const fichSnap = await getDoc(doc(db, "fichas", uid));
      if (fichSnap.exists()) {
        fichasCarregadas.push({
          uid,
          nick: fichSnap.data().nick,
          cla: fichSnap.data().cla,
          nivel: fichSnap.data().nivel || 1,
          isPrimary: fichSnap.data().isPrimary ?? true
        });
      }
    }

    // Ordenar: primary primeiro, depois by nick
    fichasCarregadas.sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) return b.isPrimary - a.isPrimary;
      return a.nick.localeCompare(b.nick);
    });

    // Preencher select (aparece apenas se tem múltiplas fichas)
    const selectedFichaUID = localStorage.getItem("selectedFichaUID") || currentUID;
    selectFicha.innerHTML = fichasCarregadas.map(f =>
      `<option value="${f.uid}" ${f.uid === selectedFichaUID ? 'selected' : ''}>${f.nick} - ${f.cla} (Lv ${f.nivel}) ${f.isPrimary ? '⭐' : ''}</option>`
    ).join("");

    // Se só tem 1 ficha, desabilitar mas manter o combo visível
    if (fichasCarregadas.length <= 1) {
      selectFicha.disabled = true;
    } else {
      selectFicha.disabled = false;
    }

    // Listener para trocar de ficha
    selectFicha.removeEventListener("change", trocaFichaSemReload);
    selectFicha.addEventListener("change", trocaFichaSemReload);
  } catch (err) {

  }
}

function trocaFichaSemReload(e) {
  const novoUID = e.target.value;
  if (!novoUID) return;

  localStorage.setItem("selectedFichaUID", novoUID);
  window.location.reload();
}

/* =========================================================
   LEVEL UP — XP REAL + POPUP
   Verifica se jogador atingiu novo nível
   Se sim: ganha +2 pontos de árvore e +40 de atributo
   Usado em: onAuthStateChanged auth listener
========================================================= */
// Cálculo de XP necessário pra atingir um nível
// Usado em: checkLevelUp()
function xpTotalForLevel(level) {
  // progressão: 100, +200, +300, +400...
  // fórmula: 50 * level * (level - 1)
  return  100 * (level - 1) * level / 2;
}

// Detecta level up e distribui rewards (pontos árvore + atributo)
// Mostra popup com informações dos ganhos
async function checkLevelUp() {
  if (isLegacyFrozen()) return;
  if (userData.nivel >= progressionLevelCap(userData.nivel) || userData.xp < xpTotalForLevel(userData.nivel + 1)) return;
  const fichaRef = doc(db, "fichas", currentFichaUID);
  const progression = await runTransaction(db, async transaction => {
    const fresh = (await transaction.get(fichaRef)).data();
    if (!fresh || fresh.progressionStatus === "legacy_frozen") return null;
    const oldLevel = Number(fresh.nivel) || 1;
    const cap = progressionLevelCap(oldLevel);
    let nivel = oldLevel;
    while (nivel < cap && fresh.xp >= xpTotalForLevel(nivel + 1)) nivel++;
    const pontos = (Number(fresh.pontos) || 0) + (nivel - oldLevel) * 2;
    if (nivel > oldLevel) transaction.update(fichaRef, { nivel, pontos });
    return { oldLevel, nivel, pontos, xp: fresh.xp };
  });
  if (!progression) return;
  const { oldLevel, ...updated } = progression;
  Object.assign(userData, updated);
  if (updated.nivel > oldLevel) {
    const gainedLevels = updated.nivel - oldLevel;
    const gainedTreePoints = gainedLevels * 2; // ✅ 2 pontos por nível na árvore
    const gainedAttrPoints = gainedLevels * (userData.atributosBase ? pontosPorAvanco : 40);

    // Mensagem melhorada
    const message =
      `🎉 PARABÉNS! LEVEL UP!\n\n` +
      `📈 Nível: ${oldLevel} → ${userData.nivel}\n` +
      `⬆️ Subiu: ${gainedLevels} ${gainedLevels === 1 ? 'nível' : 'níveis'}\n\n` +
      `🌳 Pontos da Árvore: +${gainedTreePoints}\n` +
      `💪 Pontos de Atributo: +${gainedAttrPoints}`;

    alert(message);
  }
}

/* =========================================================
   POPUP LEVEL UP
========================================================= */
/*function showLevelUpPopup(oldLevel, newLevel, gainedPoints) {
  const popup = document.getElementById("levelUpPopup");
  if (!popup) return;

  popup.innerHTML = `
    <strong>LEVEL UP!</strong><br>
    ${oldLevel} → ${newLevel}<br>
    Pontos ganhos: +${gainedPoints}
  `;

  popup.classList.add("show");

  setTimeout(() => {
    popup.classList.remove("show");
  }, 3500);
}*/

// Mostra alerta de level up com detalhes
// Usado em: checkLevelUp()
function showLevelUpPopup(oldLevel, newLevel, gainedPoints) {
  alert(
    "LEVEL UP!\n\n" +
    "Nível: ${oldLevel} → ${newLevel}\n" +
    "Pontos ganhos: +${gainedPoints}"
  );
}

/* =========================================================
   REGRAS — FONTE ÚNICA DA VERDADE
   Valida se uma skill pode ser desbloqueada
   Suporta: skill level, player level, doujutsu, clan
   Usado em: makeCard(), levelUp()
========================================================= */
// Verifica todos os requisitos de uma skill
// Retorna { unlocked: bool, missing: [] }
function checkRequirements(skill, owned = skillsState, ficha = userData) {
  const userDoujutsus = Array.isArray(ficha.doujutsus) ? ficha.doujutsus : Array.isArray(ficha.doujutsu) ? ficha.doujutsu : typeof ficha.doujutsu === "string" ? [ficha.doujutsu] : [];

  // 🔹 NORMALIZA requires
  // - formato antigo vira [{ all: [...] }]
  // - formato novo permanece igual
  const raw = skill.requires;
  const groups = Array.isArray(raw) && raw.length
    ? raw.every(group => Array.isArray(group.all) && group.all.length)
      ? raw : raw.every(req => req && typeof req === "object" && !Array.isArray(req) && !("all" in req))
        ? [{ all: raw }] : []
    : [];
  if (!groups.length) return { unlocked: false, missing: [[{ label: "Requisitos não cadastrados", cur: "—", need: "Staff" }]] };

  let missing = [];

  // OR: basta UM grupo válido
  for (const group of groups) {
    let groupValid = true;
    let groupMissing = [];

    // AND dentro do grupo
    for (const req of group.all) {
      if (!req || typeof req !== "object" || Array.isArray(req)) {
        groupValid = false;
        groupMissing.push({ label: "Requisito inválido", cur: "—", need: "Staff" });
        continue;
      }
      const type = req.type ?? "skill";

      if (type === "skill") {
        const prerequisiteId = req.skillId ?? req.id;
        const sk = skills.find(s => s.id === prerequisiteId);
        const cur = Number(owned[prerequisiteId]?.level ?? owned[prerequisiteId]) || 0;
        const need = req.level ?? req.lvl ?? 1;
        if (cur < need) {
          groupValid = false;
          groupMissing.push({ label: sk?.name ?? prerequisiteId, cur, need });
        }
      }

      if (type === "playerLevel" && ficha.nivel < req.level) {
        groupValid = false;
        groupMissing.push({
          label: "Conta",
          cur: ficha.nivel,
          need: req.level
        });
      }

      if (type === "doujutsu" && !userDoujutsus.includes(req.value)) {
        groupValid = false;
        groupMissing.push({
          label: "Doujutsu",
          cur: "Nenhum",
          need: req.value
        });
      }

      if (type === "clan" && ficha.cla !== req.value) {
        groupValid = false;
        groupMissing.push({
          label: "Clã",
          cur: ficha.cla,
          need: req.value
        });
      }

      if (type === "element" && !ficha.elementos?.includes(req.value)) {
        groupValid = false;
        groupMissing.push({
          label: "Elemento",
          cur: ficha.elementos?.join(", ") ?? "Nenhum",
          need: req.value
        });
      }

      if (type === "jinchuriki" && ficha.biju !== req.value) {
        groupValid = false;
        groupMissing.push({
          label: "Bijuu",
          cur: ficha.biju ?? "Nenhum",
          need: req.value
        });
      }
      if (type === "region" && ficha.regiao !== req.value) {
        groupValid = false;
        groupMissing.push({ label: "Região", cur: ficha.regiao ?? "Nenhuma", need: req.value });
      }
      if (!["skill", "playerLevel", "doujutsu", "clan", "element", "jinchuriki", "region"].includes(type)) {
        groupValid = false;
        groupMissing.push({ label: `Requisito desconhecido: ${type}`, cur: "—", need: "Staff" });
      }
    }

    // ✅ se UM grupo passar → skill liberada
    if (groupValid) {
      return { unlocked: true, missing: [] };
    }

    // guarda o missing do grupo (para feedback)
    missing.push(groupMissing);
  }

  // ❌ nenhum grupo passou
  return { unlocked: false, missing };
}

function requirementLabel(req) {
  if (!req || typeof req !== "object") return "Requisito inválido";
  const type = req.type ?? "skill";
  if (type === "skill") {
    const prerequisiteId = req.skillId ?? req.id;
    const prerequisite = skills.find(candidate => candidate.id === prerequisiteId);
    return `${prerequisite?.name ?? prerequisiteId} ${req.level ?? req.lvl ?? 1}`;
  }
  if (type === "playerLevel") return `Nível ${req.level ?? 1}`;
  if (type === "clan") return `Clã ${req.value}`;
  if (type === "doujutsu") return `Dōjutsu ${req.value}`;
  if (type === "region") return `Região ${req.value}`;
  if (type === "element") return `Elemento ${req.value}`;
  return `${type}: ${req.value ?? req.level ?? "Staff"}`;
}

function compactRequirements(skill) {
  const raw = Array.isArray(skill.requires) ? skill.requires : [];
  if (!raw.length) return "Requisito não cadastrado";
  const groups = raw.every(group => Array.isArray(group?.all)) ? raw.map(group => group.all) : [raw];
  return groups.map(group => group.map(requirementLabel).join(" + ")).join(" ou ");
}

/* =========================================================
   PARSER DE NÍVEIS — EXTRAI DESCRIÇÕES E REQUISITOS
   Busca por padrão: "lvl 1 → descrição", "lvl 2 → descrição"
   Separa descrições dos requisitos (seção final do texto)

   Formato esperado:
   lvl 1 → Descrição aqui
   lvl 2 → Descrição aqui
   ...

   Requisitos:
   • Habilidade: X / Y
   • Nível: X / Y

   Retorna: { levels: [{level, desc}], requirements: [...]}
   Retorna: null se não encontrou formato padronizado
   Usado em: renderCarrossel()
========================================================= */
function parseSkillLevels(desc) {
  if (!desc) return null;

  const lines = desc.replace(/\\n/g, '\n').split('\n').map(l => l.trim()).filter(l => l);
  const levels = [];
  const summary = [];
  const rules = [];
  let requirements = [];

  let inRequirements = false;
  let inRules = false;

  for (const line of lines) {
    // Detectar início da seção de requisitos
    if (line.toLowerCase().startsWith('requisitos:')) {
      inRequirements = true;
      inRules = false;
      continue;
    }

    if (/^(regras|limites|regras fixas):/i.test(line)) {
      inRules = true;
      inRequirements = false;
      const inlineRule = line.replace(/^[^:]+:\s*/i, '').trim();
      if (inlineRule) rules.push(inlineRule);
      continue;
    }

    if (/^(descri[cç][aã]o|funcionamento):/i.test(line)) {
      inRules = false;
      inRequirements = false;
      const inlineSummary = line.replace(/^[^:]+:\s*/i, '').trim();
      if (inlineSummary) summary.push(inlineSummary);
      continue;
    }

    if (inRequirements) {
      // Capturar linhas que começam com • ou -
      if (line.startsWith('•') || line.startsWith('-')) {
        requirements.push(line.substring(1).trim());
      } else if (line && !line.toLowerCase().startsWith('lvl')) {
        // Capturar linhas soltas que são requisitos (sem • ou -)
        requirements.push(line);
      }
    } else if (inRules) {
      rules.push(line.replace(/^[•-]\s*/, '').trim());
    } else {
      // Procura por "lvl N →"
      const match = line.match(/^lvl\s+(\d+)\s*→\s*(.+)$/i);
      if (match) {
        levels.push({
          level: parseInt(match[1]),
          desc: match[2].trim()
        });
      } else {
        summary.push(line.replace(/^[•-]\s*/, '').trim());
      }
    }
  }

  // Retorna null se não encontrou formato padrão
  if (levels.length === 0) return null;

  return { levels, requirements, summary: summary.join(' '), rules };
}

/* =========================================================
   RENDERIZA CARROSSEL DE NÍVEIS
   Template HTML com setas ◄ ►, nível atual, descrição

   Features:
   - Setas navegáveis (prev/next)
   - Cores dinâmicas: verde (desbloqueado), vermelho (bloqueado)
   - Requisitos listados para nível específico
   - Data-attributes para event delegation funcionar

   Retorna: HTML string do carrossel
   Retorna: null se formato não-padronizado (fallback pro mega texto)
   Usado em: makeCard() quando skill.desc.includes("lvl 1 →")
========================================================= */
// O ID da árvore distingue habilidades com nomes iguais em ramos diferentes.
const WIKI_ARTICLE_BY_SKILL_ID = {
  distribuicao_selo_mao: "selos-de-mao",
  predicao_de_movimento: "predicao-movimento",
  visao_por_de_baixo_da_roupa: "visao-por-debaixo-da-roupa",
  leitura_sensorial_de_medio_alcance: "leitura-sensorial-medio-alcance",
  precisao_de_golpe_interno: "precisao-golpe-interno",
  fechamento_de_tenketsu_basico: "fechamento-tenketsu-basico",
  sequencia_de_impulso_palmadas: "sequencia-impulsos-palmadas",
  ambidestresia: "ambidestria",
  fechamento_de_tenketsu_intermediario: "fechamento-tenketsu-intermediario",
  dominio_katon: "dominio-katon",
  deteccao_de_micro_lesoes: "deteccao-microlesoes",
  dominio_doton: "dominio-doton",
  combustao_aprimorada: "combustao-aprimorada",
  impulso_de_chakra_direto: "impulso-chakra-direto",
  leitura_sensorial_de_baixo_alcance: "leitura-sensorial-baixo-alcance",
  atibuicao_caracteristica: "atribuicao-de-caracteristica",
  liberacao_de_chakra_por_tenketsu_extremo: "liberacao-tenketsu-extrema",
  leitura_de_chakra_basica: "leitura-chakra-basica-sharingan",
  treinamento_de_menssageiro: "treinamento-de-mensageiro",
  juken_avancado: "juuken-avancado",
  identificacao_de_pontos_de_chakra: "identificacao-pontos-chakra",
  contra_golpe_de_arremesso: "contra-golpe-de-arremesso",
  impulso_de_chakra_focal: "impulso-chakra-focal",
  injecao_de_chakra_a_distancia: "injecao-chakra-distancia",
  precisao_visual_byakugan: "precisao-visual-byakugan",
  liberacao_de_chakra_por_tenketsu: "liberacao-chakra-tenketsu",
  dominio_fuuton: "dominio-fuuton",
  visao_de_chakra_avancado: "visao-chakra-avancada-byakugan",
  percepcao_de_fluxo_intermediaria: "percepcao-fluxo-intermediaria-byakugan",
  fios_ativacao: "fios-ativacao",
  dispersores_fumaca: "dispersores-fumaca",
  preparacao_armadilhas: "preparacao-armadilhas"
};

const WIKI_SKILL_SLUGS = {
  "Moldar Chakra Basico": "moldar-chakra-basico",
  "Katon": "afinidade-katon",
  "Suiton": "afinidade-suiton",
  "Raiton": "afinidade-raiton",
  "Fuuton": "afinidade-fuuton",
  "Doton": "afinidade-doton",
  "Ativação Inicial": "ativacao-inicial-byakugan",
  "Percepção de Fluxo Básica": "percepcao-fluxo-basica-byakugan",
  "Percepção Aprimorada": "percepcao-aprimorada-sharingan",
  "Leitura de Vestígios Naturais": "leitura-vestigios-naturais"
};

function wikiSkillSlug(skill) {
  if (Object.hasOwn(WIKI_ARTICLE_BY_SKILL_ID, skill.id)) return WIKI_ARTICLE_BY_SKILL_ID[skill.id];
  if (Object.hasOwn(WIKI_SKILL_SLUGS, skill.name)) return WIKI_SKILL_SLUGS[skill.name];
  return String(skill.name || skill.id || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function wikiSkillLink(skill) {
  if (skill.reviewStatus !== "approved") return "";
  const wikiSlug = wikiSkillSlug(skill);
  return wikiSlug ? `<a class="skill-wiki-link" href="index.html#${encodeURIComponent(wikiSlug)}" target="_blank" rel="noopener">Ver na Wiki</a>` : "";
}

function renderCarrossel(skill, parsed) {
  const { levels, summary, rules } = parsed;
  const skillLevel = skill.level ?? 0;

  // Determinar cor do primeiro nível (baseado se skill foi desbloqueada)
  const isFirstLevelUnlocked = skillLevel >= 1;
  const descClass = isFirstLevelUnlocked ? 'unlocked' : 'locked';

  // Template inicial do carrossel (vai ser modificado por JS)
  let html = `
    ${summary ? `<div class="carousel-summary"><strong>Funcionamento:</strong> ${summary}</div>` : ''}
    <div class="tooltip-carousel" data-skill-id="${skill.id}" data-max-level="${levels.length}" data-current-level="1">
      <button type="button" class="carousel-btn prev" data-action="prev" aria-label="Estágio anterior" disabled>◄</button>
      <div class="carousel-content">
        <div class="carousel-level" data-level="1">Lvl <span class="level-num">1</span>/<span class="level-max">${levels.length}</span></div>
        <div class="carousel-desc ${descClass}" data-level="1">${levels[0]?.desc || ''}</div>
      </div>
      <button type="button" class="carousel-btn next" data-action="next" aria-label="Próximo estágio"${levels.length <= 1 ? " disabled" : ""}>►</button>
    </div>
    ${rules.length ? `
      <div class="carousel-rules">
        <strong>Regras fixas:</strong>
        ${rules.map(rule => `<div>• ${rule}</div>`).join('')}
      </div>
    ` : ''}
  `;

  html += wikiSkillLink(skill);

  return html;
}

/* =========================================================
   CARD DA SKILL — CRIA ELEMENTO VISUAL
   Valida requisitos, mostra nível, botão de ação
   Usado em: buildBranch(), renderNode()
========================================================= */
function makeCard(skill) {
  const el = document.createElement("div");
  el.className = "skill";

  const { unlocked, missing } = checkRequirements(skill);

  const iconName = skill.icon || "default";
  const iconIndex = Math.min(skill.level ?? 0, skill.max);
  const currentIcon = unlocked
    ? `assets/icons/${iconName}_${iconIndex}.png`
    : `assets/icons/${iconName}_locked.png`;

  const level = skill.level ?? 0;
  const status = skill.max === 0 ? "Guia"
    : !unlocked ? "Bloqueada"
    : level === skill.max ? "Dominada"
    : level > 0 ? "Aprendida" : "Disponível";
  if (!unlocked) el.classList.add("blocked");
  else if (level > 0) el.classList.add("active");
  if (status === "Dominada") el.classList.add("is-mastered");

  /* ========================= TOOLTIP — 3 TIPOS ========================= */

  const requirements = skill.max > 0 ? compactRequirements(skill) : "";
  const parsed = parseSkillLevels(skill.desc);
  const tooltipRequirements = skill.requires?.length ? requirements : parsed?.requirements.join(" · ") || requirements;
  let tooltipHTML = `<strong class="skill-tooltip-title">${skill.name}</strong>
    ${requirements ? `<div class="tooltip-requirements"><div class="req-title">Requisitos</div><div>${tooltipRequirements}</div></div>` : ""}`;

  // TIPO 1: SKILL GUIA (max = 0)
  if (skill.max === 0) {
    tooltipHTML += `
      <br><span class="badge-guide">🌳 Árvore Guia</span>
      <br><br><em>${skill.desc || 'Nenhuma descrição'}</em>
    `;
  }
  // TIPO 2: SKILL COMPRADA COM FORMATO PADRONIZADO
  else if (parsed) {
    tooltipHTML += `<small class="skill-tooltip-level">Nível atual ${level}/${skill.max}</small>`;
    tooltipHTML += renderCarrossel(skill, parsed);
  }
  // TIPO 3: SKILL NÃO-FORMATADA (em desenvolvimento)
  else {
    tooltipHTML += `
      <br><span class="${skill.reviewStatus === "approved" ? "badge-approved" : "badge-wip"}">${skill.reviewStatus === "approved" ? "✓ Aprovada" : "⚠️ Em Modificação"}</span>
      <br><small>Nível: ${skill.level ?? 0} / ${skill.max}</small>
      <br><br><small>${String(skill.desc || 'Sem descrição').replace(/\\n/g, '<br>')}</small>
      ${wikiSkillLink(skill)}
    `;
  }

  el.innerHTML = `
    <img src="${currentIcon}" alt="">
    <div class="skill-name">${skill.name}</div>
    ${skill.max > 0 ? `<div class="skill-card-requirement"><strong>Requisitos</strong> ${requirements}</div>` : ""}
    <div class="skill-status">${status}${skill.max > 0 ? ` · ${level}/${skill.max}` : ""}</div>
    <div class="tooltip">${tooltipHTML}</div>
  `;

  el.addEventListener("mouseenter", () => {
    const tooltip = el.querySelector(".tooltip");
    const viewport = document.getElementById("tree-viewport");
    if (!tooltip || !viewport) return;

    tooltip.classList.remove("tooltip-below");
    tooltip.style.setProperty("--tooltip-shift-x", "0px");

    requestAnimationFrame(() => {
      const viewportRect = viewport.getBoundingClientRect();
      let tooltipRect = tooltip.getBoundingClientRect();

      if (tooltipRect.top < viewportRect.top + 8) {
        tooltip.classList.add("tooltip-below");
        tooltipRect = tooltip.getBoundingClientRect();
      }

      let shiftX = 0;
      if (tooltipRect.left < viewportRect.left + 8) {
        shiftX = viewportRect.left + 8 - tooltipRect.left;
      } else if (tooltipRect.right > viewportRect.right - 8) {
        shiftX = viewportRect.right - 8 - tooltipRect.right;
      }
      tooltip.style.setProperty("--tooltip-shift-x", `${shiftX}px`);
    });
  });

  el.onclick = event => {
    if (event.target.closest(".tooltip")) return;
    if (!unlocked) return;
    if (skill.max === 0) return; // Impede clique em skills guia
    openConfirm(skill);
  };

  return el;
}

/* =========================================================
   BUILD TREE — RECURSIVO
   Monta a árvore de skills por parent->child
   Usado em: renderTreeByCategory()
========================================================= */
function buildBranch(parent) {
  const branch = document.createElement("div");
  branch.className = "branch";
  branch.appendChild(makeCard(parent));

  const kids = skills.filter(s => s.parent === parent.id);
  if (kids.length) {
    const row = document.createElement("div");
    row.className = "child-row";
    kids.forEach(k => row.appendChild(buildBranch(k)));
    branch.appendChild(row);
  }
  return branch;
}

/* =========================================================
   RENDER — ATUALIZA TELA INTEIRA
   Chamado após qualquer mudança (level up, skill upgrade, etc)
   Usado em: checkLevelUp(), levelUp(), onAuthStateChanged
========================================================= */
function render(focusSkillId = null) {

  // ===== TOPO =====
  // não usamos mais infoTopo; o header já mostra XP/Pontos e select
  const points = document.getElementById("points");
  if (points) {
    points.textContent =
      `Pontos Disponíveis: ${userData.pontos}${(() => { const clan = resumoReservas(skills, skillsState, userData); return clan ? ` · Pontos de clã: ${clan}` : ""; })()}`;
  }

  const playerLevel = document.getElementById("player-level");
  if (playerLevel) {
    playerLevel.textContent =
      `Nível ${userData.nivel}`;
  }

  // ===== XP / LEVEL =====
  const xpCurrent = xpToReachLevel(userData.nivel);
  const xpNext = xpToReachLevel(userData.nivel + 1);
  const atNormalLevelCap = userData.nivel === MAX_PLAYER_LEVEL;

  const progress = atNormalLevelCap
    ? 100
    : ((userData.xp - xpCurrent) / (xpNext - xpCurrent)) * 100;

  const xpBar = document.getElementById("xp-bar");
  if (xpBar) {
    xpBar.style.width =
      `${Math.min(Math.max(progress, 0), 100)}%`;
  }

  const playerOnlyXp = document.getElementById("playerOnlyXp");
  if (playerOnlyXp) {
    playerOnlyXp.textContent =
      atNormalLevelCap ? `XP: ${userData.xp} · Nível máximo` : `XP: ${userData.xp} / ${xpNext}`;
  }
  const playerOnlyPontos = document.getElementById("playerOnlyPontos");

  if (playerOnlyPontos) {
    playerOnlyPontos.textContent =
      `Pontos disponíveis: ${userData.pontos || 0}${(() => { const clan = resumoReservas(skills, skillsState, userData); return clan ? ` · Pontos de clã: ${clan}` : ""; })()}`;

  }
  const playerXp = document.getElementById("player-xp");
  if (playerXp) {
    playerXp.textContent =
      `${atNormalLevelCap ? `XP: ${userData.xp} · Nível máximo` : `XP: ${userData.xp} / ${xpNext}`} | Pontos de FICHA: ${100 + (userData.nivel - 1) * pontosPorAvanco}`;
  }

  // ===== ÁRVORE / CATEGORIAS =====
  const chart = document.getElementById("org-chart");
  if (chart) {
    chart.innerHTML = "";
    renderTreeByCategory(focusSkillId);
  }

}

/* =========================================================
   RENDER GRID POR CATEGORIA
   Filtra skills por categoria e mostra a árvore
   Doujutsu: só mostra se o usuário tem no userData.doujutsus
   Usado em: render(), event listeners de categoria
========================================================= */
function renderTreeByCategory(focusSkillId = null) {
  const viewport = document.getElementById("tree-viewport");

  lastScroll.left = viewport.scrollLeft;
  lastScroll.top = viewport.scrollTop;

  const chart = document.getElementById("org-chart");
  chart.innerHTML = "";

  // Verificar se é Doujutsu e filtrar apenas os que o usuário possui
  let catSkills = skills.filter(s => s.parent === currentCategory);

  if (currentCategory === "doujutsu") {
    const userDoujutsus = normalizeDoujutsus();
    if (userDoujutsus.length === 0) {
      chart.innerHTML = "<p class='empty'>Você não possui nenhum doujutsu cadastrado.</p>";
      return;
    }
    // Filtrar apenas os doujutsus que o usuário possui
    catSkills = catSkills.filter(s => userDoujutsus.includes(s.id));
  }

  if (!catSkills.length) {
    chart.innerHTML = "<p class='empty'>Nenhuma habilidade nesta categoria.</p>";
    return;
  }

  const map = {};
  skills.forEach(s => {
    s.children = [];
    map[s.id] = s;
  });


  skills.forEach(s => {
    if (s.parent && map[s.parent]) {
      map[s.parent].children.push(s);
    }
  });

  const container = document.createElement("div");
  container.className = "tree-container";

  const rootRow = document.createElement("div");
  rootRow.className = "tree-row"; // Nível raiz

  catSkills.forEach(root => {
    rootRow.appendChild(renderNode(map[root.id]));
  });

  container.appendChild(rootRow);
  chart.appendChild(container);

  // Mantém a posição atual ou centraliza o ramo que acabou de abrir.
  requestAnimationFrame(() => {
    if (focusSkillId) {
      // Aguarda o ramo novo participar do layout antes de calcular o foco.
      requestAnimationFrame(() => focusTreeNode(focusSkillId));
    } else {
      viewport.scrollLeft = lastScroll.left;
      viewport.scrollTop = lastScroll.top;
    }
  });
}

function focusTreeNode(skillId) {
  const viewport = document.getElementById("tree-viewport");
  const node = [...document.querySelectorAll(".tree-node")]
    .find(item => item.dataset.skillId === skillId);

  if (!viewport || !node) return;

  const viewportRect = viewport.getBoundingClientRect();
  const nodeRect = node.querySelector(":scope > .node-header")?.getBoundingClientRect();
  if (!nodeRect) return;

  viewport.scrollTo({
    left: viewport.scrollLeft + nodeRect.left - viewportRect.left
      - (viewport.clientWidth - nodeRect.width) / 2,
    top: viewport.scrollTop + nodeRect.top - viewportRect.top
      - (viewport.clientHeight - nodeRect.height) / 2,
    behavior: "smooth"
  });
}

/* =========================================================
   RENDER NODE RECURSIVO — COM EXPANSÃO
   Monta node com toggle (expandir/colapsar) por skill
   Usado em: renderTreeByCategory()
========================================================= */
function renderNode(skill) {
  const wrapper = document.createElement("div");
  wrapper.className = "tree-node";
  wrapper.dataset.skillId = skill.id;

  const header = document.createElement("div");
  header.className = "node-header";

  const card = makeCard(skill); // Usa makeCard() do oficial
  if (skill.id === highlightedSkillId) card.classList.add("skill-search-highlight");
  header.appendChild(card);

  let childrenBox = null;

  if (skill.children.length) {
    const toggle = document.createElement("button");
    toggle.className = "node-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", `Ramo de ${skill.name}`);
    toggle.setAttribute("aria-expanded", String(openNodes.has(skill.id)));
    toggle.textContent = "+";

    header.appendChild(toggle);

    childrenBox = document.createElement("div");
    childrenBox.className = "tree-children";

    const isOpen = openNodes.has(skill.id);
    if (!isOpen) childrenBox.classList.add("hidden");

    const row = document.createElement("div");
    row.className = "tree-row"; // Nível de filhos

    skill.children.forEach(child => {
      row.appendChild(renderNode(child));
    });

    childrenBox.appendChild(row);

    toggle.onclick = event => {
      event.stopPropagation();
      const isClosing = !childrenBox.classList.contains("hidden");
      if (isClosing) {
        childrenBox.classList.add("hidden");
        openNodes.delete(skill.id);
        toggle.textContent = "+";
        toggle.setAttribute("aria-expanded", "false");
      } else {
        // Accordion: mantém somente um ramo aberto por nível/pai.
        const siblings = skills.filter(item => item.parent === skill.parent);
        siblings.forEach(sibling => {
          if (sibling.id !== skill.id) openNodes.delete(sibling.id);
        });
        openNodes.add(skill.id);
        renderTreeByCategory(skill.id);
      }
    };

    toggle.textContent = openNodes.has(skill.id) ? "−" : "+";
  }

  wrapper.appendChild(header);
  if (childrenBox) wrapper.appendChild(childrenBox);

  return wrapper;
}

/* =========================================================
   LEVEL UP SKILL — INCREMENTA E SALVA
   Gasta 1 ponto, valida requisitos e max level
   Salva em Firebase e chama render() pra atualizar
   Usado em: closeConfirm() após confirmação do modal
========================================================= */
async function levelUp(id) {
  if (isLegacyFrozen()) {
    alert("Esta é uma ficha legado congelada e não pode comprar ou evoluir Skills.");
    return;
  }
  const sk = skills.find(s => s.id === id);
  if (!sk || sk.level >= sk.max) return;
  // Pontos de clã presos a uma árvore são usados antes dos pontos normais.
  const reserva = reservaPara(skills, skillsState, userData, sk);
  if (!reserva && userData.pontos <= 0) return;
  if (!checkRequirements(sk).unlocked) return;

  const fichaRef = doc(db, "fichas", currentFichaUID);
  const purchase = await runTransaction(db, async transaction => {
    const current = (await transaction.get(fichaRef)).data();
    if (!current || current.progressionStatus === "legacy_frozen") return null;
    const owned = current.skills ?? {};
    const currentStage = Number(owned[id]?.level ?? owned[id]) || 0;
    const balance = Number(current.pontos) || 0;
    if (currentStage !== sk.level || currentStage >= sk.max || (!reserva && balance < 1) || !checkRequirements(sk, owned, current).unlocked) return null;
    const gastos = { ...(current.pontosClaGastos ?? {}) };
    if (reserva) gastos[reserva.chave] = (Number(gastos[reserva.chave]) || 0) + 1;
    const updated = reserva
      ? { skills: { ...owned, [id]: currentStage + 1 }, pontosClaGastos: gastos }
      : { skills: { ...owned, [id]: currentStage + 1 }, pontos: balance - 1, skillPurchase: { id, nonce: crypto.randomUUID() } };
    transaction.update(fichaRef, updated);
    return updated;
  });
  if (!purchase) return;
  skillsState = purchase.skills;
  sk.level = purchase.skills[id];
  if (purchase.pontosClaGastos) userData.pontosClaGastos = purchase.pontosClaGastos;
  else userData.pontos = purchase.pontos;
  render();
}

let pendingSkillId = null;

// Abre modal de confirmação com detalhes da skill
// Salva ID temporário em pendingSkillId pra confirmação
// Usado em: makeCard() onclick
function openConfirm(skill) {
  pendingSkillId = skill.id;

  document.getElementById("modalTitle").textContent = skill.name;
  document.getElementById("modalText").innerHTML = `
  <strong>Você tem certeza?</strong><br><br>
  Ao confirmar, essa escolha será <b>PERMANENTE</b> e não poderá ser desfeita.<br><br>
  <hr>
  <b>${skill.name}</b><br>
  Nível atual: ${skill.level ?? 0}<br>
  Próximo nível: ${(skill.level ?? 0) + 1}<br>
  Custo: ${(() => { const reserva = reservaPara(skills, skillsState, userData, skill); return reserva ? `1 ponto de clã (${reserva.nome})` : "1 ponto"; })()}
`;

  document.getElementById("confirmModal").classList.remove("hidden");
}

// Fecha modal e limpa estado temporário
// Usado em: btnCancel onclick, após levelUp()
function closeConfirm() {
  pendingSkillId = null;
  document.getElementById("confirmModal").classList.add("hidden");
}

document.getElementById("btnConfirm").onclick = async (e) => {
  e.preventDefault();
  e.stopPropagation();
  if (!pendingSkillId) return;

  await levelUp(pendingSkillId);
  closeConfirm();
};

document.getElementById("btnCancel").onclick = closeConfirm;

/* =========================================================
   CARROSSEL DE NÍVEIS — EVENT DELEGATION
   Delegação de eventos para setas do carrossel
   Permite navegar entre níveis com setas ◄ ►
   Cores dinâmicas: verde (desbloqueado), vermelho (bloqueado)
   Usado em: Tooltip hover com renderCarrossel()
========================================================= */
document.addEventListener('click', (e) => {
  // Detectar cliques nas setas do carrossel
  const btn = e.target.closest('.carousel-btn');
  if (!btn) return;

  e.stopPropagation(); // Impede que clique no carrossel ative a compra da skill

  const carousel = btn.closest('.tooltip-carousel');
  if (!carousel) return;

  const skillId = carousel.dataset.skillId;
  const maxLevel = parseInt(carousel.dataset.maxLevel);
  let currentLevel = parseInt(carousel.dataset.currentLevel) || 1;
  const action = btn.dataset.action;

  // Navegação das setas
  if (action === 'prev' && currentLevel > 1) currentLevel--;
  if (action === 'next' && currentLevel < maxLevel) currentLevel++;

  // Atualizar dataset
  carousel.dataset.currentLevel = currentLevel;

  // Buscar a skill para pegar a descrição
  const skill = skills.find(s => s.id === skillId);
  if (!skill) return;

  const parsed = parseSkillLevels(skill.desc);
  if (!parsed) return;

  const levelData = parsed.levels.find(l => l.level === currentLevel);
  const userCurrentLevel = skill.level ?? 0;
  const isUnlocked = currentLevel <= userCurrentLevel;

  // Atualizar nível exibido
  carousel.querySelector('.level-num').textContent = currentLevel;

  // Atualizar descrição com cor
  const descElement = carousel.querySelector('.carousel-desc');
  if (descElement && levelData) {
    descElement.textContent = levelData.desc;
    descElement.className = `carousel-desc ${isUnlocked ? 'unlocked' : 'locked'}`;
  }

  // Atualizar estado dos botões
  btn.parentElement.querySelector('[data-action="prev"]').disabled = currentLevel <= 1;
  btn.parentElement.querySelector('[data-action="next"]').disabled = currentLevel >= maxLevel;
});

/* =========================================================
   CENTRALIZAÇÃO AUTOMÁTICA DA ÁRVORE
   Centra a viewport quando carrega e em resize
   Usado em: window load e resize events
========================================================= */
function centerTree() {
  const vp = document.getElementById("tree-viewport");
  const tree = document.getElementById("org-chart");

  if (!vp || !tree) return;

  const centerX = (tree.scrollWidth - vp.clientWidth) / 2;
  vp.scrollLeft = Math.max(0, centerX);
}

window.addEventListener("load", () => {
  setTimeout(centerTree, 100); // aguarda renderização
});

window.addEventListener("resize", centerTree);


/* =========================================================
  NAVEGAR NO SITE
========================================================= */
let isDragging = false;
let startX, startY, scrollLeft, scrollTop;

const viewport = document.getElementById("tree-viewport");

if (viewport) {

  viewport.addEventListener("mousedown", e => {
    // Botões, cards e selects continuam recebendo o clique normalmente.
    if (e.target.closest("button, .skill, select, a, input")) return;

    isDragging = true;
    viewport.classList.add("grabbing");

    startX = e.pageX;
    startY = e.pageY;
    scrollLeft = viewport.scrollLeft;
    scrollTop = viewport.scrollTop;

    e.preventDefault();
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
    viewport.classList.remove("grabbing");
  });

  viewport.addEventListener("mousemove", e => {
    if (!isDragging) return;

    e.preventDefault();

    const dx = e.pageX - startX;
    const dy = e.pageY - startY;

    viewport.scrollLeft = scrollLeft - dx;
    viewport.scrollTop = scrollTop - dy;
  });

  viewport.addEventListener("dragstart", e => e.preventDefault());

}

/* =========================================================
   CATEGORIAS
========================================================= */
/* function canAccessCategory(cat) {
  // Lógica do experimental: ex: para "doujutsu", checa se tem doujutsus
  if (cat === "doujutsu") return normalizeDoujutsus().length > 0;
  return true;
} */

  function canAccessCategory(cat) {
  return true;  // ← remove qualquer bloqueio por enquanto
}

document.querySelectorAll(".cat").forEach(btn => {
  btn.onclick = () => {
    const cat = btn.dataset.cat;
    if (!canAccessCategory(cat)) return;

    document.querySelectorAll(".cat").forEach(button => {
      button.classList.toggle("active", button === btn);
      button.setAttribute("aria-pressed", String(button === btn));
    });

    currentCategory = cat;
    viewport.scrollTo(0, 0);
    renderTreeByCategory();
  };
});

document.getElementById("btnPerfil")?.addEventListener("click", () => {
  window.open("perfil.html", "_self");
});

document.getElementById("btnLoja")?.addEventListener("click", () => {
  window.open("loja.html", "_self");
});

document.getElementById("btnInvocacoes")?.addEventListener("click", () => {
  window.open("invocacoes.html", "_self");
});

document.getElementById("btnAdmin")?.addEventListener("click", () => {
  window.open("admin.html", "_self");
});


async function loadLeaderboard() {
  try {
    const leaderboard = document.getElementById("leaderboard");
    if (!leaderboard) {

      return;
    }

    // Limpa a lista do Ranking
    leaderboard.innerHTML = "";

    const playersRef = collection(db, "players");
    const playersQuery = query(playersRef, orderBy("xp", "desc"), limit(10));
    const querySnapshot = await getDocs(playersQuery);

    let rank = 1;
    querySnapshot.forEach((doc) => {
      const player = doc.data();

      // Cria o item da lista com as informações do jogador
      const listItem = document.createElement("li");
      listItem.innerHTML = `
        <span>${rank}° ${player.nick || "Desconhecido"} - ${player.cla || "Sem clã"} ... ${player.xp || 0} XP</span>`;
      leaderboard.appendChild(listItem);

      rank++;
    });


  } catch (error) {

  }
}

// Faz o carregamento ao carregar a página
document.addEventListener("DOMContentLoaded", () => {

  loadLeaderboard();
});

document.getElementById("btnCollapseTree")?.addEventListener("click", () => {
  openNodes.clear();
  highlightedSkillId = null;
  skillSearchStatus.textContent = "";
  renderTreeByCategory();
});
