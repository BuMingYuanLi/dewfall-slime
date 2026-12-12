import {sheetTrack} from '../src/engine/boss-frames.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Run} from '../src/engine/run.js';
import {stages,enemies} from '../src/data/stages.js';
import {makeChunk,CHEST_CHANCE,HOUSE_CHANCE} from '../src/engine/terrain.js';
import {blockedBy} from '../src/engine/barriers.js';
import {stepDuel} from '../src/engine/duel.js';
import {intel} from '../src/engine/encounters.js';
const noop=()=>{},hooks={notice:noop,finish:noop,choice:noop,sound:noop};
assert.equal(CHEST_CHANCE,.012);assert.equal(HOUSE_CHANCE,.004);
let total=0;
for(const stage of Object.values(stages)){
  for(const id of [...stage.bosses,stage.finalBoss]){
    const m=intel(id),skills=new Set((m.base+' '+m.awakened).split(' '));
    const tracks=['idle','move','hurt','spawn','rage','turn','defeat',...[...skills].flatMap(k=>['wind','strike','recover'].map(t=>k+'-'+t))];
    for(const track of tracks){
      const img=readFileSync(new URL('../assets/actors/frames/'+enemies[id].art+'/'+sheetTrack(id,track)+'.webp',import.meta.url));
      assert.equal(img.toString('ascii',12,16),'VP8X');
      assert.equal(img.readUIntLE(24,3)+1,464*5);assert.equal(img.readUIntLE(27,3)+1,464);
      total++;
    }
  }
  const sizes=new Set();
  for(let i=1;i<=5000;i++){
    if(i<=100){const origin=makeChunk(i,0,0,stage);assert(!origin.item&&!origin.room);}
    const c=makeChunk(980,i,-4,stage);
    if(c.room){assert(!c.item);sizes.add(c.room.layout);}
  }
  assert(sizes.size>5);
  const g=new Run(stage,{},hooks),w=g.world;
  w.stream(0,0,1400,1200);
  g.spawn(stage.mobs[0],130,20);
  g.clock=g.nextBoss;g.stepDirector(4.61,400);assert.equal(w.barriers.length,4);
  assert.equal(g.targets.length,1);
  const b=g.targets[0];assert(b.boss);assert.equal(b.hp,6*Math.round(enemies[b.type].hp*1.83*1.45*1.22));
  for(const [x,y] of [[600,0],[-600,0],[0,500],[0,-500]])assert(blockedBy(g.player,{x,y},w.barriers));
  w.put(makeChunk(w.seed,0,0,stage));w.stream(0,0,1400,1200);
  for(const c of w.active)for(const wall of c.barriers)assert(wall.left>=560||wall.right<=-560||wall.top>=480||wall.bottom<=-480);
  g.spawnWait=-1;g.stepDirector(1,400);assert.equal(g.targets.length,1);
  stepDuel(g,1.3);assert(!g.duel.debris.length);
  g.kill(b);assert(!w.duelWalls);stepDuel(g,1);assert(!g.duel);w.dispose();
}
console.log(total+' five-frame sheets and all eight duel arenas passed.');
