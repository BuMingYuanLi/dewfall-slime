import assert from 'node:assert/strict';
import {stages,enemies} from '../src/data/stages.js';
import {makeChunk} from '../src/engine/terrain.js';
import {blendAt} from '../src/engine/regions.js';
import {motion} from '../src/engine/boss-motion.js';
import {bossMoves} from '../src/data/boss-actions.js';

for(const [id,stage] of Object.entries(stages)){
  let decor=0,blocks=0,edges=0;
  const at=(x,y)=>makeChunk(372,x,y,stage);
  assert.deepEqual(at(-1,0),at(-1,0));
  let prev=[];
  for(let y=-30;y<30;y++){
    let row=[];
    for(let x=-30;x<30;x++){
      const c=at(x,y),i=x+30;
      if(c.room){assert.equal(c.barriers.length,5);assert.equal(c.props.length,0);}
      else assert.deepEqual(c.barriers,c.props.map(p=>p.block).filter(Boolean));
      assert.ok(c.decor.every(d=>!d.block&&d.width>0));
      // 密度按建筑数量统计，五段墙的碰撞已在上面单独断言。
      blocks+=c.room?1:c.barriers.length;decor+=c.decor.length;
      for(const [other,left] of [[row[i-1],true],[prev[i],false]]){
        if(!other)continue;
        for(let j=0;j<=12;j++){
          const t=j/12;
          const a=blendAt(c.region,x,y,left?0:t,left?t:0);
          const b=blendAt(other.region,other.cx,other.cy,left?1:t,left?t:1);
          assert.ok(Math.abs(a-b)<1e-8);
          if(a>0){assert.equal(c.region.patch,other.region.patch);edges++;}
        }
      }
      row.push(c);
    }
    prev=row;
  }
  assert.ok((id==='moon'?edges===0:edges>0)&&decor>blocks*4&&blocks<({forest:4000,city:3700,moon:6000,desert:8500,reef:6500,frost:7400,forge:7400,grove:6500})[id]);
  console.log(id,{blocks,decor,edges});
}
for(const {art,pattern} of Object.values(enemies)){
  if(!pattern)continue;
  for(const mode of pattern==='cycle'?Object.keys(bossMoves):[pattern]){
    const m=bossMoves[mode],impact=m.windup+m.strike;
    const sample=t=>motion(art,{mode},t);
    assert.equal(sample(m.windup).load,1);
    assert.ok(sample(impact).hit>.99);
    assert.ok(Math.abs(sample(impact+m.recover).squash)<1e-8);
    if(mode==='charge'){
      assert.equal(sample(impact+.4).hit,1);
      assert.ok(motion(art,{mode,stopTime:impact+.05},impact+.4).hit<.7);
    }
  }
}
