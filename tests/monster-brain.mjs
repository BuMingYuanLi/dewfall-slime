import assert from 'node:assert/strict';
import {stepMonster} from '../src/engine/monsters.js';
import {monsterTypes} from '../src/data/monsters.js';
import {blockedBy} from '../src/engine/barriers.js';

function scene(type,x,poseSeed=0){
  const e={type,x:0,y:0,damage:10,gait:0,poseSeed,age:0,attackWait:0};
  const g={player:{x,y:0},clock:0,time:0,fx:[],shots:[],minionShots:0,hits:0,hurt(){this.hits++;}};
  function tick(dt=.01,walls=[]){
    e.age+=dt;g.time+=dt;g.clock+=dt;
    stepMonster(g,e,dt,walls,8,60,Math.hypot(e.x-g.player.x,e.y-g.player.y));
  }
  return {g,e,tick};
}

// 任何模板都必须先读条。未提供采样值时不能凭空添加偏移，玩家离开预警后不追踪。
for(const [id,{move}] of Object.entries(monsterTypes)){
  const {g,e,tick}=scene(id,move.range*.75);
  tick();
  const action=e.monsterAction;
  assert.equal(action.angle,0,id);
  g.player.y=200;
  g.player.vySample=-170;
  tick(move.tell+move.hit-.005);
  assert.equal(g.hits+g.shots.length,0,id);
  tick(.01);
  assert.equal(g.hits,0,id);
  if(move.mode==='shot')assert.equal(g.shots[0].vy,0,id);
}

const left=scene('scorpion',160,0),right=scene('scorpion',160,1);
left.tick(.1);right.tick(.1);
assert(left.e.y<0&&right.e.y>0);
assert(Math.hypot(left.e.x,left.e.y)<=6.0001);

const caster=scene('wisp',110);
caster.g.player.vySample=300;
caster.tick();
const lock=caster.e.monsterAction;
assert(lock.aim.y>0&&lock.aim.y<=110*.34+.01);
caster.g.player.y=-120;
caster.tick(.7);
assert.equal(caster.g.shots[0].vy,Math.sin(lock.angle)*monsterTypes.wisp.move.speed);

// 射线被挡时先移向可见的侧射点。预警后升起的障碍会阻断近战命中。
const wall={left:55,right:75,top:-11,bottom:11};
const archer=scene('wisp',140);
archer.tick(.1,[wall]);
assert(!archer.e.monsterAction&&archer.e.y<0);
assert(!blockedBy(archer.e.waypoint,archer.g.player,[wall]));
const bite=scene('scorpion',70);
bite.tick();bite.tick(.5,[wall]);
assert.equal(bite.g.hits,0);

const bait=scene('wisp',100);
bait.g.player.vySample=200;
bait.g.lure={x:20,y:-80};
bait.tick();
assert.deepEqual(bait.e.monsterAction.aim,{x:20,y:-80});
bait.g.lure.x=99;
assert.equal(bait.e.monsterAction.aim.x,20);

const rooted=scene('mushroom',170);
rooted.e.rootUntil=1;
rooted.tick(.2);
assert.equal(rooted.e.x,0);
assert.equal(rooted.e.y,0);
console.log('小怪包抄、射点选择、锁定预警、诱饵、禁锢和遮挡通过。');

{
  const {Run}=await import('../src/engine/run.js');
  const {stages}=await import('../src/data/stages.js');
  const {startAttack,stepAttack}=await import('../src/engine/boss-combat.js');
  const g=new Run(stages.forest,{},{sound(){},notice(){}});
  const p=g.player;
  g.world.barriers=[];
  g.stepEnemies(.1);
  p.y=22;g.stepEnemies(.1);
  assert(p.vySample>0&&p.vySample<=220);
  const e=g.spawn('hollow',-190,22,true);
  g.world.duelWalls=[];
  const a=startAttack(g,e,'leap'),locked={...a.aim};
  assert(Math.abs(locked.y-p.y-112)<1e-6);
  p.y=-98;stepAttack(g,e,.03);
  assert.deepEqual(a.aim,locked);
  p.dash=.18;g.stepEnemies(.02);assert.equal(p.vySample,0);
  delete g.world.duelWalls;g.world.dispose();
}
