import { observeSession, db } from "./oauth.js";
import { fichaAtiva, fichaCriadora } from "./ficha-ativa.js";
import { stageStockChange, stockCatalog, villageBalances } from "./estoque-vila.js?v=ap1";
import {
  AP, apInicial, doacoesUsadas, doarItem, historicoAP, itensParaDoar, registrosDaVila, tituloAP, viradaDaSemana, vilasDaFicha
} from "./ap.js?v=ap1";
import {
  collection, doc, getDocs, limit, orderBy, query, runTransaction, updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const byId = id => document.getElementById(id);
const village = byId("stock-village");
const form = byId("stock-form");
const status = byId("stock-status");
const save = byId("stock-save");
let catalog = new Map();
let session, ativa, villages = new Map(), revision = 0, villageRead = 0;

function showTable(element, labels, rows, empty) {
  element.replaceChildren();
  if (!rows.length) {
    element.textContent = empty;
    return;
  }
  const table = document.createElement("table");
  const head = table.createTHead().insertRow();
  for (const label of labels) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = label;
    head.append(cell);
  }
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value;
  }
  element.append(table);
}

async function loadCatalog() {
  catalog = await stockCatalog();
  byId("stock-catalog").replaceChildren(...[...catalog].sort((a, b) => a[1].localeCompare(b[1], "pt-BR"))
    .map(([id, name]) => new Option(name, id)));
}

// AP: total da ficha nesta vila, doação de item da bolsa e quem mais tem AP aqui.
let doaveis = [];
async function loadAP(selected, current, read) {
  const painel = byId("ap-panel");
  painel.hidden = true;
  const [registros, historico, itens] = await Promise.all([
    registrosDaVila(selected), historicoAP(selected, ativa.id), itensParaDoar(ativa.id, current.materialPreferido)
  ]);
  if (read !== villageRead) return;
  const meu = registros.find(registro => registro.fichaId === ativa.id);
  const pontos = meu?.pontos ?? apInicial(ativa.ficha, current);
  const restam = AP.doacoesPorSemana - doacoesUsadas(meu);
  const titulo = tituloAP(pontos);
  byId("ap-total").textContent = `${ativa.ficha.nick} tem ${pontos} AP nesta vila. `
    + (titulo ? `Título: ${titulo}.` : `Faltam ${AP.heroiLocal - pontos} para Herói local.`);
  const virada = viradaDaSemana().toLocaleDateString("pt-BR", { weekday:"long", day:"2-digit", month:"2-digit", timeZone:"America/Sao_Paulo" });
  byId("ap-semana").textContent = restam > 0
    ? `Você ainda pode fazer ${restam} de ${AP.doacoesPorSemana} doações nesta semana. A contagem zera na ${virada}.`
    : `As ${AP.doacoesPorSemana} doações desta semana já foram usadas. A contagem zera na ${virada}.`;
  const preferido = current.materialPreferido;
  byId("ap-preferido").textContent = preferido
    ? `Material de preferência da vila: ${catalog.get(preferido) ?? preferido} (+${AP.bonusPreferido} AP por doação).`
    : "Esta vila ainda não escolheu um material de preferência.";
  doaveis = itens;
  byId("ap-item").replaceChildren(...itens.map((item, index) =>
    new Option(`${item.nome} · rank ${item.rank} · tem ${item.quantidade} · +${item.valor} AP${item.preferido ? " (preferido)" : ""}`, index)));
  const legado = ativa.ficha.progressionStatus === "legacy_frozen";
  byId("ap-form").hidden = legado || !itens.length || restam <= 0;
  byId("ap-sem-item").hidden = legado || itens.length > 0;
  const podeEscolher = fichaCriadora(current, session.uid, ativa.fichas) === ativa.id || ativa.ficha.admin === true;
  byId("ap-preferido-form").hidden = !podeEscolher;
  byId("ap-preferido-item").value = preferido ?? "";
  showTable(byId("ap-vila"), ["Ninja", "AP", "Título"], registros.map(registro =>
    [registro.nick, registro.pontos, tituloAP(registro.pontos) || "—"]), "Ninguém ganhou ou perdeu AP nesta vila ainda.");
  showTable(byId("ap-historico"), ["Data", "AP", "Motivo"], historico.map(entrada =>
    [entrada.criadoEm?.toDate().toLocaleString("pt-BR") ?? "—", entrada.valor > 0 ? `+${entrada.valor}` : entrada.valor, entrada.motivo]),
  "Nenhum registro seu nesta vila.");
  painel.hidden = false;
}

