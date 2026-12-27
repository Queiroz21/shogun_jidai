// Regras da AP (Aprovação Pública), sem depender do login: ficha, estoque, ADM e wiki leem daqui.
// Doações, limites semanais e pontos iniciais se repetem em firestore.rules (ap_vilas); mude os dois juntos.
export const AP = {
  inicialNoCla:25,
  doacoesPorSemana:4,
  roubosPorSemana:4,
  minimo:-9999,
  nukenin:-51,
  doacao:{ E:1, D:5, C:10, B:15, A:25, S:50 },
  bonusPreferido:10,
  missao:{ E:1, D:3, C:8, B:15, A:25, S:45 },
  rota:{ simples:5, comercial:15, recursos:25 },
  construcao:{ minimo:10, maximo:60 },
  // Do maior para o menor.
  faixas:[
    { de:401, ate:Infinity, nome:"Herói local" },
    { de:201, ate:400, nome:"Favorável" },
    { de:121, ate:200, nome:"Amigável" },
    { de:45, ate:120, nome:"Conhecido" },
    { de:0, ate:44, nome:"Desconhecido" },
    { de:-20, ate:-1, nome:"Desfavorável" },
    { de:-40, ate:-21, nome:"Marginal" },
    { de:-60, ate:-41, nome:"Criminoso" },
    { de:-9999, ate:-61, nome:"Inimigo jurado" }
  ]
};

// Vila com um destes prédios avisa os moradores de um roubo e conta ao líder quem foi.
export const PREDIOS_DE_ALARME = ["centro-de-alarme-ninja", "barreiras-sensoriais"];

export const heroiLocal = AP.faixas[0].de;
export const ehNukenin = pontos => pontos <= AP.nukenin;
export const faixaAP = pontos => AP.faixas.find(({ de, ate }) => pontos >= de && pontos <= ate)?.nome ?? "";
export const tituloAP = pontos => ehNukenin(pontos) ? `${faixaAP(pontos)} · Nukenin` : faixaAP(pontos);

// O rank SS vale como S. Item sem rank não tem valor.
export const rankAP = rank => rank === "SS" ? "S" : AP.doacao[rank] ? rank : "";
export const valorUnitario = (rank, preferido) => rankAP(rank) ? AP.doacao[rankAP(rank)] + (preferido ? AP.bonusPreferido : 0) : 0;
// O bônus vale para o material de preferência e para o que é doado a um prédio prioritário do líder. Os dois não se somam.
export const valorDoacao = (rank, unidades, { preferido = false, prioridade = false } = {}) => valorUnitario(rank, preferido || prioridade) * unidades;
// Roubo é a doação ao contrário.
export const valorRoubo = (rank, unidades, preferido) => -valorDoacao(rank, unidades, { preferido });

// A semana vira segunda-feira, 0h de Brasília (3h UTC). 05/01/1970 foi uma segunda. Vale para a AP e para a Fama.
const SEGUNDA = Date.UTC(1970, 0, 5, 3), SEMANA = 7 * 24 * 60 * 60 * 1000;
export const semanaAtual = (agora = Date.now()) => Math.floor((agora - SEGUNDA) / SEMANA);
export const viradaDaSemana = (agora = Date.now()) => new Date(SEGUNDA + (semanaAtual(agora) + 1) * SEMANA);
