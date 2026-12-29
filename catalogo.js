import { puppetRecipes } from "./receitas-marionetes.js?v=1";
import { buildRecipeBook, describeRecipe } from "./guia-receitas.js?v=validacao2";
import { COLLECT_KINDS, itemAreas, regionPoints } from "./coleta-regioes.js?v=4";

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
  for (const item of items.values()) {
    if (["recurso","madeira","erva-medicinal","erva-venenosa","erva","minerio"].includes(item.tipo)) item.areas = itemAreas(item,gathering.faixas);
  }
  function add(entry, { group, type, url, recipeUrl, picture = "", name = entry.nome }) {
    const regionIds = [...new Set(entry.regioes ?? [entry.regiao ?? entry.categoria].filter(id => regions.has(id)))];
    const regionNames = regionIds.map(id => regions.get(id) ?? id);
    const areas = (entry.areas ?? [entry.area].filter(Boolean)).map(id => areaNames.get(id) ?? id);
    const meta = [type, entry.rank && `Rank ${entry.rank}`, ...regionNames].filter(Boolean);
    entries.set(url, { name, group, rank:entry.rank ?? "", regions:regionIds, url, recipeUrl, picture, source:entry,
      meta:meta.join(" · "), search:fold([name, entry.id, ...(entry.aliases ?? []), entry.nome_planilha, type, group, ...regionNames, ...areas, entry.clan?.name].filter(Boolean).join(" ")) });
  }

  for (const item of items.values()) {
    const url = link("craft", "item", item.id);
    const recipe = recipesByProduct.get(item.id);
    add(item, { group:item.tipo === "consumivel" ? "Consumíveis" : "Materiais", type:craftTypes[item.tipo] ?? item.tipo, url, picture:item.loja?.icone || `assets/itens/${item.id}.png`,
      recipeUrl:recipe ? link("craft", "receita", recipe.id) : item.ingredientes?.length ? url : null });
  }
  // Mesma imagem da página do item em oficios.js: bicho usa o tile do mapa; material sem desenho usa o do bicho de onde vem.
  const animals = new Map([...trades.animais, ...trades.peixes].map(animal => [animal.id, animal]));
  const pictureOf = (item, kind) => item.sprite ? `assets/itens/${item.sprite}.png` : item.tile ? `assets/oficios/tiles/${item.tile}.png`
    : kind === "armadura" ? `assets/itens/armadura-${item.id}.png` : animals.has(item.origem) ? pictureOf(animals.get(item.origem)) : `assets/itens/${item.id}.png`;
  for (const [key, kind, group, type] of tradesTypes) {
    for (const item of trades[key]) {
      const url = link("oficios", kind, item.id);
      add(item, { group, type, url, picture:pictureOf(item, kind), recipeUrl:Array.isArray(item.receita ?? item.ingredientes) && (item.receita ?? item.ingredientes).length ? url : null });
    }
  }
  for (const recipe of puppetRecipes) add(recipe, { group:"Marionetes", type:`Marionete · ${recipe.clan.name}`, name:recipe.name, url:recipe.url, recipeUrl:recipe.url });
  for (const place of places) add(place, { group:"Lugares de coleta", type:place.tipo, url:link("craft", "local", place.id) });
  for (const point of regionPoints(zones.areas,[...items.values()],gathering.faixas)) {
    add(point, { group:"Lugares de coleta", type:COLLECT_KINDS[point.kind].label, url:`${link("craft","zona",point.area)}/${point.kind}` });
  }
  for (const area of zones.areas) add(area, { group:"Regiões", type:"Região", url:link("craft", "zona", area.id) });
  for (const building of craft.predios) {
    const url = link("craft", "predio", building.id);
    add(building, { group:"Construções", type:building.fase ? `Construção · fase ${building.fase}` : "Construção", url, picture:`assets/predios/${building.id}-vermelho.png`, recipeUrl:url });
  }
  return { entries:[...entries.values()].sort((a,b) => a.name.localeCompare(b.name, "pt-BR")), regions };
}

const viewGroups = {
  coleta:["Lugares de coleta", "Regiões"], construcoes:["Construções"], "caca-pesca":["Caça e pesca"]
};
const separateViews = new Set(Object.values(viewGroups).flat());

