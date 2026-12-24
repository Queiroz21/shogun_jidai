import { atributosBase, pontosIniciais, pontosPorAvanco, recursosDaFicha } from "./ficha-base.js";
import { attributeBonus, hitDamage, roundCombat, mod } from "./combate-calculos.js?v=dano1";
import { missionPay } from "./economia-exploracao.js";

// Valores de piloto. "niveis" é a faixa sorteada na roleta; "nivel" é a referência da ficha de exemplo.
// As faixas de dano pressupõem um alvo e um acerto pleno.
export const ranks = {
  E: { nivel:5, niveis:[1, 5], dano:[10,10,15], fisico:[10,10,15], guarda:5, barreira:20, chakra:8 },
  D: { nivel:15, niveis:[6, 20], dano:[15,20,25], fisico:[15,20,25], guarda:10, barreira:30, chakra:16 },
  C: { nivel:30, niveis:[21, 35], dano:[30,40,50], fisico:[25,35,45], guarda:10, barreira:45, chakra:24 },
  B: { nivel:45, niveis:[36, 50], dano:[40,60,80], fisico:[35,50,65], guarda:20, barreira:60, chakra:40 },
  A: { nivel:62, niveis:[53, 71], dano:[65,90,110], fisico:[50,70,90], guarda:25, barreira:90, chakra:64 },
  S: { nivel:80, niveis:[72, 88], dano:[95,130,165], fisico:[65,95,120], guarda:35, barreira:135, chakra:112 }
};
const rankOrder = Object.keys(ranks);
export const encounterRanks = rankOrder.slice(0, 4);

export const locais = {
  "floresta-do-fogo": "Abrigo dos Bandidos da Casca",
  "ilhas-vulcanicas": "Refúgio dos Saqueadores da Cinza",
  "ilhas-rubras": "Ancoradouro das Velas Rubras",
  "pantanos-das-mares": "Palafitas dos Assaltantes da Névoa",
  "cascatas-do-oeste": "Passarela dos Salteadores da Cascata",
  "manguezal-do-leste": "Palafitas dos Contrabandistas do Mangue",
  "mar-grande": "Frota dos Corsários do Grande Mar",
  "deserto-dos-ventos": "Abrigo dos Bandidos da Duna",
  "tundra-dos-ventos-gelados": "Acampamento dos Caçadores da Geada",
  "picos-do-oeste": "Posto dos Saqueadores do Pico",
  "cordilheira-nevada": "Cabana dos Renegados da Neve",
  "planalto-central": "Abrigo dos Bandidos de Kitaishi",
  "penhascos-dos-trovoes": "Mirante dos Salteadores do Trovão",
  "ilha-rochosa-do-sul": "Pedreira dos Corsários",
  "campos-dos-rios": "Ponte dos Bandidos do Vau",
  "ilha-das-cerejeiras": "Pavilhão dos Renegados das Pétalas",
  "refugio-do-degelo": "Gruta dos Foragidos do Degelo",
  "vale-dos-foragidos": "Acampamento dos Batedores do Charco",
  "savana-dos-sem-cla": "Barracas dos Saqueadores da Caravana"
};

const roles = [
  { nome:"Batedor", peso:[12,24,22,8,8,8,10,8], passo:4, equipamento:"Proteção leve e bolsa de patrulha", perfil:"Contorna a guarda e vigia as saídas." },
  { nome:"Guardião", peso:[21,12,9,25,6,13,6,8], passo:2, equipamento:"Proteção de patrulha e escudo", perfil:"Protege o posto e bloqueia a passagem." },
  { nome:"Conjurador", peso:[6,12,10,7,19,16,20,10], passo:3, equipamento:"Proteção leve e bolsa de selos", perfil:"Controla a linha de visão e conserva Chakra para o momento de maior pressão." },
  { nome:"Combatente", peso:[15,17,12,14,9,10,12,11], passo:3, equipamento:"Proteção de patrulha", perfil:"Alterna pressão de perto e cobertura." }
];
const techniques = {
  E: ["Descarga curta", "Projeção de rank E em alvo único, até 4 m."],
  D: ["Jato de contenção", "Projeção de rank D em alvo único, até 6 m."],
  C: ["Rajada de patrulha", "Projeção de rank C em alvo único, até 8 m."],
  B: ["Rajada do posto", "Projeção de rank B em alvo único, até 10 m."]
};

