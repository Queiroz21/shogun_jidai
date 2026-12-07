// Wiki de craft e coleta: lê data/craft.json (gerado do Guia 3 por tools/craft/gerar-craft.py).
// Rotas: #regioes, #itens, #receitas, #predios, #regiao/<id>, #item/<id>, #local/<id>, #receita/<id>, #predio/<id>.
const DATA_URL = "data/craft.json?v=craft1";
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[c]);
const fold = value => String(value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[‑-]/g, " ").toLowerCase();

const TYPE_LABEL = {
  recurso:"Recurso natural", madeira:"Madeira", "erva-medicinal":"Erva medicinal", "erva-venenosa":"Erva venenosa",
  erva:"Erva (tipo não definido)", consumivel:"Item criado", insumo:"Insumo de receita", minerio:"Minério"
};
const CATEGORY_LABEL = { "erva-medicinal":"erva medicinal", "erva-venenosa":"erva venenosa", "erva-neutralizadora":"erva neutralizadora", erva:"erva" };
const REGION_COLOR = { fogo:"#ff7a45", ventos:"#e6c35c", relampago:"#a98bff", agua:"#4fb6ff", pedra:"#a7a29a" };

const article = document.getElementById("article");
const list = document.getElementById("list");
const status = document.getElementById("search-status");
const search = document.getElementById("search");
const regionFilter = document.getElementById("region-filter");
const typeFilter = document.getElementById("type-filter");
const rankFilter = document.getElementById("rank-filter");

let data, item, region, place, recipe, building;

const rankTag = rank => rank ? `<span class="rank">${esc(rank)}</span>` : "";
const pend = text => `<span class="pill pendente">${esc(text)}</span>`;
const link = (kind, id, label) => `<a href="#${kind}/${encodeURIComponent(id)}">${esc(label)}</a>`;
const itemLink = id => item.get(id) ? link("item", id, item.get(id).nome) : esc(id);
const regionLink = id => region.get(id) ? link("regiao", id, region.get(id).nome) : esc(id);
const placeLink = id => place.get(id) ? link("local", id, place.get(id).nome) : esc(id);
const recipeLink = id => recipe.get(id) ? link("receita", id, item.get(recipe.get(id).produz.item)?.nome || id) : esc(id);

// Posição de cada local: X-Y do JSON se existir; senão um anel em volta da âncora da região (provisório).
function placePosition(entry) {
  if (entry.posicao) return { ...entry.posicao, provisoria:false };
  const siblings = data.locais.filter(other => other.regiao === entry.regiao && !other.posicao);
  const index = siblings.indexOf(entry), anchor = region.get(entry.regiao).ancora;
  const angle = (index / siblings.length) * Math.PI * 2 - Math.PI / 2;
  return { x:anchor.x + Math.cos(angle) * 6.5, y:anchor.y + Math.sin(angle) * 9.5, provisoria:true };
}

function worldMap({ regions = [], places = [] } = {}) {
  const zones = data.regioes.map(entry => {
    const on = regions.includes(entry.id);
    return `<span class="zone${on ? " ativa" : ""}" style="left:${entry.ancora.x}%;top:${entry.ancora.y}%;--zone:${REGION_COLOR[entry.id]}"></span>
      <a class="zone-label" href="#regiao/${entry.id}" style="left:${entry.ancora.x}%;top:${entry.ancora.y}%;--zone:${REGION_COLOR[entry.id]}">${esc(entry.nome.replace(/Região d[oa]s? /, ""))}</a>`;
  }).join("");
  const pins = data.locais.map(entry => {
    const pos = placePosition(entry), on = places.includes(entry.id);
    if (places.length && !on && !regions.includes(entry.regiao)) return "";
    return `<a class="pin${on ? " ativa" : ""}${on && places.length === 1 ? " solo" : ""}" href="#local/${entry.id}" style="left:${pos.x}%;top:${pos.y}%" aria-label="${esc(entry.nome)}">📍<span>${esc(entry.nome)}</span></a>`;
  }).join("");
  const anyProvisional = data.locais.some(entry => !entry.posicao);
  return `<div class="craft-map"><img src="assets/ninja-world-map.png" alt="Mapa mundi com as regiões de coleta">${zones}${pins}</div>
    ${anyProvisional ? `<p class="craft-map-note">Círculos = área sugerida de cada região. Os pinos dos locais estão em posição provisória (o guia não dá X-Y); a posição certa entra no campo <code>posicao</code> do JSON.</p>` : ""}`;
}

