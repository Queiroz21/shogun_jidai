const ranks = [
  ["E", 1, 1, 1], ["D", 3, 1, 3], ["C", 8, 2, 1],
  ["B", 15, 3, 1], ["A", 25, 4, 1], ["S", 35, 4, 5]
];
const blocks = ["", "Moldar Chakra Básico", "Moldar Chakra Intermediário", "Moldar Chakra Avançado", "Mestre do Molde"];
const fold = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, " ").trim();
const includesName = (text, name) => !!name && (" " + text + " ").includes(" " + fold(name) + " ");
const ruleLink = ["Aprendizado de Jutsus", "regras.html#aprendizado-jutsu"];

export function trainingQuestion(text) {
  const query = fold(text);
  return /\bfillers?\b/.test(query) || /\b(?:aprender|aprendo|aprendizado|treinar|treino|liberar)\b/.test(query)
    && /\b(?:rank|jutsus?|molde|moldar|tecnicas?)\b/.test(query);
}

export function trainingAnswer(text, ficha, technique) {
  const query = fold(text);
  const creation = /\b(?:criar|criacao|inventar|invento|invencao)\b/.test(query);
  const rank = (query.match(/\b(?:rank|ranque|jutsu|tecnica) ([edcbas])\b/)?.[1] ?? technique?.rank)?.toUpperCase();
  const target = ranks.findIndex(row => row[0] === rank);
  const answer = (message, needsDetails = false) => ({ message, needsDetails, links:[ruleLink] });
  if (creation) return answer("Criar um Jutsu tem base de 5 fillers. Para aprender um Jutsu existente, cada filler ensina uma técnica. Confira a regra de criação na Wiki.");
  if (target < 0) return answer("Qual é o rank do Jutsu (E a S)? Para calcular o treino, diga também seu nível e o estágio da Perk de Moldar Chakra. Exemplo: nível 11, Básico 3, rank C.", true);
  const [, requiredLevel] = ranks[target];
  const level = Number(query.match(/\b(?:nivel|lvl|lv|level|nv) ?(\d+)\b/)?.[1] ?? ficha?.nivel);
  const perk = query.match(/\b(basico|intermediario|avancado|mestre)(?: do molde)?(?: (?:estagio|nivel|lvl|lv|nv))? ?(\d+)\b/);
  const namedBlock = query.match(/\b(basico|intermediario|avancado|mestre)\b/);
  let block = 0;
  let stage = 0;
  if (perk) {
    block = ["", "basico", "intermediario", "avancado", "mestre"].indexOf(perk[1]);
    stage = Number(perk[2]);
  } else if (!namedBlock && ficha?.skills) {
    for (let i = 1; i <= 4; i++) {
      const owned = ficha.skills["moldar_chakra_" + i];
      const value = Number(owned?.level ?? owned);
      if (value > 0) { block = i; stage = value; }
    }
  }
  const requirement = "O nível " + requiredLevel + " libera o Rank " + rank + ". ";
  const base = target + 1;
  if (!level) return answer(requirement + "Qual é o nível do seu personagem?", true);
  if (level < requiredLevel) return answer(requirement + "Você está no nível " + level + ". Atingindo o nível mínimo, consulte os descontos de Moldar Chakra.");
  const noPerk = !namedBlock && ficha?.skills && !block;
  if (!noPerk && (!block || stage < 1 || stage > 5)) {
    return answer(requirement + "O treino base leva " + base + (base === 1 ? " filler. " : " fillers. ") +
      "Para calcular o desconto, informe o estágio de Moldar Chakra, por exemplo Básico 3.", true);
  }
  const limit = block ? (block - 1) * 5 + stage : 0;
  const complexity = Number(query.match(/\bcomplexidade(?: de molde)? (\d+)\b/)?.[1] ?? technique?.facts?.["Complexidade de Molde"]);
  if (complexity > 20) return answer("O limite geral de Complexidade de Molde é 20. Confira o valor na ficha da técnica.");
  if (complexity > limit) {
    const needed = blocks[Math.ceil(complexity / 5)] + " " + ((complexity - 1) % 5 + 1);
    return answer(requirement + "A Complexidade específica " + complexity + " pede " + needed + ".");
  }
  const discounts = ranks.slice(1, target + 1).filter(([, minLevel, minBlock, minStage]) =>
    level >= minLevel && limit >= (minBlock - 1) * 5 + minStage).length;
  const total = base - discounts;
  const context = block ? blocks[block] + " " + stage : "Sem desconto de Molde";
  return answer("Nível " + level + " · Rank " + rank + " liberado. " + context + " · " +
    (discounts ? base + " fillers de base − " + discounts + " de desconto = " : "Treino base de ") +
    total + (total === 1 ? " filler. " : " fillers. ") + "Confira os requisitos específicos da técnica.");
}