async function loadGuild() {
  const read = ++villageRead;
  const selected = village.value;
  const current = villages.get(selected);
  const items = byId("guild-items");
  const history = byId("stock-history");
  form.hidden = true;
  byId("ap-panel").hidden = true;
  history.replaceChildren();
  items.replaceChildren();
  if (!current) {
    status.textContent = villages.size
      ? `${ativa.ficha.nick} não faz parte desta vila. Só quem é da vila ou do clã deposita no estoque; escolha uma das vilas acima.`
      : `${ativa.ficha.nick} ainda não faz parte de uma vila. Só quem é da vila ou do clã consulta e deposita no estoque.`;
    return;
  }
  status.textContent = "Carregando estoque…";
  try {
    const [balances, changes] = await Promise.all([
      villageBalances(selected),
      getDocs(query(collection(db, "guild_stock", selected, "history"), orderBy("createdAt", "desc"), limit(15)))
    ]);
    if (read !== villageRead) return;
    showTable(items, ["Item", "Saldo"], balances
      .map(item => [catalog.get(item.id) ?? item.id, item.quantity]), "Nenhum saldo no estoque.");
    showTable(history, ["Data", "Item", "Saldo anterior → novo", "Motivo"], changes.docs.map(entry => {
      const change = entry.data();
      return [change.createdAt?.toDate().toLocaleString("pt-BR") ?? "—", catalog.get(change.itemId) ?? change.itemId,
        `${change.before} → ${change.after}`, change.reason];
    }), "Nenhuma movimentação.");
    // Gastar e corrigir: a ficha que criou a vila e o vice (as regras só aceitam vice pela ficha da própria conta).
    const canWrite = fichaCriadora(current, session.uid, ativa.fichas) === ativa.id
      || (ativa.id === session.uid && (current.vices ?? []).includes(ativa.id));
    for (const option of byId("stock-operation").options) option.disabled = option.value !== "add" && !canWrite;
    if (!canWrite) {
      byId("stock-operation").value = "add";
      byId("stock-quantity").min = 1;
    }
    form.hidden = false;
    status.textContent = canWrite ? `${ativa.ficha.nick} pode registrar entradas, gastos e correções.` : `${ativa.ficha.nick} pode consultar o saldo e registrar entradas.`;
    await loadAP(selected, current, read).catch(error => {
      if (read !== villageRead) return;
      byId("ap-status").textContent = "Não foi possível carregar a AP desta vila.";
      console.error(error);
    });
  } catch (error) {
    if (read === villageRead) status.textContent = "Não foi possível ler o estoque desta vila.";
    console.error(error);
  }
}

async function start(user) {
  const currentRevision = ++revision;
  ++villageRead;
  session = user;
  for (const id of ["guild-stock", "stock-form"]) byId(id).hidden = true;
  byId("stock-login").hidden = Boolean(user);
  byId("stock-auth").textContent = user ? "Carregando a ficha e as vilas…" : "";
  if (!user) return;
  const resolvida = await fichaAtiva(user.uid);
  if (currentRevision !== revision) return;
  ativa = resolvida;
  const { ficha } = ativa;
  if (!ficha) {
    byId("stock-auth").textContent = "Esta conta ainda não tem ficha.";
    return;
  }
  const minhas = await vilasDaFicha(user.uid, ativa);
  if (currentRevision !== revision) return;
  villages = minhas;
  village.replaceChildren(...[...villages].map(([id, value]) => new Option(value.name ?? id, id)));
  const requestedVillage = new URLSearchParams(location.search).get("vila");
  if (villages.has(requestedVillage)) village.value = requestedVillage;
  else if (requestedVillage) village.selectedIndex = -1;
  byId("stock-auth").textContent = "";
  byId("guild-stock-title").textContent = `Vilas de ${ficha.nick}`;
  village.closest("label").hidden = !villages.size;
  byId("stock-records").hidden = !villages.size;
  byId("guild-stock").hidden = false;
  if (currentRevision === revision) await loadGuild();
}

