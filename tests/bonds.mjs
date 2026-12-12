import assert from 'node:assert/strict';
import { Run } from '../src/engine/run.js';
import { stepSkills } from '../src/engine/combat.js';
import { resolvePortal } from '../src/engine/expeditions.js';
import { activeBonds,bonds } from '../src/engine/bonds.js';
import { stages } from '../src/data/stages.js';
import { recipes,actives } from '../src/data/skills.js';
import { heroes } from '../src/data/heroes.js';

const noop=()=>{};
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
function pair(a,b){
  const fires=[];
  const fusion=actives[a].school==='fusion';
  const recipe=id=>recipes.find(r=>r.to===id);
  const g=new Run(stages.forest,{}, {notice:noop,sound:noop,choice:noop,finish:noop,bond:link=>fires.push(link)},
    {hero:'blue',weapon:fusion?recipe(a).from[0]:a,endless:true});
  assert.equal(activeBonds(g).length,0);
  if(fusion){
    for(const id of [a,b]){
      const {from}=recipe(id);
      for(const part of from)g.active.set(part,{level:5,wait:0});
      g.status='choice';g.choose({kind:'fusion',id,from,level:5});
      assert(g.active.has(id));
    }
  }else{
    g.status='choice';
    g.choose({kind:'active',id:b,level:1});
  }
  // 让普通技能冷却，单独检验共鸣产生的原技能与伤害。
  for(const s of g.active.values())s.wait=1000;
  g.world.barriers=[];
  return {g,fires};
}
function target(g,x=60,y=0){
  const e=g.spawn('golem',x,y);
  delete e.type; // 无双防靶，单独量出每层羁绊的增幅。
  e.hp=e.maxHp=100000;
  return e;
}
function advance(g,steps=1,dt=.02){
  for(let i=0;i<steps;i++){
    g.time+=dt;
    stepSkills(g,dt);
    g.fx=g.fx.filter(fx=>(fx.life-=dt)>0);
  }
}
const damage=(g,id)=>g.damageLog.weapons.get(id).damage;

