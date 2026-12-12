// 在项目目录运行 node tests/skills.mjs，不需要安装浏览器或第三方包。
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {actives,passives,recipes,MAX_LEVEL} from '../src/data/skills.js';
import {weaponIcon,weaponModels,artUrl,passiveIcon} from '../src/data/art.js';
import {stages} from '../src/data/stages.js';
import {Run} from '../src/engine/run.js';
import {casts,stepDeployments} from '../src/engine/weapons.js';
import {stepSkills,hit} from '../src/engine/combat.js';
import {levelPool,upgradesFor} from '../src/engine/progression.js';

const noop=()=>{};
for(const id of ['bloom','flock']){
  const g=run(id,5,true);
  g.active.get(id).wait=99;
  g.world.barriers=[{left:-40,top:-38,right:40,bottom:-28}];
  const front=dummy(g,45),back=dummy(g,89),side=dummy(g,0,129),hidden=dummy(g,0,-52);
  g.sentries.push({id,x:0,y:0,wait:0,pulse:0,life:3,damage:19,range:220,enhanced:true});
  stepDeployments(g,.01);
  assert.equal(g.shots.length,3);
  advance(g,20);
  // 前后排共线时，每人只中一发，第三发仍能覆盖侧翼。墙后的敌人不参与锁定。
  for(const e of [front,back,side])assert.equal(5000-e.hp,19,id);
  assert.equal(hidden.hp,5000);
  g.targets=[front,hidden];
  g.sentries[0].wait=0;
  stepDeployments(g,.01);assert.equal(g.shots.length,1);
  advance(g,10);assert.equal(5000-front.hp,38,id);
  g.world.dispose();
}
{
  const g=run('shard',5),near=dummy(g,42,0),side=dummy(g,42,81),hidden=dummy(g,42,-85);
  g.world.barriers=[{left:-60,top:-55,right:140,bottom:-40}];
  advance(g,14);
  assert(near.hp<5000);
  assert(Math.abs(5000-side.hp-actives.shard.damage*1.44*.55)<1e-6);
  assert.equal(hidden.hp,5000);
  g.world.dispose();
}
{
  const g=run('gong'),e=dummy(g);
  advance(g,1);
  assert.equal(e.hp,4980);
  g.player.x=520;
  advance(g,23);
  assert.equal(e.hp,4967);assert.equal(g.sentries.length,0);
  g.world.dispose();
}
{
  const g=run('silk'),e=dummy(g);
  advance(g,1);assert.equal(e.slowPower,.25);
  const before=e.hp;
  g.active.set('snare',{level:1,wait:0});
  advance(g,1);
  assert.equal(before-e.hp,22.5);
  g.world.dispose();
}
{
  const g=run('finch'),healthy=dummy(g,50),hurt=dummy(g,122);
  hurt.hp=1100;
  advance(g,1);
  assert.equal(healthy.hp,5000);assert.equal(hurt.hp,1076);
  g.active.set('scythe',{level:1,wait:0});
  hurt.x=91;advance(g,1);
  assert.equal(5000-healthy.hp,44);assert.equal(1076-hurt.hp,22);
  hurt.hp=1;g.active.get('finch').wait=0;advance(g,1);
  assert(hurt.dead);assert(Math.abs(5000-healthy.hp-44-16*1.2)<1e-6);
  g.world.dispose();
}
function run(id,level=1,ultimate=false){
  const g=new Run(stages.forest,{}, {notice:noop,sound:noop,choice:noop,finish:noop});
  g.active=new Map([[id,{level,ultimate,wait:0}]]);
  return g;
}
function dummy(g,x=70,y=0,boss=false){
  const e=g.spawn(boss?'scarlet':'golem',x,y,boss);
  // 独立测技能基础倍率，真实物防、法抗另见 defenses.mjs。
  delete e.type;
  e.hp=e.maxHp=5000;
  return e;
}
function advance(g,frames){
  for(let i=0;i<frames;i++){
    g.time+=.02;
    stepSkills(g,.02);
    g.fx=g.fx.filter(f=>(f.life-=.02)>0);
  }
}

