import { adjustedDamage, barrierImpact, elementalMultiplier, guardReduction, hitDamage, payJutsu, splitBunshin, vigorCost } from "./combate-calculos.js?v=barreira";
import { ranks } from "./expedicoes-modelo.js";

const elements = { fogo:"Fogo", vento:"Vento", raio:"Raio", terra:"Terra", agua:"Água" };
const elementNames = "fogo|vento|raio|terra|agua";
const barrierName = /\b(?:barreira|parede|muralha|escudo)\b/;
const fireball = /\b(?:bola (?:de )?fogo|go(?:u)?kaky(?:u|ou)+)\b/;
const waterWall = /\b(?:suijinheki|(?:barreira|parede|muralha|escudo) (?:de )?agua)\b/;
const fireballPilot = { damage:42, chakra:25, range:"5 a 15 m", seals:2, cooldown:2 };
const waterWallPilotHp = 60;
const source = {
  barrier:["Guarda e HP de barreira", "exploracao.html#guarda-barreira"],
  elements:["Vantagem elemental", "exploracao.html#vantagem-elemental"],
  fireball:["Grande Bola de Fogo", "index.html#acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo"],
  waterWall:["Formação da Parede de Água", "index.html#parede-de-agua"],
  profile:["Simuladores da ficha", "perfil.html#profile-combat"],
  pilot:["Duelo de teste entre Sora e Nami", "https://github.com/Queiroz21/shogun_jidai/blob/main/docs/duelo-intensivo-nivel-25-sora-nami.md"]
};

const normalize = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const value = (text, pattern) => {
  const match = text.match(pattern);
  const number = Number(match?.[1]);
  return Number.isSafeInteger(number) && number >= 0 ? number : null;
};
const rankOf = (text, pattern) => ranks[text.match(pattern)?.[1].toUpperCase()];
const result = (title, steps, sources, context = null) => ({ title, steps, sources, context });

export function fireballQuestion(question) {
  const text = normalize(question);
  const { damage, chakra, range, seals, cooldown } = fireballPilot;
  const effect = "Ao lançar a técnica, seu personagem projeta fogo à frente para atingir quem estiver na trajetória. Cobertura física pode interceptar a linha do ataque.";
  const test = `Na versão do duelo de teste, um acerto pleno causa ${damage} HP de dano. O alcance é de ${range}, a execução usa ${seals} selos e custa ${chakra} CH. A recarga dura ${cooldown} rodadas completas.`;
  const timing = /\b(?:dano|hp|custa|custo|chakra|ch|alcance|distancia|selos?|recarga)\b/.test(text);
  return result("Grande Bola de Fogo", timing ? [test, effect] : [effect, test], [source.fireball, source.pilot], { kind:"technique", ball:true, attack:"fogo" });
}

