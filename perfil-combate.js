import {
  acrescimoChakra, acrescimoVigor, ajusteDeCusto, atributoDaArma, barrierImpact, baseDaArma, bonusTecnicaArma, commonHit, confronto, custoFinal, custoGolpe,
  danoDesarmado, defesaAkimichi, defesaComDesgaste, defesaDoSet, defesaPeca, defesaTorax, elementalMultiplier, estadoDaArmadura,
  guardReduction, hitDamage, kawarimiOutcome, mod, modTec, payJutsu, physicalReduction, rankByLevel, roundCombat, splitBunshin, techniqueBonus, vigorCost
} from "./combate-calculos.js?v=revisao1";
import { ranks } from "./expedicoes-modelo.js?v=revisao1";
import { recursosDaFicha } from "./ficha-base.js?v=revisao1";
import { atributosNoPortao, custoNoPortao, danoNaRespiracao, danoNoPortao, faltaParaOPortao, portoes, respiracoes, temOitoPortoes, temRespiracao } from "./portoes.js?v=revisao1";

// [disputa, atributos, atributo da ficha, como ler a margem]. Tabela completa em regras.html#matriz.
const checks = [
  ["Acertar golpe, arma, projétil ou Jutsu dirigido", "TEC × TEC", "tec", "ataque"],
  ["Esquivar de um ataque dirigido", "TEC × TEC", "tec", "defesa"],
  ["Mover-se escondido", "AGI × PER", "agi"],
  ["Perceber alguém escondido", "PER × AGI", "per"],
  ["Sair de uma área", "AGI × POT", "agi"],
  ["Perseguir ou fugir", "AGI × AGI", "agi"],
  ["Agarrar ou se soltar", "FOR × FOR ou AGI", "for"],
  ["Impor Genjutsu ou selo", "CTR × ESP", "ctr"],
  ["Resistir a Genjutsu ou selo", "ESP × CTR", "esp"],
  ["Resistir a efeito médico interno", "CON × CTR", "con"],
  ["Fazer o engano passar", "INT × PER", "int"],
  ["Jutsu contra Jutsu", "POT × POT", "pot"]
];
const elements = { neutro:"Neutro", fogo:"Fogo", vento:"Vento", raio:"Raio", terra:"Terra", agua:"Água" };
const weaponNames = { leve:"arma leve", media:"arma média", pesada:"arma pesada" };
const byField = name => document.getElementById(`profile-combat-${name}`);
const validNumber = (field, fallback) => field.value !== "" && field.validity.valid ? field.valueAsNumber : fallback;
let lastBase;
const armorSlots = ["Cabeça", "Ombros", "Tórax", "Mãos", "Pernas", "Pés"];
const armorSelects = new Map();
let bagWeapons = [];
let bagKey;

const plural = (quantidade, singular, muitos) => `${quantidade} ${quantidade === 1 ? singular : muitos}`;
function lerMargem(margem, resultado, tipo) {
  if (tipo === "ataque") return resultado === "pleno" ? `Acerto pleno (margem ${margem})` : resultado === "esquiva" ? "O alvo esquiva" : margem ? "Raspão, 50% do dano" : "Empate: Skills decidem, ou raspão";
  if (tipo === "defesa") return margem >= 2 ? "Esquiva limpa" : margem <= -2 ? `Leva acerto pleno (margem ${-margem})` : margem ? "Raspão, 50% do dano" : "Empate: Skills decidem, ou raspão";
  return margem > 0 ? `Vence por ${margem}` : margem ? `Perde por ${-margem}` : "Empate: Skills decidem";
}

