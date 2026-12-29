// Conta oficial do combate (regras.html). Sem dados e sem crítico: tudo sai da ficha. Mudou lá? Mude aqui também.
const bands = [
  [500, 8], [400, 7], [350, 6], [300, 5], [250, 4], [200, 3], [160, 2],
  [120, 1], [80, 0], [60, -1], [40, -2], [20, -3], [0, -4]
];
// TEC soma dois atributos (PER + AGI) e por isso tem escala própria. Valores repetidos em regras.html#escala.
const tecBands = [
  [1000, 8], [800, 7], [700, 6], [600, 5], [500, 4], [400, 3], [320, 2],
  [240, 1], [160, 0], [120, -1], [80, -2], [40, -3], [0, -4]
];
const points = value => Math.max(0, Number(value) || 0);
const inBand = (list, value) => list.find(([minimum]) => points(value) >= minimum)[1];

export const mod = value => inBand(bands, value);
export const modTec = value => inBand(tecBands, value);
export const roundCombat = value => Math.max(0, Math.round(value / 5) * 5);

// Margem do confronto: modificador de quem age menos o de quem responde. situacional soma bônus e penalidades da cena.
// Até 1 de diferença, para qualquer lado, é raspão. Sem defesa válida, vira acerto pleno. Skills podem inverter.
export function confronto(ataque, defesa, { situacional = 0, defesaValida = true } = {}) {
  const margem = ataque - defesa + situacional;
  const tamanho = Math.min(4, Math.abs(margem));
  const leitura = ["Empate", "Vantagem pequena", "Vantagem clara", "Vantagem grande", "Vantagem esmagadora"][tamanho];
  const resultado = margem >= 2 ? "pleno" : margem <= -2 ? "esquiva" : defesaValida ? "raspao" : "pleno";
  return { margem, leitura, resultado };
}
export const danoDoResultado = (dano, resultado) =>
  resultado === "pleno" ? dano : resultado === "raspao" ? Math.floor(dano / 2) : 0;

// Roda oficial dos cinco elementos: ±50% de dano (decisão de 26/12). O diagrama de combinações não define essa direção.
export const strongAgainst = { fogo:"vento", vento:"raio", raio:"terra", terra:"agua", agua:"fogo" };

export function elementalMultiplier(attack, defense) {
  if (!Object.hasOwn(strongAgainst, attack) || !Object.hasOwn(strongAgainst, defense)) return 1;
  if (strongAgainst[attack] === defense) return 1.5;
  if (strongAgainst[defense] === attack) return .5;
  return 1;
}

// Só arredonda ao múltiplo de 5 quando há vantagem ou desvantagem elemental.
export function adjustedDamage(damage, attack, defense) {
  if (damage <= 0) return 0;
  const multiplier = elementalMultiplier(attack, defense);
  return Math.max(5, multiplier === 1 ? damage : roundCombat(damage * multiplier));
}

// Técnica de Rank: 1 de dano a cada 8 pontos do atributo principal. POT no Ninjutsu, FOR no Taijutsu, CTR na marionete.
export const techniqueBonus = attribute => Math.floor(points(attribute) / 8);
export function hitDamage(base, attribute, attack, defense) {
  return base > 0 ? adjustedDamage(base + techniqueBonus(attribute), attack, defense) : 0;
}

// Golpe comum: 1 de dano a cada 10 pontos. Desarmado parte de 10; armado, da base da arma.
export const danoDesarmado = 10;
export const danoBaseArma = { E:12, D:16, C:20, B:24, A:28, S:32 };
export const bonusTecnicaArma = { E:2, D:4, C:6, B:8, A:10, S:12 };
export const custoGolpe = { punho:3, leve:3, media:4, pesada:5 };  // Vigor
// O peso muda a base da arma: leve bate 2 a menos, pesada 4 a mais.
export const ajustePeso = { leve:-2, media:0, pesada:4 };
export const baseDaArma = (rank, classe) => danoBaseArma[rank] + ajustePeso[classe];
export const commonHit = (base, attribute) => base + Math.floor(points(attribute) / 10);

// Arma leve usa AGI, pesada usa FOR, média usa o maior dos dois.
export function atributoDaArma(classe, attributes) {
  const agi = points(attributes.agi), forca = points(attributes.for);
  const usaAgi = classe === "leve" || (classe === "media" && agi > forca);
  return { sigla:usaAgi ? "AGI" : "FOR", pontos:usaAgi ? agi : forca };
}

// DEF, Resistência Corporal e guarda somam, mas nunca tiram mais da metade do golpe físico.
// teto em porcentagem: 50, ou 60 para o Akimichi expandido do Rank B em diante.
export function physicalReduction(damage, protections, teto = 50) {
  const total = protections.reduce((sum, value) => sum + points(value), 0);
  return Math.min(Math.floor(Math.max(0, damage) * teto / 100), total);
}

export const rankByLevel = level =>
  level <= 5 ? "E" : level <= 20 ? "D" : level <= 35 ? "C" : level <= 52 ? "B" : level <= 71 ? "A" : "S";
export const defesaAkimichi = { E:5, D:10, C:15, B:21, A:27, S:36 };

