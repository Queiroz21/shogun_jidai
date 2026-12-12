import { analyzeCombatQuestion } from "./guia-combate.js?v=1";

const normalize = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const tokenize = value => normalize(value).match(/[a-z0-9]+/g) ?? [];
const stopWords = new Set("a as o os um uma de da das do dos em na nas no nos e ou se para por pra q que quem qual quais quando quanto onde como acho achar encontro encontrar consigo conseguir pegar funciona posso pode quero saber voce eu meu minha esse essa mais tem sobre preciso uso usar fazer favor ajuda ajude diz diga fala fale explica explique melhor seria queria gostaria alguem pessoal me algum alguma".split(" "));
const words = value => [...new Set(tokenize(value).filter(word => !stopWords.has(word)))];
const compact = text => String(text ?? "").replace(/\s+/g, " ").trim().slice(0, 260);
let records = [];
function add(title, url, answer, keywords = "", text = "", priority = 0) {
  if (!title || !url) return;
  records.push({ title, url, answer:compact(answer), titleWords:words(title), keys:words(keywords), text:words(text), priority });
}

const common = "exploracao.html#";
const techniqueAliases = {
  "acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo":"Katon Gōkakyū Goukakyuu Gokakyu Goukakyou"
};
add("Guarda e HP de barreira", `${common}guarda-barreira`, "Uma guarda válida reduz pelo menos 1 HP de um golpe que cause dano. A barreira tem integridade própria, consumida a cada golpe que intercepta.", "bloqueio defender reduzir dano mitigar escudo", "", 4);
add("Receitas de construção da vila", "craft.html#predios", "Uma obra padrão de Povoado usa 55 madeiras de rank E ou maior, 30 minérios de rank D ou maior e 20 insumos. Uma contribuição de Senjutsu com Mokuton libera a madeira se o membro tiver a técnica.", "guilda assentamento povoado materiais predio construir construcao mokuton madeira senjutsu vila", "", 4);
add("Bento em cena e rotas locais", `${common}bentos-em-cena`, "Caçada ou expedição simples até C na própria região dispensa bento quando dura menos de um dia. Para preparar um bento durante a viagem, vincule a cena no mapa.", "dispensa rota casa bento cozinhar provisoes", "", 4);
add("Estoques pessoal e da vila", "estoques.html", "Use Estoques para consultar a ficha. No mapa local da sua vila, abra Estoque da vila. Membros consultam e depositam. Líder e vice podem debitar materiais para uma obra.", "acessar ver inventario estoque deposito clã guilda aldeia saldos", "", 4);
add("Roleta de encontros", "expedicoes.html", "Escolha a região, o rank e o número de jogadores. Saem de 1 a 5 inimigos por jogador, até 30, com fichas de E a B e intervalo de 10 minutos entre sorteios.", "sortear adversarios inimigos roleta encontro batalha", "", 4);
add("Atributos de combate", `${common}atributos-em-cena`, "A disputa depende do que o personagem tenta fazer. Um Jutsu guiado pode comparar CTR com AGI. A intensidade dele contra uma guarda firme pode comparar POT com FOR.", "agi per for con int esp ctr pot combate atributos sigla funcao calculo", "", 4);
add("Kawarimi, Shunshin e Bunshin", "perfil.html#profile-combat", "A ficha simula os três. No piloto, Kawarimi compara CTR com a execução do ataque. Shunshin disputa o tempo com AGI. Bunshin físico divide o saldo após conjurar pelo original e os clones.", "kawarini sunshin bushin substituicao clone clones chakras", "", 4);
add("Custos de Chakra e Vigor", "perfil.html#profile-combat", "Quando falta Chakra para conjurar, pague o custo inteiro em Vigor, multiplicado por 2,5 e arredondado para cima. Uma técnica de 40 CH passa a 100 VIG.", "CH VIG gastar conjurar pagamento custo fallback", "", 4);
add("Vantagem elemental", `${common}vantagem-elemental`, "No piloto, Fogo vence Vento, Vento vence Raio, Raio vence Terra, Terra vence Água e Água vence Fogo. A vantagem dá +50% e a desvantagem dá −50% ao dano do golpe.", "elemento fraqueza natureza elemental vantagem fogo vento raio terra agua", "", 4);

