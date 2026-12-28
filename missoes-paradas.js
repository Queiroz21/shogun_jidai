// Regras das missões dos restaurantes e casas de chá, usadas pelo balcão (cozinha.js), por solicitar_xp.js e por admin.js.
// A missão fica em fichas/{id}.missaoParada = { aberta, feitas:[ids], livreEm }. O bento é a recompensa da missão cumprida.
export const MISSION_HOURS = { E:2, D:6, C:12 };  // prazo em tempo real, do aceite até a cena ser enviada
// Pagos junto com o bento quando a ADM aprova a cena. O bento já vale bastante (E 1.500, D 6.000, C de 34.500 para cima na loja),
// por isso a parte em ryous é menor que a faixa de missionPay (economia-exploracao.js); a soma dos dois fica dentro dela.
export const MISSION_RYOUS = { E:1000, D:4000, C:10000 };
export const GIVE_UP_DAYS = 3;  // espera, desde o aceite, de quem não cumpriu a missão
const HOUR = 3600000;

export const missionDeadline = mission => mission.aceitaEm + MISSION_HOURS[mission.rank] * HOUR;
export const missionState = ficha => ({ aberta:null, feitas:[], livreEm:0, ...(ficha?.missaoParada || {}) });
// Estado depois de encerrar a missão aberta. Encerrada, cumprida ou não, ela não volta a ser oferecida.
export const endMission = (state, done) => ({ aberta:null, feitas:[...state.feitas, state.aberta.id],
  livreEm:done ? 0 : state.aberta.aceitaEm + GIVE_UP_DAYS * 24 * HOUR });
// Missões aceitas antes de 24/12 não têm bentoId: naquela versão a casa pagava o bento já no aceite.
export const owesBento = mission => Boolean(mission.bentoId);

export const missionRyous = mission => owesBento(mission) ? MISSION_RYOUS[mission.rank] || 0 : 0;
export const missionPrize = mission => `${missionRyous(mission).toLocaleString("pt-BR")} ryous e ${mission.bento} (serve 1 pessoa)`;

export const bentoItem = (bento, { bonus, ...origin }) => ({
  nome:bento.nome, descricao:[bento.propriedade, bento.bonus_regiao, bonus].filter(Boolean).join(" "),
  icone:`assets/itens/${bento.sprite}.png`, preco:0, ranking:bento.rank, regiao:bento.regiao, type:"Bento", catalogId:bento.id,
  quantidade:1, ...origin
});
export const missionReward = (mission, bentos) => {
  const bento = bentos.find(entry => entry.id === mission.bentoId);
  if (!bento) throw new Error(`O bento da missão “${mission.titulo}” não foi encontrado.`);
  return bentoItem(bento, { presenteDe:mission.parada, missaoId:mission.id });
};
