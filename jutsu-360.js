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

// A planilha importada cortou o resumo em 300 letras ("..."). O texto inteiro fica em data/jutsus-descricoes
// (tools/wiki/gerar-descricoes.py); se não houver, a linha continua como está no banco.
export async function completarDescricao(id, linhas) {
  const cortada = linha => /^Resumo importado · .*\.\.\.$/s.test(linha);
  if (!linhas?.some(cortada)) return linhas;
  try {
    const grupo = [...id].reduce((soma, letra) => soma + letra.charCodeAt(0), 0) % 32;
    const resposta = await fetch(new URL(`data/jutsus-descricoes/${grupo}.json?v=1`, import.meta.url));
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const completa = (await resposta.json())[id];
    return completa ? linhas.map(linha => cortada(linha) ? `Resumo importado · ${completa}` : linha) : linhas;
  } catch (error) {
    console.warn("Descrição completa indisponível", error);
    return linhas;
  }
}
