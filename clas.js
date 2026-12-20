// Página Clãs: lê data/clas.json (só clãs disponíveis; bloqueados não aparecem).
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

function card(clan) {
  const box = el("section", "", "clan-card");
  box.id = slug(clan.id);
  box.append(el("h2", clan.id));
  if (clan.passiva) box.append(el("p", clan.passiva, "clan-passiva"));
  if (clan.bonus_arvore) {
    const tree = el("p", "", "clan-arvore");
    tree.append(el("b", "Árvore: "), document.createTextNode(clan.bonus_arvore));
    box.append(tree);
  }
  if (clan.efeito) box.append(el("p", clan.efeito));
  if (clan.revisao) box.append(el("p", "Em revisão: " + clan.revisao, "clan-revisao"));
  return box;
}

const res = await fetch("data/clas.json?v=clas1");
const data = await res.json();
regionFilter.append(new Option("Todas", ""));
data.regioes.forEach(region => regionFilter.append(new Option(region, region)));

function render() {
  const query = normalize(search.value.trim());
  const region = regionFilter.value;
  const shown = data.clas.filter(clan => (!region || clan.regiao === region) &&
    (!query || normalize([clan.id, clan.passiva, clan.efeito, clan.bonus_arvore].join(" ")).includes(query)));
  article.replaceChildren();
  list.replaceChildren();
  const intro = el("div", "", "howto");
  intro.append(el("h2", "Clãs do Shogun Jidai"));
  intro.append(el("p", "Cada clã tem uma região, uma passiva e, em alguns casos, um bônus na árvore de habilidades. Pontos de bônus \"só em\" uma árvore são dados uma vez e só podem ser gastos nela. Clãs bloqueados não aparecem aqui."));
  article.append(intro);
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
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
