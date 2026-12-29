// invocacoes-arvore.js — regras de visibilidade e desenho da Árvore de Invocações.
// Sem Firebase aqui: recebe o catálogo (data/invocacoes.json) e o que está na ficha.

export const RANKS = ["E", "D", "C", "B", "A", "S"];
// Cada nível de afinidade = 1 subrank. 6 subranks por rank: nível 0 = E·E, nível 6 = D·E ... nível 35 = S·S.
export const NIVEIS_POR_RANK = 6;
const NIVEL_MAX = RANKS.length * NIVEIS_POR_RANK - 1;
// Nível 36: rank S completo, a afinidade que o Modo Sábio pede.
export const NIVEL_SABIO = NIVEL_MAX + 1;

// Afinidade para completar cada rank (os 6 subranks) e passar ao seguinte. Completar o S leva ao Modo Sábio.
export const AFINIDADE_DO_RANK = { E: 2000, D: 5000, C: 10000, B: 17000, A: 26000, S: 40000 };
// Afinidade total para alcançar o nível. Dentro do rank, os 6 degraus custam o mesmo.
export function xpForLevel(nivel) {
  const n = Math.min(nivel, NIVEL_SABIO), completos = Math.floor(n / NIVEIS_POR_RANK);
  const antes = RANKS.slice(0, completos).reduce((soma, rank) => soma + AFINIDADE_DO_RANK[rank], 0);
  return antes + Math.ceil((AFINIDADE_DO_RANK[RANKS[completos]] ?? 0) * (n % NIVEIS_POR_RANK) / NIVEIS_POR_RANK);
}
export function levelFromXp(xp) {
  let nivel = 0;
  while (nivel < NIVEL_SABIO && xpForLevel(nivel + 1) <= (Number(xp) || 0)) nivel++;
  return nivel;
}

const REGIAO_VISUAL = {
  errante:   { selo: "流", cor: "#b8aca1" },
  relampago: { selo: "雷", cor: "#f0cf4f" },
  fogo:      { selo: "火", cor: "#ee7442" },
  agua:      { selo: "水", cor: "#5cb4ef" },
  vento:     { selo: "風", cor: "#83d6a2" },
  terra:     { selo: "土", cor: "#c99a5b" },
  demonios:  { selo: "鬼", cor: "#d34f73" }
};
export const visualRegiao = id => REGIAO_VISUAL[id] || { selo: "召", cor: "#ffae79" };

const normalizar = t => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function progresso(afinidade) {
  const nivel = levelFromXp(afinidade);
  const passo = Math.min(nivel, NIVEL_MAX);
  const rankIdx = Math.floor(passo / NIVEIS_POR_RANK);
  const subIdx = passo % NIVEIS_POR_RANK;
  const proximoNivel = rankIdx < RANKS.length - 1 ? (rankIdx + 1) * NIVEIS_POR_RANK : null;
  return {
    afinidade: Number(afinidade) || 0, nivel, passo, rankIdx, subIdx,
    rank: RANKS[rankIdx], subrank: RANKS[subIdx],
    proximoNivel,
    xpProximo: proximoNivel == null ? null : xpForLevel(proximoNivel),
    // barra do nível atual: do início do nível até o máximo dele
    xpNoNivel: (Number(afinidade) || 0) - xpForLevel(nivel),
    xpDoNivel: xpForLevel(nivel + 1) - xpForLevel(nivel),
    maximo: nivel >= NIVEL_SABIO
  };
}

// Formas da família, com o rank e se a ficha já pode chamar: pela afinidade ou porque a ADM liberou em cena (contrato.formas).
export function formasDaFamilia(animal, contrato) {
  const { rankIdx } = progresso(contrato?.afinidade);
  return (animal?.evolucoes || []).flatMap((ev, i) => ev.formas.map(forma =>
    ({ nome: forma.nome, rank: ev.rank, liberada: i <= rankIdx || !!contrato?.formas?.includes(forma.nome) })));
}

// Contratos que a ADM gravou na ficha (Familia_Invocação: { familia: [{ id, name, afinidade }] }).
export function lerContratos(ficha) {
  const mapa = new Map();
  mapa.cla = normalizar(ficha?.cla);
  Object.values(ficha?.Familia_Invocação || {}).forEach(lista => {
    if (!Array.isArray(lista)) return;
    lista.forEach(item => {
      const reg = typeof item === "string" ? { id: item, name: item, afinidade: 0 } : item;
      [reg?.id, reg?.name].filter(Boolean).forEach(chave => mapa.set(normalizar(chave), reg));
    });
  });
  return mapa;
}

