import { elementalMultiplier, adjustedDamage } from "./combate-calculos.js?v=revisao1";

export const fireballId = "acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo";
const aliases = {
  [fireballId]:["Bola de Fogo", "Grande Bola de Fogo", "Goukakyuu", "Gokakyu", "Goukakyou"],
  "parede-de-agua":["Parede de Água", "Barreira de Água", "Muralha de Água", "Suijinheki"],
  "chicote-de-agua":["Chicote do Fluxo de Água", "Ryuusuiben", "Ryusuiben"]
};
const fold = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const tokens = text => fold(text).match(/[a-z0-9]+/g) ?? [];
const common = new Set("a ao as o os de do da dos das no na nos nas um uma em e ou por para que qual quais eu ele ela esse essa minha meu jutsu jutsus tecnica tecnicas ninja estilo golpe ataque usar usou uso lancar lancei contra efeito efeitos dano chakra alcance custa custo funciona como queria quero saber dizer faz pode posso oi ola tudo bem favor quanto quantos quantas se me ajudar calcular calculo oponente tenho".split(" "));
const generic = new Set("fogo agua terra vento relampago raio chakra energia golpe defesa ataque projecao esfera barreira chama corte selo dragao guarda bijuu".split(" "));
// "Ataque Gigante" perde "ataque" ao virar palavra-chave. Sem essa palavra na pergunta, sobrar só "gigante" não identifica o jutsu.
const nameParts = new Set("ataque golpe estilo tecnica ninja".split(" "));
const words = text => tokens(text).filter(word => !common.has(word));
const link = article => [article.name, `index.html#${encodeURIComponent(article.id)}`];
// "Raiton: Raiga" vale como "Raiga", com peso menor: "Rasengan" é o próprio Rasengan antes de "Fuuton: Rasengan".
const romajiStyle = /^\s*[a-z]+ton:\s*/i;
const namesOf = article => [article.name, ...(aliases[article.id] ?? []), article.japanese, ...(article.aliases ?? [])]
  .flatMap((name, index) => String(name ?? "").split(/[,;、]/).map(text => ({ words:words(text.replace(romajiStyle, "")), styled:romajiStyle.test(text), dropped:tokens(text).filter(word => nameParts.has(word)), preferred:index <= (aliases[article.id]?.length ?? 0) })));

export function buildTechniqueIndex(articles) {
  return articles.filter(article => article.category?.startsWith("Jutsu")).map(article => ({
    article,
    names:namesOf(article).filter(name => name.words.length)
  }));
}

function typoNear(left, right) {
  if (left.length < 5 || right.length < 5 || Math.abs(left.length - right.length) > 1) return false;
  const offset = [...left].findIndex((char, i) => char !== right[i]);
  if (offset < 0) return Math.abs(left.length - right.length) === 1;
  if (left.length === right.length) return left.slice(offset + 1) === right.slice(offset + 1);
  const [longer, shorter] = left.length > right.length ? [left, right] : [right, left];
  return longer.slice(offset + 1) === shorter.slice(offset);
}

function findCandidates(text, index) {
  const query = words(text);
  if (!query.length) return { options:[] };
  const said = new Set(tokens(text));
  const phrased = ` ${query.join(" ")} `;
  const concrete = query.filter(term => term.length >= 3 && !generic.has(term));
  const informative = new Set(concrete.length ? concrete : query.filter(term => term === "dragao" || term === "barreira"));
  const candidates = [];
  for (const { article, names } of index) {
    let score = 0;
    let exact = false;
    for (const name of names) {
      const complete = name.words.length > 1 || name.dropped.every(word => said.has(word));
      const distinctive = complete && (name.words.some(word => !generic.has(word)) || name.preferred && name.words.length >= 2);
      if (distinctive && phrased.includes(` ${name.words.join(" ")} `)) {
        const full = name.words.length * (name.styled ? 15 : 30) + (name.preferred ? 14 : 8);
        if (full > score) { score = full; exact = true; }
        continue;
      }
      const overlap = name.words.filter(word => informative.has(word)).length;
      const near = overlap === 0 && [...informative].some(term => name.words.some(word => !generic.has(word)
        && ((term.length >= 5 && word.startsWith(term)) || typoNear(term, word))));
      const partialScore = (overlap > 0 ? 8 * overlap : near ? 3 : 0) / Math.sqrt(name.words.length);
      if (partialScore > score) { score = partialScore; exact = false; }
    }
    if (score) candidates.push({ article, score, exact });
  }
  candidates.sort((a, b) => b.score - a.score || a.article.name.localeCompare(b.article.name, "pt-BR"));
  const [best, next] = candidates;
  if (!best) return { options:[] };
  if (best.exact && (!next?.exact || best.score - next.score >= 20)) return { article:best.article, options:[] };
  return { options:candidates.filter(candidate => candidate.score >= best.score * .64).slice(0, 4).map(candidate => candidate.article) };
}

