import { constructionMaterialLabel, constructionRecipe, villageConstructionScale } from "./construcao-vila.js";
import { puppetAssembly, puppetRecipeRequest, puppetRecipes } from "./receitas-marionetes.js?v=1";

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
const ranks = ["E", "D", "C", "B", "A", "S", "SS"];
const vegetables = new Set(["cogumelo", "raiz", "fruto", "baga", "semente"]);

function ingredientSlots(recipe, phase) {
  if (recipe.kind === "puppet") return puppetAssembly(recipe).materials.map(material => ({
    item:material.id, categoria:material.category, rank_min:material.rank, qtd:material.quantity
  }));
  if (recipe.kind === "building") return constructionRecipe(recipe, recipe.fase || phase || 1).map(material => ({
    item:material.itemId, categoria:material.kind === "wood" ? "madeira" : material.kind === "mineral" ? "minerio" : undefined,
    rank_min:material.rank, qtd:material.quantity
  }));
  return (recipe.ingredientes ?? []).flatMap(slot => slot.itens ? slot.itens.map(entry => ({
    ...slot, ...(typeof entry === "string" ? { item:entry } : entry), itens:undefined
  })) : [slot]);
}

function ingredientName(value) {
  const words = tokens(value);
  const terminalRank = fold(value).match(/\b([ea])\s*$/)?.[1];
  if (terminalRank) words.push(terminalRank);
  return words.join(" ");
}

function itemNames(item) {
  return [item.nome, item.id, ...(item.aliases ?? []), ...(item.ingredientAliases ?? [])].filter(Boolean).map(ingredientName);
}

function indexIngredientNames(book) {
  for (const recipe of [...book.recipes, ...puppetRecipes]) {
    for (const slot of ingredientSlots(recipe)) {
      const id = slot.item ?? slot.novo;
      if (!id) continue;
      const item = book.resources.get(id);
      if (item) {
        if (slot.nome && slot.nome !== item.nome) (item.ingredientAliases ??= []).push(slot.nome);
      } else {
        book.resources.set(id, { id, nome:slot.nome ?? id.replaceAll("-", " "), url:recipe.url });
      }
    }
  }
  book.resources.set("pecas-de-encaixe-ryuudoin", { id:"pecas-de-encaixe-ryuudoin", nome:"Peças de encaixe Ryuudoin", tipo:"peca", url:"oficios.html#marionetes" });
}

export function buildRecipeBook(craft, gathering, trades, zones) {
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
  const areas = new Map((zones?.areas ?? []).map(area => [area.id, area.nome]));
  const book = { recipes, resources, places, areas, bands:gathering?.faixas ?? [], regions:trades?.regioes ?? {} };
  indexIngredientNames(book);
  return book;
}

function recipeTerms(recipe, book) {
  return tokens([recipe.name, ...(recipe.aliases ?? []), recipe.rank, recipe.regiao, book.regions[recipe.regiao]?.nome,
    recipe.kind === "bento" ? "bento" : "", recipe.kind === "arma" ? "arma" : "",
    recipe.kind === "armadura" ? "armadura" : "", recipe.kind === "building" ? "predio construcao" : ""].join(" "));
}

function ingredientQuestion(question) {
  const query = fold(question).trim().replace(/[?!.]+$/, "");
  const inverse = query.match(/^(?:o que (?:eu )?(?:posso |consigo )?(?:fazer|fabricar|preparar|criar|produzir) com|em quais receitas (?:posso usar|entra)|quais receitas (?:usam|aceitam)|(?:em )?que receitas (?:usam|aceitam|posso usar)|para quais receitas serve)\s+(.+)$/);
  if (inverse) return { ingredient:inverse[1], target:"", all:true };
  const use = query.match(/^(?:e\s+)?(?:(?:eu )?(?:posso|consigo|da para|pode)\s+)?(?:usar|utilizar|colocar)\s+(.+?)(?:\s+(?:como ingrediente (?:de|do|da|em|no|na)|para(?: fazer| fabricar| preparar| cozinhar| criar| produzir| montar| forjar| construir)?|pra(?: fazer| preparar)?|em|no|na)\s+(.+))?$/);
  if (use) return { ingredient:use[1], target:use[2] || "" };
  const subject = query.match(/^(.+?)\s+(?:serve de ingrediente|serve|funciona|entra|e ingrediente|pode ser usad[oa]|pode ser utilizad[oa]|da para usar|e compativel)(?:\s+(?:como ingrediente (?:de|do|da|em|no|na)|para(?: fazer| fabricar| preparar| cozinhar| criar| produzir| montar| forjar| construir)?|pra(?: fazer| preparar)?|em|no|na|de|do|da|com)\s+(.+))?$/);
  if (subject) return { ingredient:subject[1].replace(/^e\s+/, ""), target:subject[2] || "" };
  const reverse = query.match(/^(.+?)\s+(?:usa|aceita|leva|precisa de)\s+(.+)$/);
  if (reverse) return { ingredient:reverse[2], target:reverse[1], reverse:true };
  const abbreviated = query.match(/^(.+?)\s+(?:faz|fabrica|prepara|produz)\s+(.+)$/);
  if (abbreviated) return { ingredient:abbreviated[1], target:abbreviated[2], reverse:true };
  return null;
}

