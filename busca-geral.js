// Busca do início da Wiki: junta tudo que é público no site e devolve links por assunto.
// Lê as próprias páginas e os dados de data/ na hora, então não há índice para gerar nem atualizar.
// Página nova de texto: acrescentar em PAGINAS. Item, lugar, clã, jutsu e skill novos entram sozinhos.
import { buildCatalogIndex } from "./catalogo.js?v=revisao1";
import { guiaDoJogador } from "./guia-jogador.js?v=revisao1";

const PAGINAS = [["regras.html", "Regras"], ["como-era.html", "Como Era e Como Vai Ser"], ["exploracao.html", "Exploração"], ["aprovacao-publica.html", "Aprovação Pública (AP)"],
  ["fama-no-submundo.html", "Fama no Submundo"], ["como-invocar.html", "Como funcionam as invocações"], ["historia.html", "História"], ["caca-sensoriamento.html", "Caça e sensoriamento"]];
export const GRUPOS = ["Páginas e regras", "Clãs", "Jutsus", "Skills", "Itens e receitas", "Caça e pesca", "Lugares e construções", "Invocações"];
const GRUPO_DO_CATALOGO = { "Caça e pesca":"Caça e pesca", "Lugares de coleta":"Lugares e construções", "Regiões":"Lugares e construções", "Construções":"Lugares e construções" };
const VAZIAS = new Set("a as o os um uma de da das do dos em na nas no nos e ou para pra por com que qual quais como onde quando".split(" "));

// Uma letra entra, uma letra sai: a posição achada no texto dobrado vale para o texto original.
const semAcento = texto => Array.from(texto.normalize("NFC"), letra => letra.length > 1 ? " " : letra.normalize("NFD")[0].toLowerCase()).join("");
// "Gokakyu", "Goukakyuu" e "Gōkakyū" ficam iguais.
export const dobrar = texto => semAcento(String(texto ?? "")).replace(/[^a-z0-9]+/g, " ").replace(/uu/g, "u").replace(/o[uo]/g, "o").trim();
const slug = texto => semAcento(texto).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const limpo = (...partes) => partes.flat(3).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();

// Plural e singular acham a mesma coisa: "bentos" e "bento", "animais" e "animal", "poções" e "poção".
function formas(termo) {
  if (/(?:oes|aes|aos|ao)$/.test(termo)) return ["ao", "aos", "oes", "aes"].map(fim => termo.replace(/(?:oes|aes|aos|ao)$/, fim));
  if (/(?:ais|al)$/.test(termo)) return ["al", "ais"].map(fim => termo.replace(/(?:ais|al)$/, fim));
  return termo.length > 3 && termo.endsWith("s") ? [termo, termo.slice(0, -1)] : [termo, `${termo}s`];
}

export function entrada(grupo, nome, url, { tipo = "", texto = "", chaves = "", peso = 1 } = {}) {
  return { grupo, nome, url, tipo, texto, peso, _nome:` ${dobrar(nome)} `, _chaves:` ${dobrar(`${chaves} ${tipo}`)} `, _texto:` ${dobrar(texto)} ` };
}

export function entradasDosArtigos(artigos) {
  return artigos.map(artigo => {
    const skill = artigo.category.startsWith("Skill ·");
    const origem = artigo.origem ? [...artigo.origem.obra, ...artigo.origem.jogos].map(([nome]) => nome) : [];
    return entrada(skill ? "Skills" : "Jutsus", artigo.name, `#${encodeURIComponent(artigo.id)}`, {
      tipo:artigo.japanese || artigo.category, chaves:limpo(artigo.aliases ?? [], artigo.category, artigo.origem?.clas ?? [], origem),
      texto:[artigo.summary, ...(artigo.sections ?? []).filter(([titulo]) => titulo !== "Referência no acervo").map(([titulo, texto]) => `${titulo}: ${limpo(texto)}`),
        ...Object.entries(artigo.facts ?? {}).filter(([, valor]) => typeof valor === "string" && !/^(?:n[ãa]o informad|nenhum|em revis)/i.test(valor)).map(([fato, valor]) => `${fato}: ${valor}`)]
        .filter(Boolean).map(parte => limpo(parte).replace(/\.$/, "")).join(". ")
    });
  });
}

