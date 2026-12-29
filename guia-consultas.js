import { mod, modTec } from "./combate-calculos.js?v=revisao1";
import { fillersDoJutsu } from "./jutsu-aprendizado.js?v=molde3";

const ranks = [
  ["E", 1, 1, 1], ["D", 3, 1, 3], ["C", 8, 2, 1],
  ["B", 15, 3, 1], ["A", 25, 4, 1], ["S", 35, 4, 5]
];
const blocks = ["", "Moldar Chakra Básico", "Moldar Chakra Intermediário", "Moldar Chakra Avançado", "Mestre do Molde"];
const fold = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/[^a-z0-9]+/g, " ").trim();
const includesName = (text, name) => !!name && (" " + text + " ").includes(" " + fold(name) + " ");
const ruleLink = ["Aprendizado de Jutsus", "regras.html#aprendizado-jutsu"];

export function weeklyTrainingAnswer(text) {
  const query = fold(text);
  const subject = /\b(?:fillers?|pergaminhos? de tecnica|treinos?)\b/.test(query);
  const weekly = /\b(?:semana|semanal|semanais|domingo|segunda|reset\w*|zera\w*|vira\w*|renova\w*|reinicia\w*)\b/.test(query);
  const timing = /\b(?:quando|horario|hora|dia|limite)\b/.test(query);
  const gameWeek = /\b(?:virada semanal|(?:vira|comeca|reseta|zera|reinicia) a semana|semana do rpg|semana de jogo)\b/.test(query);
  if (!subject && !gameWeek && !(weekly && /\bpergaminhos?\b/.test(query))) return null;
  if (!weekly && !timing) return null;
  if (!subject && /\b(?:ap|mercado|mercador|doacoes|loja)\b/.test(query)) return null;
  return {
    message:"A semana termina domingo às 23h59. Na segunda-feira, as contagens zeram à meia-noite (00h00) e a nova semana começa às 00h01, no horário de Brasília. Cada ninja pode fazer até 3 fillers e escrever 1 Pergaminho de Técnica por semana. Escrever o pergaminho consome 1 dos 3 fillers. O próximo filler de treino só pode ser feito no dia seguinte ao encerramento do anterior pela ADM.",
    links:[["Virada semanal", "regras.html#virada-semanal"]]
  };
}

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
  if (creation) return answer("Criar um Jutsu tem base de 5 fillers. Para aprender uma técnica existente, confira a tabela de Moldar Chakra.");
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
  const base = ranks.map(([r]) => r).indexOf(rank) + 1;
  if (!level) return answer(requirement + "Sem desconto, cada Jutsu desse Rank pede " + base + (base === 1 ? " filler" : " fillers") + ", e Moldar Chakra reduz esse número. Para eu calcular o seu, qual é o nível do seu personagem?", true);
  if (level < requiredLevel) return answer(requirement + "Você está no nível " + level + ". Atingindo o nível mínimo, você já pode treinar.");
  const noPerk = !namedBlock && ficha?.skills && !block;
  if (!noPerk && (!block || stage < 1 || stage > 5)) {
    return answer(requirement + trainingTotals({ nivel:level }, rank) +
      " Para calcular o desconto, informe o estágio de Moldar Chakra, por exemplo Avançado 1.", true);
  }
  const limit = block ? (block - 1) * 5 + stage : 0;
  const complexity = Number(query.match(/\bcomplexidade(?: de molde)? (\d+)\b/)?.[1] ?? technique?.facts?.["Complexidade de Molde"]);
  if (complexity > 20) return answer("O limite geral de Complexidade de Molde é 20. Confira o valor na ficha da técnica.");
  if (complexity > limit) {
    const needed = blocks[Math.ceil(complexity / 5)] + " " + ((complexity - 1) % 5 + 1);
    return answer(requirement + "A Complexidade específica " + complexity + " pede " + needed + ".");
  }
  const skills = Object.fromEntries(blocks.slice(1).map((_, i) => ["moldar_chakra_" + (i + 1), i + 1 < block ? 5 : i + 1 === block ? stage : 0]));
  const context = block ? blocks[block] + " " + stage : "Sem Moldar Chakra";
  return answer("Nível " + level + " · Rank " + rank + " liberado. " + context + " · " +
    trainingTotals({ nivel:level, skills }, rank) + " Confira os requisitos específicos da técnica.");
}