function findIngredient(phrase, book) {
  const explicitRank = fold(phrase).match(/\brank\s+(ss|[edcbas])\b/)?.[1]?.toUpperCase();
  const clean = explicitRank ? phrase.replace(/\brank\s+(ss|[edcbas])\b/i, "").trim() : phrase;
  const id = fold(clean).trim();
  if (book.resources.has(id) && (!explicitRank || book.resources.get(id).rank === explicitRank)) return [book.resources.get(id)];
  const name = ingredientName(clean);
  if (!name) return [];
  const items = [...book.resources.values()].filter(item => !explicitRank || item.rank === explicitRank);
  const exact = items.filter(item => itemNames(item).includes(name));
  if (exact.length) return exact;
  const words = name.split(" ");
  return items.filter(item => itemNames(item).some(label => words.every(word => label.split(" ").includes(word))));
}

function validationRecipes(target, book, focused) {
  if (!target) return focused?.recipe ? [focused.recipe] : [...book.recipes, ...puppetRecipes];
  if (focused?.recipe && /^(?:(?:n?essa|n?esta) receita|nesse (?:bento|item)|desse jeito)$/.test(target)) return [focused.recipe];
  const exactName = ingredientName(target);
  const named = book.recipes.filter(recipe => [recipe.name, ...(recipe.aliases ?? [])].some(name => ingredientName(name) === exactName));
  if (named.length) return named;
  const puppet = puppetRecipeRequest(target, focused);
  if (puppet?.kind === "recipe") return [puppet.recipe];
  if (puppet?.kind === "choices") return puppet.options;
  if (puppet?.kind === "puppet-overview") return puppetRecipes;
  const query = fold(target);
  const rank = (query.match(/\brank\s+(ss|[edcbas])\b/)?.[1] ?? query.match(/\b(?:bento|pergaminho|barra)\s+(ss|[edcbas])\b/)?.[1])?.toUpperCase();
  const singular = { bentos:"bento", pomadas:"pomada", pilulas:"pilula", venenos:"veneno", antidotos:"antidoto", pergaminhos:"pergaminho", armas:"arma", armaduras:"armadura", predios:"predio" };
  const terms = tokens(target).filter(term => term !== fold(rank) && term !== "regiao").map(term => singular[term] ?? term);
  if (!terms.length) return [];
  const matching = book.recipes.filter(recipe => (!rank || recipe.rank === rank) && terms.every(term => recipeTerms(recipe, book).includes(term)));
  const exact = matching.filter(recipe => ingredientName(recipe.name) === terms.join(" "));
  return exact.length ? exact : matching;
}

