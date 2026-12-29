// Página Clãs: lê data/clas.json (só clãs disponíveis; bloqueados não aparecem), data/clas-historia.json
// (história de cada clã e perguntas e respostas) e data/zonas-mundo.json (base no mapa e líder NPC, ou conselheiro e casa perdida dos clãs errantes).
import { PONTOS_EXTRAS_DE_CLA_ATIVOS, efeitoVisivelDoCla } from "./clan-pontos.js?v=sem-extras1";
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
  part.append(el("h2", title), ...children);
  return part;
}

const ATTR_LABELS = {
  FOR: "Força (FOR)", AGI: "Agilidade (AGI)", PER: "Percepção (PER)",
  CON: "Constituição (CON)", INT: "Intelecto (INT)", ESP: "Espírito (ESP)",
  CTR: "Controle de Chakra (CTR)", POT: "Potência (POT)"
};

function partnerAttributes(entry) {
  const intro = el("p", `Parceiro: ${entry.parceiro}. Em uma ação do shinobi, use os atributos dele; numa ação independente, consulte a ficha do parceiro. Uma técnica conjunta segue o teste e os custos descritos nela.`);
  const table = el("table", "", "clan-attribute-table");
  const head = el("thead");
  const header = el("tr");
  header.append(el("th", "Atributo"), el("th", "Influência neste clã"));
  head.append(header);
  const body = el("tbody");
  for (const [key, label] of Object.entries(ATTR_LABELS)) {
    const row = el("tr");
    row.append(el("th", label), el("td", entry.atributos[key]));
    body.append(row);
  }
  table.append(head, body);
  return section("Atributos do shinobi e do parceiro", intro, table, el("p", entry.nota, "clan-attribute-note"));
}

// Jutsus de referência do clã (data/clas-jutsus.json, gerado por tools/clas/gerar-jutsus-clas.py).
const GRUPOS_DE_JUTSU = [
  ["marca", "Técnicas do clã", "Técnicas ligadas ao próprio clã na obra."],
  ["estilo", "Mesmo estilo ou linhagem", "Usadas por outros ninjas na obra, mas com o mesmo estilo ou linhagem do clã."],
  ["usados", "Outras técnicas usadas por membros na obra", "Não são exclusivas do clã. Servem de inspiração."]
];

function jutsusDoCla(clan) {
  const grupos = jutsusClas.clas?.[clan.id];
  if (!grupos) return section("Jutsus do clã", el("p", "Este clã ainda não tem jutsus de referência na wiki."));
  const partes = [el("p", "Referências para montar o seu ninja. O jutsu ainda precisa ser aprendido em cena e aprovado pela ADM.")];
  const listas = [];
  for (const [chave, titulo, explicacao] of GRUPOS_DE_JUTSU) {
    const itens = grupos[chave] || [];
    if (!itens.length) continue;
    const grupo = el("details", "", "clan-jutsus");
    const resumo = el("summary", `${titulo} (${itens.length})`);
    const lista = el("ul");
    for (const item of itens) {
      const [id, quem] = Array.isArray(item) ? item : [item];
      const [nome, naturezas] = jutsusClas.jutsus[id];
      const linha = el("li");
      const link = el("a", nome);
      link.href = `index.html#${encodeURIComponent(id)}`;
      linha.append(link);
      const detalhe = [naturezas, quem && `usado por ${quem.slice(0, 3).join(", ")}${quem.length > 3 ? " e outros" : ""}`].filter(Boolean).join(" · ");
      if (detalhe) linha.append(el("small", detalhe));
      linha.dataset.busca = normalize(`${nome} ${detalhe}`);
      lista.append(linha);
    }
    grupo.open = !listas.length;
    grupo.append(resumo, el("p", explicacao), lista);
    listas.push({ grupo, resumo, titulo, total: itens.length, linhas: [...lista.children], aberto: grupo.open });
  }
  if (listas.reduce((soma, item) => soma + item.total, 0) > 15) {
    const campo = el("input", "", "clan-jutsus-busca");
    campo.type = "search";
    campo.placeholder = "Filtrar por nome, natureza ou personagem";
    campo.setAttribute("aria-label", `Filtrar jutsus do clã ${clan.id}`);
    const vazio = el("p", "Nenhum jutsu deste clã corresponde ao filtro.");
    vazio.hidden = true;
    vazio.setAttribute("role", "status");
    campo.addEventListener("input", () => {
      const termo = normalize(campo.value.trim());
      let achados = 0;
      for (const item of listas) {
        let visiveis = 0;
        for (const linha of item.linhas) {
          linha.hidden = !linha.dataset.busca.includes(termo);
          if (!linha.hidden) visiveis++;
        }
        achados += visiveis;
        item.grupo.hidden = !visiveis;
        item.grupo.open = termo ? visiveis > 0 : item.aberto;
        item.resumo.textContent = `${item.titulo} (${termo ? `${visiveis} de ${item.total}` : item.total})`;
      }
      vazio.hidden = achados > 0;
    });
    partes.push(campo, vazio);
  }
  const secao = section("Jutsus do clã", ...partes, ...listas.map(item => item.grupo));
  secao.dataset.semLinksCla = "";
  return secao;
}

