// Gasto dos jutsus: régua por Rank (regras.html#custos-jutsus) e passivas de clã que mudam o custo em Chakra.
// Os percentuais repetem as passivas de data/clas.json. Custo a pagar arredonda para cima.
import { vigorCost } from "./combate-calculos.js?v=barreira";

export const RANKS_JUTSU = ["E", "D", "C", "B", "A", "S"];
export const REGUA = {
  E: { min:6, padrao:8, max:10, nivel:1 },
  D: { min:12, padrao:16, max:20, nivel:3 },
  C: { min:22, padrao:24, max:30, nivel:8 },
  B: { min:32, padrao:40, max:52, nivel:15 },
  A: { min:56, padrao:64, max:80, nivel:25 },
  S: { min:96, padrao:112, max:144, nivel:35 }
};

const BASICOS = ["Fogo", "Água", "Raio", "Terra", "Vento"];
const AVANCADOS = ["Madeira", "Gelo", "Fusão / Lava", "Dissolução", "Ebulição / Vapor", "Calor / Queimadura", "Magnetismo",
  "Tempestade", "Explosão", "Cristal", "Chama", "Escuro", "Aço", "Rápido / Velocidade", "Tufão", "Lama", "Poeira"];
const ELEMENTAIS = [...BASICOS, ...AVANCADOS];
export const NATUREZAS = [...ELEMENTAIS, "Areia", "Yin", "Yang", "Yin-Yang"];
// Tipos que alguma passiva de clã consulta. O ADM marca na avaliação.
export const TIPOS = ["Invocação", "Selamento ou restrição", "Mental", "Ocultação", "Ossos"];

const ELEMENTO_UCHIHA = { Katon:"Fogo", Suiton:"Água", Raiton:"Raio", Doton:"Terra", Fuuton:"Vento" };
const norm = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const intersecta = (lista, alvos) => (lista || []).some(item => alvos.includes(item));
const aplicar = (valor, pct) => Math.ceil(valor * (100 + pct) / 100);

// pct negativo reduz. "regioes" são variações que dependem de onde a cena acontece e só entram como observação.
const PASSIVAS = {
  nara: { nome:"Mente na Sombra", naturezas:["Yin"], pct:-10 },
  uchiha: { nome:"Olhos do Ódio", naturezas:ficha => [ELEMENTO_UCHIHA[ficha.elementoCla?.elemento]], pct:-10 },
  terumi: { nome:"Quente como o Sol", naturezas:["Terra", "Fogo", "Fusão / Lava", "Dissolução", "Ebulição / Vapor"], pct:-10 },
  yuki: { nome:"Mordida de Gelo", naturezas:["Água", "Vento", "Gelo"], pct:-10, regioes:[
    { onde:"Região da Água", naturezas:["Água", "Vento", "Gelo"], pct:-20 }, { onde:"Região dos Ventos", naturezas:ELEMENTAIS, pct:10 }] },
  sabaku: { nome:"Senhores do Deserto", naturezas:ELEMENTAIS, pct:-10, regioes:[
    { onde:"Região dos Ventos", naturezas:["Terra", "Magnetismo", "Vento"], pct:-20 }, { onde:"Região da Água", naturezas:ELEMENTAIS, pct:10 }] },
  yamanaka: { nome:"Mestres das Miragens", tipos:["Mental"], pct:-10 },
  amagiri: { nome:"Névoa da Montanha", tipos:["Ocultação"], pct:-10 },
  kamizuru: { nome:"Senhores da Colmeia", tipos:["Invocação"], pct:-20 },
  tsuchigumo: { nome:"Escritores", tipos:["Selamento ou restrição"], pct:-20 },
  kaguya: { nome:"Ossos do Destino", tipos:["Ossos"], pct:50, nota:base => `ou ${Math.ceil(base / 2)} de HP no lugar do Chakra` },
  sarutobi: { nome:"Vontade das Chamas", naturezas:["Fogo"], pct:0,
    nota:base => `cai 4% a cada 4 turnos ativo, até ${aplicar(base, -20)} CH` }
};

// jutsu: { rank, custo?, custoRank?, manutencao?, naturezas, tipos }
export function gastoDoJutsu(ficha, jutsu) {
  const regua = REGUA[jutsu.rank];
  // O gasto definido pelo ADM vale para o Rank em que foi definido. Se o Rank mudou depois, volta ao padrão da régua.
  const definido = Number.isFinite(jutsu.custo) && (!jutsu.custoRank || jutsu.custoRank === jutsu.rank);
  const base = definido ? jutsu.custo : regua?.padrao ?? null;
  const manutencaoBase = definido ? jutsu.manutencao || 0 : 0;
  if (base === null) return { base:null, custo:null, manutencao:0, pct:0, passiva:"", notas:[] };
  const passiva = PASSIVAS[norm(ficha?.cla)];
  const vale = regra => {
    const naturezas = typeof regra.naturezas === "function" ? regra.naturezas(ficha) : regra.naturezas;
    return (naturezas && intersecta(jutsu.naturezas, naturezas)) || (regra.tipos && intersecta(jutsu.tipos, regra.tipos));
  };
  const ativa = passiva && vale(passiva);
  const pct = ativa ? passiva.pct : 0;
  const notas = [];
  if (ativa && passiva.nota) notas.push(passiva.nota(base));
  for (const regiao of passiva?.regioes || []) {
    if (vale(regiao)) notas.push(`${regiao.onde}: ${aplicar(base, regiao.pct)} CH`);
  }
  return { base, custo:aplicar(base, pct), manutencao:aplicar(manutencaoBase, pct), pct,
    passiva:ativa || notas.length ? passiva.nome : "", notas };
}

export function textoGasto(gasto) {
  if (gasto.custo === null) return "gasto a definir";
  const partes = [`${gasto.custo} CH${gasto.manutencao ? ` + ${gasto.manutencao} CH por turno` : ""}`];
  const detalhes = [];
  if (gasto.pct) detalhes.push(`base ${gasto.base}, ${gasto.pct > 0 ? "+" : "−"}${Math.abs(gasto.pct)}% ${gasto.passiva}`);
  else if (gasto.notas.length) detalhes.push(gasto.passiva);
  detalhes.push(...gasto.notas);
  if (detalhes.length) partes.push(`(${detalhes.join("; ")})`);
  return partes.join(" ");
}

export const vigorDoGasto = gasto => gasto.custo === null ? null : vigorCost(gasto.custo);