const fillers = total => total + (total === 1 ? " filler" : " fillers");
function trainingTotals(ficha, rank) {
  return "Treino com o Molde atual: " + fillers(fillersDoJutsu(ficha, rank, "sozinho")) + ".";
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

const attributes = [["for", "Força", "forca"], ["agi", "Agilidade", "agilidade"], ["per", "Percepção", "percepcao"], ["con", "Constituição", "constituicao"],
  ["int", "Intelecto", "intelecto|inteligencia"], ["esp", "Espírito", "espirito"], ["ctr", "Controle", "controle"], ["pot", "Potência", "potencia"]];
const signed = value => value > 0 ? "+" + value : String(value).replace("-", "−");

// "Modificador de Percepção 20" é conta fechada: sai da escala oficial, sem passar pela IA.
export function modifierAnswer(text, ficha) {
  const query = fold(text);
  if (!/\bmodificador(?:es)?\b/.test(query) || /[+−-]\s*\d/.test(text) || /\b(?:contra|versus|vs)\b/.test(query)) return null;
  const own = ficha?.atributosBase && /\b(?:meus?|minhas?|tenho)\b/.test(query);
  const found = attributes.map(([id, name, long]) => {
    const names = "(?:" + long + (id === "per" || id === "for" || id === "con" ? "|" + id + "(?= (?:de )?\\d)" : "|" + id) + ")";
    const value = query.match(new RegExp("\\b" + names + "(?: (?:de|em|com|e|igual|a)){0,2} (\\d{1,4})\\b"))?.[1]
      ?? query.match(new RegExp("\\b(\\d{1,4})(?: pontos)?(?: (?:de|em))? " + names + "\\b"))?.[1]
      ?? (own && new RegExp("\\b" + names + "\\b").test(query) ? ficha.atributosBase[id] : undefined);
    return value === undefined ? null : [id, name, Number(value)];
  }).filter(Boolean);
  const { per, agi } = ficha?.atributosBase ?? {};
  const tec = query.match(/\btec(?: (?:de|em|com|e|igual|a)){0,2} (\d{1,4})\b/)?.[1] ?? query.match(/\b(\d{1,4})(?: pontos)?(?: (?:de|em))? tec\b/)?.[1]
    ?? (own && /\btec\b/.test(query) ? (Number(per) || 0) + (Number(agi) || 0) : undefined);
  if (!found.length && tec === undefined) return null;
  const lines = found.map(([, name, value]) => name + " " + value + " dá modificador " + signed(mod(value)) + ".");
  if (tec !== undefined) lines.push("TEC " + tec + " dá modificador " + signed(modTec(Number(tec))) + ", pela escala própria de TEC.");
  const links = [["Escala de modificadores", "regras.html#escala"]];
  const perception = found.find(([id]) => id === "per");
  if (perception && /\b(?:rastros?|rastre\w*|faro|olfato|audicao|visao|tato|paladar|sentidos?|sensor\w*|caca\w*|skills?|habilidades?|perks?)\b/.test(query)) {
    const base = mod(perception[2]);
    lines.push("Um sentido aguçado (olfato, audição, visão, tato ou paladar) soma +1 a partir do estágio 3 e chega a +2 no total com a maestria no estágio 5. Vale só para aquele sentido: "
      + signed(base + 1) + " ou " + signed(base + 2) + " nesse caso.");
    links.push(["Sentidos físicos", "caca-sensoriamento.html#sentidos"]);
  }
  return { message:lines.join("\n"), links };
}

// Palavras que pedem a própria ficha do clã. Sobrando outras, a pergunta é sobre outro assunto e só cita o clã.
const clanWords = new Set(("a as o os e de da das do dos em na no nas nos um uma pra para por com que qual quais quem como onde me se eh ser sao tem ter meu minha seu sua "
  + "cla clas subcla subclas familia linhagem passiva passivas efeito efeitos bonus arvore historia origem estilo combate luta lutam regiao fica ficam vive vivem mora moram base "
  + "funciona funcionam faz fazem fale fala falar sobre explica explique mostra mostre conta conte diz diga saber quero queria pode favor oi ola info informacao informacoes resumo "
  + "vantagem vantagens poder poderes especial especialidade elemento elementos ninja ninjas membro membros diferenca entre melhor").split(" "));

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
  const names = new Set(found.flatMap(c => [fold(c.id), fold(c.id).replace(/(.)\1/g, "$1")]).flatMap(name => name.split(" ")));
  const answered = subclan || found.some(c => lore?.faq?.[c.id]?.some(([q]) => includesName(query, q)));
  const open = !answered && query.split(" ").filter(word => !names.has(word) && !clanWords.has(word)).length > 0;
  return { message:descriptions.join("\n\n"), links, open };
}

// "Como faço uma expedição?" não pode cair nas receitas do Bento de Expedição.
export function expeditionAnswer(question) {
  const query = String(question ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  if (!/\bexpedic(?:ao|oes)\b/.test(query) || /\b(?:bentos?|receitas?|ingredientes?)\b/.test(query)) return null;
  if (!/\b(?:como|o que (?:e|sao)|que e|explic\w+|xp|primeira|passo|dicas?|guia|regras?|quantas?|limites?|semana\w*)\b/.test(query)) return null;
  return {
    message:"Expedição é sair para caçar, pescar, coletar ou reconhecer um local.\n1. Escolha o alvo e confira o rank e a região.\n2. Trace a rota no mapa e veja se ela exige bento.\n3. Jogue a cena.\n4. Envie o link em Solicitar XP.\nXP por rank: E 300, D 500, C 750, B 1.000, A 2.000 e S 3.000. Falhar rende metade.\nLimite: 4 por semana sozinho, sem limite em grupo com 2 ou mais jogadores escrevendo.",
    links:[["Passo a passo", "exploracao.html#expedicoes"], ["Dicas para ser aprovada", "exploracao.html#dicas-de-expedicao"]]
  };
}
