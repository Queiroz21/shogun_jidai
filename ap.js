// AP (Aprovação Pública): a reputação de uma ficha em cada vila.
// ap_vilas/{vilaId}__{fichaId}: total atual. .../historico/{id}: cada ganho ou perda, imutável.
// Os números daqui se repetem em firestore.rules (ap_vilas); mude os dois juntos.
import { db } from "./oauth.js";
import { fichaCriadora } from "./ficha-ativa.js";
import { stageStockChange, stockEntries } from "./estoque-vila.js?v=ap1";
import {
  collection, doc, getDocs, limit, orderBy, query, serverTimestamp, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export const AP = {
  inicialNoCla:25,
  heroiLocal:401,
  doacoesPorSemana:4,
  porRank:{ D:5, C:10, B:15 }, // E, A e S: valor ainda não definido
  bonusPreferido:10
};

// A semana vira segunda-feira, 0h de Brasília (3h UTC). 05/01/1970 foi uma segunda.
const SEGUNDA = Date.UTC(1970, 0, 5, 3), SEMANA = 7 * 24 * 60 * 60 * 1000;
export const semanaAtual = (agora = Date.now()) => Math.floor((agora - SEGUNDA) / SEMANA);
export const viradaDaSemana = (agora = Date.now()) => new Date(SEGUNDA + (semanaAtual(agora) + 1) * SEMANA);

export const apId = (vilaId, fichaId) => `${vilaId}__${fichaId}`;
export const tituloAP = pontos => pontos >= AP.heroiLocal ? "Herói local" : "";
export const valorDoacao = (rank, preferido) => AP.porRank[rank] ? AP.porRank[rank] + (preferido ? AP.bonusPreferido : 0) : 0;
export const doacoesUsadas = registro => registro?.semana === semanaAtual() ? registro.doacoes : 0;

const fold = text => String(text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Igual a isClanFicha nas regras: ninja ativo do clã que não começou como errante.
export const fichaDoCla = (ficha, vila) => Boolean(vila?.cla) && ficha.cla === vila.cla
  && ficha.progressionStatus !== "legacy_frozen" && ficha.origem?.tipo !== "errante";
export const apInicial = (ficha, vila) => fichaDoCla(ficha, vila) ? AP.inicialNoCla : 0;

// Vila criada pela própria ADM (bases de clã, Hinode) não torna a ADM parte dela. Igual a isStockMember nas regras.
const criadaPelaAdm = vila => vila.creatorId === vila.publishedBy || vila.creatorNick === "Administração";

// Vilas em que a ficha ativa é dona, membro ou ninja do clã.
// As regras do estoque olham a ficha da conta e as 3 últimas vinculadas.
export async function vilasDaFicha(uid, { id, ficha, fichas, ids }) {
  const doCla = ficha.cla && fichaDoCla(ficha, { cla:ficha.cla })
    && [uid, ...ids.filter(linked => linked !== uid).slice(-3)].includes(id);
  const lugares = collection(db, "map_locations");
  const [criadas, membro, cla] = await Promise.all([
    getDocs(query(lugares, where("creatorId", "==", uid))),
    getDocs(query(lugares, where("members", "array-contains", id))),
    doCla ? getDocs(query(lugares, where("cla", "==", ficha.cla))) : { docs:[] }
  ]);
  return new Map([...criadas.docs.filter(lugar => !criadaPelaAdm(lugar.data())
    && fichaCriadora(lugar.data(), uid, fichas) === id), ...cla.docs, ...membro.docs]
    .filter(lugar => lugar.data().type === "vila").map(lugar => [lugar.id, lugar.data()]));
}

export async function registrosDaFicha(fichaId) {
  const snap = await getDocs(query(collection(db, "ap_vilas"), where("fichaId", "==", fichaId)));
  return snap.docs.map(item => item.data());
}

export async function registrosDaVila(vilaId) {
  const snap = await getDocs(query(collection(db, "ap_vilas"), where("vilaId", "==", vilaId)));
  return snap.docs.map(item => item.data()).sort((a, b) => b.pontos - a.pontos);
}

export async function historicoAP(vilaId, fichaId, quantos = 10) {
  const snap = await getDocs(query(collection(db, "ap_vilas", apId(vilaId, fichaId), "historico"),
    orderBy("criadoEm", "desc"), limit(quantos)));
  return snap.docs.map(item => item.data());
}

// Linhas da tabela da ficha: vilas de que ela faz parte e as que ainda lembram dela.
export async function apDaFicha(uid, ativa) {
  const [vilas, registros] = await Promise.all([vilasDaFicha(uid, ativa), registrosDaFicha(ativa.id)]);
  const linhas = new Map([...vilas].map(([vilaId, vila]) =>
    [vilaId, { vilaId, nome:vila.name ?? vilaId, pontos:apInicial(ativa.ficha, vila) }]));
  for (const registro of registros) {
    linhas.set(registro.vilaId, { vilaId:registro.vilaId, nome:vilas.get(registro.vilaId)?.name ?? registro.vilaNome, pontos:registro.pontos });
  }
  return [...linhas.values()].sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome, "pt-BR"));
}

