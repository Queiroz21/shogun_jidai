// Quantos fillers um ninja precisa para aprender um jutsu (regras.html#aprendizado-jutsu).
// O nível do personagem libera o Rank; o Molde só desconta fillers.
// Mudou um número aqui? Mude também a tabela das Regras, wiki-skills-chakra.js e os textos de Molde em app.js.
const ORDEM = ["E", "D", "C", "B", "A", "S"];
export const FILLERS = { E:1, D:2, C:3, B:4, A:5, S:6 };
export const NIVEL = { E:1, D:3, C:8, B:15, A:25, S:35 };
// Patamar de Molde de cada Rank: skill e estágio. Vale a partir do nível do mesmo Rank.
const PATAMAR = { E:["moldar_chakra_1", 1], D:["moldar_chakra_1", 3], C:["moldar_chakra_2", 1],
  B:["moldar_chakra_3", 1], A:["moldar_chakra_4", 1], S:["moldar_chakra_4", 5] };
export const FONTES = { sozinho:"Sozinho, sem mestre nem pergaminho", mestre:"Com um mestre que tem o jutsu na ficha",
  pergaminho:"Com um Pergaminho de Técnica", inventado:"Inventei este jutsu" };

export const faltaParaORank = (ficha, rank) => (Number(ficha?.nivel) || 1) >= NIVEL[rank] ? [] : [`nível ${NIVEL[rank]}`];

function temPatamar(ficha, rank) {
  const [skill, estagio] = PATAMAR[rank];
  const dono = (ficha?.Skills ?? ficha?.skills)?.[skill];
  return !faltaParaORank(ficha, rank).length && Number(dono?.level ?? dono) >= estagio;
}
// O patamar reduz o treino do próprio Rank e dos superiores, até o mínimo de um filler.
export const descontoDoMolde = (ficha, rank) => ORDEM.slice(1, ORDEM.indexOf(rank) + 1).filter(r => temPatamar(ficha, r)).length;

export function contaDeTreino(ficha, rank, fonte) {
  if (!FILLERS[rank] || !FONTES[fonte]) return null;
  const base = fonte === "inventado" ? 5 : FILLERS[rank];
  const desconto = fonte === "inventado" ? 0 : descontoDoMolde(ficha, rank);
  return { base, desconto, minimo:1, total:base - desconto };
}

export function fillersDoJutsu(ficha, rank, fonte) {
  return contaDeTreino(ficha, rank, fonte)?.total ?? null;
}

export function explicarTreino(ficha, rank, fonte) {
  const conta = contaDeTreino(ficha, rank, fonte);
  if (!conta) return "";
  const { base, desconto, minimo, total } = conta;
  const inicio = `Base por Rank: ${base}. Desconto de Molde aplicado: ${desconto}. Mínimo: ${minimo}.`;
  return `${inicio} Total: ${total} filler${total === 1 ? "" : "s"}, incluindo a prova final.`;
}

// Links dos fillers anteriores, um por linha.
export const lerTreinos = texto => [...new Set(String(texto || "").split(/\s+/).filter(Boolean))];
export const linkValido = link => /^https?:\/\/[^\s]+$/i.test(link);
