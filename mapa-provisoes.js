const simpleRanks = new Set(["E", "D", "C"]);
const simpleMissions = new Set(["caca", "expedicao"]);

// Nome do bento de cada rank e as regiões que têm receita própria (mesmos ids de data/oficios.json → bentos).
const bentoKinds = {
  E:["patrulha", "Patrulha"], D:["trilha", "Trilha"], C:["fronteira", "Fronteira"],
  B:["travessia", "Travessia"], A:["expedicao", "Expedição"], S:["excursao", "Excursão"]
};
const bentoRegions = new Set(["fogo", "agua", "ventos", "relampago", "pedra"]);
export const bentoName = rank => bentoKinds[rank] ? `Bento de ${bentoKinds[rank][1]}` : "Bento";
// Território errante e mar aberto não têm receita regional: devolve vazio.
export const bentoRecipeId = (rank, region) => bentoKinds[rank] && bentoRegions.has(region) ? `bento-de-${bentoKinds[rank][0]}-${region}` : "";

// Bento de grupo: skill do cozinheiro (id na árvore e nível) exigida para cada número de pessoas. 3 é o limite atual.
const groupCooks = {
  2:{ skill:"mm_3868110645", name:"Cozinheiro Aprendiz", level:3 },
  3:{ skill:"mm_3868111044", name:"Mestre dos Temperos", level:3 }
};
export function groupCookIssue(ficha, people) {
  const need = groupCooks[people];
  if (!need) return "";
  const owned = ficha.skills?.[need.skill];
  return Number(owned?.level ?? owned) >= need.level ? "" : `${ficha.nick} precisa de ${need.name} ${need.level} para servir ${people} pessoas.`;
}
// A primeira pessoa paga a receita inteira; cada pessoa a mais, metade da proteína e do vegetal (total arredondado para cima).
export const groupAmount = (amount, people) => Math.ceil(amount * (people + 1) / 2);

// Quantos km cada bento sustenta: 500 km por dia de duração. O E fica nos 150 km da exploração perto de casa.
export const DAY_KM = 500;
export const BENTO_KM = { E:150, D:1000, C:1500, B:2500, A:3500, S:7500, SS:7500 };
export const bentosNeeded = (rank, distance) => Math.max(1, Math.ceil(distance / BENTO_KM[rank]));
// Escolhe na bolsa os bentos que somam a distância, começando pelos primeiros da lista. Devolve vazio se não bastam.
export function pickBentos(bentos, distance) {
  const reach = item => BENTO_KM[item.ranking || item.rank || "E"] || BENTO_KM.E;
  const picked = [];
  let covered = 0;
  for (const item of bentos) for (let i = 0; i < Math.max(1, Number(item.quantidade) || 1) && (covered < distance || !picked.length); i++) { picked.push(item); covered += reach(item); }
  if (covered < distance) return [];
  // Um bento maior que entrou no fim pode dispensar os menores.
  for (let i = 0; i < picked.length; i++) if (picked.length > 1 && covered - reach(picked[i]) >= distance) { covered -= reach(picked[i]); picked.splice(i--, 1); }
  return picked;
}

// Menos de um dia de viagem não passa de 500 km, mesmo sem sair da região de casa.
export function bentoWaiver({ mission, rank, wholeDay, staysInHomeArea, distance = 0 }) {
  return distance <= DAY_KM && simpleMissions.has(mission) && simpleRanks.has(rank) && wholeDay === false && staysInHomeArea;
}

export function routeBentoRank(sampledAreas, distance, type) {
  const isLand = area => area && area.categoria !== "mar";
  const landAreas = sampledAreas.filter(isLand);
  const start = landAreas[0];
  const others = new Set(landAreas.filter(area => area.id !== start?.id).map(area => area.id));
  const sea = type === "sea" || sampledAreas.some(area => area?.categoria === "mar");
  const landEndpoints = isLand(sampledAreas[0]) && isLand(sampledAreas.at(-1));
  const leftCountry = landAreas.some(area => area.categoria !== start?.categoria && area.categoria !== "errante");
  const backHome = landEndpoints && sampledAreas.at(-1).id === start?.id;
  const staysInStartArea = Boolean(landEndpoints && others.size === 0 && sampledAreas.every(Boolean));

  // O motivo diz só a condição que esta rota atingiu, para o jogador saber o que mudar no caminho.
  if (distance > 4000) return { rank:"S", why:"o caminho passa de 4.000 km", staysInStartArea:false };
  if (leftCountry && backHome && others.size >= 2) {
    return { rank:"S", why:`a rota sai do país, passa por ${others.size} áreas além da de partida e volta para onde começou`, staysInStartArea:false };
  }
  if (others.size >= 3) return { rank:"A", why:`a rota passa por ${others.size} áreas além da de partida`, staysInStartArea:false };
  if (sea && !landEndpoints) return { rank:"A", why:"a rota começa ou termina em mar aberto", staysInStartArea:false };
  if (sea && distance > 3000) return { rank:"A", why:"é uma travessia marítima acima de 3.000 km", staysInStartArea:false };
  if (others.size === 2) return { rank:"B", why:"travessia de duas áreas adicionais", staysInStartArea:false };
  if (others.size === 1) return { rank:"C", why:"a rota entra em uma área além da de partida", staysInStartArea:false };
  if (distance > 150) return { rank:"D", why:"viagem dentro da área de partida, inclusive entre suas ilhas", staysInStartArea };
  return { rank:"E", why:"exploração de até 150 km dentro da área de partida, inclusive entre suas ilhas", staysInStartArea };
}
