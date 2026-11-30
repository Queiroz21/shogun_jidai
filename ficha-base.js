export const atributosBase = {
  for: "Força", agi: "Agilidade", per: "Percepção", con: "Constituição",
  int: "Intelecto", esp: "Espírito", ctr: "Controle de Chakra", pot: "Potência"
};

export const pontosIniciais = 100;
export const pontosPorAvanco = 8;

export function totalDistribuido(atributos) {
  return Object.keys(atributosBase).reduce((total, id) => total + atributos[id], 0);
}

export function recursosDaFicha({ for: forca, con, int, esp, per, agi }) {
  return { HP: 3 * (forca + con), Chakra: 2 * (esp + int), Vigor: 2 * (esp + con), TEC: per + agi };
}

export function distribuicaoInicialValida(atributos) {
  return Object.keys(atributosBase).every(id => Number.isInteger(atributos[id]) && atributos[id] >= 0)
    && totalDistribuido(atributos) === pontosIniciais;
}

export const categoriasDeBonus = {
  bonus_fisico: "Físico", bonus_chakra: "Chakra", bonus_mental: "Mental",
  bonus_construcao: "Construção", bonus_jin: "Jinchūriki"
};
