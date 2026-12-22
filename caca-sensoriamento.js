import { loadWikiCatalog } from "./wiki-acervo-loader.js?v=caca-sensorial1";

const status = document.getElementById("hunt-status");
const routes = {
  rastro: [
    "cacador-amador", "leitura-de-habitat", "leitura-de-comportamento-hostil",
    "leitura-vestigios-naturais", "reconstrucao-de-trilha", "contrarrastreamento",
    "rastreador-avido", "perseguidor-persistente"
  ],
  captura: ["passos-de-cacador", "camuflagem-de-caca", "emboscada-de-caca", "captura-de-presas", "caca-em-grupo"],
  "caca-sensorial": ["leitura-olfativa"],
  sentidos: [],
  sensor: []
};

const laneRoutes = {
  "Caça sensorial": "caca-sensorial",
  "Sentidos físicos": "sentidos",
  "Sensor de Chakra": "sensor"
};

function requirementText(requirement) {
  return `${requirement.name} ${requirement.plain ? "" : "nível "}${requirement.level}`;
}

function renderSkill(article, skill) {
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  const title = document.createElement("strong");
  title.textContent = article.name;
  const requirements = document.createElement("span");
  const metadata = skillArticleMetadata[article.id];
  const mandatory = metadata.prerequisites.map(requirementText);
  if (article.id === "cacador-amador") mandatory.push("Personagem nível 1");
  const alternatives = metadata.prerequisiteAlternatives?.map(requirementText);
  requirements.textContent = [
    mandatory.join(" + "),
    alternatives?.length ? `uma opção entre ${alternatives.join(", ")}` : ""
  ].filter(Boolean).join(" + ") || "Sem pré-requisito de habilidade";
  summary.append(title, requirements);
  details.append(summary);

  if (skill) {
    const stages = document.createElement("ol");
    for (const effect of skill.stages) {
      const item = document.createElement("li");
      item.textContent = effect;
      stages.append(item);
    }
    details.append(stages);
  } else {
    const description = document.createElement("p");
    description.textContent = article.summary;
    details.append(description);
  }

  const link = document.createElement("a");
  link.href = `index.html#${article.id}`;
  link.textContent = skill ? "Ver regras e ficha na Wiki" : "Ver os cinco estágios e regras na Wiki";
  details.append(link);
  return details;
}

loadWikiCatalog().then(({ articles }) => {
  const bySlug = new Map(articles.map(article => [article.id, article]));
  const skills = new Map(huntingSensorySkills.map(skill => [skill.slug, skill]));
  for (const skill of skills.values()) {
    const route = laneRoutes[skill.lane];
    if (route) routes[route].push(skill.slug);
  }
  for (const route of ["sentidos", "sensor"]) {
    routes[route].sort((a, b) => Number(Boolean(skills.get(b).existing)) - Number(Boolean(skills.get(a).existing)));
  }
  for (const [route, slugs] of Object.entries(routes)) {
    const container = document.querySelector(`#${route} .hunt-skills`);
    container.replaceChildren(...slugs.map(slug => renderSkill(bySlug.get(slug), skills.get(slug))));
  }
  status.hidden = true;
}).catch(error => {
  console.error(error);
  status.textContent = "Não foi possível carregar os requisitos. Recarregue a página para tentar novamente.";
});
