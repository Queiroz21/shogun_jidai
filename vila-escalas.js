// Escalas de evolução das vilas (docs/escalas-de-evolucao-do-mapa.md). A vila cresce conforme os clãs que se juntam nela.
export const VILLAGE_SCALES = [
  // radiusKm = território no mapa mundi; lots = quantos lotes (mapas locais) a vila pode abrir.
  // País e Reino não têm raio fixo: partem de 300 km e crescem reivindicando território (que precisam manter).
  // caminhos = jeitos de alcançar a escala: tantos clãs com ao menos tantas pessoas cada. Reino não é automático.
  { id:"assentamento", label:"Assentamento", rule:"1 clã solo", radiusKm:5, lots:2 },
  { id:"povoado", label:"Povoado", rule:"2 clãs", radiusKm:15, lots:4, caminhos:[[2, 1]] },
  { id:"vilarejo", label:"Vilarejo", rule:"2 clãs com mais de 3 players cada, ou 3 clãs", radiusKm:30, lots:8, caminhos:[[2, 4], [3, 1]] },
  { id:"aldeia", label:"Aldeia", rule:"3 clãs com 4 pessoas cada, ou 4 clãs", radiusKm:75, lots:16, caminhos:[[3, 4], [4, 1]] },
  { id:"aldeia-oculta", label:"Aldeia Oculta", rule:"4 clãs com 5 pessoas cada, ou +5 clãs, com prédios avançados", radiusKm:150, lots:32, caminhos:[[4, 5], [5, 1]] },
  { id:"pais", label:"País", rule:"mais de 6 clãs", radiusKm:300, lots:64, claims:true, caminhos:[[7, 1]] },
  { id:"reino", label:"Reino", rule:"domina mais da metade de outra região, além da sua", radiusKm:300, lots:128, claims:true }
];

// Escala que os membros já permitem (regras do Sr. Queiroz). Reino não é automático.
export function scaleByMembers(clanSizes) {
  const sizes = [...clanSizes];
  return VILLAGE_SCALES.findLast(({ caminhos }) => caminhos?.some(([clas, pessoas]) => sizes.filter(size => size >= pessoas).length >= clas))?.id ?? "assentamento";
}

// Quanto falta para a escala seguinte: o caminho mais adiantado, com a porcentagem e o texto do que falta.
export function proximaEscala(scaleId, clanSizes) {
  const indice = Math.max(0, VILLAGE_SCALES.findIndex(scale => scale.id === scaleId)), proxima = VILLAGE_SCALES[indice + 1];
  if (!proxima) return null;
  const sizes = [...clanSizes].sort((a, b) => b - a);
  const caminhos = (proxima.caminhos ?? []).map(([clas, pessoas]) => {
    const maiores = Array.from({ length:clas }, (_, i) => Math.min(sizes[i] ?? 0, pessoas));
    const prontos = maiores.filter(tem => tem >= pessoas).length;
    return { pct:Math.floor(100 * maiores.reduce((soma, tem) => soma + tem, 0) / (clas * pessoas)),
      texto:`${prontos} de ${clas} clãs${pessoas > 1 ? ` com ${pessoas} pessoas cada` : ""}` };
  });
  return { proxima, caminhos, pct:caminhos.length ? Math.max(...caminhos.map(({ pct }) => pct)) : null };
}
