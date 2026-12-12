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
