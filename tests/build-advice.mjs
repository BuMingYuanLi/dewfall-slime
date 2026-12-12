import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {stages} from '../src/data/stages.js';
import {bonds} from '../src/engine/bonds.js';
import {leaders,advice} from '../src/engine/build-advice.js';
import {recommendation,routeHint,topNote} from '../src/ui/bonds.js';
import {rollLevelOptions} from '../src/engine/progression.js';
const g=new Run(stages.forest,{},{},{weapon:'bolt'});
const card=(id,kind='active',level=1)=>({kind,id,level});
assert.equal(topNote(g),'');
assert.equal(recommendation(card('frost'),g),'');
g.active.set('starbow',{level:2});
for(const [id,n] of [['bolt',250],['starbow',220],['trait',800],['bomb',500],['spark',900]])g.damageLog.record(id,n);
g.damageLog.retire('spark',5);
assert.deepEqual(leaders(g),['bolt']);
assert(recommendation(card('frost'),g).includes('联动露珠飞弹'));
assert.equal(advice(card('thorn'),g),null);
assert.equal(advice(card('focus','passive'),g).who,'bolt');
assert(!advice(card('soil','passive'),g));
assert(!advice(card('ward','passive'),g));
assert(!advice(card('tailwind','passive'),g));
assert(advice(card('tailwind','passive',2),g));
g.damageLog.record('starbow',30);
assert.equal(leaders(g).length,2);
g.damageLog.record('starbow',31);
const pool=['frost','thorn','ring','moth'].map(id=>card(id));
assert(rollLevelOptions(pool,()=>.42,g.active,leaders(g)).some(o=>o.id==='thorn'));
assert.equal(advice(card('thorn'),g).who,'starbow');
assert(!advice(card('frost'),g));
for(const b of bonds){
  for(const [a,id] of [[b.a,b.b],[b.b,b.a]]){
    g.active=new Map([[a,{level:2}]]);g.damageLog.record(a,5);
    assert.equal(advice(card(id),g)?.who,a,b.name);
    assert(routeHint(card(id),g).includes(b.name));
  }
}
g.world.dispose();
console.log('羁绊推荐、并列、伤害反超、被动增益、融合退役与治疗排除通过');
