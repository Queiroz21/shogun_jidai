import { constructionMaterialLabel, constructionRecipe, villageConstructionScale } from "./construcao-vila.js";

const fold = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const stop = new Set("a as o os um uma da das do dos de em na no para pra pro com por e eu me voce meu minha esse essa como qual quais ao que sao seria seriam quero queria saber receita receitas ingredientes materiais lista fazer faco faz cria criar crio fabrica fabricar fabrico produzir produzo producao preparo preparar montar monto construo construir forjo forjar cozinhar cozinho craft craftar rank preciso precisa monta quantos quantidade onde acho encontro consigo obter pode diga explica ai favor".split(" "));
const tokens = value => (fold(value).match(/[a-z0-9]+/g) ?? []).filter(word => !stop.has(word));
const categories = {
  proteina:"carne ou peixe comestível", vegetal:"vegetal", minerio:"minério", madeira:"madeira",
  erva:"erva", "erva-medicinal":"erva medicinal", "erva-venenosa":"erva venenosa", "erva-neutralizadora":"erva que neutralize o veneno alvo"
};
const tradesKinds = {
  bentos:"bento", armas:"arma", armaduras:"armadura", pergaminhos:"pergaminho",
  materiais_oficio:"oficio", barras:"oficio", materiais:"material", animais:"animal", peixes:"peixe"
};
const recipeIntent = /\b(?:receitas?|ingredientes?|fabrico|fabricar|preparo|preparar|monto|montar|forjo|forjar|cozinho|cozinhar|construo|construir|craftar|materiais|produzir|produzo)\b/;
const howTo = /\b(?:como\s+(?:eu\s+)?(?:faz|faco|fazer|crio|criar)|o que\s+(?:eu\s+)?preciso\s+(?:para|pra)\s+(?:fazer|criar)|quero\s+(?:fazer|criar))\b/;
const jutsuIntent = /\b(?:jutsus?|tecnicas?|chakra|bunshin|clones?)\b/;

export function buildRecipeBook(craft, gathering, trades) {
  const resources = new Map();
  const places = new Map();
  const locations = [...(craft?.locais ?? []), ...(gathering?.minas ?? []), ...(gathering?.locais_novos ?? [])];
  for (const entry of [...(gathering?.minerios ?? []), ...(craft?.itens ?? [])]) {
    resources.set(entry.id, { ...entry, url:`craft.html#item/${encodeURIComponent(entry.id)}` });
  }
  for (const place of locations) {
    places.set(place.id, place.nome);
    for (const resource of place.recursos ?? []) {
      const entry = resources.get(resource.item);
      if (entry) entry.locais = [...new Set([...(entry.locais ?? []), place.id])];
    }
  }
  for (const [list, kind] of Object.entries(tradesKinds)) {
    for (const entry of trades?.[list] ?? []) {
      resources.set(entry.id, { ...entry, kind, url:`oficios.html#${kind}/${encodeURIComponent(entry.id)}` });
    }
  }

  const recipes = [];
  for (const entry of craft?.receitas ?? []) {
    const product = resources.get(entry.produz?.item);
    if (product) recipes.push({ ...entry, name:product.nome, aliases:product.aliases, url:`craft.html#receita/${encodeURIComponent(entry.id)}` });
  }
  for (const entry of resources.values()) {
    const ingredients = entry.receita ?? entry.ingredientes;
    if (Array.isArray(ingredients) && ingredients.length) recipes.push({ ...entry, name:entry.nome, ingredientes:ingredients });
  }
  for (const building of craft?.predios ?? []) {
    recipes.push({ ...building, name:building.nome, kind:"building", url:`craft.html#predio/${encodeURIComponent(building.id)}` });
  }
  return { recipes, resources, places, regions:trades?.regioes ?? {} };
}

