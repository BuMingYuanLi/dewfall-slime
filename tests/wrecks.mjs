import assert from 'node:assert/strict';
import {makeChunk,SIZE} from '../src/engine/terrain.js';
import {blendAt} from '../src/engine/regions.js';
import {stages} from '../src/data/stages.js';
import {wreckPools,vehicles,wreckSpacing} from '../src/data/wrecks.js';
import {heroes} from '../src/data/heroes.js';
import {Run} from '../src/engine/run.js';
const seen=new Set();
for(const [id,stage] of Object.entries(stages)){
  const placed=[],counts={};
  for(let y=-40;y<40;y++)for(let x=-40;x<40;x++){
    const chunk=makeChunk(7635,x,y,stage);
    const cars=chunk.props.filter(p=>vehicles[p.type]);
    assert(cars.length<=1);
    if(!cars.length)continue;
    const c=cars[0],u=c.x/SIZE-x,v=c.y/SIZE-y;
    const region=chunk.region,land=blendAt(region,x,y,u,v)>.5?region.patch:region.base;
    assert(wreckPools[land].includes(c.type));
    assert(chunk.barriers.includes(c.block)&&!chunk.room);
    assert(!placed.some(p=>Math.hypot(c.x-p.x,c.y-p.y)<wreckSpacing));
    assert.deepEqual(makeChunk(7635,x,y,stage).props.find(p=>vehicles[p.type]),c);
    seen.add(c.type);placed.push(c);counts[c.type]=(counts[c.type]||0)+1;
  }
  console.log(id,placed.length+'/6400',counts);
  assert(placed.length>(id==='city'?600:40)&&placed.length<(id==='city'?1600:340));
}
assert.equal(seen.size,Object.keys(vehicles).length);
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
console.log('车辆间距、环境匹配、碰撞、角色林种一致性与苔芽恢复通过。');
