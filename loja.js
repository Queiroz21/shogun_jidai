// Loja dinâmica com ciclos de 48 horas.

import { auth, db, requireAuth, loadLinkedFichaIds } from "./oauth.js";
import {
  doc, getDoc, updateDoc, collection, getDocs, addDoc, serverTimestamp,
  query, where, limit, deleteDoc, runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { basicPrice, carouselMix, cyclePrice, itemReferencePrice, priceBand, staplePrices, stockCycle, stockCycleEnd, stockLimits } from "./economia-exploracao.js?v=carrossel2";
import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

requireAuth();

let currentUID = null;
let fichaACarregar = null; // UID da ficha selecionada (usada para múltiplas fichas)
let userData = {};
let itensDisponiveis = [];
let itensDoJogo = [];
let basics = [];
let carouselPool = [];
let consumablesById = new Map();
let itensCarrossel = [];
let displayedCycle = null;
let itemSelecionado = null;
let itemSelecionadoParaVenda = null;
let timerHandle = null;

// flag para prevenir múltiplas compras simultâneas
let comprando = false;
let vendendo = false;

// mercado peer-to-peer
let marketListings = [];
let myListings = [];

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
})[character]);

function safeImageUrl(value) {
  const url = String(value || "").trim();
  return /^(https?:\/\/|assets\/|data:image\/(?:png|jpeg|gif|webp);base64,)/i.test(url)
    ? escapeHTML(url)
    : "assets/icons/kuchiyose.png";
}

const storefrontRank = item => String(item.ranking || item.rank || "E").toUpperCase();
const lerJSON = url => fetch(url).then(response => {
  if (!response.ok) throw new Error(`Catálogo indisponível: ${url}`);
  return response.json();
});
// Básicos E e D (preço fixo em economia-exploracao.js) e itens de ofício que podem cair no carrossel.
const readCatalogs = Promise.all([lerJSON("data/craft.json?v=consumiveis3"), lerJSON("data/oficios.json?v=travessias1")]).then(([craft, oficios]) => {
  const staples = [];
  for (const item of craft.itens) {
    const rank = storefrontRank(item);  // água, farinha e argila não têm rank no catálogo: contam como E
    const price = staplePrices[rank]?.[item.id];
    if (price) staples.push({ id:`basico-${item.id}`, nome:item.nome, descricao:item.funcao || "", icone:item.loja?.icone,
      preco:price, ranking:rank, type:item.tipo === "consumivel" ? "Consumível" : "Material" });
  }
  for (const bento of oficios.bentos || []) {
    const price = staplePrices[bento.rank]?.bento;
    if (price) staples.push({ id:`basico-${bento.id}`, nome:bento.nome, descricao:bento.alcance || "",
      icone:`assets/itens/${bento.sprite || bento.id}.png`, preco:price, ranking:bento.rank, type:"Bento", regiao:bento.regiao });
  }
  const tipos = { armas:"Armas", armaduras:"Armaduras", pergaminhos:"Pergaminhos", pocoes:"Poção" };
  const pool = Object.entries(tipos).flatMap(([lista, type]) => (oficios[lista] || [])
    .filter(item => Object.hasOwn(carouselMix, item.rank))
    .map(item => ({ id:`oficio-${item.id}`, nome:item.nome, ranking:item.rank, type, regiao:item.regiao,
      icone:`assets/itens/${item.sprite || item.id}.png`,
      descricao:item.efeito || item.funcao || item.descricao || [item.tipo, item.atk && `ATK ${item.atk}`, item.slot, item.def && `DEF ${item.def}`].filter(Boolean).join(", ") })));
  const consumables = new Map([
    ...craft.itens.filter(item => item.tipo === "consumivel"),
    ...(oficios.bentos || []).map(bento => ({ ...bento, funcao:bento.alcance }))
  ].map(item => [item.id, item]));
  return { staples, pool, consumables };
}).catch(error => { console.warn(error); return { staples:[], pool:[], consumables:new Map() }; });
// Kunai, shuriken e bomba de fumaça comuns (rank E): sempre na prateleira básica. Lista em data/kit-inicial.json.
const readKitStaples = fetch("data/kit-inicial.json?v=travessias1").then(response => {
  if (!response.ok) throw new Error("Itens comuns indisponíveis.");
  return response.json();
}).then(data => (data.loja_basica || []).map(item => ({ ...item, id:`basico-${item.id}`, ranking:"E" })))
  .catch(error => { console.warn(error); return []; });

