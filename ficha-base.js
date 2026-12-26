export const atributosBase = {
  for: "Força", agi: "Agilidade", per: "Percepção", con: "Constituição",
  int: "Intelecto", esp: "Espírito", ctr: "Controle de Chakra", pot: "Potência"
};

export const pontosIniciais = 100;
export const pontosPorAvanco = 8;

export const ajudaAtributos = {
  for: "Força muscular e impacto. Usada em agarrões, golpes e levantamento. Cada ponto dá +3 HP.",
  agi: "Reflexos, velocidade e coordenação. Usada em esquivas e reposicionamento. Cada ponto dá +1 TEC.",
  per: "Atenção e leitura do ambiente. Usada em rastreamento, detecção e antecipação. Cada ponto dá +1 TEC.",
  con: "Resistência corporal a ferimentos, toxinas e desgaste. Cada ponto dá +3 HP e +2 Vigor.",
  int: "Raciocínio, memória e estratégia. Usado para analisar padrões e compreender técnicas. Cada ponto dá +2 Chakra.",
  esp: "Vontade e resistência espiritual. Usado em disputas de vontade e estabilidade mental. Cada ponto dá +2 Chakra e +2 Vigor.",
  ctr: "Precisão ao moldar chakra. Usado na execução de técnicas delicadas e na manipulação refinada.",
  pot: "Intensidade de força ou energia aplicada. Usada quando um confronto depende da intensidade que a ação consegue impor."
};

export function totalDistribuido(atributos) {
  return Object.keys(atributosBase).reduce((total, id) => total + atributos[id], 0);
}

// Distorção Ruiva, passiva dos Uzumaki: o Chakra total é dobrado.
export const dobraChakra = cla => String(cla ?? "").trim().toLowerCase() === "uzumaki";

export function recursosDaFicha({ for: forca, con, int, esp, per, agi }, cla) {
  return { HP: 3 * (forca + con), Chakra: (dobraChakra(cla) ? 4 : 2) * (esp + int), Vigor: 2 * (esp + con), TEC: per + agi };
}

export function distribuicaoInicialValida(atributos) {
  return Object.keys(atributosBase).every(id => Number.isInteger(atributos[id]) && atributos[id] >= 0)
    && totalDistribuido(atributos) === pontosIniciais;
}

export const categoriasDeBonus = {
  bonus_fisico: "Físico", bonus_chakra: "Chakra", bonus_mental: "Mental",
  bonus_construcao: "Construção", bonus_jin: "Jinchūriki"
};
