import { areaQuery, clanQuery, expeditionAnswer, modifierAnswer, trainingAnswer, trainingQuestion, weeklyTrainingAnswer } from "./guia-consultas.js?v=regras1";
import { contaAnswer } from "./guia-contas.js?v=1";
import { analyzeCombatQuestion, fireballQuestion } from "./guia-combate.js?v=revisao1";
import { buildTechniqueIndex, compareTechniques, confirmedTechnique as confirmChoice, describeTechnique, fireballId, techniqueRequest } from "./guia-jutsus.js?v=revisao1";
import { buildRecipeBook, describeRecipe, recipeRequest } from "./guia-receitas.js?v=validacao2";
import { puppetClans, puppetWiki } from "./receitas-marionetes.js?v=1";
import { guiaDoJogador } from "./guia-jogador.js?v=regras1";
import { aiEnabled, askAi, noteAnswer } from "./guia-ia.js?v=historico1";
import { loadWikiCatalog } from "./wiki-acervo-loader.js?v=revisao1";

const normalize = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const tokenize = value => normalize(value).match(/[a-z0-9]+/g) ?? [];
const stopWords = new Set("a as o os um uma de da das do dos em na nas no nos e ou se para por pra q que quem qual quais quando quanto onde como acho achar encontro encontrar consigo conseguir pegar funciona posso pode quero saber voce eu meu minha esse essa mais tem sobre preciso uso usar fazer favor ajuda ajude diz diga fala fale explica explique melhor seria queria gostaria alguem pessoal me algum alguma oi ola tudo bem".split(" "));
const words = value => [...new Set(tokenize(value).filter(word => !stopWords.has(word)))];
const compact = text => String(text ?? "").replace(/\s+/g, " ").trim().slice(0, 260);
// "Tá errado", "não é isso", "você errou": o jogador está contestando a última resposta.
const complaint = /^(?:(?:nao|mas|shogunito|cara|mano|po)\W+)*(?:(?:isso(?: ai)?|ess[ae](?: resposta)?|(?:a |sua )?resposta)\s+)?(?:(?:ta|esta|veio|saiu)\s+(?:tudo\s+)?(?:errad|incorret)[oa]|errad[oa]\b|(?:voce|vc)\s+errou|nada a ver|nao e (?:isso|ess[ae])\b)/;
const records = new Map();
let techniqueIndex = [];
let officialRanks = new Map();
let catalog = {};
let activeUser;
let readFicha;
let recipeBook;
let recipeBookComplete = false;
function add(title, url, answer, keywords = "", text = "", priority = 0) {
  if (!title || !url) return;
  records.set(`${url}\n${title}`, { title, url, answer:compact(answer), titleWords:words(title), keys:words(keywords), text:words(text), priority });
}

