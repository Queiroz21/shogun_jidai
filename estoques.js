import { auth, observeSession, db } from "./oauth.js";
import { fichaAtiva, fichaCriadora } from "./ficha-ativa.js";
import { stageStockChange, stockEntries, villageBalances } from "./estoque-vila.js?v=ap1";
import { apInicial, criadaPelaAdm, depositar, estaBanido, fichaDoCla, doacoesUsadas, historicoAP, itensDaBolsa, movimentosDaVila, registrosDaFicha, registrosDaVila, roubar, roubosDoLider, roubosUsados, temAlarme, vilasDaFicha } from "./ap.js?v=revisao1";
import { AP, ehNukenin, faixaAP, heroiLocal, rankAP, tituloAP, valorDoacao, valorRoubo, viradaDaSemana } from "./ap-regras.js?v=ap3";
import { FAMA, famaDoRoubo } from "./fama-regras.js?v=1";
import { aceitos, proibemRoubo, trair } from "./contratos.js?v=3";
import { constructionMaterialLabel } from "./construcao-vila.js?v=2";
import { MAX_PRIORIDADES, mostrarObras, prioridadesDa } from "./obras-vila.js?v=2";
import { prediosDaVila } from "./espionagem.js?v=revisao1";
import {
  collection, doc, getDoc, getDocs, limit, query, runTransaction, updateDoc, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const byId = id => document.getElementById(id);
const village = byId("stock-village");
const form = byId("stock-form");
const status = byId("stock-status");
const save = byId("stock-save");
let catalog = new Map(), ranks = new Map();
let session, ativa, villages = new Map(), banidaDe = [], revision = 0, villageRead = 0;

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
    for (const value of values) row.insertCell().append(value);
  }
  element.append(table);
}

async function loadCatalog() {
  const entradas = await stockEntries();
  catalog = new Map([...entradas].map(([id, { nome }]) => [id, nome]));
  ranks = new Map([...entradas].map(([id, { rank }]) => [id, rank]));
  byId("stock-catalog").replaceChildren(...[...catalog].sort((a, b) => a[1].localeCompare(b[1], "pt-BR"))
    .map(([id, name]) => new Option(name, id)));
}

let obras;
const carregarObras = () => obras ??= fetch("data/craft.json?v=revisao1").then(resposta => resposta.json())
  .then(({ predios }) => new Map(predios.map(predio => [predio.id, predio]))).catch(error => { obras = undefined; throw error; });

// AP: total da ficha nesta vila, depósito de item da bolsa e quem mais tem AP aqui.
let doaveis = [], restam = 0;
const selecionado = () => doaveis[byId("ap-item").value];
function textoPrevia(item, quantidade, prioridade) {
  const contadas = rankAP(item.rank) ? Math.min(quantidade || 0, restam) : 0;
  const valor = valorDoacao(item.rank, contadas, { preferido:item.preferido, prioridade });
  return !quantidade ? ""
    : !rankAP(item.rank) ? "Este item não tem rank e entra no estoque sem render AP."
    : !contadas ? "Entra no estoque sem render AP: as doações desta semana já foram usadas."
    : `Rende +${valor} AP.${quantidade > contadas ? ` Só ${contadas} de ${quantidade} contam nesta semana; o resto entra sem render AP.` : ""}`;
}
function mostrarPrevia() {
  const item = selecionado();
  if (!item) return;
  const campo = byId("ap-quantidade");
  campo.max = item.quantidade;
  byId("ap-previa").textContent = textoPrevia(item, campo.valueAsNumber, false);
}

// Clãs e pessoas da vila, para mostrar quanto falta para a próxima escala. No povoado de clã, contam os ninjas do clã.
async function genteDaVila(vila) {
  const fichas = new Map();
  if (vila.cla) {
    const doCla = await getDocs(query(collection(db, "fichas"), where("cla", "==", vila.cla), limit(200)));
    for (const ficha of doCla.docs) if (fichaDoCla(ficha.data(), vila) && !ficha.data().admin) fichas.set(ficha.id, ficha.data());
  }
  const ids = [...(vila.members ?? []), ...(criadaPelaAdm(vila) ? [] : [vila.creatorId])].filter(id => id && !fichas.has(id));
  for (const ficha of await Promise.all(ids.map(id => getDoc(doc(db, "fichas", id))))) if (ficha.exists()) fichas.set(ficha.id, ficha.data());
  const clas = new Map();
  for (const { cla } of fichas.values()) if (cla) clas.set(cla, (clas.get(cla) ?? 0) + 1);
  return { clas, pessoas:fichas.size };
}

