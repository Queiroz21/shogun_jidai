export const atributosBase = {
  for: "Força", agi: "Agilidade", per: "Percepção", con: "Constituição",
  int: "Intelecto", esp: "Espírito", ctr: "Controle de Chakra", pot: "Potência"
};

export const pontosIniciais = 100;
export const pontosPorAvanco = 8;

export const ajudaAtributos = {
  for: "Força muscular e impacto. Usada em agarrões, golpes e levantamento. Aumenta o dano físico: +1 no golpe comum a cada 10 pontos e +1 na técnica a cada 8.",
  agi: "Reflexos, velocidade e coordenação. Usada em esquivas e reposicionamento. Cada ponto dá +1 TEC.",
  per: "Atenção e leitura do ambiente. Usada em rastreamento, detecção e antecipação. Cada ponto dá +1 TEC.",
  con: "Resistência corporal a ferimentos, toxinas e desgaste. Cada ponto dá +3 HP e +2 Vigor.",
  int: "Raciocínio, memória e estratégia. Usado para analisar padrões, compreender técnicas e antecipar jogadas. Cada ponto dá +3 Chakra.",
  esp: "Vontade e resistência espiritual. Usado em disputas de vontade e estabilidade mental. Cada ponto dá +2 Chakra e +2 Vigor.",
  ctr: "Precisão ao moldar chakra. Usado na execução de técnicas delicadas e na manipulação refinada. Cada 10 pontos dão 1% de desconto no custo de Chakra.",
  pot: "Intensidade de força ou energia aplicada. Usada quando um confronto depende da intensidade que a ação consegue impor. Cada 8 pontos dão +1 de dano nos Jutsus."
};

export function totalDistribuido(atributos) {
  return Object.keys(atributosBase).reduce((total, id) => total + atributos[id], 0);
}

// Distorção Ruiva, passiva dos Uzumaki: o Chakra total é dobrado.
export const dobraChakra = cla => String(cla ?? "").trim().toLowerCase() === "uzumaki";

// HP = 40 + 4 × nível + 3 × CON. A FOR não entra desde a revisão de 29/12/2026.
export const hpDaFicha = (con, nivel) => 40 + 4 * Math.max(1, Number(nivel) || 1) + 3 * con;

// Chakra = 2 × ESP + 3 × INT desde 30/12/2026 (antes, 2 × (ESP + INT)).
export function recursosDaFicha({ con, int, esp, per, agi }, { cla, nivel }) {
  return { HP: hpDaFicha(con, nivel), Chakra: (dobraChakra(cla) ? 2 : 1) * (2 * esp + 3 * int), Vigor: 2 * (esp + con), TEC: per + agi };
}

export function distribuicaoInicialValida(atributos) {
  return Object.keys(atributosBase).every(id => Number.isInteger(atributos[id]) && atributos[id] >= 0)
    && totalDistribuido(atributos) === pontosIniciais;
}

export const categoriasDeBonus = {
  bonus_fisico: "Físico", bonus_chakra: "Chakra", bonus_mental: "Mental",
  bonus_construcao: "Construção", bonus_jin: "Jinchūriki"
};