// Seis lugares dão efeito; na DEF contam o tórax e as 3 outras peças de maior valor.
export const defesaTorax = { E:2, D:4, C:6, B:9, A:12, S:15 };
export const defesaPeca = { E:1, D:2, C:3, B:4, A:5, S:7 };
export function defesaDoSet(torax, outras) {
  return points(torax) + outras.map(points).sort((a, b) => b - a).slice(0, 3).reduce((sum, value) => sum + value, 0);
}

export const MARCAS_MAXIMAS = 4;
export function estadoDaArmadura(marcas, extras = 0) {
  const valor = Math.max(0, Math.floor(points(marcas)) - extras);
  return valor >= 4 ? { nome:"Rompida", fator:0 } : valor >= 2 ? { nome:"Avariada", fator:.5 } : { nome:"Intacta", fator:1 };
}
export const defesaComDesgaste = (defesa, marcas, extras = 0) => Math.floor(points(defesa) * estadoDaArmadura(marcas, extras).fator);

export function barrierImpact(damage, hp) {
  return { blocked:Math.min(damage, hp), remaining:Math.max(0, hp - damage), excess:Math.max(0, damage - hp) };
}

export function guardReduction(damage, guard) {
  if (damage <= 0 || guard <= 0) return 0;
  return Math.min(damage, Math.max(1, Math.min(roundCombat(guard), Math.floor(damage / 10) * 5)));
}

// Desconto de Chakra: 1% a cada 10 pontos completos de CTR, somado a clã e Perks, até 60% no total.
export const DESCONTO_MAXIMO = 60;
export const descontoDeControle = control => Math.floor(points(control) / 10);
// percentual negativo reduz. Um aumento (Kaguya) entra na mesma soma.
export const ajusteDeCusto = (percentual, control = 0) => Math.max(-DESCONTO_MAXIMO, percentual - descontoDeControle(control));
export const comPercentual = (valor, percentual) => valor > 0 ? Math.max(1, Math.ceil(valor * (100 + percentual) / 100)) : 0;

// Exaustão e Instabilidade: +20% por stack. No Chakra somam até +60%, depois do desconto. No Vigor só vale a Exaustão.
const stacks = value => Math.min(3, Math.floor(points(value)));
export const acrescimoChakra = ({ exaustao = 0, instabilidade = 0 } = {}) => Math.min(60, 20 * (stacks(exaustao) + stacks(instabilidade)));
export const acrescimoVigor = ({ exaustao = 0 } = {}) => 20 * stacks(exaustao);
export function custoFinal({ chakra = 0, vigor = 0 }, { control = 0, percentual = 0, estados } = {}) {
  return {
    chakra:comPercentual(comPercentual(chakra, ajusteDeCusto(percentual, control)), acrescimoChakra(estados)),
    vigor:comPercentual(vigor, acrescimoVigor(estados))
  };
}

// Stacks de status. "dano" é verdadeiro, por stack, no fim do turno.
export const STATUS = {
  sangramento:{ nome:"Sangramento", teto:5, dano:2, passa:1 },
  veneno:{ nome:"Veneno", teto:5, dano:2, passa:1 },
  congelamento:{ nome:"Congelamento", teto:3, dano:0, passa:0 },
  exaustao:{ nome:"Exaustão", teto:3, dano:0, passa:0 },
  instabilidade:{ nome:"Instabilidade de Chakra", teto:3, dano:0, passa:0 }
};
// Golpe de arma: +1 só em acerto pleno. Técnica: pelo Rank em acerto pleno e no máximo +1 em raspão.
export function stacksAplicados(resultado, rankDaTecnica = null) {
  if (resultado === "raspao") return rankDaTecnica ? 1 : 0;
  if (resultado !== "pleno") return 0;
  return rankDaTecnica ? { E:1, D:1, C:2, B:2, A:3, S:3 }[rankDaTecnica] : 1;
}
export function fimDoTurno(id, quantidade) {
  const { teto, dano, passa } = STATUS[id];
  const atual = Math.min(teto, points(quantidade));
  return { dano:atual * dano, restam:Math.max(0, atual - passa) };
}

export const vigorCost = chakraCost => Math.ceil(5 * chakraCost / 2);

export function payJutsu(chakra, vigor, cost) {
  if (chakra >= cost) return { chakra:chakra - cost, vigor, paidWith:"Chakra" };
  const fallback = vigorCost(cost);
  if (vigor >= fallback) return { chakra, vigor:vigor - fallback, paidWith:"Vigor" };
  return { chakra, vigor, paidWith:null };
}

export function splitBunshin(chakra, vigor, clones) {
  const units = clones + 1;
  const perClone = { chakra:Math.floor(chakra / units), vigor:Math.floor(vigor / units) };
  return { perClone, original:{ chakra:perClone.chakra + chakra % units, vigor:perClone.vigor + vigor % units } };
}

export function kawarimiOutcome(control, attack, perception, pursuer, damage) {
  const contest = mod(control) - mod(attack);
  const tracking = mod(perception) - mod(pursuer);
  return {
    exchange:contest < 0 ? "Falha na troca" : contest === 0 ? "Troca no empate" : "Troca a tempo",
    tracking:contest < 0 ? "—" : tracking < 0 ? "Chegada identificada" : tracking === 0 ? "Só a direção é percebida" : "Rastro perdido",
    damage:contest < 0 ? damage : contest === 0 ? Math.ceil(damage / 4) : 0
  };
}
