// Página Clãs: lê data/clas.json (só clãs disponíveis; bloqueados não aparecem), data/clas-historia.json
// (história de cada clã e perguntas e respostas) e data/zonas-mundo.json (base no mapa e líder NPC).
const article = document.getElementById("article");
const list = document.getElementById("list");
const search = document.getElementById("search");
const regionFilter = document.getElementById("region-filter");
const status = document.getElementById("search-status");
const normalize = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const slug = text => normalize(text).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function section(title, ...children) {
  const part = el("div", "", "clan-secao");
  part.append(el("h3", title), ...children);
  return part;
}

function card(clan) {
  const box = el("section", "", "clan-card");
  box.id = slug(clan.id);
  box.append(el("h2", clan.id));
  const historia = lore.clas?.[clan.id];
  if (historia) box.append(section("História", el("p", historia, "clan-historia")));
  const estilo = lore.estilo?.[clan.id];
  if (estilo) box.append(section("Estilo de luta", el("p", estilo)));
  const base = bases.get(clan.id);
  if (base) {
    const info = el("div", "", "clan-base");
    const title = el("p");
    title.append(el("b", "Base: "));
    const place = el("a", base.nome_local || clan.id);
    place.href = "mapa.html";
    title.append(place, document.createTextNode(` · Povoado · `));
    const area = el("a", areas.get(base.area)?.nome || base.area);
    area.href = `craft.html#zona/${encodeURIComponent(base.area)}`;
    title.append(area, document.createTextNode(` (${clan.regiao})`));
    info.append(title);
    if (base.descricao) info.append(el("p", base.descricao));
    if (base.lider) {
      const leader = el("p", "", "clan-lider");
      leader.append(el("b", "Líder (NPC): "), document.createTextNode(`${base.lider.nome} · nível ${base.lider.nivel}. ${base.lider.especializacao} ${base.lider.jeito || ""}`.trim()));
      info.append(leader);
    }
    box.append(section("Onde vive", info));
  } else if (clan.regiao === "Globais") {
    box.append(section("Onde vive", el("p", "Clã global: não tem base no mapa; seus membros estão espalhados pelo mundo e escolhem onde nascer.")));
  }
  const regras = [];
  if (clan.passiva) regras.push(el("p", clan.passiva, "clan-passiva"));
  if (clan.bonus_arvore) {
    const tree = el("p", "", "clan-arvore");
    tree.append(el("b", "Árvore: "), document.createTextNode(clan.bonus_arvore));
    regras.push(tree);
  }
  if (clan.efeito) regras.push(el("p", clan.efeito));
  if (clan.revisao) regras.push(el("p", "Em revisão: " + clan.revisao, "clan-revisao"));
  if (regras.length) box.append(section("Passiva e regras", ...regras));
  const perguntas = lore.faq?.[clan.id];
  if (perguntas?.length) {
    const lista = perguntas.map(([pergunta, resposta]) => {
      const item = el("details");
      item.append(el("summary", pergunta), el("p", resposta));
      return item;
    });
    box.append(section("Perguntas rápidas", ...lista));
  }
  return box;
}

const [data, lore, zonas] = await Promise.all([
  fetch("data/clas.json?v=clas1").then(r => r.json()),
  fetch("data/clas-historia.json?v=historia2").then(r => r.json()).catch(() => ({})),
  fetch("data/zonas-mundo.json?v=clas3").then(r => r.json()).catch(() => ({}))
]);
const bases = new Map((zonas.clas_pontos || []).map(point => [point.cla, point]));
const areas = new Map((zonas.areas || []).map(area => [area.id, area]));
regionFilter.append(new Option("Todas", ""));
data.regioes.forEach(region => regionFilter.append(new Option(region, region)));

function render() {
  const query = normalize(search.value.trim());
  const region = regionFilter.value;
  const shown = data.clas.filter(clan => (!region || clan.regiao === region) &&
    (!query || normalize([clan.id, clan.passiva, clan.efeito, clan.bonus_arvore, lore.clas?.[clan.id], bases.get(clan.id)?.nome_local, bases.get(clan.id)?.lider?.nome].join(" ")).includes(query)));
  article.replaceChildren();
  list.replaceChildren();
  const intro = el("div", "", "howto");
  intro.append(el("h2", "Clãs do Shogun Jidai"));
  intro.append(el("p", "Cada clã tem uma região, uma passiva e, em alguns casos, um bônus na árvore de habilidades. Pontos de bônus \"só em\" uma árvore são dados uma vez e só podem ser gastos nela. Clãs bloqueados não aparecem aqui."));
  article.append(intro);
  if (!query && !region && lore.perguntas?.length) {
    const faq = el("section", "", "clan-faq");
    faq.id = "perguntas";
    faq.append(el("h2", "Perguntas e respostas"));
    for (const item of lore.perguntas) {
      const entry = el("details");
      entry.append(el("summary", item.p), el("p", item.r));
      faq.append(entry);
    }
    article.append(faq);
  }
  for (const name of data.regioes) {
    const clans = shown.filter(clan => clan.regiao === name);
    if (!clans.length) continue;
    article.append(el("h2", name, "clan-region"));
    list.append(el("h3", name));
    for (const clan of clans) {
      article.append(card(clan));
      const link = el("a", clan.id);
      link.href = "#" + slug(clan.id);
      list.append(link);
    }
  }
  status.textContent = `${shown.length} de ${data.clas.length} clãs`;
}
search.addEventListener("input", render);
regionFilter.addEventListener("change", render);
render();
const goToHash = () => { if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); };
window.addEventListener("hashchange", goToHash);
goToHash();
