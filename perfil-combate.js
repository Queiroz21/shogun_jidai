import { elementalMultiplier, guardReduction, hitDamage, mod, opposedChance, roundCombat } from "./combate-calculos.js";
import { ranks } from "./expedicoes-modelo.js";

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
    const guard = roundCombat(scale.guarda + mod(base.for));
    damage.replaceChildren();
    for (const [label, value] of [
      ["Golpe físico padrão em acerto pleno", `${hitDamage(scale.fisico[1], base.for)} HP`],
      ["Jutsu padrão em acerto pleno", `${jutsu} HP (×${multiplier.toLocaleString("pt-BR")})`],
      ["Sua guarda válida contra um golpe desse dano", `Reduz ${guardReduction(jutsu, guard)} HP (Guarda ${guard})`],
      ["Integridade padrão de uma barreira desse rank", `${scale.barreira} HP`]
    ]) {
      const row = damage.insertRow();
      row.insertCell().textContent = label;
      row.insertCell().textContent = value;
    }
  }
  for (const input of [opponent, rank, element, defense]) input.oninput = render;
  render();
}
