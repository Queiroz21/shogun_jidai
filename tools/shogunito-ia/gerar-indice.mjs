// Gera worker/src/indice.json: a Wiki inteira em trechos curtos, com o índice de busca pronto.
// Uso, na raiz do projeto: node tools/shogunito-ia/gerar-indice.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";
import { nomeExato, termos } from "./worker/src/busca.js";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, "../..");
const ler = arquivo => fs.readFileSync(path.join(raiz, arquivo), "utf8");
const json = nome => JSON.parse(ler(`data/${nome}.json`));
const LIMITE = 1300;

const trechos = [];
const limpo = texto => String(texto ?? "").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
const linhas = (...partes) => partes.flat().filter(Boolean).join("\n");
const campo = (nome, valor) => valor === undefined || valor === null || valor === "" || valor.length === 0 ? "" : `${nome}: ${Array.isArray(valor) ? valor.join(", ") : valor}`;

// peso > 1 favorece regra e verbete aprovado; peso < 1 deixa a referência do acervo para trás.
function trecho(titulo, url, texto, { peso = 1, chaves = "" } = {}) {
  const partes = [];
  let atual = "";
  for (const linha of limpo(texto).split("\n").flatMap(l => l.length > LIMITE ? l.match(new RegExp(`.{1,${LIMITE}}(?:\\s|$)`, "g")) : [l])) {
    if (atual && atual.length + linha.length > LIMITE) { partes.push(atual); atual = ""; }
    atual += (atual ? "\n" : "") + linha;
  }
  if (atual) partes.push(atual);
  for (const parte of partes) trechos.push({ t:titulo, u:url, x:parte, p:peso, k:chaves });
}

// ---------- Páginas escritas em HTML ----------
const entidades = { amp:"&", lt:"<", gt:">", quot:'"', nbsp:" ", times:"×", minus:"−", ndash:"–", mdash:"—", middot:"·" };
const texto = html => limpo(html
  .replace(/<(script|style|svg|nav)\b[\s\S]*?<\/\1>/g, "")
  .replace(/<\/(?:td|th)>\s*<(?:td|th)[^>]*>/g, " | ")
  .replace(/<(?:br|\/p|\/li|\/tr|\/h\d|\/summary|\/caption|\/div|\/dt|\/dd)[^>]*>/g, "\n")
  .replace(/<[^>]+>/g, "")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n))
  .replace(/&(\w+);/g, (tudo, nome) => entidades[nome] ?? tudo))
  .split("\n").filter(linha => /[\p{L}\p{N}]/u.test(linha)).join("\n");

function pagina(arquivo, nome, peso) {
  const html = ler(arquivo);
  const principal = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html;
  // Cada bloco com id e título próprio vira um trecho com link direto.
  const marcas = [...principal.matchAll(/<(section|details)\b[^>]*\bid="([^"]+)"[^>]*>/g)];
  const inicio = principal.slice(0, marcas[0]?.index ?? principal.length);
  if (texto(inicio)) trecho(nome, arquivo, texto(inicio), { peso });
  marcas.forEach((marca, i) => {
    const bloco = principal.slice(marca.index, marcas[i + 1]?.index ?? principal.length);
    const titulo = texto(bloco.match(/<(h\d|summary)[^>]*>[\s\S]*?<\/\1>/)?.[0] ?? marca[2]);
    // O título repetido em cada parte mantém o assunto quando a seção é grande.
    trecho(`${nome}: ${titulo}`, `${arquivo}#${marca[2]}`, texto(bloco), { peso });
  });
}
pagina("regras.html", "Regras", 1.5);
pagina("exploracao.html", "Exploração", 1.4);
pagina("aprovacao-publica.html", "Aprovação Pública (AP)", 1.3);
pagina("fama-no-submundo.html", "Fama no Submundo", 1.3);
pagina("como-invocar.html", "Como funcionam as invocações", 1.3);
pagina("historia.html", "História", 1.1);
pagina("caca-sensoriamento.html", "Caça e sensoriamento", 1.1);

