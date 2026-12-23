// Ficha 360° pública: cópia só dos blocos descritivos. A avaliação da IA (wiki_jutsu_peic: Rank sugerido, pontos,
// pilares e justificativas) continua restrita à ADM e nada dela entra aqui.
const ehCusto = linha => /^(Chakra de conjuração|Manutenção) ·/.test(linha);
const textos = lista => (Array.isArray(lista) ? lista : []).filter(linha => typeof linha === "string");

export function montarFicha360(avaliacao, rank) {
  if (!avaliacao?.identity || !avaliacao.activation) return null;
  const mesmoRank = avaliacao.rank === rank;
  return {
    rank,
    // Com Rank diferente do avaliado, o custo segue a régua do Rank oficial.
    revisar: !mesmoRank,
    identity: textos(avaliacao.identity),
    activation: textos(avaliacao.activation).filter(linha => mesmoRank || !ehCusto(linha)),
    combat: textos(avaliacao.combat),
    resolution: textos(avaliacao.resolution),
    stages: textos(avaliacao.stages)
  };
}
