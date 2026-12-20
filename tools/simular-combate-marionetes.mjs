import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { barrierImpact, guardReduction, hitDamage, opposedChance, payJutsu } from "../combate-calculos.js";
import { ranks } from "../expedicoes-modelo.js";
import { puppetRecipes } from "../receitas-marionetes.js";

// HP, ataque básico, alcance do ataque, alcance do controle, movimento, ativação, comando.
const bands = {
  chikamatsu: [
    [20, 5, 1, 4, 3, 5, 5], [45, 10, 1, 5, 4, 5, 5], [70, 20, 1, 6, 3, 10, 5],
    [105, 30, 2, 7, 3, 15, 10], [150, 40, 2, 8, 3, 25, 15], [220, 55, 2, 9, 2, 40, 20]
  ],
  ryuudoin: [
    [15, 5, 1, 3, 2, 8, 5], [35, 10, 1, 4, 3, 16, 5], [60, 20, 1, 5, 3, 24, 10],
    [90, 30, 1, 6, 2, 40, 10], [130, 45, 1, 7, 2, 64, 15], [195, 60, 1, 8, 2, 112, 20]
  ],
  shirogane: [
    [25, 5, 1, 3, 2, 5, 5], [45, 10, 1, 4, 3, 5, 5], [75, 15, 1, 5, 2, 10, 5],
    [110, 25, 1, 6, 2, 15, 10], [150, 35, 1, 7, 2, 25, 15], [205, 50, 1, 8, 2, 40, 20]
  ]
};

export const models = new Map(puppetRecipes.map(recipe => {
  const [bodyHp, damage, attackRange, tether, move, activation, order] = bands[recipe.clan.id][Object.keys(ranks).indexOf(recipe.rank)];
  return [recipe.id, { ...recipe, bodyHp:recipe.variant === "explosiva" ? 35 : bodyHp, damage, attackRange, tether, move, activation, order }];
}));
const preparedRyuudoin = { E:5, D:10, C:15, B:20, A:30, S:55 };

const claw = { base:25, cost:ranks.D.chakra, reach:1 };
const blast = { base:20, cost:ranks.D.chakra };
const fortify = { hp:20, cost:ranks.D.chakra };
const ward = { hp:ranks.C.barreira, cost:ranks.C.chakra };

function charge(actor, cost, allowVigor = false) {
  if (!allowVigor) {
    assert.ok(actor.chakra >= cost, `${actor.model?.name ?? actor.name} precisa de ${cost} CH`);
    actor.chakra -= cost;
    return;
  }
  const paid = payJutsu(actor.chakra, actor.vigor, cost);
  assert.ok(paid.paidWith, `Sem recurso para pagar ${cost} CH`);
  actor.chakra = paid.chakra;
  actor.vigor = paid.vigor;
}

function deploy(id, x, bodyX, hp, chakra, { configuration = "combatente", assembled = false } = {}) {
  const model = models.get(id);
  assert.ok(Math.abs(x - bodyX) <= model.tether);
  const actor = { model, x, bodyX, hp, chakra, vigor:160, bodyHp:model.bodyHp, wardHp:0, configuration };
  const cost = assembled ? preparedRyuudoin[model.rank] : model.activation;
  charge(actor, cost, model.clan.id === "ryuudoin" && !assembled);
  return actor;
}

function beginRound(...team) {
  for (const actor of team) {
    actor.action = true;
    actor.movement = true;
    actor.response = true;
  }
}

// Os recortes usam corredores ortogonais. Cada posição representa uma casa de 2 m.
function moveOperator(actor, x) {
  const steps = Math.abs(x - actor.x);
  if (!actor.movement || steps > 3 || actor.vigor < 2 * steps) return false;
  actor.x = x;
  actor.vigor -= 2 * steps;
  actor.movement = false;
  return true;
}

function command(actor, { to = actor.bodyX, attack = null, retreat = false, garras = false, configuration, controller = actor } = {}) {
  const { model } = actor;
  const technique = garras ? claw : null;
  const steps = Math.abs(to - actor.bodyX);
  const start = retreat ? actor.bodyX : to;
  if (actor.bodyHp <= 0 || !controller.action || Math.abs(actor.bodyX - controller.x) > model.tether || Math.abs(to - controller.x) > model.tether) return false;
  if (steps && (!controller.movement || steps > model.move)) return false;
  if (configuration && (model.clan.id !== "ryuudoin" || attack)) return false;
  const reach = technique ? (model.rank === "A" ? 2 : technique.reach) : model.attackRange;
  if (attack && (actor.configuration !== "combatente" || Math.abs(start - attack.bodyX) > reach)) return false;
  if (garras) assert.ok(model.attachments.includes("garras"));
  charge(controller, technique?.cost ?? model.order, Boolean(technique));
  if (attack) attack.bodyHp = Math.max(0, attack.bodyHp - (technique ? hitDamage(technique.base, 40) : model.damage));
  if (configuration) actor.configuration = configuration;
  actor.bodyX = to;
  if (steps) controller.movement = false;
  controller.action = false;
  return true;
}

