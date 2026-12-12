import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Run} from '../src/engine/run.js';
import {hit,stepSkills} from '../src/engine/combat.js';
import {artUrl} from '../src/data/art.js';
import {stages} from '../src/data/stages.js';
import {actives} from '../src/data/skills.js';

const idle={x:0,y:0},right={x:1,y:0};
const create=(hero,weapon)=>new Run(stages.forest,{}, {sound(){},notice(){}},{hero,weapon});
const seen=new Set();
for(const [id,starter] of Object.entries({pearl:'gong',quartz:'snare',zest:'scythe',ink:'shard'})){
  const g=create(id);
  assert.ok(actives[starter]&&actives[starter].school!=='fusion');
  assert.ok(g.active.has(starter));
  const path=artUrl(g.player.art);
  assert.match(readFileSync(new URL(path),'utf8'),/<svg [^>]*viewBox="0 0 128 128"/);
  seen.add(path);
  g.world.dispose();
}
assert.equal(seen.size,4);
{
  const g=create('pearl'),near={x:160,y:0,kind:'xp',value:1},wall={...near,x:-160};
  g.world.barriers=[{left:-80,right:-60,top:-20,bottom:20}];
  g.world.addPickup(near);g.world.addPickup(wall);
  g.stepWorld([],.05);assert.equal(near.x,160);
  g.pressDash(right);g.stepWorld([],.05);
  assert(near.x<160);assert.equal(wall.x,-160);
  g.stepWorld([],1);
  const late={...wall,x:180};g.world.addPickup(late);
  g.stepWorld([],.05);assert.equal(late.x,180);
  g.world.dispose();
}
{
  const g=create('quartz'),p=g.player;
  g.stepPlayer(1,idle);g.stepPlayer(.1,right);g.stepPlayer(1,idle);
  assert(!p.shell);
  g.stepPlayer(.5,idle);g.stepPlayer(.1,right);assert(p.shell);
  g.passive.set('ward',1);g.hurt(20);assert(p.shell);assert.equal(p.hp,p.maxHp);
  g.stepPlayer(.8,right);g.hurt(20);assert(!p.shell);assert.equal(p.hp,p.maxHp-10);
  g.stepPlayer(.8,right);g.hurt(20);assert.equal(p.hp,p.maxHp-30);
  g.world.dispose();
}
{
  const g=create('zest','bolt'),s=g.active.get('bolt');
  s.wait=3;s.deployWait=3;
  g.pressDash(right);stepSkills(g,.5);
  assert(Math.abs(s.wait-2.3)<1e-8);
  g.pressDash(right); // 仍在冷却，不能刷新蓄电。
  stepSkills(g,.5);
  assert(Math.abs(s.wait-1.64)<1e-8);
  assert.equal(s.wait,s.deployWait);
  g.world.dispose();
}
{
  const g=create('ink'),e={x:179,y:0,hp:200,maxHp:200};
  hit(g,e,20,{x:490,y:0},'shard');assert.equal(e.hp,180);
  e.x=180;hit(g,e,20,{x:175,y:0},'shard');assert.equal(e.hp,155);
  hit(g,e,20,g.player,'bomb');assert.equal(e.hp,135);
  hit(g,e,20,g.player,'trait');assert.equal(e.hp,115);
  g.world.dispose();
}
console.log('新角色的立绘、起始武器、吸取范围、晶壳、冷却与远距离增伤通过。');