function recipeTerms(recipe, book) {
  return tokens([recipe.name, ...(recipe.aliases ?? []), recipe.rank, book.regions[recipe.regiao]?.nome,
    recipe.kind === "bento" ? "bento" : "", recipe.kind === "arma" ? "arma" : "",
    recipe.kind === "armadura" ? "armadura" : "", recipe.kind === "building" ? "predio construcao" : ""].join(" "));
}

export function recipeRequest(question, book, focused) {
  const query = fold(question);
  const hasRecipeIntent = recipeIntent.test(query) || howTo.test(query);
  const puppet = /\b(?:marionetes?|fantoches?|esqueleto (?:de marionete|base))\b/.test(query);
  const contextual = focused && /^(?:(?:e|entao)\s+)?(?:onde (?:acho|encontro|consigo|pego|preparo|faco)|quais (?:os )?(?:ingredientes|materiais)|(?:os )?ingredientes|(?:os )?materiais)\s*(?:[?!.]*$|(?:disso|dessa receita|os ingredientes|esses materiais|cada ingrediente)\b)/.test(query.trim());
  if (contextual) return { kind:"recipe", ...focused };
  if (!hasRecipeIntent || !book) return null;

  const phase = villageConstructionScale.reduce((current, scale, index) => {
    const label = fold(scale.name);
    return new RegExp(`\\b${label}\\b`).test(query) && label.length > (current?.length ?? 0) ? { phase:index + 1, length:label.length } : current;
  }, null)?.phase;
  const rank = (query.match(/\brank\s+(ss|[edcbas])\b/)?.[1] ?? query.match(/\b(?:barra|pergaminho|bento)\s+[^?!.]*?\b(ss|[edcbas])\s*[?!.]*$/)?.[1])?.toUpperCase();
  const phaseWords = phase ? tokens(villageConstructionScale[phase - 1].name) : [];
  const terms = [...new Set(tokens(question))].filter(term => !phaseWords.includes(term) && (term.length > 1 || /^\d+$/.test(term)) && term !== fold(rank));
  if (!terms.length) return null;
  const candidates = book.recipes.flatMap(recipe => {
    if (rank && recipe.rank !== rank) return [];
    const name = tokens(recipe.name);
    const indexed = recipeTerms(recipe, book);
    const matched = terms.filter(term => indexed.includes(term)).length;
    if (matched !== terms.length) return [];
    const exact = name.every(term => terms.includes(term));
    return [{ recipe, score:matched + (exact ? 8 : 0) }];
  }).sort((a, b) => b.score - a.score || a.recipe.name.localeCompare(b.recipe.name, "pt-BR"));
  if (!candidates.length) {
    if (puppet) return { kind:"puppet" };
    return recipeIntent.test(query) && !jutsuIntent.test(query) ? { kind:"unknown" } : null;
  }
  const [best, next] = candidates;
  return !next || best.score > next.score ? { kind:"recipe", recipe:best.recipe, phase }
    : { kind:"choices", options:candidates.filter(candidate => candidate.score === best.score).slice(0, 4).map(candidate => candidate.recipe), phase };
}

export function puppetRecipeHelp() {
  return {
    title:"Montagem de marionete",
    steps:[
      "O catálogo ainda não traz uma receita oficial com materiais e quantidades para montar uma marionete.",
      "A passiva Mestre das Marionetes do clã Chikamatsu permite criar marionetes do zero, dispensando a compra de um esqueleto base.",
      "Para montar o projeto com a mesa, informe se já tem um esqueleto, como quer articular o corpo e que mecanismo ele precisa acionar. Isso dá à mesa o necessário para definir os materiais."
    ],
    sources:[["Passiva do clã Chikamatsu", "https://github.com/Queiroz21/shogun_jidai/blob/main/tools/clas/planilha.json#L250-L257"], ["Regras de Kugutsujutsu", "https://github.com/Queiroz21/shogun_jidai/blob/main/docs/Matriz_Universal_de_Confrontos_Shogun_Jidai.md#14-kugutsujutsu--marionetes"]]
  };
}