// Só aparece para quem tem o jutsu na ficha.
function mostrarPortao(portao, base, resources, scale, chakra, vigor, ficha, skills) {
  const respira = respiracoes.includes(portao);
  const rows = byField("gate-rows"), note = byField("gate-note");
  rows.replaceChildren();
  note.textContent = "";
  if (!portao) return;
  const indice = portoes.indexOf(portao);
  const aberto = atributosNoPortao(base, portao);
  const custo = custoNoPortao(resources, portao, vigor);
  const falta = respira ? [] : faltaParaOPortao(indice, { nivel:ficha.nivel, con:base.con, skills });
  const ultimo = indice === portoes.length - 1;
  const atributo = (nome, key) => `${nome} ${base[key]} → ${aberto[key]}`;
  for (const [label, value] of [
    [respira ? "Atributos na respiração" : "Atributos com o portão", [["FOR", "for"], ["AGI", "agi"], ["PER", "per"]].map(([nome, key]) => atributo(nome, key)).join(" · ")],
    [`Golpe corporal Rank ${byField("rank").value}, sem arma`, ["baixo", "padrão", "alto"].map((nome, i) => `${nome} ${(respira ? danoNaRespiracao : danoNoPortao)(scale.dano[i], base, portao)}`).join(" · ") + " HP"],
    ["Para abrir", respira ? "Só Vigor, sem gastar Chakra" : ultimo ? "Perfurar o peito com o polegar" : `${portao.ativar} CH no total${chakra < portao.ativar ? `. Faltam ${portao.ativar - chakra} CH` : ""}`],
    ["Custo por turno", [custo.vigor && `${custo.vigor} VIG`, custo.hp && `${custo.hp} HP`].filter(Boolean).join(" e ")],
    ["Duração máxima", `${custo.turnos} ${custo.turnos === 1 ? "turno" : "turnos"}, com HP cheio e sem levar dano nem gastar Vigor em outra coisa`],
    ["Depois", portao.depois]
  ]) {
    const row = rows.insertRow();
    row.insertCell().textContent = label;
    row.insertCell().textContent = value;
  }
  if (respira) {
    note.textContent = "Não soma com os Oito Portões. Durante a respiração você ignora os primeiros stacks de Exaustão e recebe +1 situacional em aproximação e ataque silenciosos.";
    return;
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
      new Option(`${item.nome} (${item.equip.rank}, dano ${item.equip.dano})`, `bolsa:${index}`)))] : []),
    group("Valor de tabela", Object.entries(weaponNames).map(([key, name]) => new Option(name[0].toUpperCase() + name.slice(1), key))));
  weapon.value = [...weapon.options].some(option => option.value === keepWeapon) ? keepWeapon : "media";
  for (const [slot, select] of armorSelects) {
    const pieces = items.filter(item => item.equip?.tipo === "armadura" && item.equip.slot === slot);
    select.replaceChildren(new Option("Nenhuma", "0"),
      ...(pieces.length ? [group("Da minha bolsa", pieces.map(item => new Option(`${item.nome} (${item.equip.rank}, DEF ${item.equip.def})`, `${item.equip.def}:${item.nome}`)))] : []),
      group("Valor de tabela", Object.entries(slot === "Tórax" ? defesaTorax : defesaPeca).map(([rank, def]) =>
        new Option(`Peça rank ${rank} (DEF ${def})`, `${def}:tabela-${rank}`))));
    if ([...select.options].some(option => option.value === keep.get(slot))) select.value = keep.get(slot);
  }
}

