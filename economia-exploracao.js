// Faixas D–A conforme a referência enviada. E é uma estimativa de piloto.
export const basicPriceMin = 1000;
export const basicPriceMax = 2500;
export const basicStockLimit = 40;
export const stockCycleMs = 3 * 24 * 60 * 60 * 1000;
export const stockCycle = (now = Date.now()) => Math.floor(now / stockCycleMs);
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
