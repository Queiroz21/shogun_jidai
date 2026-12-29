// Oito Portões Internos. Os números seguem regras.html#oito-portoes: mudar nos dois lugares.
const JUTSUS = ["acervo-modo-dos-oito-portoes-internos", "acervo-formacao-dos-oito-portoes-internos"];

// Bônus, Vigor, HP e dano em porcentagem. "ativar" é o total de Chakra até aquele portão.
export const portoes = [
  { nome:"1º · Abertura", nivel:8, con:15, ativar:10, vigor:3, hp:0, corpo:20, per:10, dano:0, depois:"cansaço", skills:{ reforco_muscular:3, resistencia_corporal:2 } },
  { nome:"2º · Cura", nivel:10, con:20, ativar:15, vigor:5, hp:0, corpo:40, per:15, dano:0, depois:"cansaço", skills:{ estamina_olimpica:3 } },
  { nome:"3º · Vida", nivel:15, con:25, ativar:20, vigor:7, hp:3, corpo:60, per:25, dano:10, depois:"−1 em FOR, AGI e CON por 1 dia", skills:{ resistencia_de_aco:2 } },
  { nome:"4º · Dor", nivel:20, con:30, ativar:30, vigor:9, hp:5, corpo:90, per:35, dano:20, depois:"−1 em FOR, AGI e CON por 3 dias", skills:{ levantamento_de_peso:4, resistencia_corporal:5 } },
  { nome:"5º · Limite", nivel:25, con:35, ativar:40, vigor:12, hp:8, corpo:130, per:45, dano:30, depois:"−2 em FOR, AGI e CON por 7 dias", skills:{ resistencia_de_aco:4 } },
  { nome:"6º · Visão", nivel:30, con:40, ativar:55, vigor:16, hp:12, corpo:180, per:60, dano:40, depois:"−2 em FOR, AGI e CON por 10 dias", skills:{ pele_de_chakra:3, fluxo_chakra:3 } },
  { nome:"7º · Maravilha", nivel:35, con:50, ativar:75, vigor:22, hp:18, corpo:250, per:80, dano:60, depois:"−3 em FOR, AGI e CON por 14 dias", skills:{ vitalidade_continua:5 } },
  { nome:"8º · Morte", nivel:35, con:60, ativar:0, vigor:0, hp:20, corpo:500, per:150, dano:100, depois:"morte", skills:{ recuperacao_folego:5 } }
];

const nomesDasSkills = {
  reforco_muscular:"Reforço Muscular", resistencia_corporal:"Resistência Corporal", estamina_olimpica:"Estamina Olímpica",
  resistencia_de_aco:"Resistência de Aço", levantamento_de_peso:"Levantamento de Peso", pele_de_chakra:"Pele de Chakra",
  fluxo_chakra:"Fluxo de Chakra", vitalidade_continua:"Vitalidade Contínua", recuperacao_folego:"Recuperação de Fôlego"
};

export const temOitoPortoes = ficha => JUTSUS.some(id => Object.hasOwn(ficha?.jutsus ?? {}, id));

// Método de Respiração dos Sete Paraísos: três ativações pagas só com Vigor. Não soma com os Portões.
const RESPIRACAO = "acervo-metodo-de-respiracao-dos-sete-paraisos";
export const respiracoes = [
  { nome:"1ª ativação", vigor:5, hp:0, corpo:30, per:0, dano:0, depois:"2 stacks de Exaustão" },
  { nome:"2ª ativação", vigor:8, hp:0, corpo:60, per:0, dano:0, depois:"2 stacks de Exaustão" },
  { nome:"3ª ativação", vigor:11, hp:0, corpo:85, per:0, dano:20, depois:"3 stacks de Exaustão" }
];
export const temRespiracao = ficha => Object.hasOwn(ficha?.jutsus ?? {}, RESPIRACAO);

const somarPct = (valor, pct) => Math.floor((Number(valor) || 0) * (100 + pct) / 100);
const parteDe = (maximo, pct) => Math.ceil(maximo * pct / 100);

export function atributosNoPortao(base, portao) {
  if (!portao) return base;
  return { ...base, for:somarPct(base.for, portao.corpo), agi:somarPct(base.agi, portao.corpo), per:somarPct(base.per, portao.per) };
}

// Golpe corporal sem arma. A fórmula é só dos Portões: não soma o +1 a cada 8 de FOR das outras técnicas.
export const danoNoPortao = (golpe, base, portao) =>
  Math.round((golpe + Math.floor(atributosNoPortao(base, portao).for / 5)) * (100 + portao.dano) / 100);

// Taijutsu na respiração: fórmula comum das técnicas, com a FOR aumentada e o bônus de dano da 3ª ativação.
export const danoNaRespiracao = (golpe, base, ativacao, divisor = 8) =>
  Math.floor((golpe + Math.floor(atributosNoPortao(base, ativacao).for / divisor)) * (100 + ativacao.dano) / 100);

// Turnos que as reservas pagam. O Vigor precisa cobrir o turno inteiro; no HP, conta também o turno em que ele zera.
export function custoNoPortao(recursos, portao, vigorAtual = recursos.Vigor) {
  const vigor = parteDe(recursos.Vigor, portao.vigor), hp = parteDe(recursos.HP, portao.hp);
  const turnos = Math.min(vigor ? Math.floor(vigorAtual / vigor) : Infinity, hp ? Math.ceil(recursos.HP / hp) : Infinity);
  return { vigor, hp, turnos };
}

// Cada portão exige também o que os anteriores exigem.
export function faltaParaOPortao(indice, { nivel, con, skills }) {
  const portao = portoes[indice], exigidas = {};
  for (const { skills:lista } of portoes.slice(0, indice + 1)) {
    for (const [id, estagio] of Object.entries(lista)) exigidas[id] = Math.max(exigidas[id] ?? 0, estagio);
  }
  const niveis = new Map(skills.map(skill => [skill.id, Number(skill.level) || 0]));
  return [
    ...(Number(nivel) >= portao.nivel ? [] : [`nível ${portao.nivel}`]),
    ...(Number(con) >= portao.con ? [] : [`CON ${portao.con}`]),
    ...Object.entries(exigidas).filter(([id, estagio]) => (niveis.get(id) ?? 0) < estagio).map(([id, estagio]) => `${nomesDasSkills[id]} ${estagio}`)
  ];
}
