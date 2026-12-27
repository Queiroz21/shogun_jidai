// Regras da Fama no Submundo e dos contratos, sem depender do login: ficha, página do submundo, ADM e wiki leem daqui.
// Os valores se repetem em firestore.rules (fama, contratos); mude os dois juntos.
export const FAMA = {
  inicialErrante:25,
  minimo:-9999,
  marcado:-100,
  entregasPorSemana:4,
  contratosPorCliente:2,
  diasParaPagar:3,
  traicao:50,
  contrato:{ E:1, D:3, C:8, B:15, A:25, S:45 },
  entrega:{ E:1, D:5, C:10, B:15, A:25, S:50 },
  roubo:{ E:1, D:3, C:5, B:8, A:12, S:25 },
  territorio:{ minimo:10, maximo:60 },
  // Fama para aceitar um contrato de cada rank, e o menor prêmio que o cliente pode oferecer.
  aceitar:{ E:-99, D:-99, C:45, B:201, A:201, S:401 },
  // O piso das missões normais (missionPay em economia-exploracao.js). O rank S, sem faixa lá, começa no teto do A.
  premioMinimo:{ E:1000, D:5000, C:30000, B:80000, A:150000, S:1000000 },
  diasMaximo:30,
  // Do maior para o menor.
  faixas:[
    { de:401, ate:Infinity, nome:"Lenda do submundo", abre:"Aceita contratos de todos os ranks, até S" },
    { de:201, ate:400, nome:"Temido", abre:"Aceita contratos até o rank A" },
    { de:121, ate:200, nome:"Confiável", abre:"Aceita contratos até o rank C" },
    { de:45, ate:120, nome:"Conhecido nas ruas", abre:"Aceita contratos até o rank C" },
    { de:0, ate:44, nome:"Ninguém", abre:"Aceita contratos de rank E e D" },
    { de:-99, ate:-1, nome:"Malvisto", abre:"Ainda aceita contratos de rank E e D" },
    { de:-9999, ate:-100, nome:"Marcado", abre:"Não aceita contratos" }
  ]
};

// O que o cliente pode proibir. Só o que ele marcou aqui é traição; nada além disso conta.
export const CLAUSULAS = {
  roubo:{ nome:"Roubar da vila do cliente", ajuda:"O site confere sozinho." },
  contra:{ nome:"Aceitar contrato contra o cliente ou a vila dele", ajuda:"O site confere sozinho." },
  sigilo:{ nome:"Revelar quem contratou", ajuda:"O cliente manda o link da cena e a ADM julga." },
  entrega:{ nome:"Entregar o item ou a informação a outra pessoa", ajuda:"O cliente manda o link da cena e a ADM julga." }
};
export const ACUSACOES = { servico:"O serviço não foi feito como combinado", ...Object.fromEntries(Object.entries(CLAUSULAS).map(([id, { nome }]) => [id, nome])) };
export const ESTADOS = { aberto:"Esperando um ninja", aceito:"Em andamento", entregue:"Entregue, esperando o cliente", disputa:"Em julgamento da ADM",
  cumprido:"Cumprido", quebrado:"Quebrado", traido:"Traição", cancelado:"Cancelado" };
export const contratoFechado = ({ estado }) => ["cumprido", "quebrado", "traido", "cancelado"].includes(estado);

export const RANKS = Object.keys(FAMA.contrato);
export const faixaFama = pontos => FAMA.faixas.find(({ de, ate }) => pontos >= de && pontos <= ate) ?? FAMA.faixas.at(-1);
export const proximaFaixa = pontos => FAMA.faixas.findLast(({ de }) => de > pontos);
export const famaInicial = ficha => ficha?.origem?.tipo === "errante" ? FAMA.inicialErrante : 0;
// O rank SS vale como S.
const rankFama = rank => rank === "SS" ? "S" : rank;
export const valorEntrega = (rank, unidades = 1) => (FAMA.entrega[rankFama(rank)] ?? 0) * unidades;
export const famaDoRoubo = (rank, unidades = 1) => (FAMA.roubo[rankFama(rank)] ?? 0) * unidades;

const DIA = 24 * 60 * 60 * 1000;
export const prazoDe = contrato => new Date(contrato.aceitoEm.toMillis() + contrato.dias * DIA);
export const pagamentoAutomatico = contrato => new Date(contrato.entregueEm.toMillis() + FAMA.diasParaPagar * DIA);
// O contrato é contra este cliente (ou a vila dele)?
export const contraCliente = (contrato, { clienteId, vilaId }) => contrato.alvoTipo === "ninja" ? contrato.alvoId === clienteId
  : contrato.alvoTipo === "vila" && contrato.alvoId === vilaId;
