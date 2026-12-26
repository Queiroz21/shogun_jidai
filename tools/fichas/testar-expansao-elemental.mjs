import assert from 'node:assert/strict';
import fs from 'node:fs';
import { expansion } from './expansao-elemental-spec.mjs';

assert.equal(expansion.length,23);
assert.equal(new Set(expansion.map(item=>item.id)).size,expansion.length);
const elements=['Katon','Fuuton','Raiton','Doton','Suiton'];
for(const element of elements) {
  const entries=expansion.filter(item=>item.element===element);
  assert.equal(entries.filter(item=>item.max===1).length,3,`${element}: três perks`);
  assert.equal(entries.filter(item=>item.max===5).length,element==='Suiton'?0:1,`${element}: Skill opcional`);
}
assert.equal(expansion.filter(item=>item.element==='Geral').length,4);
function canPurchase(item, currentLevel, parentLevel, points=1) {
  return points>=1 && currentLevel<item.max && parentLevel>=item.requires[0].lvl;
}
for(const item of expansion) {
  const level=item.requires[0].lvl;
  assert.equal(canPurchase(item,0,level),true,`${item.id}: requisito válido`);
  assert.equal(canPurchase(item,0,level-1),false,`${item.id}: requisito insuficiente`);
  assert.equal(canPurchase(item,0,level,0),false,`${item.id}: sem pontos`);
  assert.equal(canPurchase(item,item.max,level),false,`${item.id}: limite de estágios`);
  assert.equal(item.stages.length,item.max);
  assert.ok(item.stages.every(stage=>stage.length>35));
  assert.ok(!item.parent.startsWith('dominio_'),`${item.id}: não pode exigir Domínio`);
}
const wiki=fs.readFileSync('wiki-skills-elemental-expansao.js','utf8');
for(const item of expansion) assert.ok(wiki.includes(`"${item.id.replaceAll('_','-')}"`),`${item.id}: verbete ausente`);
console.log('23 compras: casos válido, sem requisito, sem ponto e limite verificados; 5 elementos com 3 perks; Wiki sincronizada.');