export function estadoDoAnimal(animal, regiao, contratos) {
  const contrato = contratos.get(normalizar(animal.id)) || contratos.get(normalizar(animal.nome));
  const nato = !!animal.cla_nato && normalizar(animal.cla_nato) === contratos.cla;
  if (animal.bloqueada) return { tipo: "bloqueada" };
  if (contrato) return { tipo: "contrato", contrato, nato, prog: progresso(contrato.afinidade) };
  if (nato) return { tipo: "contrato", contrato: { afinidade: 0 }, nato, prog: progresso(0) };
  if (animal.cla_exclusivo) return { tipo: "exclusiva" };
  if (regiao.tipo === "demonios") return { tipo: "selado" };
  if (!animal.evolucoes?.length) return { tipo: "em-breve" };
  return { tipo: "sem-contrato" };
}

const fmt = n => Number(n || 0).toLocaleString("pt-BR");

function barraAfinidade(prog, grande = false) {
  const wrap = el("div", `inv-afin${grande ? " grande" : ""}`);
  const pct = prog.maximo ? 100 : Math.max(0, Math.min(100, (prog.xpNoNivel / prog.xpDoNivel) * 100));
  const rot = el("div", "inv-afin-rot");
  rot.append(el("span", null, grande ? `Afinidade · nível ${prog.nivel}` : `Nível ${prog.nivel}`));
  rot.append(el("span", null, prog.maximo ? "máximo" : `${fmt(prog.xpNoNivel)} / ${fmt(prog.xpDoNivel)}`));
  const barra = el("div", "inv-afin-barra");
  barra.setAttribute("role", "progressbar");
  barra.setAttribute("aria-valuemin", "0");
  barra.setAttribute("aria-valuemax", "100");
  barra.setAttribute("aria-valuenow", String(Math.round(pct)));
  barra.setAttribute("aria-label", `Afinidade no nível ${prog.nivel}`);
  const fill = el("span");
  fill.style.width = `${pct}%`;
  barra.append(fill);
  wrap.append(rot, barra);
  return wrap;
}

// Barra genérica: rótulo à esquerda, valores à direita.
function barraXp(rotulo, atual, maximo, cls = "", emPct = false) {
  const wrap = el("div", `inv-afin ${cls}`.trim());
  const pct = maximo > 0 ? Math.max(0, Math.min(100, (atual / maximo) * 100)) : 100;
  const rot = el("div", "inv-afin-rot");
  rot.append(el("span", null, rotulo), el("span", null, emPct ? `${Math.floor(pct)}%` : `${fmt(Math.min(atual, maximo))} / ${fmt(maximo)}`));
  const barra = el("div", "inv-afin-barra");
  barra.setAttribute("role", "progressbar");
  barra.setAttribute("aria-valuemin", "0");
  barra.setAttribute("aria-valuemax", "100");
  barra.setAttribute("aria-valuenow", String(Math.round(pct)));
  barra.setAttribute("aria-label", rotulo);
  const fill = el("span");
  fill.style.width = `${pct}%`;
  barra.append(fill);
  wrap.append(rot, barra);
  return wrap;
}
export const XP_LINHAGEM = xpForLevel(NIVEL_SABIO);

function resumoFamilia(catalogo, regiao, animal) {
  const base = animal.evolucoes?.[0]?.formas?.[0];
  const info = base ? classeInfo(catalogo, base.classe) : null;
  const itens = [
    ["Tema", animal.tema || "Linhagem errante, sem elemento fixo"],
    ["Região", regiao.nome],
    ["Porte inicial", info ? `${info.descricao} (${info.tamanho_texto})` : "Desconhecido"],
    ["Invocações da família", "Ranks E a S, liberadas conforme a afinidade cresce"]
  ];
  const dl = el("dl", "inv-resumo");
  itens.forEach(([k, v]) => { const d = el("div"); d.append(el("dt", null, k), el("dd", null, v)); dl.append(d); });
  return dl;
}

const el = (tag, cls, texto) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (texto != null) n.textContent = texto;
  return n;
};

function classeInfo(catalogo, codigo) {
  return (catalogo.classificacao_tamanho || []).find(c => c.codigo === codigo);
}

function seloAnimal(animal, regiao, extra = "", oculto = false) {
  const v = visualRegiao(regiao.id);
  const s = el("span", `inv-selo ${extra}`.trim(), oculto ? v.selo : (animal.nome?.[0] || "?"));
  s.style.setProperty("--cor", v.cor);
  s.setAttribute("aria-hidden", "true");
  return s;
}