function importWiki() {
  const drafts = typeof jutsuDrafts === "undefined" ? {} : jutsuDrafts;
  const articles = [
    ...(typeof archiveJutsu === "undefined" ? [] : archiveJutsu),
    ...(typeof fuinjutsuArticles === "undefined" ? [] : fuinjutsuArticles),
    ...(typeof kekkaiArticles === "undefined" ? [] : kekkaiArticles),
    ...(typeof physicalSkillArticles === "undefined" ? [] : physicalSkillArticles)
  ];
  for (const entry of articles) {
    const summary = entry.summary || drafts[entry.id]?.summary || [entry.rank && `Rank ${entry.rank} na fonte`, entry.styles?.join(", "), entry.elements?.join(", ")].filter(Boolean).join(" · ");
    add(entry.name, `index.html#${encodeURIComponent(entry.id)}`, summary || "Abra o verbete para consultar o uso e as referências.",
      [entry.japanese, techniqueAliases[entry.id], ...(entry.aliases ?? []), entry.category].join(" "), [entry.reference, entry.sections?.flat().join(" ")].join(" "));
  }
  for (const [name, descriptions] of Object.entries(typeof styleGuides === "undefined" ? {} : styleGuides)) {
    add(name, "index.html#jutsus", descriptions[0], "estilo tecnica jutsu", descriptions.join(" "));
  }
}

const get = async name => {
  const res = await fetch(`data/${name}.json`);
  if (!res.ok) throw new Error(`Catálogo ${name} indisponível.`);
  return res.json();
};

async function importCatalogs() {
  const [craft, gathering, trades, zones, skills] = await Promise.all(["craft", "coleta-mundo", "oficios", "zonas-mundo", "skills"].map(name => get(name).catch(() => null)));
  const places = [...(craft?.locais ?? []), ...(gathering?.minas ?? []), ...(gathering?.locais_novos ?? [])];
  const areaNames = new Map((zones?.areas ?? []).map(area => [area.id, area.nome]));
  const categoryNames = new Map((zones?.categorias ?? []).map(area => [area.id, area.nome]));
  const items = new Map([...(gathering?.minerios ?? []), ...(craft?.itens ?? [])].map(item => [item.id, item]));
  for (const item of items.values()) {
    const exact = places.filter(place => item.locais?.includes(place.id) || place.recursos?.some(resource => resource.item === item.id)).map(place => place.nome);
    const bands = (gathering?.faixas ?? []).filter(band => item.regioes?.includes(band.categoria) && band.ranks.includes(item.rank));
    const probable = [...new Set(bands.map(band => areaNames.get(band.area)).filter(Boolean))];
    const source = exact.length ? `Locais na Wiki: ${[...new Set(exact)].slice(0, 4).join(", ")}.` : probable.length ? `Áreas com a faixa de coleta: ${probable.slice(0, 4).join(", ")}.` : "Consulte o verbete para ver a origem e os usos conhecidos.";
    add(item.nome, `craft.html#item/${item.id}`, `${item.rank ? `Rank ${item.rank}. ` : ""}${source}`, [...(item.aliases ?? []), item.tipo, item.rank].join(" "), [item.funcao, ...exact, ...probable].join(" "));
  }
  for (const place of places) {
    const resources = (place.recursos ?? []).map(item => items.get(item.item)?.nome).filter(Boolean);
    add(place.nome, `craft.html#local/${place.id}`, [areaNames.get(place.area) || categoryNames.get(place.categoria || place.regiao), place.descricao, resources.length ? `Recursos: ${resources.slice(0, 5).join(", ")}.` : ""].filter(Boolean).join(" · "), place.tipo, resources.join(" "));
  }
  for (const area of zones?.areas ?? []) add(area.nome, `craft.html#zona/${area.id}`, area.descricao, categoryNames.get(area.categoria));
  for (const building of craft?.predios ?? []) add(building.nome, `craft.html#predio/${building.id}`, "Veja os materiais exigidos e abra as categorias de coleta para encontrar as opções válidas.", `construcao vila ${building.grupo}`);
  for (const [key, kind] of Object.entries({ animais:"animal", peixes:"peixe", bentos:"bento", armas:"arma", armaduras:"armadura", pergaminhos:"pergaminho", materiais:"material", materiais_oficio:"oficio", barras:"oficio" })) {
    for (const entry of trades?.[key] ?? []) {
      const info = [entry.rank && `Rank ${entry.rank}`, entry.habitat || entry.onde || entry.descricao || entry.uso, entry.regiao && categoryNames.get(entry.regiao)].filter(Boolean).join(" · ");
      add(entry.nome, `oficios.html#${kind}/${entry.id}`, info, [kind, key, entry.rank].join(" "), entry.uso);
    }
  }
  for (const skill of skills ?? []) add(skill.name, "arvore_habilidade.html", "Abra a árvore para ver os requisitos e os estágios disponíveis.", "skill ramo habilidade");
}

