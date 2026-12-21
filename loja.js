// Loja dinâmica com ciclos de 72 horas.

import { auth, db, requireAuth, loadLinkedFichaIds } from "./oauth.js";
import {
  doc, getDoc, updateDoc, collection, getDocs, addDoc, serverTimestamp,
  query, where, limit, deleteDoc, runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { basicPrice, basicStockLimit, stockCycle, stockCycleMs } from "./economia-exploracao.js";
import { onAuthStateChanged } from
  "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

requireAuth();

let currentUID = null;
let fichaACarregar = null; // UID da ficha selecionada (usada para múltiplas fichas)
let userData = {};
let itensDisponiveis = [];
let itensDoJogo = [];
let basics = [];
let displayedCycle = null;
let itemSelecionado = null;
let itemSelecionadoParaVenda = null;
let timerHandle = null;

// flag para prevenir múltiplas compras simultâneas
let comprando = false;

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
const staples = {
  agua:1000, farinha:1250, argila:1250, "folha-clara":1500, "pomada-simples":2000, "antidoto-leve":2500
};
const readStaples = fetch("data/craft.json").then(response => {
  if (!response.ok) throw new Error("Catálogo básico indisponível.");
  return response.json();
}).then(data => data.itens.filter(item => storefrontRank(item) === "E" && Object.hasOwn(staples, item.id))
  .map(item => ({ id:`basico-${item.id}`, nome:item.nome, descricao:item.funcao || "", icone:item.loja?.icone,
    preco:staples[item.id], ranking:"E", type:item.tipo === "consumivel" ? "Consumível" : "Material" })))
  .catch(error => { console.warn(error); return []; });
// Kunai, shuriken e bomba de fumaça comuns (rank E): sempre na prateleira básica. Lista em data/kit-inicial.json.
const readKitStaples = fetch("data/kit-inicial.json?v=kit1").then(response => {
  if (!response.ok) throw new Error("Itens comuns indisponíveis.");
  return response.json();
}).then(data => (data.loja_basica || []).map(item => ({ ...item, id:`basico-${item.id}`, ranking:"E" })))
  .catch(error => { console.warn(error); return []; });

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
    basics = [...await readStaples, ...await readKitStaples];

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
      userData.inventario.push({ id: doc.id, ...doc.data() });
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
  const basicItems = new Map();
  for (const item of [...itensDoJogo, ...basics]) {
    if (storefrontRank(item) !== "E" || !item.id) continue;
    const key = String(item.nome ?? "").trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    if (!key) continue;
    if (!basicItems.has(key)) basicItems.set(key, { ...item, preco:basicPrice(item.preco),
      remaining:Math.max(0, basicStockLimit - (counts.get(item.id) ?? 0)), cycle });
  }
  const rotating = itensDoJogo.filter(item => ["D", "C", "B", "A"].includes(storefrontRank(item)))
    .sort((a, b) => score(a) - score(b)).slice(0, 20).map(item => ({ ...item, cycle }));
  itensDisponiveis = [...basicItems.values(), ...rotating];
  displayedCycle = cycle;
}