// Doação direto na obra: a janela já traz só os itens da bolsa que servem para aquele material.
let doacao = null;
const janelaDoar = byId("doar-dialogo");
function abrirDoacao(dados) {
  doacao = dados;
  byId("doar-titulo").textContent = `Doar para ${dados.predio.nome}`;
  byId("doar-falta").textContent = `${constructionMaterialLabel(dados.linha)}: faltam ${dados.falta}.${dados.prioridade ? ` Prioridade do líder: +${AP.bonusPreferido} AP por item.` : ""}`;
  byId("doar-item").replaceChildren(...dados.itens.map((item, indice) => new Option(`${item.nome} · ${item.rank ? `rank ${item.rank}` : "sem rank"} · tem ${item.quantidade}`, indice)));
  byId("doar-quantidade").value = Math.min(dados.falta, dados.itens[0].quantidade, Math.max(1, restam));
  previaDaDoacao();
  janelaDoar.showModal();
}
function previaDaDoacao() {
  const item = doacao.itens[byId("doar-item").value], campo = byId("doar-quantidade");
  campo.max = Math.min(item.quantidade, doacao.falta);
  byId("doar-previa").textContent = textoPrevia(item, campo.valueAsNumber, doacao.prioridade);
}
for (const id of ["doar-item", "doar-quantidade"]) byId(id).addEventListener("input", previaDaDoacao);
byId("doar-cancelar").addEventListener("click", () => janelaDoar.close());
byId("doar-form").addEventListener("submit", async event => {
  event.preventDefault();
  const item = doacao.itens[byId("doar-item").value], quantidade = byId("doar-quantidade").valueAsNumber;
  await entregar(item, quantidade, doacao.predio, byId("doar-confirmar"));
  janelaDoar.close();
});

// Roubo: um botão por linha do estoque e duas confirmações. O banco confere e desconta a AP sozinho.
let saldos = [], alvo = null;
const dialogo = byId("roubo-dialogo");
function botoesDeRoubo(vila, pontos, restantes, entradas) {
  const linhas = byId("guild-items").querySelectorAll("tbody tr");
  saldos.forEach(({ id, quantity }, indice) => {
    const entrada = entradas.get(id);
    if (!rankAP(entrada?.rank)) return;
    const botao = Object.assign(document.createElement("button"), { type:"button", className:"roubo-botao", textContent:"Roubar", disabled:restantes <= 0 });
    botao.title = restantes > 0 ? "" : "O limite de roubos desta semana já acabou.";
    botao.setAttribute("aria-label", `Roubar ${entrada.nome}`);
    botao.addEventListener("click", () => abrirRoubo({ vilaId:village.value, vilaNome:vila.name ?? village.value, pontos, restantes,
      item:{ itemId:id, nome:entrada.nome, rank:entrada.rank, tipo:entrada.type ?? entrada.tipo ?? "" },
      preferido:vila.materialPreferido === id, maximo:Math.min(quantity, restantes) }));
    linhas[indice]?.cells[3].append(botao);
  });
}
function abrirRoubo(dados) {
  alvo = dados;
  byId("roubo-quantidade").value = 1;
  byId("roubo-quantidade").max = dados.maximo;
  byId("roubo-pergunta").textContent = `Você quer roubar ${dados.item.nome} (rank ${dados.item.rank}) de ${dados.vilaNome}?`;
  byId("roubo-limite").textContent = `Máximo agora: ${dados.maximo}. Quem rouba é banido da vila, então este é o único item que você leva.`;
  byId("roubo-passo-1").hidden = false;
  byId("roubo-passo-2").hidden = true;
  dialogo.showModal();
}
byId("roubo-sim").addEventListener("click", async () => {
  const quantidade = byId("roubo-quantidade").valueAsNumber;
  if (!byId("roubo-quantidade").reportValidity() || !Number.isInteger(quantidade)) return;
  const perda = valorRoubo(alvo.item.rank, quantidade, alvo.preferido), depois = alvo.pontos + perda;
  alvo.quantidade = quantidade;
  byId("roubo-aviso").textContent = `Roubar ${quantidade}× ${alvo.item.nome} vai reduzir sua AP em ${-perda}, de ${alvo.pontos} para ${depois}, e poderá te tornar um criminoso em ${alvo.vilaNome}. Você também será banido da vila e não verá mais o estoque dela.`;
  byId("roubo-titulo-novo").textContent = ehNukenin(depois)
    ? `Com ${depois} AP você será ${faixaAP(depois)} e Nukenin: sua ficha vira um cartaz de procurado.`
    : `Com ${depois} AP a vila verá você como ${faixaAP(depois)}.`;
  // Contrato em andamento com um cliente desta vila, que proíbe roubar dela: roubar é traição.
  const roubo = alvo;
  roubo.traidos = proibemRoubo(await aceitos(ativa.id).catch(error => { console.warn("Contratos indisponíveis", error); return []; }), roubo.vilaId);
  if (alvo !== roubo || !dialogo.open) return;
  byId("roubo-fama").textContent = `No submundo, o roubo rende +${famaDoRoubo(alvo.item.rank, quantidade)} de Fama.`
    + roubo.traidos.map(({ titulo }) => ` Cuidado: você está sob o contrato “${titulo}”, que proíbe roubar daqui. É traição: −${FAMA.traicao} de Fama e o prêmio volta para o cliente.`).join("");
  byId("roubo-passo-1").hidden = true;
  byId("roubo-passo-2").hidden = false;
  byId("roubo-desistir").focus();
});
for (const id of ["roubo-nao", "roubo-desistir"]) byId(id).addEventListener("click", () => dialogo.close());
byId("roubo-confirmar").addEventListener("click", async event => {
  const botao = event.currentTarget, autor = session?.uid, { vilaId, item, quantidade, vilaNome, pontos:pontosVistos, traidos = [] } = alvo;
  if (!autor || botao.disabled) return;
  botao.disabled = true;
  let texto;
  try {
    const { valor, pontos, movimentoId } = await runTransaction(db, transaction => roubar(transaction, { vilaId, fichaId:ativa.id, item, quantidade, pontosVistos, autor }));
    texto = `${quantidade}× ${item.nome} foi para a sua bolsa: ${valor} AP, agora ${pontos} (${tituloAP(pontos)}). Você foi banido de ${vilaNome}. Fama no Submundo: +${famaDoRoubo(item.rank, quantidade)}.`;
    await trair(traidos, "roubo", movimentoId, autor);
    if (traidos.length) texto += ` Você também traiu um contrato: −${FAMA.traicao} de Fama.`;
    if (session?.uid === autor) {
      villages.delete(vilaId);
      banidaDe.push(vilaNome);
      if (village.value === vilaId) mostrarVilas();
    }
  } catch (error) {
    texto = error instanceof RangeError ? error.message : "Não foi possível roubar. Atualize a página e tente de novo.";
    console.error(error);
  } finally {
    botao.disabled = false;
    dialogo.close();
  }
  if (session?.uid !== autor) return;
  await loadGuild();
  status.textContent = texto;
});