export function describeRecipe(recipe, book, phase) {
  const ingredients = [];
  const steps = [];
  const links = new Map([[recipe.url, `Receita de ${recipe.name}`]]);
  function describeItem(id) {
    const item = book.resources.get(id);
    if (!item) return String(id).replaceAll("-", " ");
    links.set(item.url, item.nome);
    return item.nome;
  }
  function originOf(id) {
    const item = book.resources.get(id);
    if (!item) return "";
    const places = (item.locais ?? []).map(place => book.places.get(place)).filter(Boolean);
    if (places.length) return `coleta em ${places.slice(0, 3).join(", ")}`;
    if (item.origem) return `obtido de ${describeItem(item.origem)}`;
    if (item.receita || item.ingredientes) return "produzido pela própria receita";
    const regions = item.regioes?.map(region => book.regions[region]?.nome ?? region);
    return regions?.length ? `regiões indicadas no catálogo: ${regions.join(", ")}` : "";
  }
  function addIngredient(entry, defaults = {}) {
    const item = typeof entry === "string" ? { item:entry } : entry;
    const id = item.item ?? item.novo;
    const amount = item.qtd ?? defaults.qtd;
    const rank = item.rank_min ? ` de rank ${item.rank_min} ou maior` : item.rank ? ` de rank ${item.rank}` : "";
    const name = id ? describeItem(id) : categories[item.categoria] ?? item.nome ?? item.categoria;
    if (!name) return;
    const types = item.categoria === "erva" ? ["erva-medicinal", "erva-venenosa"] : [item.categoria];
    const examples = item.exemplos?.slice(0, 3).map(describeItem) ?? (!id && item.rank && item.categoria !== "erva-neutralizadora"
      ? [...book.resources.values()].filter(entry => types.includes(entry.tipo) && entry.rank === item.rank).slice(0, 2).map(entry => describeItem(entry.id)) : []);
    const details = [id && originOf(id), examples?.length && `exemplos: ${examples.join(", ")}`, item.nota].filter(Boolean);
    ingredients.push(`${amount ? `${amount}× ` : ""}${name}${rank}${details.length ? ` · ${details.join(" · ")}` : ""}`);
  }
  if (recipe.kind === "building") {
    const level = recipe.fase || phase || 1;
    steps.push(`A receita abaixo usa a fase ${villageConstructionScale[level - 1].name}.`);
    for (const material of constructionRecipe(recipe, level)) {
      if (material.itemId) addIngredient({ item:material.itemId, qtd:material.quantity });
      else ingredients.push(`${material.quantity}× ${constructionMaterialLabel(material)}`);
    }
    steps.push("Registre os materiais no estoque da vila. Líder ou vice pode salvar a construção no mapa.");
  } else {
    for (const entry of recipe.ingredientes) {
      if (entry.itens) entry.itens.forEach(item => addIngredient(item, entry));
      else addIngredient(entry);
    }
    const station = recipe.onde ?? recipe.estacao;
    if (station && !/^pendente/i.test(station)) steps.push(`Local de preparo · ${station.replace(/\.$/, "")}.`);
    if (recipe.requisito) steps.push(`Requisito · ${recipe.requisito}`);
    if (recipe.produz?.qtd) steps.push(`Rendimento · ${recipe.produz.qtd} ${recipe.produz.unidade}.`);
    if (recipe.kind === "bento" && recipe.por_viajante) steps.push("Prepare um por viajante. O bento pode ser feito na própria cena.");
    const effect = recipe.efeito ?? recipe.propriedade;
    if (effect) steps.push(`Efeito registrado · ${effect}`);
    if (recipe.status === "proposta") steps.push("Esta versão está marcada como proposta no catálogo de ofícios.");
  }
  return { title:`${recipe.name}${recipe.rank ? ` · Rank ${recipe.rank}` : ""}`, ingredients, steps, sources:[...links].slice(0, 8).map(([url, title]) => [title, url]) };
}
