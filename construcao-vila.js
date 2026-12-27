const ranks = ["E", "D", "C", "B", "A", "S", "SS"];

export const villageConstructionScale = [
  { name:"Assentamento", wood:8, mineral:0, supply:4, woodRank:"E", mineralRank:"E" },
  { name:"Povoado", wood:55, mineral:30, supply:20, woodRank:"E", mineralRank:"D" },
  { name:"Vilarejo", wood:95, mineral:55, supply:35, woodRank:"D", mineralRank:"D" },
  { name:"Aldeia", wood:150, mineral:90, supply:55, woodRank:"D", mineralRank:"C" },
  { name:"Aldeia Oculta", wood:230, mineral:145, supply:80, woodRank:"C", mineralRank:"B" },
  { name:"País", wood:340, mineral:220, supply:115, woodRank:"B", mineralRank:"A" },
  { name:"Reino", wood:470, mineral:320, supply:160, woodRank:"A", mineralRank:"A" }
];

const supplies = [
  [/hospital|saúde|regenera|cirurgia|m[eé]dic|reabilita/, "folha-clara", "Folha Clara"],
  [/arquivo|conselho|biblioteca|pergaminh|fuinjutsu|fūinjutsu|criptograf|selo/, "papel-de-fibra", "Papel de Fibra"],
  [/ferreiro|arma|port[oõ]es|muro|quartel|anbu|alarme/, "carvao-metal", "Carvão-Metal"]
];

export function constructionRecipe(building, phase) {
  const tier = villageConstructionScale[phase - 1];
  const [, itemId, supply] = phase > 1 && supplies.find(([pattern]) => pattern.test(building.id)) || [null, "argila", "Argila"];
  // Melhoria custa 65% de um prédio novo da fase. O Prédio do Líder virar Prédio do Kage é evolução, com custo baixo (30%).
  const multiplier = building.id === "predio-do-kage" ? .3 : building.nivel > 1 ? .65 : 1;
  const quantity = value => Math.ceil(value * multiplier / 5) * 5;
  return [
    { kind:"wood", rank:tier.woodRank, quantity:phase === 1 ? tier.wood : quantity(tier.wood) },
    { kind:"mineral", rank:tier.mineralRank, quantity:quantity(tier.mineral) },
    { kind:"supply", itemId, name:supply, quantity:phase === 1 ? tier.supply : quantity(tier.supply) }
  ].filter(entry => entry.quantity > 0);
}

// O item entra em alguma linha da receita da obra?
export function usefulForConstruction(requirements, item) {
  return requirements.some(entry => entry.kind === "supply" ? entry.itemId === item?.id
    : item?.tipo === (entry.kind === "wood" ? "madeira" : "minerio") && ranks.indexOf(item.rank) >= ranks.indexOf(entry.rank));
}

export function constructionMaterialLabel(entry) {
  if (entry.kind === "supply") return entry.name;
  const name = entry.kind === "wood" ? "Madeira" : "Minério";
  return `${name} de rank ${entry.rank} ou maior`;
}

export function newConstructionPieces(before, after) {
  const existing = new Map();
  for (const { type } of before) existing.set(type, (existing.get(type) ?? 0) + 1);
  return after.filter(({ type }) => {
    const count = existing.get(type) ?? 0;
    if (count > 0) existing.set(type, count - 1);
    return count === 0 && type.startsWith("v:");
  });
}

export function planConstruction(requirements, balances, catalog, mokuton) {
  const left = new Map(balances.map(({ id, quantity }) => [id, quantity]));
  const debits = new Map();
  const ordered = [...requirements].sort((a, b) => ranks.indexOf(b.rank) - ranks.indexOf(a.rank));
  ordered.sort((a, b) => Number(b.kind === "supply") - Number(a.kind === "supply"));
  for (const entry of ordered) {
    if (mokuton && entry.kind === "wood") continue;
    const type = entry.kind === "wood" ? "madeira" : "minerio";
    const candidates = entry.kind === "supply" ? [entry.itemId] : [...left.keys()].filter(id => {
      const item = catalog.get(id);
      return item?.tipo === type && ranks.indexOf(item.rank) >= ranks.indexOf(entry.rank);
    }).sort((a, b) => ranks.indexOf(catalog.get(a).rank) - ranks.indexOf(catalog.get(b).rank) || left.get(b) - left.get(a));
    let remaining = entry.quantity;
    for (const id of candidates) {
      const take = Math.min(left.get(id) ?? 0, remaining);
      if (take <= 0) continue;
      left.set(id, left.get(id) - take);
      debits.set(id, (debits.get(id) ?? 0) + take);
      remaining -= take;
      if (remaining === 0) break;
    }
    if (remaining > 0) throw new Error(`Faltam ${remaining} un. de ${constructionMaterialLabel(entry)} no estoque da vila.`);
  }
  return debits;
}