export async function mostrarAP(caixa, uid, ativa) {
  const corpo = caixa.querySelector("tbody");
  const linha = (...valores) => {
    const tr = corpo.insertRow();
    for (const valor of valores) tr.insertCell().textContent = valor;
    return tr;
  };
  corpo.replaceChildren();
  try {
    const linhas = ativa.ficha ? await apDaFicha(uid, ativa) : [];
    if (!linhas.length) linha("Nenhuma vila ainda").cells[0].colSpan = 2;
    for (const { nome, pontos } of linhas) {
      const tr = linha(nome, pontos);
      const titulo = tituloAP(pontos);
      if (titulo) tr.cells[0].append(Object.assign(document.createElement("small"), { textContent:titulo }));
    }
  } catch (error) {
    linha("Não foi possível carregar").cells[0].colSpan = 2;
    console.error("AP indisponível", error);
  }
}

// Itens da bolsa que valem AP. O código do estoque é o do catálogo; sem ele, sai do nome.
export async function itensParaDoar(fichaId, preferido) {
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
    const rank = item.ranking || item.rank || entrada?.rank;
    const itemId = entrada?.id ?? fold(nome).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100);
    const valor = valorDoacao(rank, itemId === preferido);
    if (!valor || !itemId) continue;
    const chave = `${itemId}\n${rank}`;
    const grupo = grupos.get(chave) ?? { bolsaId:registro.id, itemId, nome, rank, valor, preferido:itemId === preferido, quantidade:0 };
    grupo.quantidade += quantidade;
    grupos.set(chave, grupo);
  }
  return [...grupos.values()].sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome, "pt-BR"));
}

function gravar(transaction, { vilaId, vilaNome, fichaId, nick, ficha, vila, anterior, valor, tipo, motivo, autor, extra, contagem }) {
  const total = doc(db, "ap_vilas", apId(vilaId, fichaId));
  const movimento = doc(collection(total, "historico"));
  const antes = anterior?.pontos ?? apInicial(ficha, vila);
  transaction.set(total, { vilaId, vilaNome, fichaId, nick, pontos:antes + valor, movimentoId:movimento.id, ...contagem });
  transaction.set(movimento, { tipo, valor, antes, depois:antes + valor, motivo, autor, criadoEm:serverTimestamp(), ...extra });
  return antes + valor;
}

// Uma doação = uma unidade: sai da bolsa, entra no estoque da vila e soma a AP, tudo junto ou nada.
export async function doarItem(transaction, { vilaId, fichaId, item, autor }) {
  const [vilaSnap, fichaSnap, totalSnap, bolsaSnap] = await Promise.all([
    transaction.get(doc(db, "map_locations", vilaId)),
    transaction.get(doc(db, "fichas", fichaId)),
    transaction.get(doc(db, "ap_vilas", apId(vilaId, fichaId))),
    transaction.get(doc(db, "player_inventory", fichaId, "items", item.bolsaId))
  ]);
  const vila = vilaSnap.data(), ficha = fichaSnap.data(), bolsa = bolsaSnap.data();
  if (!vila || !ficha) throw new RangeError("Vila ou ficha não encontrada.");
  if (ficha.progressionStatus === "legacy_frozen") throw new RangeError("Ficha de legado não ganha AP.");
  if (!bolsa || bolsa.vendido || bolsa.forSale || bolsa.consumido) throw new RangeError(`${item.nome} não está mais na bolsa.`);
  const anterior = totalSnap.data();
  const usadas = doacoesUsadas(anterior);
  if (usadas >= AP.doacoesPorSemana) throw new RangeError("As doações desta semana já acabaram.");
  const valor = valorDoacao(item.rank, vila.materialPreferido === item.itemId);
  const estoque = await stageStockChange(transaction, { villageId:vilaId, itemId:item.itemId, operation:"add", quantity:1,
    reason:`Doação de ${ficha.nick}: ${item.nome}`.slice(0, 160), actor:autor });
  const restantes = (bolsa.quantidade ?? 1) - 1;
  const bolsaRef = doc(db, "player_inventory", fichaId, "items", item.bolsaId);
  if (restantes > 0) transaction.update(bolsaRef, { quantidade:restantes });
  else transaction.delete(bolsaRef);
  const pontos = gravar(transaction, { vilaId, vilaNome:vila.name ?? vilaId, fichaId, nick:ficha.nick, ficha, vila, anterior, valor,
    tipo:"doacao", motivo:`Doou ${item.nome} (rank ${item.rank})`.slice(0, 160), autor,
    extra:{ itemId:item.itemId, rank:item.rank, bolsaId:item.bolsaId, estoqueId:estoque[0].historyId },
    contagem:{ semana:semanaAtual(), doacoes:usadas + 1 } });
  return { valor, pontos };
}

// Lançamento da ADM: missão, roubo, prêmio, correção. Não mexe na contagem de doações.
export async function lancarAP(transaction, { vilaId, fichaId, valor, motivo, autor }) {
  const [vilaSnap, fichaSnap, totalSnap] = await Promise.all([
    transaction.get(doc(db, "map_locations", vilaId)),
    transaction.get(doc(db, "fichas", fichaId)),
    transaction.get(doc(db, "ap_vilas", apId(vilaId, fichaId)))
  ]);
  const vila = vilaSnap.data(), ficha = fichaSnap.data(), anterior = totalSnap.data();
  if (!vila || !ficha) throw new RangeError("Vila ou ficha não encontrada.");
  return gravar(transaction, { vilaId, vilaNome:vila.name ?? vilaId, fichaId, nick:ficha.nick, ficha, vila, anterior, valor,
    tipo:"adm", motivo, autor, extra:{}, contagem:{ semana:anterior?.semana ?? 0, doacoes:anterior?.doacoes ?? 0 } });
}
