const skillDefaults = typeof skillArticleDefaults === "undefined" ? {
  type: "Não definido", activation: "Não definido", cost: "Não se aplica",
  duration: "Não se aplica", maintenance: "Não se aplica", cooldown: "Sem recarga",
  concentration: "Não"
} : skillArticleDefaults;
const skillMetadata = typeof skillArticleMetadata === "undefined" ? {} : skillArticleMetadata;
const skillDependents = new Map();

for (const article of articles) {
  if (!article.category.startsWith("Skill ·")) continue;
  article.skill = { ...skillDefaults, ...(skillMetadata[article.id] ?? {}) };
  article.skill.prerequisites ??= [];
  for (const requirement of [...article.skill.prerequisites, ...(article.skill.prerequisiteAlternatives ?? [])]) {
    if (!requirement.id) continue;
    if (!skillDependents.has(requirement.id)) skillDependents.set(requirement.id, []);
    skillDependents.get(requirement.id).push({ id: article.id, name: article.name, level: requirement.level });
  }
}

const articlePanel = document.getElementById("article");
const navigation = document.getElementById("articles");
const search = document.getElementById("search");
const searchStatus = document.getElementById("search-status");
const filterPanel = document.getElementById("filters");
const catalogLinks = {
  inicio: document.getElementById("catalog-inicio"),
  jutsus: document.getElementById("catalog-jutsus"),
  skills: document.getElementById("catalog-skills")
};
const queries = { inicio: "", jutsus: "", skills: "" };
const pageSize = 30;
let currentPage = 0;
let currentSection = "inicio";
const unranked = "Sem Rank";
let rankedJutsus;
let rankListState = "idle";
const rankChangesDuringLoad = new Map();
const sectionOf = article => article.category.startsWith("Skill ·") ? "skills" : "jutsus";
const affinities = article => {
  const elements = article.elements ?? (article.element ? [article.element] : []);
  return !elements.includes("Areia") && /\bareia\b/.test(normalized(article.name))
    ? [...elements, "Areia"] : elements;
};
const affinityGroups = [
  ["Elementos básicos", [
    ["Fogo", "Katon"], ["Água", "Suiton"], ["Raio", "Raiton"], ["Terra", "Doton"], ["Vento", "Fūton"]
  ]],
  ["Estilos avançados", [
    ["Madeira", "Mokuton"], ["Gelo", "Hyōton"], ["Fusão / Lava", "Yōton"], ["Dissolução", "Yōton"],
    ["Ebulição / Vapor", "Futsuton"], ["Calor / Queimadura", "Shakuton"], ["Magnetismo", "Jiton"],
    ["Tempestade", "Ranton"], ["Explosão", "Bakuton"], ["Cristal", "Shōton"], ["Chama", "Enton"],
    ["Escuro", "Meiton"], ["Aço", "Kōton"], ["Rápido / Velocidade", "Rinton"], ["Tufão", "Taiton"],
    ["Lama", "Deiton"], ["Poeira", "Jinton"]
  ]],
  ["Outras naturezas e famílias", [["Yin", "Inton"], ["Yang", "Yōton"], ["Yin-Yang", "In'yōton"], ["Areia", "Suna"]]]
];
// Jutsu com Rank definido pela staff conta como aprovado.
const stateOf = article => article.status === "Aprovada" || rankedJutsus?.has(article.id) ? "Aprovada" : "Em revisão";
const facetValues = {
  "clan-filter": article => [...(article.origem?.clas ?? []), ...(article.origem?.linhagem ?? [])],
  "style-filter": article => article.styles ?? [],
  "rank-filter": article => article.rank ? [article.rank] : rankedJutsus?.has(article.id) ? [] : [unranked],
  "media-filter": article => article.media ?? [],
  "restriction-filter": article => [article.restricted ? "Com restrição na fonte" : "Sem restrição informada"],
  "element-filter": affinities,
  "use-filter": article => article.uses ?? [],
  "status-filter": article => [stateOf(article)]
};
const filters = Object.fromEntries(Object.keys(facetValues).flatMap(id => {
  const select = document.getElementById(id);
  if (!select) return [];
  select.addEventListener("change", () => {
    if (id === "rank-filter" && select.value === unranked) loadRankedJutsus();
    resetResults();
  });
  return [[id, select]];
}));

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function link(id, name) {
  const node = element("a", name);
  node.href = "#" + id;
  return node;
}

function articleLink(article) {
  const node = link(article.id, article.name);
  if (article.color) node.dataset.color = article.color;
  return node;
}

function appendSkillLinks(facts, label, entries, emptyText) {
  const description = element("dd");
  if (!entries.length) {
    description.textContent = emptyText;
  } else {
    const list = element("ul", "", "skill-links");
    for (const entry of entries) {
      const item = element("li");
      const target = articles.find(candidate => candidate.id === entry.id);
      if (target) item.append(articleLink(target));
      else item.append(element("span", entry.name));
      if (entry.level) item.append(document.createTextNode(` · nível ${entry.level}`));
      if (!target && !entry.plain) item.append(element("small", " · artigo em revisão", "pending-link"));
      list.append(item);
    }
    description.append(list);
  }
  facts.append(element("dt", label), description);
}

