// Contas que o Shogunito faz com a calculadora oficial (combate-calculos.js), sem IA: custo em Chakra, HP, movimento e dano.
// Só responde quando a pergunta traz todos os números. Qualquer dado a mais ou a menos fica para a IA e a Wiki.
import { acrescimoChakra, baseDaArma, bonusTecnicaArma, comPercentual, commonHit, ajusteDeCusto, descontoDeControle, hitDamage, mod, techniqueBonus, atributoDaArma } from "./combate-calculos.js?v=revisao1";
import { REGUA } from "./jutsu-custo.js?v=revisao1";

const fold = texto => String(texto ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/(\d)\.(?=\d{3}\b)/g, "$1").replace(/\s+/g, " ");
const extenso = { um:1, uma:1, dois:2, duas:2, tres:3 };
const valorDe = (q, nome) => {
  const achado = q.match(new RegExp(`\\b(?:${nome})\\b(?: de| com| em| e| igual a)* ?(\\d+)`)) ?? q.match(new RegExp(`(\\d+) ?(?:pontos )?(?:de |em )?(?:${nome})\\b`));
  return achado && Number(achado[1]);
};
const stacksDe = (q, raiz) => {
  if (!q.includes(raiz)) return 0;
  const achado = q.match(new RegExp(`\\b(\\d|um|uma|dois|duas|tres) (?:stacks? )?(?:de )?${raiz}`)) ?? q.match(new RegExp(`${raiz}\\w* (\\d)\\b`));
  return achado ? extenso[achado[1]] ?? Number(achado[1]) : null;
};
const casas = n => String(n).replace(".", ",");
const danoDoRank = { E:10, D:20, C:40, B:60, A:90, S:130 };
const classes = { katana:"media", wakizashi:"media", kunai:"leve", tanto:"leve", nodachi:"pesada", naginata:"pesada" };

function custo(q) {
  if (!/\b(?:cust\w+|gast\w+|pag\w+)\b/.test(q) || /\b(?:tenho|vigor|vig|hibrid\w+|mist\w+|perks?|port\w+|respirac\w+|marionetes?|bonecos?)\b/.test(q)) return null;
  const control = valorDe(q, "ctr|controle(?: de chakra)?"), exaustao = stacksDe(q, "exaust"), instabilidade = stacksDe(q, "instabil");
  if (exaustao === null || instabilidade === null || (control === null && !exaustao && !instabilidade)) return null;
  const rank = q.match(/\brank ([edcbas])\b|\bjutsu ([edcbas])\b/), rankCitado = (rank?.[1] ?? rank?.[2])?.toUpperCase();
  const chakra = Number(q.match(/(\d+) ?(?:de )?(?:ch\b|chakra)/)?.[1]) || REGUA[rankCitado]?.padrao;
  const cla = Number(q.match(/\bcla\b\D{0,16}(\d+) ?%/)?.[1] ?? 0);
  if (!chakra || (q.includes("%") && !cla) || (/\bcla\b/.test(q) && !cla)) return null;
  const desconto = -ajusteDeCusto(-cla, control ?? 0), base = comPercentual(chakra, -desconto), aumento = acrescimoChakra({ exaustao, instabilidade }), final = comPercentual(base, aumento);
  const partes = [control !== null && `CTR ${control} tira ${descontoDeControle(control)}%`, cla && `o clã tira ${cla}%`].filter(Boolean).join(" e ");
  return { message:[`Custa ${final} CH.`, `- Custo da técnica${chakra === REGUA[rankCitado]?.padrao ? ` (padrão do Rank ${rankCitado})` : ""}: ${chakra} CH.`,
    partes && `- Desconto: ${partes}${desconto === 60 ? ", com teto de 60%" : ""}. ${chakra} − ${desconto}% = ${casas(Math.round(chakra * (100 - desconto)) / 100)}, que vira ${base} CH.`,
    aumento && `- ${exaustao && instabilidade ? "Exaustão e Instabilidade somam" : exaustao ? "Exaustão soma" : "Instabilidade soma"} +${aumento}%${aumento === 60 && exaustao + instabilidade > 3 ? " (teto)" : ""}: ${base} + ${aumento}% = ${casas(Math.round(base * (100 + aumento)) / 100)}, que vira ${final} CH.`,
    "- Cada etapa arredonda para cima. O aumento dos stacks entra depois do desconto."].filter(Boolean).join("\n"),
    links:[["Desconto do Controle", "regras.html#custos-jutsus"], ["Status e stacks", "regras.html#status"]] };
}

