import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {stages} from '../src/data/stages.js';
import {makeChunk,SIZE} from '../src/engine/terrain.js';
import {blendAt} from '../src/engine/regions.js';
import {stepFields,fieldStatus} from '../src/engine/fields.js';
import {byLand,fieldTypes} from '../src/data/fields.js';
import {blockedBy} from '../src/engine/barriers.js';
import {stepSkills} from '../src/engine/combat.js';
import {beginDuel,endDuel} from '../src/engine/duel.js';
import {resolvePortal} from '../src/engine/expeditions.js';

const idle={x:0,y:0},right={x:1,y:0},left={x:-1,y:0};
const setup=(kind,enabled=true)=>{
  const g=new Run(stages.forest,{},{sound(){},notice(){},choice(){},finish(){}},{terrain:enabled,endless:true});
  g.world.barriers=[];g.player.hp=100;
  const f={x:0,y:0,r:68,kind,angle:0};
  const step=(input=idle,dt=.02)=>stepFields(g,[{key:'0,0',feature:f}],dt,input);
  return {g,f,p:g.player,step};
};
const projectile=(x,vx=0)=>({hostile:true,minion:true,damage:11,x,y:0,vx,vy:0,r:5,life:2});
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);
const found=new Set();
for(const stage of Object.values(stages)){
  let count=0;const occupied=new Set();
  for(let i=0;i<1800;i++){
    const x=i%60-30,y=Math.floor(i/60)-15,c=makeChunk(284,x,y,stage),f=c.feature;
    if(!f)continue;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)assert(!occupied.has([x+dx,y+dy].join(',')));
    occupied.add([x,y].join(','));
    count++;found.add(f.kind);
    assert.deepEqual(makeChunk(284,x,y,stage).feature,f);
    assert(!c.room&&!c.item);
    assert(!blockedBy(f,f,c.barriers,f.r+13));
    const w=blendAt(c.region,x,y,f.x/SIZE-x,f.y/SIZE-y);
    assert.equal(f.kind,byLand[w>.5?c.region.patch:c.region.base]);
  }
  assert(count>85&&count<200,stage.name+' '+count);
}
assert.deepEqual([...found].sort(),Object.keys(fieldTypes).sort());
{
  const {g,step}=setup('roots');
  const land=g.spawn('mushroom',40,0),air=g.spawn('wisp',40,0),boss=g.spawn('scarlet',50,0,true);
  step();assert(land.rootUntil>0&&!air.rootUntil&&!boss.rootUntil);
  g.stepEnemies(.1);close(land.x,40);
  g.clock=2;step();g.stepEnemies(.1);assert(land.x<40);
  g.world.dispose();
}
{
  const {g,p,step}=setup('mirage');
  const m=g.spawn('mushroom',100,0);m.attackWait=99;
  step();p.x=200;g.stepEnemies(.1);assert(m.x<100);
  const x=m.x;g.clock=4;step();g.stepEnemies(.1);assert(m.x>x);
  g.world.dispose();
}
{
  const {g,p,step}=setup('relay');step();g.active.clear();
  p.x=110;g.shots=[projectile(-120,2500)];stepSkills(g,.1);
  assert(!g.shots.length);close(p.hp,100);
  // 玩家在闸门前面，不能隔着自己拦弹。
  p.x=-100;g.shots=[projectile(-140,2600)];stepSkills(g,.1);close(p.hp,89);
  g.world.dispose();
}
{
  const {g,step}=setup('gravity');
  const m=g.spawn('mushroom',140,0),b=g.spawn('scarlet',140,0,true);
  const behind=g.spawn('mushroom',-140,0);
  g.world.barriers=[{left:-70,right:-60,top:-50,bottom:50}];step();
  assert(m.x<140);close(b.x,140);close(behind.x,-140);
  g.world.dispose();
}
{
  const {g,p,step}=setup('current');
  step(left);step(idle);assert.equal(g.terrainUses,0);
  step({x:.03,y:0});step({x:.12,y:.35});assert.equal(g.terrainUses,0);
  step({x:.35,y:0});assert(p.x>0&&!p.invuln);
  const x=p.x;step(left);close(p.x,x);assert(!g.draft);
  step(idle);g.clock=13;step(right);assert.equal(g.terrainUses,1);
  p.x=-100;step();p.x=0;g.world.barriers=[{left:35,right:48,top:-58,bottom:54}];
  step(right,.2);assert(p.x>0&&p.x<=22);assert.equal(g.terrainUses,2);
  g.world.dispose();
}
{
  const {g,step}=setup('mirror');
  const near=g.spawn('mushroom',40,0),far=g.spawn('mushroom',200,0);
  near.monsterAction={time:.2};
  g.shots=[projectile(80),projectile(190),{...projectile(30),hostile:false}];
  step();g.stepEnemies(.2);
  assert(!near.monsterAction&&near.freezeUntil>0&&!far.freezeUntil);
  close(near.x,40);assert.equal(g.shots.length,2);
  g.world.dispose();
}
{
  const {g,step}=setup('bellows');const skill=g.active.get('bolt');
  skill.wait=5;step();stepSkills(g,1);close(skill.wait,3.85);
  g.clock=5;step();stepSkills(g,1);close(skill.wait,2.85);
  g.world.dispose();
}
{
  const {g,p,step}=setup('nectar');
  const xp={x:150,y:0,kind:'xp',value:1};
  g.world.addPickup(xp);step();g.stepWorld([],.05);assert(xp.x<150);close(p.hp,103);
  p.x=120;step();p.x=0;step();close(p.hp,103);
  g.clock=31;step();close(p.hp,103);
  p.x=120;step();p.x=0;step();close(p.hp,106);
  assert.equal(g.terrainUses,2);g.world.dispose();
}
for(const kind of Object.keys(fieldTypes)){
  const {g,step}=setup(kind);
  g.clock=98;step(right);assert.equal(g.terrainUses,1);
  assert(fieldStatus(g).includes(fieldTypes[kind].name));
  beginDuel(g);step(right);
  assert.equal(g.fields.get('0,0').until,98);
  assert(!g.lure&&!g.draft&&!g.heatUntil&&!g.dewUntil&&!g.shields.length&&!fieldStatus(g));
  endDuel(g);step(right);assert.equal(g.terrainUses,1);
  g.portal={kind:'travel',key:'room',to:'city'};g.status='portal';resolvePortal(g,true);
  assert(!g.fields.size&&!g.fieldHint);g.world.dispose();
  const off=setup(kind,false);off.step(right);assert(!off.g.terrainUses);off.g.world.dispose();
}
console.log('地标落点、八项互动、冷却、防穿墙、敌弹先后、单挑与跨图清理通过。');