function normalized(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

const searchText = new Map(articles.map(article => [
  article.id,
  normalized([article.name, article.japanese, ...(article.aliases ?? []), article.category, article.summary].join(" "))
]));

const userText = new Map(articles.filter(article => article.origem).map(article => [
  article.id, normalized([...article.origem.obra, ...article.origem.jogos].map(([name]) => name).join(" · "))
]));

function activeFilters() {
  return Object.entries(filters).filter(([, select]) => select.value)
    .map(([id, select]) => [id, select.value]);
}

function matchingArticles(section = currentSection, selections = activeFilters()) {
  if (section === "jutsus" && !rankedJutsus
    && selections.some(([id, value]) => id === "rank-filter" && value === unranked)) return [];
  const query = normalized(queries[section]);
  const byName = [], byUser = [];
  for (const article of articles) {
    if (sectionOf(article) !== section) continue;
    const named = searchText.get(article.id).includes(query);
    if (!named && !userText.get(article.id)?.includes(query)) continue;
    if (section === "jutsus" && !selections.every(([id, value]) => facetValues[id](article).includes(value))) continue;
    (named ? byName : byUser).push(article);
  }
  // Quem busca um personagem vê primeiro os jutsus com o termo no nome e depois os que ele usa.
  return [...byName, ...byUser];
}

function wantsUnranked() {
  return currentSection === "jutsus" && filters["rank-filter"].value === unranked;
}

function loadRankedJutsus() {
  if (rankListState === "loading") return;
  rankListState = "loading";
  rankedJutsus = undefined;
  rankChangesDuringLoad.clear();
  import("./wiki-ranks.js?v=revisao1").then(({ listClassifiedJutsus }) => listClassifiedJutsus())
    .then(approved => {
      for (const [id, rank] of rankChangesDuringLoad) {
        if (rank) approved.set(id, rank);
        else approved.delete(id);
      }
      rankedJutsus = approved;
      rankListState = "ready";
    })
    .catch(error => {
      console.warn("Não foi possível consultar os Ranks do RPG", error);
      rankListState = "error";
    })
    .finally(() => refreshRankResults());
}

function refreshRankResults() {
  const id = location.hash.slice(1);
  const article = articles.find(entry => entry.id === id);
  if (!article) {
    renderPage();
    return;
  }
  if (sectionOf(article) !== "jutsus") return;
  const selections = activeFilters();
  updateFilterOptions(selections);
  renderNavigation(id, matchingArticles(currentSection, selections), article);
}

function updateFilterOptions(selections) {
  const ranks = ["E", "D", "C", "B", "A", "S", unranked];
  for (const [id, select] of Object.entries(filters)) {
    const selected = select.value;
    const compatible = matchingArticles("jutsus", selections.filter(([filterId]) => filterId !== id));
    const values = new Set(compatible.flatMap(facetValues[id]));
    if (selected) values.add(selected);
    if (id === "element-filter") {
      fillAffinitySelect(select, values, selected);
      continue;
    }
    const options = id === "rank-filter"
      ? ranks.filter(rank => values.has(rank))
      : [...values].sort((first, second) => first.localeCompare(second, "pt-BR"));
    select.replaceChildren(...["", ...options].map(value => {
      const option = element("option", value || "Todos");
      option.value = value;
      return option;
    }));
    select.value = selected;
  }
}

function fillAffinitySelect(select, values, selected) {
  const all = element("option", "Todas");
  all.value = "";
  select.replaceChildren(all);
  for (const [label, affinities] of affinityGroups) {
    const group = element("optgroup");
    group.label = label;
    for (const [value, romanized] of affinities) {
      if (!values.delete(value)) continue;
      const option = element("option", value + " - " + romanized);
      option.value = value;
      group.append(option);
    }
    if (group.childElementCount) select.append(group);
  }
  if (values.size) {
    const group = element("optgroup");
    group.label = "Outras afinidades do acervo";
    for (const value of values) {
      const option = element("option", value);
      option.value = value;
      group.append(option);
    }
    select.append(group);
  }
  select.value = selected;
}

// Personagens agrupados pelo clã, com os clãs do próprio jutsu primeiro.
function usersTable(origem, people, label) {
  const clans = new Map();
  for (const [name, clan] of people) {
    if (!clans.has(clan)) clans.set(clan, []);
    clans.get(clan).push(origem.copias.has(name) ? `${name} (cópia com Sharingan)` : name);
  }
  const weight = ([clan, names]) => !clan ? -1 : names.length + (origem.clas.includes(clan) ? 1000 : 0);
  const table = element("table");
  table.append(element("caption", label));
  const header = table.createTHead().insertRow();
  for (const name of ["Clã", "Personagens"]) {
    const cell = element("th", name);
    cell.scope = "col";
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [clan, names] of [...clans].sort((a, b) => weight(b) - weight(a))) {
    const row = body.insertRow();
    row.insertCell().textContent = clan || "Sem clã na fonte";
    const cell = row.insertCell();
    cell.textContent = names.join(", ");
    cell.dataset.semLinksCla = "";
  }
  return table;
}

function originSection(origem) {
  const section = element("section", "", "jutsu-users jutsu-origin");
  section.append(element("h2", "Quem usa na obra"));
  if (origem.basico) section.append(element("p", "É um jutsu básico: qualquer ninja treinado pode conhecê-lo."));
  if (origem.obra.length) section.append(usersTable(origem, origem.obra, "Mangá, anime, filmes e livros"));
  if (origem.jogos.length) section.append(usersTable(origem, origem.jogos, "Só nos jogos"));
  return section;
}

const variationsOf = article => (article.origem?.variacoes ?? [])
  .map(id => articles.find(entry => entry.id === id)).filter(Boolean)
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

// Variações do jutsu e as técnicas de onde ele veio.
function variationsSection(article) {
  const variations = variationsOf(article);
  const parents = articles.filter(entry => entry.origem?.variacoes.includes(article.id));
  if (!variations.length && !parents.length) return null;
  const section = element("section", "", "jutsu-users jutsu-variations");
  section.append(element("h2", "Variações deste jutsu"));
  if (parents.length) {
    const origin = element("p", "É variação de: ");
    parents.forEach((parent, index) => origin.append(index ? ", " : "", articleLink(parent)));
    section.append(origin);
  }
  if (!variations.length) return section;
  const table = element("table");
  const header = table.createTHead().insertRow();
  for (const name of ["Variação", "Quem usa na obra"]) {
    const cell = element("th", name);
    cell.scope = "col";
    header.append(cell);
  }
  const body = table.createTBody();
  for (const variation of variations) {
    const row = body.insertRow();
    row.insertCell().append(articleLink(variation));
    const cell = row.insertCell();
    cell.textContent = variation.facts["Usuários na obra"];
    cell.dataset.semLinksCla = "";
  }
  if (variations.length <= 12) section.append(table);
  else {
    const list = element("details");
    list.append(element("summary", `Ver as ${variations.length} variações`), table);
    section.append(list);
  }
  return section;
}

function perksSection(article) {
  const perks = (jutsuPerks[article.id] ?? []).map(([id, reason]) => [articles.find(entry => entry.id === id), reason]).filter(([perk]) => perk);
  if (!perks.length) return null;
  const section = element("section", "", "jutsu-users jutsu-perks");
  section.append(element("h2", "Perks que combinam"), element("p", "São perks gerais: qualquer ninja pode comprar na árvore."));
  const table = element("table");
  const header = table.createTHead().insertRow();
  for (const name of ["Perk", "O que faz por este jutsu"]) {
    const cell = element("th", name);
    cell.scope = "col";
    header.append(cell);
  }
  const body = table.createTBody();
  for (const [perk, reason] of perks) {
    const row = body.insertRow();
    row.insertCell().append(articleLink(perk));
    row.insertCell().textContent = reason;
  }
  section.append(table);
  return section;
}

function renderNavigation(currentId, matches, currentArticle) {
  navigation.replaceChildren();
  if (currentSection === "inicio" && !normalized(queries.inicio)) {
    searchStatus.textContent = "Procura em todo o site: regras, clãs, jutsus, skills, itens, bichos, lugares e invocações.";
    return;
  }
  if (currentSection === "inicio") return;
  const entries = currentArticle && (!wantsUnranked() || matches.includes(currentArticle))
    ? [currentArticle] : matches.slice(0, 7);
  for (const article of entries) {
    const entry = articleLink(article);
    if (currentId === article.id) entry.setAttribute("aria-current", "page");
    navigation.append(entry);
  }
  searchStatus.textContent = wantsUnranked() && !rankedJutsus
    ? rankListState === "error" ? "Ranks indisponíveis. Selecione Sem Rank novamente para tentar." : "Consultando Ranks do RPG…"
    : matches.length === 0 ? "Nenhum artigo encontrado." : `${matches.length} resultados`;
}

function resetResults() {
  currentPage = 0;
  const id = location.hash.slice(1);
  if (id && !["inicio", "jutsus", "skills"].includes(id)) location.hash = "#" + currentSection;
  renderPage();
}

function renderPagination(resultCount) {
  const pages = Math.ceil(resultCount / pageSize);
  if (pages < 2) return;
  const controls = element("nav", "", "pagination");
  controls.setAttribute("aria-label", "Páginas do catálogo");
  for (const [label, offset] of [["Anterior", -1], ["Próxima", 1]]) {
    const button = element("button", label);
    button.type = "button";
    button.disabled = currentPage + offset < 0 || currentPage + offset >= pages;
    button.addEventListener("click", () => {
      currentPage += offset;
      renderPage();
      window.scrollTo(0, 0);
      articlePanel.querySelector("h1").focus();
    });
    controls.append(button);
  }
  controls.append(element("span", `Página ${currentPage + 1} de ${pages}`));
  articlePanel.append(controls);
}

function renderResults(matches) {
  const list = element("ul", "", "index");
  const offset = currentPage * pageSize;
  for (const entry of matches.slice(offset, offset + pageSize)) {
    const item = element("li");
    item.append(articleLink(entry));
    if (stateOf(entry) === "Em revisão") item.append(element("span", "Em revisão", "status wiki-review-tag"));
    if (entry.japanese) item.append(element("div", entry.japanese, "japanese-name"));
    item.append(element("p", entry.summary));
    list.append(item);
  }
  articlePanel.append(list);
  renderPagination(matches.length);
}

let siteSearch;
let siteSearchJob;
const openGroups = new Set();

function loadSiteSearch() {
  siteSearchJob ??= import("./busca-geral.js?v=revisao1").then(async search => {
    const { entradas, faltou } = await search.carregarBusca(articles);
    siteSearch = { ...search, entradas, faltou };
  }).catch(error => {
    console.warn("A busca do site não abriu", error);
    siteSearch = { error: true };
  }).finally(() => {
    if (siteSearch.error || siteSearch.faltou) siteSearchJob = undefined;
    if (currentSection === "inicio" && normalized(queries.inicio)) renderPage();
  });
}

function renderSiteResults() {
  if (!siteSearch) {
    searchStatus.textContent = "Procurando em todo o site…";
    articlePanel.append(element("p", "Procurando em todo o site…", "intro"));
    loadSiteSearch();
    return;
  }
  if (siteSearch.error) {
    searchStatus.textContent = "A busca não abriu.";
    articlePanel.append(element("p", "A busca não abriu agora. Recarregue a página para tentar de novo.", "intro"));
    return;
  }
  const { grupos, total, parcial, termos } = siteSearch.buscarTudo(siteSearch.entradas, queries.inicio);
  searchStatus.textContent = total === 1 ? "1 resultado" : `${total} resultados`;
  if (!total) {
    articlePanel.append(element("p", "Nada encontrado com essa palavra. Tente outra ou pergunte ao Shogunito pelo botão ? da Wiki.", "intro"));
    return;
  }
  if (parcial) articlePanel.append(element("p", "Nada tem todas essas palavras juntas. Estes são os mais próximos.", "intro"));
  if (siteSearch.faltou) articlePanel.append(element("p", "Uma parte do site não abriu e ficou fora desta busca. Recarregue a página para tentar de novo."));
  const limit = 6;
  for (const { nome, itens } of grupos) {
    const section = element("section", "", "site-results");
    section.dataset.semLinksCla = "";
    section.append(element("h2", `${nome} (${itens.length})`));
    const list = element("ul", "", "index");
    const addItems = entries => {
      for (const entry of entries) {
        const item = element("li");
        const target = element("a", entry.nome);
        target.href = entry.url;
        item.append(target);
        if (entry.tipo) item.append(element("div", entry.tipo, "japanese-name"));
        if (entry.texto) item.append(element("p", siteSearch.trecho(entry.texto, termos)));
        list.append(item);
      }
    };
    addItems(openGroups.has(nome) ? itens : itens.slice(0, limit));
    section.append(list);
    if (itens.length > limit && !openGroups.has(nome)) {
      const more = element("button", `Ver todos os ${itens.length}`, "site-results-more");
      more.type = "button";
      more.addEventListener("click", () => {
        openGroups.add(nome);
        more.remove();
        addItems(itens.slice(limit));
        list.children[limit].querySelector("a").focus();
      });
      section.append(more);
    }
    articlePanel.append(section);
  }
}

// Página inicial: endereço sem "#", com os Primeiros passos e sem catálogo aberto.
function renderHome() {
  document.title = "Shogun Jidai | Wiki do RPG";
  const heading = element("h1", "Bem-vindos ao Shogun Jidai!");
  heading.tabIndex = -1;
  if (normalized(queries.inicio)) {
    heading.textContent = "Resultados no site";
    articlePanel.append(heading);
    renderSiteResults();
    return;
  }
  const intro = element("div", "", "home-intro");
  intro.append(
    heading,
    element("p", "Meus amigos, minhas amigas e meus shinobis de gostos questionáveis, sejam bem-vindos!", "intro"),
    element("p", "O Shogun Jidai nasceu de amigo para amigos. É um RPG de shinobi inspirado em Naruto, feito para a gente disputar boas batalhas, criar histórias juntos e se divertir, com regras claras para todo mundo.", "intro"),
    element("p", "Fica meu agradecimento a quem jogou, narrou e administrou RPGs comigo ao longo dos anos. Muito do carinho que coloquei aqui veio dessas mesas. E a vocês, que dão vida a esse mundo, obrigado por jogar com a gente.", "intro"),
    element("p", "Crie seu shinobi, escolha seu clã e explore a Wiki para descobrir as Skills e os Jutsus que vão marcar a sua história.", "intro")
  );
  const steps = element("ol", "", "wiki-first-steps");
  const firstSteps = [
    ["Conheça o mundo", "Leia o Ramo principal para entender o cenário e abra Brotos para imaginar o lugar do seu personagem nessa história.", [["História", "historia.html"], ["Brotos", "historia.html#e-voce"]]],
    ["Crie seu shinobi", "Confira as regiões e as passivas dos clãs antes de criar a ficha. Se já tiver personagem, abra o perfil.", [["Clãs", "clas.html"], ["Criar ficha", "cadastro.html"], ["Meu perfil", "perfil.html"]]],
    ["Comece como errante (opcional)", "Na primeira escolha de origem da ficha, selecione Seguir sem rumo, escolha um assentamento e conte como e por que seu shinobi renegou o clã antes de confirmar. Se a ficha já começa como errante, escolha o assentamento direto na lista. Personagens de clãs globais podem se tornar errantes durante o RPG.", [["Barracas do Degelo", "historia.html#base-errante-barracas-do-degelo"], ["Pouso das Margens", "historia.html#base-errante-pouso-das-margens"], ["Vila da Poeira", "historia.html#base-errante-vila-da-poeira"]]],
    ["Entenda o básico da ficha", "Veja para que servem os atributos, confira requisitos e aprenda que cada filler de treino ensina somente um Jutsu.", [["Atributos", "regras.html#atributos"], ["Aprender Jutsus", "regras.html#aprendizado-jutsu"], ["Skills", "#skills"], ["Jutsus", "#jutsus"]]],
    ["Saiba quanto dano você causa", "Soco comum: 10 + FOR ÷ 10. Golpe comum com arma: base da arma (leve −2, pesada +4) + AGI ou FOR ÷ 10. Jutsu: o dano do Rank, de 10 no E a 130 no S no valor padrão, mais POT ÷ 8, com 50% a mais ou a menos pelo elemento. A calculadora da ficha faz a conta para você.", [["Dano dos Jutsus", "regras.html#dano-jutsu"], ["Socos, golpes e armas", "regras.html#equipamentos"], ["Calculadora da ficha", "perfil.html#profile-combat"]]],
    ["Entre na primeira cena", "Localize sua região no mapa. Uma conversa com um NPC ou uma coleta são formas de começar. Depois da cena, envie o link para avaliação de XP.", [["Mapa", "mapa.html"], ["O que fazer em cena", "exploracao.html#exploration-activities"], ["Solicitar XP", "solicitar_xp.html"]]],
    ["Faça sua primeira expedição", "Expedição é sair para caçar, pescar, coletar ou reconhecer um local. Escolha um alvo de rank E ou D na sua região, trace a rota no mapa, jogue a cena e peça a avaliação. Uma expedição E rende 300 XP, mais o que você trouxer. Sozinho, são até 4 por semana. Em grupo, não há limite.", [["Passo a passo", "exploracao.html#expedicoes"], ["Dicas para ser aprovada", "exploracao.html#dicas-de-expedicao"], ["Lugares de coleta", "craft.html#locais"], ["Caça", "oficios.html#caca"]]],
    ["Monte sua primeira armadilha (opcional)", "Compre Fio de Aço na Loja, vendido por metro, e junte os outros itens, como kunai ou etiqueta explosiva. Conte na cena como você montou, cadastre em Minhas Armadilhas, no Perfil, e marque a armadilha em Solicitar XP. Quando a ADM aprova, os itens usados saem da sua bolsa.", [["Loja", "loja.html"], ["Minhas Armadilhas", "perfil.html#profile-panel-armadilhas"], ["Fio de Aço", "craft.html#item/fio-de-aco"], ["Skill de armadilhas", "#preparacao-armadilhas"], ["Caçar com armadilha", "oficios.html#caca"]]],
    ["Firme contrato com uma invocação (opcional)", "Dá para caçar o animal que você quer ou usar o selo e buscar um da sua região. Cada ninja pode ter até 2 famílias; O Hattori já nasce com a Salamandra e o Kamizuru, com as Abelhas, e os dois podem ter mais 2. O Inuzuka tem seus cães e também pode ter 2 famílias. Toda família começa no rank E e ganha metade do XP das cenas em que participa. No fim do caminho está o Modo Sábio, que ainda está com as regras sendo fechadas.", [["Como funcionam as invocações", "como-invocar.html"], ["Afinidade e XP", "como-invocar.html#afinidade"], ["Modo Sábio", "como-invocar.html#modo-sabio"], ["Árvore de Invocações", "invocacoes.html"]]],
    ["Conquiste a confiança das vilas", "Doar itens e cumprir missões aumenta sua Aprovação Pública (AP) na vila. Roubar diminui, e com -51 você vira Nukenin. Na vila do seu clã você já começa com 25.", [["Como a AP funciona", "aprovacao-publica.html"], ["Doar à vila", "estoques.html#guild-stock"]]],
    ["Ou faça nome no submundo", "Contratos, entregas e roubos rendem Fama, a reputação que vale fora das vilas. É o caminho dos errantes, mas qualquer ninja pode seguir.", [["Como a Fama funciona", "fama-no-submundo.html"], ["Ver contratos", "submundo.html"]]]
  ];
  for (const [title, description, destinations] of firstSteps) {
    const step = element("li");
    const links = element("div", "", "wiki-first-step-links");
    for (const [label, href] of destinations) {
      const link = element("a", label);
      link.href = href;
      links.append(link);
    }
    step.append(element("strong", title), element("p", description), links);
    steps.append(step);
  }
  intro.append(element("h2", "Primeiros passos"), steps,
    element("p", "Se tiver dúvida sobre uma regra, técnica ou material, abra o Shogunito pelo botão ? da Wiki."));

  const explore = element("nav", "", "wiki-topic-grid");
  explore.setAttribute("aria-label", "Seções da Wiki");
  for (const [label, description, href] of [
    ["Jutsus", "Técnicas do acervo, com filtros por clã, estilo e Rank", "#jutsus"],
    ["Skills", "Habilidades do personagem e seus estágios", "#skills"],
    ["Regras", "Atributos, Chakra, combate e penalidades", "regras.html"],
    ["Como Era e Como Vai Ser", "O que mudou nas regras de combate", "como-era.html"],
    ["Dúvidas rápidas", "Respostas curtas de regras, combos, clãs e itens", "duvidas.html"],
    ["Clãs", "Regiões, passivas e Jutsus de cada clã", "clas.html"],
    ["História", "O cenário e o lugar do seu personagem", "historia.html"],
    ["Expedições", "Como sair para caçar, pescar e coletar", "exploracao.html#expedicoes"],
    ["Ofícios", "Craft, coleta, caça, pesca e bentos", "catalogo.html"]
  ]) {
    const card = element("a", label, "wiki-topic-link");
    card.href = href;
    card.append(element("small", description));
    explore.append(card);
  }
  articlePanel.append(intro, element("h2", "Explore a Wiki"), explore);
}

function renderPage() {
  const id = location.hash.slice(1) || "inicio";
  const article = articles.find(entry => entry.id === id);
  const section = article ? sectionOf(article) : ["inicio", "skills"].includes(id) ? id : "jutsus";
  if (section !== currentSection) {
    currentSection = section;
    search.value = queries[section];
    currentPage = 0;
  }
  for (const [name, link] of Object.entries(catalogLinks)) {
    if (name === currentSection) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  filterPanel.hidden = currentSection !== "jutsus";
  search.placeholder = { inicio: "Digite uma palavra", skills: "Nome da Skill ou área" }[currentSection]
    ?? "Jutsu, personagem ou estilo";
  const selections = activeFilters();
  // A página inicial não mostra Rank; a lista só é lida quando a pessoa entra em outra seção.
  if (location.protocol !== "file:" && currentSection !== "inicio" && rankListState === "idle") loadRankedJutsus();
  const matches = currentSection === "inicio" ? [] : matchingArticles(currentSection, selections);
  if (currentSection === "jutsus") updateFilterOptions(selections);
  renderNavigation(id, matches, article);
  articlePanel.replaceChildren();

  if (section === "inicio") {
    renderHome();
    return;
  }
  if (!article) {
    const isCatalog = ["jutsus", "skills"].includes(id);
    const selectedStyle = currentSection === "jutsus" ? filters["style-filter"]?.value : "";
    const guide = isCatalog && selectedStyle ? styleGuides[selectedStyle] : null;
    document.title = "Shogun Jidai | Wiki do RPG";
    const heading = element("h1", !isCatalog ? "Artigo não encontrado" :
      currentSection === "skills" ? "Skills" : selectedStyle || "Jutsus");
    heading.tabIndex = -1;
    const intro = element("div", "", "home-intro");
    intro.append(heading, element("p", guide?.[0] ?? (selectedStyle && isCatalog
      ? "Classificação registrada nas fontes do acervo. A ficha de cada técnica descreve seu funcionamento e suas condições."
      : id === "skills"
      ? "Consulte as habilidades do personagem e o que muda em cada estágio de domínio."
      : id === "jutsus"
      ? "Consulte técnicas do acervo e suas propostas de uso no Shogun Jidai."
      : "Consulte os artigos disponíveis abaixo."), "intro"));
    if (guide) intro.append(element("h2", "Como usar na mesa"), element("p", guide[1], "intro"));
    articlePanel.append(intro, element("h2", currentSection === "skills" ? "Catálogo de Skills" : "Catálogo de Jutsus"));
    renderResults(matches);
    return;
  }

  document.title = article.name + " | Wiki Shogun Jidai";
  const heading = element("h1", article.name);
  if (article.color) heading.dataset.color = article.color;
  const titleRow = element("div", "", "wiki-article-title-row");
  titleRow.append(heading);
  const statusTag = element("span", stateOf(article), "status");
  let priorityMount;
  if (stateOf(article) === "Em revisão") {
    priorityMount = element("div", "", "wiki-priority-mount");
    titleRow.append(priorityMount);
    if (location.protocol === "file:") {
      priorityMount.append(element("span", "⚡ Pedir prioridade à staff (disponível no site)", "wiki-priority-offline"));
    } else {
      import("./wiki-priority.js?v=prioridade-02")
        .then(({ mountWikiPriorityRequest }) => mountWikiPriorityRequest(article, priorityMount))
        .catch(() => priorityMount.append(element("span", "Pedido de prioridade indisponível agora.")));
    }
  }
  articlePanel.append(
    element("div", article.category, "category"),
    titleRow
  );
  if (article.japanese) {
    const japaneseName = element("p", article.japanese, "japanese-name");
    japaneseName.lang = "ja-Latn";
    articlePanel.append(japaneseName);
  }
  articlePanel.append(statusTag);
  if (article.gameOnly) {
    const notice = element("p", "", "game-only-notice");
    notice.append(element("strong", "Jutsu de jogo: pergunte à ADM antes."), " Ele não aparece no mangá nem no anime. Só aprenda ou use com autorização da ADM.");
    articlePanel.append(notice);
  }
  if (article.rankNote) {
    const notice = element("p", article.rankNote.text, "rank-note");
    const skill = articles.find(entry => entry.id === article.rankNote.skill);
    if (skill) notice.append(" ", articleLink(skill));
    articlePanel.append(notice);
  }
  articlePanel.append(
    element("p", article.summary, "intro")
  );

  const content = element("div", "", "content");
  const sidebar = element("div", "", "facts");
  const facts = element("dl");
  let rankHistory;
  let peicPanel;
  let publicSheet;
  let jutsuUsers;
  if (section === "jutsus") {
    publicSheet = element("section", "", "jutsu-sheet");
    jutsuUsers = element("section", "", "jutsu-users");
    const applyRank = (rank, showPublicSheet) => {
      const approved = Boolean(rank) || article.status === "Aprovada";
      statusTag.textContent = approved ? "Aprovada" : "Em revisão";
      statusTag.classList.toggle("status-approved", approved);
      if (priorityMount) priorityMount.hidden = approved;
      const pendingCost = facts.querySelector("[data-pending-cost]");
      if (pendingCost) pendingCost.textContent = approved ? "Veja a Ficha 360°" : "Em revisão";
      publicSheet.dataset.rank = rank;
      showPublicSheet(article.id, rank, publicSheet).catch(error => console.warn("Não foi possível montar a Ficha 360°", error));
    };
    peicPanel = element("section", "", "peic-panel");
    peicPanel.hidden = true;
    rankHistory = element("details", "", "rank-history");
    const historyPanel = element("div", location.protocol === "file:" ? "Histórico disponível no site." : "Consultando…");
    rankHistory.append(element("summary", "Histórico de Rank · horário de Brasília"), historyPanel);
    const rank = element("dd", "Não definido");
    const rankFacts = element("dl");
    rankFacts.append(element("dt", "Rank no Shogun Jidai"), rank);
    sidebar.append(rankFacts, peicPanel);
    if (location.protocol !== "file:") {
      rank.textContent = "Consultando…";
      import("./wiki-ranks.js?v=revisao1").then(({ mountJutsuRank, showPublicSheet, showJutsuUsers }) => mountJutsuRank(article.id, rank, historyPanel, peicPanel, saved => {
        if (rankListState === "loading") rankChangesDuringLoad.set(article.id, saved);
        if (saved) rankedJutsus?.set(article.id, saved);
        else rankedJutsus?.delete(article.id);
        applyRank(saved, showPublicSheet);
        refreshRankResults();
      }, saved => {
        applyRank(saved, showPublicSheet);
        showJutsuUsers([article, ...variationsOf(article)], jutsuUsers);
      }))
        .catch(error => {
          console.warn("Não foi possível consultar o Rank do jutsu", error);
          rank.textContent = "Indisponível";
          historyPanel.textContent = "Histórico indisponível.";
        });
    }
  }
  if (section === "skills") {
    const standardFacts = {
      "Tipo": article.skill.type,
      "Ativação": article.skill.activation,
      "Custo": article.skill.cost,
      "Duração": article.skill.duration,
      "Manutenção": article.skill.maintenance,
      "Recarga / limite": article.skill.cooldown,
      "Concentração": article.skill.concentration
    };
    for (const [label, value] of Object.entries(standardFacts)) {
      facts.append(element("dt", label), element("dd", value));
    }
    const prerequisiteText = article.skill.prerequisitesText || "Nenhum";
    appendSkillLinks(facts, "Pré-requisitos", article.skill.prerequisites, prerequisiteText);
    if (article.skill.prerequisiteAlternatives?.length) appendSkillLinks(facts, "Além dos requisitos: uma das alternativas", article.skill.prerequisiteAlternatives, "Nenhuma");
    appendSkillLinks(facts, "Desbloqueia", skillDependents.get(article.id) ?? [], "Nenhuma Skill publicada");
  }
  for (const [label, value] of Object.entries(article.facts)) {
    if (section === "jutsus" && label === "Rank no RPG") continue;
    if (section === "skills") {
      const standardLabels = ["tipo", "ativacao", "custo", "duracao", "manutencao", "recarga", "limite de uso", "concentracao", "pre-requisito"];
      if (standardLabels.some(standard => normalized(label).includes(standard))) continue;
      if (label === "Requisitos de compra" && value === article.skill.prerequisitesText) continue;
    }
    const description = element("dd", value);
    if (label === "Usuários na obra") description.dataset.semLinksCla = "";
    if (label === "Custo e dano no RPG" && value === "Em revisão") description.dataset.pendingCost = "";
    facts.append(element("dt", label), description);
  }
  const details = element("div");
  if (publicSheet) details.append(publicSheet, jutsuUsers);
  const { origem } = article;
  if (origem && (origem.basico || origem.obra.length || origem.jogos.length)) details.append(originSection(origem));
  const variations = origem && variationsSection(article);
  if (variations) details.append(variations);
  const perks = section === "jutsus" && perksSection(article);
  if (perks) details.append(perks);
  for (const [title, description] of article.sections) {
    details.append(element("h2", title), element("p", description));
  }
  if (article.areaDiagram) {
    const diagram = element("section", "", "area-diagram");
    diagram.append(
      element("h2", article.areaDiagram.title ?? "Área no mapa"),
      element("p", article.areaDiagram.description ?? "", "area-diagram-intro")
    );
    const stages = element("div", "", "area-diagram-stages");
    for (const stage of article.areaDiagram.stages) {
      const card = element("figure", "", "area-stage");
      const grid = element("div", "", "area-grid");
      grid.style.setProperty("--area-columns", stage.columns);
      for (const cell of stage.cells) {
        const square = element("span", cell === "origin" ? "▲" : "", `area-cell ${cell}`);
        square.setAttribute("aria-label", cell === "hit" ? "Casa ameaçada" : cell === "origin" ? "Posição do usuário" : "Casa fora da área");
        grid.append(square);
      }
      card.append(grid, element("figcaption", `Nível ${stage.level} · ${stage.hits} casa${stage.hits === 1 ? "" : "s"}`));
      stages.append(card);
    }
    const legend = element("div", "", "area-legend");
    for (const [className, label] of [["hit", "Casa ameaçada"], ["origin", "Usuário"], ["empty", "Fora da área"]]) {
      const item = element("span");
      item.append(element("i", className === "origin" ? "▲" : "", `area-cell ${className}`), document.createTextNode(label));
      legend.append(item);
    }
    diagram.append(stages, legend);
    details.append(diagram);
  }
  if (section === "jutsus" && article.styles?.some(name => styleGuides[name])) {
    const styles = element("section", "", "jutsu-styles");
    styles.append(element("h2", "Estilos da técnica"));
    for (const name of article.styles) {
      const guide = styleGuides[name];
      if (!guide) continue;
      const entry = element("details");
      entry.append(
        element("summary", name),
        element("p", guide[0]),
        element("h3", "Como usar na mesa"),
        element("p", guide[1])
      );
      styles.append(entry);
    }
    details.append(styles);
  }
  if ((article.related ?? []).length) {
    details.append(element("h2", "Veja também"));
    const related = element("ul");
    for (const id of article.related) {
      const entry = articles.find(candidate => candidate.id === id);
      const item = element("li");
      item.append(articleLink(entry));
      related.append(item);
    }
    details.append(related);
  }
  if (article.source) {
    const source = element("a", "Verbete na Narutopedia");
    source.href = article.source;
    const reference = element("p");
    reference.append(source);
    details.append(reference);
  }
  if (rankHistory) details.append(rankHistory);
  sidebar.append(facts);
  content.append(sidebar, details);
  articlePanel.append(content);
}

search.addEventListener("focus", () => { if (currentSection === "inicio") loadSiteSearch(); });
search.addEventListener("input", () => {
  queries[currentSection] = search.value;
  if (currentSection === "inicio") {
    openGroups.clear();
    // Guardada na aba: ao voltar de um resultado, a busca continua lá.
    history.replaceState({ ...history.state, busca: search.value }, "");
  }
  resetResults();
});
window.addEventListener("hashchange", () => {
  currentPage = 0;
  renderPage();
  window.scrollTo(0, 0);
});
// O que a pessoa digitou antes de o catálogo abrir também vale.
if (!location.hash) {
  search.value = queries.inicio = search.value || history.state?.busca || "";
  if (search.value) history.replaceState({ ...history.state, busca: search.value }, "");
}
renderPage();
