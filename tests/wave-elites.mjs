import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {hit} from '../src/engine/combat-core.js';
import {stages,enemies} from '../src/data/stages.js';
import {monsterTypes} from '../src/data/monsters.js';
import {reinforceWave,FAN_ANGLE} from '../src/engine/wave-elites.js';
import {beginDuel} from '../src/engine/duel.js';
import {hazards} from '../src/engine/encounters.js';
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' != '+y);
const make=(s=stages.forest)=>{
  const g=new Run(s,{},{sound(){},notice(){},choice(){},finish(){}},{hero:'yuzu'});
  g.clock=g.time=30;g.player.trueUntil=45;g.world.barriers=[];return g;
};
const wave=(g,id,x=52)=>{
  const e=g.spawn(id,x,0);reinforceWave(g,e);return e;
};
for(const s of Object.values(stages))for(const id of s.mobs){
  const g=make(s),e=wave(g,id),hp=e.hp;
  assert(e.isElite&&!e.boss&&e.plates===2&&e.hp>enemies[id].hp*3);
  assert.equal(e.xp,2*enemies[id].xp);
  hit(g,e,1e5,g.player,'citrus');near(e.hp,.75*hp);assert(!e.dead);assert.equal(e.plates,1);
  hit(g,e,1e5,g.player,'royalWhirl');near(e.hp,.50*hp);assert.equal(e.plates,0);
  hit(g,e,1e5,g.player,'bladeWave');assert(e.dead);assert.equal(g.kills,1);
  hit(g,e,1e5,g.player,'bladeWave');assert.equal(g.kills,1);
  near(g.damageLog.snapshot(30).total,hp);
  assert.equal(g.royalDew.length,1);assert.equal(g.royalDew[0].value,e.xp);
  assert(!g.prize&&!g.bossCleared);
  g.world.dispose();
}
{
  const g=make();g.nextBoss=Infinity;g.clock=24;
  const cycle=()=>{g.spawnWait=0;g.stepDirector(.04,340);return g.targets.filter(t=>t.isElite&&!t.dead);};
  assert(!cycle().length);
  g.clock=25;assert.equal(cycle().length,1);
  g.clock=75;assert.equal(cycle().length,1);
  g.clock=125;assert.equal(cycle().length,2);
  g.clock=160;assert.equal(cycle().length,2);
  g.targets=[];g.clock=181;assert.equal(cycle().length,1);
  assert.equal(cycle().length,1);
  beginDuel(g);g.clock=210;assert(!cycle().length);
  const summon=g.spawn('mushroom',90,0);assert(!summon.isElite);
  g.world.dispose();
}
for(const id of ['wisp','mushroom','golem']){
  const g=make(),e=wave(g,id,35);
  e.attackWait=0;g.stepEnemies(.02);
  const action=e.monsterAction;assert(action);
  const {move}=monsterTypes[id];
  g.stepEnemies(move.tell+move.hit+.01);
  if(id==='wisp'){
    assert.equal(g.shots.length,3);assert.equal(g.minionShots,3);
    for(let i=0;i<3;i++)near(g.shots[i].vx,Math.cos(action.angle+(i-1)*FAN_ANGLE)*move.speed);
    g.minionShots=14;g.shots=Array.from({length:14},()=>({minion:true}));
    e.monsterAction=null;e.attackWait=0;g.stepEnemies(.01);g.stepEnemies(.7);
    assert.equal(g.shots.length,15);
  }else{
    assert.equal(g.zones.length,1);assert.equal(g.zones[0].owner,e);
    hazards(g,.65);assert.equal(g.zones.length,1);
    e.dead=true;g.player.invuln=0;const hp=g.player.hp;
    hazards(g,.3);assert.equal(g.zones.length,0);near(g.player.hp,hp);
  }
  g.world.dispose();
}
{
  const g=make();g.bossIndex=4;beginDuel(g);
  const boss=g.spawn('hollow',210,0,true);
  boss.nextSignature=99;boss.poise.left=.08;boss.attackWait=2;
  g.stepEnemies(.05);assert(!boss.action&&!boss.maneuver);
  g.stepEnemies(.04);assert.equal(boss.poise.left,0);assert(!boss.maneuver);
  g.stepEnemies(.33);assert(boss.maneuver&&boss.maneuver.wind>0);
  g.world.dispose();
}
console.log('精英护甲、死亡奖励、生成上限、射击预算、余震与复起招式检查通过');