const common = "exploracao.html#";
const techniqueAliases = {
  "acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo":"Katon Gōkakyū Goukakyuu Gokakyu Goukakyou"
};
add("Guarda e HP de barreira", `${common}guarda-barreira`, "Uma guarda válida reduz pelo menos 1 HP de um golpe que cause dano. A barreira tem integridade própria, consumida a cada golpe que intercepta.", "bloqueio defender reduzir dano mitigar escudo", "", 4);
add("Receitas de construção da vila", "craft.html#predios", "Uma obra padrão de Povoado usa 55 madeiras de rank E ou maior, 30 minérios de rank D ou maior e 20 insumos. Uma contribuição de Senjutsu com Mokuton libera a madeira se o membro tiver a técnica.", "guilda assentamento povoado materiais predio construir construcao mokuton madeira senjutsu vila", "", 4);
add("Como fazer uma expedição", `${common}expedicoes`, "Expedição é sair para caçar, pescar, coletar ou reconhecer um local. Escolha o alvo, trace a rota no mapa, confira o bento, jogue a cena e envie o link em Solicitar XP. Rende 300 XP no rank E, 500 no D, 750 no C, 1.000 no B, 2.000 no A e 3.000 no S. Falhar rende metade. Sozinho, são até 4 por semana. Em grupo, não há limite.", "expedicao expedicoes primeira iniciante comecar passo cacar pescar coletar coleta missao xp rende", "", 5);
add("Dicas para a expedição ser aprovada", `${common}dicas-de-expedicao`, "Diga o rank e o objetivo no começo, use o nome dos itens da Wiki, conte quantos conseguiu e o que gastou, e mostre a reação dos inimigos e a volta. A página traz um modelo de resumo para o pedido de XP.", "expedicao dica aprovar aprovada recusada resumo modelo pedido avaliacao erro", "", 4);
add("Limite da coleta", `${common}limite-de-coleta`, "Na coleta direta, a ADM sorteia a quantidade por ninja, por item e por cena. Os máximos são E 6, D 5, C 4, B 3, A 2 e S 1. Em missão ou expedição, o lote negociado com um NPC é avaliado pela ADM conforme a troca e o transporte.", "quantidade quantos coletar colher recurso madeira erva minerio maximo cena sorteio negociar npc missão expedição", "", 4);
add("Bento em cena e rotas locais", `${common}bentos-em-cena`, "Caçada ou expedição simples até C na própria região dispensa bento quando dura menos de um dia. Para preparar um bento durante a viagem, vincule a cena no mapa.", "dispensa rota casa bento cozinhar provisoes", "", 4);
add("Caixa de bento e custo do bento", "oficios.html#bentos", "Quando o bento é gasto, a caixa vazia volta para a sua bolsa. A simples aguenta 3 usos, a laqueada 5 e a térmica 10. Cada bento só pede material do rank dele ou menor. A água é de graça em rio, lago ou poço, e a farinha da loja vem em saco de 2.", "caixa vazia volta reutilizar usos bento laqueada simples termica farinha agua custo caro barato cozinhar", "", 4);
add("Minha bolsa e estoque da vila", "perfil.html#profile-carga", "Abra Minha bolsa e carga na ficha do personagem para consultar os itens. No Mundo, abra Estoque da vila. Membros consultam e depositam itens da própria bolsa. Líder e vice podem debitar materiais para uma obra.", "acessar ver inventario bolsa bag mochila itens estoque deposito clã guilda aldeia saldos", "", 4);
add("Aprovação Pública (AP)", "aprovacao-publica.html", "É a reputação do ninja em cada vila. Doar rende de +1 (E) a +50 (S), até 4 doações por semana em cada vila. Missões, rotas e construções também rendem. Roubar do estoque tira o mesmo que a doação daria e bane o ninja da vila. Vila com Centro de Alarme Ninja ou Barreiras Sensoriais avisa os moradores, e o líder vê quem foi. Com 401 você é Herói local e com -51 vira Nukenin.", "ap reputacao doar doacao roubar roubo nukenin heroi vila titulo fama", "", 4);
add("Fama no Submundo", "fama-no-submundo.html", "É a reputação do ninja fora das vilas, um número só para o mundo todo. Errante começa com 25. Sobe com contrato cumprido, item entregue ao submundo e roubo de vila. Cai com contrato quebrado, e trair o cliente tira 50. Só é traição o que o cliente marcou no contrato. Com -100 ou menos você está Marcado e não aceita contratos.", "fama submundo yakuza errante mercenario reputacao contrato traicao trair cliente marcado bandido crime", "", 4);
add("Contratos do submundo", "submundo.html", "O cliente publica o serviço e o prêmio fica preso. O ninja aceita, entrega com o link da cena e recebe quando o cliente confirma, ou depois de 3 dias sem resposta. Perder o prazo ou desistir quebra o contrato e tira Fama.", "contratar ninja mercenario servico premio quadro aceitar pedir contrato submundo", "", 4);
add("Roleta de encontros", "expedicoes.html", "Escolha a região, o rank e o número de jogadores. Saem ninjas, animais da região ou os dois. O animal pode estar ferido, doente, faminto ou com outro problema. São até 5 ninjas por jogador, no máximo 30, com fichas de E a B e intervalo de 10 minutos entre sorteios.", "sortear adversarios inimigos roleta encontro batalha animal animais bicho fera ferido doente", "", 4);
add("Atributos de combate", `${common}atributos-em-cena`, "A disputa depende do que o personagem tenta fazer. Um Jutsu guiado pode comparar CTR com AGI. A intensidade dele contra uma guarda firme pode comparar POT com FOR.", "agi per for con int esp ctr pot combate atributos sigla funcao calculo", "", 4);
add("Kawarimi, Shunshin e Bunshin", "perfil.html#profile-combat", "A ficha simula os três. No piloto, Kawarimi compara CTR com a execução do ataque. Shunshin disputa o tempo com AGI. Bunshin físico divide o saldo após conjurar pelo original e os clones.", "kawarini sunshin bushin substituicao clone clones chakras", "", 4);
add("Custos de Chakra e Vigor", "perfil.html#profile-combat", "Quando falta Chakra para conjurar, pague o custo inteiro em Vigor, multiplicado por 2,5 e arredondado para cima. Uma técnica de 40 CH passa a 100 VIG.", "CH VIG gastar conjurar pagamento custo fallback", "", 4);
add("Vantagem elemental", `${common}vantagem-elemental`, "Fogo vence Vento, Vento vence Raio, Raio vence Terra, Terra vence Água e Água vence Fogo. A vantagem dá +50% e a desvantagem dá −50% ao dano do golpe.", "elemento fraqueza natureza elemental vantagem fogo vento raio terra agua", "", 4);
// As dúvidas básicas aparecem inteiras, sem o corte do resumo dos verbetes.
for (const [title, url, answer, keywords] of guiaDoJogador) {
  add(title, url, answer, keywords, answer, 4);
  records.get(`${url}\n${title}`).answer = answer;
}