async function loadAP(selected, current, read, canWrite) {
  const painel = byId("ap-panel");
  const [registros, historico, itens, predios, construidos, gente, entradas] = await Promise.all([
    registrosDaVila(selected), historicoAP(selected, ativa.id), itensDaBolsa(ativa.id, current.materialPreferido), carregarObras(),
    prediosDaVila(selected), genteDaVila(current), stockEntries()
  ]);
  if (read !== villageRead) return;
  const legado = ativa.ficha.progressionStatus === "legacy_frozen";
  const meu = registros.find(registro => registro.fichaId === ativa.id);
  const pontos = meu?.pontos ?? apInicial(ativa.ficha, current);
  restam = legado ? 0 : AP.doacoesPorSemana - doacoesUsadas(meu);
  const titulo = tituloAP(pontos);
  byId("ap-total").textContent = `${ativa.ficha.nick} tem ${pontos} AP nesta vila${titulo ? ` (${titulo})` : ""}.`
    + (pontos < heroiLocal ? ` Faltam ${heroiLocal - pontos} para Herói local.` : "");
  const virada = viradaDaSemana().toLocaleDateString("pt-BR", { day:"2-digit", month:"2-digit", timeZone:"America/Sao_Paulo" });
  byId("ap-semana").textContent = legado ? "Ficha de legado deposita, mas não ganha AP."
    : `Doações que ainda rendem AP nesta semana: ${restam} de ${AP.doacoesPorSemana}. Cada unidade conta como uma. Zera na virada de domingo para segunda, ${virada}.`;
  const preferido = current.materialPreferido;
  byId("ap-preferido").textContent = preferido ? `Material de preferência: ${catalog.get(preferido) ?? preferido} (+${AP.bonusPreferido} AP por unidade).` : "";
  const abertos = mostrarObras(byId("obras"), { vila:current, predios:[...predios.values()], construidos, saldos, catalogo:entradas, itens, ...gente, doar:abrirDoacao });
  // O líder gasta o estoque dele; não precisa roubar.
  if (!legado && !canWrite) botoesDeRoubo(current, pontos, AP.roubosPorSemana - roubosUsados(meu), entradas);
  doaveis = itens;
  byId("ap-item").replaceChildren(...itens.map((item, index) => new Option(
    `${item.nome} · ${item.rank ? `rank ${item.rank}` : "sem rank"} · tem ${item.quantidade}${item.valor ? ` · ${item.valor} AP cada` : ""}`, index)));
  byId("ap-form").hidden = !itens.length;
  byId("ap-sem-item").hidden = itens.length > 0;
  byId("ap-quantidade").value = 1;
  mostrarPrevia();
  // As regras do banco só deixam a conta dona da vila (ou a ADM) gravar os pedidos.
  byId("ap-vila-form").hidden = !(fichaCriadora(current, session.uid, ativa.fichas) === ativa.id || ativa.ficha.admin === true);
  byId("ap-preferido-item").value = preferido ?? "";
  const escolhidas = prioridadesDa(current).filter(id => abertos.some(predio => predio.id === id));
  const porNome = abertos.toSorted((x, y) => x.nome.localeCompare(y.nome, "pt-BR"));
  for (let n = 1; n <= MAX_PRIORIDADES; n++) {
    const campo = byId(`ap-prioridade-${n}`);
    campo.replaceChildren(new Option("Nenhuma", ""), ...porNome.map(predio => new Option(predio.nome, predio.id)));
    campo.value = escolhidas[n - 1] ?? "";
  }
  byId("ap-recado").value = current.prioridadesFala ?? "";
  showTable(byId("ap-vila"), ["Ninja", "AP", "Título"], registros.map(registro =>
    [registro.nick, registro.pontos, tituloAP(registro.pontos) || "—"]), "Ninguém ganhou ou perdeu AP nesta vila ainda.");
  showTable(byId("ap-historico"), ["Data", "AP", "Motivo"], historico.map(entrada =>
    [entrada.criadoEm?.toDate().toLocaleString("pt-BR") ?? "—", entrada.valor > 0 ? `+${entrada.valor}` : entrada.valor, entrada.motivo]),
  "Nenhum registro seu nesta vila.");
  painel.hidden = false;
}