// Regras de marionetes por clã (data/clas-marionetes.json): blocos com texto, tabela, lista, nota e exemplo.
function marionetesDoCla(blocos) {
  const partes = blocos.flatMap(bloco => {
    const nos = [el("h3", bloco.titulo), ...(bloco.texto || []).map(texto => el("p", texto))];
    if (bloco.tabela) {
      const tabela = el("table", "", "clan-attribute-table");
      const cabecalho = el("tr");
      for (const titulo of bloco.tabela.cab) {
        const celula = el("th", titulo);
        celula.scope = "col";
        cabecalho.append(celula);
      }
      const topo = el("thead");
      topo.append(cabecalho);
      const corpo = el("tbody");
      for (const [primeira, ...resto] of bloco.tabela.linhas) {
        const linha = el("tr");
        const titulo = el("th", primeira);
        titulo.scope = "row";
        linha.append(titulo, ...resto.map(valor => el("td", valor)));
        corpo.append(linha);
      }
      tabela.append(topo, corpo);
      const rolagem = el("div", "", "clan-tabela-rolagem");
      rolagem.tabIndex = 0;
      rolagem.setAttribute("role", "region");
      rolagem.setAttribute("aria-label", bloco.titulo);
      rolagem.append(tabela);
      nos.push(rolagem);
    }
    if (bloco.lista) {
      const lista = el("ul");
      lista.append(...bloco.lista.map(texto => el("li", texto)));
      nos.push(lista);
    }
    if (bloco.exemplo) nos.push(el("pre", bloco.exemplo, "clan-exemplo"));
    if (bloco.nota) nos.push(el("p", bloco.nota, "clan-attribute-note"));
    return nos;
  });
  const modelos = el("a", "Ver modelos e receitas de marionetes");
  modelos.href = "oficios.html#marionetes";
  const rodape = el("p");
  rodape.append(modelos);
  const secao = section("Marionetes em combate", ...partes, rodape);
  secao.classList.add("clan-marionetes");
  secao.dataset.semLinksCla = "";
  return secao;
}

function lugarDosGlobais() {
  const texto = el("p", "Clã global: não tem base própria. O ninja escolhe a região onde nasce e mora no "), link = el("a", "bairro neutro dos clãs globais");
  link.href = "historia.html#bairros-globais";
  texto.append(link, document.createTextNode(" dela."));
  return texto;
}