village.addEventListener("change", loadGuild);
byId("stock-operation").addEventListener("change", event => {
  byId("stock-quantity").min = event.target.value === "set" ? 0 : 1;
});
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (form.hidden || save.disabled || !session) return;
  const itemId = byId("stock-item").value.trim();
  const quantity = byId("stock-quantity").valueAsNumber;
  const reason = byId("stock-reason").value.trim();
  const operation = byId("stock-operation").value;
  const selected = village.value;
  if (!/^[a-z0-9_-]{1,100}$/.test(itemId) || !Number.isInteger(quantity) ||
      quantity < (operation === "set" ? 0 : 1) || quantity > 100000 || reason.length < 3 || reason.length > 160) {
    status.textContent = "Informe um código em minúsculas, uma quantidade válida e o motivo.";
    return;
  }
  const actor = session.uid;
  save.disabled = true;
  village.disabled = true;
  status.textContent = "Registrando movimentação…";
  try {
    await runTransaction(db, transaction => stageStockChange(transaction, {
      villageId:selected, itemId, operation, quantity, reason, actor
    }));
    form.reset();
    byId("stock-quantity").min = 1;
    if (session?.uid === actor && village.value === selected) {
      await loadGuild();
      status.textContent = "Movimentação registrada.";
    }
  } catch (error) {
    if (session?.uid === actor) status.textContent = error instanceof RangeError
      ? error.message : "Não foi possível registrar a movimentação. Confira sua permissão e tente de novo.";
    console.error(error);
  } finally {
    save.disabled = false;
    village.disabled = false;
  }
});

byId("ap-form").addEventListener("submit", async event => {
  event.preventDefault();
  const item = doaveis[byId("ap-item").value];
  const botao = byId("ap-doar");
  const aviso = byId("ap-status");
  if (!item || botao.disabled || !session) return;
  const autor = session.uid, vilaId = village.value, fichaId = ativa.id;
  botao.disabled = village.disabled = true;
  aviso.textContent = "Entregando a doação…";
  try {
    const { valor, pontos } = await runTransaction(db, transaction => doarItem(transaction, { vilaId, fichaId, item, autor }));
    if (session?.uid === autor && village.value === vilaId) {
      await loadGuild();
      aviso.textContent = `${item.nome} foi para o estoque da vila: +${valor} AP, total ${pontos}.`;
    }
  } catch (error) {
    aviso.textContent = error instanceof RangeError ? error.message : "Não foi possível entregar a doação. Atualize a página e tente de novo.";
    console.error(error);
  } finally {
    botao.disabled = village.disabled = false;
  }
});

byId("ap-preferido-form").addEventListener("submit", async event => {
  event.preventDefault();
  const vilaId = village.value, materialPreferido = byId("ap-preferido-item").value.trim();
  const aviso = byId("ap-status");
  if (materialPreferido && !catalog.has(materialPreferido)) {
    aviso.textContent = "Escolha um item da lista.";
    return;
  }
  try {
    await updateDoc(doc(db, "map_locations", vilaId), { materialPreferido });
    villages.get(vilaId).materialPreferido = materialPreferido;
    await loadGuild();
    aviso.textContent = "Material de preferência salvo.";
  } catch (error) {
    aviso.textContent = "Não foi possível salvar o material de preferência.";
    console.error(error);
  }
});

loadCatalog().catch(console.warn).finally(() => observeSession(user => {
  start(user).catch(error => {
    byId("stock-auth").textContent = "Não foi possível carregar a ficha e as vilas.";
    console.error(error);
  });
}));