function entradasDaPagina(html, arquivo, pagina) {
  const principal = new DOMParser().parseFromString(html, "text/html").querySelector("main");
  if (!principal) return [];
  principal.querySelectorAll("script, style, svg, nav").forEach(parte => parte.remove());
  const saida = [entrada("Páginas e regras", pagina, arquivo, { tipo:"Página", texto:limpo(principal.querySelector("p")?.textContent), peso:1.2 })];
  // As perguntas saem antes das seções, para o texto delas não contar duas vezes.
  for (const bloco of [...principal.querySelectorAll("details[id]"), ...principal.querySelectorAll("section[id]")]) {
    const titulo = bloco.querySelector("summary, h2, h3");
    if (!titulo) continue;
    const nome = limpo(titulo.textContent);
    titulo.remove();
    const blocos = [...bloco.querySelectorAll("p, li, td, th, dt, dd, h3, h4, blockquote")].filter(parte => !parte.querySelector("p, li"));
    saida.push(entrada("Páginas e regras", nome, `${arquivo}#${bloco.id}`, { tipo:pagina, texto:limpo(blocos.map(parte => parte.textContent)), peso:1.1 }));
    if (bloco.matches("details")) bloco.remove();
  }
  return saida;
}

function entradasDosClas(clas, historia, zonas, marionetes) {
  const area = new Map(zonas.areas.map(a => [a.id, a.nome]));
  const saida = clas.clas.map(cla => {
    const base = zonas.clas_pontos.find(p => p.cla === cla.id && !p.bloqueado);
    const errante = zonas.clas_errantes.find(p => p.cla === cla.id && !p.bloqueado);
    return entrada("Clãs", cla.id === "Sem Clã" ? cla.id : `Clã ${cla.id.replace(/^Clã /, "")}`, `clas.html#${slug(cla.id)}`, {
      tipo:limpo("Região:", cla.regiao), peso:1.3,
      chaves:limpo(cla.id, cla.passiva, base?.nome_local, base?.lider?.nome, errante?.conselheiro?.nome, marionetes[cla.id] ? "marionete marionetista" : ""),
      texto:limpo(cla.passiva && `${cla.passiva}:`, cla.efeito, cla.bonus_arvore, historia.estilo[cla.id], historia.clas[cla.id], historia.faq[cla.id] ?? [],
        base && [base.nome_local, area.get(base.area), base.descricao, base.lider?.nome, base.lider?.especializacao],
        errante && [errante.ruina, errante.conselheiro?.nome, errante.conselheiro?.especializacao], (marionetes[cla.id] ?? []).map(m => [m.titulo, m.texto]))
    });
  });
  for (const { p, r } of historia.perguntas) saida.push(entrada("Clãs", p, `clas.html#perguntas/${slug(p)}`, { tipo:"Perguntas sobre clãs", texto:r }));
  return saida;
}

const entradasDoCatalogo = (craft, oficios, coleta, zonas) => buildCatalogIndex(craft, oficios, coleta, zonas).entries.map(({ name, group, url, meta, search, source }) =>
  entrada(GRUPO_DO_CATALOGO[group] ?? "Itens e receitas", name, url, { tipo:meta, chaves:search,
    texto:limpo([source.descricao, source.funcao, source.uso, source.use, source.efeito, source.propriedade, source.habitat, source.comportamento].filter(v => typeof v === "string")) }));

const ABAS = { bento:"bentos", pocao:"pocoes" };
const entradasDosOficios = oficios => oficios.categorias.map(c => entrada("Páginas e regras", c.nome, `oficios.html#${ABAS[c.id] ?? c.id}`, { tipo:"Ofícios", texto:limpo(c.resumo, c.como_funciona), peso:1.2 }));

