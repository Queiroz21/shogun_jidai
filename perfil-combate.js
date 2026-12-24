import { attributeBonus, barrierImpact, elementalMultiplier, guardReduction, hitDamage, kawarimiOutcome, mod, opposedChance, payJutsu, physicalReduction, rankByLevel, roundCombat, splitBunshin, vigorCost } from "./combate-calculos.js?v=dano1";
import { ranks } from "./expedicoes-modelo.js?v=dano1";
import { recursosDaFicha } from "./ficha-base.js?v=uzumaki1";
import { atributosNoPortao, custoNoPortao, danoNoPortao, faltaParaOPortao, portoes, temOitoPortoes } from "./portoes.js?v=1";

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
const weaponAttack = {
  leve:{ E:5, D:5, C:10, B:15, A:20, S:25 },
  media:{ E:5, D:10, C:15, B:20, A:25, S:35 },
  pesada:{ E:10, D:10, C:20, B:25, A:35, S:45 }
};
const weaponNames = { leve:"arma leve", media:"arma média", pesada:"arma pesada" };
const byField = name => document.getElementById(`profile-combat-${name}`);
const validNumber = (field, fallback) => field.value !== "" && field.validity.valid ? field.valueAsNumber : fallback;
let lastBase;
const armorSlots = ["Cabeça", "Ombros", "Tórax", "Mãos", "Pernas", "Pés"];
const pieceDefense = { E:1, D:1, C:2, B:3, A:4, S:5 };
const armorSelects = new Map();
let bagWeapons = [];
let bagKey;

// Só aparece para quem tem o jutsu na ficha.
function mostrarPortao(portao, base, resources, scale, chakra, vigor, ficha, skills) {
  const rows = byField("gate-rows"), note = byField("gate-note");
  rows.replaceChildren();
  note.textContent = "";
  if (!portao) return;
  const indice = portoes.indexOf(portao);
  const aberto = atributosNoPortao(base, portao);
  const custo = custoNoPortao(resources, portao, vigor);
  const falta = faltaParaOPortao(indice, { nivel:ficha.nivel, con:base.con, skills });
  const ultimo = indice === portoes.length - 1;
  const atributo = (nome, key) => `${nome} ${base[key]} → ${aberto[key]}`;
  for (const [label, value] of [
    ["Atributos com o portão", [["FOR", "for"], ["AGI", "agi"], ["PER", "per"]].map(([nome, key]) => atributo(nome, key)).join(" · ")],
    [`Golpe corporal Rank ${byField("rank").value}, sem arma`, ["leve", "padrão", "pesado"].map((nome, i) => `${nome} ${danoNoPortao(scale.fisico[i], base, portao)}`).join(" · ") + " HP"],
    ["Para abrir", ultimo ? "Perfurar o peito com o polegar" : `${portao.ativar} CH no total${chakra < portao.ativar ? `. Faltam ${portao.ativar - chakra} CH` : ""}`],
    ["Custo por turno", [custo.vigor && `${custo.vigor} VIG`, custo.hp && `${custo.hp} HP`].filter(Boolean).join(" e ")],
    ["Duração máxima", `${custo.turnos} ${custo.turnos === 1 ? "turno" : "turnos"}, com HP cheio e sem levar dano nem gastar Vigor em outra coisa`],
    ["Depois", portao.depois]
  ]) {
    const row = rows.insertRow();
    row.insertCell().textContent = label;
    row.insertCell().textContent = value;
  }
  note.textContent = (falta.length ? `Esta ficha ainda não pode abrir este portão. Falta: ${falta.join(", ")}.` : "Esta ficha cumpre os requisitos deste portão.")
    + (ultimo ? " O 8º também exige aprovação da ADM e cena de sacrifício." : "");
}

const group = (label, options) => {
  const element = document.createElement("optgroup");
  element.label = label;
  element.append(...options);
  return element;
};

