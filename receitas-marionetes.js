export const puppetWiki = "oficios.html#marionetes";

export const puppetClans = [
  { id:"chikamatsu", name:"Chikamatsu", rule:"Mestre das Marionetes permite fabricar o corpo do zero, dispensando a compra de um esqueleto base." },
  { id:"ryuudoin", name:"Ryuudoin", rule:"Quem vive com o clã pode invocar até 30 peças por dia com um selo, validado por post simples. O boneco de treino usa 10 peças." },
  { id:"shirogane", name:"Shirogane", rule:"O kinjutsu Marionete Espiritual liga ao corpo o espírito de Chakra de outra pessoa. A construção e o espírito selado determinam o rank final da marionete pessoal. Para NPCs, o limite é C." }
];

const ranks = ["E", "D", "C", "B", "A", "S"];
const item = (id, quantity = 1) => ({ id, quantity });
const ranked = (category, rank, quantity) => ({ category, rank, quantity });
const wood = (rank, quantity) => ranked("madeira", rank, quantity);
const hide = (rank, quantity) => ranked("revestimento", rank, quantity);
const bar = (rank, quantity) => item(`barra-${rank.toLowerCase()}`, quantity);
const scroll = rank => item(`pergaminho-em-branco-${rank.toLowerCase()}`);

const frames = {
  E:{ slots:1, materials:[wood("E", 3), bar("E", 1), hide("E", 1)] },
  D:{ slots:1, materials:[wood("D", 5), bar("D", 2), hide("E", 2)] },
  C:{ slots:2, materials:[wood("C", 8), bar("C", 3), hide("D", 2), item("papel-de-casca-antiga")] },
  B:{ slots:2, materials:[wood("B", 12), bar("B", 4), hide("C", 3), item("papel-de-chakra")] },
  A:{ slots:3, materials:[wood("A", 16), bar("A", 6), hide("B", 4), item("papel-de-raiz-viva", 2)] },
  S:{ slots:3, materials:[wood("S", 22), bar("S", 8), hide("A", 5), item("papel-primevo", 2), item("cristal-de-chakra-puro")] }
};

const modules = {
  mensageira:{ name:"Mensageira", rank:"E", materials:[wood("E", 1), item("papel-de-fibra")] },
  batedora:{ name:"Batedora", rank:"D", materials:[wood("D", 1), hide("D", 1)] },
  guardia:{ name:"Guardiã", rank:"C", materials:[bar("C", 1), hide("D", 2)] },
  contencao:{ name:"Contenção", rank:"C", materials:[bar("C", 1), hide("C", 1)] },
  transporte:{ name:"Transporte", rank:"C", materials:[wood("C", 2), bar("C", 1)] },
  seladora:{ name:"Seladora", rank:"B", materials:[item("papel-de-chakra"), item("tinta-de-chakra")] },
  garras:{ name:"Garras", rank:"D", materials:[bar("D", 1), hide("D", 1)], cost:"Garras custa o equivalente a um jutsu D." },
  explosiva:{ name:"Explosiva", rank:"D", materials:[scroll("D"), item("tinta-de-lula")], cost:"Explosiva custa o equivalente a um jutsu D." },
  fortificada:{ name:"Fortificada", rank:"D", materials:[bar("D", 2), hide("D", 1)], cost:"Fortificada custa o equivalente a um jutsu D." },
  barreira:{ name:"Barreira", rank:"C", materials:[scroll("C"), item("tinta-elemental")], cost:"Barreira custa o equivalente a um jutsu C na ativação e mais um a cada três turnos em que permanecer ativa." }
};

export const puppetFrames = ranks.map(rank => ({ rank, ...frames[rank] }));
export const puppetModules = Object.values(modules);

const chikamatsu = [
  ["Mensageira", "Leva uma mensagem ou item leve enquanto está sob controle.", ["mensageira"]],
  ["Batedora", "Observa um trajeto. O operador usa PER para acompanhar o campo.", ["batedora"]],
  ["Guardiã de Resgate", "Protege um aliado e ajuda a retirá-lo da área.", ["guardia", "transporte"]],
  ["Seladora de Contenção", "Combina tentativa de imobilização e suporte para uma fórmula que o operador já conhece.", ["seladora", "contencao"]],
  ["Guardiã de Escolta", "Pode abrir caminho, proteger ou transportar um aliado, conforme a ação usada.", ["guardia", "transporte", "batedora"]],
  ["Seladora de Defesa", "Combina proteção, contenção e suporte para uma fórmula de selamento conhecida pelo operador.", ["seladora", "guardia", "contencao"]]
];

