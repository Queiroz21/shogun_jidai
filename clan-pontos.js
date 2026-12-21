// Pontos de clã na árvore de habilidades.
// - Pontos fixos "só em" uma árvore (dados uma vez): Kurosuki, Kubisaki, Hatake, Kajiwara, Shimura, Chinoike, Hoshigaki, Senju, Uchiha, Hyuuga.
// - Especialização: Terumi e Yuki (+1 a cada 3 pontos num mesmo elemento), Yuino (+1 em Doton a cada 2).
// - Houki: +1 na Medicina a cada perk de Medicina no nível 5. Haruno: +1 na árvore escolhida a cada habilidade masterizada nela.
// O que já foi gasto fica em fichas.pontosClaGastos { chave: quantidade }.
const norm = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[_-]+/g, " ").trim();

// Regra desativada. As tabelas ficam como referência para eventual revisão.
export const PONTOS_EXTRAS_DE_CLA_ATIVOS = false;

export function efeitoVisivelDoCla(efeito) {
  if (PONTOS_EXTRAS_DE_CLA_ATIVOS || !efeito) return efeito;
  return efeito.split(/(?<=\.)\s+/).filter(sentence => !/^(?:Especialização: a cada|Pontos espalhados|Os \d+ pontos de Bukijutsu|Cada perk de Medicina|Pela ótima especialidade em controle de chakra, escolhe|Cada habilidade masterizada nessa árvore|Kekkei Genkai, Dōjutsu e Jinchūriki não podem ser escolhidos)/i.test(sentence)).join(" ");
}

const FIXOS = {
  Kurosuki: [{ chave: "bukijutsu", nome: "Bukijutsu", total: 4, arvores: [["bukijutsu"]] }],
  Kubisaki: [{ chave: "bukijutsu", nome: "Bukijutsu", total: 2, arvores: [["bukijutsu"]] }],
  Hatake: [{ chave: "bukijutsu", nome: "Bukijutsu", total: 2, arvores: [["bukijutsu"]] }],
  Kajiwara: [{ chave: "katon", nome: "Katon", total: 2, arvores: [["katon"]] }],
  Shimura: [{ chave: "fuuton", nome: "Fuuton", total: 2, arvores: [["fuuton"]] }],
  Chinoike: [{ chave: "genjutsu", nome: "Genjutsu", total: 2, arvores: [["genjutsu", "chakra yin", "yin"]] }],
  Hoshigaki: [{ chave: "suiton", nome: "Suiton", total: 2, arvores: [["suiton"]] }],
  Senju: [{ chave: "senju", nome: "Suiton, Doton e Físico", total: 4, arvores: [["suiton"], ["doton"], ["cat:fisico"]] }],
  Uchiha: [{ chave: "uchiha", nome: "Dōjutsu e Chakra elemental", total: 4, arvores: [["cat:doujutsu"], ["chakra elemental", "elemental"]] }],
  Hyuuga: [{ chave: "hyuuga", nome: "Dōjutsu e Taijutsu", total: 4, arvores: [["cat:doujutsu"], ["taijutsu", "movimentacao ofensiva"]] }]
};
const ESPECIALIZACAO = {
  Terumi: { cada: 3, elementos: ["Katon", "Doton", "Suiton"] },
  Yuki: { cada: 3, elementos: ["Suiton", "Fuuton"] },
  Yuino: { cada: 2, elementos: ["Doton"] }
};
export const ARVORES_HARUNO = [
  ["Aprimoramentos Físicos", "aprimoramentos fisicos", "aprimoramento fisico"], ["Bukijutsu", "bukijutsu"], ["Shurikenjutsu", "shurikenjutsu"],
  ["Movimentação Ofensiva", "movimentacao ofensiva"], ["Movimentação Defensiva", "movimentacao defensiva"],
  ["Katon", "katon"], ["Suiton", "suiton"], ["Raiton", "raiton"], ["Fuuton", "fuuton"], ["Doton", "doton"],
  ["Chakra Yang (medicina)", "chakra yang", "yang"], ["Chakra Yin", "chakra yin", "yin"],
  ["Essência da Natureza", "essencia da natureza", "essencia natureza"], ["Essência Espacial", "essencia espacial"],
  ["Habilidades Extrassensoriais", "habilidades extrassensoriais"], ["Forja", "forja"], ["Pesquisa Básica", "pesquisa basica"],
  ["Pesquisa Futurística", "pesquisa futuristica"], ["Criação de Armadilhas", "criacao de armadilhas"], ["Artes Nobres", "artes nobres"],
  ["Artesanato", "artesanato"], ["Foco e Concentração", "foco e concentracao"], ["Reconhecimento de Terreno", "reconhecimento de terreno"]
];

function findRoot(skills, nomes) {
  for (const nome of nomes) {
    if (nome.startsWith("cat:")) return { cat: nome.slice(4) };
    const alvo = norm(nome);
    const skill = skills.find(item => norm(item.name) === alvo || norm(item.id) === alvo);
    if (skill) return { id: skill.id };
  }
  return null;
}

function inTree(skills, skill, root) {
  if (!root) return false;
  const byId = new Map(skills.map(item => [item.id, item]));
  let current = skill;
  const seen = new Set();
  while (current && !seen.has(current.id)) {
    if (root.id && current.id === root.id) return true;
    seen.add(current.id);
    const parent = byId.get(current.parent);
    if (!parent) return Boolean(root.cat) && current.parent === root.cat;
    current = parent;
  }
  return false;
}