function importWiki({ articles:entries, styleGuides:styles }) {
  techniqueIndex = buildTechniqueIndex(entries);
  for (const entry of entries) {
    const summary = entry.summary || [entry.rank && `Rank ${entry.rank} na fonte`, entry.styles?.join(", "), entry.elements?.join(", ")].filter(Boolean).join(" · ");
    add(entry.name, `index.html#${encodeURIComponent(entry.id)}`, summary || "Abra o verbete para consultar o uso e as referências.",
      [entry.japanese, techniqueAliases[entry.id], ...(entry.aliases ?? []), entry.category].join(" "), [entry.reference, entry.sections?.flat().join(" ")].join(" "));
  }
  for (const [name, descriptions] of Object.entries(styles)) {
    add(name, "index.html#jutsus", descriptions[0], "estilo tecnica jutsu", descriptions.join(" "));
  }
}

const get = async name => {
  const res = await fetch(new URL(`data/${name}.json${name === "oficios" ? "?v=caixas1" : name === "craft" ? "?v=caixas1" : ""}`, import.meta.url));
  if (!res.ok) throw new Error(`Catálogo ${name} indisponível.`);
  return res.json();
};

async function importCatalogs() {
  const [craft, gathering, trades, zones, skills, clans, lore] = await Promise.all(["craft", "coleta-mundo", "oficios", "zonas-mundo", "skills", "clas", "clas-historia"].map(name => get(name).catch(() => null)));
  catalog = { zones, animals:trades?.animais, clans, lore };
  recipeBook = buildRecipeBook(craft, gathering, trades, zones);
  recipeBookComplete = Boolean(craft && trades);
  const places = [...(craft?.locais ?? []), ...(gathering?.minas ?? []), ...(gathering?.locais_novos ?? [])];
  const areaNames = new Map((zones?.areas ?? []).map(area => [area.id, area.nome]));
  const categoryNames = new Map((zones?.categorias ?? []).map(area => [area.id, area.nome]));
  const items = new Map([...(gathering?.minerios ?? []), ...(craft?.itens ?? [])].map(item => [item.id, item]));
  for (const item of items.values()) {
    const exact = places.filter(place => item.locais?.includes(place.id) || place.recursos?.some(resource => resource.item === item.id)).map(place => place.nome);
    const bands = (gathering?.faixas ?? []).filter(band => item.regioes?.includes(band.categoria) && (band.bioma && item.bioma !== band.bioma ? band.ranks_base || band.ranks : band.ranks).includes(item.rank) && (!item.areas?.length || item.areas.includes(band.area)));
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
  return [craft, gathering, trades, zones, skills, clans, lore].every(Boolean);
}

if (location.protocol !== "file:") import("./oauth.js").then(({ observeSession, db }) => {
  if (!db) return;
  let revision = 0;
  observeSession(async user => {
    activeUser = user?.uid;
    const read = ++revision;
    for (const [key, record] of records) {
      if (record.url.startsWith("arvore_habilidade.html?skill=")) records.delete(key);
    }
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

async function currentFicha() {
  const uid = activeUser;
  if (!uid) return null;
  try {
    readFicha ??= (await import("./ficha-ativa.js")).fichaAtiva;
    const { ficha } = await readFicha(uid);
    return uid === activeUser ? ficha : null;
  } catch {
    return null;
  }
}

function find(query) {
  const terms = words(query);
  if (!terms.length) return [];
  return Array.from(records.values()).flatMap(record => {
    const scores = terms.map(term => record.titleWords.includes(term) ? 12
      : record.keys.includes(term) ? 9
      : term.length >= 4 && record.titleWords.some(candidate => candidate.startsWith(term)) ? 9
      : term.length >= 5 && record.keys.some(candidate => candidate.startsWith(term)) ? 6
      : record.text.includes(term) ? 2 : 0);
    const matches = scores.filter(Boolean).length;
    const hasStrongMatch = scores.some(score => score >= 6);
    const coversTitle = record.titleWords.length > 0 && record.titleWords.every(word => terms.includes(word));
    const named = record.titleWords.some(word => word.length >= 5 && terms.includes(word));
    return (coversTitle || named || matches >= Math.ceil(terms.length / 2)) && hasStrongMatch
      ? [{ ...record, score:scores.reduce((a, b) => a + b, 0) + matches * 5 + record.priority + (coversTitle ? 10 : 0) }]
      : [];
  }).sort((a, b) => b.score - a.score).slice(0, 3);
}

let resourceJob;
let wikiJob;
let ranksJob;
let resourcesReady = false;
let wikiReady = false;

function loadGuideData() {
  if (!resourcesReady) resourceJob ??= importCatalogs().then(ready => { resourcesReady = ready; }).finally(() => { resourceJob = null; });
  if (!wikiReady) wikiJob ??= loadWikiCatalog().then(data => { importWiki(data); wikiReady = true; }).finally(() => { wikiJob = null; });
  // O Rank definido pela staff vale mais que o da obra. A lista fica uma hora guardada no navegador.
  ranksJob ??= import("./wiki-ranks.js?v=revisao1").then(({ listClassifiedJutsus }) => listClassifiedJutsus()).then(ranks => { officialRanks = ranks; })
    .catch(error => { console.warn("Ranks da staff indisponíveis.", error); });
  return Promise.allSettled([resourceJob, wikiJob, ranksJob]).then(() => resourcesReady && wikiReady);
}

async function waitForGuideData() {
  let timeout;
  try {
    return await Promise.race([
      loadGuideData(),
      new Promise(resolve => { timeout = setTimeout(() => resolve(false), 8000); })
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

export function mountGuide(root, { embedded = false } = {}) {
  root.classList.add("guide-chat");
  if (embedded) root.classList.add("guide-chat--panel");
  if (!root.querySelector("#guide-form")) {
    root.innerHTML = `<div class="guide-questions" aria-label="Exemplos de perguntas">
      <button type="button">Bola de Fogo contra Parede de Água</button>
      <button type="button">Onde encontro Madeira Densa?</button>
      <button type="button">Quantos fillers para rank C?</button>
      <button type="button">Quando vira a semana dos fillers?</button>
      <button type="button">Como funciona a guarda?</button>
      <button type="button">Como construir no Povoado?</button>
      <button type="button">Receita de Pomada Simples</button>
      <button type="button">Como subo de nível?</button>
      <button type="button">Como entro em uma vila?</button>
    </div>
    <div id="guide-log" class="guide-log" role="log" aria-label="Conversa" tabindex="0">
      <div class="guide-message guide-welcome">Oi! Sou o Shogunito, assistente virtual em treinamento do RPG Shogun Jidai. Posso tirar dúvidas de XP, ficha e vilas, calcular fillers, consultar clãs e presas por território, comparar jutsus e verificar receitas e ingredientes. Se houver mais de uma possibilidade, eu te mostro as opções. As perguntas ficam guardadas sem o seu nome, para a staff melhorar as respostas.</div>
    </div>
    <form id="guide-form" class="guide-form">
      <label for="guide-question">Sua pergunta</label>
      <input id="guide-question" type="search" maxlength="400" required autocomplete="off">
      <button type="submit">Perguntar</button>
    </form>`;
  }
  const log = root.querySelector("#guide-log");
  const form = root.querySelector("#guide-form");
  const input = root.querySelector("#guide-question");
  const submit = form.querySelector("button");
  let combatContext = null;
  let focusedTechniques = [];
  let pendingTechnique = null;
  let pendingRecipe = null;
  let focusedRecipe = null;
  let pendingTraining = "";
  const conversation = [];
  let lastAnswer = null;
  loadGuideData();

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
    link.href = new URL(url, import.meta.url).href;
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
    response.replaceChildren(title);
    if (analysis.materialRows?.length) {
      const list = document.createElement("ul");
      list.setAttribute("aria-label", "Materiais e onde conseguir");
      for (const material of analysis.materialRows) {
        const row = document.createElement("li");
        row.textContent = [material.label, material.detail].filter(Boolean).join(" · ");
        if (material.sources.length) {
          const links = document.createElement("div");
          links.className = "guide-sources";
          for (const [label, url] of material.sources) links.append(reference(label, url));
          row.append(links);
        }
        list.append(row);
      }
      response.append(list);
    }
    for (const [entries, tag] of [[analysis.ingredients, "ul"], [analysis.steps, "ol"]]) {
      if (!entries?.length) continue;
      const list = document.createElement(tag);
      if (tag === "ul") list.setAttribute("aria-label", "Ingredientes");
      for (const text of entries) {
        const row = document.createElement("li");
        row.textContent = text;
        list.append(row);
      }
      response.append(list);
    }
    const sources = document.createElement("div");
    sources.className = "guide-sources";
    sources.setAttribute("aria-label", "Referências da Wiki");
    for (const [label, url] of analysis.sources) sources.append(reference(label, url));
    response.append(sources);
  }

  function renderAi(response, answer) {
    const text = document.createElement("p");
    text.className = "guide-ai-text";
    text.textContent = answer.text;
    response.replaceChildren(text);
    if (!answer.sources.length) return;
    const sources = document.createElement("div");
    sources.className = "guide-sources";
    sources.setAttribute("aria-label", "Referências da Wiki");
    for (const [title, url] of answer.sources) sources.append(reference(title, url));
    const notice = document.createElement("small");
    notice.className = "guide-ai-notice";
    notice.textContent = "Resposta escrita por IA com base na Wiki. Confira os links antes de decidir algo na cena.";
    response.append(sources, notice);
  }

  // A Wiki não traz a resposta: diz isso e mostra os verbetes próximos só como pista.
  function renderMissing(response, question, request, matches) {
    response.textContent = "Não encontrei essa regra escrita na Wiki, então prefiro não chutar. Tente com outras palavras ou diga o nome do jutsu, clã ou item.";
    const asked = words(question);
    const near = (request?.slots.flatMap(slot => slot.article ?? slot.options).map(article => [article.name, `index.html#${encodeURIComponent(article.id)}`])
      ?? matches.map(match => [match.title, match.url])).filter(([title]) => words(title).some(word => word.length >= 4 && asked.includes(word)));
    if (!near.length) return;
    const label = document.createElement("p");
    label.textContent = "Verbetes com nome parecido, sem garantia de ser o que você procura:";
    const links = document.createElement("div");
    links.className = "guide-sources";
    links.append(...near.slice(0, 3).map(([title, url]) => reference(title, url)));
    response.append(label, links);
  }

  function showReport(response, answer, comment = "") {
    const report = document.createElement("form");
    report.className = "guide-report";
    const label = document.createElement("label");
    label.textContent = "O que está errado? A staff vai conferir.";
    const text = document.createElement("textarea");
    text.maxLength = 500;
    text.rows = 2;
    text.value = comment;
    label.append(text);
    const send = document.createElement("button");
    send.textContent = "Enviar para a staff";
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    report.append(label, send, status);
    report.addEventListener("submit", async event => {
      event.preventDefault();
      const uid = activeUser;
      if (!uid) {
        status.replaceChildren("Para enviar, ", reference("entre na sua conta", "login.html"), ".");
        return;
      }
      send.disabled = true;
      status.textContent = "Enviando…";
      try {
        const { enviarAviso } = await import("./guia-avisos.js?v=avisos1");
        await enviarAviso({ ...answer, uid, fichaId:(await currentFicha())?.id ?? uid, comentario:text.value });
        answer.reported = true;
        report.replaceChildren("Aviso enviado. A resposta ficou pendente para a staff validar.");
      } catch (error) {
        console.error(error);
        send.disabled = false;
        status.textContent = error instanceof RangeError ? error.message : "Não consegui enviar o aviso. Tente de novo daqui a pouco.";
      }
    });
    response.append(report);
    text.focus({ preventScroll:true });
  }

  function offerReport(response, answer) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "guide-report-open";
    button.textContent = "Resposta errada?";
    button.onclick = () => {
      button.remove();
      showReport(response, answer);
      log.scrollTop = log.scrollHeight;
    };
    response.append(button);
  }

  function submitChoice(number) {
    if ((!pendingTechnique && !pendingRecipe) || submit.disabled) return;
    input.value = String(number);
    form.requestSubmit();
  }

  function showChoices(response, options) {
    const choices = document.createElement("div");
    choices.className = "guide-choices";
    for (const [index, option] of options.entries()) {
      const button = document.createElement("button");
      button.type = "button";
      const attributes = option.kind === "puppet" ? ` · ${option.clan.name} · Rank ${option.rank}`
        : option.kind === "bento" ? ` · Rank ${option.rank}` : "";
      button.textContent = `${index + 1}. ${option.name}${attributes}`;
      button.onclick = () => submitChoice(index + 1);
      choices.append(button);
    }
    response.append(choices);
  }

  function presentRecipe(response, request) {
    combatContext = null;
    focusedTechniques = [];
    pendingTechnique = null;
    if (request.kind === "choices") {
      pendingRecipe = request;
      focusedRecipe = request.clan ? { clan:request.clan } : null;
      response.textContent = "Qual destas receitas você quer preparar?";
      showChoices(response, request.options);
      return;
    }
    pendingRecipe = null;
    if (request.kind === "ingredient-validation") {
      if (!recipeBookComplete) {
        response.textContent = "O catálogo de receitas ainda não carregou por completo. Tente novamente em instantes.";
        return;
      }
      if (request.recipe) focusedRecipe = { recipe:request.recipe, phase:request.phase, clan:request.recipe.clan };
      renderAnalysis(response, request.analysis);
    } else if (request.kind === "recipe") {
      focusedRecipe = { recipe:request.recipe, phase:request.phase, clan:request.recipe.clan };
      renderAnalysis(response, describeRecipe(request.recipe, recipeBook, request.phase));
    } else if (request.kind === "puppet-overview") {
      focusedRecipe = null;
      renderAnalysis(response, {
        title:"Receitas de marionetes",
        steps:[
          ...(request.unavailable ? ["Não encontrei essa combinação de clã, rank e modelo."] : []),
          ...puppetClans.map(clan => `${clan.name}. ${clan.rule}`),
          "Diga o clã e o rank ou o nome do modelo. Posso mostrar o total dos ingredientes e onde encontrá-los."
        ],
        sources:[["Ver marionetes por clã e rank", puppetWiki]]
      });
    } else {
      focusedRecipe = null;
      response.textContent = recipeBookComplete
        ? "Não encontrei uma receita para esse nome. Me diga o item exato ou o rank e a região, se for um bento."
        : "O catálogo de receitas ainda não carregou por completo. Tente a pergunta de novo em instantes.";
      const links = document.createElement("p");
      links.append(reference("Consultar receitas na Wiki", "catalogo.html#receitas"));
      response.append(links);
    }
  }

  function presentTechniques(response, request) {
    focusedRecipe = null;
    const slot = request.slots.findIndex(entry => !entry.article && entry.options.length);
    if (slot >= 0) {
      const options = request.slots[slot].options;
      pendingTechnique = { request, slot, options };
      combatContext = null;
      response.textContent = options.length === 1 ? "Não achei com certeza o que você pediu. É esta a técnica?"
        : `Não achei com certeza o que você pediu. É alguma destas técnicas${request.slots.length > 1 ? slot === 0 ? " para o primeiro jutsu" : " para o segundo jutsu" : ""}? Se não for, responda "nenhuma".`;
      showChoices(response, options);
      return;
    }
    pendingTechnique = null;
    focusedTechniques = request.slots.map(entry => entry.article);
    const [first, second] = focusedTechniques;
    const knownMatch = first.id === fireballId && second?.id === "parede-de-agua";
    const analysis = knownMatch ? analyzeCombatQuestion(`Bola de Fogo contra Parede de Água. ${request.text}`)
      : second ? compareTechniques(first, second, request.text)
        : first.id === fireballId ? fireballQuestion(request.text) : describeTechnique(first, request.text);
    const official = !second && officialRanks.get(first.id);
    if (official) analysis.steps = [`Rank no Shogun Jidai · ${official}`, ...analysis.steps.filter(step => !step.startsWith("Rank na fonte"))];
    combatContext = analysis.context ?? null;
    renderAnalysis(response, analysis);
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || submit.disabled) return;
    submit.disabled = true;
    input.value = "";
    const chooser = pendingRecipe ?? pendingTechnique;
    const selection = chooser ? confirmChoice(question, chooser.options) : null;
    log.querySelectorAll(".guide-choices button:not(:disabled)").forEach(button => { button.disabled = true; });
    message(selection?.name ?? question, true);
    const response = message("Consultando a Wiki…");
    let origin = "busca";
    let contested = false;
    try {
      if (pendingRecipe) {
        if (selection) {
          presentRecipe(response, { kind:"recipe", recipe:selection, phase:pendingRecipe.phase });
          return;
        }
        if (/^(?:sim|isso|isso mesmo|opcao\s*\d*|\d+)\s*[.!?]*$/i.test(question)) {
          presentRecipe(response, pendingRecipe);
          return;
        }
        pendingRecipe = null;
      }
      if (selection) {
        const { request, slot } = pendingTechnique;
        request.slots[slot].article = selection;
        presentTechniques(response, request);
        return;
      }
      if (pendingTechnique) {
        const reply = normalize(question).trim().replace(/[.!?]+$/, "");
        if (/^(?:sim|isso|isso mesmo|certo|opcao\s*\d*|\d+)$/.test(reply)) {
          presentTechniques(response, pendingTechnique.request);
          return;
        }
        pendingTechnique = null;
        if (/^(?:nao|nenhuma|outra|nenhuma delas)$/.test(reply)) {
          response.textContent = "Me dê outro detalhe da técnica, como o elemento, o nome em japonês ou o que ela faz, para eu buscar de novo.";
          return;
        }
      }
      if (lastAnswer && complaint.test(normalize(question).trim())) {
        contested = true;
        if (lastAnswer.reported) {
          response.textContent = "Esse aviso já está com a staff.";
          return;
        }
        response.textContent = "Posso ter errado. Se quiser, mando minha última resposta para a staff validar.";
        showReport(response, lastAnswer, question);
        return;
      }
      const weekly = weeklyTrainingAnswer(question);
      if (weekly) {
        response.textContent = weekly.message;
        response.append(document.createElement("br"), reference(...weekly.links[0]));
        return;
      }
      if (pendingTraining && /\b(?:nivel|lvl|lv|level|nv|basico|intermediario|avancado|mestre|rank|complexidade)\b|^[edcbas]$/i.test(normalize(question))) {
        const reply = /^[edcbas]$/i.test(question) ? "rank " + question : question;
        const answer = trainingAnswer(pendingTraining + " " + reply, await currentFicha());
        pendingTraining = answer.needsDetails ? pendingTraining + " " + reply : "";
        response.textContent = answer.message;
        response.append(document.createElement("br"), reference(...answer.links[0]));
        return;
      }
      pendingTraining = "";
      const expedition = expeditionAnswer(question);
      if (expedition) {
        focusedTechniques = [];
        focusedRecipe = null;
        combatContext = null;
        response.textContent = expedition.message;
        response.style.whiteSpace = "pre-line";
        const links = document.createElement("div");
        links.className = "guide-sources";
        for (const [title, url] of expedition.links) links.append(reference(title, url));
        response.append(links);
        return;
      }
      const recipe = recipeRequest(question, recipeBook, focusedRecipe);
      if (recipe && recipe.kind !== "unknown") {
        presentRecipe(response, recipe);
        return;
      }
      const analysis = analyzeCombatQuestion(question, combatContext);
      if (analysis?.context?.kind === "barrier" && combatContext?.kind === "barrier" && /\d/.test(question)) {
        combatContext = analysis.context;
        renderAnalysis(response, analysis);
        return;
      }
      const complete = await waitForGuideData();
      const resolvedRecipe = recipeRequest(question, recipeBook, focusedRecipe);
      const unknownRecipe = resolvedRecipe?.kind === "unknown";
      if (resolvedRecipe && !(aiEnabled && unknownRecipe)) {
        presentRecipe(response, resolvedRecipe);
        return;
      }
      const query = normalize(question);
      const training = trainingQuestion(question);
      const subject = modifierAnswer(question, /\bmodificador/.test(query) ? await currentFicha() : null)
        ?? contaAnswer(question, catalog.clans?.clas?.map(({ id }) => id))
        ?? areaQuery(question, catalog.zones, catalog.animals)
        ?? clanQuery(question, catalog.clans, catalog.lore);
      const bento = /\bbentos?\b/.test(query) && !/\b(?:ingredientes?|receitas?|preparo|preparar|fazer|serve|cozinhar|fabricar|instabilidade|exaustao|stacks?|cansaco)\b/.test(query);
      const answer = training ? trainingAnswer(question, await currentFicha(), techniqueRequest(question, techniqueIndex)?.slots[0]?.article)
        : subject ?? (bento ? {
          message:"O bentô alimenta um viajante durante a rota. Leve um por pessoa, do rank exigido pela viagem ou superior. Você pode prepará-lo na própria cena. Uma caçada ou expedição simples até rank C na sua região dispensa bentô se durar menos de um dia inteiro.",
          links:[["Bentos e receitas", "oficios.html#bentos"], ["Regra de viagem", "exploracao.html#bentos-em-cena"]]
        } : null);
      // Com a IA ligada, ela responde quando falta o nome do clã ("meu clã") ou quando a pergunta só cita o clã e é de outro assunto.
      const leaveToAi = answer && answer === subject && (answer.open || answer.links[0]?.[1] === "clas.html");
      if (answer && !(aiEnabled && leaveToAi)) {
        if (training && answer.needsDetails) pendingTraining = question;
        focusedTechniques = [];
        focusedRecipe = null;
        combatContext = null;
        response.textContent = answer.message;
        response.style.whiteSpace = "pre-line";
        const links = document.createElement("div");
        links.className = "guide-sources";
        for (const [title, url] of answer.links) links.append(reference(title, url));
        response.append(links);
        return;
      }
      const matches = find(question);
      const request = techniqueRequest(question, techniqueIndex, focusedTechniques);
      const firstMatch = matches[0];
      const catalogMatch = firstMatch && !firstMatch.url.startsWith("index.html#") && firstMatch.titleWords.every(word => words(question).includes(word));
      const picked = request?.slots.some(slot => slot.article);
      // Cálculos e verbetes certos continuam na busca. A IA fica com as perguntas abertas e, se falhar, a busca segue daqui.
      // "Como aprender o Gatsuga" junta o verbete com a regra de fillers, então também vai para a IA.
      // "8 portões com Tsuuga" é pergunta de combo, não pedido da ficha do jutsu.
      const combo = /\b(?:portao|portoes|respirac\w+)\b/.test(query) && /\b(?:tsu+ga|gatsu+ga|jutsus?|armas?|dano|acumul\w+|som\w+|combin\w+|juntos?)\b/.test(query) && firstMatch?.url.startsWith("regras.html");
      const learning = /\b(?:aprend\w+|trein\w+|domin(?:ar|o))\b/.test(query);
      const named = picked && !learning && !combo && request.slots.every(({ article }) => article && [article.name, article.japanese].some(name =>
        name && words(name).length && words(name).every(word => words(question).includes(word))));
      if (aiEnabled && !analysis && !named) {
        const written = await askAi(question, conversation, currentFicha);
        if (written) {
          origin = "ia";
          focusedTechniques = [];
          focusedRecipe = null;
          combatContext = null;
          if (written.missing) renderMissing(response, question, request, matches);
          else renderAi(response, written);
          return;
        }
        if (unknownRecipe) {
          presentRecipe(response, resolvedRecipe);
          return;
        }
        if (leaveToAi) {
          response.textContent = (answer.open ? "Não achei exatamente o que você perguntou. Esta é a ficha do clã que você citou:\n\n" : "") + answer.message;
          response.style.whiteSpace = "pre-line";
          response.append(document.createElement("br"), reference(...answer.links[0]));
          return;
        }
      }
      const strongReference = firstMatch && firstMatch.titleWords.some(word => word.length >= 5 && words(question).includes(word));
      if (request && !combo && (picked || (!catalogMatch && !strongReference && !analysis))) {
        presentTechniques(response, request);
        return;
      }
      combatContext = analysis?.context ?? null;
      if (analysis) {
        renderAnalysis(response, analysis);
        return;
      }
      focusedTechniques = [];
      const asked = words(question).filter(word => !/^(?:jutsu|tecnica|cla|item)s?$/.test(word));
      const covered = matches.some(match => match.titleWords.every(word => asked.includes(word))
        || asked.every(word => [...match.titleWords, ...match.keys].some(key => key.startsWith(word)) || match.text.includes(word)));
      response.textContent = matches.length ? covered ? "Encontrei estas referências na Wiki."
        : "Não achei exatamente o que você pediu. Estes verbetes são parecidos, mas podem não ser o que você procura:"
        : !complete ? "Ainda não consegui carregar todo o acervo. Envie a pergunta de novo para tentar outra vez."
          : "Não achei o que você descreveu. Se for um jutsu, me diga o elemento, como ele funciona ou parte do nome. Posso mostrar as possibilidades para você confirmar.";
      for (const result of matches) {
        const section = document.createElement("article");
        const link = reference(result.title, result.url);
        const answer = document.createElement("p");
        answer.textContent = result.answer;
        answer.style.whiteSpace = "pre-line";
        section.append(link, answer);
        response.append(section);
      }
    } catch (error) {
      console.error(error);
      response.textContent = "A consulta ficou indisponível. Recarregue a página para tentar de novo.";
    } finally {
      if (!contested) {
        const answer = response.textContent;
        conversation.push({ pergunta:question, resposta:answer.slice(0, 350) });
        if (conversation.length > 2) conversation.shift();
        // Número solto é só a escolha de uma opção da lista.
        if (origin === "busca" && !/^\s*\d+\s*$/.test(question)) noteAnswer(question, answer, !/^(?:Não achei|Não encontrei|Ainda não consegui|A consulta ficou)/.test(answer));
        // A escolha de uma opção é só um passo da pergunta. O aviso vale para a resposta final.
        if (!pendingTechnique && !pendingRecipe) {
          lastAnswer = { pergunta:question, resposta:response.innerText, origem:origin };
          offerReport(response, lastAnswer);
        }
      }
      submit.disabled = false;
      log.scrollTop = log.scrollHeight;
    }
  });
  root.querySelectorAll(".guide-questions button").forEach(button => {
    button.onclick = () => {
      input.value = button.textContent;
      form.requestSubmit();
    };
    button.disabled = false;
  });
  input.placeholder = "";
  input.disabled = false;
  submit.disabled = false;
  return input;
}

const standaloneGuide = document.getElementById("guide-root") ?? document.querySelector(".wiki-guide");
if (standaloneGuide) mountGuide(standaloneGuide, { embedded:document.documentElement.dataset.guideEmbedded === "true" });
