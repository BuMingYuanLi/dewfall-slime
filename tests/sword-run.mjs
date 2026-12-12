import assert from 'node:assert/strict';
import {newWhirl} from '../src/engine/whirl-chance.js';
import {Run} from '../src/engine/run.js';
import {stepSkills,hit} from '../src/engine/combat.js';
import {awakenSword} from '../src/engine/citrus.js';
import {snapshotOf} from '../src/ui/draft-preview.js';
import {estimateDraft} from '../src/engine/dps-preview.js';
import {damageReport} from '../src/ui/damage-report.js';
import {stages} from '../src/data/stages.js';

const g=new Run(stages.forest,{}, {sound(){},notice(){}},{hero:'yuzu',weapon:'bolt'});
assert.deepEqual([...g.active.keys()],['citrus']);
g.status='choice';g.choose({id:'bolt',kind:'active',level:1});
assert.equal(g.status,'choice');assert(!g.active.has('bolt'));
g.choose({id:'bladeWave',kind:'active',level:1});
assert.equal(g.status,'running');
// 固定首刀未出额外天赋，隔离基础斩击与跨开技弹体。
g.player.whirl=newWhirl(0);
g.world.barriers=[];g.time=60;
const e=g.spawn('scarlet',98,0,true);
e.hp=e.maxHp=5000;
stepSkills(g,.11);
assert(g.swordActions.length&&g.player.swordPose);
assert(awakenSword(g));
g.time+=.14;stepSkills(g,.14);
assert.equal(g.damageLog.weapons.get('citrus').damage,21*.8);
assert.equal(g.damageLog.weapons.get('bladeWave').damage,33*.8);
assert(damageReport(g).includes('斜月剑舞'));
const state=snapshotOf(g);
assert(Math.abs(state.trueLeft-14.86)<.001);
const cards=['swordTempo','swordEdge','swordForce'].map(id=>({id,kind:'passive',level:1}));
const vals=estimateDraft(state,cards);
assert(vals.every(d=>d>0));
assert.equal(g.player.trueUntil,75);
assert(Math.abs(e.hp-(5000-54*.8))<1e-7);
g.time=75;hit(g,e,100,g.player,'bladeWave');
assert(Math.abs(e.hp-(5000-124*.8))<1e-7);assert(!awakenSword(g));
g.world.dispose();
console.log('跨开技时刻的弹体、剑术、读秒、秒伤预演与截止后双防通过');
const {swordArts,swordTraits}=await import('../src/data/swords.js');
for(const hero of ['yuzu','blue']){
  const test=new Run(stages.frost,{}, {sound(){},notice(){},choice(){}},{hero,weapon:hero==='blue'?'citrus':'spark'});
  for(let i=0;i<45;i++){
    test.modal.push(['level','relic','chest'][i%3]);test.offer();
    if(test.status!=='choice')continue;
    const check=()=>{
      for(const o of test.cards)assert.equal(!!(swordArts[o.id]||swordTraits[o.id]),hero==='yuzu',o.id);
    };
    check();
    if(test.canReroll){test.reroll(0);check();}
    test.choose(test.cards[0]);assert.equal(test.status,'running');
  }
  assert(test.active.size<=5&&test.passive.size<=5);
  test.world.dispose();
}