const ryuudoin = [
  ["Boneco de Treino", "Pode servir como alvo articulado ou sinalizador.", 10],
  ["Mensageiro de Encaixe", "Leva um bilhete ou uma carga leve.", 15],
  ["Sentinela Modular", "Escolha uma configuração que bloqueia a passagem ou acompanha o grupo como batedora.", 20],
  ["Casa-armadilha", "Escolha entre um abrigo de cena com entrada protegida e um boneco de contenção.", 30],
  ["Posto de Resgate", "Escolha entre uma plataforma de evacuação e uma posição desmontável de escolta.", 40],
  ["Fortim de Encaixe", "Escolha entre um abrigo de grupo com rota de saída e uma guardiã de retirada de grande porte.", 60]
];

const shirogane = [
  ["Vigia", "Corpo espiritual simples para rondas curtas.", [], "tinta-de-carvao"],
  ["Garras", "Versão de contato ou escolta.", ["garras"], "tinta-de-lula"],
  ["Barreira", "Protege uma entrada ou um grupo.", ["barreira"], "tinta-elemental"],
  ["Fortificada", "Corpo de escolta preparado para sustentar a linha.", ["fortificada"], "tinta-de-chakra"],
  ["Sentinela de Cerco", "Combina garras e barreira conforme a Skill do operador.", ["garras", "barreira"], "tinta-dourada"],
  ["Guardiã Ancestral", "Marionete espiritual pessoal que combina Fortificada e Barreira para defender uma passagem ou cobrir uma retirada.", ["fortificada", "barreira"], "tinta-abissal"]
];

function puppetRecipe(clan, rank, name, use, extra = {}) {
  const id = `${clan.id}-${rank.toLowerCase()}${extra.variant ? `-${extra.variant}` : ""}`;
  return { id, kind:"puppet", clan, rank, name, use, url:`oficios.html#marionete/${id}`, ...extra };
}

export const puppetRecipes = [
  ...chikamatsu.map(([name, use, attachments], index) => puppetRecipe(puppetClans[0], ranks[index], name, use, { attachments })),
  ...ryuudoin.map(([name, use, pieces], index) => puppetRecipe(puppetClans[1], ranks[index], name, use, { pieces })),
  ...shirogane.flatMap(([name, use, attachments, ink], index) => [
    puppetRecipe(puppetClans[2], ranks[index], name, use, { attachments, ink }),
    ...(ranks[index] === "D" ? [puppetRecipe(puppetClans[2], "D", "Explosiva", "Corpo espiritual com uma fórmula própria para ativar a técnica Explosiva.", { attachments:["explosiva"], ink, variant:"explosiva" })] : [])
  ])
];

export function puppetAssembly(recipe) {
  const { clan, rank, use, pieces, attachments = [], ink } = recipe;
  if (pieces) {
    return {
      materials:[{ category:"peca", quantity:pieces }],
      steps:[
        clan.rule,
        ...(pieces > 30 ? [`Reserve ${pieces} peças para o projeto. Com a cota cheia, a montagem usa 30 no primeiro dia e ${pieces - 30} no segundo.`] : [`Invoque ${pieces} peças da sua cota e encaixe o conjunto.`]),
        use,
        ...(rank === "E" ? [] : ["Escolha a configuração na montagem. Em combate, reconfigurar usa uma ação do seu turno e conserva a integridade do conjunto."])
      ]
    };
  }
  const frame = frames[rank];
  const installed = attachments.map(id => modules[id]);
  const totals = new Map();
  for (const ingredient of [...frame.materials, ...(ink ? [scroll(rank), item(ink)] : []), ...installed.flatMap(module => module.materials)]) {
    const key = ingredient.id ?? `${ingredient.category}-${ingredient.rank}`;
    const previous = totals.get(key);
    totals.set(key, { ...ingredient, quantity:ingredient.quantity + (previous?.quantity ?? 0) });
  }
  return {
    materials:[...totals.values()],
    steps:[
      `Monte o corpo com madeira, juntas de metal e revestimento ${["E", "D"].includes(rank) ? "numa bancada de ofício" : "numa cena de montagem e calibração na Oficina de Ferreiro ou no Departamento de Armas Ninja"}.`,
      ...(ink ? ["Prepare o vínculo com o pergaminho e a tinta do rank do corpo, então use o kinjutsu do clã.", clan.rule] : [clan.rule]),
      ...(installed.length ? [`Instale ${installed.map(module => module.name).join(" e ")}. A montagem usa ${installed.length} de ${frame.slots} espaços para módulos.`] : ["O corpo tem um espaço para módulo."]),
      use,
      ...installed.map(module => module.cost).filter(Boolean)
    ]
  };
}