// Respostas prontas do próprio Shogunito, com as palavras que os jogadores costumam usar.
const guia = ler("guia.js");
const comum = guia.match(/const common = "([^"]+)"/)[1];
for (const chamada of guia.matchAll(/^add\("([^"]+)", (?:"([^"]+)"|`\$\{common\}([^`]+)`), "((?:[^"\\]|\\.)*)", "([^"]*)"/gm)) {
  const [, titulo, endereco, ancora, resposta, chaves] = chamada;
  trecho(titulo, endereco ?? comum + ancora, resposta, { peso:1.5, chaves });
}

// Dúvidas básicas de jogador: XP, níveis, pontos, ficha, cenas, vilas. A mesma lista serve à busca do chat.
const { guiaDoJogador } = await import(pathToFileURL(path.join(raiz, "guia-jogador.js")));
for (const [titulo, url, resposta, chaves] of guiaDoJogador) trecho(titulo, url, resposta, { peso:1.7, chaves });

// ---------- Verbetes: Jutsus, Skills, estilos ----------
const contexto = vm.createContext({ console });
const carregador = ler("wiki-acervo-loader.js");
const arquivosWiki = [...new Set([...carregador.matchAll(/"(wiki-[\w-]+\.js)(?:\?[^"]*)?"/g)].map(m => m[1]))].filter(nome => nome !== "wiki-ranks.js");
// wiki-artigos.js junta os outros catálogos, e o lote revisado altera essa lista: os dois rodam por último, nesta ordem.
const ordem = nome => ["wiki-artigos.js", "wiki-skills-lote-revisado.js"].indexOf(nome);
arquivosWiki.sort((a, b) => ordem(a) - ordem(b));
for (const arquivo of arquivosWiki) vm.runInContext(ler(arquivo), contexto, { filename:arquivo });
const artigos = vm.runInContext("articles", contexto);
const estilos = vm.runInContext("styleGuides", contexto);

// Nome completo de cada verbete, em português e japonês, com o número do trecho que será criado a seguir.
// "Katon: Gōkakyū no Jutsu" também vale sem o estilo, como "gokakyu".
const verbetes = new Map();
function nomear({ name, japanese, aliases = [] }) {
  const inteiros = [name, japanese, ...aliases].filter(Boolean);
  const semEstilo = inteiros.map(nome => nome.match(/^(?:estilo [^:]+|[a-z]+ton):\s*(.+)$/i)?.[1]).filter(Boolean);
  // O nome inteiro vem antes do nome sem o estilo: "Rasengan" é primeiro o próprio Rasengan.
  const anota = (nome, inicio) => {
    if (nome.length < 5 || !termos(nome).length || verbetes.get(nome)?.includes(trechos.length)) return;
    const lista = verbetes.get(nome) ?? [];
    verbetes.set(nome, inicio ? [trechos.length, ...lista] : [...lista, trechos.length]);
  };
  inteiros.map(nomeExato).forEach(nome => anota(nome, true));
  semEstilo.map(nomeExato).forEach(nome => anota(nome, false));
}
for (const a of artigos) {
  const url = `index.html#${encodeURIComponent(a.id)}`;
  nomear(a);
  const chaves = [a.japanese, ...(a.aliases ?? [])].filter(Boolean).join(" ");
  const nome = a.japanese ? `${a.name} (${a.japanese})` : a.name;
  if (a.status === "Referência do acervo") {
    const fatos = Object.entries(a.facts ?? {}).filter(([k, v]) => v && !/não informad/i.test(v) && k !== "Origem").map(([k, v]) => `${k}: ${v}`);
    trecho(nome, url, linhas(`${a.category}. Referência do acervo, sem custo ou dano definidos no RPG.`, fatos.join(". "),
      (a.sections ?? []).filter(([t]) => t !== "Referência no acervo").map(([t, v]) => `${t}: ${v}`)), { peso:0.6, chaves });
    continue;
  }
  trecho(nome, url, linhas(a.category, campo("Situação", a.status), a.summary,
    Object.entries(a.facts ?? {}).map(([k, v]) => campo(k, v)),
    (a.sections ?? []).filter(([t]) => t !== "Referência no acervo").map(([t, v]) => `${t}: ${v}`)),
  { peso:a.status === "Aprovada" ? 1.2 : 1, chaves });
}
for (const [nome, textos] of Object.entries(estilos)) trecho(`Estilo ${nome}`, "index.html#jutsus", linhas(textos));