// salvarDesgaste(marcas) grava as marcas da armadura na ficha. Sem ela, o campo serve só para simular.
export function renderCombatProfile(ficha, skills = [], bag = null, salvarDesgaste = null) {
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
  const opponentTec = byField("opponent-tec");
  const wear = byField("wear"), saveWear = byField("wear-save");
  const exhaustion = byField("exaustao"), instability = byField("instabilidade");
  const discount = byField("discount"), hybrid = byField("cost-vigor");
  const expanded = byField("expandido");
  const clan = String(ficha.cla ?? "").trim().toLowerCase();
  const akimichi = clan === "akimichi", aburame = clan === "aburame";
  byField("expandido-field").hidden = !akimichi;
  if (!akimichi) expanded.checked = false;
  const hasGates = temOitoPortoes(ficha) || temRespiracao(ficha);
  byField("gates").hidden = !hasGates;
  const resources = recursosDaFicha(sheetBase, { cla:ficha.cla, nivel:ficha.nivel });
  chakra.max = resources.Chakra;
  vigor.max = resources.Vigor;
  if (!gate.options.length) gate.append(new Option("Fechado", ""), 
    ...(temOitoPortoes(ficha) ? [group("Oito Portões", portoes.map(({ nome }, i) => new Option(nome, `p${i}`)))] : []),
    ...(temRespiracao(ficha) ? [group("Respiração dos Sete Paraísos", respiracoes.map(({ nome }, i) => new Option(nome, `r${i}`)))] : []));
  if (!hasGates) gate.value = "";
  if (lastBase !== sheetBase) {
    lastBase = sheetBase;
    gate.value = "";
    chakra.value = resources.Chakra;
    vigor.value = resources.Vigor;
    wear.value = Math.max(0, Number(ficha.desgaste) || 0);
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
    const open = hasGates && gate.value ? (gate.value[0] === "r" ? respiracoes : portoes)[Number(gate.value.slice(1))] : null;
    const breathing = respiracoes.includes(open);
    // Com portão aberto, disputas, guarda e deslocamento usam os atributos aumentados. As reservas não mudam.
    const base = atributosNoPortao(sheetBase, open);
    rows.replaceChildren();
    const tec = Number(base.per) + Number(base.agi);
    for (const [label, contest, key, tipo] of checks) {
      const seu = key === "tec" ? modTec(tec) : mod(base[key]);
      const dele = key === "tec" ? modTec(validNumber(opponentTec, 80)) : mod(validNumber(opponent, 40));
      const { margem, resultado } = confronto(seu, dele);
      const row = rows.insertRow();
      for (const text of [label, contest, String(seu), lerMargem(margem, resultado, tipo)]) row.insertCell().textContent = text;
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
    const strike = scale.dano[1];
    const gateName = open && (breathing ? `na ${open.nome} da respiração` : `no ${open.nome.split(" ·")[0]} portão`);
    const corporal = (golpe, divisor) => breathing ? danoNaRespiracao(golpe, sheetBase, open, divisor) : danoNoPortao(golpe, sheetBase, open);
    const fist = commonHit(0, base.for), bodyBonus = techniqueBonus(base.for);
    const owned = weapon.value.startsWith("bolsa:") ? bagWeapons[Number(weapon.value.slice(6))] : null;
    const weaponClass = owned?.equip.classe ?? weapon.value;
    const weaponBase = owned?.equip.dano ?? baseDaArma(rank.value, weaponClass);
    const weaponBonus = owned?.equip.tecnica ?? bonusTecnicaArma[rank.value];
    const { sigla, pontos } = atributoDaArma(weaponClass, base);
    const armedHit = strike + techniqueBonus(pontos) + weaponBonus;
    const weaponName = owned ? owned.nome : weaponNames[weaponClass];
    const estados = { exaustao:Number(exhaustion.value), instabilidade:Number(instability.value) };
    const gasto = classe => custoFinal({ vigor:custoGolpe[classe] }, { estados }).vigor;
    const percentual = -validNumber(discount, 0), control = Number(base.ctr) || 0;
    const swarm = commonHit(danoDesarmado, control);
    // O Akimichi expandido aguenta 2 marcas a mais e, do Rank B em diante, tira até 60% do golpe.
    const isExpanded = akimichi && expanded.checked;
    const marks = validNumber(wear, 0), state = estadoDaArmadura(marks, isExpanded ? 2 : 0);
    const pieceValue = select => parseInt(select.value, 10) || 0;
    const setDefense = defesaDoSet(pieceValue(armorSelects.get("Tórax")), armorSlots.filter(slot => slot !== "Tórax").map(slot => pieceValue(armorSelects.get(slot))));
    const wornDefense = defesaComDesgaste(setDefense, marks, isExpanded ? 2 : 0);
    const bodyDefense = isExpanded ? defesaAkimichi[characterRank] : 0;
    const cap = isExpanded && "BAS".includes(characterRank) ? 60 : 50;
    const toughness = 2 * skillLevel("resistencia_corporal");
    const protections = [wornDefense, bodyDefense, toughness];
    const hit = validNumber(physicalHit, armedHit);
    const taken = hit - physicalReduction(hit, protections, cap);
    const guarded = hit - physicalReduction(hit, [...protections, guardReduction(hit, guard)], cap);
    byField("wear-state").textContent = `Armadura ${state.nome.toLowerCase()}: ${state.fator === 1 ? "DEF inteira" : state.fator ? "metade da DEF" : "sem DEF até o reparo"}.`;
    damage.replaceChildren();
    for (const [label, value] of [
      ["Soco comum em acerto pleno", `${open ? `${corporal(danoDesarmado, 10) + punchPerk} HP, ${gateName}` : `${danoDesarmado + fist + punchPerk} HP (${danoDesarmado} + ${fist} de FOR${punchPerk ? ` + ${punchPerk} de Punho Básico` : ""})`}. Custa ${gasto("punho")} VIG.`],
      ["Técnica corporal padrão, sem arma", open ? `${corporal(strike, 8)} HP, ${gateName}` : `${strike + bodyBonus} HP (${strike} do rank + ${bodyBonus} de FOR)`],
      [`Golpe comum com ${weaponName}`, `${commonHit(weaponBase, pontos)} HP (${weaponBase} da arma + ${commonHit(0, pontos)} de ${sigla}). Custa ${gasto(weaponClass)} VIG.`],
      [`Técnica padrão com ${weaponName}`, `${armedHit} HP (${strike} do rank + ${techniqueBonus(pontos)} de ${sigla} + ${weaponBonus} da arma)`],
      ...(aburame ? [
        ["Soco com Enxame", `${swarm} HP (${danoDesarmado} + ${swarm - danoDesarmado} de CTR). Custa ${gasto("punho")} VIG. Em acerto pleno, drena 5 CH e registra o Chakra.`],
        ["Lançamento de Enxame, 2 a 3 casas", `${swarm} HP. Custa ${custoFinal({ chakra:4 }, { control, percentual, estados }).chakra} CH. Em acerto pleno, drena 5 CH e registra o Chakra.`]
      ] : []),
      ["Sua proteção contra golpe físico", `${wornDefense + bodyDefense + toughness} por golpe (DEF ${wornDefense}${bodyDefense ? ` + ${bodyDefense} do corpo expandido` : ""}${toughness ? ` + ${toughness} de Resistência Corporal` : ""}), no máximo ${cap}% do golpe. Contra Jutsu, 0.`],
      [`Golpe físico de ${hit} HP em você`, `Perde ${taken} HP.${taken > 0 ? ` Seus ${resources.HP} HP aguentam ${Math.ceil(resources.HP / taken)} acertos.` : ""}`],
      ["O mesmo golpe com guarda válida", `Perde ${guarded} HP`],
      ["Jutsu padrão em acerto pleno", `${jutsu} HP (${scale.dano[1]} do rank + ${techniqueBonus(base.pot)} de POT${multiplier === 1 ? "" : `, ×${multiplier.toLocaleString("pt-BR")} do elemento`})`],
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
    const cloneCount = validNumber(clones, 2);
    const baseCost = validNumber(cost, scale.chakra), final = custoFinal({ chakra:baseCost, vigor:validNumber(hybrid, 0) }, { control, percentual, estados });
    const jutsuCost = final.chakra, ajusteCtr = ajusteDeCusto(percentual, control);
    const paid = vig >= final.vigor ? payJutsu(ch, vig - final.vigor, jutsuCost) : { chakra:ch, vigor:vig, paidWith:null };
    const ajuste = [`${ajusteCtr > 0 ? "+" : ajusteCtr ? "−" : ""}${Math.abs(ajusteCtr)}% de Controle, clã e Perks`,
      acrescimoChakra(estados) && `+${acrescimoChakra(estados)}% dos stacks`].filter(Boolean).join(", depois ");
    const payment = `${baseCost} CH de base, ${ajuste}: ${jutsuCost} CH${final.vigor ? ` e ${final.vigor} VIG da parte física${acrescimoVigor(estados) ? ` (+${acrescimoVigor(estados)}% de Exaustão)` : ""}` : ""}. Se faltar Chakra, os ${jutsuCost} CH viram ${vigorCost(jutsuCost)} VIG.`;
    byField("payment").textContent = paid.paidWith
      ? `${payment} Pagamento em ${paid.paidWith}. Sobram ${paid.chakra} CH e ${paid.vigor} VIG.${final.vigor ? "" : ` Com os saldos atuais, até ${plural(Math.floor(ch / jutsuCost) + Math.floor(vig / vigorCost(jutsuCost)), "uso", "usos")} desse custo.`}`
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
  saveWear.hidden = !salvarDesgaste;
  saveWear.onclick = async () => {
    const marcas = validNumber(wear, 0), aviso = byField("wear-status");
    saveWear.disabled = true;
    try {
      await salvarDesgaste(marcas);
      aviso.textContent = "Marcas salvas na ficha.";
    } catch (error) {
      console.error("Falha ao salvar o desgaste", error);
      aviso.textContent = error instanceof RangeError ? error.message : "Não foi possível salvar as marcas.";
    } finally { saveWear.disabled = false; }
  };
  for (const input of [opponent, opponentTec, wear, exhaustion, instability, discount, hybrid, expanded, rank, weapon, physicalHit, ...armorSelects.values(), element, defense, incoming, chakra, vigor, cost, clones, pursuit, steps, gate]) input.oninput = render;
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
