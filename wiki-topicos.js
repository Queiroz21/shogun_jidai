// Cada artigo conserva o seu fragmento de URL, incluindo referências já publicadas.
const article = document.querySelector("[data-wiki-topics]");
const heading = article.querySelector("h1");
const originalTitle = document.title;
const originalHeading = heading.textContent;
const meta = document.querySelector('meta[name="description"]');
const originalDescription = meta?.content;
const intro = article.querySelector(":scope > p.intro, :scope > p[data-topic-intro]");
const topics = [...article.querySelectorAll(":scope > section")].map(section => {
  const title = section.querySelector("h2");
  return { section, title, id: section.id || title.id, name: title.textContent, group: section.dataset.topicGroup,
    questions: [...section.querySelectorAll(":scope > details[id]")].map(details => ({
      section: details, id: details.id, name: details.querySelector("summary").textContent
    })) };
});

function link(id, label, className) {
  const entry = document.createElement("a");
  entry.href = `#${id}`;
  entry.textContent = label;
  if (className) entry.className = className;
  return entry;
}

function directory(entries) {
  const grid = document.createElement("div");
  grid.className = "wiki-topic-grid";
  for (const entry of entries) grid.append(link(entry.id, entry.name, "wiki-topic-link"));
  return grid;
}

const back = link("inicio", "← Todos os artigos", "wiki-topic-back");
heading.before(back);
const index = topics.some(topic => topic.group) ? document.createElement("div") : directory(topics);
if (topics.some(topic => topic.group)) {
  index.className = "wiki-topic-groups";
  const groups = new Map();
  for (const topic of topics) {
    const label = topic.group || "Outros artigos";
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(topic);
  }
  for (const [label, entries] of groups) {
    const title = document.createElement("h2");
    title.textContent = label;
    index.append(title, directory(entries));
  }
}
article.append(index);
const navigation = document.querySelector(".rules-index, aside nav[aria-label='Partes da história']");
if (navigation) navigation.prepend(link("inicio", "Todos os artigos"));
const topicDirectories = new Map();
for (const topic of topics) {
  if (topic.questions.length) {
    const questionIndex = directory(topic.questions);
    topic.section.append(questionIndex);
    topicDirectories.set(topic.id, questionIndex);
  }
}

// Link para um subtítulo (como #escala-tec) abre o artigo onde ele está.
const inner = id => id ? document.getElementById(id) : null;
const innerOnly = id => topics.some(topic => topic.section.contains(inner(id)) && topic.id !== id && !topic.questions.some(question => question.id === id));
function route() {
  const id = location.hash.slice(1);
  const selected = topics.find(topic => topic.id === id || topic.questions.some(question => question.id === id)) ?? topics.find(topic => topic.section.contains(inner(id)));
  const question = selected?.questions.find(entry => entry.id === id);
  const title = question?.name || selected?.name || originalHeading;
  heading.textContent = title;
  back.hidden = !selected;
  back.href = question ? `#${selected.id}` : "#inicio";
  back.textContent = question ? `← ${selected.name}` : "← Todos os artigos";
  index.hidden = Boolean(selected);
  if (intro) intro.hidden = Boolean(selected);
  for (const topic of topics) {
    topic.section.hidden = topic !== selected;
    topic.title.hidden = true;
    for (const entry of topic.questions) {
      entry.section.hidden = entry !== question;
      entry.section.open = entry === question;
      entry.section.querySelector("summary").hidden = entry === question;
    }
    const questionIndex = topicDirectories.get(topic.id);
    if (questionIndex) questionIndex.hidden = Boolean(question);
  }
  for (const entry of navigation?.querySelectorAll("a") ?? []) {
    if (entry.hash === `#${selected?.id || "inicio"}`) entry.setAttribute("aria-current", "page");
    else entry.removeAttribute("aria-current");
  }
  document.title = selected ? `${title} | Wiki Shogun Jidai` : originalTitle;
  if (meta) meta.content = selected ? `${title} · ${((question?.section || selected.section).querySelector("p")?.textContent || "Shogun Jidai").trim()}`.slice(0, 300) : originalDescription;
}

window.addEventListener("hashchange", () => {
  route();
  const id = location.hash.slice(1);
  (innerOnly(id) ? inner(id) : article).scrollIntoView({ block: "start" });
});
route();
if (innerOnly(location.hash.slice(1))) inner(location.hash.slice(1)).scrollIntoView({ block: "start" });