/* ---------- abas de região ---------- */
export function desenharAbas(container, catalogo, contratos, ativa, aoEscolher) {
  container.replaceChildren();
  catalogo.regioes.forEach(regiao => {
    const v = visualRegiao(regiao.id);
    const firmados = regiao.invocacoes.filter(a => estadoDoAnimal(a, regiao, contratos).tipo === "contrato").length;
    const b = el("button", "inv-aba");
    b.type = "button";
    b.style.setProperty("--cor", v.cor);
    b.setAttribute("aria-pressed", String(regiao.id === ativa));
    b.append(el("span", "inv-aba-selo", v.selo), el("span", "inv-aba-nome", regiao.nome));
    const cont = el("span", "inv-aba-cont", regiao.tipo === "demonios" && !firmados ? "selado" : `${firmados}/${regiao.invocacoes.length}`);
    b.append(cont);
    b.addEventListener("click", () => aoEscolher(regiao.id));
    container.append(b);
    if (regiao.id === ativa) requestAnimationFrame(() => b.scrollIntoView({ block: "nearest", inline: "nearest" }));
  });
}

/* ---------- grade de famílias ---------- */
export function desenharFamilias(container, catalogo, regiao, contratos, aberta, aoAbrir) {
  container.replaceChildren();
  const v = visualRegiao(regiao.id);
  container.style.setProperty("--cor", v.cor);
  regiao.invocacoes.forEach(animal => {
    const estado = estadoDoAnimal(animal, regiao, contratos);
    const card = el("button", `inv-card estado-${estado.tipo}`);
    card.type = "button";
    card.setAttribute("aria-expanded", String(animal.id === aberta));
    card.style.setProperty("--cor", v.cor);

    const topo = el("div", "inv-card-topo");
    const ocultoTotal = estado.tipo === "selado";
    topo.append(seloAnimal(animal, regiao, "", ocultoTotal));
    const tit = el("div", "inv-card-tit");
    tit.append(el("strong", null, ocultoTotal ? "Família selada" : animal.nome));
    tit.append(el("small", null, ocultoTotal ? "Só por pacto com a ADM" : (animal.tema || regiao.nome)));
    topo.append(tit);
    card.append(topo);

    const base = animal.evolucoes?.[0]?.formas?.[0];
    if (estado.tipo === "contrato") {
      const p = estado.prog;
      card.append(barraXp("Afinidade total", p.afinidade, XP_LINHAGEM, "total", true));
      card.append(el("p", "inv-card-linha", `Rank ${p.rank} · subrank ${p.subrank}`));
      card.append(barraAfinidade(p));
    } else if (estado.tipo === "sem-contrato" && base) {
      const info = classeInfo(catalogo, base.classe);
      card.append(el("p", "inv-card-linha", `Porte inicial: ${info ? info.tamanho_texto : base.classe}`));
    } else if (estado.tipo === "bloqueada") {
      card.append(el("p", "inv-card-linha", animal.descricao || "Bloqueada pela ADM"));
    } else if (estado.tipo === "em-breve") {
      card.append(el("p", "inv-card-linha", "Linhagem ainda em criação"));
    }

    if (estado.tipo === "exclusiva") card.append(el("p", "inv-card-linha", `Só para o clã ${animal.cla_exclusivo}`));
    const chip = {
      contrato: estado.nato ? "Contrato de nascença" : estado.contrato?.papel === "aluno" ? `Aluno de ${estado.contrato.mestreNick || "um líder"}` : "Contrato firmado", "sem-contrato": "Sem contrato",
      selado: "Selado", bloqueada: "Bloqueada", "em-breve": "Em breve", exclusiva: `Clã ${animal.cla_exclusivo}`
    }[estado.tipo];
    card.append(el("span", `inv-chip chip-${estado.tipo}`, chip));
    card.addEventListener("click", () => aoAbrir(animal.id));
    container.append(card);
  });
}

/* ---------- pergaminho (detalhe da família) ---------- */
function noForma(catalogo, forma, status, rankIdx = null, prog = null) {
  const n = el("article", `inv-forma forma-${status}`);
  const info = classeInfo(catalogo, forma.classe);
  n.append(el("h4", null, forma.nome));
  if (forma.nome_jp) n.append(el("p", "inv-jp", forma.nome_jp));
  const tag = el("span", "inv-classe", forma.classe);
  if (info) tag.title = `${info.descricao} (${info.tamanho_texto})`;
  const meta = el("div", "inv-forma-meta");
  meta.append(tag);
  if (info) meta.append(el("span", "inv-tam", info.tamanho_texto));
  n.append(meta);
  if (prog && rankIdx != null) {
    const ini = xpForLevel(rankIdx * NIVEIS_POR_RANK);
    const fim = xpForLevel((rankIdx + 1) * NIVEIS_POR_RANK);
    const rot = rankIdx < prog.rankIdx ? "Dominada" : `Subrank ${prog.subrank}`;
    n.append(barraXp(rot, Math.max(0, prog.afinidade - ini), fim - ini, "forma", true));
  }
  if (forma.descricao) n.append(el("p", "inv-desc", forma.descricao));
  return n;
}

