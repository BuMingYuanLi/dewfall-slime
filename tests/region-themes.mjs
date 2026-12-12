import assert from 'node:assert/strict';
import {stages,biomes} from '../src/data/stages.js';
import {fieldTypes,byLand} from '../src/data/fields.js';
import {houseStyles} from '../src/data/scenery.js';
import {surfaces,details} from '../src/data/landscape.js';
import {obstaclePools} from '../src/data/wrecks.js';
import {palette} from '../src/engine/low-poly.js';
import {regionForChunk} from '../src/engine/regions.js';
import {random} from '../src/engine/terrain.js';

const layouts={
  forest:['forest','marsh','ember'],desert:['desert','oasis'],city:['city','ruins'],moon:['moon'],
  reef:['reef','tidepool'],frost:['frost','rime'],forge:['forge','slag'],grove:['grove','forest','marsh']
};
for(const [name,allowed] of Object.entries(layouts)){
  const stage=stages[name];
  assert.deepEqual(stage.foreign,[]);
  assert.deepEqual(stage.regions,allowed);
  for(const id of allowed){
    assert(biomes[id]&&palette[id]&&houseStyles[id]?.length&&obstaclePools[id]?.length,id);
    assert(fieldTypes[byLand[id]],id);
    assert(surfaces[id].decor.every(k=>details[k]>0),id);
  }
  // 采样每个分区中央，正负世界坐标都要覆盖到本章次地貌。
  const found=new Set();
  for(let x=-12;x<12;x++)for(let y=-12;y<12;y++){
    const {base,patch}=regionForChunk(1127,10*x+5,10*y+5,stage,random);
    assert.equal(base,name);
    if(patch)found.add(patch);
  }
  assert.deepEqual(found,new Set(allowed.slice(1)));
}
for(const [id,host,kind] of [['tidepool','reef','current'],['rime','frost','mirror'],['slag','forge','bellows']]){
  assert.equal(surfaces[id].theme,host);
  assert.equal(surfaces[id].file,surfaces[host].file);
  assert.notEqual(surfaces[id].tint,surfaces[host].tint);
  assert.deepEqual(houseStyles[id],houseStyles[host]);
  assert.deepEqual(obstaclePools[id],obstaclePools[host]);
  assert.equal(byLand[id],kind);
}
assert.equal(byLand.ember,'roots');
console.log('八章主副地貌、交互地标、旅舍和大型障碍归属检查通过。');
