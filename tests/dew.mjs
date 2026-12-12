import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stepBounce,bounce} from '../src/engine/slime-motion.js';
import {monsterMotion} from '../src/engine/monster-motion.js';
import {monsterTypes} from '../src/data/monsters.js';
import {art,artUrl,weaponIcon,weaponModels} from '../src/data/art.js';
import {Sound} from '../src/ui/sound.js';
import {voices} from '../src/ui/voices.js';

const p={moving:true,dx:1,dy:0},sfx=[];
const game={bio:'forest',player:p,hooks:{sound:id=>sfx.push(id)}};
let apex=0;
for(let i=0;i<120;i++){
  stepBounce(game,1/60,218/60);
  const pose=bounce(p,i/60,false);
  apex=Math.max(apex,pose.height);
  assert(pose.shadow>0&&pose.shadow<=1);
}
assert(apex>8&&sfx.length===5);
p.moving=false;
for(let i=0;i<70;i++)stepBounce(game,1/60,0);
assert.equal(bounce(p,4,false).height,0);
for(const [type,profile] of Object.entries(monsterTypes)){
  for(const time of [0,profile.move.tell,profile.move.tell+profile.move.hit]){
    const m=monsterMotion({type,poseSeed:0,gait:34,age:2,moving:true,hurt:0,turn:0,monsterAction:{time}},0,false);
    for(const k of ['recoilX','recoilY','tilt','squash','height'])assert(Number.isFinite(m[k]),type);
  }
}
const mix=Object.create(Sound.prototype),calls=[];
Object.assign(mix,{scene:'forest',mode:'running',enabled:true,nextBird:0,track:'forest',ctx:{currentTime:5},landscape(){},play:name=>calls.push(name)});
const run={stageId:'forest',targets:[],status:'running',event:{intensity:0}};
mix.sync(run);
assert(mix.nextBird>=41&&mix.nextBird<=64);
for(const now of [73,140,220]){
  mix.ctx.currentTime=now;
  run.event={warned:now===73,active:now===140,intensity:now===220?.01:0};
  mix.sync(run);
}
run.event={intensity:0};mix.ctx.currentTime=242;mix.sync(run);
assert.deepEqual(calls,['bird']);
mix.ctx.currentTime=245;mix.sync(run);
assert.equal(calls.length,2);
for(const v of Object.values(voices))assert(!v.includes('bird'));
const paths=Object.keys(art).filter(id=>!id.startsWith('fx')&&id!=='lantern').map(artUrl);
for(const id of Object.keys(weaponModels))paths.push(weaponIcon(id));
for(const src of paths){
  const bytes=readFileSync(new URL(src));
  if(src.endsWith('.svg')){
    const svg=bytes.toString('utf8');
    assert.match(svg,/<svg\b[^>]*\bviewBox="0 0 [1-9]\d* [1-9]\d*"/,src);
    assert(svg.includes('</svg>'),src);
    continue;
  }
  assert(bytes.readUInt32BE(16)>0&&bytes.readUInt32BE(20)>0,src);
}
console.log('Sprite resources, bounce and landing, enemy poses, weather and bird timing passed.');

