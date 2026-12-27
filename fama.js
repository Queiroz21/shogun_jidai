// Fama no Submundo: a reputação da ficha fora das vilas.
// fama/{fichaId}: total atual. .../historico/{id}: cada ganho ou perda, imutável.
import { db } from "./oauth.js";
import { FAMA, famaDoRoubo, famaInicial, valorEntrega } from "./fama-regras.js?v=1";
import { semanaAtual } from "./ap-regras.js?v=ap3";
import {
  collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

export const famaRef = fichaId => doc(db, "fama", fichaId);
export const lerFama = async fichaId => (await getDoc(famaRef(fichaId))).data() ?? null;
export const pontosDe = (registro, ficha) => registro?.pontos ?? famaInicial(ficha);
export const entregasUsadas = registro => registro?.semana === semanaAtual() ? registro.entregas : 0;
export async function historicoFama(fichaId, quantos = 10) {
  const snap = await getDocs(query(collection(famaRef(fichaId), "historico"), orderBy("criadoEm", "desc"), limit(quantos)));
  return snap.docs.map(item => item.data());
}

// Grava o total e a linha do histórico. "id" repete o código do roubo na AP, para cada roubo contar uma vez só.
export function gravarFama(transaction, { fichaId, ficha, anterior, tipo, valor, motivo, autor, extra = {}, entregas = 0, id }) {
  const historico = collection(famaRef(fichaId), "historico"), movimento = id ? doc(historico, id) : doc(historico);
  const antes = pontosDe(anterior, ficha), pontos = antes + valor;
  if (pontos < FAMA.minimo) throw new RangeError(`A Fama não passa de ${FAMA.minimo}.`);
  transaction.set(famaRef(fichaId), { fichaId, nick:ficha.nick, pontos, movimentoId:movimento.id,
    ...(tipo === "entrega" ? { semana:semanaAtual(), entregas:entregasUsadas(anterior) + entregas }
      : { semana:anterior?.semana ?? 0, entregas:anterior?.entregas ?? 0 }) });
  transaction.set(movimento, { tipo, valor, antes, depois:pontos, motivo:motivo.slice(0, 160), autor, criadoEm:serverTimestamp(), ...extra });
  return { movimentoId:movimento.id, pontos };
}

export const famaPeloRoubo = (transaction, { vilaId, fichaId, ficha, anterior, item, quantidade, movimentoId, autor }) =>
  gravarFama(transaction, { fichaId, ficha, anterior, tipo:"roubo", valor:famaDoRoubo(item.rank, quantidade), id:movimentoId, autor,
    motivo:`Roubou ${quantidade}× ${item.nome} (rank ${item.rank}) de uma vila`, extra:{ vilaId } });

// Entrega ao submundo: o item some da bolsa e rende Fama, tudo junto ou nada.
export async function entregarAoSubmundo(transaction, { fichaId, item, parte, quantidade, autor }) {
  const bolsaRef = doc(db, "player_inventory", fichaId, "items", parte.bolsaId);
  const [fichaSnap, famaSnap, bolsaSnap] = await Promise.all([
    transaction.get(doc(db, "fichas", fichaId)), transaction.get(famaRef(fichaId)), transaction.get(bolsaRef)]);
  const bolsa = bolsaSnap.data(), anterior = famaSnap.data(), naBolsa = bolsa?.quantidade ?? 1;
  if (!bolsa || bolsa.vendido || bolsa.forSale || bolsa.consumido || naBolsa < quantidade) throw new RangeError(`A bolsa não tem mais ${quantidade} de ${item.nome}.`);
  if (entregasUsadas(anterior) + quantidade > FAMA.entregasPorSemana) throw new RangeError("As entregas desta semana já acabaram.");
  if (naBolsa > quantidade) transaction.update(bolsaRef, { quantidade:naBolsa - quantidade });
  else transaction.delete(bolsaRef);
  const valor = valorEntrega(item.rank, quantidade);
  const { pontos } = gravarFama(transaction, { fichaId, ficha:fichaSnap.data(), anterior, tipo:"entrega", valor, autor, entregas:quantidade,
    motivo:`Entregou ${quantidade}× ${item.nome} (rank ${item.rank}) ao submundo`, extra:{ bolsaId:parte.bolsaId, unidades:quantidade } });
  return { valor, pontos };
}

// Lançamento da ADM, junto com o XP da cena: território tomado, prêmio, correção. Faz as leituras e devolve a função que grava.
export async function prepararFama(transaction, { fichaId, valor, motivo, autor }) {
  const [fichaSnap, famaSnap] = await Promise.all([transaction.get(doc(db, "fichas", fichaId)), transaction.get(famaRef(fichaId))]);
  return () => gravarFama(transaction, { fichaId, ficha:fichaSnap.data(), anterior:famaSnap.data(), tipo:"adm", valor, motivo, autor }).pontos;
}
