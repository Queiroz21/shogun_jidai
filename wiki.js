const [wallReference, ...kekkaiEntries] = kekkaiArticles;

const sourceArticles = archiveJutsu.map(entry => {
  const draft = jutsuDrafts[entry.id];
  const sourceFacts = {
    "Rank na fonte": entry.rank || "Não informado",
    "Origem": entry.media.join(", ") || "Não informada",
    "Afinidade": entry.elements.join(", ") || "Não informada",
    ...entry.facts
  };
  return {
    ...entry,
    ...draft,
    category: ["Jutsu", ...entry.styles].join(" · "),
    status: draft ? "Proposta de teste" : "Referência do acervo",
    restricted: entry.restrictions.length > 0,
    summary: draft?.summary ?? entry.styles.join(" · "),
    facts: draft ? { ...sourceFacts, "Custo e dano no RPG": "Em revisão" } : sourceFacts,
    sections: [
      ...(draft?.sections ?? []),
      ...(entry.restrictions.length ? [["Restrições na fonte", entry.restrictions.map(([label, value]) => label + " — " + value).join(". ")]] : []),
      ["Referência no acervo", entry.reference]
    ],
    related: draft?.related ?? []
  };
});

const articles = [
  {
    id: "parede-de-agua",
    name: "Formação da Parede de Água",
    japanese: "Suiton: Suijinheki",
    source: "https://naruto.fandom.com/wiki/Water_Release:_Water_Formation_Wall",
    color: "chakra",
    category: "Jutsu · Suiton · Defesa",
    styles: ["Ninjutsu", "Kekkai"],
    media: wallReference.media,
    rank: wallReference.rank,
    element: wallReference.element,
    uses: wallReference.uses,
    restricted: wallReference.restricted,
    summary: "Ergue uma barreira de água para interceptar ameaças compatíveis.",
    facts: {
      "Rank na fonte": wallReference.facts["Rank na fonte"],
      "Origem": wallReference.facts.Origem,
      "Selos": "5 na versão completa ou 1 na variante de Tobirama",
      "Aplicação": "Barreira",
      "Alcance": "1–5 m",
      "Aplicação em combate": "Barreira de água para interceptação"
    },
    sections: [
      ["Execução", "Erga uma cúpula ou muralha de água para interceptar ataques do exterior."],
      ...wallReference.sections.slice(0, 3)
    ],
    related: ["selos-de-mao"]
  },
  {
    id: "chicote-de-agua",
    name: "Chicote do Fluxo de Água",
    japanese: "Suiton: Ryūsuiben",
    source: "https://naruto.fandom.com/wiki/Water_Release:_Running_Water_Whip",
    color: "chakra",
    category: "Jutsu · Suiton · Ataque sustentado",
    styles: ["Ninjutsu"],
    media: ["Jogo"],
    element: "Água",
    summary: "Sustenta um chicote de água que causa dano por turno e restringe levemente o movimento do alvo retido.",
    facts: {
      "Selos": "Cobra → Tigre",
      "Aplicação": "Técnica externa sustentada",
      "Alcance": "1–5 m",
      "Efeito": "Retenção corporal"
    },
    sections: [
      ["Execução", "O usuário forma um chicote flexível de água e pode mantê-lo ativo sobre o alvo."]
    ],
    related: ["canalizacao-fluida", "fluxo-de-chakra"]
  },
  {
    id: "selos-de-mao",
    name: "Distribuição de Selos de Mão",
    category: "Skill · Fundamentos de Chakra",
    summary: "Reduz a sequência de selos e libera formas específicas de execução.",
    facts: { "Estágios": "5", "Mínimo normal": "1 selo", "Etapa afetada": "Preparação" },
    sections: [
      ["Estágios 1 a 3", "Reduza até um, dois ou três selos, respectivamente, até o mínimo de um."],
      ["Estágio 4", "Reduza em até quatro os selos da técnica, até o mínimo de um. Quando a ficha de uma invocação, selamento ou deslacre permitir execução por contato, você pode realizá-la encostando a palma na superfície indicada."],
      ["Estágio 5", "Reduza até cinco selos, até o mínimo de um. Quando a técnica admitir execução com uma mão, use essa opção se restar um único selo."],
      ["Exemplo de mesa", "Um objeto a dois quadrados está a quatro metros em linha reta. Para usar a exceção de execução pela palma, o personagem precisa primeiro alcançar a superfície indicada."]
    ],
    related: ["parede-de-agua"]
  },
  {
    id: "canalizacao-micro",
    name: "Canalização Micro",
    category: "Skill · Fundamentos de Chakra",
    summary: "Define a distância de aplicação direta de Chakra em técnicas compatíveis.",
    facts: { "Estágios": "5", "Escala de teste": "1 quadrado = 2 m", "Alcance": "1 a 5 quadrados" },
    sections: [
      ["Alcance por estágio", "Estágio 1: 2 m. Estágio 2: 4 m. Estágio 3: 6 m. Estágio 4: 8 m. Estágio 5: 10 m."],
      ["Aplicação", "Use a distância da Skill quando a técnica exigir aplicação direta de Chakra fora do corpo. Técnicas de contato exigem contato. Projéteis usam o alcance registrado na própria ficha."],
      ["Exemplo de mesa", "Para um alvo a três quadrados em linha reta, uma técnica de aplicação direta fica fora de alcance no estágio 2 e entra no alcance no estágio 3. A medição diagonal ainda está em revisão."]
    ],
    related: ["fluxo-de-chakra", "canalizacao-fluida"]
  },
  {
    id: "chakra-nos-pes",
    name: "Chakra nos Pés",
    category: "Skill · Fundamentos de Chakra",
    summary: "Permite atravessar superfícies que exigem aderência ou sustentação com Chakra.",
    facts: { "Estágios": "5", "Aplicação": "Corporal", "Controle sob pressão": "CTR" },
    sections: [
      ["Estágios 1 e 2", "O primeiro estágio permite escalar com aderência. O segundo permite caminhar sobre água calma."],
      ["Estágios 3 a 5", "No terceiro, aplique aderência com as mãos ou outras partes do corpo. No quarto, atravesse superfícies instáveis. No quinto, corra à velocidade normal em superfícies compatíveis."],
      ["Exemplo de mesa", "Uma onda ameaça a sustentação e pode exigir CTR. Uma vez firme, a tentativa de escapar de um golpe segue o confronto de evasão aplicável."]
    ],
    related: ["fluxo-de-chakra"]
  },
  {
    id: "fluxo-de-chakra",
    name: "Fluxo de Chakra",
    category: "Skill · Fundamentos de Chakra",
    summary: "Define onde o usuário consegue sustentar uma aplicação de Chakra.",
    facts: { "Estágios": "5", "Pré-requisito atual": "Canalização Micro 3" },
    sections: [
      ["Estágios 1 a 3", "Sustente Chakra em ferramenta compatível, depois no próprio corpo e, por fim, em uma técnica contínua pelo tempo previsto na ficha."],
      ["Estágios 4 e 5", "No quarto estágio, sustente Chakra em outro ser vivo quando a técnica permitir. No quinto, a proposta é mudar o ponto de aplicação no mesmo alvo ou meio quando a ficha prever esse ajuste."],
      ["Exemplo de mesa", "Sustentar Chakra em uma arma habilita revestimentos compatíveis. Bônus de corte, dano ou efeito elemental vêm da técnica aplicada à arma."]
    ],
    related: ["canalizacao-micro", "canalizacao-fluida"]
  },
  {
    id: "canalizacao-fluida",
    name: "Canalização Fluida",
    category: "Skill · Fundamentos de Chakra",
    summary: "Amplia as opções de movimento e duração durante a manutenção externa.",
    facts: { "Estágios": "5", "Pré-requisito atual": "Canalização Micro 2" },
    sections: [
      ["Estágios 1 e 2", "Redirecione uma técnica externa sustentada. No segundo estágio, faça um reposicionamento curto durante a manutenção."],
      ["Estágios 3 a 5", "No terceiro estágio, libere a primeira extensão de duração prevista pela técnica. No quarto, mantenha a técnica enquanto se desloca normalmente, dentro dos limites dela. No quinto, use as extensões adicionais que a ficha permitir."],
      ["Manutenção e dano", "A ficha de cada Jutsu registra o custo, o limite de duração e o efeito por turno. Quando uma técnica exige uma ação para atacar, manter a técnica apenas a deixa disponível para esse ataque."]
    ],
    related: ["fluxo-de-chakra", "chicote-de-agua"]
  },
  ...(typeof physicalSkillArticles === "undefined" ? [] : physicalSkillArticles),
  ...(typeof fuinjutsuArticles === "undefined" ? [] : fuinjutsuArticles),
  ...kekkaiEntries,
  ...sourceArticles
];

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
  for (const requirement of article.skill.prerequisites) {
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
  jutsus: document.getElementById("catalog-jutsus"),
  skills: document.getElementById("catalog-skills")
};
const queries = { jutsus: "", skills: "" };
const pageSize = 30;
let currentPage = 0;
let currentSection = "jutsus";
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
const stateOf = article => article.status ?? "Em revisão";
const facetValues = {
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
      if (!target) item.append(element("small", " · artigo em revisão", "pending-link"));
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

function activeFilters() {
  return Object.entries(filters).filter(([, select]) => select.value)
    .map(([id, select]) => [id, select.value]);
}

function matchingArticles(section = currentSection, selections = activeFilters()) {
  if (section === "jutsus" && !rankedJutsus
    && selections.some(([id, value]) => id === "rank-filter" && value === unranked)) return [];
  const query = normalized(queries[section]);
  return articles.filter(article =>
    sectionOf(article) === section &&
    searchText.get(article.id).includes(query) &&
    (section === "skills" || selections.every(([id, value]) => facetValues[id](article).includes(value)))
  );
}

function wantsUnranked() {
  return currentSection === "jutsus" && filters["rank-filter"].value === unranked;
}

function loadRankedJutsus() {
  if (rankListState === "loading") return;
  rankListState = "loading";
  rankedJutsus = undefined;
  rankChangesDuringLoad.clear();
  import("./wiki-ranks.js?v=rank-autor").then(({ listClassifiedJutsus }) => listClassifiedJutsus())
    .then(ids => {
      for (const [id, rank] of rankChangesDuringLoad) {
        if (rank) ids.add(id);
        else ids.delete(id);
      }
      rankedJutsus = ids;
      rankListState = "ready";
    })
    .catch(error => {
      console.warn("Não foi possível consultar os Ranks do RPG", error);
      rankListState = "error";
    })
    .finally(() => {
      if (wantsUnranked()) refreshRankResults();
    });
}

function refreshRankResults() {
  const id = location.hash.slice(1);
  const article = articles.find(entry => entry.id === id);
  if (!article) {
    renderPage();
    return;
  }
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

function renderNavigation(currentId, matches, currentArticle) {
  navigation.replaceChildren();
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

function renderPage() {
  const id = location.hash.slice(1) || "inicio";
  const article = articles.find(entry => entry.id === id);
  const section = article ? sectionOf(article) : id === "skills" ? "skills" : "jutsus";
  if (section !== currentSection) {
    currentSection = section;
    search.value = queries[section];
    currentPage = 0;
  }
  for (const [name, link] of Object.entries(catalogLinks)) {
    if (name === currentSection) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  filterPanel.hidden = currentSection === "skills";
  search.placeholder = currentSection === "skills" ? "Nome da Skill ou área" : "Nome, japonês ou estilo";
  const selections = activeFilters();
  if (wantsUnranked() && rankListState === "idle") loadRankedJutsus();
  const matches = matchingArticles(currentSection, selections);
  if (currentSection === "jutsus") updateFilterOptions(selections);
  renderNavigation(id, matches, article);
  articlePanel.replaceChildren();

  if (!article) {
    const isHome = ["inicio", "jutsus", "skills"].includes(id);
    const selectedStyle = currentSection === "jutsus" ? filters["style-filter"]?.value : "";
    const guide = isHome && selectedStyle ? styleGuides[selectedStyle] : null;
    document.title = "Shogun Jidai | Wiki do RPG";
    const heading = element("h1", !isHome ? "Artigo não encontrado" :
      currentSection === "skills" ? "Skills" : selectedStyle || (id === "inicio" ? "Bem-vindos ao Shogun Jidai!" : "Jutsus"));
    heading.tabIndex = -1;
    const intro = element("div", "", "home-intro");
    intro.append(heading, element("p", guide?.[0] ?? (selectedStyle && isHome
      ? "Classificação registrada nas fontes do acervo. A ficha de cada técnica descreve seu funcionamento e suas condições."
      : id === "skills"
      ? "Consulte as habilidades do personagem e o que muda em cada estágio de domínio."
      : id === "jutsus"
      ? "Consulte técnicas do acervo e suas propostas de uso no Shogun Jidai."
      : isHome
      ? "Meus amigos, minhas amigas e meus shinobis de gostos questionáveis, sejam bem-vindos!"
      : "Consulte os artigos disponíveis abaixo."), "intro"));
    if (guide) {
      intro.append(element("h2", "Como usar na mesa"), element("p", guide[1], "intro"));
    } else if (id === "inicio" && !selectedStyle) {
      intro.append(
        element("p", "O Shogun Jidai nasceu de amigo para amigos. É um RPG de shinobi inspirado em Naruto, feito para a gente disputar boas batalhas, criar histórias juntos e se divertir, com regras claras para todo mundo.", "intro"),
        element("p", "Fica meu agradecimento a quem jogou, narrou e administrou RPGs comigo ao longo dos anos. Muito do carinho que coloquei aqui veio dessas mesas. E a vocês, que dão vida a esse mundo, obrigado por jogar com a gente.", "intro"),
        element("p", "Crie seu shinobi, escolha seu clã e explore a Wiki para descobrir as Skills e os Jutsus que vão marcar a sua história.", "intro")
      );
    }
    articlePanel.append(intro, element("h2", currentSection === "skills" ? "Catálogo de Skills" : "Catálogo de Jutsus"));
    const list = element("ul", "", "index");
    const offset = currentPage * pageSize;
    for (const entry of matches.slice(offset, offset + pageSize)) {
      const item = element("li");
      item.append(articleLink(entry));
      if (entry.japanese) item.append(element("div", entry.japanese, "japanese-name"));
      item.append(element("p", entry.summary));
      list.append(item);
    }
    articlePanel.append(list);
    renderPagination(matches.length);
    return;
  }

  document.title = article.name + " | Wiki Shogun Jidai";
  const heading = element("h1", article.name);
  if (article.color) heading.dataset.color = article.color;
  articlePanel.append(
    element("div", article.category, "category"),
    heading
  );
  if (article.japanese) {
    const japaneseName = element("p", article.japanese, "japanese-name");
    japaneseName.lang = "ja-Latn";
    articlePanel.append(japaneseName);
  }
  articlePanel.append(
    element("span", stateOf(article), "status"),
    element("p", article.summary, "intro")
  );

  const content = element("div", "", "content");
  const sidebar = element("div", "", "facts");
  const facts = element("dl");
  let rankHistory;
  let peicPanel;
  if (section === "jutsus") {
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
      import("./wiki-ranks.js?v=rank-autor").then(({ mountJutsuRank }) => mountJutsuRank(article.id, rank, historyPanel, peicPanel, saved => {
        if (rankListState === "loading") rankChangesDuringLoad.set(article.id, saved);
        if (saved) rankedJutsus?.add(article.id);
        else rankedJutsus?.delete(article.id);
        if (wantsUnranked()) refreshRankResults();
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
    appendSkillLinks(facts, "Pré-requisitos", article.skill.prerequisites, "Nenhum");
    appendSkillLinks(facts, "Desbloqueia", skillDependents.get(article.id) ?? [], "Nenhuma Skill publicada");
  }
  for (const [label, value] of Object.entries(article.facts)) {
    if (section === "jutsus" && label === "Rank no RPG") continue;
    if (section === "skills") {
      const standardLabels = ["tipo", "ativacao", "custo", "duracao", "manutencao", "recarga", "limite de uso", "concentracao", "pre-requisito"];
      if (standardLabels.some(standard => normalized(label).includes(standard))) continue;
    }
    facts.append(element("dt", label), element("dd", value));
  }
  const details = element("div");
  for (const [title, description] of article.sections) {
    details.append(element("h2", title), element("p", description));
  }
  if (section === "jutsus" && article.styles?.length) {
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

search.addEventListener("input", () => {
  queries[currentSection] = search.value;
  resetResults();
});
window.addEventListener("hashchange", () => {
  currentPage = 0;
  renderPage();
  window.scrollTo(0, 0);
});
renderPage();
