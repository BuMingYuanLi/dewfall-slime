import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {hit} from '../src/engine/combat-core.js';
import {stepArts} from '../src/engine/sword-arts.js';
import {awakenSword,swordTick} from '../src/engine/citrus.js';
import {heroes} from '../src/data/heroes.js';
import {stages} from '../src/data/stages.js';
import {swordMotion} from '../src/engine/royal-slash.js';
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' vs '+b);
const start=hero=>{
  const g=new Run(stages.forest,{}, {sound(){},notice(){}},{hero});
  g.world.barriers=[];g.time=10;return g;
};
for(const [id,h] of Object.entries(heroes)){
  assert.equal(h.talents.length,2);
  assert.deepEqual(h.talents.map(t=>t?.id||null),id==='yuzu'?['recharge','frenzy']:[null,null]);
}
for(const id of ['blue','yuzu']){
  const g=start(id),p=g.player;
  function defeat(boss=false){
    const target=g.spawn(boss?'scarlet':'mushroom',40,0,boss);
    hit(g,target,1e6,p,'bomb');hit(g,target,1e6,p,'bomb');
  }
  defeat();assert.equal(p.swordReady,undefined);
  if(id==='blue'){
    p.swordReady=55;defeat();assert.equal(p.swordReady,55);
  }else{
    assert(awakenSword(g));assert.equal(p.swordReady,55);
    defeat();defeat();defeat(true);assert.equal(p.swordReady,52);
    assert.equal(g.kills,4);
    g.time=11;for(let n=0;n<43;n++)defeat();
    assert.equal(p.swordReady,11);assert.equal(p.trueUntil,25);
    assert(!awakenSword(g));
    g.time=25;assert(awakenSword(g));assert.equal(p.swordReady,70);
    g.time=69.72;defeat();assert.equal(p.swordReady,69.72);
    g.time=72;defeat();assert.equal(p.swordReady,69.72);
    assert(awakenSword(g));assert.equal(p.swordReady,117);
  }
  g.world.dispose();
}
{
  const g=start('yuzu'),p=g.player;
  const ids=['bladeWave','bladeRing','bladeRain','bladeBreak','bladeDrain','bladeWeak','bladeEcho'];
  for(const id of ids)g.active.set(id,{level:1,wait:2});
  g.bondWaitUntil=30;p.swordWait=2;p.dashWait=1;
  assert(awakenSword(g));
  g.time=10.25;stepArts(g,.25);
  close(p.swordWait,1.5);close(p.swordReady,55);close(p.dashWait,1);
  for(const id of ids)close(g.active.get(id).wait,1.5);
  g.time=25.03;close(swordTick(g,.1),.17);
  g.time=26;stepArts(g,.25);
  close(p.swordWait,1.25);
  for(const id of ids)close(g.active.get(id).wait,1.25);
  g.world.dispose();
}
function swings(royal){
  const g=start('yuzu'),p=g.player,e=g.spawn('golem',80,0);
  e.hp=e.maxHp=100000;
  let count=0;g.hooks.cast=id=>{if(id==='citrus')count++;};
  if(royal)assert(awakenSword(g));
  for(let i=0;i<600;i++){
    g.time+=1/120;stepArts(g,1/120);
    if(i===0){
      assert.equal(p.swordPose.rate,royal?2:1);
      assert(swordMotion(p,g.time+.17).active);
      assert.equal(swordMotion(p,g.time+.2).active,!royal);
    }
  }
  g.world.dispose();return count;
}
const regular=swings(false),fast=swings(true);
assert(fast>=regular*1.8);
console.log('双天赋、七剑术、同帧击杀、冷却边界、五秒起手数',regular,fast);
