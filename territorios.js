// Territórios de bandidos no banco.
// territorios/estado: um campo por lugar já disputado (dono, melhorias, proteção), mais "recuos" e "tomadas". Uma leitura só serve o mapa todo.
// territorio_ataques/{lugar}: o ataque mais recente. Só existe um ataque aberto por lugar.
import { db } from "./oauth.js";
import { colheitaDe, daqui, limiteDePosse, rendimento, TERRITORIO } from "./territorios-regras.js?v=revisao1";
import { gravarFama, famaRef, pontosDe, prepararFama } from "./fama.js?v=2";
import { AP, semanaAtual } from "./ap-regras.js?v=ap3";
import { prepararAP } from "./ap.js?v=revisao1";
import {
  collection, deleteField, doc, getDoc, getDocs, query, runTransaction, serverTimestamp, setDoc, updateDoc, where
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const estadoRef = doc(db, "territorios", "estado");
const ataqueRef = id => doc(db, "territorio_ataques", id);
const codigo = () => doc(collection(db, "territorios")).id;
export const carregarLugares = () => fetch("data/territorios.json?v=1").then(resposta => {
  if (!resposta.ok) throw new Error("Territórios indisponíveis.");
  return resposta.json();
});
export const lerEstado = async () => (await getDoc(estadoRef)).data() ?? {};
export const lerAtaque = async id => (await getDoc(ataqueRef(id))).data() ?? null;
export const idsDe = (estado, fichaId) => Object.keys(estado).filter(id => id.startsWith("territorio-") && estado[id].fichaId === fichaId);

export async function atacar({ lugar, registro, uid, ficha, grupo, rotaId, entrada, silencioso }) {
  const ataque = { territorioId:lugar.id, aberto:true, estado:"aberto", uid, fichaId:ficha.id, nick:ficha.nick, grupo, rotaId, entrada, silencioso,
    semente:codigo(), donoId:registro?.fichaId ?? null, cena:"", criadoEm:serverTimestamp() };
  await setDoc(ataqueRef(lugar.id), ataque);
  return lerAtaque(lugar.id);
}
export const guardarCena = (id, cena) => updateDoc(ataqueRef(id), { cena });
export const desistir = id => updateDoc(ataqueRef(id), { aberto:false, estado:"cancelado" });

// ---------- Dono ----------
export const adaptar = (id, { nome, cor, melhorias }) => updateDoc(estadoRef, { [`${id}.nome`]:nome, [`${id}.cor`]:cor, [`${id}.melhorias`]:melhorias, ultimo:id });
export const largar = id => updateDoc(estadoRef, { [id]:deleteField(), ultimo:id });
export const podeColher = registro => registro.colheita < semanaAtual();
// Fama, ryous e item entram juntos, uma vez por semana.
export const colher = (lugar, { fichaId, itemId, autor }) => runTransaction(db, async transaction => {
  const [estadoSnap, fichaSnap, famaSnap] = await Promise.all([transaction.get(estadoRef), transaction.get(doc(db, "fichas", fichaId)), transaction.get(famaRef(fichaId))]);
  const registro = estadoSnap.data()?.[lugar.id], ficha = fichaSnap.data();
  if (registro?.fichaId !== fichaId) throw new RangeError("Este território não é mais seu.");
  if (!podeColher(registro)) throw new RangeError("O que o lugar rendeu nesta semana já foi recolhido.");
  const { fama, itens, quantidade, ryous } = colheitaDe(registro), bolsa = doc(collection(db, "player_inventory", fichaId, "items")), item = itens[itemId];
  if (quantidade && !item) throw new RangeError("Escolha o que recolher.");
  transaction.update(estadoRef, { [`${lugar.id}.colheita`]:semanaAtual(), [`${lugar.id}.colheitaItem`]:bolsa.id, ultimo:lugar.id });
  gravarFama(transaction, { fichaId, ficha, anterior:famaSnap.data(), tipo:"territorio", valor:fama, autor, motivo:`Segurou ${registro.nome} nesta semana`, extra:{ territorioId:lugar.id } });
  if (quantidade) transaction.set(bolsa, { nome:item.nome, descricao:`Rendimento de ${registro.nome}.`, icone:`assets/itens/${itemId}.png`, preco:0, ranking:registro.rank,
    type:item.tipo, catalogId:itemId, quantidade, territorioId:lugar.id, adquiridoEm:serverTimestamp() });
  if (ryous) transaction.update(doc(db, "fichas", fichaId), { ryous:(ficha.ryous ?? 0) + ryous, ultimaCompra:lugar.id });
  return { fama, ryous, texto:[`+${fama} de Fama`, quantidade && `${quantidade}× ${item.nome}`, ryous && `${ryous.toLocaleString("pt-BR")} ryous`].filter(Boolean).join(", ") };
});

// ---------- ADM ----------
export const ataquesAbertos = async () => (await getDocs(query(collection(db, "territorio_ataques"), where("aberto", "==", true)))).docs.map(item => item.data())
  .sort((a, b) => a.criadoEm.toMillis() - b.criadoEm.toMillis());
export const FINS = { tomado:"Tomou o lugar", limpo:"Limpou o lugar", perdido:"Perdeu ou recuou", cancelado:"Cancelar sem efeito" };
const aviso = (receiverId, title, message) => ({ receiverId, title, message, read:false, createdAt:serverTimestamp(), link:"mapa.html", linkLabel:"Abrir o mapa" });

// Decide o ataque. A posse muda numa gravação só; a Fama e a AP de cada um vêm depois (pagar), uma por vez, porque
// o banco limita quantos documentos uma gravação confere. Se a internet cair no meio, a ADM termina pelo mesmo botão.
// vilas = { fichaId: { id, nome } } para a AP de quem limpou. dono = ficha que fica com o lugar.
export const decidir = (lugar, fim, { dono, vilas = {} }) => runTransaction(db, async transaction => {
  const [estadoSnap, ataqueSnap] = await Promise.all([transaction.get(estadoRef), transaction.get(ataqueRef(lugar.id))]);
  const estado = estadoSnap.data() ?? {}, ataque = ataqueSnap.data(), id = lugar.id, antes = estado[id];
  if (ataque?.estado !== "aberto") throw new RangeError("Este ataque já foi decidido.");
  if ((antes?.fichaId ?? null) !== ataque.donoId) throw new RangeError("O lugar mudou de dono depois deste ataque. Cancele e peça um novo.");
  const novo = { ultimo:id }, pagar = {};
  if (fim === "tomado") {
    const membro = ataque.grupo.find(pessoa => pessoa.id === dono);
    if (!membro) throw new RangeError("Escolha quem do grupo fica com o lugar.");
    const [fichaSnap, famaSnap] = await Promise.all([transaction.get(doc(db, "fichas", dono)), transaction.get(famaRef(dono))]);
    const jaTomaram = estado.tomadas?.[id] ?? [], ganha = jaTomaram.includes(dono) ? 0 : TERRITORIO.tomar[lugar.rank];
    const limite = limiteDePosse(pontosDe(famaSnap.data(), fichaSnap.data()) + ganha);
    if (idsDe(estado, dono).filter(outro => outro !== id).length >= limite) throw new RangeError(`${membro.nick} já segura ${limite} território(s), o limite para a Fama que tem. Escolha outra pessoa.`);
    novo[id] = { fichaId:dono, nick:membro.nick, nome:lugar.nome, cor:"vermelho", melhorias:[], rank:lugar.rank, rende:rendimento(lugar),
      desde:serverTimestamp(), protegidoAte:daqui(TERRITORIO.protecaoDias), colheita:semanaAtual(), colheitaItem:"" };
    for (const pessoa of ataque.grupo) if (!jaTomaram.includes(pessoa.id)) pagar[pessoa.id] = { fama:TERRITORIO.tomar[lugar.rank] };
    novo.tomadas = { ...estado.tomadas, [id]:[...new Set([...jaTomaram, ...ataque.grupo.map(pessoa => pessoa.id)])] };
  } else if (fim === "limpo") {
    novo[id] = { limpoAte:daqui(TERRITORIO.limpoDias) };
    for (const pessoa of ataque.grupo) if (vilas[pessoa.id]) pagar[pessoa.id] = { ap:AP.missao[lugar.rank], vilaId:vilas[pessoa.id].id, vilaNome:vilas[pessoa.id].nome };
  } else if (fim === "perdido") {
    if (antes?.fichaId) novo[id] = { ...antes, protegidoAte:daqui(TERRITORIO.protecaoDias) };
    novo.recuos = { ...estado.recuos, [id]:{ ...Object.fromEntries(Object.entries(estado.recuos?.[id] ?? {}).filter(([, ate]) => ate.toMillis() > Date.now())),
      ...Object.fromEntries(ataque.grupo.map(pessoa => [pessoa.id, daqui(TERRITORIO.recuoDias)])) } };
  }
  if (fim !== "cancelado") transaction.set(estadoRef, { ...estado, ...novo });
  transaction.update(ataqueRef(id), { estado:fim, pagar, aberto:Object.keys(pagar).length > 0, decididoEm:serverTimestamp() });
  const nome = antes?.nome ?? lugar.nome;
  const textos = { tomado:["Território tomado", `O grupo tomou ${nome}.`], limpo:["Território limpo", `O grupo limpou ${nome}. Os bandidos voltam em ${TERRITORIO.limpoDias} dias.`],
    perdido:["Ataque perdido", `O grupo não tomou ${nome}. Dá para tentar de novo em ${TERRITORIO.recuoDias} dias.`], cancelado:["Ataque cancelado", `O ataque a ${nome} foi cancelado pela ADM.`] };
  const avisar = (...partes) => transaction.set(doc(collection(db, "notifications")), aviso(...partes));
  for (const pessoa of ataque.grupo) avisar(pessoa.id, ...textos[fim]);
  if (antes?.fichaId && fim !== "cancelado") avisar(antes.fichaId, ...(fim === "perdido" ? ["Você defendeu seu território", `${ataque.nick} atacou ${nome} e não conseguiu. O lugar fica protegido por ${TERRITORIO.protecaoDias} dias.`]
    : ["Você perdeu um território", `${ataque.nick} venceu em ${nome}.`]));
});

// Paga quem falta, um por gravação. Refazer é seguro: cada pessoa sai da lista na mesma gravação em que recebe.
export async function pagarGrupo(lugar, autor) {
  for (;;) {
    const falta = await runTransaction(db, async transaction => {
      const ataque = (await transaction.get(ataqueRef(lugar.id))).data(), [fichaId] = Object.keys(ataque.pagar ?? {});
      if (!ataque.aberto || !fichaId) return 0;
      const { fama, ap, vilaId } = ataque.pagar[fichaId], motivo = `${ap ? "Limpou" : "Tomou"} o território ${lugar.nome}`;
      const gravar = await (ap ? prepararAP(transaction, { vilaId, fichaId, valor:ap, motivo, autor }) : prepararFama(transaction, { fichaId, valor:fama, motivo, autor }));
      const { [fichaId]:_, ...resto } = ataque.pagar, sobram = Object.keys(resto).length;
      gravar();
      transaction.update(ataqueRef(lugar.id), { pagar:resto, aberto:sobram > 0 });
      return sobram;
    });
    if (!falta) return;
  }
}
