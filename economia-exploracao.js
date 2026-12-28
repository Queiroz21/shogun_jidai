// Faixas D–A conforme a referência enviada. E é uma estimativa de piloto.
export const basicPriceMin = 1000;
export const basicPriceMax = 2500;
// ---------- Loja (todos os números da loja ficam aqui) ----------
// Estoque de cada item por ciclo, somando todos os jogadores. Sem limite por jogador.
// Mudou aqui? Mude também storeTotal em firestore.rules.
export const stockLimits = Object.freeze({ E: 40, D: 10, C: 5, B: 2, A: 1 });
export const basicStockLimit = stockLimits.E;
// Básicos sempre à venda, com preço fixo (id do item em data/craft.json; "bento" vale para todos os bentos do rank).
export const staplePrices = Object.freeze({
  E: { agua:1000, farinha:1250, argila:1250, "folha-clara":1500, "pomada-simples":2000, "antidoto-leve":2500, "fio-de-aco":1000, bento:1500 },
  D: { "antidoto-denso":6000, "pilula-menor-de-chakra":7500, "pomada-avancada":8000, bento:6000 }
});
// Unidades que vêm em cada compra de um básico: um saco de farinha dá para dois bentos.
// Mudou aqui? Mude também daLoja e doBalcao em firestore.rules.
export const staplePacks = Object.freeze({ farinha:2 });
// Carrossel: quantos itens de cada rank entram a cada ciclo (12 no total).
export const carouselMix = Object.freeze({ C: 7, B: 4, A: 1 });
// Faixa de preço dos itens por rank: 115% da faixa de pagamento de missão, arredondada.
// C e B são sorteados dentro da faixa a cada ciclo; A fica sempre no máximo.
export const priceBand = rank => {
  if (rank === "E") return [basicPriceMin, basicPriceMax];
  const band = missionPay[rank];
  return band ? band.map(value => Math.round(value * 1.15 / 100) * 100) : null;
};
export function cyclePrice(rank, seed) {
  const band = priceBand(rank);
  if (!band) return null;
  if (rank === "A") return band[1];
  let hash = 2166136261;
  for (const char of String(seed)) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); }
  const step = 500, slots = Math.floor((band[1] - band[0]) / step);
  return band[0] + ((hash >>> 0) % (slots + 1)) * step;
}
// Ciclo de 48h que vira às 19h de Brasília (22h UTC): por isso o deslocamento de 2h.
export const stockCycleMs = 2 * 24 * 60 * 60 * 1000;
export const stockCycleOffsetMs = 2 * 60 * 60 * 1000;
export const stockCycle = (now = Date.now()) => Math.floor((now + stockCycleOffsetMs) / stockCycleMs);
export const stockCycleEnd = cycle => (cycle + 1) * stockCycleMs - stockCycleOffsetMs;
export const basicPrice = value => Math.min(basicPriceMax, Math.max(basicPriceMin,
  Number.isFinite(value) ? Math.round(value) : 1750));
export const missionPay = Object.freeze({
  E: [1000, 4000],
  D: [5000, 50000],
  C: [30000, 100000],
  B: [80000, 200000],
  A: [150000, 1000000],
  S: null
});

// Coleta direta, a partir da base do Guia 3 (rank maior rende menos). Máximo por ninja, por item, em cada cena.
export const gatherLimit = Object.freeze({ E:6, D:5, C:4, B:3, A:2, S:1, SS:1 });

const format = new Intl.NumberFormat("pt-BR");
export const ryous = value => value == null ? "?" : `${format.format(value)} ryous`;
export const missionAverage = rank => {
  const band = Object.hasOwn(missionPay, rank) ? missionPay[rank] : null;
  return band ? (band[0] + band[1]) / 2 : null;
};
export const itemReferencePrice = rank => {
  const average = missionAverage(rank);
  return average == null ? null : rank === "E" ? basicPrice(average * 115 / 100) : Math.round(average * 115 / 100);
};
