// Cópia congelada da conta de combate anterior a 29/12/2026 (com d20 e ATK). Só os simuladores antigos usam. A conta em vigor é combate-calculos.js.
// Escala oficial de regras.html#modificadores. Mudou lá? Mude aqui também.
const bands = [
  [500, 8], [400, 7], [350, 6], [300, 5], [250, 4], [200, 3], [160, 2],
  [120, 1], [80, 0], [60, -1], [40, -2], [20, -3], [0, -4]
];

export const mod = value => bands.find(([minimum]) => Math.max(0, Number(value) || 0) >= minimum)[1];
export const roundCombat = value => Math.max(0, Math.round(value / 5) * 5);

// Roda oficial dos cinco elementos: ±50% de dano (decisão de 26/12). O diagrama de combinações não define essa direção.
export const strongAgainst = { fogo:"vento", vento:"raio", raio:"terra", terra:"agua", agua:"fogo" };

export function elementalMultiplier(attack, defense) {
  if (!Object.hasOwn(strongAgainst, attack) || !Object.hasOwn(strongAgainst, defense)) return 1;
  if (strongAgainst[attack] === defense) return 1.5;
  if (strongAgainst[defense] === attack) return .5;
  return 1;
}

export function adjustedDamage(damage, attack, defense) {
  if (damage <= 0) return 0;
  return Math.max(5, roundCombat(damage * elementalMultiplier(attack, defense)));
}

export function hitDamage(base, attribute, attack, defense) {
  return base > 0 ? adjustedDamage(base + 2 * mod(attribute), attack, defense) || 5 : 0;
}

// Bônus de atributo no golpe físico: pontos da ficha, nunca o modificador.
// Punho e arma pesada usam FOR. Armas leves e médias usam o maior entre AGI e FOR.
export const attributeBonusCap = { E:10, D:10, C:20, B:25, A:35, S:45 };
// DEF das peças, Resistência Corporal e guarda somam, mas nunca tiram mais da metade do golpe físico.
export function physicalReduction(damage, ...protections) {
  const total = protections.reduce((sum, value) => sum + Math.max(0, Number(value) || 0), 0);
  return Math.min(Math.floor(Math.max(0, damage) / 2), total);
}

export const rankByLevel = level =>
  level <= 5 ? "E" : level <= 20 ? "D" : level <= 35 ? "C" : level <= 52 ? "B" : level <= 71 ? "A" : "S";

export function attributeBonus(kind, attributes, characterRank) {
  const strength = Math.max(0, Number(attributes.for) || 0);
  const agility = Math.max(0, Number(attributes.agi) || 0);
  const points = kind === "leve" || kind === "media" ? Math.max(strength, agility) : strength;
  return Math.min(Math.floor(points / (kind === "punho" ? 5 : 10)), attributeBonusCap[characterRank]);
}

export function barrierImpact(damage, hp) {
  return { blocked:Math.min(damage, hp), remaining:Math.max(0, hp - damage), excess:Math.max(0, damage - hp) };
}

export function guardReduction(damage, guard) {
  if (damage <= 0 || guard <= 0) return 0;
  return Math.min(damage, Math.max(1, Math.min(roundCombat(guard), Math.floor(damage / 10) * 5)));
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

// Variante opcional, dois d20 independentes e empate para quem se defende.
export function opposedChance(attackerAttribute, defenderAttribute) {
  const difference = mod(attackerAttribute) - mod(defenderAttribute);
  let successes = 0;
  for (let attack = 1; attack <= 20; attack++) {
    successes += Math.max(0, Math.min(20, attack + difference - 1));
  }
  return successes / 4;
}
