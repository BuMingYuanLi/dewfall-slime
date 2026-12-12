import {drawMobDetails} from '../src/engine/mob-details.js';
import {sheetTrack} from '../src/engine/boss-frames.js';
import {colors} from '../src/data/frontier-enemies.js';
import assert from 'node:assert/strict';
import {stages,enemies} from '../src/data/stages.js';
import {frontierBosses,frontierMobs} from '../src/data/frontier-enemies.js';
import {monsterTypes} from '../src/data/monsters.js';
import {awakenedArt} from '../src/data/art.js';
import {intel,nextMode} from '../src/engine/encounters.js';
import {stepMonster} from '../src/engine/monsters.js';
import {monsterMotion} from '../src/engine/monster-motion.js';

const decks=new Set(),bosses=new Set(),mobs=new Set();
for(const stage of [stages.reef,stages.frost,stages.forge,stages.grove]){
  assert.equal(stage.bosses.length,4);
  assert.equal(stage.mobs.length,3);
  for(const type of [...stage.bosses,stage.finalBoss]){
    const def=enemies[type],m=intel(type),deck=m.base+' / '+m.awakened;
    bosses.add(type);
    assert.equal(def.art,frontierBosses[type].model);
    assert.equal(awakenedArt(type),awakenedArt(def.art));
    assert.equal(def.pattern==='cycle',type===stage.finalBoss);
    assert(stage.mobs.includes(m.minion));
    assert(!decks.has(deck),type);
    decks.add(deck);
    for(const enraged of [false,true]){
      const e={type,tactic:0,enraged},skills=(enraged?m.awakened:m.base).split(' ');
      assert.deepEqual(skills.map(()=>nextMode(e)),skills);
      assert.equal(nextMode(e),skills[0]);
    }
  }
  for(const type of stage.mobs){
    mobs.add(type);
    const e={...enemies[type],type,x:0,y:0,hurt:0,turn:0,gait:0,poseSeed:0,age:1,attackWait:0};
    const {move}=monsterTypes[type];
    let hits=0;
    const g={player:{x:32,y:0},shots:[],minionShots:0,fx:[],hurt:()=>hits++};
    const tick=dt=>stepMonster(g,e,dt,[],10,e.speed,32);
    tick(.01);
    assert(e.monsterAction,type);
    tick(move.tell-.01);
    assert.equal(hits+g.shots.length,0,type);
    assert.equal(monsterMotion(e,0,false).state,'charge');
    tick(move.hit+.02);
    assert.equal(hits+g.shots.length,1,type);
    tick(move.recover+.01);
    assert.equal(e.monsterAction,null);
    assert.equal(e.attackWait,move.cooldown);
    assert.notEqual(move,monsterTypes[e.model].move);
  }
}
assert.deepEqual(bosses,new Set(Object.keys(frontierBosses)));
assert.deepEqual(mobs,new Set(Object.keys(frontierMobs)));
console.log('新增首领两阶段轮转、模板映射及小怪前摇、命中与收势通过。');

// 平衡调整后的实战值。画稿替换不能影响攻击、碰撞、悬浮与掉落。
for(const [id,size,hp,speed,damage,float,skill] of [
  ['reefSpire',113,438,41,22.88,false,'fan'],['frostEye',112,381,52,21.84,true,'twin']
]){
  const d=enemies[id];
  assert.deepEqual([d.size,d.hp,d.speed,d.damage,!!d.float,d.pattern,d.xp],[size,hp,speed,damage,float,'fan',undefined]);
  for(const phase of ['wind','strike','recover'])assert.equal(sheetTrack(id,skill+'-'+phase),'laser-'+phase);
}
for(const def of [...Object.values(frontierMobs),...Object.values(frontierBosses)])assert(colors[def.palette]);
for(const [type,profile] of Object.entries(monsterTypes)){
  const snap=(moving,time)=>{
    const points=[];
    const ctx=new Proxy({},{get:(_,key)=>(...args)=>{
      if(['moveTo','lineTo','arc'].includes(key))points.push(...args);
    }});
    const e={type,age:1,moving,gait:profile.stride/4,poseSeed:0,monsterAction:time?{time}:null};
    drawMobDetails({ctx,zoom:1,motion:{matches:false}},e,0,0,48,1,false,1);
    assert(points.length&&points.every(Number.isFinite),type);
    return points;
  };
  assert.notDeepEqual(snap(true),snap(false),type+' 行走');
  assert.notDeepEqual(snap(false,profile.move.tell),snap(false),type+' 前摇');
}