function facts(rows) {
  return `<aside class="facts"><dl>${rows.filter(([, value]) => value).map(([label, value]) => `<dt>${esc(label)}</dt><dd>${value}</dd>`).join("")}</dl></aside>`;
}

// Quais ervas servem para um ingrediente genérico ("2× erva medicinal" no rank da receita) e onde achar.
function eligibleFor(ingredient) {
  const types = ingredient.categoria === "erva-neutralizadora" ? ["erva-medicinal"] :
    ingredient.categoria === "erva" ? ["erva-medicinal", "erva-venenosa"] : [ingredient.categoria];
  return data.itens.filter(entry => types.includes(entry.tipo) && entry.rank === ingredient.rank);
}

function ingredientChain(ingredient) {
  if (ingredient.item) {
    const entry = item.get(ingredient.item);
    const where = entry.locais.length ? `coleta em ${entry.locais.map(placeLink).join(", ")}` :
      entry.regioes.length ? `região ${entry.regioes.map(regionLink).join(", ")}` :
      entry.receita ? `criado pela receita ${recipeLink(entry.receita)}` : pend("origem pendente");
    return `<li><strong>${ingredient.qtd}× ${itemLink(ingredient.item)}</strong> ${rankTag(entry.rank)} — ${where}</li>`;
  }
  const options = eligibleFor(ingredient);
  const note = ingredient.categoria === "erva-neutralizadora" ? " (a que neutraliza o veneno alvo)" : "";
  return `<li><strong>${ingredient.qtd}× ${esc(CATEGORY_LABEL[ingredient.categoria])} rank ${esc(ingredient.rank)}</strong>${note} — qualquer uma destas:
    <ul>${options.map(entry => `<li>${itemLink(entry.id)} — ${entry.locais.length ? entry.locais.map(placeLink).join(", ") : pend("sem local no guia")}</li>`).join("") || `<li>${pend("nenhuma erva desse rank no guia")}</li>`}</ul></li>`;
}

// ---------------- Páginas ----------------
function regionPage(entry) {
  const own = data.itens.filter(other => other.regioes.includes(entry.id));
  const table = (rows, withVisual) => `<table class="craft"><thead><tr><th>Rank</th><th>Nome</th><th>${withVisual ? "Visual" : "Função"}</th></tr></thead><tbody>
    ${rows.map(other => `<tr><td>${rankTag(other.rank)}</td><td>${itemLink(other.id)}</td><td>${esc(withVisual ? other.visual || "—" : other.funcao || "—")}</td></tr>`).join("")}</tbody></table>`;
  const places = data.locais.filter(other => other.regiao === entry.id);
  const zones = entry.zonas.join(", ");
  return `<p class="category">Região de coleta</p><h1>${esc(entry.nome)}</h1><p class="intro">${esc(entry.bioma)}</p>
    ${worldMap({ regions:[entry.id], places:places.map(other => other.id) })}
    <div class="content"><div>
      <h2>Locais de coleta</h2>
      ${places.length ? `<ul class="chain">${places.map(other => `<li><strong>${placeLink(other.id)}</strong>${other.perigo ? ` — perigo: ${esc(other.perigo)}` : ""}<ul>${other.recursos.map(r => `<li>${rankTag(r.rank)} ${itemLink(r.item)}${r.chance ? ` (${esc(r.chance)})` : ""}</li>`).join("")}</ul></li>`).join("")}</ul>` : `<p>${pend("O guia não lista locais de coleta nesta região")}</p>`}
      <h2>Recursos naturais</h2>${table(own.filter(other => other.tipo === "recurso"))}
      <h2>Madeiras</h2>${table(own.filter(other => other.tipo === "madeira"), true)}
    </div>${facts([["Zonas do mapa-mundi", `${esc(zones)} <span class="pill sugerido">sugerido</span>`], ["Local principal", entry.local_base ? esc(entry.local_base) : pend("nenhum")], ["Itens na região", String(own.length)]])}</div>`;
}