const techniqueQuestion = /\b(?:jutsus?|tecnicas?|efeitos?|selos?|alcance|dano|chakra|custa|custo|lancar|lancasse|lanco|lancei|usar|usou|ativar|contra|funciona|faz)\b/;
const followupDetails = /^(?:e\s+)?(?:(?:dano|alcance|selos?|custo|recarga)\W*$|(?:qual|quais|e|quanto|quantos|quantas|como|o que|ele|ela|isso|essa|esse)\b(?=.*\b(?:custa|custo|dano|alcance|selos?|efeitos?|chakra|ch|recarga|funciona|faz|atinge|dura)\b))/;

export function techniqueRequest(text, index, focused) {
  const normalized = fold(text).trim();
  const split = normalized.split(/\s+(?:contra|vs\.?|versus|(?:e\s+)?(?:ele|ela|o alvo|o oponente)\s+(?:usou|usa|usar|ativou))\s+/i, 2);
  if (focused?.[0] && /^(?:e\s+)?(?:se\s+(?:ele|ela|o alvo|o oponente)\s+(?:usar|usou|ativar)|contra)\s+/.test(normalized)) {
    const defense = normalized.replace(/^(?:e\s+)?(?:se\s+(?:ele|ela|o alvo|o oponente)\s+(?:usar|usou|ativar)|contra)\s+/, "");
    const target = findCandidates(defense, index);
    if (target.article || target.options.length) return { slots:[{ article:focused[0], options:[] }, target], text };
  }
  if (split.length === 2 && split[0] && split[1]) {
    const pair = split.map(part => findCandidates(part, index));
    if (pair.every(slot => slot.article || slot.options.length)) return { slots:pair, text };
  }
  const subject = findCandidates(text, index);
  if (subject.article) return { slots:[subject], text };
  if (focused?.length && followupDetails.test(normalized) && !subject.options.length) {
    const slot = focused.length === 1 ? { article:focused[0], options:[] } : { options:focused };
    return { slots:[slot], text };
  }
  if (subject.options.length && (techniqueQuestion.test(normalized) || tokens(text).length <= 2)) return { slots:[subject], text };
  return null;
}

export function confirmedTechnique(text, choices) {
  const normalized = fold(text).trim().replace(/[.!?]+$/, "");
  const number = normalized.match(/^(?:(?:opcao|a|o|numero)\s+)*(\d+)$/)?.[1];
  const written = /^(?:a\s+|o\s+)?(primeir[ao]|segund[ao]|terceir[ao]|quart[ao])(?:\s+opcao)?$/.exec(normalized);
  if (number) return choices[Number(number) - 1];
  if (written) return choices[["primeir", "segund", "terceir", "quart"].indexOf(written[1].slice(0, -1))];
  if (/^(?:sim|isso|essa|esse|aquela|exato|isso mesmo)$/.test(normalized) && choices.length === 1) return choices[0];
  const matches = choices.filter(article => namesOf(article).some(name => name.words.length && name.words.join(" ") === words(text).join(" ")));
  return matches.length === 1 ? matches[0] : undefined;
}