// Opções de tabela (peça ou arma de cada rank) e, quando a bolsa carrega, os itens reais do personagem.
function fillEquipment(weapon, items) {
  const keep = new Map([...armorSelects].map(([slot, select]) => [slot, select.value]));
  const keepWeapon = weapon.value;
  bagWeapons = items.filter(item => item.equip?.tipo === "arma");
  weapon.replaceChildren(
    ...(bagWeapons.length ? [group("Da minha bolsa", bagWeapons.map((item, index) =>
      new Option(`${item.nome} (${item.equip.rank}, ATK ${item.equip.atk})`, `bolsa:${index}`)))] : []),
    group("Valor de tabela", Object.entries(weaponNames).map(([key, name]) => new Option(name[0].toUpperCase() + name.slice(1), key))));
  weapon.value = [...weapon.options].some(option => option.value === keepWeapon) ? keepWeapon : "media";
  for (const [slot, select] of armorSelects) {
    const pieces = items.filter(item => item.equip?.tipo === "armadura" && item.equip.slot === slot);
    select.replaceChildren(new Option("Nenhuma", "0"),
      ...(pieces.length ? [group("Da minha bolsa", pieces.map(item => new Option(`${item.nome} (${item.equip.rank}, DEF ${item.equip.def})`, `${item.equip.def}:${item.nome}`)))] : []),
      group("Valor de tabela", Object.entries(pieceDefense).map(([rank, def]) => {
        const value = slot === "Tórax" ? def * 2 : def;
        return new Option(`Peça rank ${rank} (DEF ${value})`, `${value}:tabela-${rank}`);
      })));
    if ([...select.options].some(option => option.value === keep.get(slot))) select.value = keep.get(slot);
  }
}