function barrierQuestion(text, earlier) {
  const attackElement = text.match(new RegExp(`\\b(?:ataque|golpe|jutsu)(?: de| e|:)\\s*(${elementNames})\\b`))?.[1];
  const defenseElement = text.match(new RegExp(`\\b(?:barreira|parede|muralha|escudo)(?: de| e|:)\\s*(${elementNames})\\b`))?.[1];
  const ball = fireball.test(text) || !attackElement && earlier?.ball;
  const wall = waterWall.test(text) || !defenseElement && earlier?.wall;
  const attack = attackElement ?? (ball ? "fogo" : earlier?.attack);
  const guardElement = defenseElement ?? (wall ? "agua" : earlier?.guardElement);
  const power = value(text, /\b(?:pot|potencia)\s*(?::|=|de|e)?\s*(\d+)\b/) ?? earlier?.power;
  const attackRank = rankOf(text, /\b(?:jutsu|golpe|ataque)\s+(?:de\s+)?rank\s+([edcbas])\b/) ?? earlier?.attackRank;
  const barrierRank = rankOf(text, /\bbarreira\s+(?:de\s+)?rank\s+([edcbas])\b/) ?? earlier?.barrierRank;
  const damage = value(text, /\b(?:dano|impacto)\s*(?:base|bruto)?\s*(?::|=|foi de|e de|e|de)?\s*(\d+)\b/)
    ?? value(text, /\b(\d+)\s*(?:hp\s+)?de dano\b/) ?? earlier?.damage;
  const hp = value(text, /\b(?:barreira|parede|muralha|escudo)(?:\s+de\s+[a-z]+)?\s+(?:ficou com|esta com|tem|com)\s*(\d+)\b/)
    ?? value(text, /\bhp\s+(?:atual\s+)?da\s+(?:barreira|parede)(?:\s+de\s+[a-z]+)?\s*(?::|=|e)?\s*(\d+)\b/)
    ?? value(text, /\b(?:barreira|parede|muralha|escudo)(?:\s+de\s+[a-z]+)?\s*[:=]?\s*(\d+)\s*hp\b/)
    ?? value(text, /\b(\d+)\s+hp\s+(?:na|da|de)\s+(?:barreira|parede)\b/) ?? earlier?.hp;
  const before = damage ?? attackRank?.dano[1] ?? (ball ? (power == null ? fireballPilot.damage : ranks.C.dano[1]) : null);
  const integrity = hp ?? barrierRank?.barreira ?? (wall ? waterWallPilotHp : null);
  const name = ball && wall ? "Bola de Fogo contra Parede de Água" : "Ataque contra uma barreira";
  const sources = [source.barrier, ...(attack && guardElement ? [source.elements] : []), ...(ball ? [source.fireball] : []), ...(wall ? [source.waterWall] : [])];
  const steps = ["Confira se a barreira ficou pronta antes do impacto e se intercepta a trajetória do golpe."];
  if (attack && guardElement) {
    const multiplier = elementalMultiplier(attack, guardElement);
    const effect = multiplier < 1 ? "desvantagem, −50%" : multiplier > 1 ? "vantagem, +50%" : "relação neutra";
    steps.push(`Na roda do piloto, ${elements[attack]} contra ${elements[guardElement]} tem ${effect}. Arredonde o dano ajustado ao múltiplo de 5 mais próximo.`);
  }
  if (before != null && integrity != null) {
    const hasPower = damage == null && power != null;
    const finalDamage = hasPower ? hitDamage(before, power, attack, guardElement) : adjustedDamage(before, attack, guardElement);
    const { blocked, remaining, excess } = barrierImpact(finalDamage, integrity);
    const label = damage == null || hp == null ? "Exemplo com valores do piloto" : "Com os valores que você informou";
    steps.push(`${label}, ${before} de dano antes da afinidade${hasPower ? ` com POT ${power}` : ""} vira ${finalDamage}. A barreira, com ${integrity} HP, absorve ${blocked} e fica com ${remaining} HP.`);
    if (remaining === 0 && finalDamage > 0) {
      steps.push(excess ? `A barreira se rompe. Sobram ${excess} HP de dano. Confira na ficha da defesa se o excedente atravessa.`
        : "A barreira se rompe ao absorver o golpe inteiro.");
    } else if (finalDamage > 0) steps.push("A barreira segura todo o golpe. Ninguém atrás dela recebe dano desse impacto.");
  } else {
    steps.push("Subtraia o dano ajustado do HP atual da barreira. Se ela romper, a ficha da técnica determina se o excedente alcança o alvo.");
  }
  if (damage == null || hp == null) steps.push("Para calcular sua cena, diga o dano do golpe antes da afinidade e o HP atual da barreira. Exemplo: “dano 80, barreira com 30 HP”.");
  return result(name, steps, sources, { kind:"barrier", ball, wall, attack, guardElement, power, attackRank, barrierRank, damage, hp });
}

function guardQuestion(text) {
  const damage = value(text, /\bdano\s*(?::|=|de|e)?\s*(\d+)\b/) ?? value(text, /\b(\d+)\s*(?:hp\s+)?de dano\b/);
  const guard = value(text, /\bguarda\s*(?::|=|de|e)?\s*(\d+)\b/);
  if (damage == null && guard == null) return null;
  const steps = ["Resolva primeiro se a guarda é válida. Na guarda parcial, use o teto de metade do dano, com redução mínima de 1 HP quando há dano e a guarda é válida."];
  if (damage != null && guard != null) {
    const reduction = guardReduction(damage, guard);
    steps.push(`Com ${damage} de dano e Guarda ${guard}, reduza ${reduction} HP. Passam ${damage - reduction} HP.`);
  } else steps.push("Diga os dois valores. Exemplo: “dano 5 e guarda 5”.");
  return result("Dano após a guarda", steps, [source.barrier]);
}