export function filterCatalog(entries, { query = "", category = "", rank = "", region = "", recipesOnly = false, view = "" } = {}) {
  const terms = fold(query).split(" ").filter(Boolean);
  return entries.filter(entry => {
    const inView = view === "receitas" ? Boolean(entry.recipeUrl) : view === "itens" ? !separateViews.has(entry.group) : !viewGroups[view] || viewGroups[view].includes(entry.group);
    return inView && (!category || entry.group === category) && (!rank || entry.rank === rank) && (!region || entry.regions.includes(region)) && (!recipesOnly || entry.recipeUrl) && terms.every(term => entry.search.includes(term));
  });
}

function renderCatalogDetail(container, entry, recipe, book) {
  const fragment = document.createDocumentFragment();
  const paragraph = value => {
    const p = document.createElement("p");
    p.textContent = value;
    fragment.append(p);
  };
  const section = (title, values, list = false) => {
    if (!values.length) return;
    const h = document.createElement("h3");
    h.textContent = title;
    fragment.append(h);
    if (!list) { values.forEach(paragraph); return; }
    const ul = document.createElement("ul");
    for (const value of values) {
      const li = document.createElement("li");
      li.textContent = value;
      ul.append(li);
    }
    fragment.append(ul);
  };
  const title = document.createElement("h2");
  title.id = "catalog-detail-title";
  title.textContent = entry.name;
  fragment.append(title);
  paragraph(entry.meta);
  const item = entry.source;
  const info = [["Descrição",item.descricao], ["Uso",item.funcao ?? item.uso ?? item.use], ["Alcance",item.alcance], ["Propriedade",item.propriedade ?? item.efeito], ["Bônus regional",item.bonus_regiao], ["Bioma",item.habitat ?? item.bioma], ["Comportamento",item.comportamento], ["Recursos",typeof item.recursos === "string" ? item.recursos : null], ["Dano do golpe comum",item.dano_base], ["Bônus em técnica",item.bonus_tecnica && `+${item.bonus_tecnica}`], ["Atributo do dano",item.atributo_dano], ["Tipo de golpe",item.tipo_golpe], ["DEF",item.def], ["Duração",item.duracao_dias && `${item.duracao_dias} dia(s)`], ["Validade",item.validade_dias && `${item.validade_dias} dia(s)`]]
    .filter(([,value]) => value !== undefined && value !== null && value !== "").map(([label,value]) => `${label}: ${value}`);
  section("Informações", info);
  if (Array.isArray(item.recursos) && item.recursos.length) section("Recursos neste lugar", item.recursos.map(resource => {
    const id = typeof resource === "string" ? resource : resource.item;
    return book.resources.get(id)?.nome || id;
  }).filter(Boolean), true);
  if (Array.isArray(item.materiais) && item.materiais.length) section("Materiais obtidos", item.materiais.map(id => book.resources.get(id)?.nome || id), true);
  const links = new Map([[entry.url,"Ver detalhes completos na Wiki"]]);
  if (recipe) {
    const details = describeRecipe(recipe, book);
    section("Ingredientes e materiais", details.ingredients ?? details.materialRows?.map(row => [row.label,row.detail].filter(Boolean).join(" · ")) ?? [], true);
    section("Preparo e requisitos", details.steps ?? [], true);
    for (const [label, url] of details.sources ?? []) if (!links.has(url)) links.set(url,label);
    for (const row of details.materialRows ?? []) for (const [label,url] of row.sources ?? []) if (!links.has(url)) links.set(url,label);
  }
  if (entry.recipeUrl && entry.recipeUrl !== entry.url) links.set(entry.recipeUrl,"Ver receita completa na Wiki");
  if (entry.group === "Bentos") links.set("oficios.html#bentos","Regras de uso dos bentôs");
  const references = document.createElement("div");
  references.className = "catalog-detail-links";
  for (const [url,label] of links) {
    const a = document.createElement("a");
    a.href = url;
    a.textContent = label;
    references.append(a);
  }
  fragment.append(references);
  container.replaceChildren(fragment);
}