// ---------- Clãs ----------
const clas = json("clas"), historia = json("clas-historia"), zonas = json("zonas-mundo"), clasJutsus = json("clas-jutsus");
const ancora = nome => nome.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/ /g, "-");
const area = new Map(zonas.areas.map(a => [a.id, a.nome]));
const categoria = new Map(zonas.categorias.map(c => [c.id, c.nome]));
for (const c of clas.clas) {
  const url = `clas.html#${ancora(c.id)}`;
  const ponto = zonas.clas_pontos.find(p => p.cla === c.id), errante = zonas.clas_errantes.find(p => p.cla === c.id);
  trecho(`Clã ${c.id}`, url, linhas(campo("Região", c.regiao), campo("Passiva", c.passiva), campo("Efeito", c.efeito), campo("Bônus de árvore", c.bonus_arvore),
    campo("Estilo de combate", historia.estilo[c.id]),
    ponto && `Base no mapa: ${ponto.nome_local}, ${area.get(ponto.area)}. ${ponto.descricao}`,
    ponto?.lider && `Líder da base: ${ponto.lider.nome}, nível ${ponto.lider.nivel}. ${ponto.lider.especializacao}`,
    errante && `Clã errante: sem líder e sem base; os membros vivem nos assentamentos errantes. Casa perdida: ${errante.lugar}. ${errante.ruina}`,
    errante?.conselheiro && `Conselheiro (não manda em ninguém): ${errante.conselheiro.nome}, nível ${errante.conselheiro.nivel}, em ${area.get(errante.area)}. ${errante.conselheiro.especializacao}`), { peso:1.3, chaves:"cla linhagem familia" });
  trecho(`História do clã ${c.id}`, url, linhas(historia.clas[c.id], (historia.faq[c.id] ?? []).map(([p, r]) => `${p} ${r}`)), { chaves:"origem lore" });
  const lista = [...new Set(Object.values(clasJutsus.clas[c.id] ?? {}).flat())].map(id => clasJutsus.jutsus[id]?.[0]).filter(Boolean);
  if (lista.length) trecho(`Jutsus do clã ${c.id}`, url, `Jutsus ligados ao clã ${c.id} no acervo (${lista.length}): ${lista.slice(0, 60).join(", ")}${lista.length > 60 ? " e outros na página do clã" : ""}.`);
}
for (const regiao of new Set(clas.clas.map(c => c.regiao))) {
  const nomes = clas.clas.filter(c => c.regiao === regiao);
  trecho(`Clãs da região ${regiao}`, "clas.html", `${nomes.length} clãs: ${nomes.map(c => `${c.id} (${c.passiva})`).join(", ")}.`, { peso:1.2, chaves:"lista quais" });
}
trecho("Perguntas sobre clãs", "clas.html", linhas(historia.perguntas.map(({ p, r }) => `${p} ${r}`)), { peso:1.1 });

// ---------- Mundo ----------
const craft = json("craft"), coleta = json("coleta-mundo"), oficios = json("oficios");
const bairros = json("bairros-globais");
trecho("Bairros dos clãs globais", "historia.html#bairros-globais", linhas("Ninja de clã global mora no bairro neutro da região em que nasceu. Nenhum clã manda nele.", bairros.map(b => `${area.get(b.area)}: ${b.name}.`)), { peso:1.2, chaves:"onde mora moradia casa cla global haruno houki kajiwara kubisaki kumanoi sem cla" });
for (const a of zonas.areas) trecho(a.nome, `craft.html#zona/${a.id}`, linhas(`Região do mapa, categoria ${categoria.get(a.categoria)}.`, a.descricao,
  campo("Vizinhas", (a.vizinhas ?? []).map(id => area.get(id)))), { chaves:"territorio regiao zona mapa" });
trecho("Territórios errantes", "craft.html#locais", linhas(zonas.regras_errantes, coleta.regra_errante), { peso:1.2, chaves:"errante renegado sem cla nukenin" });