function entradasDosLugares(zonas, paradas, missoes, bairros, assentamentos, territorios) {
  const area = new Map(zonas.areas.map(a => [a.id, a.nome]));
  const lugar = (nome, url, tipo, regiao, texto, chaves = "") => entrada("Lugares e construções", nome, url, { tipo:limpo(tipo, regiao && `· ${regiao}`), texto, chaves });
  return [
    ...paradas.map(p => lugar(p.name, `craft.html#parada/${p.id.replace("base-parada-", "")}`, p.type === "restaurante" ? "Restaurante" : "Casa de chá", area.get(p.area),
      limpo(p.description, (missoes[p.id]?.missoes ?? []).map(m => `Missão rank ${m.rank}, ${m.titulo}: ${m.objetivo}`)), limpo(missoes[p.id]?.dono, "comida cozinha missão"))),
    ...bairros.map(b => lugar(b.name, "historia.html#bairros-globais", "Bairro dos clãs globais", area.get(b.area), b.description)),
    ...assentamentos.map(a => lugar(a.name, `historia.html#${a.id}`, "Assentamento errante", area.get(a.area), a.description)),
    // Rank, chefe e saque do território só aparecem no mapa, depois de espionar.
    ...territorios.map(t => lugar(t.nome, "mapa.html", "Território de bandidos no mapa", t.regiao, "", "bandido"))
  ];
}

// As formas futuras são segredo da árvore: só entram a família e a forma inicial.
const entradasDasInvocacoes = dados => [
  entrada("Invocações", "Árvore de Invocações", "invocacoes.html", { tipo:"Página", chaves:"contrato kuchiyose invocar", texto:limpo(dados.nota_ranks), peso:1.2 }),
  ...dados.regioes.flatMap(regiao => regiao.invocacoes.map(inv => {
    const inicial = inv.evolucoes?.find(e => e.rank === "E")?.formas?.[0];
    return entrada("Invocações", inv.nome, "invocacoes.html", { tipo:`Invocação · ${regiao.nome}`, chaves:"contrato kuchiyose",
      texto:inicial ? limpo("Forma inicial:", `${inicial.nome}${inicial.nome_jp ? ` (${inicial.nome_jp})` : ""}.`, inicial.descricao) : "" });
  }))
];

const entradasDoMenu = () => [...document.querySelectorAll(".portal-destinations a[href]")].map(a =>
  entrada("Páginas e regras", a.textContent.trim(), a.getAttribute("href"), { tipo:"Página do site", peso:1.2 }));

async function ler(url) {
  const resposta = await fetch(url, { cache:"no-cache" });
  if (!resposta.ok) throw new Error(`${url}: ${resposta.status}`);
  return url.endsWith(".json") ? resposta.json() : resposta.text();
}

let carga;
// Devolve { entradas, faltou }. Se uma parte não abrir, a busca segue com o resto e tenta de novo na próxima vez.
export function carregarBusca(artigos) {
  return carga ??= (async () => {
    const lidos = new Map();
    const dado = nome => lidos.get(nome) ?? lidos.set(nome, ler(`data/${nome}.json`)).get(nome);
    const junta = async (montar, ...nomes) => montar(...await Promise.all(nomes.map(dado)));
    const partes = await Promise.allSettled([
      (async () => entradasDoMenu())(),
      ...PAGINAS.map(async ([arquivo, nome]) => entradasDaPagina(await ler(arquivo), arquivo, nome)),
      (async () => guiaDoJogador.map(([titulo, url, texto, chaves]) => entrada("Páginas e regras", titulo, url, { tipo:"Dúvida de jogador", texto, chaves })))(),
      (async () => entradasDosArtigos(artigos))(),
      junta(entradasDosClas, "clas", "clas-historia", "zonas-mundo", "clas-marionetes"),
      junta(entradasDosOficios, "oficios"),
      junta(entradasDoCatalogo, "craft", "oficios", "coleta-mundo", "zonas-mundo"),
      junta(entradasDosLugares, "zonas-mundo", "paradas", "missoes-paradas", "bairros-globais", "assentamentos-errantes", "territorios"),
      junta(entradasDasInvocacoes, "invocacoes")
    ]);
    const falhas = partes.filter(parte => parte.status === "rejected");
    falhas.forEach(falha => console.warn("Parte da busca não abriu", falha.reason));
    if (falhas.length) carga = undefined;
    // A mesma página pode vir do menu e do texto: fica uma, a que tem mais conteúdo.
    const unicas = new Map();
    for (const e of partes.flatMap(parte => parte.value ?? [])) {
      const chave = `${e.url} ${e._nome}`, atual = unicas.get(chave);
      if (!atual || e.texto.length > atual.texto.length) unicas.set(chave, e);
    }
    return { entradas:[...unicas.values()], faltou:falhas.length > 0 };
  })();
}