function areaNames(area) {
  const name = fold(area.nome);
  const short = name.split(" ")[0];
  return [name, short, ...(area.categoria === "errante" ? [short + " dos errantes"] : [])];
}

export function areaQuery(text, zones, animals) {
  const query = fold(text);
  const areas = zones?.areas ?? [];
  const matches = areas.filter(area => areaNames(area).some(name => includesName(query, name)));
  const hunting = /\b(?:caca|cacas|cacar|cacada|animais|animal|presas?|bichos?|fauna|cacando)\b/.test(query);
  if (!matches.length || (!hunting && !/\b(?:regiao|territorio|zona|errantes?|savana)\b/.test(query) && !matches.some(a => includesName(query, a.nome)))) return null;
  if (matches.length > 1) return { message:"Qual território você quer consultar?", links:matches.map(a => [a.nome, "craft.html#zona/" + a.id]) };
  const area = matches[0];
  const links = [[area.nome, "craft.html#zona/" + area.id]];
  if (!hunting) return { message:area.nome + " · " + area.descricao, links };
  const rank = query.match(/\brank ([edcbas])\b/)?.[1]?.toUpperCase();
  const list = (animals ?? []).filter(a => (!rank || a.rank === rank) && (a.areas?.length ? a.areas.includes(area.id)
    : a.regiao === area.categoria && !a.neve && !a.errante));
  if (!list.length) return { message:"Não encontrei presas " + (rank ? "de rank " + rank + " " : "") + "no catálogo de " + area.nome + ".", links };
  const regional = list.some(a => !a.areas?.length);
  return {
    message:area.nome + " · " + list.length + " presas " + (regional ? "no catálogo da região. Confira o habitat de cada animal." : "catalogadas neste território.") +
      "\n" + list.map(a => a.rank + " · " + a.nome).join("\n"),
    links:[...links, ["Caça e pesca", "oficios.html#caca"]]
  };
}

export function clanQuery(text, clans, lore) {
  const query = fold(text);
  const subclan = /\bsub ?clas?\b/.test(query);
  const found = (clans?.clas ?? []).filter(c => includesName(query, c.id) || includesName(query, fold(c.id).replace(/(.)\1/g, "$1")));
  if (!found.length) {
    if (!subclan && !/\bclas?\b/.test(query)) return null;
    if (/\b(?:caca|savana|jutsu|tecnica|invocacao)\b/.test(query)) return null;
    const faq = lore?.perguntas?.find(item => includesName(query, item.p));
    return { message:faq?.r ?? (subclan ? "Qual subclã ou linhagem você quer consultar? A Wiki organiza os dados por clã. Posso buscar a informação no clã de origem." : "Qual clã você quer consultar? Posso mostrar a passiva, a região, a história e o estilo de combate."), links:[["Clãs na Wiki", "clas.html"]] };
  }
  if (!subclan && /\b(?:jutsus?|tecnicas?|dano|contra|ataque|selos?)\b/.test(query) && !/\b(?:passiva|historia|origem|bonus)\b/.test(query)) return null;
  const links = found.map(c => [c.id, "clas.html#" + fold(c.id).replace(/ /g, "-")]);
  const descriptions = found.map(c => {
    const history = lore?.clas?.[c.id];
    const style = lore?.estilo?.[c.id];
    const faq = lore?.faq?.[c.id]?.find(([q]) => includesName(query, q));
    const summary = [c.id + " · " + c.regiao, c.passiva, c.efeito, c.bonus_arvore].filter(Boolean).join("\n");
    if (faq) return faq[1];
    if (subclan) return "A Wiki de " + c.id + " não lista subclãs separados. " + (history || summary);
    if (/\b(?:historia|origem)\b/.test(query) && history) return history;
    if (/\b(?:estilo|combate)\b/.test(query) && style) return style;
    return summary;
  });
  return { message:descriptions.join("\n\n"), links };
}