function matchIngredientSlot(item, slot, book) {
  const id = slot.item ?? slot.novo;
  if (id) return item.id === id ? "direct" : null;
  const origin = book.resources.get(item.origem);
  const protein = item.tipo === "proteina" || item.bento?.proteina === true;
  const matchesCategory = {
    proteina:protein, vegetal:vegetables.has(item.subtipo), madeira:item.tipo === "madeira", minerio:item.tipo === "minerio",
    revestimento:/^(?:pele|couro)\b/i.test(item.nome) && item.kind === "material", peca:item.tipo === "peca",
    erva:["erva-medicinal", "erva-venenosa"].includes(item.tipo),
    "erva-medicinal":item.tipo === "erva-medicinal", "erva-venenosa":item.tipo === "erva-venenosa",
    "erva-neutralizadora":item.tipo === "erva-medicinal"
  };
  if (slot.filtro) {
    const f = slot.filtro;
    if ((f.tipo && item.tipo !== f.tipo) || (f.subtipos && !f.subtipos.includes(item.subtipo)) ||
      (f.rank && item.rank !== f.rank) || (f.prefixo && !item.id.startsWith(f.prefixo))) return null;
    return "filter";
  }
  if (!matchesCategory[slot.categoria]) return null;
  const rank = slot.categoria === "proteina" ? (item.bento?.rank_max ?? origin?.bento?.rank_max ?? item.rank) : item.rank;
  if (slot.rank && rank !== slot.rank) return null;
  if (slot.rank_min && (!ranks.includes(rank) || ranks.indexOf(rank) < ranks.indexOf(slot.rank_min))) return null;
  return slot.categoria === "erva-neutralizadora" ? "neutralizer" : "category";
}

function validationAnalysis(item, recipes, book, target, phase) {
  const matches = recipes.flatMap(recipe => {
    const valid = ingredientSlots(recipe, phase).map(slot => ({ slot, match:matchIngredientSlot(item, slot, book) })).filter(result => result.match);
    return valid.length ? [{ recipe, valid, regional:recipe.regiao && (item.regiao === recipe.regiao || item.regioes?.includes(recipe.regiao)) }] : [];
  }).sort((a,b) => Number(Boolean(b.regional)) - Number(Boolean(a.regional)) || ranks.indexOf(a.recipe.rank) - ranks.indexOf(b.recipe.rank));
  const label = `${item.nome}${item.rank ? ` · Rank ${item.rank}` : ""}`;
  const sources = [[`Ingrediente: ${item.nome}`, item.url]];
  const limit = target ? 15 : 12;
  const ingredients = matches.slice(0, limit).map(({ recipe, valid }) => {
    sources.push([recipe.name, recipe.url]);
    const details = valid.map(({ slot, match }) => {
      const requirement = slot.rank_min ? `rank ${slot.rank_min} ou maior` : slot.rank ? `rank ${slot.rank}` : "";
      const role = slot.papel ?? categories[slot.categoria] ?? rankedTypes[slot.categoria] ?? slot.nome ?? "ingrediente";
      return [`${slot.qtd ?? 1}× ${role}`, requirement, match === "neutralizer" ? "confirme que neutraliza o veneno alvo" : "", slot.nota?.includes("não gasta") ? "ferramenta reutilizável" : ""].filter(Boolean).join(" · ");
    });
    const animal = item.kind === "animal" || item.kind === "peixe";
    return `${recipe.name}${recipe.rank ? ` (Rank ${recipe.rank})` : ""} — ${details.join("; ")}${animal ? " (use a carne ou o peixe comestível)" : ""}`;
  });
  const steps = [];
  if (!matches.length) {
    steps.push(target ? `O catálogo não lista esse item em ${recipes.length === 1 ? recipes[0].name : `nenhuma das ${recipes.length} receitas encontradas`}, nem como ingrediente específico nem em categoria compatível.` : "Nenhuma receita cadastrada aceita esse item pelos ingredientes ou categorias definidos.");
    const rankRequirements = [...new Set(recipes.flatMap(recipe => ingredientSlots(recipe, phase).filter(slot => {
      if (!slot.rank && !slot.rank_min) return false;
      const withoutRank = { ...slot, rank:undefined, rank_min:undefined, ...(slot.filtro ? { filtro:{ ...slot.filtro, rank:undefined } } : {}) };
      return matchIngredientSlot(item, withoutRank, book);
    }).map(slot => `${slot.papel ?? categories[slot.categoria] ?? slot.nome ?? "material"} de rank ${slot.rank_min ?? slot.rank}${slot.rank_min ? " ou maior" : ""}`)))];
    if (rankRequirements.length) steps.push(`O ingrediente tem rank ${item.rank ?? "não informado"}. A receita exige ${rankRequirements.join(" ou ")}.`);
    if (recipes.length === 1) sources.push([recipes[0].name, recipes[0].url]);
  } else {
    if (matches.some(({ valid }) => valid.some(({ match }) => match === "neutralizer"))) steps.push("Para antídotos, o rank e o tipo medicinal são compatíveis. A erva também precisa neutralizar o veneno alvo.");
    if (matches.some(({ recipe, regional, valid }) => recipe.kind === "bento" && !regional && valid.some(({ slot }) => ["vegetal", "proteina"].includes(slot.categoria)))) steps.push("A Wiki lista exemplos regionais de bentôs. Confira a origem e os bônus da proteína quando usar ingredientes de outra região.");
    if (matches.length > limit) steps.push(`Exibindo ${limit} de ${matches.length} receitas compatíveis. Informe uma receita, rank ou região para refinar.`);
  }
  const conditional = matches.length && matches.every(({ valid }) => valid.every(({ match }) => match === "neutralizer"));
  return { title:`${matches.length ? conditional ? "Compatível sob condição" : "Sim, é compatível" : "Não consta como compatível"} · ${label}`, ingredients, steps, sources };
}