const quantidadeItem = item => item.quantidade == null ? 1 : (Number.isSafeInteger(item.quantidade) && item.quantidade > 0 ? item.quantidade : 0);
const disponivel = item => !item.vendido && !item.forSale && !item.consumido && quantidadeItem(item) > 0;
const nomeNormalizado = nome => String(nome || "").trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function valorMercado(item) {
  const catalog = [...itensDoJogo, ...basics];
  const id = item.catalogId || "";
  const nome = nomeNormalizado(item.nome || item.itemName);
  const match = catalog.find(i => id && (i.id === id || i.id === "basico-" + id))
    || catalog.find(i => nome && nomeNormalizado(i.nome) === nome);
  if (match && Number(match.preco) > 0) return storefrontRank(match) === "E" ? basicPrice(Number(match.preco)) : Number(match.preco);
  const saved = Number(item.marketPrice || item.preco);
  return saved > 0 ? saved : itemReferencePrice(String(item.ranking || item.rank || "").toUpperCase());
}
const precoValido = n => Number.isSafeInteger(n) && n > 0;
const quantidadeValida = (n, max) => Number.isSafeInteger(n) && n > 0 && n <= max;
const estoqueDoItem = item => (userData.inventario || []).filter(i => i.nome === item.nome && disponivel(i));
const unidadesDoAnuncio = l => Number(l.quantidade ?? 1);
function atualizarTotalCompra() {
  const listing = itemSelecionado;
  if (!listing?.sellerId) return;
  const qty = Number(document.getElementById("qtyCompra").value);
  const total = qty * Number(listing.precoVenda);
  document.getElementById("modalItemPrice").innerHTML = quantidadeValida(qty, unidadesDoAnuncio(listing)) && precoValido(total)
    ? "Total: " + precoHTML(total) : "Quantidade ou preço inválido";
}

/* =========================================================
   LISTEN DE AUTH - INICIALIZAR
========================================================= */
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }
  currentUID = user.uid;

  // Verificar se há ficha selecionada em localStorage (para múltiplas fichas)
  const selectedFichaUID = localStorage.getItem("selectedFichaUID");
  const linkedFichaIds = await loadLinkedFichaIds(currentUID);
  fichaACarregar = selectedFichaUID && linkedFichaIds.includes(selectedFichaUID) ? selectedFichaUID : currentUID;
  if (selectedFichaUID && selectedFichaUID !== fichaACarregar) localStorage.setItem("selectedFichaUID", fichaACarregar);

  // Setup navegação
  const btnPerfil = document.getElementById("btnPerfil");
  const btnInvocacoes = document.getElementById("btnInvocacoes");
  const btnHabilidades = document.getElementById("btnHabilidades");
  const btnAdmin = document.getElementById("btnAdmin");

  if (btnPerfil) btnPerfil.addEventListener("click", () => window.location.href = "perfil.html");
  if (btnInvocacoes) btnInvocacoes.addEventListener("click", () => window.location.href = "invocacoes.html");
  if (btnHabilidades) btnHabilidades.addEventListener("click", () => window.location.href = "arvore_habilidade.html");
  if (btnAdmin) btnAdmin.addEventListener("click", () => window.location.href = "admin.html");

  // Carregar fichas disponíveis e popular dropdown
  await carregarFichasDisponiveisLoja();

  // Verificar admin
  const principalSnap = await getDoc(doc(db, "fichas", currentUID));
  const principalData = principalSnap.data() ?? {};
  if (principalData.admin) {
    const btnAdminEl = document.getElementById("btnAdmin");
    if (btnAdminEl) {
      btnAdminEl.style.display = "block";
    }
  }

  await carregarDados();
  atualizarDisplay();
  iniciarTimer();
});

/* =========================================================
   MÚLTIPLAS FICHAS - CARREGAR E TROCAR (Loja)
========================================================= */
async function carregarFichasDisponiveisLoja() {
  try {
    const selectFicha = document.getElementById("selectFicha");
    if (!selectFicha) return;

    // Buscar linked accounts do UID autenticado
    let fichasUIDs = await loadLinkedFichaIds(currentUID);
    // evitar duplicatas caso o documento contenha o mesmo uid mais de uma vez
    if (Array.isArray(fichasUIDs)) {
      fichasUIDs = Array.from(new Set(fichasUIDs));
    }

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
    selectFicha.removeEventListener("change", trocaFichaSemReloadLoja);
    selectFicha.addEventListener("change", trocaFichaSemReloadLoja);
  } catch (err) {

  }
}

async function trocaFichaSemReloadLoja(e) {
  const novoUID = e.target.value;
  if (!novoUID) return;

  localStorage.setItem("selectedFichaUID", novoUID);
  fichaACarregar = novoUID; // Atualizar variável global

  await carregarDados();
  atualizarDisplay();
  iniciarTimer();
}

