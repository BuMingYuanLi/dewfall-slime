import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Run} from '../src/engine/run.js';
import {stages,biomes} from '../src/data/stages.js';
import {arenaLands} from '../src/engine/arena-art.js';
import {artUrl,url} from '../src/data/art.js';
import {surfaces} from '../src/data/landscape.js';
import {beginDuel,endDuel} from '../src/engine/duel.js';
import {hazards} from '../src/engine/encounters.js';
import {frontierLabel} from '../src/engine/frontiers.js';
import {resolvePortal} from '../src/engine/expeditions.js';

const idle={x:0,y:0};
const create=id=>{
  const g=new Run(stages[id],{},{notice(){},sound(){},finish(){}},{endless:true});
  g.stageId=g.startStageId=id;
  g.world.barriers=[];
  g.clock=g.event.next;g.stepEvent(.02);
  assert(g.event.active);g.event.intensity=1;
  return g;
};
assert.equal(Object.keys(stages).length,8);
assert.equal(new Set(Object.values(stages).map(s=>s.event.kind)).size,8);
for(const [id,stage] of Object.entries(stages)){
  assert(existsSync(new URL(url('cover/'+stage.cover))),id);
  for(const art of [...(arenaLands.includes(id)?[id+'Box']:['floor_'+id,'rail_'+id]),...biomes[id].props])assert(existsSync(new URL(artUrl(art))),art);
  assert(existsSync(new URL(url('world/ground/'+(surfaces[id].file||id)+'.webp'))),id);
}
{
  const g=create('reef'),p=g.player;
  g.stepPlayer(.1,idle);assert(p.x>10);assert.match(frontierLabel(g),/→/);
  p.y=-176;g.stepPlayer(.1,idle);assert(Math.abs(p.x)<1e-6);assert.match(frontierLabel(g),/←/);
  const walker=g.spawn('reefCrab',0,0),flyer=g.spawn('reefJelly',0,0);
  walker.float=false;flyer.float=true;g.stepEvent(.1);
  assert(walker.x>10);assert.equal(flyer.x,0);
  p.dashWait=0;g.stepPlayer(.02,{x:0,y:1,dash:true});assert(Math.abs(p.x)<1e-6);
  g.world.dispose();
}
{
  const g=create('frost'),p=g.player;
  for(let i=0;i<50;i++)g.stepPlayer(.02,{x:1,y:0});
  const x=p.x;g.stepPlayer(.02,idle);assert(p.x>x+4);
  const mob=g.spawn('frostHound',p.x,p.y);
  g.stepPlayer(.02,{x:-1,y:0,dash:true});g.stepEvent(.02);
  assert(p.x<x&&mob.slowPower===.6);
  g.clock+=3;g.stepEvent(.02);assert.equal(g.event.patches.length,0);
  g.world.dispose();
}
{
  const g=create('forge'),p=g.player,m=g.spawn('forgeDrone',0,0),far=g.spawn('forgeSpark',120,0);
  assert.equal(g.zones.length,1);hazards(g,1.2);assert.equal(m.hp,m.maxHp);
  hazards(g,.06);assert.equal(p.hp,p.maxHp-15);assert(Math.abs(m.hp-(1-.65*.98)*m.maxHp)<1e-6);
  assert.equal(far.hp,far.maxHp);assert.equal(g.damageLog.snapshot(5).total,0);
  g.clock+=2.3;g.stepEvent(.02);p.x=200;hazards(g,1.3);
  assert(m.dead);assert.equal(g.kills,1);assert.equal(p.hp,p.maxHp-15);g.world.dispose();
}
{
  const g=create('grove'),p=g.player;
  p.hp-=20;p.dashWait=2;
  assert.equal(g.event.flowers.length,3);
  for(const o of [...g.event.flowers]){Object.assign(p,o);g.stepEvent(.02);}
  g.stepEvent(.02);assert.equal(g.xp,9);assert.equal(p.hp,p.maxHp-8);
  assert.equal(p.dashWait,0);assert.equal(p.tailwind,8);assert.equal(frontierLabel(g),' 3/3');
  g.clock=g.event.end;g.stepEvent(.05);assert(!g.event.active&&!g.event.flowers);
  g.clock=g.event.next;g.stepEvent(.05);assert.equal(g.event.flowers.length,3);
  g.world.dispose();
}
for(const id of ['reef','frost','forge','grove']){
  const g=create(id);
  beginDuel(g);assert(!g.event.active&&!g.event.flowers&&!g.zones.length);
  endDuel(g);assert(g.event.next>g.clock);
  const to=id==='grove'?'reef':'grove';
  g.portal={kind:'travel',key:'room',to};g.status='portal';resolvePortal(g,true);
  assert.equal(g.stage,stages[to]);assert.equal(g.startStageId,id);
  assert(!g.event.active&&!g.zones.length);g.world.dispose();
}

// 用永不返回的工作线程模拟网络慢、首次着色耗时的情况。
const originalWorker=globalThis.Worker;
try{
  globalThis.Worker=class{postMessage(){} terminate(){}};
  for(const [width,height] of [[1310,980],[2250,1330],[858,610]]){
    const g=create('grove'),w=g.world;
    w.stream(0,0,width,height);
    const radiusX=Math.ceil(width/920),radiusY=Math.ceil(height/920);
    for(let x=-radiusX;x<radiusX;x++)for(let y=-radiusY;y<radiusY;y++)
      assert(w.chunks.has(x+','+y),'首帧缺失区块 '+x+','+y);
    assert(w.pending.size>0);w.dispose();
  }
}finally{
  if(originalWorker)globalThis.Worker=originalWorker;
  else delete globalThis.Worker;
}
console.log('八章资源、潮流、滑行、炉火、采花、决斗、跨图状态与首帧加载通过。');