function card(clan) {
  const box = el("section", "", "clan-card");
  box.id = slug(clan.id);
  box.append(el("h1", clan.id));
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
  } else if (errantes.has(clan.id)) {
    const { area, lugar, ruina, conselheiro } = errantes.get(clan.id), info = el("div", "", "clan-base");
    const refugio = assentamentos.find(item => item.area === area), lar = el("p");
    const link = el("a", refugio?.name || "assentamento errante");
    link.href = refugio ? `historia.html#${refugio.id}` : "historia.html";
    lar.append(document.createTextNode("Clã errante: não tem líder nem base. Os membros vivem espalhados pelos assentamentos errantes, a maioria em "), link, document.createTextNode("."));
    info.append(lar);
    if (conselheiro) {
      const linha = el("p", "", "clan-lider");
      linha.append(el("b", "Conselheiro (NPC): "), document.createTextNode(`${conselheiro.nome} · nível ${conselheiro.nivel}. ${conselheiro.especializacao} ${conselheiro.jeito} Ajuda quem o procurar, mas não manda em ninguém.`));
      info.append(linha);
    }
    const perdido = el("p"), como = el("a", "Como reencontrar e reerguer");
    como.href = `#perguntas/${slug("Como reencontro e reergo a casa do meu clã errante?")}`;
    perdido.append(el("b", `Casa perdida: ${lugar}. `), document.createTextNode(`${ruina} `), como, document.createTextNode("."));
    info.append(perdido);
    box.append(section("Onde vive", info));
  } else if (clan.regiao === "Globais") {
    box.append(section("Onde vive", lugarDosGlobais()));
  }
  const regras = [];
  if (clan.passiva) regras.push(el("p", clan.passiva, "clan-passiva"));
  if (PONTOS_EXTRAS_DE_CLA_ATIVOS && clan.bonus_arvore) {
    const tree = el("p", "", "clan-arvore");
    tree.append(el("b", "Árvore: "), document.createTextNode(clan.bonus_arvore));
    regras.push(tree);
  }
  const efeito = efeitoVisivelDoCla(clan.efeito);
  if (efeito) regras.push(el("p", efeito));
  if (Array.isArray(clan.especies) && clan.especies.length) {
    const lista = el("ul", "", "clan-especies");
    for (const esp of clan.especies) {
      const item = el("li");
      item.append(el("b", esp.nome), document.createTextNode(`: imune a ${esp.imune}, fraca a ${esp.fraca}. ${esp.onde[0].toUpperCase()}${esp.onde.slice(1)}.`));
      if (esp.url && /^https:\/\//.test(esp.url)) {
        const ref = el("a", esp.ref || "referência");
        ref.href = esp.url; ref.target = "_blank"; ref.rel = "noopener";
        item.append(document.createTextNode(" Inspirada em: "), ref, document.createTextNode("."));
      }
      lista.append(item);
    }
    regras.push(el("p", "Espécies de inseto:", "clan-passiva"), lista);
  }
  if (clan.revisao) regras.push(el("p", "Em revisão: " + clan.revisao, "clan-revisao"));
  if (regras.length) box.append(section("Passiva e regras", ...regras));
  if (marionetes[clan.id]) box.append(marionetesDoCla(marionetes[clan.id]));
  if (partnerRules[clan.id]) box.append(partnerAttributes(partnerRules[clan.id]));
  if (jutsusClas) box.append(jutsusDoCla(clan));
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

const [data, lore, zonas, partnerRules, jutsusClas, marionetes, assentamentos] = await Promise.all([
  fetch("data/clas.json?v=revisao1").then(r => r.json()),
  fetch("data/clas-historia.json?v=revisao1").then(r => r.json()).catch(() => ({})),
  fetch("data/zonas-mundo.json?v=errantes1").then(r => r.json()).catch(() => ({})),
  fetch("data/clas-parceiros.json?v=royale1").then(r => r.json()),
  fetch("data/clas-jutsus.json?v=1").then(r => r.ok ? r.json() : null).catch(() => null),
  fetch("data/clas-marionetes.json?v=revisao1").then(r => r.ok ? r.json() : {}).catch(() => ({})),
  fetch("data/assentamentos-errantes.json?v=1").then(r => r.ok ? r.json() : []).catch(() => [])
]);
const bases = new Map((zonas.clas_pontos || []).map(point => [point.cla, point]));
const errantes = new Map((zonas.clas_errantes || []).map(clan => [clan.cla, clan]));
const areas = new Map((zonas.areas || []).map(area => [area.id, area]));
regionFilter.append(new Option("Todas", ""));
data.regioes.forEach(region => regionFilter.append(new Option(region, region)));

function clanLink(clan, className) {
  const link = el("a", clan.id, className);
  link.href = "#" + slug(clan.id);
  return link;
}

