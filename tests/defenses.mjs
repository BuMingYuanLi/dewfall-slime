import assert from 'node:assert/strict';
import { actives,recipes } from '../src/data/skills.js';
import { enemies,stages } from '../src/data/stages.js';
import { defenseOf,damageClass } from '../src/engine/defenses.js';
import { hit } from '../src/engine/combat-core.js';
import { DamageLog } from '../src/engine/damage.js';

const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
for(const [id,mob] of Object.entries(enemies)){
  const base=defenseOf(id),{armor,resist}=base;
  const strong=Math.max(armor,resist),weak=Math.min(armor,resist);
  assert(weak>=.02&&weak<=.10,id);
  assert(strong>=(mob.pattern ? .27 : .22)&&strong<=(mob.pattern ? .40 : .35),id);
  assert(strong-weak>=.16-1e-8,id);
  assert.equal(base.state,'');
  const e={boss:!!mob.pattern,action:{time:0,wind:.75,duration:.5,recovery:.6}};
  const raised=defenseOf(id,e);
  if(!mob.pattern){assert.equal(raised,base);continue;}
  assert.equal(raised.state,'蓄力',id);
  close(Math.max(raised.armor,raised.resist),strong+.09);
  close(Math.min(raised.armor,raised.resist),weak);
  e.action.time=.75;
  assert.equal(defenseOf(id,e),base);
  e.action.time=1.25;
  const open=defenseOf(id,e);
  assert.equal(open.state,'破绽',id);
  assert(open.armor<=armor*.5&&open.resist<=resist*.5,id);
  e.action.time=1.85;
  assert.equal(defenseOf(id,e),base);
  e.action=null;
  assert.equal(defenseOf(id,e),base);
}
for(const stage of Object.values(stages)){
  for(const ids of [stage.mobs,[...stage.bosses,stage.finalBoss]]){
    const values=ids.map(defenseOf);
    assert(values.some(d=>d.armor>d.resist)&&values.some(d=>d.resist>d.armor));
  }
}
assert.deepEqual(defenseOf(undefined),{armor:0,resist:0,state:''});
assert.equal(defenseOf('toString',{boss:true,action:{time:0,wind:1}}),defenseOf(undefined));
assert(defenseOf('golem').armor>defenseOf('golem').resist);
assert(defenseOf('sandOracle').armor<defenseOf('sandOracle').resist);
{
  const m={time:0,wind:Infinity,duration:0,recovery:.79,last:0,timers:[{done:false}],motions:[]};
  const e={boss:true,maneuver:m};
  const base=defenseOf('hollow');
  assert.equal(defenseOf('hollow',e),base);
  Object.assign(m,{time:.1,wind:1,duration:.18,last:1,motions:[{start:.3,end:1}]});
  const guard=defenseOf('hollow',e);
  close(guard.armor,base.armor+.13);
  close(guard.resist,base.resist);
  m.time=.6;
  assert.equal(defenseOf('hollow',e),base);
  m.time=1.2;
  assert.equal(defenseOf('hollow',e),base);
  m.timers[0].done=true;
  Object.assign(m,{last:2,duration:1.18});
  m.time=2.1;
  assert.equal(defenseOf('hollow',e),base);
  m.time=2.3;
  assert.equal(defenseOf('hollow',e).state,'破绽');
  m.time=2.8;
  assert.equal(defenseOf('hollow',e),base);
}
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
    close(before-e.hp,(['needle','bomb','citrus'].includes(id)?94:70)*.8);
    assert(g.fx.at(-1).damageClass!=='true');
  }
  delete e.type;
  const hp=e.hp;
  hit(g,e,100,g.player,'needle');
  close(hp-e.hp,80);
}
{
  const {g,e}=trial('yuzu');
  g.player.trueUntil=10.5;
  e.action={time:.1,wind:.75,duration:.5,recovery:.6};
  for(const id of [...Object.keys(actives),'bomb','trait','citrus']){
    const before=e.hp;
    hit(g,e,10,g.player,id);
    close(before-e.hp,12);
    assert.equal(g.fx.at(-1).damageClass,'true');
  }
  // 地图伤害不能偷用角色的真伤倍率。
  const hp=e.hp;
  hit(g,e,100,g.player,null);
  close(hp-e.hp,61*.8);
  e.action.time=1.3;
  const openHp=e.hp;
  hit(g,e,100,g.player,'bolt');
  close(openHp-e.hp,120);
  g.time=10.5;
  const before=e.hp;
  hit(g,e,100,g.player,'citrus');
  close(before-e.hp,98*.8);
  hit(g,e,100,g.player,'bolt');
  close(before-e.hp,(98+91)*.8);
}
{
  const {g,e}=trial('yuzu');
  g.previewDps=true;
  g.passive.set('crit',2);g.passive.set('cadence',1);
  e.beats=4;
  hit(g,e,100,g.player,'bolt');
  close(g.damageLog.snapshot(g.time).total,(100*1.14+16)*.70*.8);
  g.player.trueUntil=11;
  e.beats=4;
  hit(g,e,100,g.player,'bolt');
  close(5000-e.hp,(100*1.14+16)*(.70+1.5)*.8);
}
{
  const {g,e}=trial('yuzu');
  g.player.trueUntil=25;
  g.passive.set('swordEdge',3);
  const random=Math.random;
  try{
    Math.random=()=>0;
    hit(g,e,14,g.player,'citrus');
    close(5000-e.hp,33.6);
    assert.equal(g.fx.at(-1).text,'34!');
  }finally{Math.random=random;}
  // 超出剩余生命的伤害不能重复计入推荐和战报。
  e.hp=9;
  hit(g,e,50,g.player,'bomb');
  const stats=g.damageLog.snapshot(g.time);
  close(stats.total,33.6);close(stats.bomb,9);
}
{
  const {g,e}=trial('ice');
  e.hp=24;
  hit(g,e,10,g.player,'needle');
  const stats=g.damageLog.snapshot(10);
  close(stats.total,7.52);close(stats.trait,16.48);
  assert(e.dead);
}
console.log('敌人双防、攻击分类、真伤窗口与有效伤害检查通过。');