/* =========================================================
   PRÓXIMO CICLO DE ESTOQUE
========================================================= */
function iniciarTimer() {
  if (timerHandle) clearTimeout(timerHandle);
  const atualizarTimer = async () => {
    const now = Date.now(), cycle = stockCycle(now), remaining = (cycle + 1) * stockCycleMs - now;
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
  return `<span class="item-price"><i class="koban" aria-hidden="true"></i>${Number(n || 0)}<small>ryous</small></span>`;
}
function rankSeloHTML(rank) {
  const r = String(rank || "").trim().toUpperCase();
  return /^(E|D|C|B|A|S|SS)$/.test(r) ? `<span class="item-rank r-${r}" title="Rank ${r}">${r}</span>` : "";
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
    tipo: l.type, nome: l.itemName, icone: l.icone, qtd: l.quantidade, desc: l.descricao,
    meta: `Vendido por ${escapeHTML(l.sellerNick || l.sellerId)}<br>Valor de mercado: ${Number(l.marketPrice || 0)} ryous`,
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
    tipo: l.type, nome: l.itemName, icone: l.icone, qtd: l.quantidade, desc: l.descricao,
    meta: l.status === 'active' ? 'Anúncio ativo' : 'Vendido',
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



  if (itensDisponiveis.length === 0) {
    lojaGeralDiv.innerHTML = '<div class="empty-state">O mercador ainda não recebeu estoque neste ciclo.</div>';
  } else {
    lojaGeralDiv.innerHTML = itensDisponiveis.map(item => cartaoHTML({
      tipo: item.type, nome: item.nome, icone: item.icone, rank: item.ranking || item.rank, preco: item.preco,
      meta: item.remaining == null ? "" : `Estoque do ciclo: ${item.remaining}`,
      botao: item.remaining === 0 ? '<button class="item-btn" disabled>Esgotado</button>' : `<button class="item-btn" onclick="abrirModalCompra('${escapeHTML(item.id)}')">Comprar</button>`
    })).join("");
  }

  // também renderiza marketplace e meus anúncios
  renderMarketListings();
  renderMyListings();

  // Renderizar inventário do player
  const inventDiv = document.getElementById("meuInventario");
  if (!inventDiv) {

    return;
  }

  // filtra inventário para excluir items vendidos ou já listados
  const availableItems = (userData.inventario || []).filter(it => !it.vendido && !it.forSale);

  // agrupa items com mesmo nome e soma quantidade
  const groupedItems = {};
  availableItems.forEach(item => {
    const key = item.nome;
    if (!groupedItems[key]) {
      groupedItems[key] = {
        ...item,
        quantidade: 1,
        allIds: [item.id]
      };
    } else {
      groupedItems[key].quantidade++;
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
    document.getElementById("modalItemPrice").innerHTML = precoHTML(itemSelecionado.precoVenda);
  } else {
    itemSelecionado = itensDisponiveis.find(i => i.id === itemId);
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
  const preco = isListing ? itemSelecionado.precoVenda : itemSelecionado.preco;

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
      const balance = storefrontRank(selected) === "E" ? doc(db, "store_stock", String(cycle), "items", selected.id) : null;
      await runTransaction(db, async transaction => {
        const player = await transaction.get(ficha);
        const stock = balance ? await transaction.get(balance) : null;
        const available = player.data()?.ryous ?? 0;
        const sold = stock?.data()?.sold ?? 0;
        if (!player.exists() || available < preco) throw new Error("Você não tem Ryous suficientes.");
        if (balance && sold >= basicStockLimit) throw new Error("Este item esgotou no ciclo atual.");
        transaction.update(ficha, { ryous:available - preco });
        if (balance) transaction.set(balance, { sold:sold + 1, fichaId:ficha.id, purchaseId:owned.id, price:preco });
        transaction.set(owned, { nome:selected.nome, descricao:selected.descricao || "", icone:selected.icone || "",
          preco, ranking:storefrontRank(selected), regiao:selected.regiao || "Geral", type:selected.type || "",
          catalogId:selected.id, adquiridoEm:serverTimestamp() });
      });
    } else {
      // compra de anúncio parceiro – criar transação pendente para aprovação do admin
      const listing = itemSelecionado;


      // debitar ryous do comprador e bloquear item
      await updateDoc(doc(db, "fichas", fichaACarregar), {
        ryous: ryousAtuais - preco
      });



      // criar transação pendente
      const txDoc = await addDoc(collection(db, "market_transactions"), {
        listingId: listing.id,
        sellerId: listing.sellerId,
        sellerNick: listing.sellerNick || 'Vendedor',
        buyerId: fichaACarregar,
        buyerNick: userData.nick || userData.nome || 'Comprador',
        itemName: listing.itemName,
        itemIcon: listing.icone || '',
        price: preco,
        marketPrice: listing.marketPrice || 0,
        quantidade: listing.quantidade || 1,
        inventoryItemIds: listing.inventoryItemIds || [],
        description: listing.descricao || '',
        ranking: listing.ranking || '',
        regiao: listing.regiao || 'Geral',
        status: 'pending',
        createdAt: serverTimestamp()
      });



      // marcar listing como pendente
      await updateDoc(doc(db, "market_listings", listing.id), {
        status: 'pending',
        pendingBuyer: fichaACarregar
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
  itemSelecionadoParaVenda = userData.inventario.find(i => i.id === itemId && !i.vendido);
  if (!itemSelecionadoParaVenda) return;

  document.getElementById('modalVendItemImg').src = itemSelecionadoParaVenda.icone || 'assets/icons/kuchiyose.png';
  document.getElementById('modalVendItemName').textContent = itemSelecionadoParaVenda.nome;
  document.getElementById('modalVendItemDesc').textContent = itemSelecionadoParaVenda.descricao || 'Sem descrição';
  document.getElementById('precoVenda').value = Math.floor(itemSelecionadoParaVenda.preco * 0.7);
  document.getElementById('valorMercado').value = itemSelecionadoParaVenda.preco || '';
  document.getElementById('descricaoVenda').value = '';

  // configurar selector de quantidade
  const qtyInput = document.getElementById('qtyVenda');
  if (qtyInput) {
    qtyInput.max = maxQuantidade;
    qtyInput.value = 1;
    const qtyLabel = document.getElementById('qtyVendaLabel');
    if (qtyLabel) qtyLabel.textContent = `Quantidade (até ${maxQuantidade})`;
  }

  document.getElementById("modalVenda").classList.add("show");
};

/* =========================================================
   CONFIRMAR VENDA
========================================================= */
window.confirmarVenda = async function() {
  if (!itemSelecionadoParaVenda) return;

  const precoVenda = Number(document.getElementById('precoVenda').value);
  const descricao = document.getElementById('descricaoVenda').value || '';
  const quantidade = Math.max(1, Math.floor(Number(document.getElementById('qtyVenda').value) || 1));

  if (precoVenda <= 0) {
    alert('❌ Digite um preço válido!');
    return;
  }

  try {
    // encontrar todos os items com esse nome para listar
    const itemsAVender = (userData.inventario || []).filter(it =>
      it.nome === itemSelecionadoParaVenda.nome && !it.vendido && !it.forSale
    ).slice(0, quantidade);

    if (itemsAVender.length === 0) {
      alert('❌ Nenhum item disponível!');
      return;
    }

    // criar UM ÚNICO anúncio com quantidade
    const listingRef = await addDoc(collection(db, 'market_listings'), {
      sellerId: fichaACarregar,
      sellerNick: userData.nick || userData.nome || '',
      itemName: itemSelecionadoParaVenda.nome,
      icone: itemSelecionadoParaVenda.icone || '',
      ranking: itemSelecionadoParaVenda.ranking || itemSelecionadoParaVenda.rank || '',
      type: itemSelecionadoParaVenda.type || '',
      marketPrice: itemSelecionadoParaVenda.preco || 0,
      precoVenda: precoVenda,
      descricao: descricao,
      quantidade: itemsAVender.length,
      inventoryItemIds: itemsAVender.map(i => i.id),
      status: 'active',
      dateListed: serverTimestamp()
    });

    // marcar todos os items como listados
    for (const item of itemsAVender) {
      await updateDoc(doc(db, 'player_inventory', fichaACarregar, 'items', item.id), {
        listingId: listingRef.id,
        forSale: true
      });
    }

    fecharModal('modalVenda');
    await carregarDados();
    atualizarDisplay();

    const msgItem = itemsAVender.length === 1 ? 'Item' : `${itemsAVender.length} itens`;
    alert(`✅ ${msgItem} "${itemSelecionadoParaVenda.nome}" listado para venda!`);
  } catch (err) {

    alert('❌ Erro ao listar item!');
  }
};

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
    const snap = await getDoc(listingRef);
    if (snap.exists()) {
      const data = snap.data();
      if (data.sellerId === fichaACarregar && data.status === 'active') {
        await updateDoc(listingRef, { status: 'removed', removedDate: serverTimestamp() });

        // desmarcar todos os items como forSale (suporta formato antigo e novo)
        let inventoryItemIds = [];
        if (Array.isArray(data.inventoryItemIds) && data.inventoryItemIds.length) {
          inventoryItemIds = data.inventoryItemIds.slice();
        } else if (data.sellerItemId) {
          inventoryItemIds = [data.sellerItemId];
        }
        for (const itemId of inventoryItemIds) {
          await updateDoc(doc(db, "player_inventory", fichaACarregar, "items", itemId), {
            listingId: null,
            forSale: false
          });
        }
      }
    }
    await carregarMarketListings();
    renderMarketListings();
    renderMyListings();
    alert('Anúncio retirado.');
  } catch (err) {

    alert('Erro ao retirar anúncio');
  }
};