const itens = new Map([...coleta.minerios, ...craft.itens].map(i => [i.id, i]));
const locais = [...craft.locais, ...coleta.minas, ...coleta.locais_novos];
const nomes = new Map([...Object.values(oficios).filter(Array.isArray).flat(), ...itens.values(), ...craft.itens].filter(i => i?.id && i.nome).map(i => [i.id, i.nome]));
const nome = id => nomes.get(id) ?? String(id ?? "").replace(/-/g, " ");
const ingrediente = i => {
  const base = i.nome ?? (i.item ? nome(i.item) : i.novo ? nome(i.novo) : i.itens ? i.itens.map(x => typeof x === "string" ? nome(x) : ingrediente(x)).join(" + ")
    : `${i.categoria ?? i.papel ?? "material"}${i.rank ? ` rank ${i.rank}` : i.rank_min ? ` rank ${i.rank_min} ou maior` : ""}`);
  return `${i.qtd ? `${i.qtd}x ` : ""}${base}${i.exemplos?.length ? ` (ex.: ${i.exemplos.slice(0, 6).map(nome).join(", ")})` : ""}`;
};
for (const l of locais) trecho(l.nome, `craft.html#local/${l.id}`, linhas(`Local de coleta${l.tipo ? ` (${l.tipo})` : ""}. ${area.get(l.area) ?? categoria.get(l.categoria ?? l.regiao) ?? ""}`, l.descricao,
  campo("Recursos", (l.recursos ?? []).map(r => `${nome(r.item)} (${r.rank ?? itens.get(r.item)?.rank ?? "?"})`))), { chaves:"coletar onde" });

const receitaDe = new Map(craft.receitas.map(r => [r.produz?.item, r]));
for (const i of itens.values()) {
  const exatos = locais.filter(l => i.locais?.includes(l.id) || l.recursos?.some(r => r.item === i.id)).map(l => l.nome);
  const faixas = coleta.faixas.filter(f => i.regioes?.includes(f.categoria) && (f.bioma && i.bioma !== f.bioma ? f.ranks_base || f.ranks : f.ranks).includes(i.rank) && (!i.areas?.length || i.areas.includes(f.area)));
  const receita = receitaDe.get(i.id);
  trecho(i.nome, `craft.html#item/${i.id}`, linhas(`Item${i.tipo ? `, ${i.tipo}` : ""}${i.rank ? `, rank ${i.rank}` : ""}.`, i.funcao, i.descricao, campo("Afinidade", i.afinidade),
    campo("Locais", [...new Set(exatos)]), !exatos.length && campo("Áreas com a faixa de coleta", [...new Set(faixas.map(f => area.get(f.area)))]),
    receita && `Receita (rank ${receita.rank}, rende ${receita.produz.qtd}): ${receita.ingredientes.map(ingrediente).join(", ")}. ${receita.efeito ?? ""} ${receita.observacoes ?? ""}`),
  { chaves:[...(i.aliases ?? []), receita ? "receita fazer preparar" : ""].join(" ") });
}
for (const p of craft.predios) {
  const c = p.construcao ?? {};
  const materiais = (c.materiais ?? []).map(ingrediente);
  trecho(p.nome, `craft.html#predio/${p.id}`, linhas(`Prédio da vila, fase ${p.fase}.`, p.descricao, campo("Materiais", materiais), c.nota), { peso:0.9, chaves:"construir construcao vila" });
}

// ---------- Ofícios ----------
const regiao = id => oficios.regioes[id]?.nome ?? categoria.get(id) ?? id;
const grupos = [["animais", "animal", "Animal de caça"], ["peixes", "peixe", "Peixe"], ["bentos", "bento", "Bento"], ["armas", "arma", "Arma"], ["armaduras", "armadura", "Armadura"],
  ["pergaminhos", "pergaminho", "Pergaminho"], ["materiais_oficio", "oficio", "Material de ofício"], ["barras", "oficio", "Barra de metal"]];