const plain = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const puppetWord = /\b(?:marionetes?|fantoches?|bonecos? de (?:encaixe|treino)|kugutsujutsu)\b/;
const craftingWord = /\b(?:mont\w*|fabric\w*|receitas?|ingredientes?|materiais|cri(?:ar|o|a|acao)|constr\w*|fazer|faco|pecas|calibr\w*)\b/;
const followup = /^(?:e |entao )?(?:onde (?:eu )?(?:acho|encontro|consigo|pego) (?:is(?:so|to)|(?:os |esses )?(?:materiais|ingredientes)|(?:o |a |as |os )?(?:madeiras?|couro|pele|barras?|pergaminhos?|tintas?|cristal|pecas)|desse modelo)|(?:quais (?:sao )?(?:os )?)?(?:materiais|ingredientes)(?: dessa (?:receita|marionete))?)$/;

export function puppetRecipeRequest(question, focused) {
  const query = plain(question);
  const clanMatch = query.match(/\b(chikamatsu|ryu{1,2}doin|shirogane)\b/)?.[0];
  const clan = puppetClans.find(entry => entry.id === (clanMatch?.startsWith("ryu") ? "ryuudoin" : clanMatch));
  const puppet = puppetWord.test(query);
  const namedRank = query.match(/\b(?:rank|nivel) (ss|[edcbas])\b/)?.[1];
  const adjacentRank = (clan || puppet) && (query.match(/\b(?:chikamatsu|ryuudoin|ryudoin|shirogane|marionete|fantoche) ([dcbas])\b/)?.[1]
    || question.match(/\b(?:[Cc]hikamatsu|[Rr]yu{1,2}doin|[Ss]hirogane|[Mm]arionete|[Ff]antoche) E\b/)?.[0].slice(-1));
  const rank = (namedRank || adjacentRank || (focused?.clan && query.match(/^[edcbas]$/)?.[0]))?.toUpperCase();
  const crafting = craftingWord.test(query);
  const explicitName = puppetRecipes.filter(recipe => {
    const name = plain(recipe.name);
    return (name.includes(" ") && ` ${query} `.includes(` ${name} `)) || (crafting && query.endsWith(` ${name}`));
  });
  if (!crafting && /\b(?:jutsus?|tecnicas?|atac\w*|ataques?|dano|contra)\b/.test(query)) return null;

  const focusedPuppet = focused?.recipe?.kind === "puppet" ? focused.recipe : null;
  if (explicitName.length === 1 && !clan && !rank) return { kind:"recipe", recipe:explicitName[0] };
  if (focusedPuppet && !clan && !rank && !explicitName.length && followup.test(query)) return { kind:"recipe", recipe:focusedPuppet };
  if (!(puppet || (clan && (crafting || rank || query === clanMatch)) || (rank && focused?.clan) || explicitName.length)) return null;

  const selectedClan = clan ?? (!puppet && focused?.clan ? focused.clan : null);
  let options = puppetRecipes.filter(recipe => (!selectedClan || recipe.clan.id === selectedClan.id) && (!rank || recipe.rank === rank));
  if (explicitName.length) options = options.filter(recipe => explicitName.includes(recipe));
  if (options.length > 1) {
    const exact = options.filter(recipe => ` ${query} `.includes(` ${plain(recipe.name)} `));
    if (exact.length === 1) options = exact;
  }
  if (options.length === 1) return { kind:"recipe", recipe:options[0] };
  if (options.length && (selectedClan || rank)) return { kind:"choices", options, clan:selectedClan };
  return { kind:"puppet-overview", unavailable:!options.length };
}
