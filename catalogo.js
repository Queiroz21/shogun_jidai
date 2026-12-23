import { puppetRecipes } from "./receitas-marionetes.js?v=1";

const fold = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const link = (page, type, id) => `${page}.html#${type}/${encodeURIComponent(id)}`;
const craftTypes = {
  minerio:"Minério", madeira:"Madeira", "erva-medicinal":"Erva medicinal", "erva-venenosa":"Erva venenosa",
  erva:"Erva", recurso:"Recurso natural", insumo:"Insumo", consumivel:"Consumível"
};
const tradesTypes = [
  ["materiais", "material", "Materiais", "Material de caça ou pesca"],
  ["materiais_oficio", "oficio", "Materiais", "Material de ofício"],
  ["barras", "oficio", "Materiais", "Barra de metal"],
  ["animais", "animal", "Caça e pesca", "Animal de caça"],
  ["peixes", "peixe", "Caça e pesca", "Peixe"],
  ["bentos", "bento", "Bentos", "Bento"],
  ["armas", "arma", "Armas", "Arma"],
  ["armaduras", "armadura", "Armaduras", "Armadura"],
  ["pergaminhos", "pergaminho", "Pergaminhos", "Pergaminho"]
];

export function buildCatalogIndex(craft, trades, gathering, zones) {
  const regions = new Map(zones.categorias.map(region => [region.id, region.nome]));
  const areaNames = new Map(zones.areas.map(area => [area.id, area.nome]));
  const entries = new Map();
  const recipesByProduct = new Map(craft.receitas.map(recipe => [recipe.produz.item, recipe]));
  const items = new Map([...gathering.minerios, ...craft.itens].map(item => [item.id, { ...item, regioes:[...(item.regioes ?? [])] }]));
  const places = [...craft.locais, ...gathering.minas, ...gathering.locais_novos];
  for (const place of places) {
    const region = place.regiao ?? place.categoria;
    for (const resource of place.recursos ?? []) {
      const item = items.get(resource.item);
      if (item && regions.has(region) && !item.regioes.includes(region)) item.regioes.push(region);
    }
  }
  function add(entry, { group, type, url, recipeUrl, name = entry.nome }) {
    const regionIds = [...new Set(entry.regioes ?? [entry.regiao ?? entry.categoria].filter(id => regions.has(id)))];
    const regionNames = regionIds.map(id => regions.get(id) ?? id);
    const areas = (entry.areas ?? [entry.area].filter(Boolean)).map(id => areaNames.get(id) ?? id);
    const meta = [type, entry.rank && `Rank ${entry.rank}`, ...regionNames].filter(Boolean);
    entries.set(url, { name, group, rank:entry.rank ?? "", regions:regionIds, url, recipeUrl,
      meta:meta.join(" · "), search:fold([name, entry.id, ...(entry.aliases ?? []), entry.nome_planilha, type, group, ...regionNames, ...areas, entry.clan?.name].filter(Boolean).join(" ")) });
  }

  for (const item of items.values()) {
    const url = link("craft", "item", item.id);
    const recipe = recipesByProduct.get(item.id);
    add(item, { group:item.tipo === "consumivel" ? "Consumíveis" : "Materiais", type:craftTypes[item.tipo] ?? item.tipo, url,
      recipeUrl:recipe ? link("craft", "receita", recipe.id) : item.ingredientes?.length ? url : null });
  }
  for (const [key, kind, group, type] of tradesTypes) {
    for (const item of trades[key]) {
      const url = link("oficios", kind, item.id);
      add(item, { group, type, url, recipeUrl:Array.isArray(item.receita ?? item.ingredientes) && (item.receita ?? item.ingredientes).length ? url : null });
    }
  }
  for (const recipe of puppetRecipes) add(recipe, { group:"Marionetes", type:`Marionete · ${recipe.clan.name}`, name:recipe.name, url:recipe.url, recipeUrl:recipe.url });
  for (const place of places) add(place, { group:"Lugares de coleta", type:place.tipo, url:link("craft", "local", place.id) });
  for (const building of craft.predios) {
    const url = link("craft", "predio", building.id);
    add(building, { group:"Construções", type:building.fase ? `Construção · fase ${building.fase}` : "Construção", url, recipeUrl:url });
  }
  return { entries:[...entries.values()].sort((a,b) => a.name.localeCompare(b.name, "pt-BR")), regions };
}

export function filterCatalog(entries, { query = "", category = "", rank = "", region = "", recipesOnly = false } = {}) {
  const terms = fold(query).split(" ").filter(Boolean);
  return entries.filter(entry => (!category || entry.group === category) && (!rank || entry.rank === rank) && (!region || entry.regions.includes(region)) && (!recipesOnly || entry.recipeUrl) && terms.every(term => entry.search.includes(term)));
}

async function mountCatalog() {
  const status = document.getElementById("catalog-status");
  const results = document.getElementById("catalog-results");
  const search = document.getElementById("catalog-search");
  const category = document.getElementById("catalog-category");
  const rank = document.getElementById("catalog-rank");
  const region = document.getElementById("catalog-region");
  const recipes = document.getElementById("catalog-recipes");
  const more = document.getElementById("catalog-more");
  const load = async name => {
    const response = await fetch(`data/${name}.json?v=menu-central1`);
    if (!response.ok) throw new Error(name);
    return response.json();
  };
  try {
    const { entries, regions } = buildCatalogIndex(...await Promise.all(["craft", "oficios", "coleta-mundo", "zonas-mundo"].map(load)));
    for (const value of [...new Set(entries.map(entry => entry.group))].sort((a,b) => a.localeCompare(b,"pt-BR"))) category.add(new Option(value,value));
    for (const [id, name] of regions) region.add(new Option(name,id));
    let limit = 48;
    function render(reset = true) {
      if (reset) limit = 48;
      const matches = filterCatalog(entries, { query:search.value, category:category.value, rank:rank.value, region:region.value, recipesOnly:recipes.checked });
      const rows = matches.slice(0,limit).map(entry => {
        const card = document.createElement("article");
        card.className = "catalog-entry";
        const body = document.createElement("div");
        const name = document.createElement("a");
        name.href = entry.url;
        const title = document.createElement("strong");
        title.textContent = entry.name;
        name.append(title);
        const meta = document.createElement("small");
        meta.textContent = [entry.meta, entry.recipeUrl === entry.url ? "Receita disponível" : ""].filter(Boolean).join(" · ");
        body.append(name,meta);
        card.append(body);
        if (entry.recipeUrl && entry.recipeUrl !== entry.url) {
          const recipe = document.createElement("a");
          recipe.href = entry.recipeUrl;
          recipe.className = "recipe-link";
          recipe.textContent = "Receita";
          card.append(recipe);
        }
        return card;
      });
      results.replaceChildren(...rows);
      status.textContent = matches.length ? `${Math.min(limit,matches.length)} de ${matches.length} resultados` : "Nenhum resultado com esses filtros.";
      more.hidden = limit >= matches.length;
    }
    [search,category,rank,region,recipes].forEach(field => field.addEventListener("input", () => render()));
    document.getElementById("catalog-form").addEventListener("submit", event => { event.preventDefault(); render(); });
    more.addEventListener("click", () => { limit += 48; render(false); });
    render();
  } catch (error) {
    console.error("Falha ao consultar catálogo", error);
    status.textContent = "Não foi possível carregar o catálogo. Atualize a página para tentar novamente.";
  }
}

if (typeof document !== "undefined") mountCatalog();
