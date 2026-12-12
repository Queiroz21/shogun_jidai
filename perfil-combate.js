import { barrierImpact, elementalMultiplier, guardReduction, hitDamage, kawarimiOutcome, mod, opposedChance, payJutsu, roundCombat, splitBunshin, vigorCost } from "./combate-calculos.js?v=barreira";
import { ranks } from "./expedicoes-modelo.js";
import { recursosDaFicha } from "./ficha-base.js";

const checks = [
  ["Ataque físico rápido", "AGI × AGI", "agi"],
  ["Acertar um jutsu guiado", "CTR × AGI", "ctr"],
  ["Detectar ou rastrear", "PER × PER", "per"],
  ["Fazer o engano passar", "INT × PER", "int"],
  ["Manter a concentração", "ESP × pressão", "esp"],
  ["Romper um laço físico", "FOR × POT", "for"],
  ["Resistir ao impacto", "CON × POT", "con"],
  ["Vencer uma guarda", "POT × FOR", "pot"]
];
const elements = { neutro:"Neutro", fogo:"Fogo", vento:"Vento", raio:"Raio", terra:"Terra", agua:"Água" };
const byField = name => document.getElementById(`profile-combat-${name}`);
const validNumber = (field, fallback) => field.value !== "" && field.validity.valid ? field.valueAsNumber : fallback;
let lastBase;

export function renderCombatProfile(base) {
  const panel = document.getElementById("profile-combat");
  panel.hidden = !base;
  if (!base) return;
  const opponent = document.getElementById("profile-combat-opponent");
  const rows = document.getElementById("profile-combat-rows");
  const damage = document.getElementById("profile-combat-damage");
  const rank = document.getElementById("profile-combat-rank");
  const element = document.getElementById("profile-combat-element");
  const defense = document.getElementById("profile-combat-defense");
  const incoming = byField("incoming");
  const chakra = byField("chakra");
  const vigor = byField("vigor");
  const cost = byField("cost");
  const clones = byField("clones");
  const pursuit = byField("pursuit");
  const steps = byField("steps");
  const resources = recursosDaFicha(base);
  chakra.max = resources.Chakra;
  vigor.max = resources.Vigor;
  if (lastBase !== base) {
    lastBase = base;
    chakra.value = resources.Chakra;
    vigor.value = resources.Vigor;
  }
  if (!rank.options.length) {
    rank.append(...Object.keys(ranks).map(key => new Option(key, key)));
    rank.value = "C";
    for (const select of [element, defense]) {
      select.append(...Object.entries(elements).map(([key, label]) => new Option(label, key)));
    }
  }
  function render() {
    rows.replaceChildren();
    const target = opponent.valueAsNumber;
    for (const [label, contest, key] of checks) {
      const row = rows.insertRow();
      row.insertCell().textContent = label;
      row.insertCell().textContent = contest;
      row.insertCell().textContent = String(mod(base[key]));
      row.insertCell().textContent = Number.isFinite(target) && target >= 0
        ? `≈ ${roundCombat(opposedChance(base[key], target))}%` : "—";
    }
    const scale = ranks[rank.value];
    const multiplier = elementalMultiplier(element.value, defense.value);
    const jutsu = hitDamage(scale.dano[1], base.pot, element.value, defense.value);
    const guard = Math.max(1, roundCombat(scale.guarda + mod(base.for)));
    const received = validNumber(incoming, jutsu);
    const reduction = guardReduction(received, guard);
    const barrier = barrierImpact(received, scale.barreira);
    damage.replaceChildren();
    for (const [label, value] of [
      ["Golpe físico padrão em acerto pleno", `${hitDamage(scale.fisico[1], base.for)} HP`],
      ["Jutsu padrão em acerto pleno", `${jutsu} HP (×${multiplier.toLocaleString("pt-BR")})`],
      ["Sua guarda válida contra esse dano", `Reduz ${reduction} HP (Guarda ${guard}). Passam ${received - reduction} HP.`],
      ["Barreira padrão após interceptar o golpe", `${barrier.remaining} de ${scale.barreira} HP. Excedente de ${barrier.excess} HP, conforme a técnica.`]
    ]) {
      const row = damage.insertRow();
      row.insertCell().textContent = label;
      row.insertCell().textContent = value;
    }
    const ch = validNumber(chakra, resources.Chakra);
    const vig = validNumber(vigor, resources.Vigor);
    const jutsuCost = validNumber(cost, scale.chakra);
    const cloneCount = validNumber(clones, 2);
    const paid = payJutsu(ch, vig, jutsuCost);
    const payment = `${jutsuCost} CH ou, se faltar Chakra, ${vigorCost(jutsuCost)} VIG.`;
    byField("payment").textContent = paid.paidWith
      ? `${payment} Pagamento em ${paid.paidWith}. Sobram ${paid.chakra} CH e ${paid.vigor} VIG. Com os saldos atuais, até ${Math.floor(ch / jutsuCost) + Math.floor(vig / vigorCost(jutsuCost))} usos desse custo.`
      : `${payment} As reservas atuais são insuficientes.`;
    const { perClone, original } = splitBunshin(paid.chakra, paid.vigor, cloneCount);
    byField("bunshin").textContent = paid.paidWith
      ? `Bunshin após conjurar: ${cloneCount + 1} partes. Original com ${original.chakra} CH e ${original.vigor} VIG. Cada clone recebe ${perClone.chakra} CH e ${perClone.vigor} VIG e devolve o saldo que sobrar.`
      : "A divisão do Bunshin exige pagar a conjuração primeiro.";
    const move = validNumber(steps, 4);
    const pursuer = validNumber(pursuit, 40);
    const exchange = kawarimiOutcome(base.ctr, validNumber(opponent, 40), base.per, pursuer, received);
    const timing = mod(base.agi) - mod(validNumber(opponent, 40));
    byField("techniques").textContent = `Kawarimi (${ranks.E.chakra} CH ou ${vigorCost(ranks.E.chakra)} VIG se faltar Chakra): ${exchange.exchange}, ${exchange.damage} HP de dano. Rastreio: ${exchange.tracking}. Shunshin na disputa de tempo: AGI ${timing > 0 ? "acima" : timing < 0 ? "abaixo" : "no mesmo patamar"}. Andar ${move}, saltar ${move * 2}, correr ${move * 3} casas no piloto.`;
  }
  for (const input of [opponent, rank, element, defense, incoming, chakra, vigor, cost, clones, pursuit, steps]) input.oninput = render;
  render();
}