function placePage(entry) {
  const pos = placePosition(entry);
  return `<p class="category">Local de coleta · ${regionLink(entry.regiao)}</p><h1>${esc(entry.nome)}</h1><p class="intro">${esc(entry.descricao)}</p>
    ${worldMap({ regions:[entry.regiao], places:[entry.id] })}
    <div class="content"><div><h2>O que se coleta</h2>
      <table class="craft"><thead><tr><th>Rank</th><th>Item</th><th>Tipo</th><th>Chance</th></tr></thead><tbody>
      ${entry.recursos.map(r => { const other = item.get(r.item); return `<tr><td>${rankTag(r.rank)}</td><td>${itemLink(r.item)}</td><td class="${other.tipo === "erva-venenosa" ? "veneno" : ""}">${esc(TYPE_LABEL[other.tipo])}</td><td>${esc(r.chance || "—")}</td></tr>`; }).join("")}
      </tbody></table></div>
    ${facts([["Região", regionLink(entry.regiao)], ["Perigo", esc(entry.perigo || "—")], ["Posição no mapa", pos.provisoria ? pend("provisória") : `X ${pos.x} · Y ${pos.y}`]])}</div>`;
}

function itemPage(entry) {
  const usedIn = [...new Set(entry.usado_em)];
  const cures = data.itens.filter(other => other.antidoto === entry.id);
  const produced = entry.receita ? recipe.get(entry.receita) : null;
  const where = [...entry.locais.map(placeLink)];
  return `<p class="category">${esc(TYPE_LABEL[entry.tipo] || entry.tipo)}${entry.subtipo ? ` · ${esc(entry.subtipo)}` : ""}</p>
    <img class="sprite" src="${esc(entry.loja?.icone || "")}" alt="" onerror="this.hidden=true">
    <h1>${esc(entry.nome)} ${rankTag(entry.rank)}</h1>
    ${entry.funcao ? `<p class="intro">${esc(entry.funcao)}</p>` : ""}
    ${entry.regioes.length ? worldMap({ regions:entry.regioes, places:entry.locais }) : ""}
    <div class="content"><div>
      ${produced ? `<h2>Como criar</h2>${recipeBody(produced)}` : ""}
      ${where.length ? `<h2>Onde coletar</h2><p>${where.join(", ")}</p>` : entry.regioes.length ? `<h2>Onde coletar</h2><p>Em qualquer ponto da ${entry.regioes.map(regionLink).join(", ")} (o guia não dá um local específico).</p>` : ""}
      ${entry.origem ? `<h2>Origem</h2><p>${entry.origem === "pendente" ? pend("o guia não diz de onde vem") : esc(entry.origem)}</p>` : ""}
      ${entry.tipo === "erva-venenosa" ? `<h2>Antídoto</h2><p>${entry.antidoto ? itemLink(entry.antidoto) : entry.antidoto_regra ? esc(entry.antidoto_regra) : pend("o guia não define")}</p>` : ""}
      ${cures.length ? `<h2>Neutraliza</h2><p class="veneno">${cures.map(other => itemLink(other.id)).join(", ")}</p>` : ""}
      ${usedIn.length ? `<h2>Usado em</h2><p>${usedIn.map(recipeLink).join(", ")}</p>` : ""}
      ${["erva-medicinal", "erva-venenosa"].includes(entry.tipo) ? `<h2>Serve como ingrediente genérico</h2><p>${data.receitas.filter(r => r.ingredientes.some(i => i.categoria && i.rank === entry.rank && eligibleFor(i).includes(entry))).map(r => recipeLink(r.id)).join(", ") || "—"}</p>` : ""}
    </div>${facts([
      ["Id", `<code>${esc(entry.id)}</code>`], ["Rank", rankTag(entry.rank) || "—"],
      ["Regiões", entry.regioes.map(regionLink).join(", ") || "—"],
      ["Também escrito", entry.aliases.map(esc).join(", ")],
      ["Visual", esc(entry.visual)],
      ["Preço na loja", entry.loja?.preco != null ? `${entry.loja.preco} 💰` : pend("pendente")],
      ["Fonte", entry.so_no_local ? `${pend("só aparece na lista de locais")}` : ""]
    ])}</div>`;
}