for(const [id,d] of Object.entries(actives)){
  assert(existsSync(new URL(weaponIcon(id)))&&existsSync(new URL(artUrl(weaponModels[id]))),id);
  assert.equal(typeof casts[id],'function');
  const fusion=d.school==='fusion';
  assert.equal(recipes.filter(r=>fusion?r.to===id:r.from.includes(id)).length,1,id);
  // 检查所有基础等级与独立终极的伤害和冷却，含贴身触发的放置物。
  for(const [level,ultimate] of fusion?[[5,true]]:[[1,false],[2,false],[3,false],[4,false],[5,false],[5,true]]){
    const g=run(id,level,ultimate),e=dummy(g,40,0,true);
    advance(g,230);
    assert(Number.isFinite(e.hp)&&e.hp<e.maxHp,id+' Lv.'+level);
    const stats=g.damageLog.snapshot(g.time);
    assert(Math.abs(stats.rows.find(row=>row.id===id).damage-(e.maxHp-e.hp))<1e-6,id+' 伤害归属');
    assert(Math.abs(stats.total-(e.maxHp-e.hp))<1e-6);
    assert(Number.isFinite(g.active.get(id).wait));
    g.world.dispose();
  }
}
for(const id in passives)assert(existsSync(new URL(passiveIcon(id))),id);
for(const {from,to} of recipes){
  const g=run(from[0],MAX_LEVEL);
  g.active.set(from[1],{level:4,wait:0});
  const hasRecipe=chest=>upgradesFor(g.active,g.passive,chest).find(o=>o.id===to);
  assert(!hasRecipe(false));
  g.active.get(from[1]).level=MAX_LEVEL;
  assert(!hasRecipe(true));
  g.status='choice';g.choose(hasRecipe(false));
  assert.equal(g.active.size,1);assert(g.active.get(to).ultimate);
  assert(!upgradesFor(g.active,g.passive).some(o=>from.includes(o.id)));
  g.world.dispose();
}
{
  const g=run('crescent'),e=dummy(g,115);
  advance(g,45);
  assert.equal(5000-e.hp,34); // 往返各一次
  g.world.dispose();
}
{
  const g=run('vortex'),eye=dummy(g),mob=dummy(g,135),boss=dummy(g,139,0,true),hidden=dummy(g,70,92);
  g.world.barriers=[{left:0,top:30,right:120,bottom:47}];
  advance(g,1);
  assert(mob.x<135&&mob.x>eye.x);assert.equal(boss.x,139);
  assert.equal(hidden.hp,5000);assert.equal(hidden.y,92);
  g.world.dispose();
}
{
  const g=run('thorn'),e=dummy(g);
  advance(g,1);
  const before=e.hp;hit(g,e,100);assert.equal(before-e.hp,120);
  g.time+=3.1;hit(g,e,100);assert.equal(before-e.hp,220);
  g.world.dispose();
}
{
  const g=run('spring'),e=dummy(g);
  advance(g,1);
  assert.equal(e.hp,4986);
  g.sentries[0].life=.01;stepDeployments(g,.02);
  assert.equal(e.hp,4958);assert.equal(g.sentries.length,0);
  g.world.dispose();
}
{
  const g=run('fox'),e=dummy(g);
  advance(g,12);assert.equal(e.burn.ticks,3);
  g.active.clear();advance(g,160);
  assert(!e.burn&&Math.abs(5000-e.hp-16*2.86)<1e-6);
  g.world.dispose();
}
{
  const g=run('owl'),weak=dummy(g,10),boss=dummy(g,155,0,true);
  boss.hp=1500;advance(g,1);
  assert.equal(weak.hp,5000);assert.equal(boss.starlight,1);
  g.world.dispose();
}
{
  const g=run('chill'),e=dummy(g);
  g.passive=new Map([['ward',5],['cadence',1],['rush',1],['hunt',1],['shatter',1]]);
  g.hurt(20);assert.equal(g.player.hp,g.player.maxHp);assert.equal(g.player.wardWait,8);
  e.hp=1000;e.slow=2;
  for(let i=0;i<5;i++)hit(g,e,10);
  assert.equal(e.hp,914);
  g.active.get('chill').wait=2;
  g.pressDash({x:1,y:0});advance(g,50);
  assert(Math.abs(g.active.get('chill').wait-.82)<1e-6);
  g.passive.clear();g.passive.set('crit',5);
  const rng=Math.random;
  try{Math.random=()=>0;hit(g,e,10);assert.equal(e.hp,894);}finally{Math.random=rng;}
  g.world.dispose();
}
{
  const g=run('bolt');
  assert(!levelPool(g.active,g.passive,'blue').some(o=>o.id==='shatter'||o.id==='emberRune'));
  g.modal.push('level','chest');g.offer();
  for(let i=0;i<2;i++){
    const ids=g.cards.map(o=>o.id);g.reroll(i);
    assert(g.cards.length===3&&g.cards.every((o,j)=>i===j?!ids.includes(o.id):ids[j]===o.id));
  }
  assert.equal(g.rerolls,0);const cards=g.cards;g.reroll(1);assert.equal(g.cards,cards);
  g.choose(cards[0]);assert(g.rewardMode&&!g.canReroll);
  assert(g.cards.every(o=>o.level>1&&o.kind!=='fusion'&&o.kind!=='ultimate'));
  g.world.dispose();
}
console.log('技能施放、配方与槽位、伤害与状态、换牌和首领宝箱检查通过。');
