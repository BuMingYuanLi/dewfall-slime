import assert from 'node:assert/strict';
import {stepSword,awakenSword,SWORD_DURATION,SWORD_COOLDOWN} from '../src/engine/citrus.js';

const enemy=(x,y=0)=>({x,y,hp:1000,maxHp:1000,size:40});
const wall={left:30,right:40,top:-18,bottom:18};
function setup(...targets){
  const hits=[];
  return {setup:{hero:'yuzu'},status:'running',player:{x:0,y:0,hp:100,maxHp:100},world:{barriers:[]},
    time:0,clock:0,level:1,targets,active:new Map(),passive:new Map(),buffs:{},fx:[],hits,
    damageLog:{record:(id,amount)=>hits.push({id,amount})}};
}
function next(g,dt){
  g.time+=dt;g.clock+=dt;stepSword(g,dt);
}
{
  const g=setup(enemy(55));
  g.setup.hero='blue';next(g,.1);
  assert(!g.player.swordPose&&!awakenSword(g));
  g.setup.hero='yuzu';g.status='paused';assert(!awakenSword(g));
  g.status='running';g.time=7;
  assert(awakenSword(g));assert(!awakenSword(g));
  assert.equal(SWORD_DURATION,15);assert.equal(SWORD_COOLDOWN,45);
  assert.equal(g.player.trueUntil,22);assert.equal(g.player.swordReady,52);
  g.time=22;assert(!awakenSword(g));
  g.time=52;assert(awakenSword(g));assert.equal(g.player.trueUntil,67);
  g.time=97;g.player.hp=0;assert(!awakenSword(g));
}
{
  const front=enemy(86),behind=enemy(-70),edge=enemy(126),far=enemy(129),g=setup(front,behind,edge,far);
  behind.dead=true;
  next(g,.02);assert.equal(g.player.swordPose.kind,0);assert.equal(g.player.swordPose.angle,0);
  behind.dead=false;next(g,.129);assert.equal(g.hits.length,0);
  next(g,.005);next(g,.2);
  assert.equal(g.hits.length,2);
  assert(g.hits.every(h=>h.id==='citrus'&&h.amount>0));
  assert(front.hp<1000&&edge.hp<1000&&far.hp===1000&&behind.hp===1000);
  next(g,.05);assert(!g.player.swordPose);assert.equal(g.active.size,0);
}
{
  // 先挡住最近的目标，再在起手和命中之间加入第二堵墙。
  const g=setup(enemy(55),enemy(0,-88));
  g.world.barriers=[wall];next(g,.01);
  assert.equal(g.player.swordPose.angle,-Math.PI/2);
  g.world.barriers.push({left:-18,right:18,top:-48,bottom:-40});
  next(g,.16);assert.equal(g.hits.length,0);
  next(g,1);assert(!g.player.swordPose);
  g.world.barriers=[];next(g,.01);
  g.targets[0].x=165;next(g,.14);assert.equal(g.hits.length,0);
}
{
  const g=setup(enemy(50),enemy(0,95),enemy(85,73));
  const counts=[];
  for(const kind of [0,1,2,0,1,3]){
    next(g,.01);assert.equal(g.player.swordPose.kind,kind);
    const before=g.hits.length;
    next(g,.14);next(g,.73);counts.push(g.hits.length-before);
  }
  assert.deepEqual(counts,[2,2,3,2,2,1]);
}
{
  const g=setup(enemy(75)),p=g.player;
  g.previewDps=true;g.level=8;g.buffs={tempo:.15,power:.08};
  g.passive=new Map([['swordTempo',5],['swordFlow',5],['swordEdge',3],['swordForce',2]]);
  p.rush=1;next(g,.01);next(g,.14);
  const base=setup(enemy(75));next(base,.01);next(base,.14);
  assert(g.hits[0].amount>base.hits[0].amount);
  next(g,.22);assert.equal(p.swordPose.kind,0);
  next(g,.04);assert.equal(p.swordPose.kind,1);
  next(base,.26);assert(!base.player.swordPose);
}
console.log('魔王兔斜月剑舞连段、实时命中、墙体、攻速、增伤和王权窗口检查通过');
