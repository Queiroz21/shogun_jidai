import assert from 'node:assert/strict';
import { barrierImpact, guardReduction, payJutsu } from '../combate-calculos.js';
import { models } from './simular-combate-marionetes.mjs';

const distance = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const same = (a, b) => distance(a, b) === 0;
const onRay = (from, to, x, y) => {
  if (from[0] === to[0]) return false;
  const t = (x - from[0]) / (to[0] - from[0]);
  return t > 0 && t < 1 && Math.abs(from[1] + t * (to[1] - from[1]) - y) < .5;
};
const fighter = (name, position, id, positions) => ({ name, position, hp:522, ch:230, vig:320,
  bodies:positions.map(position => ({ position, hp:150, model:models.get(id) })) });
const linked = (fighter, body) => body.hp > 0 && distance(fighter.position, body.position) <= body.model.tether;

function fight(first) {
  const c = fighter('Chikamatsu', [4,5], 'chikamatsu-a', [[5,5],[7,2]]);
  const s = fighter('Shirogane', [9,5], 'shirogane-a', [[8,5],[5,8]]);
  const team = first === 'C' ? [c,s] : [s,c];
  const log = [];
  let ward = 0, bypass = 0, round = 0, wardDue = 0;
  function pay(actor, cost) {
    const payment = payJutsu(actor.ch, actor.vig, cost);
    if (!payment.paidWith) return false;
    actor.ch = payment.chakra; actor.vig = payment.vigor;
    return true;
  }
  function move(actor, piece, path) {
    assert.ok(!actor.moved && path.length <= (piece.model?.move ?? 3));
    for (const cell of path) {
      assert.equal(distance(piece.position, cell), 1);
      assert.ok(cell[0]>=1 && cell[0]<=13 && cell[1]>=1 && cell[1]<=9);
      assert.ok(![c,s,...c.bodies,...s.bodies].some(unit => unit.hp>0 && same(unit.position,cell)));
      piece.position = cell;
      if (piece.model) assert.ok(linked(actor,piece));
    }
    if (!piece.model) { actor.vig -= 2*path.length; assert.ok(actor.vig>=0); }
    actor.moved = true;
  }
  function strike(attacker, target, origin, damage, reach, label) {
    assert.ok(!attacker.acted && distance(origin.position,target.position)<=reach);
    if (origin.model) assert.ok(linked(attacker,origin));
    attacker.acted = true;
    const notes = [];
    const crossing = target === s && onRay(origin.position,s.position,8.5,5);
    const canWard = linked(s,s.bodies[0]) && same(s.bodies[0].position,[8,5]);
    if (crossing && canWard && !ward && s.response && damage >= 40 && pay(s,24)) {
      ward = 45; wardDue = round + (attacker === team[0] ? 3 : 4);
      s.response = false; notes.push('Barreira 45');
    }
    if (crossing && ward && canWard) {
      const impact = barrierImpact(damage,ward); ward = impact.remaining; damage = impact.excess;
      notes.push(`Barreira absorve ${impact.blocked}`);
    } else {
      if (target === s && ward && !crossing) { bypass++; notes.push('flanco contorna a Barreira'); }
      const cover = target === c && c.response && c.ch>=15 && c.bodies.find(body => linked(c,body)
        && onRay(origin.position,c.position,body.position[0],body.position[1]));
      if (cover && damage>=60) {
        c.ch-=15; c.response=false;
        const impact=barrierImpact(damage,cover.hp); cover.hp=impact.remaining; damage=impact.excess;
        notes.push(`Guardiã recebe ${impact.blocked}`);
      } else if (target.response) {
        target.response=false; const guard=guardReduction(damage,25); damage-=guard; notes.push(`guarda ${guard}`);
      }
    }
    target.hp=Math.max(0,target.hp-damage);
    return `${attacker.name} ${label} (${origin.position}) → ${damage} HP${notes.length ? ` [${notes.join(', ')}]` : ''}`;
  }
  for (round=1; round<=36 && c.hp && s.hp; round++) {
    for (const actor of team) { actor.response=true; actor.moved=false; actor.acted=false; }
    if (round===wardDue && team[0]===s) ward=0;
    const actions=[];
    for (const actor of team) {
      const enemy=actor===c?s:c;
      if (!actor.hp||!enemy.hp) break;
      if (round===wardDue && actor===s) ward=0; // O defensor deixa vencer o ciclo sem renovar.
      if (round===1 && actor===c) {
        move(c,c.bodies[0],[[6,5],[7,5]]); c.ch-=15;
        actions.push(strike(c,s,c.bodies[0],40,2,'ataca pela frente'));
      } else if (round===2 && actor===c) {
        move(c,c.bodies[1],[[8,2],[8,3],[8,4]]); c.ch-=15;
        actions.push(strike(c,s,c.bodies[1],40,2,'ataca pelo norte'));
      } else if (round===2 && actor===s) {
        move(s,s.bodies[1],[[5,7],[5,6]]); assert.ok(pay(s,16));
        actions.push(strike(s,c,s.bodies[1],25,2,'usa Garras pelo sul'));
      } else if (round<=3 && actor===s && pay(s,40)) {
        actions.push(strike(s,c,s,60,5,'conjura B'));
      } else if (round<=7 && actor===c && linked(c,c.bodies[1]) && c.ch>=15 && distance(c.bodies[1].position,s.position)<=2) {
        c.ch-=15; actions.push(strike(c,s,c.bodies[1],40,2,'ataca pelo norte'));
      } else if (round<=7 && actor===s && linked(s,s.bodies[1]) && distance(s.bodies[1].position,c.position)<=2 && pay(s,16)) {
        actions.push(strike(s,c,s.bodies[1],25,2,'usa Garras pelo sul'));
      } else if (round===8 && actor===c) {
        move(c,c,[[5,5],[6,5],[6,4]]);
      } else if (round===8 && actor===s) {
        move(s,s,[[9,4],[9,3],[8,3]]);
      } else if (round===9 && actor===c) {
        move(c,c,[[7,4],[7,3]]);
      }
      if (!actor.acted && distance(actor.position,enemy.position)===1 && actor.vig>=3) {
        actor.vig-=3; actions.push(strike(actor,enemy,actor,70,1,'golpe físico'));
      } else if (!actor.acted && distance(actor.position,enemy.position)<=5 && pay(actor,40)) {
        actions.push(strike(actor,enemy,actor,60,5,'conjura B'));
      }
    }
    log.push([round,actions.join(' · '),...[c,s].map(a=>`${a.hp}/${a.ch}/${a.vig} [${a.bodies.map(b=>b.hp).join(',')}]`)]);
  }
  assert.ok(!c.hp || !s.hp, 'O duelo precisa chegar a 0 HP');
  assert.ok(bypass>0,'O teste precisa contornar uma barreira ativa');
  return { log, winner:c.hp ? c.name : s.name, bypass };
}

for (const first of ['C','S']) {
  const result=fight(first);
  console.log(`Iniciativa ${first} · ${result.winner} · ${result.log.length} rodadas · ${result.bypass} ataques contornaram a barreira ativa`);
  if(first==='C') for (const row of result.log) console.log(`| ${row.join(' | ')} |`);
  else console.log(result.log.at(-1));
}