function recipeBody(entry) {
  return `<p>${entry.ingredientes.map(i => `${i.qtd}× ${i.item ? itemLink(i.item) : esc(CATEGORY_LABEL[i.categoria])}`).join(" + ")} → <strong>${entry.produz.qtd} ${esc(entry.produz.unidade)}</strong></p>
    <p><strong>Efeito:</strong> ${esc(entry.efeito)}${entry.observacoes ? `<br><strong>Obs.:</strong> ${esc(entry.observacoes)}` : ""}</p>
    <h3>Cadeia de criação</h3><ul class="chain">${entry.ingredientes.map(ingredientChain).join("")}</ul>
    <p><strong>Onde se faz:</strong> ${pend("o guia não diz (prédio/estação pendente)")}</p>`;
}

function recipePage(entry) {
  const product = item.get(entry.produz.item);
  return `<p class="category">Receita ${esc(entry.versao)} · rank ${esc(entry.rank)}</p><h1>${esc(product.nome)} ${rankTag(entry.rank)}</h1>
    <div class="content"><div>${recipeBody(entry)}</div>${facts([["Produz", itemLink(product.id)], ["Versão", esc(entry.versao)], ["Id", `<code>${esc(entry.id)}</code>`]])}</div>`;
}

function buildingPage(entry) {
  const build = entry.construcao;
  return `<p class="category">Prédio da vila · ${entry.fase ? `fase ${entry.fase}` : "livre"}${entry.melhora ? ` · melhoria de ${link("predio", entry.melhora, data.predios.find(p => p.id === entry.melhora)?.nome || entry.melhora)}` : ""}</p>
    <h1>${esc(entry.nome)}</h1>
    <div class="content"><div><h2>Materiais de construção</h2>
      ${build.materiais.length ? `<ul class="chain">${build.materiais.map(ingredientChain).join("")}</ul>` : `<p>${pend(build.nota || "custo pendente")}</p><p>Assim que o custo for definido (ex.: madeira por rank, minério, pedra), a cadeia de coleta aparece aqui com os locais e regiões de cada material.</p>`}
      <h2>O que produz</h2><p>${pend("o guia não liga receitas a prédios")}</p>
    </div>${facts([["Id", `<code>${esc(entry.id)}</code>`], ["Fase", entry.fase ? String(entry.fase) : "livre"], ["Grupo", esc(entry.grupo)], ["Nível", entry.nivel ? String(entry.nivel) : ""]])}</div>`;
}

function overview(tab) {
  const intro = {
    regioes:["Regiões de coleta", "Cinco regiões do Guia 3, com recursos por rank, madeiras e locais de coleta. Toque numa região no mapa."],
    itens:["Itens", `${data.itens.length} itens: recursos, madeiras, ervas, venenos, insumos, minérios e itens criados.`],
    receitas:["Receitas", "Receitas V1 (E a C) e V2 (B a SS), com a cadeia de coleta de cada ingrediente."],
    predios:["Prédios", `${data.predios.length} prédios da vila. Custos de construção ainda não definidos.`]
  }[tab];
  return `<p class="category">Craft e coleta</p><h1>${esc(intro[0])}</h1><p class="intro">${esc(intro[1])}</p>${worldMap()}`;
}

