// AP (Aprovação Pública): a reputação de uma ficha em cada vila.
// ap_vilas/{vilaId}__{fichaId}: total atual. .../historico/{id}: cada ganho ou perda, imutável.
import { db } from "./oauth.js";
import { fichaCriadora } from "./ficha-ativa.js";
import { lerListas, listasDaFicha, listasRef } from "./listas-vila.js?v=2";
import { prediosDaVila } from "./espionagem.js?v=revisao1";
import { prioridadesDa } from "./obras-vila.js?v=1";
import { stageStockChange, stockEntries } from "./estoque-vila.js?v=ap1";
import { AP, PREDIOS_DE_ALARME, ehNukenin, faixaAP, rankAP, semanaAtual, valorDoacao, valorRoubo, valorUnitario } from "./ap-regras.js?v=ap3";
import { famaPeloRoubo, famaRef, lerFama, pontosDe } from "./fama.js?v=2";
import { faixaFama, famaInicial } from "./fama-regras.js?v=1";
import {
  collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export const apId = (vilaId, fichaId) => `${vilaId}__${fichaId}`;
const daSemana = (registro, campo) => registro?.semana === semanaAtual() ? registro[campo] : 0;
export const doacoesUsadas = registro => daSemana(registro, "doacoes");
export const roubosUsados = registro => daSemana(registro, "roubos");

// Quem rouba é banido da vila. Os roubos de antes desta regra, sem o campo, também contam. Igual a estaBanido nas regras.
export const estaBanido = registro => registro?.banido ?? (registro?.roubos ?? 0) > 0;

const fold = text => String(text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Igual a isClanFicha nas regras: ninja ativo do clã que não começou como errante.
export const fichaDoCla = (ficha, vila) => Boolean(vila?.cla) && ficha.cla === vila.cla
  && ficha.progressionStatus !== "legacy_frozen" && ficha.origem?.tipo !== "errante";
export const apInicial = (ficha, vila) => fichaDoCla(ficha, vila) ? AP.inicialNoCla : 0;

// Vila criada pela própria ADM (bases de clã, Hinode) não torna a ADM parte dela. Igual a isStockMember nas regras.
export const criadaPelaAdm = vila => vila.creatorId === vila.publishedBy || vila.creatorNick === "Administração";

// Vilas em que a ficha ativa é dona, membro ou ninja do clã, menos as que a baniram.
// As regras do estoque olham a ficha da conta e as 3 últimas vinculadas.
export async function vilasDaFicha(uid, { id, ficha, fichas, ids }, registros = registrosDaFicha(id)) {
  const doCla = ficha.cla && fichaDoCla(ficha, { cla:ficha.cla })
    && [uid, ...ids.filter(linked => linked !== uid).slice(-3)].includes(id);
  const lugares = collection(db, "map_locations");
  const [historia, criadas, listadas, antigas, cla] = await Promise.all([
    registros,
    getDocs(query(lugares, where("creatorId", "==", uid))),
    listasDaFicha(id),
    // Vilas cujas listas a ADM ainda não trancou.
    getDocs(query(lugares, where("members", "array-contains", id))),
    doCla ? getDocs(query(lugares, where("cla", "==", ficha.cla))) : { docs:[] }
  ]);
  const membro = await Promise.all([...listadas].filter(([, listas]) => listas.members.includes(id)).map(([vilaId]) => getDoc(doc(lugares, vilaId))));
  const banida = new Set(historia.filter(estaBanido).map(({ vilaId }) => vilaId));
  const vilas = [...new Map([...criadas.docs.filter(lugar => !criadaPelaAdm(lugar.data())
    && fichaCriadora(lugar.data(), uid, fichas) === id), ...[...cla.docs, ...antigas.docs, ...membro].filter(lugar => !banida.has(lugar.id))]
    .filter(lugar => lugar.data()?.type === "vila").map(lugar => [lugar.id, lugar.data()]))];
  return new Map(await Promise.all(vilas.map(async ([vilaId, vila]) => [vilaId, { ...vila, ...(listadas.get(vilaId) ?? await lerListas(vilaId)) }])));
}

export async function registrosDaFicha(fichaId) {
  const snap = await getDocs(query(collection(db, "ap_vilas"), where("fichaId", "==", fichaId)));
  return snap.docs.map(item => item.data());
}

export async function registrosDaVila(vilaId) {
  const snap = await getDocs(query(collection(db, "ap_vilas"), where("vilaId", "==", vilaId)));
  return snap.docs.map(item => item.data()).sort((a, b) => b.pontos - a.pontos);
}

// A vila tem um prédio de alarme construído no mapa central ou em algum lote?
export async function temAlarme(vilaId) {
  const predios = await prediosDaVila(vilaId);
  return PREDIOS_DE_ALARME.some(id => predios.includes(id));
}

export const roubosDoLider = (uid, quantos) => query(collection(db, "roubos_vilas", uid, "registros"), orderBy("criadoEm", "desc"), limit(quantos));
export const movimentosDaVila = (vilaId, quantos) => query(collection(db, "guild_stock", vilaId, "history"), orderBy("createdAt", "desc"), limit(quantos));

export async function historicoAP(vilaId, fichaId, quantos = 10) {
  const snap = await getDocs(query(collection(db, "ap_vilas", apId(vilaId, fichaId), "historico"),
    orderBy("criadoEm", "desc"), limit(quantos)));
  return snap.docs.map(item => item.data());
}

// Linhas da tabela da ficha: vilas de que ela faz parte e as que ainda lembram dela.
export async function apDaFicha(uid, ativa) {
  const registros = await registrosDaFicha(ativa.id);
  const vilas = await vilasDaFicha(uid, ativa, registros);
  const linhas = new Map([...vilas].map(([vilaId, vila]) =>
    [vilaId, { vilaId, nome:vila.name ?? vilaId, pontos:apInicial(ativa.ficha, vila) }]));
  for (const registro of registros) {
    linhas.set(registro.vilaId, { vilaId:registro.vilaId, nome:vilas.get(registro.vilaId)?.name ?? registro.vilaNome, pontos:registro.pontos,
      banido:estaBanido(registro) && !vilas.has(registro.vilaId) });
  }
  return [...linhas.values()].sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome, "pt-BR"));
}

