// Empréstimos entre jogadores no submundo.
// emprestimos/{id}: o pedido e depois a dívida. "interessados" são as fichas que ainda veem o empréstimo: uma consulta só acha todos.
// emprestimos/{id}/ofertas/{fichaId}: a oferta de cada agiota, com o dinheiro já fora da ficha dele. Sumir a oferta devolve o dinheiro.
// emprestimos_devedores/{fichaId}: o empréstimo aberto da ficha (um por vez) e a semana em que ela já ganhou Fama por pagar em dia.
// "cacada": o contrato que pôs o devedor a prêmio e quanto da dívida vai para quem o capturar. Essa parte fica no empréstimo até o caçador recolher.
// Item preso ou pago em item fica guardado dentro do empréstimo até o dono certo recolher.
import { db } from "./oauth.js";
import { AGIOTAGEM, cacadorPendente, caloteEm, devido, encerrado, fechaEm, jurosDe, multa, parteDoCacador, tetoDe, venceEm } from "./agiotagem-regras.js?v=1";
import { criarContrato } from "./contratos.js?v=3";
import { famaRef, gravarFama, pontosDe } from "./fama.js?v=2";
import { semanaAtual } from "./ap-regras.js?v=ap3";
import {
  collection, doc, getDoc, getDocs, limit, query, runTransaction, serverTimestamp, updateDoc, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const emprestimoRef = id => doc(db, "emprestimos", id);
const ofertaRef = (id, fichaId) => doc(db, "emprestimos", id, "ofertas", fichaId);
const devedorRef = fichaId => doc(db, "emprestimos_devedores", fichaId);
const fichaRef = id => doc(db, "fichas", id);
const bolsaRef = (fichaId, itemId) => doc(db, "player_inventory", fichaId, "items", itemId);
const marca = id => `emprestimo-${id}`;
const MUDOU = "Este empréstimo mudou enquanto você decidia. Atualize a página.";
const ler = async (transaction, ...refs) => (await Promise.all(refs.map(ref => transaction.get(ref)))).map(snap => snap.data());

export async function meusEmprestimos(fichaId) {
  const { docs } = await getDocs(query(collection(db, "emprestimos"), where("interessados", "array-contains", fichaId), limit(30)));
  return Promise.all(docs.map(async item => {
    const emprestimo = { id:item.id, ...item.data() }, { devedorId, credorId, estado } = emprestimo;
    if (devedorId === fichaId) return { ...emprestimo, contrato:emprestimo.cacada ? (await getDoc(doc(db, "contratos", emprestimo.cacada.contratoId))).data() : null, lado:"devedor", ofertas:estado === "aberto" ? await ofertasDe(item.id) : [] };
    const contrato = emprestimo.cacada ? (await getDoc(doc(db, "contratos", emprestimo.cacada.contratoId))).data() : null;
    if (credorId === fichaId) return { ...emprestimo, contrato, lado:"credor" };
    if (emprestimo.cacadorId === fichaId) return { ...emprestimo, lado:"cacador" };
    return { ...emprestimo, lado:"convidado", minhaOferta:(await getDoc(ofertaRef(item.id, fichaId))).data() ?? null };
  })).then(lista => lista.sort((a, b) => (b.criadoEm?.toMillis() ?? 0) - (a.criadoEm?.toMillis() ?? 0)));
}
const ofertasDe = async id => (await getDocs(collection(db, "emprestimos", id, "ofertas"))).docs.map(item => item.data())
  .sort((a, b) => a.juros + (a.item?.valor ?? 0) - b.juros - (b.item?.valor ?? 0));

export async function pedir({ fichaId, agiotas, valor, dias, motivo, garantia }) {
  const novo = doc(collection(db, "emprestimos"));
  await runTransaction(db, async transaction => {
    const [ficha, fama, registro] = await ler(transaction, fichaRef(fichaId), famaRef(fichaId), devedorRef(fichaId));
    if (registro?.emprestimoId) throw new RangeError("Você já tem um empréstimo aberto.");
    if (valor > tetoDe(pontosDe(fama, ficha))) throw new RangeError("Sua Fama ainda não libera esse valor.");
    transaction.set(devedorRef(fichaId), { emprestimoId:novo.id, semana:registro?.semana ?? 0 });
    transaction.set(novo, { devedorId:fichaId, devedorNick:ficha.nick, valor, dias, motivo, garantiaOferta:garantia, interessados:[fichaId, ...agiotas],
      estado:"aberto", criadoEm:serverTimestamp(), credorId:"", credorNick:"", juros:0, item:null, inicioEm:null, garantia:null, garantiaPara:"", garantiaSaiu:"",
      itemPago:null, itemSaiu:"", divida:0, pago:0, fechadoEm:null, movimentoId:"", famaId:"",
      cacada:null, cacadorId:"", cacadorNick:"", paraCacador:0, sacado:0 });
  });
}

export const ofertar = (id, { fichaId, taxa, item, garantia }) => runTransaction(db, async transaction => {
  const [emprestimo, ficha, antiga] = await ler(transaction, emprestimoRef(id), fichaRef(fichaId), ofertaRef(id, fichaId));
  if (emprestimo.estado !== "aberto" || antiga) throw new RangeError(MUDOU);
  const { valor } = emprestimo, sobra = (ficha.ryous ?? 0) - valor;
  if (sobra < 0) throw new RangeError("Você não tem ryous suficientes para emprestar esse valor.");
  transaction.update(fichaRef(fichaId), { ryous:sobra, ultimaCompra:marca(id) });
  transaction.set(ofertaRef(id, fichaId), { credorId:fichaId, credorNick:ficha.nick, valor, taxa, juros:jurosDe(valor, taxa), item, garantia, criadoEm:serverTimestamp() });
});

export const retirarOferta = (id, fichaId) => runTransaction(db, async transaction => {
  const [emprestimo, oferta, ficha] = await ler(transaction, emprestimoRef(id), ofertaRef(id, fichaId), fichaRef(fichaId));
  if (!oferta || emprestimo.credorId === fichaId) throw new RangeError(MUDOU);
  transaction.update(fichaRef(fichaId), { ryous:(ficha.ryous ?? 0) + oferta.valor, ultimaCompra:marca(id) });
  transaction.delete(ofertaRef(id, fichaId));
});

export const sair = async ({ id, interessados }, fichaId) => updateDoc(emprestimoRef(id), { interessados:interessados.filter(outro => outro !== fichaId) });

// Uma unidade sai da bolsa para dentro do empréstimo. Devolve a cópia que fica guardada, com o registro de onde saiu.
function tirarDaBolsa(transaction, id, fichaId, bolsaId, item) {
  if (!item || item.vendido || item.forSale || item.consumido) throw new RangeError("O item não está mais livre na bolsa.");
  const { usadoEm, ...copia } = item, quantidade = item.quantidade ?? 1;
  transaction.update(bolsaRef(fichaId, bolsaId), quantidade > 1 ? { quantidade:quantidade - 1, usadoEm:marca(id) } : { vendido:true, vendidoEm:serverTimestamp(), usadoEm:marca(id) });
  return { ...copia, quantidade:1, daBolsa:bolsaId };
}

export const aceitar = (id, credorId) => runTransaction(db, async transaction => {
  const [emprestimo, oferta] = await ler(transaction, emprestimoRef(id), ofertaRef(id, credorId));
  if (emprestimo.estado !== "aberto") throw new RangeError(MUDOU);
  if (!oferta) throw new RangeError("Este agiota retirou a oferta.");
  const { devedorId, garantiaOferta } = emprestimo;
  const [ficha, item] = await ler(transaction, fichaRef(devedorId), ...(oferta.garantia ? [bolsaRef(devedorId, garantiaOferta.bolsaId)] : []));
  const garantia = oferta.garantia ? tirarDaBolsa(transaction, id, devedorId, garantiaOferta.bolsaId, item) : null;
  transaction.update(fichaRef(devedorId), { ryous:(ficha.ryous ?? 0) + emprestimo.valor, ultimaCompra:marca(id) });
  transaction.update(emprestimoRef(id), { estado:"ativo", credorId, credorNick:oferta.credorNick, juros:oferta.juros, item:oferta.item, garantia, inicioEm:serverTimestamp() });
});

// Libera o devedor para pedir de novo.
const soltar = (transaction, { devedorId }) => transaction.update(devedorRef(devedorId), { emprestimoId:"" });
export const cancelar = id => runTransaction(db, async transaction => {
  const [emprestimo] = await ler(transaction, emprestimoRef(id));
  if (emprestimo.estado !== "aberto") throw new RangeError(MUDOU);
  soltar(transaction, emprestimo);
  transaction.update(emprestimoRef(id), { estado:"cancelado", fechadoEm:serverTimestamp() });
});
export const perdoar = id => runTransaction(db, async transaction => {
  const [emprestimo] = await ler(transaction, emprestimoRef(id));
  if (!["ativo", "calote"].includes(emprestimo.estado)) throw new RangeError(MUDOU);
  if (cacadorPendente(emprestimo)) throw new RangeError(`Parte desta dívida já é de ${emprestimo.cacadorNick}, que capturou o devedor.`);
  soltar(transaction, emprestimo);
  transaction.update(emprestimoRef(id), { estado:"perdoado", fechadoEm:serverTimestamp(), ...(emprestimo.estado === "ativo" ? { garantiaPara:"devedor" } : {}) });
});
export const darPrazo = ({ id, dias }, mais) => updateDoc(emprestimoRef(id), { dias:dias + mais });

// Põe o devedor a prêmio: um contrato comum contra ele, com ryous presos, mais uma parte da dívida.
export const colocarAPremio = ({ id, credorId, devedorId, devedorNick }, { rank, premio, parte, dias, resumo }) => criarContrato({ clienteId:credorId, vila:null, instrucoes:"",
  titulo:`A PRÊMIO: ${devedorNick}`.slice(0, 80), resumo, rank, premio, dias, clausulas:[], alvoTipo:"ninja", alvoId:devedorId, alvoNome:devedorNick },
(transaction, contratoId) => transaction.update(emprestimoRef(id), { cacada:{ contratoId, parte } }));
// O contrato foi cumprido: a parte prometida passa a ser do ninja que capturou.
const ligarCacador = ({ id, interessados }, { ninjaId, ninjaNick }) => updateDoc(emprestimoRef(id), { cacadorId:ninjaId, cacadorNick:ninjaNick,
  interessados:interessados.includes(ninjaId) ? interessados : [...interessados, ninjaId] });
const sacar = (id, fichaId) => runTransaction(db, async transaction => {
  const [{ paraCacador, sacado }, ficha] = await ler(transaction, emprestimoRef(id), fichaRef(fichaId)), valor = paraCacador - sacado;
  if (valor <= 0) return 0;
  transaction.update(fichaRef(fichaId), { ryous:(ficha.ryous ?? 0) + valor, ultimaCompra:marca(id) });
  transaction.update(emprestimoRef(id), { sacado:paraCacador });
  return valor;
});

// O que sai do devedor vai para o agiota, menos a parte do caçador. Devolve o que muda no empréstimo.
function moverRyous(transaction, id, emprestimo, devedor, credor, valor) {
  const { devedorId, credorId } = emprestimo, parte = parteDoCacador(emprestimo, valor);
  transaction.update(fichaRef(devedorId), { ryous:(devedor.ryous ?? 0) - valor, ultimaCompra:marca(id) });
  if (valor > parte) transaction.update(fichaRef(credorId), { ryous:(credor.ryous ?? 0) + valor - parte, ultimaCompra:marca(id) });
  return parte ? { paraCacador:emprestimo.paraCacador + parte } : {};
}
// Quita tudo de uma vez. "bolsaId": o item combinado; sem ele, o valor do item vai em ryous.
export const quitar = (id, bolsaId) => runTransaction(db, async transaction => {
  const [emprestimo] = await ler(transaction, emprestimoRef(id));
  if (emprestimo.estado !== "ativo") throw new RangeError(MUDOU);
  const { devedorId, credorId } = emprestimo, total = devido(emprestimo, Boolean(bolsaId));
  const [devedor, credor, item] = await ler(transaction, fichaRef(devedorId), fichaRef(credorId), ...(bolsaId ? [bolsaRef(devedorId, bolsaId)] : []));
  if ((devedor.ryous ?? 0) < total) throw new RangeError("Você não tem ryous suficientes para quitar.");
  const itemPago = bolsaId ? tirarDaBolsa(transaction, id, devedorId, bolsaId, item) : null;
  const doCacador = moverRyous(transaction, id, emprestimo, devedor, credor, total);
  soltar(transaction, emprestimo);
  transaction.update(emprestimoRef(id), { ...doCacador, estado:"quitado", pago:total, itemPago, garantiaPara:"devedor", fechadoEm:serverTimestamp() });
  return total;
});

// Prazo e tolerância acabaram: a garantia muda de dono e a Fama cai.
const darCalote = (id, autor) => runTransaction(db, async transaction => {
  const [emprestimo] = await ler(transaction, emprestimoRef(id));
  if (emprestimo.estado !== "ativo") return;
  const { devedorId, credorNick, valor, juros, item } = emprestimo;
  const [ficha, anterior] = await ler(transaction, fichaRef(devedorId), famaRef(devedorId));
  const { movimentoId } = gravarFama(transaction, { fichaId:devedorId, ficha, anterior, tipo:"calote", valor:-AGIOTAGEM.calote, autor,
    motivo:`Deu calote em ${credorNick}`, extra:{ emprestimoId:id } });
  transaction.update(emprestimoRef(id), { estado:"calote", movimentoId, garantiaPara:"credor",
    divida:valor + juros + (item?.valor ?? 0) + multa(valor, AGIOTAGEM.diasDeAtraso) });
});
// Desconta da ficha do devedor o que houver, até a dívida acabar. Devolve quanto saiu.
const descontar = id => runTransaction(db, async transaction => {
  const [emprestimo] = await ler(transaction, emprestimoRef(id));
  if (emprestimo.estado !== "calote") return 0;
  const { devedorId, credorId, divida, pago } = emprestimo;
  const [devedor, credor] = await ler(transaction, fichaRef(devedorId), fichaRef(credorId));
  const parcela = Math.min(Math.floor(devedor.ryous ?? 0), divida - pago);
  if (parcela <= 0) return 0;
  const doCacador = moverRyous(transaction, id, emprestimo, devedor, credor, parcela);
  const acabou = pago + parcela === divida;
  if (acabou) soltar(transaction, emprestimo);
  transaction.update(emprestimoRef(id), { ...doCacador, pago:pago + parcela, ...(acabou ? { estado:"calote_pago", fechadoEm:serverTimestamp() } : {}) });
  return parcela;
});
// "garantia" ou "item": o que está guardado no empréstimo entra na bolsa de quem tem direito.
const recolher = (id, qual, fichaId) => runTransaction(db, async transaction => {
  const [emprestimo] = await ler(transaction, emprestimoRef(id)), saiu = `${qual}Saiu`;
  if (emprestimo[saiu]) return;
  const novo = doc(collection(db, "player_inventory", fichaId, "items"));
  transaction.set(novo, { ...emprestimo[qual === "item" ? "itemPago" : "garantia"], emprestimoId:id });
  transaction.update(emprestimoRef(id), { [saiu]:novo.id });
});
// Fama de quem pagou em dia, uma vez por semana.
const famaEmDia = (id, autor) => runTransaction(db, async transaction => {
  const [emprestimo] = await ler(transaction, emprestimoRef(id)), { devedorId, credorNick, famaId } = emprestimo;
  const [ficha, anterior, registro] = await ler(transaction, fichaRef(devedorId), famaRef(devedorId), devedorRef(devedorId));
  if (famaId || registro.semana >= semanaAtual()) return false;
  const { movimentoId } = gravarFama(transaction, { fichaId:devedorId, ficha, anterior, tipo:"quitacao", valor:AGIOTAGEM.emDia, autor,
    motivo:`Pagou em dia o empréstimo de ${credorNick}`, extra:{ emprestimoId:id } });
  transaction.update(devedorRef(devedorId), { semana:semanaAtual() });
  transaction.update(emprestimoRef(id), { famaId:movimentoId });
  return true;
});

const pagouEmDia = emprestimo => emprestimo.estado === "quitado" && emprestimo.fechadoEm.toMillis() <= venceEm(emprestimo).getTime();
const garantiaDe = ({ garantia, garantiaPara, garantiaSaiu, lado }) => garantia && !garantiaSaiu && garantiaPara === lado;
const itemDe = ({ itemPago, itemSaiu, lado }) => itemPago && !itemSaiu && lado === "credor";
export const podeSair = emprestimo => encerrado(emprestimo) && (emprestimo.lado !== "cacador" || emprestimo.sacado === emprestimo.paraCacador) && !garantiaDe(emprestimo) && !itemDe(emprestimo);

// O que se resolve sozinho na visita de qualquer um dos lados. Devolve frases do que aconteceu com esta ficha,
// e se algo foi tentado: outra aba pode ter resolvido antes, e a lista lida já não vale. Uma falha não impede as outras.
export async function conferir(emprestimos, fichaId, autor) {
  const agora = Date.now(), feito = [];
  let tentou = false;
  const contar = (emprestimo, chave, titulo, texto) => feito.push({ id:`${emprestimo.id}-${chave}`, titulo, texto });
  for (const emprestimo of emprestimos) {
    const { id, estado, lado, devedorNick, credorNick, valor } = emprestimo;
    const tentar = async acao => { tentou = true; try { return await acao(); } catch (error) { console.warn("Empréstimo não conferido", error); return null; } };
    let atual = estado;
    if (atual === "aberto" && agora > fechaEm(emprestimo).getTime() && await tentar(() => cancelar(id).then(() => true))) {
      atual = "cancelado";
      contar(emprestimo, "expirou", "Pedido fechado", `O pedido de ${devedorNick} fechou sem acordo.`);
    }
    if (lado === "convidado") {
      if (atual === "aberto") continue;
      if (emprestimo.minhaOferta && !await tentar(() => retirarOferta(id, fichaId).then(() => true))) continue;
      await tentar(() => sair(emprestimo, fichaId));
      contar(emprestimo, "voltou", "Empréstimo sem acordo", emprestimo.minhaOferta
        ? `${devedorNick} não ficou com a sua oferta. ${valor.toLocaleString("pt-BR")} ryous voltaram para a ficha.` : `O pedido de ${devedorNick} já fechou.`);
      continue;
    }
    if (lado === "cacador") {
      const valorSacado = emprestimo.paraCacador > emprestimo.sacado && await tentar(() => sacar(id, fichaId));
      if (valorSacado) contar(emprestimo, `caca-${agora}`, "Recompensa da caçada", `${valorSacado.toLocaleString("pt-BR")} ryous da dívida de ${devedorNick} entraram na sua ficha.`);
      continue;
    }
    // Antes de qualquer desconto: a parte do caçador sai primeiro.
    if (!encerrado(emprestimo) && emprestimo.contrato?.estado === "cumprido" && !emprestimo.cacadorId && await tentar(() => ligarCacador(emprestimo, emprestimo.contrato).then(() => true)))
      contar(emprestimo, "captura", "Devedor capturado", lado === "devedor" ? `${emprestimo.contrato.ninjaNick} capturou você pela dívida com ${credorNick}.` : `${emprestimo.contrato.ninjaNick} capturou ${devedorNick}. A parte prometida da dívida sai primeiro.`);
    if (atual === "ativo" && agora > caloteEm(emprestimo).getTime() && await tentar(() => darCalote(id, autor).then(() => true))) {
      atual = "calote";
      if (emprestimo.garantia) emprestimo.garantiaPara = "credor";
      contar(emprestimo, "calote", "Calote", lado === "devedor" ? `O prazo com ${credorNick} acabou e você perdeu ${AGIOTAGEM.calote} de Fama.` : `${devedorNick} não pagou. O site desconta da ficha até quitar.`);
    }
    if (atual === "calote") {
      const saiu = await tentar(() => descontar(id));
      if (saiu) contar(emprestimo, `parcela-${agora}`, "Dívida cobrada", lado === "devedor"
        ? `${saiu.toLocaleString("pt-BR")} ryous saíram da sua ficha para ${credorNick}.` : `Você recebeu ${saiu.toLocaleString("pt-BR")} ryous da dívida de ${devedorNick}.`);
    }
    for (const [qual, tem] of [["garantia", garantiaDe(emprestimo)], ["item", itemDe(emprestimo)]]) {
      if (!tem || !await tentar(() => recolher(id, qual, fichaId).then(() => true))) continue;
      const { nome, name } = emprestimo[qual === "item" ? "itemPago" : "garantia"];
      contar(emprestimo, qual, "Item na bolsa", `${nome || name} ${lado === "devedor" ? "voltou" : "entrou"} para a sua bolsa.`);
    }
    if (lado === "devedor" && !emprestimo.famaId && pagouEmDia(emprestimo) && await tentar(() => famaEmDia(id, autor)))
      contar(emprestimo, "fama", "Pagou em dia", `+${AGIOTAGEM.emDia} de Fama por pagar ${credorNick} no prazo.`);
  }
  return { feito, tentou };
}
