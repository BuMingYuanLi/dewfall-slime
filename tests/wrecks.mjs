import assert from 'node:assert/strict';
import {makeChunk,SIZE} from '../src/engine/terrain.js';
import {blendAt} from '../src/engine/regions.js';
import {stages,biomes} from '../src/data/stages.js';
import {obstaclePools,wreckPools,vehicles,wildObstacles,largeObstacles,wreckSpacing} from '../src/data/wrecks.js';
import {heroes} from '../src/data/heroes.js';
import {Run} from '../src/engine/run.js';
const seen=new Set();
for(const land of Object.keys(biomes)){
  const pool=obstaclePools[land];
  assert(pool?.length,land);
  const cars=['city','ruins','moon'].includes(land);
  assert.deepEqual(wreckPools[land],cars?pool:[]);
  for(const type of pool){
    assert(cars?vehicles[type]:wildObstacles[type],land+' '+type);
    if(cars)assert.equal(['wreckRover','wreckBuggy'].includes(type),land==='moon');
  }
}
for(const [id,stage] of Object.entries(stages)){
  const placed=[],counts={};
  for(let y=-40;y<40;y++)for(let x=-40;x<40;x++){
    const chunk=makeChunk(7635,x,y,stage);
    const items=chunk.props.filter(p=>largeObstacles[p.type]);
    assert(items.length<=1);
    if(!items.length)continue;
    const c=items[0],u=c.x/SIZE-x,v=c.y/SIZE-y;
    const region=chunk.region,land=blendAt(region,x,y,u,v)>.5?region.patch:region.base;
    assert(obstaclePools[land].includes(c.type));
    assert.equal(c.land,land);
    const [width,depth]=largeObstacles[c.type];
    assert(Math.abs(c.block.right-c.block.left-width*c.scale*.88)<1e-7);
    assert(Math.abs(c.y-c.block.top-width*c.scale*depth)<1e-7);
    assert(chunk.barriers.includes(c.block)&&!chunk.room);
    assert(!placed.some(p=>Math.hypot(c.x-p.x,c.y-p.y)<wreckSpacing));
    assert.deepEqual(makeChunk(7635,x,y,stage).props.find(p=>largeObstacles[p.type]),c);
    seen.add(c.type);placed.push(c);counts[c.type]=(counts[c.type]||0)+1;
  }
  console.log(id,placed.length+'/6400',counts);
  assert(placed.length>(id==='city'?600:40)&&placed.length<(id==='city'?1600:340));
}
assert.equal(seen.size,Object.keys(largeObstacles).length);
for(const hero of Object.keys(heroes)){
  let reward;
  const g=new Run(stages.forest,{}, {sound(){},notice(){},finish(won,game,n){reward=n;}},{hero});
  const p=g.player;p.hp=p.maxHp-6;
  for(let i=1;i<=36;i++){
    g.kill({x:50,y:0,size:30,xp:1});
    if(hero==='moss')assert.equal(p.hp,Math.min(p.maxHp,p.maxHp-6+4*Math.floor(i/12)));
  }
  g.kill({x:50,y:0,size:100,boss:true,type:g.stage.finalBoss});
  g.finish(true);assert.equal(reward,4+12+30,hero);g.world.dispose();
}
console.log('大型障碍间距、车辆与自然地貌匹配、碰撞、角色林种一致性与苔芽恢复通过。');