const detailQuestions = [
  { question:/\b(?:custo|custa|consome|gasta|quanto (?:de )?(?:chakra|ch|vigor|vig))\b/, key:/\b(?:custo|consumo)\b/, value:/\b\d+\s*(?:ch|chakra|vig|vigor)\b/ },
  { question:/\b(?:alcance|distancia|metros|quadrados)\b/, key:/\b(?:alcance|distancia)\b/, value:/\b\d+\s*(?:m|metros|quadrados)\b/ },
  { question:/\b(?:dano|hp|acerto|doi)\b/, key:/\b(?:dano|impacto)\b/, value:/\b\d+\s*hp\b/ },
  { question:/\b(?:selos?|executar|conjurar|recarga|ativar|duracao)\b/, key:/\b(?:selos?|execucao|ativacao|recarga|duracao)\b/, value:/\b\d+\s*selos?\b/ }
];
const placeholder = /^(?:em revisao|nao informado|nao se aplica|nao definido|desconhecido|[-–—]+)$/i;
const realValue = value => typeof value === "string" && value.trim() && !placeholder.test(fold(value.trim()));

function linesOf(article) {
  const lines = [];
  const effect = article.facts?.Efeito;
  if (realValue(article.summary) && article.summary !== article.styles?.join(" · ")) lines.push({ key:"efeito", value:article.summary });
  if (realValue(effect) && effect !== article.summary) lines.push({ key:"efeito", value:`Efeito · ${effect}` });
  for (const [label, value] of Object.entries(article.facts ?? {})) {
    if (label === "Efeito" || !realValue(value) || !/rank|classe|alcance|selos?|chakra|vigor|custo|dano|duracao|recarga|afinidade/.test(fold(label))) continue;
    lines.push({ key:fold(label), value:`${label} · ${value}` });
  }
  for (const [title, body] of article.sections ?? []) {
    if (realValue(body) && /efeito|execucao|uso|ativacao|confronto|resolucao/.test(fold(title)) && !lines.some(line => line.value === body)) {
      lines.push({ key:fold(title), value:body });
    }
  }
  return lines;
}

export function describeTechnique(article, question) {
  const text = fold(question);
  const requested = detailQuestions.find(({ question:pattern }) => pattern.test(text));
  const lines = linesOf(article);
  const relevant = requested ? lines.filter(line => requested.key.test(line.key) || requested.value.test(fold(line.value))) : [];
  const steps = [...relevant, ...lines.filter(line => !relevant.includes(line))].slice(0, 4).map(line => line.value);
  if (requested && !relevant.length) steps.unshift("O verbete ainda não traz um valor para isso. Se a sua mesa já definiu o valor, me passe o número ou a regra que está usando.");
  if (!steps.length) steps.push("Encontrei a técnica pelo nome. O acervo ainda não traz detalhes suficientes para descrever seu efeito em jogo.");
  return { title:article.name, steps, sources:[link(article)] };
}

const affinities = { fogo:"Fogo", agua:"Água", vento:"Vento", terra:"Terra", raio:"Raio", relampago:"Raio" };
function elementOf(article) {
  const values = [...new Set([...(article.elements ?? []), article.element].filter(Boolean).map(fold))];
  return values.length === 1 ? affinities[values[0]] : null;
}

export function compareTechniques(attack, defense, question) {
  const first = describeTechnique(attack, "");
  const second = describeTechnique(defense, "");
  const steps = [`${attack.name} — ${first.steps[0]}`, `${defense.name} — ${second.steps[0]}`];
  const [a, b] = [elementOf(attack), elementOf(defense)];
  const sources = [link(attack), link(defense)];
  if (a && b) {
    const multiplier = elementalMultiplier(fold(a), fold(b));
    const base = fold(question).match(/\bdano\s*(?:base|bruto)?\s*(?::|=|e|de)?\s*(\d+)\b|\b(\d+)\s*(?:hp\s+)?de dano\b/);
    steps.push(`Na roda elemental, se o primeiro jutsu for o ataque e o segundo o interceptar, ${a} contra ${b} usa ×${multiplier.toLocaleString("pt-BR")}.`);
    if (base) steps.push(`Com ${base[1] ?? base[2]} de dano antes da afinidade, o impacto ajustado é de ${adjustedDamage(Number(base[1] ?? base[2]), fold(a), fold(b))} HP.`);
    else steps.push("Para calcular o confronto da sua cena, diga o dano do ataque antes da afinidade e como a defesa intercepta o golpe.");
    sources.push(["Vantagem elemental", "exploracao.html#vantagem-elemental"]);
  } else steps.push("A roda elemental exige um elemento básico identificado de cada lado. Para decidir o confronto, me diga quais variações, elementos e regras de defesa sua mesa está usando.");
  return { title:"Confronto de jutsus", steps, sources };
}