function resourceQuestion(text, clones) {
  const costPattern = /\b(?:custo|custa|gasta)\s*(?:de|=|:|e)?\s*(\d+)\s*(?:chakra|ch)?\b/;
  const cost = value(text, costPattern);
  const chakra = value(text.replace(costPattern, ""), /\b(\d+)\s*(?:chakra|ch)\b/) ?? value(text, /\b(?:chakra|ch)\s*(?:atual|=|:)\s*(\d+)\b/);
  const vigor = value(text, /\b(\d+)\s*(?:vig|vigor)\b/) ?? value(text, /\b(?:vig|vigor)\s*(?:atual|=|:)\s*(\d+)\b/);
  const cloneCount = value(text, /\b(\d+)\s*(?:clones?|bunshins?|bushins?)\b/);
  const chakraCost = cost ?? rankOf(text, /\brank\s+([edcbas])\b/)?.chakra;
  const postCast = /\b(?:pos|apos|depois (?:de|da|do)) (?:a |o )?(?:conjur|invoc|pag)/.test(text);
  if (!clones && chakraCost == null) return null;
  const steps = [];
  let resources = chakra != null && vigor != null ? { chakra, vigor } : null;
  if (chakraCost != null && !postCast) {
    steps.push(chakraCost === 0 ? "O custo informado é 0 CH e 0 VIG."
      : `O custo é ${chakraCost} CH. Se faltar Chakra, pague tudo em Vigor: ${vigorCost(chakraCost)} VIG.`);
    if (resources) {
      resources = payJutsu(chakra, vigor, chakraCost);
      if (!resources.paidWith) return result("Reservas insuficientes", [...steps, `Com ${chakra} CH e ${vigor} VIG, você ainda precisa recuperar recursos para conjurar.`], [source.profile]);
      steps.push(`Com os saldos informados, o pagamento sai em ${resources.paidWith}. Sobram ${resources.chakra} CH e ${resources.vigor} VIG.`);
    }
  }
  if (clones) {
    steps.push("Para um Bunshin físico com essa regra, divida as reservas após a conjuração em partes iguais, contando o original. Os restos ficam com o original.");
    if (resources && cloneCount > 0 && cloneCount < Number.MAX_SAFE_INTEGER && (postCast || chakraCost != null)) {
      const { perClone, original } = splitBunshin(resources.chakra, resources.vigor, cloneCount);
      steps.push(`São ${cloneCount + 1} partes. Cada clone recebe ${perClone.chakra} CH e ${perClone.vigor} VIG. O original fica com ${original.chakra} CH e ${original.vigor} VIG.`);
    } else steps.push("Informe quantos clones criou e quanto CH e VIG sobraram depois de conjurar, ou passe as reservas e o custo da conjuração.");
  }
  return result(clones ? "Divisão do Bunshin físico" : "Pagamento de um Jutsu", steps, [source.profile]);
}

export function analyzeCombatQuestion(question, previous) {
  const text = normalize(question);
  const firstPair = text.match(new RegExp(`\\b(${elementNames})\\s+(?:contra|vs\\.?|versus)\\s+(${elementNames})\\b`));
  const namedFireball = fireball.test(text);
  const followsBarrier = previous?.kind === "barrier" && /^\s*(?:e se|agora|o dano|meu dano|dano|a barreira|barreira|(?:o )?hp)\b/.test(text);
  const followsTechnique = previous?.kind === "technique" && /^\s*(?:e se|se |contra|e contra|e uma|e a|e com)\b/.test(text);
  if ((barrierName.test(text) || waterWall.test(text)) && (namedFireball || waterWall.test(text) || /\b(?:ataque|golpe|impacto|dano)\b/.test(text) && /\d|contra|intercept/.test(text) || followsTechnique)) {
    return barrierQuestion(text, followsBarrier || followsTechnique ? previous : null);
  }
  if (/\bguarda\b/.test(text)) return guardQuestion(text);
  if (/\b(?:clones?|bunshins?|bushins?)\b/.test(text)) return resourceQuestion(text, true);
  if (/\b(?:chakra|vigor|ch|vig)\b/.test(text) && /\b(?:jutsu|rank|custo|custa|gasta|pagar)\b/.test(text)) return resourceQuestion(text, false);
  if (firstPair) {
    const [, attack, defense] = firstPair;
    const multiplier = elementalMultiplier(attack, defense);
    return result(`${elements[attack]} contra ${elements[defense]}`, [
      `Na roda do piloto, um ataque de ${elements[attack]} contra ${elements[defense]} usa ×${multiplier.toLocaleString("pt-BR")}.`,
      `Um golpe de 40 viraria ${adjustedDamage(40, attack, defense)} depois de aplicar a afinidade e arredondar.`
    ], [source.elements]);
  }
  if (followsBarrier && /\d/.test(text)) return barrierQuestion(text, previous);
  const detailsOfPrevious = previous?.kind === "technique" && /^(?:e\s+)?(?:quanto(?:\s+(?:de\s+)?(?:dano|hp|chakra|ch))?\s+(?:custa|da|gasta|causa)|(?:qual|quais)\s+(?:e\s+|sao\s+)?(?:(?:o|a|os)\s+)?(?:efeitos?|dano|custo|alcance|selos?|recarga)|(?:quanto|quantos|quantas)\s+(?:de\s+)?(?:dano|hp|chakra|ch|selos?|rodadas?))\b/.test(text.trim());
  if (namedFireball || detailsOfPrevious) return fireballQuestion(text);
  return null;
}
