// Loja dinâmica com ciclos de 48 horas.

import { auth, db, requireAuth } from "./oauth.js";
import { xpParaNivel } from "./nivel-xp.js?v=1";
import { fichaAtiva } from "./ficha-ativa.js";
import {
  doc, getDoc, updateDoc, collection, getDocs, addDoc, serverTimestamp,
  query, where, limit, deleteDoc, runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { basicPrice, carouselMix, cyclePrice, itemReferencePrice, priceBand, stockCycle, stockCycleEnd, stockLimits } from "./economia-exploracao.js?v=fio1";
import { comprarDaLoja, readCatalogs, readKitStaples, storefrontRank } from "./loja-comum.js?v=detalhes1";
import { compraveis, contaDaVenda, ofertaDoMercador, venderAoMercador } from "./venda-mercador.js?v=2";
import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

requireAuth();

let currentUID = null;
let fichaACarregar = null; // UID da ficha selecionada (usada para múltiplas fichas)
let userData = {};
let detalhesDoCatalogo = new Map();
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
let fichasDaConta = new Set();
const anuncioProprio = listing => fichasDaConta.has(listing?.sellerId);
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

const quantidadeItem = item => item.quantidade == null ? 1 : (Number.isSafeInteger(item.quantidade) && item.quantidade > 0 ? item.quantidade : 0);
const disponivel = item => !item.vendido && !item.forSale && !item.consumido && quantidadeItem(item) > 0;
const nomeNormalizado = nome => String(nome || "").trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function valorMercado(item) {
  const catalog = [...itensDoJogo, ...basics];
  const id = item.catalogId || "";
  const nome = nomeNormalizado(item.nome || item.itemName);
  const match = catalog.find(i => id && (i.id === id || i.id === "basico-" + id))
    || catalog.find(i => nome && nomeNormalizado(i.nome) === nome);
  if (match && Number(match.preco) > 0) return (storefrontRank(match) === "E" ? basicPrice(Number(match.preco)) : Number(match.preco)) / (match.pacote || 1);
  const saved = Number(item.marketPrice || item.preco);
  return saved > 0 ? saved : itemReferencePrice(String(item.ranking || item.rank || "").toUpperCase());
}
const precoValido = n => Number.isSafeInteger(n) && n > 0;
const quantidadeValida = (n, max) => Number.isSafeInteger(n) && n > 0 && n <= max;
const estoqueDoItem = item => (userData.inventario || []).filter(i => i.nome === item.nome && disponivel(i));
const melhorOferta = item => contaDaVenda(estoqueDoItem(item), 1).total;
const destinoVenda = () => document.querySelector('[name="destinoVenda"]:checked')?.value;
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

  const ficha = await fichaAtiva(currentUID);
  fichaACarregar = ficha.id;
  fichasDaConta = new Set([currentUID, ficha.id, ...ficha.ids]);

  // Setup navegação
  const btnPerfil = document.getElementById("btnPerfil");
  const btnInvocacoes = document.getElementById("btnInvocacoes");
  const btnHabilidades = document.getElementById("btnHabilidades");
  const btnAdmin = document.getElementById("btnAdmin");

  if (btnPerfil) btnPerfil.addEventListener("click", () => window.location.href = "perfil.html");
  if (btnInvocacoes) btnInvocacoes.addEventListener("click", () => window.location.href = "invocacoes.html");
  if (btnHabilidades) btnHabilidades.addEventListener("click", () => window.location.href = "arvore_habilidade.html");
  if (btnAdmin) btnAdmin.addEventListener("click", () => window.location.href = "admin.html");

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
    detalhesDoCatalogo = new Map(catalogs.crafted.map(item => [item.nome, item]));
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
function precoHTML(n, unidade) {
  return `<span class="item-price"><i class="koban" aria-hidden="true"></i>${Number(n || 0).toLocaleString("pt-BR")}<small>ryous${unidade ? ` por ${escapeHTML(unidade)}` : ""}</small></span>`;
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
function cartaoHTML({ tipo, nome, icone, rank, qtd, desc, meta, preco, unidade, status, botao, detalhes, chave }) {
  const item = detalhesDoCatalogo.get(nome);
  const dados = { nome, tipo, rank, qtd, desc: desc || item?.descricao, preco, unidade, detalhes: detalhes || item?.detalhes };
  return `
      <article class="item-card" data-detail-key="${escapeHTML(chave || nome)}" data-detail="${escapeHTML(JSON.stringify(dados))}" data-type="${escapeHTML(tipo || 'Outros')}" data-nome="${escapeHTML((nome || '').toLowerCase())}">
        ${qtd > 1 ? `<span class="item-qty">×${Number(qtd)}</span>` : ''}
        <div class="item-icon">${iconeHTML(icone, nome)}${rankSeloHTML(rank)}</div>
        <h3 class="item-name"><button type="button" class="item-detail-trigger" aria-controls="shop-detail" aria-pressed="false">${escapeHTML(nome)}</button></h3>
        <p class="item-type">${escapeHTML(tipo || 'Sem tipo')}</p>
        ${desc ? `<p class="item-desc">${escapeHTML(desc)}</p>` : ''}
        ${meta ? `<p class="item-meta">${meta}</p>` : ''}
        <div class="item-foot">${preco !== undefined ? precoHTML(preco, unidade) : `<span class="item-status">${status || ''}</span>`}${botao}</div>
      </article>`;
}

const catalogo = document.querySelector(".shop-catalog");
const painelItem = document.getElementById("shop-detail");
const selecaoPorAba = new Map();

function mostrarDetalhes() {
  const aba = catalogo.querySelector(".prateleira:not([hidden])");
  if (!aba) { painelItem.hidden = true; return; }
  const cartas = [...aba.querySelectorAll(".item-card:not([hidden])")];
  const selecionada = cartas.find(carta => carta.dataset.detailKey === selecaoPorAba.get(aba.id)) || cartas[0];
  painelItem.hidden = !selecionada;
  if (!selecionada) { painelItem.replaceChildren(); return; }
  const { nome, tipo, rank, qtd, desc, preco, unidade, detalhes = {} } = JSON.parse(selecionada.dataset.detail);
  for (const carta of aba.querySelectorAll(".item-card")) {
    carta.classList.toggle("selected", carta === selecionada);
    carta.querySelector(".item-detail-trigger").setAttribute("aria-pressed", carta === selecionada);
  }
  const contagem = numero => Number(numero).toLocaleString("pt-BR");
  const precoEmRyous = numero => `${contagem(numero)} ryous`;
  const faltam = Number(preco) - Number(userData.ryous || 0);
  const compra = selecionada.querySelector(".item-foot [onclick^='abrirModalCompra']");
  const linhas = [
    ["Categoria", detalhes.tipo], ["Classe", detalhes.classe], ["Dano base", detalhes.dano], ["Bônus em técnica", detalhes.bonus],
    ["Alcance", detalhes.alcance], ["Atributo de dano", detalhes.atributo], ["Defesa", detalhes.defesa], ["Espaço", detalhes.slot],
    ["Estoque", detalhes.estoque], ["Quantidade", qtd], [unidade ? `Preço por ${unidade}` : "Preço", preco == null ? null : precoEmRyous(preco)],
    ["Faltam", compra && faltam > 0 ? precoEmRyous(faltam) : null]
  ].filter(([, valor]) => valor != null && valor !== "" && valor !== false);
  painelItem.innerHTML = `
    <div class="item-icon"></div>
    <h2>${escapeHTML(nome)}</h2>
    <p class="item-type">${escapeHTML([tipo, rank && `Rank ${rank}`].filter(Boolean).join(" · "))}</p>
    ${desc ? `<p>${escapeHTML(desc)}</p>` : ""}
    ${detalhes.efeito && detalhes.efeito !== desc ? `<p><strong>Efeito especial</strong> ${escapeHTML(detalhes.efeito)}</p>` : ""}
    <dl>${linhas.map(([rotulo, valor]) => `<div><dt>${escapeHTML(rotulo)}</dt><dd>${escapeHTML(valor)}</dd></div>`).join("")}</dl>
    <p class="item-meta"></p><div class="detail-actions"></div>`;
  const icone = selecionada.querySelector(".item-icon");
  painelItem.querySelector(".item-icon").replaceWith(icone.cloneNode(true));
  const meta = selecionada.querySelector(".item-meta");
  if (meta) painelItem.querySelector(".item-meta").replaceWith(meta.cloneNode(true));
  const botao = selecionada.querySelector(".item-foot button");
  if (botao) painelItem.querySelector(".detail-actions").append(botao.cloneNode(true));
}

catalogo.addEventListener("click", event => {
  const carta = event.target.closest(".item-card");
  if (!carta || (event.target.closest("button") && !event.target.closest(".item-detail-trigger"))) return;
  selecaoPorAba.set(carta.closest(".prateleira").id, carta.dataset.detailKey);
  mostrarDetalhes();
  if (matchMedia("(max-width: 760px)").matches) painelItem.scrollIntoView({ block:"nearest" });
});
new MutationObserver(mostrarDetalhes).observe(catalogo, {
  childList:true, subtree:true, attributes:true, attributeFilter:["hidden"]
});

function renderMarketListings() {
  const container = document.getElementById("mercadoItens");
  if (!container) return;
  if (marketListings.length === 0) {
    container.innerHTML = '<div class="empty-state">Nenhum anúncio no momento</div>';
    return;
  }
  container.innerHTML = marketListings.map(l => cartaoHTML({
    chave: l.id, tipo: l.type, nome: l.itemName, icone: l.icone, qtd: l.quantidade, rank: l.ranking, desc: l.descricao,
    meta: `Vendido por ${escapeHTML(l.sellerNick || l.sellerId)}<br>Valor de mercado/un.: ${valorMercado(l) ?? "?"} ryous<br>Preço por unidade`,
    preco: l.precoVenda,
    botao: anuncioProprio(l) ? `<button class="item-btn" disabled>Anúncio da sua conta</button>` : `<button class="item-btn" onclick="abrirModalCompra('${escapeHTML(l.id)}','listing')">Comprar</button>`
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
    chave: l.id, tipo: l.type, nome: l.itemName, icone: l.icone, qtd: l.quantidade, rank: l.ranking, desc: l.descricao,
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
    const xpMax = xpParaNivel(userData.nivel + 1);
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
    tipo: item.type, nome: item.nome, icone: item.icone, rank: item.ranking || item.rank, preco: item.preco, unidade: item.unidade,
    chave: item.id, desc: item.descricao, detalhes: { ...item.detalhes, estoque: item.remaining }, meta: limiteHTML(item),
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
      tipo: item.type, nome: item.nome, icone: item.icone, rank: item.ranking || item.rank, qtd: item.quantidade, desc: item.descricao, chave: item.allIds[0],
      status: item.quantidade > 1 ? `${item.quantidade} na bolsa` : '1 na bolsa',
      meta: melhorOferta(item) ? `Mercador paga ${melhorOferta(item).toLocaleString("pt-BR")} ryous` : "",
      botao: `<button class="item-btn" onclick="abrirModalVenda('${escapeHTML(item.allIds[0])}')">Vender</button>`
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
    if (anuncioProprio(itemSelecionado)) { itemSelecionado = null; return; }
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
    document.getElementById("modalItemPrice").innerHTML = precoHTML(itemSelecionado.preco, itemSelecionado.unidade);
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

  if (isListing && anuncioProprio(itemSelecionado)) {
    alert("❌ Você não pode comprar seu próprio anúncio!");
    comprando = false;
    return;
  }

  try {
    if (!isListing) {
      await comprarDaLoja(fichaACarregar, itemSelecionado);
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
        if (!fresh || fresh.status !== "active" || anuncioProprio(fresh) ||
            !quantidadeValida(quantidade, unidadesDoAnuncio(fresh)) || fresh.precoVenda !== listing.precoVenda) {
          throw new Error("O anúncio mudou ou não tem mais essa quantidade. Abra novamente.");
        }
        const saldo = Number(buyer?.ryous || 0);
        if (saldo < preco) throw new Error("Você não tem Ryous suficientes.");
        transaction.update(buyerRef, { ryous: saldo - preco, ultimaCompra: txRef.id });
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
window.abrirModalVenda = function(itemId) {
  itemSelecionadoParaVenda = userData.inventario.find(i => i.id === itemId && disponivel(i));
  if (!itemSelecionadoParaVenda) return;

  document.getElementById('modalVendItemImg').src = itemSelecionadoParaVenda.icone || 'assets/icons/kuchiyose.png';
  document.getElementById('modalVendItemName').textContent = itemSelecionadoParaVenda.nome;
  document.getElementById('modalVendItemDesc').textContent = itemSelecionadoParaVenda.descricao || 'Sem descrição';
  const referencia = valorMercado(itemSelecionadoParaVenda);
  document.getElementById('precoVenda').value = referencia ? Math.floor(referencia * 0.7) : '';
  document.getElementById('valorMercado').value = referencia ?? '?';
  document.getElementById('descricaoVenda').value = '';
  document.getElementById('qtyVenda').value = 1;

  // O mercador é o destino principal; quando ele recusa o item, sobra o anúncio.
  const compra = melhorOferta(itemSelecionadoParaVenda) > 0;
  for (const opcao of document.querySelectorAll('[name="destinoVenda"]')) {
    opcao.checked = opcao.value === (compra ? "mercador" : "jogadores");
    if (opcao.value === "mercador") opcao.disabled = !compra;
  }
  trocarDestinoVenda();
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
  const aoMercador = destinoVenda() === "mercador";
  const max = aoMercador ? compraveis(candidates) : candidates.reduce((sum, item) => sum + quantidadeItem(item), 0);
  if (!quantidadeValida(quantidade, max)) {
    alert(aoMercador ? `Quantidade inválida. O mercador compra até ${max}.` : `Quantidade inválida. Você tem ${max} unidades disponíveis.`);
    return;
  }
  if (aoMercador) {
    vendendo = true;
    document.getElementById("confirmarVendaBotao").disabled = true;
    let aviso;
    try {
      const { total } = await venderAoMercador(sellerId, candidates, quantidade);
      aviso = `✅ Vendido ao mercador: ${quantidade}× ${selected.nome} por ${total.toLocaleString("pt-BR")} ryous.`;
    } catch (err) {
      aviso = "Erro ao vender ao mercador: " + err.message;
    }
    // Só a ficha e a bolsa mudaram: não precisa ler a loja e os anúncios de novo.
    userData = (await getDoc(doc(db, "fichas", sellerId))).data() ?? userData;
    await carregarInventarioJogador();
    fecharModal("modalVenda");
    atualizarDisplay();
    vendendo = false;
    alert(aviso);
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
          transaction.update(snap.ref, { quantidade: stock - count, divisao: reserved.id });
          transaction.set(reserved, { ...item, quantidade: count, divididoDe: snap.id, listingId: listingRef.id, forSale: true });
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

function trocarDestinoVenda() {
  const aoMercador = destinoVenda() === "mercador", itens = estoqueDoItem(itemSelecionadoParaVenda), qty = document.getElementById("qtyVenda");
  const max = aoMercador ? compraveis(itens) : itens.reduce((sum, item) => sum + quantidadeItem(item), 0);
  document.querySelectorAll("#modalVenda .so-jogadores").forEach(campo => { campo.hidden = aoMercador; });
  qty.max = max;
  qty.value = Math.min(Number(qty.value) || 1, max);
  document.getElementById("qtyVendaLabel").textContent = `Quantidade (até ${max})`;
  document.getElementById("confirmarVendaBotao").textContent = aoMercador ? "Vender agora" : "Anunciar";
  document.getElementById("ofertaMercador").textContent = melhorOferta(itemSelecionadoParaVenda) ? "" : itens.map(item => ofertaDoMercador(item).recusa).find(Boolean) || "";
  atualizarTotalVenda();
}
document.querySelectorAll('[name="destinoVenda"]').forEach(opcao => opcao.addEventListener("change", trocarDestinoVenda));
function atualizarTotalVenda() {
  const qty = document.getElementById("qtyVenda"), quantas = Number(qty.value);
  const botao = document.getElementById("confirmarVendaBotao");
  if (destinoVenda() === "mercador") {
    const valida = quantidadeValida(quantas, Number(qty.max)), { partes, total } = contaDaVenda(estoqueDoItem(itemSelecionadoParaVenda), valida ? quantas : 0);
    const precos = [...new Set(partes.map(parte => parte.preco))].map(preco => preco.toLocaleString("pt-BR"));
    botao.disabled = !valida;
    document.getElementById("totalVenda").textContent = !valida ? "Informe uma quantidade válida."
      : `Você recebe ${total.toLocaleString("pt-BR")} ryous${quantas > 1 ? ` (${precos.join(" ou ")} cada)` : ""}`;
    return;
  }
  botao.disabled = false;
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
