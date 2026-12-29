// Avisos da agiotagem para a janela de notificações. O banco é consultado no máximo a cada 15 minutos por ficha;
// na mesma consulta se resolve o que já venceu: dinheiro de oferta recusada, calote e desconto da dívida.
import { ryous } from "./economia-exploracao.js?v=caixas1";
import { conferir, meusEmprestimos } from "./agiotagem.js?v=1";
import { AGIOTAGEM, caloteEm, venceEm } from "./agiotagem-regras.js?v=1";

const INTERVALO = 15 * 60 * 1000, DIA = 24 * 60 * 60 * 1000;
const chave = fichaId => `shogun-jidai:avisos-agiotagem:${fichaId}`;
const ler = fichaId => { try { return JSON.parse(localStorage.getItem(chave(fichaId))) ?? {}; } catch { return {}; } };
const quando = data => data.toLocaleString("pt-BR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit", timeZone:"America/Sao_Paulo" });

function avisosDe(e) {
  const { lado, estado, devedorNick, credorNick, valor, dias } = e, agora = Date.now();
  const aviso = (fim, em, title, message) => ({ id:`agiotagem-${e.id}-${fim}`, em, title, message });
  if (lado === "convidado") return estado === "aberto" && !e.minhaOferta
    ? [aviso("pedido", e.criadoEm.toMillis(), "Pedido de agiotagem", `${devedorNick} quer ${ryous(valor)} por ${dias} dias. Faça a sua oferta no Submundo.`)] : [];
  if (lado === "cacador") return [];
  if (lado === "devedor" && e.contrato && ["aberto", "aceito", "entregue"].includes(e.contrato.estado) && ["ativo", "calote"].includes(estado))
    return [aviso(`premio-${e.cacada.contratoId}`, e.contrato.criadoEm.toMillis(), "Você está a prêmio", `${credorNick} colocou um contrato no submundo para capturarem você.`)];
  if (estado === "aberto") return e.ofertas.map(oferta => aviso(`oferta-${oferta.credorId}-${oferta.criadoEm.toMillis()}`, oferta.criadoEm.toMillis(), "Nova oferta de agiota",
    `${oferta.credorNick} empresta ${ryous(valor)} a ${oferta.taxa}%${oferta.item ? ` mais 1 ${oferta.item.nome}` : ""}.`));
  if (estado === "ativo") {
    const vence = venceEm(e), avisos = [];
    if (lado === "credor") avisos.push(aviso("aceita", e.inicioEm.toMillis(), "Sua oferta foi aceita", `${devedorNick} pegou ${ryous(valor)} com você. Vence em ${quando(vence)}.`));
    else if (agora > vence.getTime()) avisos.push(aviso(`atraso-${dias}`, vence.getTime(), "Dívida atrasada", `A dívida com ${credorNick} cresce ${AGIOTAGEM.multaPorDia}% do valor emprestado por dia. Vira calote em ${quando(caloteEm(e))}.`));
    else if (agora > vence.getTime() - DIA) avisos.push(aviso(`vence-${dias}`, vence.getTime() - DIA, "Dívida vencendo", `Pague ${credorNick} até ${quando(vence)}.`));
    return avisos;
  }
  if (lado === "credor" && ["quitado", "calote_pago"].includes(estado)) return [aviso("quitado", e.fechadoEm.toMillis(), "Dívida quitada", `${devedorNick} pagou ${ryous(e.pago)}.`)];
  if (lado === "devedor" && estado === "perdoado") return [aviso("perdoado", e.fechadoEm.toMillis(), "Dívida perdoada", `${credorNick} perdoou a sua dívida.`)];
  return [];
}

export async function avisosDaAgiotagem(fichaId, conta) {
  let { lidoEm = 0, avisos = [], feitos = [] } = ler(fichaId);
  if (Date.now() - lidoEm > INTERVALO) {
    const emprestimos = await meusEmprestimos(fichaId), agora = Date.now();
    avisos = emprestimos.flatMap(avisosDe);
    // O que se resolveu some da lista do banco; guardado aqui, o aviso ainda aparece por uma semana.
    feitos = [...feitos.filter(({ em }) => agora - em < 7 * DIA),
      ...(await conferir(emprestimos, fichaId, conta)).feito.map(({ id, titulo, texto }) => ({ id:`agiotagem-${id}`, em:agora, title:titulo, message:texto }))];
    try { localStorage.setItem(chave(fichaId), JSON.stringify({ lidoEm:agora, avisos, feitos })); } catch { /* armazenamento bloqueado */ }
  }
  return [...avisos, ...feitos].map(({ em, ...aviso }) => ({ ...aviso, receiverId:fichaId, link:"submundo.html#agiotagem", linkLabel:"Ver no submundo",
    createdAt:{ seconds:em / 1000, toMillis:() => em, toDate:() => new Date(em) } }));
}