async function mountCatalog() {
  const status = document.getElementById("catalog-status");
  const results = document.getElementById("catalog-results");
  const search = document.getElementById("catalog-search");
  const category = document.getElementById("catalog-category");
  const rank = document.getElementById("catalog-rank");
  const region = document.getElementById("catalog-region");
  const more = document.getElementById("catalog-more");
  const dialog = document.getElementById("catalog-detail");
  const detail = document.getElementById("catalog-detail-content");
  const load = async name => {
    const response = await fetch(`data/${name}.json?v=catalogo-unico1`);
    if (!response.ok) throw new Error(name);
    return response.json();
  };
  try {
    const [craft, trades, gathering, zones] = await Promise.all(["craft", "oficios", "coleta-mundo", "zonas-mundo"].map(load));
    const { entries, regions } = buildCatalogIndex(craft, trades, gathering, zones);
    const book = buildRecipeBook(craft, gathering, trades, zones);
    const recipes = new Map([...book.recipes, ...puppetRecipes].map(recipe => [recipe.url,recipe]));
    for (const [id, name] of regions) region.add(new Option(name,id));
    const viewLinks = [...document.querySelectorAll("[data-view]")];
    let view = "itens";
    let firstView = true;
    function selectView() {
      const requested = location.hash.slice(1);
      const nextView = viewLinks.some(link => link.dataset.view === requested) ? requested : "itens";
      if (!firstView && view !== nextView) {
        search.value = "";
        category.value = "";
        rank.value = "";
        region.value = "";
      }
      view = nextView;
      for (const link of viewLinks) {
        if (link.dataset.view === view) link.setAttribute("aria-current","page");
        else link.removeAttribute("aria-current");
      }
      const visible = filterCatalog(entries,{view});
      const groups = [...new Set(visible.map(entry => entry.group))].sort((a,b) => a.localeCompare(b,"pt-BR"));
      const preferred = category.value || (firstView ? new URLSearchParams(location.search).get("categoria") : "");
      firstView = false;
      category.replaceChildren(new Option("Todas",""),...groups.map(value => new Option(value,value)));
      category.value = groups.includes(preferred) ? preferred : "";
      rank.disabled = !visible.some(entry => entry.rank);
      region.disabled = !visible.some(entry => entry.regions.length);
      if (rank.disabled) rank.value = "";
      if (region.disabled) region.value = "";
      render();
    }
    function openEntry(entry,event) {
      if (event && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
      event?.preventDefault();
      renderCatalogDetail(detail,entry,recipes.get(entry.recipeUrl),book);
      dialog.showModal();
    }
    document.getElementById("catalog-detail-close").addEventListener("click", () => dialog.close());
    let limit = 48;
    function render(reset = true) {
      if (reset) limit = 48;
      const matches = filterCatalog(entries, { query:search.value, category:category.value, rank:rank.value, region:region.value, view });
      const rows = matches.slice(0,limit).map(entry => {
        const card = document.createElement("article");
        card.className = "catalog-entry";
        const body = document.createElement("div");
        const name = document.createElement("a");
        name.href = entry.url;
        name.addEventListener("click", event => openEntry(entry,event));
        const title = document.createElement("strong");
        title.textContent = entry.name;
        name.append(title);
        const meta = document.createElement("small");
        meta.textContent = [entry.meta, entry.recipeUrl === entry.url ? "Receita disponível" : ""].filter(Boolean).join(" · ");
        body.append(name,meta);
        if (entry.picture) {
          const picture = document.createElement("img");
          picture.src = entry.picture;
          picture.alt = "";
          picture.loading = "lazy";
          picture.addEventListener("error", () => {  // sem desenho próprio ainda: ícone de oficios-menu.css
            const icon = document.createElement("i");
            icon.className = `px px-${entry.source.tipo === "minerio" ? "picareta" : "bau"}`;
            icon.setAttribute("aria-hidden", "true");
            picture.replaceWith(icon);
          });
          card.append(picture);
        }
        card.append(body);
        if (entry.recipeUrl) {
          const recipe = document.createElement("a");
          recipe.href = entry.recipeUrl;
          recipe.className = "recipe-link";
          recipe.textContent = "Receita";
          recipe.addEventListener("click", event => openEntry(entry,event));
          card.append(recipe);
        }
        return card;
      });
      results.replaceChildren(...rows);
      status.textContent = matches.length ? `${Math.min(limit,matches.length)} de ${matches.length} resultados` : "Nenhum resultado com esses filtros.";
      more.hidden = limit >= matches.length;
    }
    [search,category,rank,region].forEach(field => field.addEventListener("input", () => render()));
    document.getElementById("catalog-form").addEventListener("submit", event => { event.preventDefault(); render(); });
    more.addEventListener("click", () => { limit += 48; render(false); });
    window.addEventListener("hashchange", selectView);
    selectView();
  } catch (error) {
    console.error("Falha ao consultar catálogo", error);
    status.textContent = "Não foi possível carregar o catálogo. Atualize a página para tentar novamente.";
  }
}

if (typeof document !== "undefined" && document.getElementById("catalog-results")) mountCatalog();