for(const stage of Object.values(stages))for(const id of stage.mobs){
  const g=make(stage);g.clock=56;g.nextBoss=220;
  const e=wave(g,id),hp=e.hp;
  assert(e.chief&&e.isElite&&e.plates===4&&e.plateCount===4);
  assert.equal(e.xp,enemies[id].xp*4);
  g.nextElite=0;g.clock=145;
  const next=wave(g,id);assert(next.isElite&&!next.chief&&next.plates===2);
  assert(hp>next.hp);
  for(let i=1;i<=4;i++){
    hit(g,e,1e6,g.player,'citrus');
    assert(!e.dead);assert.equal(e.plates,4-i);near(e.hp,hp*(1-i/8));
  }
  hit(g,e,1e6,g.player,'citrus');
  assert(e.dead&&g.kills===1&&g.royalDew.length===1);near(g.damageLog.snapshot(30).total,hp);
  g.world.dispose();
}
for(const id of ['wisp','mushroom','golem']){
  const g=make();g.clock=56;g.nextBoss=220;const e=wave(g,id,32);
  e.attackWait=0;g.stepEnemies(.02);
  const {move}=monsterTypes[id];
  g.stepEnemies(move.tell+move.hit+.01);
  if(id==='wisp')assert.equal(g.shots.length,5);
  else{
    assert.equal(g.zones.length,2);assert(g.zones[0].wait!==g.zones[1].wait);
    e.dead=true;hazards(g,.05);assert.equal(g.zones.length,0);
  }
  g.world.dispose();
}
console.log('24 种赤冠统领，四格护甲、双段追击、五向散射和四倍经验检查通过');

import {makeElite,protects} from '../src/engine/wave-elites.js';
import {bossHp,bossPower} from '../src/engine/threat.js';
import {defenseOf} from '../src/engine/defenses.js';
for(const stage of Object.values(stages))for(const round of [0,3])for(let j=0;j<5;j++){
  const g=make(stage);
  g.bossIndex=j;g.round=round;
  const ref=g.bosses[j],hp=bossHp(ref,j+1,round),power=bossPower(stage,ref,round);
  for(const id of stage.mobs){
    for(const kind of ['red','duelist','gold','guard','fused','iron','spirit']){
      const e=g.spawn(id,51,12);makeElite(g,e,kind);
      near(e.maxHp,hp/(['gold','guard','fused'].includes(kind)?3:2));
      near(e.damage,power*(['red','duelist'].includes(kind)?.93:.8));
      assert(e.damage>enemies[id].damage*(1+.12*round));
      if(kind==='duelist'){
        for(let i=0;i<8;i++){
          const seed=e.guardSeed;hit(g,e,1,g.player,'citrus');
          assert.notEqual(seed,e.guardSeed);
          assert([e.eliteDefense.armor,e.eliteDefense.resist].every(x=>x>=0&&x<=.90));
        }
      }
      if(kind==='guard'){
        const mob=g.spawn(id,52,12);assert(protects(g,mob));assert(!protects(g,e));
        e.plates=0;assert(!protects(g,mob));
      }
    }
  }
  g.world.dispose();
}
{
  const g=make();g.clock=98;g.nextBoss=166;g.bossIndex=1;
  const fused=wave(g,'golem');assert.equal(fused.variant,'fused');
  const kill=e=>{for(let i=0;i<3;i++)hit(g,e,1e7,g.player,'citrus');};
  kill(fused);assert(g.splitPending);
  g.stepEnemies(.40);assert(!g.targets.some(e=>!e.dead));
  g.stepEnemies(.03);const [a,b]=g.targets.filter(e=>!e.dead);
  assert.equal(a.hp,fused.maxHp*1.5);assert.equal(b.hp,a.hp);
  const stats=e=>{const d=defenseOf(e.type,e);return [d.armor,d.resist];};
  assert.deepEqual(stats(a),[.9,0]);assert.deepEqual(stats(b),[0,.9]);
  g.nextElite=0;assert(!wave(g,'wisp').isElite);
  kill(a);assert(b.broken);assert.deepEqual(stats(b),[0,0]);
  beginDuel(g);g.stepEnemies(.5);assert.equal(g.targets.length,0);
  g.world.dispose();
}
{
  const g=make();g.clock=70;
  assert(!wave(g,'wisp').isElite);
  g.clock=98;g.nextBoss=130;
  const e=wave(g,'golem');
  for(let k=0;k<3;k++)hit(g,e,1e7,g.player,'citrus');
  assert(g.splitPending);beginDuel(g);g.stepEnemies(1);assert(!g.splitPending&&!g.targets.length);
  g.world.dispose();
}
console.log('八图精英生命与攻击比例、决斗狂换抗、双生契延时分裂与护阵检查通过');