for (const [chave, tipo, rotulo] of grupos) for (const e of oficios[chave]) {
  const receita = e.ingredientes ?? e.receita;
  const caca = e.caca ?? e.pesca;
  trecho(e.nome, `oficios.html#${tipo}/${e.id}`, linhas(`${rotulo}${e.tipo_desc ? ` (${e.tipo_desc})` : ""}, rank ${e.rank}${e.regiao ? `, região ${regiao(e.regiao)}` : ""}.`,
    campo("Áreas", (e.areas ?? []).map(a => area.get(a) ?? a)), campo("Habitat", e.habitat ?? e.bioma), e.descricao, campo("Comportamento", e.comportamento),
    campo("Dano do golpe comum", e.dano_base), campo("Bônus de dano em técnica", e.bonus_tecnica && `+${e.bonus_tecnica}`), campo("Atributo do dano", e.atributo_dano), campo("Tipo de golpe", e.tipo_golpe), campo("Defesa (DEF)", e.def), campo("Parte do corpo", e.slot), campo("Classe", e.classe), campo("Peso", e.peso_kg && `${e.peso_kg} kg`), typeof e.alcance === "string" && campo("Alcance", e.alcance),
    caca?.perigo && `Captura: ${[caca.metodo ?? caca.equipamento, caca.isca && `isca ${caca.isca}`, caca.periodo, `perigo ${caca.perigo}`, `mínimo de ${caca.grupo_minimo} pessoa(s)`, `${caca.expedicoes} expedição(ões)`].filter(Boolean).join(", ")}.`,
    tipo === "animal" && (e.comestivel ? "Comestível: serve de proteína para bento." : "Não é comestível."),
    campo("Efeito", e.efeito), campo("Propriedade", e.propriedade), campo("Ingredientes", Array.isArray(receita) ? receita.map(ingrediente) : ""),
    campo("Onde se faz", typeof e.onde === "string" ? e.onde : ""), campo("Rende", e.materiais?.map(nome)), campo("Validade em dias", e.validade_dias)),
  { chaves:`${chave} ${receita ? "receita fazer preparar" : "cacar pescar"}` });
}
for (const m of oficios.materiais) trecho(m.nome, `oficios.html#material/${m.id}`, linhas(`Material de ${m.tipo}, rank ${m.rank}.`, campo("Vem de", nome(m.origem)), campo("Uso", m.uso), m.toxina), { peso:0.7 });
for (const c of oficios.categorias) trecho(`Ofícios: ${c.nome}`, `oficios.html#${c.id}`, linhas(c.resumo, c.como_funciona), { peso:1.3, chaves:"como funciona" });
const viagem = oficios.regras_viagem;
trecho("Regra do bento por viagem", "oficios.html#bentos", linhas(viagem.faixas.map(f => `Bento rank ${f.rank}: ${f.regra}`), viagem.bloqueio, viagem.penalidade, viagem.consumo), { peso:1.6, chaves:"bento rota alcance viagem levar ir ate preciso qual rank exigido travessia" });

// Parte do guia de bentos é montada pelo oficios.js: aqui entram a tabela de exemplos e os textos fixos.
const fonteOficios = ler("oficios.js");
const guiaBento = vm.runInNewContext(`(${fonteOficios.match(/const BENTO_GUIDE = (\{[\s\S]*?\n\});/)[1]})`);
trecho("Qual bento levar em cada rota", "oficios.html#bentos", linhas(Object.entries(guiaBento).map(([r, [titulo, quando, exemplo]]) => `Rank ${r}, ${titulo}: ${quando} Exemplo: ${exemplo}`),
  "Um bento de rank maior serve para viagens menores. O mapa calcula o rank exigido ao traçar a rota."), { peso:1.7, chaves:"bento rota viagem levar ir ate preciso qual rank exigido travessia" });
const calculoBento = fonteOficios.match(/<ol class="bento-metric">[\s\S]*?<\/ol>/)[0];
trecho("Como o mapa calcula o rank do bento", "oficios.html#bentos", texto(calculoBento), { peso:1.3, chaves:"bento rota distancia mar" });
trecho("Bento para o grupo", "oficios.html#bentos", texto(fonteOficios.match(/<p>O bento comum alimenta[\s\S]*?hora da partida\.<\/p>/)[0].replace(/\$\{[^}]*\}/g, "")), { peso:1.3, chaves:"bento dividir cozinheiro" });