function ingredientValidation(question, book, focused) {
  const request = ingredientQuestion(question);
  if (!request) return null;
  const items = findIngredient(request.ingredient, book);
  const recipes = validationRecipes(request.target, book, request.all ? null : focused);
  if (request.reverse && !recipes.length) return null;
  if (!items.length && !recipes.length) return null;
  if (!items.length) {
    if ((!request.target && !request.all) || !recipes.length) return null;
    return { kind:"ingredient-validation", analysis:{ title:"Ingrediente não localizado", steps:["Informe o nome do item como aparece na Wiki, para eu verificar a receita."], sources:[] } };
  }
  if (items.length > 1) return { kind:"ingredient-validation", analysis:{ title:"Qual ingrediente você quer verificar?", steps:items.slice(0, 8).map(item => `${item.nome}${item.rank ? ` (Rank ${item.rank})` : ""}`), sources:items.slice(0, 8).map(item => [item.nome,item.url]) } };
  if (!recipes.length) return { kind:"ingredient-validation", analysis:{ title:"Receita não localizada", steps:[`Encontrei ${items[0].nome}. Informe o nome, rank ou região da receita para eu validar.`], sources:[[items[0].nome,items[0].url]] } };
  return { kind:"ingredient-validation", recipe:recipes.length === 1 ? recipes[0] : undefined,
    analysis:validationAnalysis(items[0], recipes, book, request.target, focused?.phase) };
}

export function recipeRequest(question, book, focused) {
  if (!book) return null;
  const validation = ingredientValidation(question, book, focused);
  if (validation) return validation;
  const puppetRequest = puppetRecipeRequest(question, focused);
  if (puppetRequest) return puppetRequest;
  const query = fold(question);
  const hasRecipeIntent = recipeIntent.test(query) || howTo.test(query);
  const contextual = focused?.recipe && /^(?:(?:e|entao)\s+)?(?:onde (?:acho|encontro|consigo|pego|preparo|faco)|quais (?:os )?(?:ingredientes|materiais)|(?:os )?ingredientes|(?:os )?materiais)\s*(?:[?!.]*$|(?:disso|dessa receita|os ingredientes|esses materiais|cada ingrediente)\b)/.test(query.trim());
  if (contextual) return { kind:"recipe", ...focused };
  if (!hasRecipeIntent) return null;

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
    return recipeIntent.test(query) && !jutsuIntent.test(query) ? { kind:"unknown" } : null;
  }
  const [best, next] = candidates;
  return !next || best.score > next.score ? { kind:"recipe", recipe:best.recipe, phase }
    : { kind:"choices", options:candidates.filter(candidate => candidate.score === best.score).slice(0, 4).map(candidate => candidate.recipe), phase };
}

const rankedTypes = { madeira:"madeira", revestimento:"pele ou couro", minerio:"minério" };
const regionalExample = (book, matches) => {
  const entries = [...book.resources.values()].filter(matches);
  return entries.find(entry => entry.regioes?.includes("ventos")) ?? entries[0];
};