export function renderCombatProfile(ficha, skills = [], bag = null) {
  const sheetBase = ficha?.atributosBase;
  const skillLevel = id => Math.max(0, Math.min(5, Math.floor(Number(ficha.skills?.[id]) || 0)));
  const panel = document.getElementById("profile-combat");
  panel.hidden = !sheetBase;
  if (!sheetBase) return;
  const opponent = document.getElementById("profile-combat-opponent");
  const rows = document.getElementById("profile-combat-rows");
  const damage = document.getElementById("profile-combat-damage");
  const rank = document.getElementById("profile-combat-rank");
  const element = document.getElementById("profile-combat-element");
  const defense = document.getElementById("profile-combat-defense");
  const weapon = byField("weapon");
  const physicalHit = byField("physical-hit");
  const incoming = byField("incoming");
  const chakra = byField("chakra");
  const vigor = byField("vigor");
  const cost = byField("cost");
  const clones = byField("clones");
  const pursuit = byField("pursuit");
  const steps = byField("steps");
  const gate = byField("gate");
  const hasGates = temOitoPortoes(ficha);
  byField("gates").hidden = !hasGates;
  const resources = recursosDaFicha(sheetBase, ficha.cla);
  chakra.max = resources.Chakra;
  vigor.max = resources.Vigor;
  if (!gate.options.length) gate.append(new Option("Fechado", ""), ...portoes.map(({ nome }, i) => new Option(nome, i)));
  if (!hasGates) gate.value = "";
  if (lastBase !== sheetBase) {
    lastBase = sheetBase;
    gate.value = "";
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
  if (!armorSelects.size) {
    const fields = byField("armor");
    for (const slot of armorSlots) {
      const label = document.createElement("label");
      const select = document.createElement("select");
      label.append(slot, select);
      fields.append(label);
      armorSelects.set(slot, select);
    }
    fillEquipment(weapon, []);
  }
  function render() {
    const open = hasGates && gate.value !== "" ? portoes[Number(gate.value)] : null;
    // Com portão aberto, disputas, guarda e deslocamento usam os atributos aumentados. As reservas não mudam.
    const base = atributosNoPortao(sheetBase, open);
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
    const characterRank = rankByLevel(Number(ficha.nivel) || 1);
    const punchPerk = skillLevel("socos_pesados");
    const fist = attributeBonus("punho", base, characterRank);
    const strike = scale.fisico[1];
    const gateName = open && `${open.nome.split(" ·")[0]} portão`;
    const owned = weapon.value.startsWith("bolsa:") ? bagWeapons[Number(weapon.value.slice(6))] : null;
    const weaponClass = owned?.equip.classe ?? weapon.value;
    const attack = owned?.equip.atk ?? weaponAttack[weaponClass][rank.value];
    const armed = attributeBonus(weaponClass, base, characterRank);
    const armedHit = strike + attack + armed;
    const weaponName = owned ? owned.nome : weaponNames[weaponClass];
    const armedAttribute = weaponClass !== "pesada" && Number(base.agi) > Number(base.for) ? "AGI" : "FOR";
    const wornDefense = [...armorSelects.values()].reduce((sum, select) => sum + (parseInt(select.value, 10) || 0), 0);
    const toughness = 2 * skillLevel("resistencia_corporal");
    const hit = validNumber(physicalHit, armedHit);
    const taken = hit - physicalReduction(hit, wornDefense, toughness);
    const guarded = hit - physicalReduction(hit, wornDefense, toughness, guardReduction(hit, guard));
    damage.replaceChildren();
    for (const [label, value] of [
      ["Soco comum em acerto pleno", open ? `${danoNoPortao(10, sheetBase, open) + punchPerk} HP, no ${gateName}` : `${10 + fist + punchPerk} HP (10 + ${fist} de FOR${punchPerk ? ` + ${punchPerk} de Punho Básico` : ""})`],
      ["Técnica corporal padrão, sem arma", open ? `${danoNoPortao(strike, sheetBase, open)} HP, no ${gateName}` : `${strike + fist} HP (${strike} do rank + ${fist} de FOR)`],
      [`Golpe comum com ${weaponName}`, `${10 + attack + armed} HP (10 + ${attack} de ATK + ${armed} de ${armedAttribute})`],
      [`Técnica padrão com ${weaponName}`, `${armedHit} HP (${strike} do rank + ${attack} de ATK + ${armed} de ${armedAttribute})`],
      ["Sua proteção contra golpe físico", `${wornDefense + toughness} por golpe (DEF ${wornDefense}${toughness ? ` + ${toughness} de Resistência Corporal` : ""}), no máximo metade do golpe`],
      [`Golpe físico de ${hit} HP em você`, `Perde ${taken} HP.${taken > 0 ? ` Seus ${resources.HP} HP aguentam ${Math.ceil(resources.HP / taken)} acertos.` : ""}`],
      ["O mesmo golpe com guarda válida", `Perde ${guarded} HP`],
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
    mostrarPortao(open, sheetBase, resources, scale, ch, vig, ficha, skills);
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
  for (const input of [opponent, rank, weapon, physicalHit, ...armorSelects.values(), element, defense, incoming, chakra, vigor, cost, clones, pursuit, steps, gate]) input.oninput = render;
  render();
  const status = byField("bag-status");
  if (bag && bagKey !== bag.key) {
    bagKey = bag.key;
    status.textContent = "Carregando os itens da bolsa…";
    bag.load().then(({ grupos }) => {
      if (bagKey !== bag.key) return;
      fillEquipment(weapon, grupos);
      const count = grupos.filter(item => item.equip).length;
      status.textContent = count ? `${count} arma(s) e armadura(s) da sua bolsa disponíveis nas listas.`
        : "Sua bolsa não tem armas nem armaduras do catálogo. Use os valores de tabela para simular.";
      weapon.oninput();
    }).catch(() => {
      bagKey = undefined;
      status.textContent = "Não foi possível carregar a bolsa. Os valores de tabela continuam disponíveis.";
    });
  }
}