// Tabelas que as páginas preenchem por código.
const { AP } = await import(pathToFileURL(path.join(raiz, "ap-regras.js")));
const economia = await import(pathToFileURL(path.join(raiz, "economia-exploracao.js")));
const pares = objeto => Object.entries(objeto).filter(([, v]) => v !== null).map(([k, v]) => `${k} ${Array.isArray(v) ? v.join(" a ") : v}`).join(", ");
trecho("Tabela de pontos da AP", "aprovacao-publica.html", linhas(`Doação por unidade, por rank: ${pares(AP.doacao)}. Item preferido da vila: +${AP.bonusPreferido}. Até ${AP.doacoesPorSemana} doações por semana. Roubo tira o mesmo valor.`,
  `Missão, por rank: ${pares(AP.missao)}.`, `Rota: ${pares(AP.rota)}. Construção: de ${AP.construcao.minimo} a ${AP.construcao.maximo}.`, `Na vila do próprio clã, começa com ${AP.inicialNoCla}.`), { peso:1.3, chaves:"ap reputacao doar missao ganhar pontos" });
trecho("Títulos da AP", "aprovacao-publica.html#titulos", linhas(AP.faixas.map(f => `${f.nome}: ${f.ate === Infinity ? `${f.de} ou mais` : `de ${f.de} a ${f.ate}`}`), `Nukenin: ${AP.nukenin} ou menos.`), { peso:1.3, chaves:"ap reputacao titulo nukenin heroi faixa" });
const { FAMA } = await import(pathToFileURL(path.join(raiz, "fama-regras.js")));
trecho("Tabela de pontos da Fama", "fama-no-submundo.html", linhas(`Contrato cumprido, por rank: ${pares(FAMA.contrato)}. Contrato quebrado tira o mesmo valor. Traição tira ${FAMA.traicao}.`,
  `Entregar item ao submundo, por unidade: ${pares(FAMA.entrega)}. Até ${FAMA.entregasPorSemana} por semana.`, `Roubar de uma vila, por unidade: ${pares(FAMA.roubo)}.`, `Errante começa com ${FAMA.inicialErrante}.`), { peso:1.3, chaves:"fama submundo contrato entrega roubo errante pontos" });
trecho("Títulos da Fama", "fama-no-submundo.html#titulos", linhas(FAMA.faixas.map(f => `${f.nome}: ${f.ate === Infinity ? `${f.de} ou mais` : `de ${f.de} a ${f.ate}`}. ${f.abre}`)), { peso:1.3, chaves:"fama titulo faixa submundo marcado lenda" });
trecho("Limite de coleta e pagamento de missões", "exploracao.html#limite-de-coleta", linhas(`Coleta direta por ninja, por item, em cada cena: ${pares(economia.gatherLimit)}.`, `Pagamento de missão em ryous, por rank: ${pares(economia.missionPay)}.`), { peso:1.4, chaves:"dinheiro ryous missao ganhar pagar coletar maximo" });

// Listas prontas: respondem "quais são os..." sem depender de vários verbetes.
const RANKS = ["E", "D", "C", "B", "A", "S", "SS"];
const porRank = lista => RANKS.map(r => [r, lista.filter(e => e.rank === r).map(e => e.nome)]).filter(([, l]) => l.length).map(([r, l]) => `Rank ${r}: ${l.join(", ")}`);
for (const a of zonas.areas) for (const [chave, ancoraLista, rotulo, extra] of [["animais", "caca", "Animais de caça", "presas bichos fauna"], ["peixes", "pesca", "Peixes", "pescar"]]) {
  const lista = oficios[chave].filter(e => e.areas?.length ? e.areas.includes(a.id) : e.regiao === a.categoria && !e.neve && !e.errante);
  if (lista.length) trecho(`${rotulo} em ${a.nome}`, `oficios.html#${ancoraLista}`, linhas(porRank(lista)), { peso:1.1, chaves:`${extra} lista quais` });
}
for (const [chave, ancoraLista, rotulo] of [["armas", "armas", "Armas"], ["armaduras", "armaduras", "Armaduras"], ["bentos", "bentos", "Bentos"], ["pergaminhos", "pergaminhos", "Pergaminhos"]]) {
  for (const r of RANKS) {
    const lista = oficios[chave].filter(e => e.rank === r);
    if (lista.length) trecho(`${rotulo} rank ${r}`, `oficios.html#${ancoraLista}`, lista.map(e => `${e.nome}${e.dano_base ? ` (${e.tipo}, dano ${e.dano_base})` : e.def ? ` (${e.slot}, DEF ${e.def})` : ""}`).join("; "), { chaves:"lista quais todas todos" });
  }
}
const tipos = new Map();
for (const i of itens.values()) if (i.tipo && i.rank) tipos.set(i.tipo, [...(tipos.get(i.tipo) ?? []), i]);
for (const [tipo, lista] of tipos) trecho(`Lista de itens: ${tipo}`, "craft.html", linhas(porRank(lista)), { peso:0.9, chaves:"lista quais" });