function materialOrigin(resource, book) {
  if (!resource) return { detail:"", sources:[] };
  const sources = [[resource.nome, resource.url]];
  const places = (resource.locais ?? []).map(id => [book.places.get(id), `craft.html#local/${encodeURIComponent(id)}`]).filter(([name]) => name).slice(0, 2);
  if (places.length) return { detail:`Coleta em ${places.map(([name]) => name).join(" ou ")}.`, sources:[...sources, ...places] };

  const parent = book.resources.get(resource.origem);
  if (parent) {
    const region = book.regions[parent.regiao]?.nome;
    return { detail:`Obtido de ${parent.nome}${region ? ` na região ${region}` : ""}${parent.habitat ? ` (${parent.habitat})` : ""}.`, sources:[...sources, [parent.nome, parent.url]] };
  }

  const inputs = resource.receita ?? resource.ingredientes;
  if (Array.isArray(inputs) && inputs.length) {
    const names = inputs.map(input => {
      const material = book.resources.get(input.item);
      if (material) sources.push([material.nome, material.url]);
      const label = material?.nome ?? rankedTypes[input.categoria] ?? input.nome ?? input.item ?? input.categoria;
      return [input.qtd && `${input.qtd}×`, label, input.rank && `de rank ${input.rank}`].filter(Boolean).join(" ");
    });
    const mineInput = inputs.find(input => input.categoria === "minerio");
    const mineExample = mineInput && regionalExample(book, entry => entry.tipo === "minerio" && entry.rank === mineInput.rank && entry.locais?.some(id => book.places.has(id)));
    const minePlace = mineExample?.locais.find(id => book.places.has(id));
    if (minePlace) sources.push([book.places.get(minePlace), `craft.html#local/${encodeURIComponent(minePlace)}`]);
    return { detail:`Fabrique cada unidade com ${names.join(" + ")}.${minePlace ? ` Exemplo de minério: ${mineExample.nome}, em ${book.places.get(minePlace)}.` : ""}`, sources };
  }

  const regions = (resource.regioes ?? []).map(region => book.regions[region]?.nome).filter(Boolean);
  const areas = [...new Set(book.bands.filter(band => resource.regioes?.includes(band.categoria) && band.ranks.includes(resource.rank)).map(band => band.area))]
    .filter(id => book.areas.has(id)).slice(0, 2).map(id => [book.areas.get(id), `craft.html#zona/${encodeURIComponent(id)}`]);
  const detail = regions.length ? `Regiões no catálogo: ${regions.join(", ")}.` : "";
  return { detail:`${detail}${areas.length ? ` Faixas de coleta compatíveis: ${areas.map(([name]) => name).join(", ")}.` : ""}`.trim(), sources:[...sources, ...areas] };
}

export function describePuppetMaterials(materials, book) {
  return materials.map(({ id, category, rank, quantity }) => {
    if (category === "peca") return { label:`${quantity}× peças de encaixe Ryuudoin`, detail:"Invocadas com o selo do clã nas condições da passiva.", sources:[] };
    const resource = id ? book.resources.get(id) : regionalExample(book, entry => entry.rank === rank && (category === "madeira"
      ? entry.tipo === "madeira" : /^(?:pele|couro)\b/i.test(entry.nome) && entry.kind === "material"));
    const label = id ? resource?.nome ?? id.replaceAll("-", " ") : `${rankedTypes[category]} de rank ${rank} ou superior`;
    const origin = materialOrigin(resource, book);
    const indexPage = category === "madeira" ? ["Catálogo de madeiras", "craft.html#itens/madeiras"]
      : category === "revestimento" ? ["Catálogo de caça", "oficios.html#caca"] : null;
    return { label:`${quantity}× ${label}`, detail:[!id && resource && `Exemplo: ${resource.nome}.`, origin.detail].filter(Boolean).join(" "), sources:indexPage && !resource ? [indexPage] : origin.sources };
  });
}

export function describePuppetRecipe(recipe, book) {
  const { materials, steps } = puppetAssembly(recipe);
  const title = `${recipe.name} · ${recipe.clan.name} · Rank ${recipe.rank}`;
  return {
    title, materialRows:describePuppetMaterials(materials, book), steps,
    sources:[["Receita na Wiki", recipe.url]]
  };
}

export function describeRecipe(recipe, book, phase) {
  if (recipe.kind === "puppet") return describePuppetRecipe(recipe, book);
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
