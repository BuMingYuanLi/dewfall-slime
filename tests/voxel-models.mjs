import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {voxelSurface,usingVoxels,switchModels} from '../src/engine/voxel-core.js';
import {buildVoxelBoss} from '../src/engine/voxel-boss.js';
import {dollModel} from '../src/engine/voxel-doll.js';
import {swordMotion} from '../src/engine/royal-slash.js';
import {stages} from '../src/data/stages.js';

const ids=[...Object.values(stages).flatMap(s=>s.bosses.concat(s.finalBoss)),'palace'];
const n=168,v=voxelSurface(n,n,n/48,n*.813);
let bytes;
const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:img=>{bytes=img.data;}};
function digest(view){
  view.finish(ctx);
  return createHash('sha256').update(bytes).digest('hex');
}
const unique=new Set();
for(const id of ids){
  const frames=new Set();
  for(let i=0;i<5;i++){
    const pose={t:i*.31,walk:i===1?.85:0,load:+(i===2),hit:+(i===3),breath:0,
      angry:i===3,stun:+(i===4),mode:i<2?'idle':'slam'};
    v.begin(.23+.22*pose.load-.25*pose.hit,.21);
    let count=0;
    const valid={joint:v.joint,box(x,y,z,w,h,d,color){
      assert([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0,id);
      assert(/^#[a-f0-9]{6}$/i.test(color),id+' '+color);
      count++;v.box(x,y,z,w,h,d,color);
    }};
    assert(buildVoxelBoss(valid,id,pose),id);assert(count>30,id);
    const signature=digest(v);
    for(let j=0;j<n;j++)for(const k of [j,(n-1)*n+j,j*n,j*n+n-1])assert.equal(bytes[k*4+3],0,id+' cropped '+i);
    if(!i)unique.add(signature);
    frames.add(signature);
  }
  assert(frames.size>=3,id+' motion');
}
assert.equal(unique.size,ids.length);
assert(!buildVoxelBoss(v,'unregistered',{}));
const hero=voxelSurface(240,192,2,146),cuts=new Set();
for(const active of [false,true])for(const kind of [0,1,2,3]){
  const m=swordMotion({swordStep:kind+1,swordPose:{start:1,kind,angle:.1,reach:126}},1.11);
  hero.begin(0,.085);
  dollModel(hero,m,{active,blink:false,walk:0,dash:0,bob:m.dip,shift:m.shiftX,wind:0,breath:0});
  cuts.add(digest(hero));
}
assert(cuts.size>=6);
const enabled=usingVoxels();assert.notEqual(switchModels(),enabled);assert.equal(switchModels(),enabled);
const nearFirst=order=>{
  v.begin();
  for(const z of order)v.box(0,14,z,14,12,2,z>0?'#e62862':'#247def');
  return digest(v);
};
assert.equal(nearFirst([-3,3]),nearFirst([3,-3]));
console.log('PASS voxel models',ids.length,'bosses /',cuts.size,'sword poses, clipping, depth and fallback');