function noOculto(texto) {
  const n = el("article", "inv-forma forma-oculta");
  n.append(el("span", "inv-oculto-sinal", "？"), el("p", "inv-desc", texto));
  return n;
}

function trilhaAfinidade(prog) {
  const wrap = el("div", "inv-trilha");
  wrap.setAttribute("role", "img");
  wrap.setAttribute("aria-label", `Rank ${prog.rank}, subrank ${prog.subrank}, nível ${prog.nivel} de afinidade`);
  RANKS.forEach((r, ri) => {
    const seg = el("div", "inv-trilha-seg");
    if (ri < prog.rankIdx) seg.classList.add("feito");
    if (ri === prog.rankIdx) seg.classList.add("atual");
    seg.append(el("b", null, r));
    const pips = el("div", "inv-pips");
    RANKS.forEach((_, si) => {
      const p = el("i");
      const idx = ri * NIVEIS_POR_RANK + si;
      if (idx <= prog.passo) p.className = "on";
      if (idx === prog.passo) p.className = "on agora";
      pips.append(p);
    });
    seg.append(pips);
    wrap.append(seg);
  });
  return wrap;
}

// As bolinhas são o subrank, não o rank do animal: diz isso ao lado delas.
function legendaDasBolinhas(prog) {
  const p = el("p", "inv-status-prox", `As bolinhas são os subranks (E, D, C, B, A e S) dentro de cada rank. ${prog.subIdx + 1} de ${NIVEIS_POR_RANK} acesas no rank ${prog.rank}: subrank ${prog.subrank}, e o animal continua rank ${prog.rank}. A família ganha metade do XP das cenas em que participa. `);
  const link = el("a", null, "Entenda a afinidade");
  link.href = "como-invocar.html#afinidade";
  p.append(link);
  return p;
}