export const points = level => pontosIniciais + (level - 1) * pontosPorAvanco;
export function hpRange(level) {
  return [0.13, 86 / 292, 0.46].map(share => 3 * Math.round(points(level) * share));
}

export function areaRanks(area, bands) {
  const found = new Set(bands.filter(band => band.area === area).flatMap(band => band.ranks));
  if (area === "mar-grande") return ["C", "B", "A"];
  return rankOrder.filter(rank => found.has(rank));
}

// Reparte os pontos do nível pelos atributos, conforme os pesos, sem perder ponto no arredondamento.
export function distribute(total, weights) {
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const shares = weights.map((weight, index) => ({ index, exact:total * weight / weightSum }));
  const values = shares.map(share => Math.floor(share.exact));
  const rest = total - values.reduce((a, b) => a + b, 0);
  shares.sort((a, b) => b.exact % 1 - a.exact % 1 || a.index - b.index)
    .slice(0, rest).forEach(({ index }) => values[index]++);
  return Object.fromEntries(Object.keys(atributosBase).map((key, index) => [key, values[index]]));
}

// Sem "random", devolve a ficha de referência. Com ele, sorteia nível, atributos e força dos golpes.
export function buildEnemy(rank, roleIndex, random) {
  const rule = ranks[rank];
  const role = roles[roleIndex];
  const [minimum, maximum] = rule.niveis;
  const nivel = random ? minimum + Math.floor(random() * (maximum - minimum + 1)) : rule.nivel;
  const strength = () => random ? Math.floor(random() * 3) : 1;
  const atributos = distribute(points(nivel), role.peso.map(weight => random ? weight * (.8 + random() * .4) : weight));
  const physical = rule.fisico[strength()] + attributeBonus("punho", atributos, rank);
  const jutsu = roleIndex === 2 || roleIndex === 3 ? {
    nome:techniques[rank][0], alcance:techniques[rank][1],
    dano:hitDamage(rule.dano[strength()], atributos.pot), chakra:rule.chakra
  } : null;
  return { ...role, rank, nivel, atributos, recursos:recursosDaFicha(atributos),
    physical, jutsu, guarda:Math.max(1, roundCombat(rule.guarda + mod(atributos.for))) };
}

export function rollEncounter(rank, party, random = Math.random) {
  if (!encounterRanks.includes(rank) || !Number.isInteger(party) || party < 1 || party > 30) {
    throw new RangeError("Informe um rank de E a B e um grupo de 1 a 30 jogadores.");
  }
  const size = 1 + Math.floor(random() * Math.min(30, party * 5));
  const threat = random();
  const lower = encounterRanks[Math.max(0, encounterRanks.indexOf(rank) - 1)];
  return Array.from({ length:size }, (_, index) =>
    buildEnemy(index && threat < .6 ? lower : rank, Math.floor(random() * roles.length), random));
}

export function reward(rank, feats = 0) {
  if (!Object.hasOwn(ranks, rank) || !Number.isInteger(feats) || feats < 0 || feats > 3) throw new RangeError("Feitos inválidos.");
  const piso = missionPay[rank]?.[0] ?? null;
  if (piso == null) return { piso:null, total:null, bonus:feats * 10 };
  return { piso, total:piso + Math.floor(piso * feats / 10), bonus:feats * 10 };
}

export function saleValue(quote, conserved, localDemand) {
  if (!Number.isInteger(quote) || quote < 0 || quote > 1000000) throw new RangeError("Cotação inválida.");
  const bonus = (conserved ? 10 : 0) + (localDemand ? 15 : 0);
  return { bonus, total:Math.floor(quote * (100 + bonus) / 100) };
}
