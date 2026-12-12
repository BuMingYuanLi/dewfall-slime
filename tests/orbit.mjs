import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {stages} from '../src/data/stages.js';
import {makeChunk} from '../src/engine/terrain.js';
import {blockedBy} from '../src/engine/barriers.js';
import {attacks} from '../src/engine/boss-combat.js';
import {intel,hazards} from '../src/engine/encounters.js';

const noop=()=>{},hooks={notice:noop,finish:noop,choice:noop,sound:noop};
const create=(stage,hero='blue')=>new Run(stage,{},hooks,{endless:true,hero});
const names=new Set();
for(const stage of Object.values(stages)){
  for(const id of [...stage.bosses,stage.finalBoss]){
    const g=create(stage),e=g.spawn(id,170,0,true);
    const info=intel(id);
    g.player.invuln=90;g.world.barriers=[];
    for(const half of [false,true]){
      if(half)e.hp=e.maxHp/2;
      e.attackWait=0;e.x=170;e.y=0;
      g.stepEnemies(.01);
      assert.equal(e.action.skill,(half?info.awakened:info.base).split(' ')[0]);
      assert.equal(!!e.enraged,half);names.add(half?info.second:info.first);
      assert(attacks[e.action.skill]);
      for(let i=0;i<450&&e.action;i++)g.stepEnemies(.02);
      assert.equal(e.action,null);assert.equal(g.zones.length,0);
    }
    g.world.dispose();
  }
  const g=create(stage);g.spawnWait=1000;
  for(let i=0;i<6;i++){
    g.clock=g.nextBoss-.01;g.stepDirector(.005,400);assert(!g.incoming);
    g.clock+=.02;g.stepDirector(1,400);assert(g.incoming&&!g.targets.length);
    g.stepDirector(2,400);assert(g.incoming.age>=2&&!g.targets.length);
    g.stepDirector(1.7,400);
    const boss=g.targets.pop();assert(boss.boss);
    if(i===4)assert.equal(boss.type,stage.finalBoss);
    g.kill(boss);g.clock+=13;g.stepWorld([],0);assert(!g.prize);
    assert.deepEqual(g.modal,['chest']);g.offer();g.choose(g.cards[0]);
    assert.equal(g.status,'running');
  }
  assert.equal(g.round,1);g.world.dispose();
}
assert.equal(names.size,80);
for(const stage of [stages.forest,stages.desert]){
  const g=create(stage);
  let c;
  for(let x=2;x<30000&&(!c?.room||c.room.encounter!==undefined);x++)c=makeChunk(97,x,3,stage);
  const {x,y}=c.room;
  assert.equal(c.room.type,stage===stages.forest?'temple':'pyramid');
  assert(!blockedBy({x,y:y+170},{x,y},c.barriers,13));
  assert(blockedBy({x:x+185,y},{x,y},c.barriers,13));
  Object.assign(g.player,{x,y});g.stepWorld([c],0);g.offer();
  assert(g.relic&&!g.rewardMode&&g.cards.length===3);
  g.choose(g.cards[0]);g.stepWorld([c],0);assert.equal(g.modal.length,0);
  g.world.dispose();
}
const walk=(stage,bio,angle,hero)=>{
  const g=create(stage,hero);g.bio=bio;g.world.barriers=[];
  Object.assign(g.event,{angle,intensity:1});g.stepPlayer(.1,{x:1,y:0});g.world.dispose();return g.player;
};
assert(walk(stages.forest,'marsh',0).x<walk(stages.forest,'forest',0).x);
assert(walk(stages.desert,'desert',Math.PI/2).y>8);
assert(walk(stages.desert,'desert',-Math.PI/2).y< -8);
assert.equal(walk(stages.desert,'desert',Math.PI/2,'gale').y,0);
console.log('40 位双阶段首领、八图无尽换轮、秘室碰撞与一次性奖励、风向及沼泽减速通过。');
