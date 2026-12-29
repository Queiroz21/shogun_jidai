// Contratos do submundo. contratos/{id}: o quadro, aberto a todos, sem o nome do cliente.
// contratos_sigilo/{id}: quem contratou e as instruções; só o cliente, o ninja que aceitou e a ADM leem.
// contratos_recibos/{recibo}: de qual contrato é o recibo gravado na ficha do cliente; ninguém lê, senão a ficha, que é aberta, entregaria o cliente.
// O prêmio sai da ficha do cliente ao criar e só volta a uma ficha quando o contrato se encerra.
import { db } from "./oauth.js";
import { CLAUSULAS, FAMA, contraCliente, contratoFechado } from "./fama-regras.js?v=1";
import { famaRef, gravarFama } from "./fama.js?v=2";
import { semanaAtual } from "./ap-regras.js?v=ap3";
import {
  collection, doc, getDoc, getDocs, limit, query, runTransaction, serverTimestamp, updateDoc, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const contratoRef = id => doc(db, "contratos", id);
const sigiloRef = id => doc(db, "contratos_sigilo", id);
const fichaRef = id => doc(db, "fichas", id);
const dados = snap => ({ id:snap.id, ...snap.data() });
const comSigilo = async contrato => ({ ...contrato, sigilo:(await getDoc(sigiloRef(contrato.id))).data() });
const recentes = lista => lista.sort((a, b) => (b.criadoEm?.toMillis() ?? 0) - (a.criadoEm?.toMillis() ?? 0));

export const quadro = async () => recentes((await getDocs(query(collection(db, "contratos"), where("estado", "==", "aberto"), limit(30)))).docs.map(dados));
export const emJulgamento = async () => Promise.all((await getDocs(query(collection(db, "contratos"), where("estado", "==", "disputa"), limit(30)))).docs.map(dados).map(comSigilo));
// Os que a ficha aceitou e os que ela pediu, até ela tirar da lista os que já acabaram.
export const aceitos = async fichaId => recentes(await Promise.all((await getDocs(query(collection(db, "contratos"), where("ninjaAtivo", "==", fichaId), limit(20)))).docs.map(dados).map(comSigilo)));
export async function pedidos(fichaId) {
  const { docs } = await getDocs(query(collection(db, "contratos_sigilo"), where("clienteAtivo", "==", fichaId), limit(20)));
  return recentes((await Promise.all(docs.map(async item => ({ ...dados(await getDoc(contratoRef(item.id))), sigilo:item.data() })))).filter(({ estado }) => estado));
}

// "junto" grava mais alguma coisa na mesma transação, já com o código do contrato.
export async function criarContrato({ clienteId, vila, instrucoes, ...pedido }, junto) {
  const contrato = doc(collection(db, "contratos")), recibo = `recibo-${doc(collection(db, "contratos_recibos")).id}`;
  await runTransaction(db, async transaction => {
    const cliente = (await transaction.get(fichaRef(clienteId))).data(), sobra = (cliente.ryous ?? 0) - pedido.premio;
    if (sobra < 0) throw new RangeError("Você não tem ryous suficientes para esse prêmio.");
    transaction.update(fichaRef(clienteId), { ryous:sobra, ultimaCompra:recibo });
    transaction.set(doc(db, "contratos_recibos", recibo), { contratoId:contrato.id });
    transaction.set(sigiloRef(contrato.id), { clienteId, clienteAtivo:clienteId, clienteNick:cliente.nick, vilaId:vila?.id ?? "", vilaNome:vila?.nome ?? "", instrucoes, recibo });
    transaction.set(contrato, { ...pedido, estado:"aberto", criadoEm:serverTimestamp(), ninjaId:null, ninjaNick:"", ninjaAtivo:null, aceitoEm:null,
      entregueEm:null, cena:"", cancelar:"", acusacao:"", motivo:"", prova:"", voltaPara:"", fechadoEm:null, destino:"", movimentoId:"" });
    junto?.(transaction, contrato.id);
  });
  return contrato.id;
}

// Muda o contrato conferindo antes se ele ainda está como a página mostrou.
async function mudar(id, estados, campos) {
  await runTransaction(db, async transaction => {
    const { estado } = (await transaction.get(contratoRef(id))).data();
    if (!estados.includes(estado)) throw new RangeError("Este contrato mudou enquanto você decidia. Atualize a página.");
    transaction.update(contratoRef(id), campos);
  });
}
export const aceitar = (id, { fichaId, nick }) => mudar(id, ["aberto"], { estado:"aceito", ninjaId:fichaId, ninjaAtivo:fichaId, ninjaNick:nick, aceitoEm:serverTimestamp() });
export const entregarContrato = (id, cena) => mudar(id, ["aceito"], { estado:"entregue", cena, cancelar:"", entregueEm:serverTimestamp() });
export const pedirCancelamento = (id, lado) => mudar(id, ["aceito", "entregue"], { cancelar:lado });
export const acusar = (contrato, acusacao, motivo) => mudar(contrato.id, [contrato.estado], { estado:"disputa", acusacao, motivo, voltaPara:contrato.estado, cancelar:"" });
export const semProva = contrato => mudar(contrato.id, ["disputa"], { estado:contrato.voltaPara, acusacao:"", motivo:"", voltaPara:"", aceitoEm:serverTimestamp(),
  entregueEm:contrato.voltaPara === "entregue" ? serverTimestamp() : null });
export const tirarDaLista = (id, lado) => lado === "ninja" ? updateDoc(contratoRef(id), { ninjaAtivo:null }) : updateDoc(sigiloRef(id), { clienteAtivo:null });

const FAMA_DO_FIM = {
  cumprido:{ tipo:"contrato", texto:"Cumpriu o contrato" },
  quebrado:{ tipo:"quebra", texto:"Quebrou o contrato" },
  traido:{ tipo:"traicao", texto:"Traiu o cliente do contrato" }
};
// Encerra o contrato: solta o prêmio e mexe na Fama do ninja, tudo junto ou nada. estado: cumprido, quebrado, traido ou cancelado.
export async function encerrar(id, estado, { autor, acusacao, prova } = {}) {
  return runTransaction(db, async transaction => {
    const [contrato, sigilo] = (await Promise.all([transaction.get(contratoRef(id)), transaction.get(sigiloRef(id))])).map(snap => snap.data());
    if (contratoFechado(contrato)) throw new RangeError("Este contrato já foi encerrado.");
    const destino = estado === "cumprido" ? "ninja" : "cliente", { ninjaId } = contrato;
    const recebe = destino === "ninja" ? ninjaId : sigilo.clienteId, fim = FAMA_DO_FIM[estado];
    const parRef = doc(db, "fama_pares", `${ninjaId}__${sigilo.clienteId}`);
    const [ficha, ninja, anterior, par] = (await Promise.all([transaction.get(fichaRef(recebe)),
      ...(fim ? [transaction.get(fichaRef(ninjaId)), transaction.get(famaRef(ninjaId))] : []),
      ...(estado === "cumprido" ? [transaction.get(parRef)] : [])])).map(snap => snap.data());
    let movimentoId = "", valor = 0;
    if (fim) {
      const tabela = FAMA.contrato[contrato.rank], semana = semanaAtual();
      const contratos = (par?.semana === semana ? par.contratos : 0) + 1;
      valor = estado === "traido" ? -FAMA.traicao : estado === "quebrado" ? -tabela : contratos <= FAMA.contratosPorCliente ? tabela : 0;
      ({ movimentoId } = gravarFama(transaction, { fichaId:ninjaId, ficha:ninja, anterior, tipo:fim.tipo, valor, autor,
        motivo:`${fim.texto} “${contrato.titulo}” (rank ${contrato.rank})`, extra:{ contratoId:id } }));
      if (estado === "cumprido") transaction.set(parRef, { semana, contratos, contratoId:id });
    }
    transaction.update(fichaRef(recebe), { ryous:(ficha.ryous ?? 0) + contrato.premio, ultimaCompra:destino === "ninja" ? id : sigilo.recibo ?? id });
    transaction.update(contratoRef(id), { estado, destino, movimentoId, fechadoEm:serverTimestamp(), ...(prova ? { acusacao, prova } : {}) });
    return { valor, premio:contrato.premio };
  });
}

// ---------- O que o site confere sozinho ----------
const ativo = ({ estado }) => ["aceito", "entregue"].includes(estado);
export const proibemRoubo = (contratos, vilaId) => contratos.filter(contrato => ativo(contrato) && contrato.clausulas.includes("roubo") && contrato.sigilo?.vilaId === vilaId);
export const proibemContra = (contratos, novo) => contratos.filter(contrato => ativo(contrato) && contrato.clausulas.includes("contra") && contraCliente(novo, contrato.sigilo));
// Encerra como traição cada contrato que a prova quebra. Uma falha não impede as outras.
export async function trair(contratos, acusacao, prova, autor) {
  for (const { id } of contratos) await encerrar(id, "traido", { autor, acusacao, prova }).catch(error => console.warn("Traição não registrada", error));
}
// Prazos que já venceram, dos dois lados, e roubos na vila do cliente. Devolve se algo mudou.
export async function conferir(contratos, lado, autor) {
  const agora = Date.now(), DIA = 24 * 60 * 60 * 1000;
  let mudou = false;
  for (const contrato of contratos) {
    const { id, estado, aceitoEm, entregueEm, dias, clausulas, sigilo, ninjaId } = contrato;
    try {
      if (ativo(contrato) && clausulas.includes("roubo") && sigilo?.vilaId) {
        const ap = (await getDoc(doc(db, "ap_vilas", `${sigilo.vilaId}__${ninjaId}`))).data();
        // Se o último movimento não for um roubo depois do aceite, o banco recusa e o contrato segue.
        if (ap?.banido && await encerrar(id, "traido", { autor, acusacao:"roubo", prova:ap.movimentoId }).then(() => true, () => false)) { mudou = true; continue; }
      }
      if (estado === "aceito" && agora > aceitoEm.toMillis() + dias * DIA) await encerrar(id, "quebrado", { autor });
      else if (lado === "ninja" && estado === "entregue" && agora > entregueEm.toMillis() + FAMA.diasParaPagar * DIA) await encerrar(id, "cumprido", { autor });
      else continue;
      mudou = true;
    } catch (error) { console.warn("Contrato não conferido", error); }
  }
  return mudou;
}
export const nomesDasClausulas = ids => ids.map(id => CLAUSULAS[id].nome);