// ---------------- Lista lateral ----------------
function entries(tab) {
  if (tab === "regioes") return [
    ...data.regioes.map(e => ({ href:`#regiao/${e.id}`, label:e.nome, sub:e.bioma, regions:[e.id], text:e.nome + " " + e.bioma })),
    ...data.locais.map(e => ({ href:`#local/${e.id}`, label:`📍 ${e.nome}`, sub:region.get(e.regiao).nome, regions:[e.regiao], text:e.nome + " " + e.recursos.map(r => item.get(r.item).nome).join(" ") }))
  ];
  if (tab === "receitas") return data.receitas.map(e => ({ href:`#receita/${e.id}`, label:item.get(e.produz.item).nome, sub:`${e.versao} · rank ${e.rank}`, rank:e.rank, text:item.get(e.produz.item).nome }));
  if (tab === "predios") return data.predios.map(e => ({ href:`#predio/${e.id}`, label:e.nome, sub:e.fase ? `fase ${e.fase}` : `livre · ${e.grupo}`, text:e.nome }));
  return data.itens.map(e => ({ href:`#item/${e.id}`, label:e.nome, sub:`${TYPE_LABEL[e.tipo]}${e.rank ? " · " + e.rank : ""}`, rank:e.rank, type:e.tipo, regions:e.regioes, text:[e.nome, ...e.aliases, e.funcao].join(" ") }));
}

let currentTab = "regioes";
function renderList() {
  const query = fold(search.value).trim();
  const tab = query ? "todos" : currentTab;
  let rows = tab === "todos" ? ["regioes", "itens", "receitas", "predios"].flatMap(entries) : entries(tab);
  rows = rows.filter(row => (!query || fold(row.text + " " + row.label).includes(query))
    && (!regionFilter.value || (row.regions || []).includes(regionFilter.value))
    && (!typeFilter.value || row.type === typeFilter.value)
    && (!rankFilter.value || row.rank === rankFilter.value));
  status.textContent = `${rows.length} resultado${rows.length === 1 ? "" : "s"}`;
  list.innerHTML = rows.slice(0, 400).map(row => `<a href="${row.href}"${location.hash === row.href ? " aria-current=\"page\"" : ""}>${esc(row.label)}<small>${esc(row.sub)}</small></a>`).join("");
}

function route() {
  const [kind, raw] = location.hash.slice(1).split("/");
  const id = decodeURIComponent(raw || "");
  if (["regioes", "itens", "receitas", "predios"].includes(kind)) currentTab = kind;
  if (kind === "regiao") currentTab = "regioes"; if (kind === "local") currentTab = "regioes";
  if (kind === "item") currentTab = "itens"; if (kind === "receita") currentTab = "receitas"; if (kind === "predio") currentTab = "predios";
  document.querySelectorAll(".craft-tabs a").forEach(a => a.toggleAttribute("aria-current", a.dataset.tab === currentTab));
  const page = kind === "regiao" && region.get(id) ? regionPage(region.get(id))
    : kind === "local" && place.get(id) ? placePage(place.get(id))
    : kind === "item" && item.get(id) ? itemPage(item.get(id))
    : kind === "receita" && recipe.get(id) ? recipePage(recipe.get(id))
    : kind === "predio" && building.get(id) ? buildingPage(building.get(id))
    : overview(currentTab);
  article.innerHTML = page;
  renderList();
  if (raw) window.scrollTo({ top:0 });
}

function fillSelect(select, label, options) {
  select.innerHTML = `<option value="">${label}</option>` + options.map(([value, text]) => `<option value="${esc(value)}">${esc(text)}</option>`).join("");
}

fetch(DATA_URL).then(response => { if (!response.ok) throw new Error(response.status); return response.json(); }).then(json => {
  data = json;
  item = new Map(data.itens.map(e => [e.id, e]));
  region = new Map(data.regioes.map(e => [e.id, e]));
  place = new Map(data.locais.map(e => [e.id, e]));
  recipe = new Map(data.receitas.map(e => [e.id, e]));
  building = new Map(data.predios.map(e => [e.id, e]));
  fillSelect(regionFilter, "Todas", data.regioes.map(e => [e.id, e.nome]));
  fillSelect(typeFilter, "Todos", Object.entries(TYPE_LABEL));
  fillSelect(rankFilter, "Todos", data.ranks.map(r => [r, r]));
  [search, regionFilter, typeFilter, rankFilter].forEach(el => el.addEventListener("input", renderList));
  document.getElementById("craft-search").addEventListener("submit", event => { event.preventDefault(); list.querySelector("a")?.click(); });
  window.addEventListener("hashchange", route);
  route();
}).catch(error => {
  article.innerHTML = `<p role="alert">Não foi possível carregar os dados de craft (${esc(error.message)}).</p>`;
});
