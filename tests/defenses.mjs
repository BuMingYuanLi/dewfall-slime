import assert from 'node:assert/strict';
import { actives,recipes } from '../src/data/skills.js';
import { enemies,stages } from '../src/data/stages.js';
import { defenseOf,damageClass } from '../src/engine/defenses.js';
import { hit } from '../src/engine/combat-core.js';
import { DamageLog } from '../src/engine/damage.js';

const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
for(const [id,mob] of Object.entries(enemies)){
  const {armor,resist}=defenseOf(id);
  const lo=mob.pattern?.05:0,hi=mob.pattern?.20:.15;
  assert(armor>=lo&&armor<=hi&&resist>=lo&&resist<=hi&&armor!==resist,id);
}
for(const stage of Object.values(stages)){
  for(const ids of [stage.mobs,[...stage.bosses,stage.finalBoss]]){
    const values=ids.map(defenseOf);
    assert(values.some(d=>d.armor>d.resist)&&values.some(d=>d.resist>d.armor));
  }
}
assert.deepEqual(defenseOf(undefined),{armor:0,resist:0});
for(const id of Object.keys(actives))assert(['physical','magic'].includes(damageClass(id)),id);
for(const {from,to} of recipes)assert.equal(damageClass(to),damageClass(from[0]));
assert.equal(damageClass('bolt'),'magic');
assert.equal(damageClass('needle'),'physical');
assert.equal(damageClass('bomb'),'physical');
assert.equal(damageClass('trait'),'magic');
assert.equal(damageClass('citrus'),'physical');

function trial(hero='blue'){
  const g={time:10,setup:{hero},player:{x:0,y:0},passive:new Map(),fx:[],
    damageLog:new DamageLog('bolt'),kill:t=>{assert(t.dead);}};
  const e={type:'scarlet',x:80,y:0,hp:5000,maxHp:5000,boss:true};
  return {g,e};
}
{
  const {g,e}=trial();
  g.player.trueUntil=99;
  for(const id of ['needle','bolt','bomb','trait','citrus',null]){
    const before=e.hp;
    hit(g,e,100,g.player,id);
    close(before-e.hp,['needle','bomb','citrus'].includes(id)?94:88);
    assert(g.fx.at(-1).damageClass!=='true');
  }
  delete e.type;
  const hp=e.hp;
  hit(g,e,100,g.player,'needle');
  close(hp-e.hp,100);
}
{
  const {g,e}=trial('yuzu');
  g.player.trueUntil=10.5;
  for(const id of [...Object.keys(actives),'bomb','trait','citrus']){
    const before=e.hp;
    hit(g,e,10,g.player,id);
    close(before-e.hp,15);
    assert.equal(g.fx.at(-1).damageClass,'true');
  }
  // 地图伤害不能偷用角色的真伤倍率。
  const hp=e.hp;
  hit(g,e,100,g.player,null);
  close(hp-e.hp,88);
  g.time=10.5;
  const before=e.hp;
  hit(g,e,100,g.player,'citrus');
  close(before-e.hp,94);
}
{
  const {g,e}=trial('yuzu');
  g.previewDps=true;
  g.passive.set('crit',2);g.passive.set('cadence',1);
  e.beats=4;
  hit(g,e,100,g.player,'bolt');
  close(g.damageLog.snapshot(g.time).total,(100*1.14+16)*.88);
  g.player.trueUntil=11;
  e.beats=4;
  hit(g,e,100,g.player,'bolt');
  close(5000-e.hp,(100*1.14+16)*(.88+1.5));
}
{
  const {g,e}=trial('yuzu');
  g.player.trueUntil=25;
  g.passive.set('swordEdge',3);
  const random=Math.random;
  try{
    Math.random=()=>0;
    hit(g,e,14,g.player,'citrus');
    close(5000-e.hp,42);
    assert.equal(g.fx.at(-1).text,'42!');
  }finally{Math.random=random;}
  // 超出剩余生命的伤害不能重复计入推荐和战报。
  e.hp=9;
  hit(g,e,50,g.player,'bomb');
  const stats=g.damageLog.snapshot(g.time);
  close(stats.total,42);close(stats.bomb,9);
}
{
  const {g,e}=trial('ice');
  e.hp=24;
  hit(g,e,10,g.player,'needle');
  const stats=g.damageLog.snapshot(10);
  close(stats.total,9.4);close(stats.trait,14.6);
  assert(e.dead);
}
console.log('敌人双防、攻击分类、真伤窗口与有效伤害检查通过。');