function render() {
  const query = normalize(search.value.trim());
  const region = regionFilter.value;
  const shown = data.clas.filter(clan => (!region || clan.regiao === region) &&
    (!query || normalize([clan.id, clan.passiva, efeitoVisivelDoCla(clan.efeito), PONTOS_EXTRAS_DE_CLA_ATIVOS ? clan.bonus_arvore : "", lore.clas?.[clan.id], bases.get(clan.id)?.nome_local, bases.get(clan.id)?.lider?.nome, errantes.get(clan.id)?.lugar, errantes.get(clan.id)?.conselheiro?.nome].join(" ")).includes(query)));
  article.replaceChildren();
  list.replaceChildren();
  const selectedId = location.hash.slice(1);
  const selected = data.clas.find(clan => slug(clan.id) === selectedId);
  const faqSelected = selectedId === "perguntas" || selectedId.startsWith("perguntas/");
  const selectedQuestion = faqSelected && lore.perguntas?.find(item => `perguntas/${slug(item.p)}` === selectedId);
  const home = el("a", "Todos os clãs");
  home.href = "#inicio";
  if (!selected && !faqSelected) home.setAttribute("aria-current", "page");
  list.append(home);
  const faqLink = el("a", "Perguntas e respostas");
  faqLink.href = "#perguntas";
  if (faqSelected) faqLink.setAttribute("aria-current", "page");
  if (lore.perguntas?.length) list.append(faqLink);
  const intro = el("div", "", "howto");
  intro.append(el("h2", "Clãs do Shogun Jidai"));
  intro.append(el("p", "Consulte a região, a história e a passiva de cada clã disponível."));
  if (selected) {
    const back = el("a", "← Todos os clãs", "wiki-topic-back");
    back.href = "#inicio";
    article.append(back, el("p", `Clãs · ${selected.regiao}`, "category"), card(selected));
  } else if (faqSelected && lore.perguntas?.length) {
    const back = el("a", selectedQuestion ? "← Perguntas e respostas" : "← Todos os clãs", "wiki-topic-back");
    back.href = selectedQuestion ? "#perguntas" : "#inicio";
    article.append(back);
    const faq = el("section", "", "clan-faq");
    faq.id = "perguntas";
    faq.append(el("h1", selectedQuestion?.p || "Perguntas e respostas"));
    if (selectedQuestion) faq.append(el("p", selectedQuestion.r));
    else {
      const grid = el("div", "", "wiki-topic-grid");
      for (const item of lore.perguntas) {
        const entry = el("a", item.p, "wiki-topic-link");
        entry.href = `#perguntas/${slug(item.p)}`;
        grid.append(entry);
      }
      faq.append(grid);
    }
    article.append(faq);
  } else {
    article.append(intro);
    if (!query && !region && lore.perguntas?.length) {
      const link = el("a", "Perguntas e respostas", "wiki-topic-link");
      link.href = "#perguntas";
      article.append(link);
    }
  }
  for (const name of data.regioes) {
    const clans = shown.filter(clan => clan.regiao === name);
    if (!clans.length) continue;
    list.append(el("h3", name));
    const grid = el("div", "", "wiki-topic-grid");
    for (const clan of clans) {
      const link = clanLink(clan);
      if (selected === clan) link.setAttribute("aria-current", "page");
      list.append(link);
      const entry = clanLink(clan, "wiki-topic-link");
      if (clan.passiva) entry.append(el("small", clan.passiva));
      grid.append(entry);
    }
    if (!selected && !faqSelected) article.append(el("h2", name, "clan-region"), grid);
  }
  if (!shown.length && !selected && !faqSelected) article.append(el("p", "Nenhum clã corresponde à busca."));
  status.textContent = `${shown.length} de ${data.clas.length} clãs`;
  document.title = `${selected?.id || selectedQuestion?.p || (faqSelected ? "Perguntas sobre clãs" : "Clãs")} | Wiki Shogun Jidai`;
  document.querySelector('meta[name="description"]').content = selected
    ? [selected.id, selected.regiao, selected.passiva, efeitoVisivelDoCla(selected.efeito)].filter(Boolean).join(" · ").slice(0, 300)
    : "Wiki do Shogun Jidai: clãs, regiões e passivas.";
}
function filter() {
  if (location.hash && location.hash !== "#inicio") history.replaceState(null, "", "#inicio");
  render();
}
search.addEventListener("input", filter);
regionFilter.addEventListener("change", filter);
document.getElementById("craft-search").addEventListener("submit", event => {
  event.preventDefault();
  article.querySelector(".wiki-topic-grid a")?.click();
});
render();
window.addEventListener("hashchange", () => {
  render();
  article.scrollIntoView({ block: "start" });
});
