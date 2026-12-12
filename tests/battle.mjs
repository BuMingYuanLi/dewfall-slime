import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {enemies,stages} from '../src/data/stages.js';

const noop=()=>{}, hooks={sound:noop,notice:noop,finish:noop,choice:noop};
for(const stage of Object.values(stages)){
  assert.deepEqual(stage.bossTimes,[80,150,225,305,390]);
  for(const endless of [false,true]){
    const g=new Run(stage,{},hooks,{endless});
    g.spawnWait=10000;
    for(let i=1;i<=5;i++){
      const due=g.nextBoss;
      g.clock=due-.01;g.stepDirector(.01,400);assert(!g.incoming);
      g.clock=due;g.stepDirector(.01,400);assert(g.incoming);
      g.clock+=4.6;g.stepDirector(4.6,400);
      const boss=g.targets.pop();
      assert.equal(boss.maxHp,4*Math.round(enemies[boss.type].hp*(1.6+.23*i)*(1.45+.05*(i-1))*(1+.085*(i-1))*[1,1.22,1.52,1.92,2.36,1.78][i]));
      if(i===5)assert.equal(boss.type,stage.finalBoss);
      if(endless)assert.equal(g.nextBoss,g.clock+76);
      if(i===2)g.clock+=100;
      g.claimBossChest({final:i===5});
      if(i<5){
        assert(g.nextBoss>=g.clock+24);
        if(i===2)assert.equal(g.nextBoss,g.clock+24);
      }
    }
    if(endless)assert.equal(g.nextBoss,g.clock+73);
    else assert(g.modal.includes('win'));
    g.world.dispose();
  }
}
console.log('八张地图双模式首领血量、警报、超时休整与换轮通过。');
