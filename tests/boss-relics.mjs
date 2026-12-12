import assert from 'node:assert/strict';
import {enemies,stages} from '../src/data/stages.js';
import {Run} from '../src/engine/run.js';
import {bossRelics,grantRelic,relicList,triggerRelics} from '../src/engine/boss-relics.js';

const ids=Object.keys(enemies).filter(k=>enemies[k].pattern).sort();
assert.equal(ids.length,40);
assert.deepEqual(Object.keys(bossRelics).sort(),[...ids,'palace'].sort());
assert.equal(new Set(ids.map(id=>bossRelics[id].name)).size,ids.length);
function game(){
  const g=new Run(stages.forest,{},{notice(){},sound(){},finish(){},choice(){}},{hero:'blue'});
  g.world.barriers=[];g.player.hp=60;g.player.dx=1;g.player.dy=0;
  g.player.invuln=.72;g.player.dashWait=1;
  g.time=g.clock=20;
  g.active.get('bolt').wait=3;
  return g;
}
function test(id,fn){
  const g=game();
  const e=g.spawn('mushroom',75,0);
  const b=g.spawn('scarlet',166,0,true);
  e.hp=400;e.maxHp=1200;
  const event=(name,n=1,dt=1)=>{for(let i=0;i<n;i++)triggerRelics(g,name,name==='tick'?dt:e);};
  const first=grantRelic(g,id);
  assert.equal(first.id,id);assert(!first.duplicate&&first.text);
  fn(g,e,b,event);
  assert.equal(g.active.size,1);assert.equal(g.passive.size,0);
  assert.equal(relicList(g).length,1);
  assert(Number.isFinite(g.player.hp)&&g.player.hp<=g.player.maxHp);
  g.world.dispose();
}
test('palace',(g,e,b,event)=>{const n=g.rerolls;event('level');assert.equal(g.rerolls,n+1);assert.equal(g.active.get('bolt').wait,2);});
test('scarlet',(g,e,b,event)=>{event('kill',6);assert.equal(g.xp,4);assert.equal(g.player.hp,65);});
test('hollow',(g,e,b,event)=>{event('level',21);assert.equal(g.player.maxHp,179);});
test('dusk',(g,e,b,event)=>{
  g.shots=[{x:1,y:0,hostile:true},{x:3,y:0},{x:211,y:0,hostile:true}];
  event('dash');assert.equal(g.shots.length,2);assert.equal(g.active.get('bolt').wait,2.85);
});
test('bramble',(g,e,b,event)=>{event('hurt');event('tick',2);assert(Math.abs(e.hp-(400-62*.96))<1e-6);assert(e.rootUntil>g.clock);});
test('ancient',(g,e,b,event)=>{
  g.player.hp=0;event('hurt');assert.equal(g.player.hp,56.25);
  g.player.hp=0;event('hurt');assert.equal(g.player.hp,0);
});
test('duneScorpion',(g,e,b,event)=>{b.x=-110;event('dash');assert.equal(e.markPower,.2);assert.equal(b.hp,b.maxHp);});
test('sunWarden',(g,e,b,event)=>{event('tick',5);assert.equal(g.player.hp,67);event('tick',5);assert(Math.abs(e.hp-(400-65*.96))<1e-6);});
test('mirageKing',(g,e,b,event)=>{event('dash',2);assert.equal(g.player.invuln,.8);});
test('sandOracle',(g,e,b,event)=>{event('level',3);assert.equal(g.specials[0].kind,'magnet');assert.equal(g.rerolls,4);});
test('sphinx',(g,e,b,event)=>{event('hurt');assert.equal(g.player.dashWait,0);assert.equal(g.buffs.bane,.3);});
test('overseer',(g,e,b,event)=>{event('tick',3);assert.equal(b.markPower,.28);});
test('streetCrusher',(g,e,b,event)=>{event('kill',5);event('dash',2);assert(Math.abs(e.hp-(400-105*.96))<1e-6);});
test('runner',(g,e,b,event)=>{event('kill');assert.equal(g.player.dashWait,.78);assert.equal(g.buffs.pace,.12);});
test('coil',(g,e,b,event)=>{g.shots=[{x:10,y:0,hostile:true}];event('tick',5);assert.equal(g.player.hp,63);});
test('sentinel',(g,e,b,event)=>{event('tick',5,.5);assert.equal(g.active.get('bolt').wait,0);});
test('amethyst',(g,e,b,event)=>{event('hurt');assert.equal(g.player.invuln,1.04);assert.equal(g.buffs.armor,-.08);});
test('orbit',(g,e,b,event)=>{event('tick',2);assert(Math.abs(b.hp-(b.maxHp-78*.70*.8))<1e-6);});
test('luna',(g,e,b,event)=>{event('dash');assert.equal(e.slowPower,.45);assert.equal(g.player.hp,63);});
test('eclipse',(g,e,b,event)=>{event('tick',3);assert(Math.abs(e.hp-(400-125*.96))<1e-6);});
test('selene',(g,e,b,event)=>{event('tick',7);assert(Math.abs(e.hp-(400-150*.96))<1e-6);assert(Math.abs(b.hp-(b.maxHp-150*.70*.8))<1e-6);});
test('reefClaw',(g,e,b,event)=>{event('tick',3);assert(Math.abs(e.hp-(400-52*.96))<1e-6);assert(Math.abs(b.hp-(b.maxHp-52*.70*.8))<1e-6);});
test('reefRay',(g,e,b,event)=>{event('kill',4);assert.equal(g.player.surge,2);assert.equal(g.buffs.magnet,.5);});
test('reefOracle',(g,e,b,event)=>{event('tick',4);assert.equal(e.x,145);assert.equal(b.x,166);});
test('reefSpire',(g,e,b,event)=>{event('tick',4);assert.equal(e.hp,400);assert(Math.abs(b.hp-(b.maxHp-68*.70*.8))<1e-6);});
test('reefQueen',(g,e,b,event)=>{event('dash',3);assert(Math.abs(e.hp-(400-118*.96))<1e-6);});
test('frostGiant',(g,e,b,event)=>{event('hurt');assert.equal(e.freezeUntil,22);assert.equal(b.slowPower,.5);});
test('frostWolf',(g,e,b,event)=>{event('kill',7);assert.equal(g.player.tailwind,3);assert.equal(g.player.dashWait,0);});
test('frostMoth',(g,e,b,event)=>{event('tick',3);assert.equal(e.markPower,.35);assert.equal(e.freezeUntil,21.5);});
test('frostEye',(g,e,b,event)=>{event('tick',1,.8);assert.equal(e.slowPower,.32);});
test('frostKing',(g,e,b,event)=>{event('tick',8);assert(Math.abs(e.hp-(400-144*.96))<1e-6);});
test('forgeHammer',(g,e,b,event)=>{b.x=120;event('dash',2);assert(Math.abs(e.hp-(400-75*.96))<1e-6);assert(Math.abs(b.hp-(b.maxHp-150*.70*.8))<1e-6);});
test('forgeCart',(g,e,b,event)=>{event('kill',5);assert.equal(g.heatUntil,24);});
test('forgeCoil',(g,e,b,event)=>{event('tick',3);assert(Math.abs(e.hp-(400-45*.96))<1e-6);});
test('forgeWarden',(g,e,b,event)=>{event('level');assert.equal(g.player.hp,69);assert.equal(g.active.get('bolt').wait,0);});
test('forgeCore',(g,e,b,event)=>{g.player.hp=15;event('hurt',2);assert.equal(g.player.hp,43);});
test('groveCap',(g,e,b,event)=>{event('kill',10);assert.equal(g.xp,8);assert.equal(g.buffs.wisdom,-.1);});
test('groveStag',(g,e,b,event)=>{event('dash');assert.equal(e.rootUntil,21.8);assert.equal(g.player.hp,61);});
test('groveWing',(g,e,b,event)=>{for(let i=1;i<=3;i++){g.terrainUses=i;event('tick');}assert.equal(g.rerolls,3);assert.equal(g.player.hp,78);});
test('groveOak',(g,e,b,event)=>{event('tick',2);assert(Math.abs(e.hp-(400-58*.96))<1e-6);assert.equal(g.player.hp,65);});
test('groveHeart',(g,e,b,event)=>{event('tick',8);assert(Math.abs(e.hp-(400-90*.96))<1e-6);assert.equal(g.player.hp,72);});
{
  const g=game(),other=game();
  assert.equal(grantRelic(g,'mushroom'),null);
  for(const id of ids)grantRelic(g,id);
  const cap=g.player.maxHp,rerolls=g.rerolls,hp=g.player.hp;
  assert(grantRelic(g,'hollow').duplicate);
  assert.equal(g.player.maxHp,cap);assert.equal(g.rerolls,rerolls+1);assert.equal(g.player.hp,hp+18);
  assert.equal(relicList(g).length,40);assert.equal(relicList(other).length,0);
  g.world.barriers=[{left:45,right:55,top:-120,bottom:120}];
  const e=g.spawn('mushroom',110,0);
  for(let i=0;i<10;i++){
    triggerRelics(g,'dash');triggerRelics(g,'tick',1);
  }
  assert.equal(e.hp,e.maxHp);assert.equal(e.x,110);
  g.world.dispose();other.world.dispose();
}
console.log('40 件首领遗物、独立效果、重复补偿、分局隔离和障碍物遮挡通过。');