/* =========================================================
   CARREGAR DADOS INICIAIS
========================================================= */
async function carregarDados() {
  try {
    // Carregar ficha do jogador (ficha selecionada ou atual)
    const fichRef = doc(db, "fichas", fichaACarregar);
    const fichSnap = await getDoc(fichRef);
    if (fichSnap.exists()) {
      userData = fichSnap.data();

    } else {

    }

    // Carregar itens da loja (game_data/loja_v1)
    const lojaRef = doc(db, "game_data", "loja_v1");
    const lojaSnap = await getDoc(lojaRef);
    if (lojaSnap.exists()) {
      const lojaData = lojaSnap.data();

      itensDoJogo = lojaData.itens || [];

    } else {

      itensDoJogo = [];
    }
    const catalogs = await readCatalogs;
    basics = [...catalogs.staples, ...await readKitStaples];
    carouselPool = catalogs.pool;
    consumablesById = catalogs.consumables;

    // Carregar inventário do jogador
    await carregarInventarioJogador();

    // Carregar anúncios de mercado (p2p)
    await carregarMarketListings();

    // Determinar quais itens mostrar (sorteio ou tudo)
    await atualizarItensDisponiveis();

  } catch (err) {

  }
}

/* =========================================================
   CARREGAR INVENTÁRIO DO JOGADOR
========================================================= */
async function carregarInventarioJogador() {
  try {
    const invRef = collection(db, "player_inventory", fichaACarregar, "items");
    const invSnap = await getDocs(invRef);
    userData.inventario = [];
    invSnap.forEach(doc => {
      const item = { id:doc.id, ...doc.data() };
      const catalogId = String(item.catalogId || "").replace(/^(basico-|oficio-)/, "");
      const current = consumablesById.get(catalogId) || [...consumablesById.values()].find(entry => nomeNormalizado(entry.nome) === nomeNormalizado(item.nome));
      userData.inventario.push(current ? { ...item, descricao:current.funcao } : item);
    });
  } catch (err) {

    userData.inventario = [];
  }
}