const used=new Set();
for(const bond of bonds){
  const {a,b}=bond;
  assert(!recipes.some(r=>r.from.includes(a)&&r.from.includes(b)));
  assert(bond.first&&bond.second);
  assert.equal(bond.id,a+'-'+b);
  assert.match(bond.color,/^#[a-f0-9]{6}$/i);
  assert.match(bond.accent,/^#[a-f0-9]{6}$/i);
  assert.equal(bond.fusion,actives[a].school==='fusion');
  assert.equal(bond.fusion,actives[b].school==='fusion');
  for(const id of [a,b]){
    assert(!used.has(id));
    used.add(id);
  }
  const {g,fires}=pair(a,b);
  assert.deepEqual(activeBonds(g),[bond]);
  const e=target(g);
  advance(g);
  assert.equal(fires.length,1);
  for(const s of g.active.values()){
    close(s.wait,999.98);
    assert(!s.bond&&!!s.ultimate===bond.fusion);
  }
  advance(g,70);
  assert(damage(g,a)>0&&damage(g,b)>0,bond.name);
  close(g.damageLog.snapshot(g.time).total,e.maxHp-e.hp);
  assert.equal([...g.damageLog.weapons.values()].filter(row=>row.damage>0).length,2);
  if(a==='owl'){
    assert.equal(e.starlight,2);close(damage(g,b),actives.beacon.damage*1.6);
    close(g.sentries[0].range,94*1.4);
  }
  if(a==='finch')close(damage(g,b),actives.mine.damage*1.5);
  if(a==='bloom'){
    close(e.slow,.86+1.6);
    close(damage(g,a),actives.bloom.damage*2*1.5);
  }
  if(a==='fox')assert.equal(e.burn.ticks,4);
  if(a==='repeater')close(damage(g,a),actives.repeater.damage*(1+2*.51)*1.4);
  if(a==='relay'){close(g.sentries[0].range,135*1.45*1.3);close(e.markUntil,8.02);}
  if(a==='echo')close(g.sentries[0].range,85*1.45*1.3);
  if(a==='supernova')close(damage(g,a),actives.supernova.damage*((1+4*.51)*1.35+5*.28));
  assert.equal(fires.length,1);
  if(a==='bolt'){
    close(e.slow,1.65+.8);
    close(damage(g,a),actives.bolt.damage*1.5);
  }
  if(a==='starbow'){
    close(e.markUntil,5.02);
    close(damage(g,a),actives.starbow.damage*1.2*1.4);
  }
  if(a==='obelisk')close(g.sentries[0].range,95*1.35);
  if(a==='spring'){
    close(g.sentries[0].range,76*1.25);
    advance(g,145);
    close(damage(g,a),actives.spring.damage*(4+4));
  }
  if(a==='snare'){
    close(e.slow,2.4);close(damage(g,a),actives.snare.damage*3);
    close(g.sentries[0].range,85*1.35);
  }
  if(a==='moth')close(damage(g,b),actives.gong.damage*(1+.65*2));
  if(a==='drake')close(damage(g,a),actives.drake.damage*1.35);
  if(a==='crescent')close(damage(g,a),actives.crescent.damage*3);
  if(a==='needle')close(damage(g,a),actives.needle.damage*(1+.51)*1.6);
  g.world.dispose();
}
for(const hero of Object.values(heroes))if(hero.weapon!=='citrus')assert(used.has(hero.weapon));
for(const [id,def] of Object.entries(actives))if(def.school!=='fusion')assert(used.has(id),id);
assert(bonds.filter(b=>b.fusion).length>=4);
{
  const {g}=pair('sprite','petal');
  const e=target(g,115);
  let effect;
  g.hooks.bond=(bond,at)=>{effect={bond,at};return true;};
  advance(g);
  close(damage(g,'petal'),actives.petal.damage*2);
  assert.equal(effect.bond.id,'sprite-petal');
  assert.deepEqual(effect.at,{x:115,y:0});
  e.x=0;assert.equal(effect.at.x,115);
  assert(!g.fx.some(f=>f.text===effect.bond.name));
  g.world.dispose();
}
{
  const {g}=pair('shard','prism');
  target(g);
  for(const y of [-90,-50,50,90])target(g,60,y);
  advance(g,10);
  close(damage(g,'shard'),actives.shard.damage*(1+4*.55));
  g.world.dispose();
}
{
  const {g,fires}=pair('frost','bolt');
  advance(g,10);
  const e=target(g,170);
  g.world.barriers=[{left:85,right:100,top:-25,bottom:25}];
  advance(g,12);
  assert.equal(fires.length,0);assert.equal(g.shots.length,0);close(e.hp,e.maxHp);
  g.world.barriers=[];
  advance(g,10);
  assert.equal(fires.length,1);
  // 穿越时旧弹体消失，升级和抵达新图都不能重置共鸣。
  g.status='portal';g.portal={kind:'travel',key:'test',to:'desert'};
  resolvePortal(g,true);
  assert.equal(g.stage,stages.desert);assert.equal(g.shots.length,0);
  g.status='choice';g.choose({kind:'active',id:'bolt',level:2});
  g.active.get('bolt').wait=1000;
  g.world.barriers=[];target(g);
  advance(g,100);
  assert.equal(fires.length,1);assert.equal(damage(g,'bolt'),0);
  advance(g,110);
  assert.equal(fires.length,2);close(damage(g,'bolt'),actives.bolt.damage*1.11*1.5);
  g.world.dispose();
}
{
  const {g,fires}=pair('bolt','frost');
  g.active.get('bolt').level=5;
  g.active.set('spark',{level:5,wait:1000});
  const e=target(g,205);
  advance(g);
  assert(g.shots.length);
  g.status='choice';
  g.choose({kind:'fusion',id:'storm',from:['bolt','spark'],level:5});
  g.active.get('storm').wait=1000;
  assert.equal(activeBonds(g).length,0);
  advance(g,260);
  assert.equal(fires.length,1);
  assert(damage(g,'bolt')>0);assert.equal(damage(g,'storm'),0);
  close(g.damageLog.snapshot(g.time).total,e.maxHp-e.hp);
  g.world.dispose();
}
for(const hz of [20,60,120]){
  const {g,fires}=pair('bolt','frost');
  g.active.set('starbow',{level:1,wait:1000});
  g.active.set('thorn',{level:1,wait:1000});
  assert.equal(activeBonds(g).length,2);
  target(g);advance(g,1,1/hz);
  assert.equal(fires.length,1);
  advance(g,12*hz,1/hz);
  assert.equal(fires.filter(link=>link.a==='bolt').length,4);
  assert.equal(fires.filter(link=>link.a==='starbow').length,3);
  g.time+=60;advance(g);
  assert.equal(fires.length,8);
  g.world.dispose();
}
console.log('技能羁绊联动、增幅、伤害归属、间隔、跨图与融合检查通过。');

{
  const {rollLevelOptions}=await import('../src/engine/progression.js');
  const {routeHint,bondPanel}=await import('../src/ui/bonds.js');
  const active=new Map([['bolt',{level:1}]]);
  const pool=['ring','spark','mine','frost','moth'].map(id=>({id,kind:'active',level:1}));
  assert(rollLevelOptions(pool,()=>.42,active).some(o=>o.id==='frost'));
  assert(routeHint(pool[3],{active}).includes('激活羁绊'));
  active.set('frost',{level:1});
  assert(bondPanel({active,time:0}).includes('冰露穿心'));
}
