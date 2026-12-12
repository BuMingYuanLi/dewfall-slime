import assert from 'node:assert/strict';
import {stages} from '../src/data/stages.js';
import {Run} from '../src/engine/run.js';
import {beginDuel} from '../src/engine/duel.js';
import {signatures,startSignature,stepSignature,reaches} from '../src/engine/boss-specials.js';
const ids=Object.values(stages).flatMap(s=>[...s.bosses,s.finalBoss]);
assert.deepEqual(Object.keys(signatures).sort(),ids.sort());
assert.equal(new Set(ids.map(k=>signatures[k][0])).size,40);
const plans=new Set();
for(const id of ids)for(const rage of [false,true]){
  const g=new Run(stages.forest,{},{notice(){},sound(){}});
  beginDuel(g);
  const e=g.spawn(id,-245,40,true);
  if(rage){e.enraged=true;e.specialCount=1;g.player.x=501;g.player.y=435;}
  let hits=0;
  g.hurt=n=>{assert(n>0);hits++;};
  assert(startSignature(g,e));
  const m=e.maneuver;
  for(let i=0;i<320&&e.maneuver;i++){
    if(rage){g.player.x-=1.7;g.player.y-=.85;}
    stepSignature(g,e,.02);
    assert(Math.abs(e.x)<560&&Math.abs(e.y)<480&&e.lift>=-1e-5,id);
    assert(!e.action&&hits<=1,id);
  }
  assert(m.zones.length>=2&&m.zones.every(z=>z.spent&&z.time-z.shown>.75&&z.r>z.hole),id);
  assert(!e.maneuver&&!e.lift&&e.attackWait>0,id);
  assert(!m.timers.some(t=>!t.done));
  if(!rage)plans.add(JSON.stringify(m.zones));
  g.kill(e);
  assert.equal(g.prize.bossId,id);
  g.claimBossChest(g.prize);
  assert.equal(g.latestRelic.id,id);
  assert(g.relics.has(id)&&g.modal.includes('chest'));
  g.world.dispose();
}
assert.equal(plans.size,40);
const a={x:0,y:0},b={x:100,y:0};
assert(!reaches(a,{a,b:a,r:150,hole:72}));
assert(reaches(b,{a,b:a,r:150,hole:72}));
assert(!reaches({x:118,y:0},{a,b,r:17,hole:0}));
assert(reaches({x:115,y:0},{a,b,r:17,hole:0}));
console.log('40 位首领，80 次独立出招、预警、收招、宝箱与遗物联调通过');