function vida(q) {
  const nivel = valorDe(q, "nivel|lvl|level"), con = valorDe(q, "con|constituicao");
  if (!/\b(?:hp|vida)\b/.test(q) || nivel === null || con === null || /\b(?:cao|caes|cachorro|marionetes?|bonecos?|for|forca)\b/.test(q)) return null;
  return { message:`${40 + 4 * nivel + 3 * con} de HP.\n- HP = 40 + 4 × nível + 3 × CON.\n- 40 + 4 × ${nivel} + 3 × ${con} = 40 + ${4 * nivel} + ${3 * con}.`, links:[["Recursos e atributos compostos", "regras.html#compostos"]] };
}

function movimento(q) {
  const agi = valorDe(q, "agi|agilidade");
  if (agi === null || !/\b(?:casas|quadrados)\b/.test(q) || !/\b(?:ando|anda|andar|movo|move|mover|movimento|desloc\w+)\b/.test(q) || /\b(?:congel\w+|asas?|port\w+|respirac\w+|sakon)\b/.test(q)) return null;
  const m = mod(agi);
  return { message:`${3 + Math.max(0, m)} casas por rodada.\n- Movimento = 3 + modificador de AGI, no mínimo 3.\n- AGI ${agi} tem modificador ${m > 0 ? `+${m}` : String(m).replace("-", "−")}.\n- O trajeto é um só, dividido entre o seu turno e as suas respostas.`, links:[["Movimento por rodada", "regras.html#movimento"]] };
}

function dano(q) {
  if (!/\b(?:dano|causa|tira)\b/.test(q) || /\b(?:contra|def|defesa|port\w+|respirac\w+|raspao|elemento|vantagem|desvantagem|kubisaki|surpresa)\b/.test(q)) return null;
  const arma = q.match(/\b(katana|wakizashi|kunai|tanto|nodachi|naginata)(?: de)?(?: rank)? ([edcbas])\b/);
  if (!arma) return null;
  const classe = classes[arma[1]], rankArma = arma[2].toUpperCase(), agi = valorDe(q, "agi|agilidade"), forca = valorDe(q, "for|forca");
  if (classe === "leve" ? agi === null : classe === "pesada" ? forca === null : agi === null && forca === null) return null;
  const { sigla, pontos } = atributoDaArma(classe, { agi:agi ?? 0, for:forca ?? 0 });
  const rank = q.replace(arma[0], "").match(/\b(?:tecnica|jutsu)(?: de)?(?: rank)? ([edcbas])\b/)?.[1].toUpperCase();
  if (!rank && /\b(?:tecnica|jutsu)\b/.test(q)) return null;
  const nome = `${arma[1] === "tanto" ? "tantō" : arma[1]} ${rankArma}`, base = baseDaArma(rankArma, classe);
  return { message:rank
    ? `${hitDamage(danoDoRank[rank], pontos) + bonusTecnicaArma[rankArma]} de dano, em acerto pleno e antes da armadura.\n- Dano padrão da técnica Rank ${rank}: ${danoDoRank[rank]}.\n- ${sigla} ${pontos} ÷ 8 = ${techniqueBonus(pontos)}.\n- Bônus da ${nome}: ${bonusTecnicaArma[rankArma]}.\n- Se a ficha da técnica trouxer outro dano, vale a ficha.`
    : `${commonHit(base, pontos)} de dano no golpe comum, em acerto pleno e antes da armadura.\n- Base da ${nome}: ${base}.\n- ${sigla} ${pontos} ÷ 10 = ${Math.floor(pontos / 10)}.`, links:[["Armas e armaduras no combate", "regras.html#equipamentos"]] };
}

// Clã citado pelo nome pode ter passiva que muda a conta: aí a resposta fica com a Wiki.
export function contaAnswer(texto, clas = []) {
  const q = fold(texto);
  if (clas.some(nome => ` ${q.replace(/[^a-z0-9]+/g, " ")} `.includes(` ${fold(nome)} `))) return null;
  return custo(q) ?? vida(q) ?? movimento(q) ?? dano(q);
}