function mostrarVilas() {
  village.replaceChildren(...[...villages].map(([id, value]) => new Option(value.name ?? id, id)));
  village.closest("label").hidden = !villages.size;
  byId("stock-records").hidden = !villages.size;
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
      : banidaDe.length ? `${ativa.ficha.nick} foi banido por roubo e não vê mais o estoque de ${banidaDe.join(", ")}.`
      : `${ativa.ficha.nick} ainda não faz parte de uma vila. Só quem é da vila ou do clã consulta e deposita no estoque.`;
    return;
  }
  status.textContent = "Carregando estoque…";
  try {
    const [balances, changes, registros] = await Promise.all([
      villageBalances(selected),
      getDocs(movimentosDaVila(selected, 15)),
      // Com prédio de alarme, o líder vê no histórico quem roubou.
      current.creatorId === session.uid ? temAlarme(selected).then(tem => tem ? getDocs(roubosDoLider(session.uid, 50)) : null).catch(() => null) : null
    ]);
    const ladroes = new Map((registros?.docs ?? []).map(registro => [registro.id, registro.data().nick]));
    if (read !== villageRead) return;
    saldos = balances;
    showTable(items, ["Item", "Rank", "Saldo", ""], balances
      .map(item => [catalog.get(item.id) ?? item.id, ranks.get(item.id) || "—", item.quantity, ""]), "Nenhum saldo no estoque.");
    showTable(history, ["Data", "Item", "Saldo anterior → novo", "Motivo"], changes.docs.map(entry => {
      const change = entry.data();
      return [change.createdAt?.toDate().toLocaleString("pt-BR") ?? "—", catalog.get(change.itemId) ?? change.itemId,
        `${change.before} → ${change.after}`, ladroes.has(entry.id) ? `${change.reason}. Quem roubou: ${ladroes.get(entry.id)}` : change.reason];
    }), "Nenhuma movimentação.");
    // Gastar e corrigir: a ficha que criou a vila e o vice (as regras só aceitam vice pela ficha da própria conta).
    const canWrite = fichaCriadora(current, session.uid, ativa.fichas) === ativa.id
      || (ativa.id === session.uid && (current.vices ?? []).includes(ativa.id));
    form.hidden = !canWrite;
    status.textContent = canWrite ? `${ativa.ficha.nick} pode depositar, gastar e corrigir o saldo.` : `${ativa.ficha.nick} pode consultar o saldo e depositar itens da bolsa.`;
    await loadAP(selected, current, read, canWrite).catch(error => {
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
  const registros = await registrosDaFicha(ativa.id);
  const minhas = await vilasDaFicha(user.uid, ativa, registros);
  if (currentRevision !== revision) return;
  villages = minhas;
  banidaDe = registros.filter(registro => estaBanido(registro) && !minhas.has(registro.vilaId)).map(({ vilaNome }) => vilaNome);
  mostrarVilas();
  const requestedVillage = new URLSearchParams(location.search).get("vila");
  if (villages.has(requestedVillage)) village.value = requestedVillage;
  else if (requestedVillage) village.selectedIndex = -1;
  byId("stock-auth").textContent = "";
  byId("guild-stock-title").textContent = `Vilas de ${ficha.nick}`;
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
  const saldo = (await villageBalances(selected)).find(item => item.id === itemId)?.quantity ?? 0;
  if (operation === "set" && quantity > saldo) {
    status.textContent = `O saldo atual é ${saldo}. Para aumentar, deposite itens da bolsa.`;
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

for (const id of ["ap-item", "ap-quantidade"]) byId(id).addEventListener("input", mostrarPrevia);

byId("ap-form").addEventListener("submit", async event => {
  event.preventDefault();
  await entregar(selecionado(), byId("ap-quantidade").valueAsNumber, null, byId("ap-doar"));
});

// Tira da bolsa e põe no estoque; "predio" é a obra que recebe a doação, se houver.
async function entregar(item, quantidade, predio, botao) {
  const aviso = byId("ap-status");
  if (!item || botao.disabled || !session) return;
  if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > item.quantidade) {
    aviso.textContent = `Escolha de 1 a ${item.quantidade}.`;
    return;
  }
  const autor = session.uid, vilaId = village.value, fichaId = ativa.id;
  botao.disabled = village.disabled = true;
  aviso.textContent = "Entregando…";
  let entregue = 0, ganho = 0, falha = "";
  try {
    // O mesmo item pode estar em vários registros da bolsa: cada um é uma gravação completa.
    for (const parte of item.partes) {
      const leva = Math.min(parte.quantidade, quantidade - entregue);
      if (leva <= 0) break;
      const { valor } = await runTransaction(db, transaction =>
        depositar(transaction, { vilaId, fichaId, item, parte, quantidade:leva, predio, autor }));
      entregue += leva;
      ganho += valor;
    }
  } catch (error) {
    falha = error instanceof RangeError ? error.message : "Não foi possível depositar. Atualize a página e tente de novo.";
    console.error(error);
  } finally {
    botao.disabled = village.disabled = false;
  }
  if (session?.uid !== autor || village.value !== vilaId) return;
  if (entregue) await loadGuild();
  aviso.textContent = [entregue && `${entregue}× ${item.nome} ${predio ? `para ${predio.nome}` : "no estoque da vila"}${ganho ? `: +${ganho} AP` : ", sem render AP"}.`, falha].filter(Boolean).join(" ");
}

byId("ap-vila-form").addEventListener("submit", async event => {
  event.preventDefault();
  const vilaId = village.value, materialPreferido = byId("ap-preferido-item").value.trim();
  const prioridades = [...new Set([byId("ap-prioridade-1").value, byId("ap-prioridade-2").value].filter(Boolean))];
  const pedidos = { materialPreferido, prioridades, prioridadesFala:byId("ap-recado").value.trim(), prioridadesAutor:ativa.ficha.nick.slice(0, 60) };
  const aviso = byId("ap-status");
  if (materialPreferido && !catalog.has(materialPreferido)) {
    aviso.textContent = "Escolha um material da lista.";
    return;
  }
  try {
    await updateDoc(doc(db, "map_locations", vilaId), pedidos);
    // O mapa guarda os lugares por 10 minutos: sem esta lista ele lê os pedidos novos.
    try { localStorage.removeItem(`shogun-jidai:lugares:${auth.currentUser.uid}`); } catch { /* armazenamento bloqueado */ }
    Object.assign(villages.get(vilaId), pedidos);
    await loadGuild();
    aviso.textContent = "Pedidos da vila salvos.";
  } catch (error) {
    aviso.textContent = "Não foi possível salvar os pedidos da vila.";
    console.error(error);
  }
});

loadCatalog().catch(console.warn).finally(() => observeSession(user => {
  start(user).catch(error => {
    byId("stock-auth").textContent = "Não foi possível carregar a ficha e as vilas.";
    console.error(error);
  });
}));