// Nukenin em alguma vila: a ficha vira um cartaz de procurado, com a bandana riscada.
const bandanaRiscada = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="112" viewBox="0 0 120 56" aria-hidden="true"><path d="M0 14h120v28H0z" fill="#33251a"/>
  <rect x="18" y="6" width="84" height="44" rx="6" fill="#8f8b80" stroke="#3a2c1f" stroke-width="3"/>
  <g fill="#3a2c1f"><circle cx="26" cy="14" r="2.2"/><circle cx="26" cy="42" r="2.2"/><circle cx="94" cy="14" r="2.2"/><circle cx="94" cy="42" r="2.2"/></g>
  <text x="60" y="38" text-anchor="middle" font-size="28" font-family="serif" fill="#3a2c1f">忍</text>
  <path d="M10 34 111 21l-1 5L11 39z" fill="#8c1c13"/></svg>`;
const juntar = nomes => new Intl.ListFormat("pt-BR").format(nomes);
function marcarProcurado(caixa, vilas) {
  const cartaz = caixa.closest(".ficha-header");
  cartaz.classList.toggle("procurado", vilas.length > 0);
  cartaz.querySelector(".nukenin-marca")?.remove();
  if (!vilas.length) return;
  const marca = document.createElement("div");
  marca.className = "nukenin-marca";
  marca.innerHTML = bandanaRiscada;
  marca.append(Object.assign(document.createElement("strong"), { textContent:"Nukenin" }),
    Object.assign(document.createElement("small"), { textContent:`Procurado por ${juntar(vilas)}` }));
  cartaz.querySelector(".ficha-acoes").append(marca);
}

// Devolve o que a imagem da ficha usa: a AP de cada vila e, se for de um Nukenin, os dados do cartaz.
export async function mostrarAP(caixa, uid, ativa) {
  const corpo = caixa.querySelector("tbody");
  const linha = (...valores) => {
    const tr = corpo.insertRow();
    for (const valor of valores) tr.insertCell().textContent = valor;
    return tr;
  };
  corpo.replaceChildren();
  try {
    const [linhas, fama] = ativa.ficha ? await Promise.all([apDaFicha(uid, ativa), lerFama(ativa.id)]) : [[], null];
    // A Fama no Submundo só aparece para quem é errante ou já tem história por lá.
    const submundo = fama || famaInicial(ativa.ficha) ? { nome:"Fama no submundo", pontos:pontosDe(fama, ativa.ficha), titulo:faixaFama(pontosDe(fama, ativa.ficha)).nome } : null;
    if (!linhas.length && !submundo) linha("Nenhuma vila ainda").cells[0].colSpan = 2;
    const procuram = linhas.filter(({ pontos }) => ehNukenin(pontos)).map(({ nome }) => nome);
    marcarProcurado(caixa, procuram);
    for (const { nome, pontos, banido } of linhas) {
      const tr = linha(nome, pontos);
      const titulo = [faixaAP(pontos), banido && "banido"].filter(Boolean).join(" · ");
      if (titulo) tr.cells[0].append(Object.assign(document.createElement("small"), { textContent:titulo }));
    }
    if (submundo) {
      const tr = linha("", submundo.pontos);
      tr.cells[0].append(Object.assign(document.createElement("a"), { href:"submundo.html", textContent:submundo.nome }),
        Object.assign(document.createElement("small"), { textContent:submundo.titulo }));
    }
    return {
      ap:[...linhas.map(({ nome, pontos, banido }) => ({ nome, pontos, banido, titulo:banido ? "Banido" : faixaAP(pontos) })),
        ...(submundo ? [{ ...submundo, sigla:"Fama" }] : [])],
      procurado:procuram.length ? { vilas:juntar(procuram), marca:bandanaRiscada } : null
    };
  } catch (error) {
    linha("Não foi possível carregar").cells[0].colSpan = 2;
    console.error("AP indisponível", error);
    return { ap:[], procurado:null };
  }
}

// Itens livres da bolsa, juntos por item e rank. O código do estoque é o do catálogo; sem ele, sai do nome.
export async function itensDaBolsa(fichaId, preferido) {
  const [snap, catalogo] = await Promise.all([getDocs(collection(db, "player_inventory", fichaId, "items")), stockEntries()]);
  const porNome = new Map([...catalogo.values()].map(item => [fold(item.nome), item]));
  const grupos = new Map();
  for (const registro of snap.docs) {
    const item = registro.data();
    const quantidade = item.quantidade ?? 1;
    if (item.vendido || item.forSale || item.consumido || !Number.isSafeInteger(quantidade) || quantidade < 1) continue;
    const nome = item.nome || item.name || "Item";
    const codigo = fold(item.catalogId).replace(/^(basico-|oficio-)/, "");
    const entrada = catalogo.get(codigo) ?? porNome.get(fold(nome));
    const rank = item.ranking || item.rank || entrada?.rank || "";
    const itemId = entrada?.id ?? fold(nome).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
    if (!itemId) continue;
    const chave = `${itemId}\n${rank}`;
    const grupo = grupos.get(chave) ?? { itemId, nome, rank, entrada, preferido:itemId === preferido,
      valor:valorUnitario(rank, itemId === preferido), quantidade:0, partes:[] };
    grupo.quantidade += quantidade;
    grupo.partes.push({ bolsaId:registro.id, quantidade });
    grupos.set(chave, grupo);
  }
  return [...grupos.values()].sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome, "pt-BR"));
}

function gravar(transaction, { vilaId, vilaNome, fichaId, nick, ficha, vila, anterior, valor, tipo, motivo, autor, extra, contagem, banido = estaBanido(anterior) }) {
  const total = doc(db, "ap_vilas", apId(vilaId, fichaId));
  const movimento = doc(collection(total, "historico"));
  const antes = anterior?.pontos ?? apInicial(ficha, vila);
  if (antes + valor < AP.minimo) throw new RangeError(`A AP não passa de ${AP.minimo}.`);
  transaction.set(total, { vilaId, vilaNome, fichaId, nick, pontos:antes + valor, movimentoId:movimento.id, banido, ...contagem });
  transaction.set(movimento, { tipo, valor, antes, depois:antes + valor, motivo, autor, criadoEm:serverTimestamp(), ...extra });
  return { pontos:antes + valor, movimentoId:movimento.id };
}

// Depósito: sai da bolsa e entra no estoque, tudo junto ou nada. Cada unidade é uma doação;
// as que passam do limite da semana entram no estoque sem render AP. "predio" é a obra que recebe a doação, se houver.
export async function depositar(transaction, { vilaId, fichaId, item, parte, quantidade, predio = null, autor }) {
  const bolsaRef = doc(db, "player_inventory", fichaId, "items", parte.bolsaId);
  const [vilaSnap, fichaSnap, totalSnap, bolsaSnap] = await Promise.all([
    transaction.get(doc(db, "map_locations", vilaId)),
    transaction.get(doc(db, "fichas", fichaId)),
    transaction.get(doc(db, "ap_vilas", apId(vilaId, fichaId))),
    transaction.get(bolsaRef)
  ]);
  const vila = vilaSnap.data(), ficha = fichaSnap.data(), bolsa = bolsaSnap.data();
  if (!vila || !ficha) throw new RangeError("Vila ou ficha não encontrada.");
  const naBolsa = bolsa?.quantidade ?? 1;
  if (!bolsa || bolsa.vendido || bolsa.forSale || bolsa.consumido || naBolsa < quantidade) {
    throw new RangeError(`A bolsa não tem mais ${quantidade} de ${item.nome}.`);
  }
  const anterior = totalSnap.data();
  if (estaBanido(anterior)) throw new RangeError("Você foi banido desta vila e não pode mais depositar.");
  const usadas = doacoesUsadas(anterior);
  const rank = rankAP(item.rank);
  const contadas = rank && ficha.progressionStatus !== "legacy_frozen" ? Math.min(quantidade, AP.doacoesPorSemana - usadas) : 0;
  const obra = Boolean(predio && prioridadesDa(vila).includes(predio.id));
  const destino = predio ? ` para ${predio.nome}` : "";
  const [{ historyId }] = await stageStockChange(transaction, { villageId:vilaId, itemId:item.itemId, operation:"add", quantity:quantidade,
    reason:`Depósito de ${ficha.nick}: ${item.nome}${destino}`.slice(0, 160), actor:autor,
    bag:{ fichaId, bolsaId:parte.bolsaId } });
  if (naBolsa > quantidade) transaction.update(bolsaRef, { quantidade:naBolsa - quantidade });
  else transaction.delete(bolsaRef);
  if (contadas <= 0) return { valor:0, contadas:0 };
  const valor = valorDoacao(rank, contadas, { preferido:vila.materialPreferido === item.itemId, prioridade:obra });
  gravar(transaction, { vilaId, vilaNome:vila.name ?? vilaId, fichaId, nick:ficha.nick, ficha, vila, anterior, valor,
    tipo:"doacao", motivo:`Doou ${contadas}× ${item.nome} (rank ${item.rank})${destino}`.slice(0, 160), autor,
    extra:{ itemId:item.itemId, rank, unidades:contadas, obra, predio:predio?.id ?? "", bolsaId:parte.bolsaId, estoqueId:historyId },
    contagem:{ semana:semanaAtual(), doacoes:usadas + contadas, roubos:roubosUsados(anterior) } });
  return { valor, contadas };
}

// Roubo: sai do estoque, entra na bolsa, desconta a AP e bane a ficha da vila, tudo junto ou nada. Ninguém precisa aprovar.
export async function roubar(transaction, { vilaId, fichaId, item, quantidade, pontosVistos, autor }) {
  const [vilaSnap, fichaSnap, totalSnap, listasSnap, famaSnap] = await Promise.all([
    transaction.get(doc(db, "map_locations", vilaId)),
    transaction.get(doc(db, "fichas", fichaId)),
    transaction.get(doc(db, "ap_vilas", apId(vilaId, fichaId))),
    transaction.get(listasRef(vilaId)),
    transaction.get(famaRef(fichaId))
  ]);
  const vila = vilaSnap.data(), ficha = fichaSnap.data(), anterior = totalSnap.data(), listas = listasSnap.data() ?? vila;
  if (!vila || !ficha) throw new RangeError("Vila ou ficha não encontrada.");
  if ((anterior?.pontos ?? apInicial(ficha, vila)) !== pontosVistos) throw new RangeError("Sua AP mudou enquanto você decidia. Confira os números e tente de novo.");
  if (estaBanido(anterior)) throw new RangeError("Você já foi banido desta vila.");
  const usados = roubosUsados(anterior);
  if (usados + quantidade > AP.roubosPorSemana) throw new RangeError("O limite de roubos desta semana já acabou.");
  const valor = valorRoubo(item.rank, quantidade, vila.materialPreferido === item.itemId);
  const [{ historyId }] = await stageStockChange(transaction, { villageId:vilaId, itemId:item.itemId, operation:"spend", quantity:quantidade,
    reason:`Roubo: ${quantidade}× ${item.nome}`.slice(0, 160), actor:"oculto" });
  // Os moradores veem só que houve roubo. Quem foi fica num registro que só o líder da vila (e a ADM) lê.
  transaction.set(doc(db, "roubos_vilas", vila.creatorId, "registros", historyId), { vilaId, vilaNome:vila.name ?? vilaId, fichaId, nick:ficha.nick,
    nome:item.nome, unidades:quantidade, criadoEm:serverTimestamp() });
  // Mesmo código da saída do estoque: é assim que as regras do banco reconhecem o item.
  transaction.set(doc(db, "player_inventory", fichaId, "items", historyId), { nome:item.nome, ranking:item.rank, type:item.tipo,
    catalogId:item.itemId, quantidade, vilaRoubada:vilaId, origem:`Roubado de ${vila.name ?? vilaId}`, adquiridoEm:serverTimestamp() });
  const { pontos, movimentoId } = gravar(transaction, { vilaId, vilaNome:vila.name ?? vilaId, fichaId, nick:ficha.nick, ficha, vila, anterior, valor,
    tipo:"roubo", motivo:`Roubou ${quantidade}× ${item.nome} (rank ${item.rank})`.slice(0, 160), autor,
    extra:{ itemId:item.itemId, rank:rankAP(item.rank), unidades:quantidade, obra:false, estoqueId:historyId },
    contagem:{ semana:semanaAtual(), doacoes:doacoesUsadas(anterior), roubos:usados + quantidade }, banido:true });
  // O submundo admira quem rouba uma vila.
  famaPeloRoubo(transaction, { vilaId, fichaId, ficha, anterior:famaSnap.data(), item, quantidade, movimentoId, autor });
  const lugar = (listas.members ?? []).indexOf(fichaId);
  if (lugar >= 0) {
    transaction.update(listasSnap.ref, { members:listas.members.toSpliced(lugar, 1), memberNicks:(listas.memberNicks ?? []).toSpliced(lugar, 1),
      ...(listas.vices?.includes(fichaId) ? { vices:listas.vices.filter(id => id !== fichaId) } : {}) });
  }
  return { valor, pontos, movimentoId };
}

// Lançamento da ADM, junto com o XP da cena: missão, rota, construção, prêmio, correção. Não mexe na contagem de doações.
// Faz as leituras e devolve a função que grava. Com perdoar, a ficha deixa de ser banida da vila.
export async function prepararAP(transaction, { vilaId, fichaId, valor, motivo, autor, perdoar }) {
  const [vilaSnap, fichaSnap, totalSnap] = await Promise.all([
    transaction.get(doc(db, "map_locations", vilaId)),
    transaction.get(doc(db, "fichas", fichaId)),
    transaction.get(doc(db, "ap_vilas", apId(vilaId, fichaId)))
  ]);
  const vila = vilaSnap.data(), ficha = fichaSnap.data(), anterior = totalSnap.data();
  if (!vila || !ficha) throw new RangeError("Vila ou ficha não encontrada.");
  return () => gravar(transaction, { vilaId, vilaNome:vila.name ?? vilaId, fichaId, nick:ficha.nick, ficha, vila, anterior, valor,
    tipo:"adm", motivo, autor, extra:{}, contagem:{ semana:anterior?.semana ?? 0, doacoes:anterior?.doacoes ?? 0, roubos:anterior?.roubos ?? 0 },
    ...(perdoar ? { banido:false } : {}) }).pontos;
}
