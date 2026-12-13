import {voxelSurface,usingVoxels} from './voxel-core.js';
import {groveModel} from './voxel-grove.js';
import {tideModel} from './voxel-tide.js';
import {cityModel} from './voxel-city.js';

const models=new Map();
for(const [make,ids] of [
  [groveModel,'scarlet hollow dusk bramble ancient groveCap groveStag groveWing groveOak groveHeart frostGiant frostWolf frostMoth frostEye frostKing'],
  [tideModel,'duneScorpion sunWarden mirageKing sandOracle sphinx reefClaw reefRay reefOracle reefSpire reefQueen'],
  [cityModel,'overseer streetCrusher runner coil sentinel amethyst orbit luna eclipse selene palace forgeHammer forgeCart forgeCoil forgeWarden forgeCore']
])for(const id of ids.split(' '))models.set(id,make);

export function buildVoxelBoss(v,id,p){
  const make=models.get(id);
  if(!make)return false;
  // 肩先向后蓄力，再向前俯冲；失衡时整体低头，但脚底仍落在碰撞点。
  v.joint(0,0,0,.085*p.hit-.052*p.load+.14*p.stun,0,.017*p.walk,()=>make(v,id,p));
  return true;
}

// 同屏首领共用一个工作面。保留最近两张成图，供前后景分层和死亡过渡复用。
const surfaces=new Map();
export function bossFrame(e,a,calm,density,stun){
  if(!usingVoxels()||!globalThis.document?.createElement)return null;
  const id=e.guardian?'palace':e.type;
  if(!models.has(id))return null;
  const low=(globalThis.navigator?.deviceMemory||8)<=4||density<.63;
  const n=low?168:240;
  let cache=surfaces.get(n);
  if(!cache){
    cache={v:voxelSurface(n,n,n/48,n*.813),recent:[]};
    surfaces.set(n,cache);
  }
  const tick=low?Math.floor(a.time*12):Math.floor(a.time*24);
  const key=[id,tick,calm,a.mode,a.rage,a.hurt,Math.round(stun*8),Math.round(a.hit*9),Math.round(a.wind*9)].join('/');
  let item=cache.recent.find(entry=>entry.key===key);
  if(item)return item.canvas;
  if(cache.recent.length<2){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
    const ctx=canvas.getContext?.('2d');
    if(!ctx?.createImageData||!ctx.putImageData)return null;
    item={canvas,ctx};
  }else item=cache.recent.shift();
  const damp=calm?.32:1,turn=calm?.16:.23+a.wind*.22-a.hit*.25+a.stride*.069;
  const p={t:calm?0:a.time,walk:calm?0:a.stride,load:a.wind*damp,hit:a.hit*damp,stun,
    breath:a.breath,angry:!!a.rage,mode:a.mode};
  cache.v.begin(turn,.21,a.hurt?.075:0);
  buildVoxelBoss(cache.v,id,p);cache.v.finish(item.ctx);item.key=key;
  cache.recent.push(item);
  return item.canvas;
}
