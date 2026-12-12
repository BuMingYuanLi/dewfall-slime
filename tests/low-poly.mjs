import assert from 'node:assert/strict';
import {buildModel,rasterize,modelTypes,palette} from '../src/engine/low-poly.js';
import {stages,biomes} from '../src/data/stages.js';
import {wildObstacles,obstaclePools} from '../src/data/wrecks.js';
import {treeStyles} from '../src/data/scenery.js';
import {blendAt} from '../src/engine/regions.js';
import {makeChunk,SIZE} from '../src/engine/terrain.js';

assert.deepEqual(Object.keys(palette).sort(),Object.keys(biomes).sort());
for(const type of Object.keys(wildObstacles))assert(modelTypes.includes(type),type);
for(const [land,pool] of Object.entries(obstaclePools)){
  for(const type of pool)if(wildObstacles[type]){
    assert(palette[land],land);
    assert(buildModel(type,type,land).every(face=>/^#[0-9a-f]{6}$/i.test(face.color)),land);
  }
}
let shapes=0;
for(const type of modelTypes){
  for(const skin of type==='pine'?treeStyles:[type]){
    const land=Object.keys(biomes).find(id=>biomes[id].props.includes(type)||obstaclePools[id].includes(type));
    const faces=buildModel(type,skin,land);
    assert(faces.length>8&&faces.length<280,type);
    for(const {points,color} of faces){
      assert.match(color,/^#[0-9a-f]{6}$/i);
      assert(points.length>=3&&points.flat().every(Number.isFinite));
    }
    const images=[.31,-.32].map(a=>rasterize(type,skin,land,a,96).data);
    assert.notDeepEqual(images[0],images[1],skin);
    for(const data of images){
      const filled=data.filter((v,i)=>i%4===3&&v>0).length;
      assert(filled>data.length*.025&&filled<data.length*.25,skin+' '+filled);
    }
    shapes++;
  }
}
assert.notDeepEqual(buildModel('pine','pine','marsh'),buildModel('pine','pine','ember'));
assert.equal(buildModel('tower','tower','city'),null);
const seen=new Set();
for(const stage of Object.values(stages)){
  for(let y=-15;y<15;y++)for(let x=-15;x<15;x++){
    const chunk=makeChunk(962,x,y,stage);
    for(const prop of chunk.props){
      if(!modelTypes.includes(prop.type))continue;
      assert(chunk.barriers.includes(prop.block));
      const w=blendAt(chunk.region,x,y,prop.x/SIZE-x,prop.y/SIZE-y);
      assert.equal(prop.land,w>.5?chunk.region.patch:chunk.region.base);
      seen.add(prop.type);
    }
  }
}
// 雾沼和余烬林隙只占少量混合区块，单独抽样每片地貌，避免把低概率当成缺失模型。
for(const [land,pool] of Object.entries(obstaclePools)){
  const fresh=new Set(pool.filter(type=>wildObstacles[type]));
  const stage={regions:[land],foreign:[]};
  for(let i=1;fresh.size&&i<=1200;i++){
    const chunk=makeChunk(17428,i,7,stage);
    for(const p of chunk.props){
      if(!fresh.has(p.type))continue;
      assert.equal(p.land,land);
      assert(chunk.barriers.includes(p.block));
      seen.add(p.type);fresh.delete(p.type);
    }
  }
  assert.equal(fresh.size,0,land);
}
assert.equal(seen.size,modelTypes.length);
console.log(shapes+' 种轮廓的几何、双向投影、地块取色和碰撞通过。');