function pontosDoTermo(e, [termo, lista, inteira]) {
  if (e._nome.includes(` ${termo} `)) return 40;
  const tem = campo => lista.some(forma => campo.includes(inteira ? ` ${forma} ` : ` ${forma}`));
  if (tem(e._nome)) return 28;
  if (e._chaves.includes(` ${termo} `)) return 14;
  if (tem(e._chaves)) return 10;
  if (e._texto.includes(` ${termo} `)) return 5;
  return tem(e._texto) ? 3 : 0;
}

export function buscarTudo(entradas, pergunta) {
  const frase = dobrar(pergunta);
  const palavras = [...new Set(frase.split(" ").filter(Boolean))];
  const uteis = palavras.filter(palavra => !VAZIAS.has(palavra));
  const termos = uteis.length ? uteis : palavras;
  if (!termos.length) return { grupos:[], total:0, parcial:false, termos:[] };
  const pontuar = inteiras => {
    const pedidos = termos.map(termo => [termo, formas(termo), inteiras && termo.length <= 3]);
    return entradas.map(e => {
      const pontos = pedidos.map(pedido => pontosDoTermo(e, pedido));
      const cobertos = pontos.filter(Boolean).length;
      let valor = pontos.reduce((a, b) => a + b, 0) / termos.length;
      if (e._nome === ` ${frase} `) valor += 60;
      else if (e._nome.startsWith(` ${frase}`)) valor += 20;
      else if (termos.length > 1 && e._texto.includes(` ${frase}`)) valor += 8;
      return { ...e, cobertos, valor:valor * e.peso };
    }).filter(e => e.cobertos);
  };
  // "AP" e "chá" valem como palavra inteira, senão achariam "aparar" e "chakra". Sem nenhum resultado, vale o começo da palavra.
  let achados = pontuar(true);
  if (!achados.some(e => e.cobertos === termos.length)) achados = pontuar(false);
  // Primeiro o que tem todas as palavras. Sem isso, o que chega mais perto.
  const melhor = Math.max(0, ...achados.map(e => e.cobertos));
  const escolhidos = achados.filter(e => e.cobertos === melhor).sort((a, b) => b.valor - a.valor || a.nome.localeCompare(b.nome, "pt-BR"));
  const grupos = GRUPOS.map(nome => ({ nome, itens:escolhidos.filter(e => e.grupo === nome) })).filter(g => g.itens.length)
    .sort((a, b) => b.itens[0].valor - a.itens[0].valor);
  return { grupos, total:escolhidos.length, parcial:melhor < termos.length, termos:termos.flatMap(formas) };
}

// Pedaço do texto em volta da palavra buscada, para a pessoa ver por que aquele link apareceu.
export function trecho(texto, termos, tamanho = 170) {
  if (texto.length <= tamanho) return texto;
  const plano = semAcento(texto);
  const posicoes = termos.map(termo => plano.search(new RegExp(`(?<![a-z0-9])${termo}`))).filter(i => i >= 0);
  let inicio = Math.max(0, (posicoes.length ? Math.min(...posicoes) : 0) - 50);
  if (inicio) inicio = texto.indexOf(" ", inicio) + 1;
  const pedaco = texto.slice(inicio, inicio + tamanho).replace(/\s+\S*$/, "");
  return `${inicio ? "… " : ""}${pedaco}${inicio + tamanho < texto.length ? " …" : ""}`;
}
