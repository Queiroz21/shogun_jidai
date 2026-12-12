const bands = [
  [500, 8], [400, 7], [300, 6], [250, 5], [200, 4], [160, 3],
  [120, 2], [80, 1], [40, 0], [20, -2], [0, -4]
];

export const mod = value => bands.find(([minimum]) => Math.max(0, Number(value) || 0) >= minimum)[1];
export const roundCombat = value => Math.max(0, Math.round(value / 5) * 5);

// Roda dos cinco elementos para o piloto. O diagrama de combinações não define essa direção.
export const strongAgainst = { fogo:"vento", vento:"raio", raio:"terra", terra:"agua", agua:"fogo" };

export function elementalMultiplier(attack, defense) {
  if (!Object.hasOwn(strongAgainst, attack) || !Object.hasOwn(strongAgainst, defense)) return 1;
  if (strongAgainst[attack] === defense) return 1.5;
  if (strongAgainst[defense] === attack) return .5;
  return 1;
}

export function hitDamage(base, attribute, attack, defense) {
  if (base <= 0) return 0;
  return Math.max(5, roundCombat((base + 2 * mod(attribute)) * elementalMultiplier(attack, defense)));
}

export function guardReduction(damage, guard) {
  return Math.min(roundCombat(guard), Math.floor(damage / 10) * 5);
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