function incoming(actor, damage, { target = "operator", response, crossesWard = false } = {}) {
  if (response) {
    assert.ok(actor.response, "A resposta da rodada já foi utilizada");
    actor.response = false;
  }
  if (response === "barreira") {
    assert.ok(actor.model.attachments.includes("barreira") && actor.wardHp === 0);
    charge(actor, ward.cost, true);
    actor.wardHp = ward.hp;
  }
  if (actor.wardHp && crossesWard) {
    const impact = barrierImpact(damage, actor.wardHp);
    actor.wardHp = impact.remaining;
    damage = impact.excess;
  } else if (response === "fortificada") {
    assert.equal(target, "bodyHp");
    assert.ok(actor.model.attachments.includes("fortificada"));
    charge(actor, fortify.cost, true);
    damage = barrierImpact(damage, fortify.hp).excess;
  } else if (response === "guarda") {
    damage -= guardReduction(damage, ranks.C.guarda);
  }
  const field = target === "operator" ? "hp" : target;
  actor[field] = Math.max(0, actor[field] - damage);
  return damage;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
// D · O recuo ganha tempo no corredor. O oponente precisa aproximar o controlador para voltar a atacar.
{
  const scout = deploy("chikamatsu-d", 0, 3, 186, 112);
  const claws = deploy("shirogane-d", 9, 7, 186, 112);
  beginRound(scout, claws);
  assert.ok(command(scout, { to:5 }));
  assert.ok(command(claws, { to:6, attack:scout, garras:true }));
  assert.equal(scout.bodyHp, 20);

  beginRound(scout, claws);
  assert.ok(command(scout, { to:3, attack:claws, retreat:true }));
  assert.equal(command(claws, { to:4, attack:scout, garras:true }), false);
  assert.ok(moveOperator(claws, 7));
  assert.equal(command(claws, { to:4, attack:scout, garras:true }), false);

  beginRound(scout, claws);
  assert.ok(command(claws, { to:4, attack:scout, garras:true }));
  assert.deepEqual([scout.bodyHp, claws.bodyHp, scout.chakra, claws.chakra], [0, 35, 97, 75]);
  console.log("D · Batedora desmontada. Garras termina com 35 HP. Operadores com 97 e 75 CH, respectivamente.");
}

// D · A explosão acerta duas casas ocupadas por inimigos e uma por aliado.
{
  const explosive = deploy("shirogane-d-explosiva", 0, 2, 186, 112);
  const targets = [
    { x:2, y:1, hp:186 }, { x:3, y:0, hp:186 }, { x:2, y:-1, hp:186 }, { x:3, y:1, hp:186 }
  ];
  beginRound(explosive);
  assert.ok(explosive.action && explosive.model.attachments.includes("explosiva"));
  charge(explosive, blast.cost, true);
  explosive.action = false;
  for (const target of targets) {
    if (Math.abs(explosive.bodyX - target.x) + Math.abs(target.y) === 1) target.hp -= hitDamage(blast.base, 40);
  }
  explosive.bodyHp = 0;
  assert.deepEqual(targets.map(target => target.hp), [166, 166, 166, 186]);
  assert.equal(command(explosive), false);
  assert.equal(explosive.chakra, 91);
  console.log("D · Explosiva causa 40 HP somados em dois inimigos, 20 HP no aliado adjacente e perde o próprio corpo. O alvo diagonal fica intacto.");
}

// C · Dois agressores no mesmo corredor, ambos com acerto pleno e a rota de saída já ocupada.
{
  const caster = deploy("shirogane-c", 0, 1, 258, 128);
  const guarded = deploy("shirogane-c", 0, 1, 258, 128);
  const jutsu = hitDamage(ranks.C.dano[1], 40);
  const melee = hitDamage(ranks.C.fisico[1], 40);
  beginRound(caster, guarded);
  assert.equal(incoming(caster, jutsu, { crossesWard:true, response:"barreira" }), 0);
  assert.equal(caster.wardHp, 5);
  assert.equal(incoming(caster, melee, { crossesWard:true }), 30);
  incoming(guarded, jutsu, { response:"guarda" });
  incoming(guarded, melee);
  assert.deepEqual([caster.hp, caster.chakra, caster.bodyHp, guarded.hp], [228, 94, 75, 193]);
  const upkeep = deploy("shirogane-c", 0, 1, 258, 128);
  beginRound(upkeep);
  incoming(upkeep, 20, { crossesWard:true, response:"barreira" });
  charge(upkeep, ward.cost); // Início do quarto turno ativo. HP de barreira permanece 25.
  assert.deepEqual([upkeep.wardHp, upkeep.chakra], [25, 70]);
  const flanked = deploy("shirogane-c", 0, 1, 258, 128);
  beginRound(flanked);
  incoming(flanked, jutsu, { crossesWard:true, response:"barreira" });
  assert.equal(incoming(flanked, melee), 35);
  assert.deepEqual([flanked.hp, flanked.wardHp], [223, 5]);
  console.log("C · Barreira deixa 228 HP e 94 CH. Guarda deixa 193 HP e 118 CH. A manutenção preserva 25 HP de barreira por mais 24 CH.");
}

// B · Transformar o abrigo sob pressão conserva o dano recebido e consome a ação.
{
  const shelter = deploy("ryuudoin-b", 0, 2, 399, 200, { configuration:"abrigo" });
  beginRound(shelter);
  incoming(shelter, hitDamage(ranks.B.dano[1], 40), { target:"bodyHp" });
  assert.ok(command(shelter, { configuration:"combatente" }));
  assert.equal(command(shelter), false);
  assert.equal(shelter.bodyHp, 30);
  incoming(shelter, hitDamage(ranks.B.fisico[1], 40), { target:"bodyHp" });
  assert.deepEqual([shelter.bodyHp, shelter.hp, shelter.chakra], [0, 399, 150]);
  const prepared = deploy("ryuudoin-b", 0, 2, 399, 200, { configuration:"abrigo", assembled:true });
  beginRound(prepared);
  assert.ok(command(prepared, { configuration:"combatente" }));
  assert.equal(prepared.chakra, 170);
  console.log("B · Casa-armadilha resiste ao primeiro golpe de 60 HP e cai no físico de 50 HP. Ingresse com o conjunto pronto e gaste 30 CH com a troca, ou encaixe sob pressão e gaste 50 CH.");
}

// S · Proteger a passagem por rodadas distintas. Barreira e Fortificada cobrem golpes diferentes.
{
  const guardian = deploy("shirogane-s", 0, 4, 648, 360);
  const damage = hitDamage(ranks.S.dano[1], 40);
  beginRound(guardian);
  incoming(guardian, damage, { target:"bodyHp", crossesWard:true, response:"barreira" });
  assert.equal(guardian.bodyHp, 120);
  beginRound(guardian);
  incoming(guardian, damage, { target:"bodyHp", response:"fortificada" });
  assert.deepEqual([guardian.bodyHp, guardian.chakra], [10, 280]);
  beginRound(guardian);
  incoming(guardian, damage, { target:"bodyHp" });
  assert.equal(guardian.bodyHp, 0);
  const heavy = hitDamage(ranks.S.dano[2], 40);
  assert.equal(Math.ceil((205 + ward.hp + fortify.hp) / heavy), 2);
  const fort = deploy("ryuudoin-s", 0, 1, 648, 360);
  const prepared = deploy("ryuudoin-s", 0, 1, 648, 360, { assembled:true });
  const targets = [{ bodyX:2, bodyHp:240 }, { bodyX:2, bodyHp:240 }];
  for (let round = 1; round <= 3; round++) {
    beginRound(fort, prepared);
    assert.ok(command(fort, { attack:targets[0] }));
    assert.ok(command(prepared, { attack:targets[1] }));
  }
  assert.deepEqual([360 - fort.chakra, 360 - prepared.chakra], [172, 115]);
  assert.deepEqual(targets.map(target => target.bodyHp), [60, 60]);
  console.log("S · Guardiã termina a segunda rodada com 10 HP e o operador com 280 CH. O terceiro acerto de 130 desmonta a Guardiã. Dois acertos de 165 bastam mesmo com os módulos.");
  console.log("S · Fortim e três comandos custam 172 CH com montagem em cena ou 115 CH com a estrutura pré-montada.");
}

// E · Dois corpos ligados por um operador que tenha a Skill necessária dividem a mesma rodada.
{
  const controller = deploy("chikamatsu-e", 1, 2, 117, 48);
  const secondBody = { model:controller.model, bodyX:4, bodyHp:controller.model.bodyHp, configuration:"combatente" };
  const target = { bodyX:3, bodyHp:15 };
  charge(controller, secondBody.model.activation);
  beginRound(controller);
  assert.ok(moveOperator(controller, 2));
  assert.equal(command(controller, { to:3 }), false);
  assert.ok(command(controller, { attack:target }));
  assert.equal(command(secondBody, { attack:target, controller }), false);
  assert.deepEqual([controller.chakra, controller.vigor, target.bodyHp], [33, 158, 10]);
  console.log("E · Com dois corpos ligados, uma ordem de ataque esgota a ação do operador. Mover o operador também esgota o deslocamento da rodada.");
}

assert.equal(models.size, 19);
assert.equal(opposedChance(80, 40), 52.5);
assert.equal(opposedChance(120, 40), 57.25);
assert.equal(opposedChance(40, 40), 47.5);
console.log("Precisão opcional com dois d20 · CTR 40 / 80 / 120 contra AGI 40: 47,5% / 52,5% / 57,25%.");

if (process.argv.includes("--tabela")) {
  console.table([...models.values()].map(({ clan, rank, name, bodyHp, damage, attackRange, tether, move, activation, order }) => ({
    clã:clan.name, rank, modelo:name, HP:bodyHp, dano:damage, ataque:attackRange, controle:tether, deslocamento:move,
    "ligar CH":clan.id === "ryuudoin" ? `${preparedRyuudoin[rank]} / ${activation}` : activation, "comando CH":order
  })));
}
}
