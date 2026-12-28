// Regras das missões dos restaurantes e casas de chá, usadas pelo balcão (cozinha.js), por solicitar_xp.js e por admin.js.
// A missão fica em fichas/{id}.missaoParada = { aberta, esperando:{id:missão}, voltam:{id:hora}, livreEm, feitas:[ids] }.
// Uma aberta por vez. Com a cena enviada, ela passa para "esperando" (a ADM) e a casa já pode oferecer outra.
// Encerrada, cumprida ou não, a missão volta a ser oferecida depois da hora em "voltam". "feitas" é a lista de antes de 28/12/2026,
// quando a missão não voltava: ninguém mais escreve nela. Prazos e limites se repetem em firestore.rules (validStopMission).
export const MISSION_HOURS = { E:2, D:6, C:12 };  // prazo em tempo real, do aceite até a cena ser enviada
// Pagos junto com o bento quando a ADM aprova a cena. O bento já vale bastante (E 1.500, D 6.000, C de 34.500 para cima na loja),
// por isso a parte em ryous é menor que a faixa de missionPay (economia-exploracao.js); a soma dos dois fica dentro dela.
export const MISSION_RYOUS = { E:1000, D:4000, C:10000 };
export const GIVE_UP_DAYS = 3;  // espera, desde o aceite, de quem não cumpriu a missão
export const WAITING_LIMIT = 2;  // cenas de missão esperando a ADM ao mesmo tempo
export const REPEAT_DAYS = 30;  // até a missão encerrada voltar
const OLD_DONE_BACK = Date.UTC(2027, 0, 27);  // volta das que estão em "feitas", sem data guardada
const HOUR = 3600000, DAY = 24 * HOUR;

export const missionDeadline = mission => mission.aceitaEm + MISSION_HOURS[mission.rank] * HOUR;
export const missionState = ficha => ({ aberta:null, esperando:{}, voltam:{}, feitas:[], livreEm:0, ...(ficha?.missaoParada || {}) });
export const missionBackAt = (state, id) => state.voltam[id] ?? (state.feitas.includes(id) ? OLD_DONE_BACK : 0);
export const activeMission = (state, id) => state.aberta?.id === id ? state.aberta : state.esperando[id] || null;
const withoutWaiting = (state, id) => Object.fromEntries(Object.entries(state.esperando).filter(([key]) => key !== id));
// A cena da missão aberta foi enviada: ela espera a ADM e libera a vaga.
export const waitMission = (state, cenaId) => ({ ...state, aberta:null, esperando:{ ...state.esperando, [state.aberta.id]:{ ...state.aberta, cenaId } } });
// Estado depois de encerrar uma missão, aberta ou esperando a ADM.
export const endMission = (state, id, done) => ({ ...state, aberta:state.aberta?.id === id ? null : state.aberta, esperando:withoutWaiting(state, id),
  voltam:{ ...state.voltam, [id]:Date.now() + REPEAT_DAYS * DAY },
  livreEm:done ? state.livreEm : Math.max(state.livreEm, activeMission(state, id).aceitaEm + GIVE_UP_DAYS * DAY) });
// O pedido de XP é desta vez que a missão foi aceita? Ela pode já ter sido feita antes. Pedido antigo não traz "aceitaEm".
export const isMissionRequest = (request, mission) => request.missao?.id === mission.id
  && (request.missao.aceitaEm ? request.missao.aceitaEm === mission.aceitaEm : !request.createdAt || request.createdAt.toMillis() >= mission.aceitaEm - DAY);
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
