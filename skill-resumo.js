// Texto essencial de cada skill para a ficha copiada: efeito no nível atual, gasto, quando usar, como funciona e limites.
// A fonte são os artigos da Wiki (wiki-skills-*.js). Skill sem artigo usa a descrição cadastrada na árvore.
import { loadScript } from "./wiki-acervo-loader.js?v=jutsus1";
import { wikiSkillSlug } from "./skill-wiki.js?v=1";

const slug = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

// Mesmos arquivos e versões de wiki-acervo-loader.js, só a parte de skills.
const ARQUIVOS = [
  ["wiki-skills-fisico.js?v=defesa-01", () => typeof physicalSkillArticles !== "undefined"],
  ["wiki-skills-fisico-complemento.js?v=fisico-fechado-01", () => typeof physicalSkillComplementLoaded !== "undefined"],
  ["wiki-skills-chakra.js?v=aprendizado-jutsu-02", () => typeof chakraSkillCatalogLoaded !== "undefined"],
  ["wiki-skills-elemental.js?v=elementos-kkg-02", () => typeof elementalSkillCatalogLoaded !== "undefined"],
  ["wiki-skills-doujutsu.js?v=sharingan-lote2-01", () => typeof doujutsuSkillCatalogLoaded !== "undefined"],
  ["wiki-skills-mental.js?v=cozinheiro1", () => typeof mentalSkillCatalogLoaded !== "undefined"],
  ["wiki-skills-caca-sensorial.js?v=1", () => typeof huntingSensorySkills !== "undefined"]
];

let artigos;
export function carregarSkillsDaWiki() {
  artigos ??= (async () => {
    for (const [arquivo, carregado] of ARQUIVOS) if (!carregado()) await loadScript(arquivo);
    const mapa = new Map();
    for (const artigo of [...chakraSkillArticles, ...elementalSkillArticles, ...doujutsuSkillArticles, ...mentalSkillArticles, ...physicalSkillArticles]) {
      const completo = { ...artigo, uso:skillArticleMetadata[artigo.id] ?? {} };
      mapa.set(artigo.id, completo);
    }
    for (const artigo of [...mapa.values()]) if (!mapa.has(slug(artigo.name))) mapa.set(slug(artigo.name), artigo);
    return mapa;
  })().catch(error => {
    artigos = undefined;
    throw error;
  });
  return artigos;
}

// "1 / 1 / 2 / 2 / 3 casas" no nível 3 vira "2 casas".
function valorNoNivel(valor, nivel) {
  const partes = String(valor).split(" / ");
  if (partes.length < 2) return null;
  const escolhido = partes[Math.min(nivel, partes.length) - 1].trim();
  const unidade = partes.at(-1).match(/^[+−-]?\d+(?:[.,]\d+)?(\D.*)$/)?.[1] ?? "";
  return /^[+−-]?\d+(?:[.,]\d+)?$/.test(escolhido) ? escolhido + unidade : escolhido;
}

// Em "Nível 1 … Nível 2 …", corta os níveis que o personagem ainda não tem.
function ateONivel(texto, nivel) {
  const marcas = [...texto.matchAll(/(?:^|[.;:]\s+)(?:n[íi]vel|est[áa]gio) (\d)\b/gi)];
  if (marcas.length < 2 || marcas.some((marca, i) => Number(marca[1]) !== i + 1) || marcas.length <= nivel) return texto;
  return `${texto.slice(0, marcas[nivel].index).replace(/[;:,.\s]+$/, "")}.`;
}

const EXEMPLO = /exemplo|como ler/i;
const LIMITE = /^(limite|fraqueza|quando não|o que não|falha|interrupção)/i;
const REPETIDAS = ["Cada estágio custa 1 Perk.", "A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis.",
  "A skill interpreta pistas acessíveis ou aplica a técnica descrita."];
const util = valor => valor && !/^(não definido|não se aplica|sem recarga|não|1 perk por estágio)$/i.test(valor);

function linhasDoArtigo(artigo, nivel) {
  const linhas = [];
  const fatos = Object.entries(artigo.facts ?? {}).filter(([nome]) => !/^(estágios|pré-requisitos?)$/i.test(nome));
  const custo = fatos.find(([nome]) => nome === "Custo")?.[1] ?? artigo.uso.cost;
  const doNivel = fatos.filter(([nome]) => nome !== "Custo").map(([nome, valor]) => {
    const atual = valorNoNivel(valor, nivel);
    return atual ? `${nome}: ${atual}` : /^(custo|manutenção|confronto|dano)/i.test(nome) ? `${nome}: ${valor}` : "";
  }).filter(Boolean);
  if (doNivel.length) linhas.push(`No nível ${nivel}: ${doNivel.join(" · ")}`);
  const uso = [["Custo", custo && (valorNoNivel(custo, nivel) ?? custo)], ["Quando", artigo.uso.activation], ["Duração", artigo.uso.duration],
    ["Manutenção", artigo.uso.maintenance], ["Recarga", artigo.uso.cooldown]].filter(([, valor]) => util(valor));
  if (uso.length) linhas.push(uso.map(([nome, valor]) => `${nome}: ${valor}`).join(" · "));
  const como = [], limites = [];
  for (const [titulo, conteudo] of artigo.sections ?? []) {
    if (EXEMPLO.test(titulo)) continue;
    const estagio = titulo.match(/^(?:n[íi]ve(?:l|is)|est[áa]gios?) (\d)/i)?.[1];
    if (estagio && Number(estagio) > nivel) continue;
    const texto = REPETIDAS.reduce((resto, frase) => resto.replace(frase, ""), ateONivel(String(conteudo), nivel)).replace(/\s+/g, " ").trim();
    if (texto) (LIMITE.test(titulo) ? limites : como).push(texto);
  }
  if (como.length) linhas.push(`Como funciona: ${como.join(" ")}`);
  if (limites.length) linhas.push(`Limites: ${limites.join(" ")}`);
  return linhas;
}

// Descrição da árvore: "Descrição: …", linhas "lvl N → …" e "Regras fixas:" com itens.
function linhasDaArvore(skill) {
  const descricao = String(skill.desc ?? "").trim();
  if (!descricao || /^sem descrição/i.test(descricao)) return [];
  if (!/^\s*lvl\s+\d+\s*→/im.test(descricao)) return [descricao.replace(/\s+/g, " ")];
  const linhas = [], regras = [];
  for (const linha of descricao.split("\n").map(texto => texto.trim()).filter(Boolean)) {
    const nivel = linha.match(/^lvl\s+(\d+)\s*→\s*(.+)$/i);
    if (nivel) { if (Number(nivel[1]) <= skill.level) linhas.push(`Nível ${nivel[1]}: ${nivel[2]}`); }
    else if (linha.startsWith("•")) regras.push(linha.slice(1).trim());
    else if (!/^regras fixas/i.test(linha)) linhas.push(linha.replace(/^descrição:\s*/i, ""));
  }
  return regras.length ? [...linhas, `Regras: ${regras.join(" ")}`] : linhas;
}

// Linhas de uma skill comprada. "wiki" é o resultado de carregarSkillsDaWiki, ou undefined se a Wiki falhou.
export function resumoDaSkill(skill, wiki) {
  const artigo = wiki?.get(wikiSkillSlug(skill)) ?? wiki?.get(slug(skill.id)) ?? wiki?.get(slug(skill.name));
  return {
    nome: artigo?.name ?? String(skill.name || skill.id).replace(/\s+/g, " ").trim(),
    linhas: artigo ? [artigo.summary, ...linhasDoArtigo(artigo, skill.level)].filter(Boolean) : linhasDaArvore(skill)
  };
}
