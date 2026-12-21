import { atributosBase, recursosDaFicha } from "./ficha-base.js";

const FATOR = { E: 1 / 4, D: 1 / 4, C: 1 / 4, B: 1 / 2, A: 1 / 2, S: 3 / 4 };

export function fichaCaoInuzuka(base, rank = "E") {
  const faixa = Object.hasOwn(FATOR, rank) ? rank : "E";
  const valores = Object.fromEntries(Object.keys(atributosBase).map(id =>
    [id, Math.floor((Number(base?.[id]) || 0) * FATOR[faixa])]));
  return { rank: faixa, fator: FATOR[faixa], atributos: valores, recursos: recursosDaFicha(valores) };
}