if (location.protocol !== "file:") import("./oauth.js").then(({ observeSession, db }) => {
  if (!db) return;
  let revision = 0;
  observeSession(async user => {
    const read = ++revision;
    records = records.filter(record => !record.url.startsWith("arvore_habilidade.html?skill="));
    if (!user) return;
    try {
      const { doc, getDoc } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js");
      const snapshot = await getDoc(doc(db, "game_data", "skills_v1"));
      if (read !== revision || !snapshot.exists()) return;
      const data = snapshot.data();
      const raw = data.Skills ?? data.skills ?? {};
      const skills = Array.isArray(raw) ? raw : Object.entries(raw).map(([id, value]) => ({ id, ...value }));
      const names = new Map(skills.map(skill => [skill.id, skill.name]));
      for (const skill of skills) {
        const branch = names.get(skill.parent);
        add(skill.name, `arvore_habilidade.html?skill=${encodeURIComponent(skill.id)}`,
          branch ? `Ramo de ${branch} na árvore. Abra a Skill para ver requisitos e estágios.` : "Abra a Skill na árvore para ver requisitos e estágios.",
          `habilidade skill ${branch ?? ""}`, skill.desc);
      }
    } catch (error) { console.warn("Parte da árvore está indisponível para consulta.", error); }
  });
}).catch(error => console.warn("Consulta de sessão indisponível.", error));

function find(query) {
  const terms = words(query);
  if (!terms.length) return [];
  return records.flatMap(record => {
    const scores = terms.map(term => record.titleWords.includes(term) ? 12
      : record.keys.includes(term) ? 9
      : term.length >= 4 && record.titleWords.some(candidate => candidate.startsWith(term)) ? 9
      : term.length >= 5 && record.keys.some(candidate => candidate.startsWith(term)) ? 6
      : record.text.includes(term) ? 2 : 0);
    const matches = scores.filter(Boolean).length;
    const hasStrongMatch = scores.some(score => score >= 6);
    const coversTitle = record.titleWords.length > 1 && record.titleWords.every(word => terms.includes(word));
    return (coversTitle || matches >= Math.ceil(terms.length / 2)) && hasStrongMatch
      ? [{ ...record, score:scores.reduce((a, b) => a + b, 0) + matches * 5 + record.priority + (coversTitle ? 10 : 0) }]
      : [];
  }).sort((a, b) => b.score - a.score).slice(0, 3);
}

const log = document.getElementById("guide-log");
const form = document.getElementById("guide-form");
const input = document.getElementById("guide-question");
const submit = form.querySelector("button");
const embedded = document.documentElement.dataset.guideEmbedded === "true";
let combatContext = null;
const ready = importCatalogs().then(() => {
  if (document.readyState === "complete") importWiki();
  else return new Promise(resolve => window.addEventListener("load", () => { importWiki(); resolve(); }, { once:true }));
});

function message(text, question = false) {
  const entry = document.createElement("div");
  entry.className = `guide-message${question ? " question" : ""}`;
  entry.textContent = text;
  log.append(entry);
  log.scrollTop = log.scrollHeight;
  return entry;
}

function reference(title, url) {
  const link = document.createElement("a");
  link.href = url;
  link.textContent = title;
  if (embedded) {
    link.target = "_blank";
    link.rel = "noopener";
  }
  return link;
}

function renderAnalysis(response, analysis) {
  const title = document.createElement("strong");
  title.textContent = analysis.title;
  const steps = document.createElement("ol");
  for (const text of analysis.steps) {
    const step = document.createElement("li");
    step.textContent = text;
    steps.append(step);
  }
  const sources = document.createElement("div");
  sources.className = "guide-sources";
  sources.setAttribute("aria-label", "Referências da Wiki");
  for (const [label, url] of analysis.sources) sources.append(reference(label, url));
  response.replaceChildren(title, steps, sources);
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question || submit.disabled) return;
  submit.disabled = true;
  input.value = "";
  message(question, true);
  const response = message("Consultando a Wiki…");
  try {
    const analysis = analyzeCombatQuestion(question, combatContext);
    combatContext = analysis?.context ?? null;
    if (analysis) {
      renderAnalysis(response, analysis);
      return;
    }
    await ready;
    const matches = find(question);
    response.textContent = matches.length ? "Encontrei estas referências na Wiki." : "Ainda não encontrei uma referência para essa pergunta. Tente o nome de um item, lugar, técnica ou regra.";
    for (const result of matches) {
      const section = document.createElement("article");
      const link = reference(result.title, result.url);
      const answer = document.createElement("p");
      answer.textContent = result.answer;
      section.append(link, answer);
      response.append(section);
    }
  } catch (error) {
    console.error(error);
    response.textContent = "A consulta ficou indisponível. Recarregue a página para tentar de novo.";
  } finally {
    submit.disabled = false;
    log.scrollTop = log.scrollHeight;
  }
});
document.querySelectorAll(".guide-questions button").forEach(button => {
  button.onclick = () => {
    input.value = button.textContent;
    form.requestSubmit();
  };
  button.disabled = false;
});
input.placeholder = "";
input.disabled = false;
submit.disabled = false;
