// Regras da agiotagem no submundo, sem depender do login: tela, avisos e wiki leem daqui.
// Os valores se repetem em firestore.rules (emprestimos); mude os dois juntos.
export const AGIOTAGEM = {
  agiotas:5,
  minimo:1000,
  taxaMaxima:1000,
  diasMinimo:3,
  diasMaximo:30,
  diasAberto:3,
  multaPorDia:10,          // % do valor emprestado
  diasDeAtraso:5,
  calote:25,
  emDia:3,
  // Até quanto cada um pode pedir, pela Fama. Do maior para o menor; abaixo do último (Marcado) ninguém empresta.
  tetos:[ { de:201, teto:1000000 }, { de:121, teto:150000 }, { de:45, teto:80000 }, { de:0, teto:30000 }, { de:-99, teto:5000 } ]
};
export const ESTADOS = { aberto:"Esperando ofertas", ativo:"Em andamento", calote:"Calote", quitado:"Quitado", calote_pago:"Calote quitado", perdoado:"Dívida perdoada", cancelado:"Fechado sem acordo" };
export const encerrado = ({ estado }) => ["quitado", "calote_pago", "perdoado", "cancelado"].includes(estado);
export const tetoDe = pontos => AGIOTAGEM.tetos.find(({ de }) => pontos >= de)?.teto ?? 0;
// Quanto deste pagamento fica para quem capturou o devedor: a parte prometida sai primeiro, depois recebe o agiota.
export const parteDoCacador = ({ cacada, cacadorId, paraCacador }, pagamento) => cacadorId ? Math.min(pagamento, cacada.parte - paraCacador) : 0;
export const cacadorPendente = ({ cacada, cacadorId, paraCacador }) => Boolean(cacadorId) && paraCacador < cacada.parte;
export const jurosDe = (valor, taxa) => Math.floor(valor * taxa / 100);

const DIA = 24 * 60 * 60 * 1000;
export const venceEm = ({ inicioEm, dias }) => new Date(inicioEm.toMillis() + dias * DIA);
export const caloteEm = emprestimo => new Date(venceEm(emprestimo).getTime() + AGIOTAGEM.diasDeAtraso * DIA);
export const fechaEm = ({ criadoEm }) => new Date((criadoEm?.toMillis() ?? Date.now()) + AGIOTAGEM.diasAberto * DIA);
// Começou o dia, conta o dia inteiro.
export const diasAtrasado = (emprestimo, agora = Date.now()) => {
  const passou = agora - venceEm(emprestimo).getTime();
  return passou <= 0 ? 0 : Math.min(AGIOTAGEM.diasDeAtraso, Math.floor(passou / DIA) + 1);
};
export const multa = (valor, dias) => Math.floor(valor * dias * AGIOTAGEM.multaPorDia / 100);
// Quanto falta. No calote, o item que não foi entregue já virou ryous.
export function devido(emprestimo, comItem = false, agora = Date.now()) {
  const { estado, valor, juros, item, divida, pago } = emprestimo;
  if (estado === "calote") return divida - pago;
  return valor + juros + (item && !comItem ? item.valor : 0) + multa(valor, diasAtrasado(emprestimo, agora));
}

// Os 5 mais ricos, na ordem do Top 5 · Ryous da ficha, sem as fichas de quem pede: o 6º entra no lugar.
export const topAgiotas = (fichas, minhas) => fichas.filter(({ id, admin, nick, ryous }) => !admin && nick && ryous > 0 && !minhas.includes(id))
  .sort((a, b) => b.ryous - a.ryous || a.nick.localeCompare(b.nick, "pt-BR") || a.id.localeCompare(b.id)).slice(0, AGIOTAGEM.agiotas);