// ---------- Restaurantes, missões e marionetes ----------
const missoes = json("missoes-paradas");
for (const p of json("paradas")) {
  const m = missoes[p.id];
  trecho(p.name, "oficios.html", linhas(`${p.type === "restaurante" ? "Restaurante" : "Casa de chá"} em ${area.get(p.area)}. ${p.description}`, campo("Dono", m?.dono),
    m?.missoes?.map(x => `Missão rank ${x.rank}, ${x.titulo}: ${x.objetivo}`)), { chaves:"restaurante casa cha parada missao" });
}

// ---------- Invocações: só o que é público ----------
// As formas futuras são segredo da árvore. Aqui entram a família, a região e a forma inicial.
const inv = json("invocacoes");
const contrato = inv.regras_contrato;
trecho("Regras de contrato de invocação", "invocacoes.html", linhas(`Cada invocação tem até ${contrato.lideres_por_invocacao} líderes naturais. Cada líder ensina até ${contrato.alunos_por_lider} alunos. Cada pessoa tem até ${contrato.contratos_por_pessoa} contratos; os clãs ${contrato.clas_com_3_contratos.join(", ")} podem ter 3.`, inv.nota_ranks), { peso:1.2, chaves:"invocar contrato kuchiyose" });
for (const r of inv.regioes) {
  trecho(`Invocações da região ${r.nome}`, "invocacoes.html", r.invocacoes.map(i => i.nome).join(", "), { chaves:"invocacao lista quais" });
  for (const i of r.invocacoes) {
    const forma = i.evolucoes?.find(e => e.rank === "E")?.formas?.[0];
    trecho(`Invocação ${i.nome}`, "invocacoes.html", linhas(`Família de invocação da região ${r.nome}.`, forma && `Forma inicial (rank E): ${forma.nome}. ${forma.descricao}`, "As formas seguintes aparecem na Árvore de Invocações conforme a afinidade."));
  }
}

// ---------- Índice de busca ----------
const postings = new Map();
const tamanhos = [];
trechos.forEach((t, n) => {
  const contagem = new Map();
  const soma = (texto, valor) => { for (const termo of termos(texto)) contagem.set(termo, (contagem.get(termo) ?? 0) + valor); };
  soma(t.t, 6);
  soma(t.k, 3);
  soma(t.x, 1);
  let total = 0;
  for (const [termo, valor] of contagem) {
    total += valor;
    if (!postings.has(termo)) postings.set(termo, []);
    postings.get(termo).push(n, valor);
  }
  tamanhos.push(total);
});
// "Impacto", "Captura" e "Ruptura" são jutsus, mas também palavras comuns das regras: essas ficam só com a busca normal.
const comuns = new Map();
for (const t of trechos.filter(({ u }) => !u.startsWith("index.html#acervo"))) {
  for (const palavra of new Set(nomeExato(`${t.t} ${t.x}`).split(" "))) comuns.set(palavra, (comuns.get(palavra) ?? 0) + 1);
}
for (const nome of verbetes.keys()) if (!nome.includes(" ") && comuns.get(nome) > 3) verbetes.delete(nome);
const saida = {
  geradoEm:new Date().toISOString().slice(0, 10),
  trechos:trechos.map(t => [t.t, t.u, t.x, t.p]),
  tamanhos,
  nomes:Object.fromEntries(verbetes),
  postings:Object.fromEntries(postings)
};
const destino = path.join(aqui, "worker/src/indice.json");
fs.writeFileSync(destino, JSON.stringify(saida));
console.log(`${trechos.length} trechos, ${postings.size} termos, ${(fs.statSync(destino).size / 1e6).toFixed(2)} MB em ${path.relative(raiz, destino)}`);