const levelsIn = (skills, root, estado) => skills.filter(skill => inTree(skills, skill, root)).reduce((total, skill) => total + (Number(estado[skill.id]) || 0), 0);

// Lista de reservas de pontos de clã da ficha, com quanto ainda resta em cada uma.
export function reservasDoCla(skills, estado, ficha) {
  if (!PONTOS_EXTRAS_DE_CLA_ATIVOS) return [];
  const gastos = ficha.pontosClaGastos || {};
  const out = [];
  for (const fixo of FIXOS[ficha.cla] || []) {
    const raizes = fixo.arvores.map(nomes => findRoot(skills, nomes)).filter(Boolean);
    out.push({ chave: fixo.chave, nome: fixo.nome, raizes, resta: Math.max(0, fixo.total - (Number(gastos[fixo.chave]) || 0)) });
  }
  const esp = ESPECIALIZACAO[ficha.cla];
  if (esp) for (const elemento of esp.elementos) {
    const raiz = findRoot(skills, [elemento]);
    if (!raiz) continue;
    const chave = "esp-" + norm(elemento);
    const usados = Number(gastos[chave]) || 0;
    const normais = Math.max(0, levelsIn(skills, raiz, estado) - usados);
    out.push({ chave, nome: elemento, raizes: [raiz], resta: Math.max(0, Math.floor(normais / esp.cada) - usados) });
  }
  if (ficha.cla === "Houki") {
    const raiz = findRoot(skills, ["chakra yang", "yang", "medicina"]);
    if (raiz) {
      const ganhos = skills.filter(skill => inTree(skills, skill, raiz) && (Number(estado[skill.id]) || 0) >= 5).length;
      out.push({ chave: "houki", nome: "Medicina", raizes: [raiz], resta: Math.max(0, ganhos - (Number(gastos.houki) || 0)) });
    }
  }
  if (ficha.cla === "Haruno" && ficha.especialidadeHaruno) {
    const raiz = { id: ficha.especialidadeHaruno };
    const nome = skills.find(skill => skill.id === raiz.id)?.name || "Especialidade";
    const ganhos = skills.filter(skill => inTree(skills, skill, raiz) && skill.max > 0 && (Number(estado[skill.id]) || 0) >= skill.max).length;
    out.push({ chave: "haruno", nome, raizes: [raiz], resta: Math.max(0, ganhos - (Number(gastos.haruno) || 0)) });
  }
  return out;
}

// Reserva de clã que pode pagar esta habilidade (ou null para gastar ponto normal).
export function reservaPara(skills, estado, ficha, skill) {
  return reservasDoCla(skills, estado, ficha).find(reserva => reserva.resta > 0 && reserva.raizes.some(raiz => inTree(skills, skill, raiz))) || null;
}

export function resumoReservas(skills, estado, ficha) {
  return reservasDoCla(skills, estado, ficha).filter(reserva => reserva.resta > 0).map(reserva => `${reserva.nome} ${reserva.resta}`).join(", ");
}

// Haruno escolhe a árvore de especialidade uma vez.
export function escolherEspecialidadeHaruno(skills, onSave) {
  const opcoes = ARVORES_HARUNO.map(([rotulo, ...nomes]) => ({ rotulo, raiz: findRoot(skills, nomes) })).filter(item => item.raiz?.id);
  if (!opcoes.length) return;
  const fundo = document.createElement("div");
  fundo.setAttribute("role", "dialog");
  fundo.setAttribute("aria-modal", "true");
  fundo.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(5,6,10,.78);display:grid;place-items:center;padding:1rem";
  const caixa = document.createElement("div");
  caixa.style.cssText = "width:min(520px,100%);background:#15171f;color:#eee;border:1px solid #c9a24a;border-radius:.7rem;padding:1.2rem 1.3rem";
  const titulo = document.createElement("h2");
  titulo.textContent = "Especialistas do Mundo";
  titulo.style.cssText = "margin:0 0 .4rem;color:#e2bd62;font-size:1.2rem";
  const texto = document.createElement("p");
  texto.textContent = "Como Haruno, escolha a árvore em que vai se especializar. Cada habilidade que você masterizar nela dá +1 ponto para gastar nela. A escolha é feita uma vez só.";
  const select = document.createElement("select");
  select.style.cssText = "width:100%;padding:.45rem;margin:.6rem 0;background:#0f1117;color:#eee;border:1px solid #555;border-radius:.4rem";
  select.append(new Option("Escolha a árvore", ""));
  for (const item of opcoes) select.append(new Option(item.rotulo, item.raiz.id));
  const erro = document.createElement("p");
  erro.style.cssText = "color:#ff8a8a;min-height:1.2em;margin:0";
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = "Confirmar";
  botao.style.cssText = "padding:.55rem 1.1rem;border-radius:.45rem;border:0;background:#c9a24a;color:#111;font-weight:700;cursor:pointer";
  botao.addEventListener("click", async () => {
    if (!select.value) { erro.textContent = "Escolha uma árvore."; return; }
    botao.disabled = true;
    try { await onSave(select.value); fundo.remove(); }
    catch (error) { console.error(error); erro.textContent = "Não foi possível salvar. Tente de novo."; botao.disabled = false; }
  });
  caixa.append(titulo, texto, select, erro, botao);
  fundo.append(caixa);
  document.body.append(fundo);
}