export function desenharPergaminho(container, catalogo, regiao, animal, contratos) {
  container.replaceChildren();
  if (!animal) { container.hidden = true; return; }
  container.hidden = false;
  const v = visualRegiao(regiao.id);
  container.style.setProperty("--cor", v.cor);
  const estado = estadoDoAnimal(animal, regiao, contratos);

  const cab = el("header", "inv-perg-cab");
  cab.append(seloAnimal(animal, regiao, "grande", estado.tipo === "selado"));
  const tit = el("div");
  tit.append(el("p", "inv-perg-sup", `${v.selo} ${regiao.nome}`));
  tit.append(el("h2", null, estado.tipo === "selado" ? "Família selada" : animal.nome));
  if (animal.tema && estado.tipo !== "selado") tit.append(el("p", "inv-perg-tema", animal.tema));
  cab.append(tit);
  container.append(cab);

  if (estado.tipo === "selado") {
    container.append(el("p", "inv-aviso", "Os demônios só respondem a quem tem um pacto. A ADM libera o pacto na sua ficha; até lá, nada desta linhagem aparece aqui."));
    return;
  }
  if (estado.tipo === "bloqueada" || estado.tipo === "em-breve") {
    container.append(el("p", "inv-aviso", animal.descricao || "Esta linhagem ainda não está aberta."));
    return;
  }

  const tiers = el("div", "inv-tiers");
  const evolucoes = animal.evolucoes || [];

  if (estado.tipo === "exclusiva") {
    container.append(resumoFamilia(catalogo, regiao, animal));
    container.append(el("p", "inv-aviso inv-aviso-contrato", `Esta família só firma contrato com o clã ${animal.cla_exclusivo}. Os membros do clã já nascem com ela.`));
    return;
  }
  if (estado.tipo === "sem-contrato") {
    container.append(resumoFamilia(catalogo, regiao, animal));
    if (animal.cla_nato) container.append(el("p", "inv-aviso inv-aviso-contrato", `O clã ${animal.cla_nato} já nasce com esta família. Os outros podem conquistar uma vaga de líder ou aprender com um líder.`));
    container.append(el("p", "inv-aviso inv-aviso-contrato", "As invocações desta família ficam ocultas até você firmar um contrato. A ADM registra o contrato na sua ficha. Para chamar o animal, você ainda precisa da skill Invocação Menor 1 e da Técnica de Invocação. Com o tempo, sua afinidade libera invocações melhores."));
    return;
  }

  if (!evolucoes.length) {
    container.append(el("p", "inv-aviso", "Contrato firmado. As invocações desta família ainda estão sendo escritas pela ADM."));
    return;
  }
  const p = estado.prog;
  const status = el("div", "inv-status");
  const linha = el("p", "inv-status-linha");
  linha.append(el("strong", null, `Rank ${p.rank} · subrank ${p.subrank}`));
  linha.append(document.createTextNode(` · nível ${p.nivel} de afinidade (${p.afinidade} XP)`));
  status.append(linha, barraXp(`Afinidade total com ${animal.nome}`, p.afinidade, XP_LINHAGEM, "grande total"), barraAfinidade(p, true), trilhaAfinidade(p), legendaDasBolinhas(p));
  if (p.proximoNivel != null) {
    const falta = Math.max(0, p.xpProximo - p.afinidade);
    status.append(el("p", "inv-status-prox", `Próxima invocação liberada no nível ${p.proximoNivel} (${fmt(p.xpProximo)} de afinidade, faltam ${fmt(falta)}).`));
  } else {
    status.append(el("p", "inv-status-prox", p.maximo ? "Rank S completo: a afinidade com a família está no máximo." : `Todas as invocações da família foram liberadas. Complete o rank S (${fmt(XP_LINHAGEM)} de afinidade) para a parte da afinidade do Modo Sábio.`));
  }
  container.append(status);

  evolucoes.forEach((ev, i) => {
    const t = el("section", "inv-tier");
    if (i < p.rankIdx) t.classList.add("tier-feito");
    if (i === p.rankIdx) t.classList.add("tier-atual");
    if (i > p.rankIdx) t.classList.add("tier-futuro");
    t.append(el("h3", "inv-tier-tit", `Rank ${ev.rank}`));
    const formas = el("div", "inv-formas");
    if (i <= p.rankIdx) {
      ev.formas.forEach(f => formas.append(noForma(catalogo, f, i === p.rankIdx ? "atual" : "revelada", i, p)));
    } else if (ev.formas.some(f => estado.contrato.formas?.includes(f.nome))) {
      ev.formas.filter(f => estado.contrato.formas.includes(f.nome)).forEach(f => formas.append(noForma(catalogo, f, "revelada")));
    } else if (i === p.rankIdx + 1) {
      formas.append(noOculto(`Liberada no nível ${(i) * NIVEIS_POR_RANK} de afinidade.`));
    } else {
      formas.append(noOculto("Ainda desconhecida."));
    }
    t.append(formas);
    tiers.append(t);
  });
  container.append(tiers);
}

/* ---------- monta a página inteira ---------- */
export function montarArvore({ catalogo, ficha, abas, familias, pergaminho, contador }) {
  const contratos = lerContratos(ficha);
  const regras = catalogo.regras_contrato || { contratos_por_pessoa: 2, clas_com_3_contratos: [] };
  const limite = (regras.clas_com_3_contratos || []).some(c => normalizar(c) === contratos.cla) ? 3 : regras.contratos_por_pessoa;
  const firmados = catalogo.regioes.reduce((n, r) => n + r.invocacoes.filter(a => estadoDoAnimal(a, r, contratos).tipo === "contrato").length, 0);
  if (contador) contador.textContent = `Contratos: ${firmados} de ${limite}`;
  const primeiraComContrato = catalogo.regioes.find(r => r.invocacoes.some(a => estadoDoAnimal(a, r, contratos).tipo === "contrato"));
  let regiaoId = (primeiraComContrato || catalogo.regioes[0]).id;
  let aberta = null;

  const desenhar = (rolar = false) => {
    const regiao = catalogo.regioes.find(r => r.id === regiaoId);
    desenharAbas(abas, catalogo, contratos, regiaoId, id => { regiaoId = id; aberta = null; desenhar(); });
    desenharFamilias(familias, catalogo, regiao, contratos, aberta, id => {
      aberta = aberta === id ? null : id;
      desenhar(true);
    });
    const animal = regiao.invocacoes.find(a => a.id === aberta);
    desenharPergaminho(pergaminho, catalogo, regiao, animal, contratos);
    if (rolar && animal) pergaminho.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  desenhar();
  return { abrir(regiao, animal) { regiaoId = regiao; aberta = animal; desenhar(); } };
}
