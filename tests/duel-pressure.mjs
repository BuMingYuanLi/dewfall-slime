import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {beginDuel} from '../src/engine/duel.js';
import {startSignature,stepSignature} from '../src/engine/boss-specials.js';
import {stages} from '../src/data/stages.js';
for(const stage of Object.values(stages))for(const id of [...stage.bosses,stage.finalBoss]){
  const g=new Run(stage,{},{notice(){},sound(){},finish(){}});
  beginDuel(g);g.player.x=440;
  const e=g.spawn(id,-465,65,true);e.attackWait=0;e.nextSignature=2;
  g.player.invuln=999;g.stepEnemies(.03);
  assert(e.action,id+' 远处停手');
  const first=e.action;
  e.hp=e.maxHp*.49;g.stepEnemies(.02);assert.equal(e.action,first);
  assert(e.phasePending&&e.enraged);
  for(let i=0;i<550&&!e.maneuver;i++)g.stepEnemies(.02);
  assert(e.maneuver&&!e.phasePending,id+' 未接二阶段专属');
  assert(!e.action&&e.maneuver.skill===id);
  g.world.dispose();
}
{
  const g=new Run(stages.forest,{},{notice(){},sound(){}});
  beginDuel(g);
  const e=g.spawn('scarlet',-180,0,true);
  startSignature(g,e);const m=e.maneuver;
  const zones=m.zones.filter(z=>z.kind!=='rush').sort((a,b)=>a.time-b.time);
  g.player.invuln=9;
  stepSignature(g,e,zones[0].time+.01);
  assert(!m.spent);
  e.hp=e.maxHp*.48;g.stepEnemies(.02);assert(e.phasePending&&m===e.maneuver);
  for(let i=0;i<300&&e.maneuver===m;i++)g.stepEnemies(.02);
  assert(e.phasePending&&!e.maneuver&&e.attackWait<.5);
  g.world.dispose();
}
console.log('远程拉扯、换阶段收招和无敌判定通过');