/* =========================================================
   ATUALIZAR ITENS DISPONÍVEIS (SORTEIO OU TUDO)
========================================================= */
async function atualizarItensDisponiveis() {
  const cycle = stockCycle();
  const score = item => {
    const text = `${item.id || item.nome || "item"}:${cycle}`;
    let hash = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  };
  const sold = await getDocs(collection(db, "store_stock", String(cycle), "items"));
  const counts = new Map(sold.docs.map(record => [record.id, record.data().sold]));
  const withStock = item => {
    const total = stockLimits[storefrontRank(item)];
    return { ...item, cycle, total, remaining:Math.max(0, total - (counts.get(item.id) ?? 0)) };
  };
  const seen = new Set();
  itensDisponiveis = [...basics, ...itensDoJogo.filter(item => ["E", "D"].includes(storefrontRank(item)))]
    .filter(item => {
      const key = String(item.nome ?? "").trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
      if (!item.id || !key || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(item => {
      const [min, max] = priceBand(storefrontRank(item));
      return withStock({ ...item, preco:Math.min(max, Math.max(min, Math.round(Number(item.preco) || min))) });
    });
  itensCarrossel = Object.entries(carouselMix).flatMap(([rank, amount]) => [...itensDoJogo, ...carouselPool]
    .filter(item => item.id && storefrontRank(item) === rank)
    .sort((a, b) => score(a) - score(b)).slice(0, amount)
    .map(item => withStock({ ...item, preco:cyclePrice(rank, `${item.id}:${cycle}`) })));
  displayedCycle = cycle;
}

/* =========================================================
   PRÓXIMO CICLO DE ESTOQUE
========================================================= */
function iniciarTimer() {
  if (timerHandle) clearTimeout(timerHandle);
  const atualizarTimer = async () => {
    const now = Date.now(), cycle = stockCycle(now), remaining = stockCycleEnd(cycle) - now;
    const dias = Math.floor(remaining / 86400000);
    const horas = Math.floor(remaining / 3600000 % 24);
    const minutos = Math.floor(remaining / 60000 % 60);
    document.getElementById("nextSorteio").textContent = `${dias}d ${horas}h ${minutos}m`;
    try {
      if (displayedCycle !== cycle) {
        await atualizarItensDisponiveis();
        atualizarDisplay();
      }
    } catch (error) {
      console.error(error);
    } finally {
      timerHandle = setTimeout(atualizarTimer, Math.min(30000, remaining));
    }
  };

  atualizarTimer();
}

/* =========================================================
   helpers de mercado peer-to-peer
========================================================= */

async function carregarMarketListings() {
  try {
    const q = query(collection(db, "market_listings"), where("status", "==", "active"), limit(100));
    const snap = await getDocs(q);
    marketListings = [];
    snap.forEach(d => marketListings.push({ id: d.id, ...d.data() }));
    // ordena por mais recente
    marketListings.sort((a,b) => (b.dateListed?.toDate?.() || new Date()) - (a.dateListed?.toDate?.() || new Date()));
    myListings = marketListings.filter(l => l.sellerId === fichaACarregar);
  } catch (err) {

    marketListings = [];
    myListings = [];
  }
}


/* ---------- cartões da loja (visual em loja.css) */
function iconeHTML(src, nome) {
  return src ? `<img src="${safeImageUrl(src)}" alt="${escapeHTML(nome)}" loading="lazy">` : "📦";
}
function precoHTML(n) {
  return `<span class="item-price"><i class="koban" aria-hidden="true"></i>${Number(n || 0).toLocaleString("pt-BR")}<small>ryous</small></span>`;
}
function rankSeloHTML(rank) {
  const r = String(rank || "").trim().toUpperCase();
  return /^(E|D|C|B|A|S|SS)$/.test(r) ? `<span class="item-rank r-${r}" title="Rank ${r}">${r}</span>` : "";
}
function limiteHTML(item) {
  if (item.remaining == null) return "";
  const pct = Math.round(100 * item.remaining / item.total);
  return `<span class="estoque-barra" style="--resta:${pct}%" aria-hidden="true"></span>Restam ${item.remaining} de ${item.total}`;
}
function cartaoHTML({ tipo, nome, icone, rank, qtd, desc, meta, preco, status, botao }) {
  return `
      <article class="item-card" data-type="${escapeHTML(tipo || 'Outros')}" data-nome="${escapeHTML((nome || '').toLowerCase())}">
        ${qtd > 1 ? `<span class="item-qty">×${Number(qtd)}</span>` : ''}
        <div class="item-icon">${iconeHTML(icone, nome)}${rankSeloHTML(rank)}</div>
        <h3 class="item-name">${escapeHTML(nome)}</h3>
        <p class="item-type">${escapeHTML(tipo || 'Sem tipo')}</p>
        ${desc ? `<p class="item-desc">${escapeHTML(desc)}</p>` : ''}
        ${meta ? `<p class="item-meta">${meta}</p>` : ''}
        <div class="item-foot">${preco !== undefined ? precoHTML(preco) : `<span class="item-status">${status || ''}</span>`}${botao}</div>
      </article>`;
}

function renderMarketListings() {
  const container = document.getElementById("mercadoItens");
  if (!container) return;
  if (marketListings.length === 0) {
    container.innerHTML = '<div class="empty-state">Nenhum anúncio no momento</div>';
    return;
  }
  container.innerHTML = marketListings.map(l => cartaoHTML({
    tipo: l.type, nome: l.itemName, icone: l.icone, qtd: l.quantidade, rank: l.ranking, desc: l.descricao,
    meta: `Vendido por ${escapeHTML(l.sellerNick || l.sellerId)}<br>Valor de mercado/un.: ${valorMercado(l) ?? "?"} ryous<br>Preço por unidade`,
    preco: l.precoVenda,
    botao: `<button class="item-btn" onclick="abrirModalCompra('${escapeHTML(l.id)}','listing')">Comprar</button>`
  })).join("");
}

function renderMyListings() {
  const container = document.getElementById("meusAnuncios");
  if (!container) return;
  if (myListings.length === 0) {
    container.innerHTML = '<div class="empty-state">Você não publicou nenhum anúncio</div>';
    return;
  }
  container.innerHTML = myListings.map(l => cartaoHTML({
    tipo: l.type, nome: l.itemName, icone: l.icone, qtd: l.quantidade, rank: l.ranking, desc: l.descricao,
    meta: (l.status === "active" ? "Anúncio ativo" : "Vendido") + "<br>Preço por unidade",
    preco: l.precoVenda,
    botao: `<button class="item-btn secundario" onclick="retirarListing('${escapeHTML(l.id)}')">Retirar</button>`
  })).join("");
}

/* =========================================================
   ATUALIZAR DISPLAY (UI)
========================================================= */
function atualizarDisplay() {
  // header exibe XP/Pontos e select, não usamos infoTopo mais

  // Atualizar header-left (XP e Pontos)
  const playerXpElement = document.getElementById("playerOnlyXp");
  const playerPontosElement = document.getElementById("playerOnlyPontos");

  if (playerXpElement && userData.xp !== undefined) {
    const xpMax = 100 * userData.nivel * (userData.nivel + 1) / 2;
    playerXpElement.textContent = `XP: ${userData.xp} / ${xpMax}`;
  }
  if (playerPontosElement) {
    playerPontosElement.textContent = `Pontos: ${userData.pontos || 0}`;
  }

  // Atualizar Ryous do player
  document.getElementById("playerRyous").textContent = userData.ryous || 0;

  // Renderizar loja geral
  const lojaGeralDiv = document.getElementById("lojaGeralItens");
  if (!lojaGeralDiv) {

    return;
  }



  const cartaoLoja = item => cartaoHTML({
    tipo: item.type, nome: item.nome, icone: item.icone, rank: item.ranking || item.rank, preco: item.preco,
    desc: item.descricao, meta: limiteHTML(item),
    botao: item.remaining === 0 ? '<button class="item-btn" disabled>Esgotado</button>'
      : `<button class="item-btn" onclick="abrirModalCompra('${escapeHTML(item.id)}')">Comprar</button>`
  });
  lojaGeralDiv.innerHTML = itensDisponiveis.length
    ? itensDisponiveis.map(cartaoLoja).join("")
    : '<div class="empty-state">O mercador ainda não recebeu os básicos neste ciclo.</div>';
  const carrossel = document.getElementById("carrosselItens");
  if (carrossel) carrossel.innerHTML = itensCarrossel.length
    ? itensCarrossel.map(cartaoLoja).join("")
    : '<div class="empty-state">O carrossel deste ciclo ainda está vazio.</div>';

  // também renderiza marketplace e meus anúncios
  renderMarketListings();
  renderMyListings();

  // Renderizar inventário do player
  const inventDiv = document.getElementById("meuInventario");
  if (!inventDiv) {

    return;
  }

  // filtra inventário para excluir items vendidos ou já listados
  const availableItems = (userData.inventario || []).filter(disponivel);

  // agrupa items com mesmo nome e soma quantidade
  const groupedItems = {};
  availableItems.forEach(item => {
    const key = item.nome;
    if (!groupedItems[key]) {
      groupedItems[key] = {
        ...item,
        quantidade: quantidadeItem(item),
        allIds: [item.id]
      };
    } else {
      groupedItems[key].quantidade += quantidadeItem(item);
      groupedItems[key].allIds.push(item.id);
    }
  });

  if (Object.keys(groupedItems).length === 0) {
    inventDiv.innerHTML = '<div class="empty-state">Você não tem itens para vender</div>';
  } else {
    inventDiv.innerHTML = Object.values(groupedItems).map(item => cartaoHTML({
      tipo: item.type, nome: item.nome, icone: item.icone, rank: item.ranking || item.rank, qtd: item.quantidade,
      status: item.quantidade > 1 ? `${item.quantidade} na bolsa` : '1 na bolsa',
      botao: `<button class="item-btn" onclick="abrirModalVenda('${escapeHTML(item.allIds[0])}', ${Number(item.quantidade)})">Vender</button>`
    })).join("");
  }
}

/* =========================================================
   ABRIR MODAL COMPRA
========================================================= */
window.abrirModalCompra = function(itemId, type = 'store') {
  document.getElementById('compraQuantidade').hidden = type !== 'listing';
  if (type === 'listing') {
    itemSelecionado = marketListings.find(l => l.id === itemId);
    if (!itemSelecionado) return;
    document.getElementById("modalItemImg").src = itemSelecionado.icone || "assets/icons/kuchiyose.png";
    document.getElementById("modalItemName").textContent = itemSelecionado.itemName;

    // mostrar quantidade se há múltiplos itens
    let quantityLabel = '';
    if (itemSelecionado.quantidade && itemSelecionado.quantidade > 1) {
      quantityLabel = ` <span style="color: #0f8; font-size: 12px;">(×${itemSelecionado.quantidade})</span>`;
    }
    document.getElementById("modalItemName").textContent = `${itemSelecionado.itemName}${itemSelecionado.quantidade > 1 ? ` (×${Number(itemSelecionado.quantidade)})` : ""}`;

    document.getElementById("modalItemDesc").textContent = itemSelecionado.descricao || "Sem descrição";
    const qty = document.getElementById("qtyCompra");
    qty.max = unidadesDoAnuncio(itemSelecionado);
    qty.value = 1;
    document.getElementById("qtyCompraLabel").textContent = `Quantidade (até ${qty.max}) · ${itemSelecionado.precoVenda} ryous/un.`;
    atualizarTotalCompra();
  } else {
    itemSelecionado = [...itensDisponiveis, ...itensCarrossel].find(i => i.id === itemId);
    if (!itemSelecionado) return;
    document.getElementById("modalItemImg").src = itemSelecionado.icone || "assets/icons/kuchiyose.png";
    document.getElementById("modalItemName").textContent = itemSelecionado.nome;
    document.getElementById("modalItemName").textContent = itemSelecionado.nome;
    document.getElementById("modalItemDesc").textContent = itemSelecionado.descricao || "Sem descrição";
    document.getElementById("modalItemPrice").innerHTML = precoHTML(itemSelecionado.preco);
  }

  document.getElementById("modalCompra").classList.add("show");
};

/* =========================================================
   CONFIRMAR COMPRA
========================================================= */
window.confirmarCompra = async function() {
  if (!itemSelecionado) return;

  // prevenir múltiplos cliques
  if (comprando) {

    return;
  }

  comprando = true;

  const ryousAtuais = userData.ryous || 0;

  // determine se é um listing de jogador ou item da loja
  const isListing = !!itemSelecionado.sellerId;
  const quantidade = isListing ? Number(document.getElementById("qtyCompra").value) : 1;
  const preco = isListing ? Number(itemSelecionado.precoVenda) * quantidade : itemSelecionado.preco;
  if (isListing && (!quantidadeValida(quantidade, unidadesDoAnuncio(itemSelecionado)) || !precoValido(preco) || !precoValido(Number(itemSelecionado.precoVenda)))) {
    alert("Quantidade ou preço inválido.");
    comprando = false;
    return;
  }

  if (isListing && ryousAtuais < preco) {
    alert("❌ Você não tem Ryous suficientes!");
    comprando = false;
    return;
  }

  // validar que não está comprando seu próprio item

  if (isListing && itemSelecionado.sellerId === fichaACarregar) {
    alert("❌ Você não pode comprar seu próprio anúncio!");
    comprando = false;
    return;
  }

  try {
    if (!isListing) {
      const selected = itemSelecionado;
      const cycle = stockCycle();
      if (selected.cycle !== cycle) throw new Error("O estoque foi renovado. Abra o item novamente.");
      if (!Number.isInteger(preco) || preco < 0) throw new Error("Preço inválido.");
      const ficha = doc(db, "fichas", fichaACarregar);
      const owned = doc(collection(db, "player_inventory", fichaACarregar, "items"));
      const rank = storefrontRank(selected);
      const total = stockLimits[rank];
      if (!total) throw new Error("Este item não está à venda na loja.");
      const balance = doc(db, "store_stock", String(cycle), "items", selected.id);
      await runTransaction(db, async transaction => {
        const player = await transaction.get(ficha);
        const stock = await transaction.get(balance);
        const available = player.data()?.ryous ?? 0;
        const sold = stock.data()?.sold ?? 0;
        if (!player.exists() || available < preco) throw new Error("Você não tem Ryous suficientes.");
        if (sold >= total) throw new Error("Este item esgotou no ciclo atual.");
        transaction.update(ficha, { ryous:available - preco });
        transaction.set(balance, { sold:sold + 1, fichaId:ficha.id, purchaseId:owned.id, price:preco });
        transaction.set(owned, { nome:selected.nome, descricao:selected.descricao || "", icone:selected.icone || "",
          preco, ranking:rank, regiao:selected.regiao || "Geral", type:selected.type || "",
          catalogId:selected.id, adquiridoEm:serverTimestamp() });
      });
    } else {
      const listing = itemSelecionado;
      const buyerId = fichaACarregar;
      const listingRef = doc(db, "market_listings", listing.id);
      const buyerRef = doc(db, "fichas", buyerId);
      const txRef = doc(collection(db, "market_transactions"));
      await runTransaction(db, async transaction => {
        const [listingSnap, buyerSnap] = await Promise.all([transaction.get(listingRef), transaction.get(buyerRef)]);
        const fresh = listingSnap.data();
        const buyer = buyerSnap.data();
        if (!fresh || fresh.status !== "active" || fresh.sellerId === buyerId ||
            !quantidadeValida(quantidade, unidadesDoAnuncio(fresh)) || fresh.precoVenda !== listing.precoVenda) {
          throw new Error("O anúncio mudou ou não tem mais essa quantidade. Abra novamente.");
        }
        const saldo = Number(buyer?.ryous || 0);
        if (saldo < preco) throw new Error("Você não tem Ryous suficientes.");
        transaction.update(buyerRef, { ryous: saldo - preco });
        transaction.set(txRef, {
          listingId: listing.id, sellerId: fresh.sellerId, sellerNick: fresh.sellerNick || "Vendedor",
          buyerId, buyerNick: buyer.nick || buyer.nome || "Comprador",
          itemName: fresh.itemName, itemIcon: fresh.icone || "", price: preco,
          unitPrice: fresh.precoVenda, marketPrice: valorMercado(fresh) ?? 0,
          quantidade, inventoryItemIds: fresh.inventoryItemIds || [],
          description: fresh.descricao || "", ranking: fresh.ranking || "", regiao: fresh.regiao || "Geral",
          status: "pending", createdAt: serverTimestamp()
        });
        transaction.update(listingRef, { status: "pending", pendingBuyer: buyerId, pendingTransaction: txRef.id });
      });

      alert(`🚨 Pedido enviado! Aguarde aprovação do administrador.\n\nOs ${preco} Ryous foram debitados e serão devolvidos se a compra for rejeitada.`);

      // recarrega inventário/market
      await carregarDados();
      atualizarDisplay();
      fecharModal("modalCompra");
      comprando = false;
      return;
    }

    await carregarDados();
    fecharModal("modalCompra");
    atualizarDisplay();

    alert(`✅ Item "${itemSelecionado.nome}" comprado com sucesso!`);
    comprando = false;
  } catch (err) {

    // recarregar caso algo tenha sido parcialmente modificado
    await carregarDados();
    atualizarDisplay();

    // detectar bloqueio de requisição pelo cliente (extensão/adblock)
    const msg = (err.message || "").toString();
    if (msg.includes('ERR_BLOCKED_BY_CLIENT')) {
      alert("❌ Requisição bloqueada pelo navegador (ex: adblock ou extensão).\nPor favor, desative extensões de bloqueio ou tente em outra janela/sem extensões e tente de novo.");
      comprando = false;
      return;
    }

    if (err.code === 'permission-denied') {
      alert("❌ Permissão negada durante a compra. Nenhum Ryous foi debitado.");
    } else {
      alert("❌ Erro ao comprar item: " + msg);
    }
    comprando = false;
  }
};

/* =========================================================
   ABRIR MODAL VENDA
========================================================= */
window.abrirModalVenda = function(itemId, maxQuantidade = 1) {
  itemSelecionadoParaVenda = userData.inventario.find(i => i.id === itemId && disponivel(i));
  if (!itemSelecionadoParaVenda) return;

  document.getElementById('modalVendItemImg').src = itemSelecionadoParaVenda.icone || 'assets/icons/kuchiyose.png';
  document.getElementById('modalVendItemName').textContent = itemSelecionadoParaVenda.nome;
  document.getElementById('modalVendItemDesc').textContent = itemSelecionadoParaVenda.descricao || 'Sem descrição';
  const referencia = valorMercado(itemSelecionadoParaVenda);
  document.getElementById('precoVenda').value = referencia ? Math.floor(referencia * 0.7) : '';
  document.getElementById('valorMercado').value = referencia ?? '?';
  maxQuantidade = estoqueDoItem(itemSelecionadoParaVenda).reduce((sum, item) => sum + quantidadeItem(item), 0);
  document.getElementById('descricaoVenda').value = '';

  // configurar selector de quantidade
  const qtyInput = document.getElementById('qtyVenda');
  if (qtyInput) {
    qtyInput.max = maxQuantidade;
    qtyInput.value = 1;
    const qtyLabel = document.getElementById('qtyVendaLabel');
    if (qtyLabel) qtyLabel.textContent = `Quantidade (até ${maxQuantidade})`;
  }

  atualizarTotalVenda();
  document.getElementById("modalVenda").classList.add("show");
};

/* =========================================================
   CONFIRMAR VENDA
========================================================= */
window.confirmarVenda = async function() {
  if (!itemSelecionadoParaVenda || vendendo) return;
  const selected = itemSelecionadoParaVenda;
  const sellerId = fichaACarregar;
  const precoVenda = Number(document.getElementById("precoVenda").value);
  const descricao = document.getElementById("descricaoVenda").value || "";
  const quantidade = Number(document.getElementById("qtyVenda").value);
  const candidates = estoqueDoItem(selected);
  const max = candidates.reduce((sum, item) => sum + quantidadeItem(item), 0);
  if (!quantidadeValida(quantidade, max)) {
    alert(`Quantidade inválida. Você tem ${max} unidades disponíveis.`);
    return;
  }
  if (!precoValido(precoVenda) || !precoValido(precoVenda * quantidade)) {
    alert("Digite um preço unitário inteiro e positivo.");
    return;
  }
  vendendo = true;
  try {
    const listingRef = doc(collection(db, "market_listings"));
    const inventory = collection(db, "player_inventory", sellerId, "items");
    await runTransaction(db, async transaction => {
      const snaps = await Promise.all(candidates.map(item => transaction.get(doc(inventory, item.id))));
      const fresh = snaps.filter(snap => snap.exists() && snap.data().nome === selected.nome && disponivel(snap.data()));
      const total = fresh.reduce((sum, snap) => sum + quantidadeItem(snap.data()), 0);
      if (total < quantidade) throw new Error(`Você tem apenas ${total} unidades disponíveis.`);
      const inventoryItemIds = [];
      const inventoryQuantities = {};
      let remaining = quantidade;
      for (const snap of fresh) {
        if (!remaining) break;
        const item = snap.data();
        const stock = quantidadeItem(item);
        const count = Math.min(stock, remaining);
        const reserved = count === stock ? snap.ref : doc(inventory);
        if (count < stock) {
          transaction.update(snap.ref, { quantidade: stock - count });
          transaction.set(reserved, { ...item, quantidade: count, listingId: listingRef.id, forSale: true });
        } else {
          transaction.update(reserved, { listingId: listingRef.id, forSale: true });
        }
        inventoryItemIds.push(reserved.id);
        inventoryQuantities[reserved.id] = count;
        remaining -= count;
      }
      transaction.set(listingRef, {
        sellerId, sellerNick: userData.nick || userData.nome || "", itemName: selected.nome,
        icone: selected.icone || "", ranking: selected.ranking || selected.rank || "", type: selected.type || "",
        catalogId: selected.catalogId || "", marketPrice: valorMercado(selected) ?? 0,
        precoVenda, descricao, quantidade, inventoryItemIds, inventoryQuantities,
        status: "active", dateListed: serverTimestamp()
      });
    });
    fecharModal("modalVenda");
    await carregarDados();
    atualizarDisplay();
    alert(`${quantidade} unidade(s) de "${selected.nome}" anunciada(s)!`);
  } catch (err) {
    alert("Erro ao listar item: " + err.message);
  } finally {
    vendendo = false;
  }
};

function atualizarTotalVenda() {
  const qty = document.getElementById("qtyVenda");
  const preco = Number(document.getElementById("precoVenda").value);
  const total = preco * Number(qty.value);
  document.getElementById("totalVenda").textContent = quantidadeValida(Number(qty.value), Number(qty.max)) && precoValido(preco) && precoValido(total)
    ? `Total do lote: ${total.toLocaleString("pt-BR")} ryous` : "Informe quantidade e preço válidos.";
}
document.getElementById("qtyVenda").addEventListener("input", atualizarTotalVenda);
document.getElementById("precoVenda").addEventListener("input", atualizarTotalVenda);
document.getElementById("qtyCompra").addEventListener("input", atualizarTotalCompra);
document.getElementById("comprarLote").addEventListener("click", () => {
  const qty = document.getElementById("qtyCompra");
  qty.value = qty.max;
  atualizarTotalCompra();
});

/* =========================================================
   FECHAR MODAL
========================================================= */
window.fecharModal = function(modalId) {
  document.getElementById(modalId).classList.remove("show");
};

// Fechar modal ao clicar fora
window.onclick = (event) => {
  const modalCompra = document.getElementById("modalCompra");
  const modalVenda = document.getElementById("modalVenda");

  if (event.target === modalCompra) {
    modalCompra.classList.remove("show");
  }
  if (event.target === modalVenda) {
    modalVenda.classList.remove("show");
  }
};

// permite retirar anúncio do mercado
window.retirarListing = async function(listingId) {
  if (!listingId) return;
  if (!confirm('Deseja realmente retirar este anúncio?')) return;
  try {
    const listingRef = doc(db, "market_listings", listingId);
    await runTransaction(db, async transaction => {
      const snap = await transaction.get(listingRef);
      const data = snap.data();
      if (!data || data.sellerId !== fichaACarregar || data.status !== "active") throw new Error("Anúncio indisponível.");
      const ids = data.inventoryItemIds?.length ? data.inventoryItemIds : [data.sellerItemId].filter(Boolean);
      const items = await Promise.all(ids.map(id => transaction.get(doc(db, "player_inventory", data.sellerId, "items", id))));
      transaction.update(listingRef, { status: "removed", removedDate: serverTimestamp() });
      for (const item of items) {
        if (item.exists() && item.data().listingId === listingId) transaction.update(item.ref, { listingId: null, forSale: false });
      }
    });
    await carregarDados();
    atualizarDisplay();
    alert('Anúncio retirado.');
  } catch (err) {

    alert('Erro ao retirar anúncio');
  }
};
