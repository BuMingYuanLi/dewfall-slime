import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {hit,stepSkills} from '../src/engine/combat.js';
import {defenseOf} from '../src/engine/defenses.js';
import {stages,enemies} from '../src/data/stages.js';
import {heroes} from '../src/data/heroes.js';
import {BREAK_AT,STAGGER,impact,newPoise,stepPoise} from '../src/engine/poise.js';
import {snapshotOf} from '../src/ui/draft-preview.js';
import {estimateDraft} from '../src/engine/dps-preview.js';
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
const hooks={sound(){},choice(){},notice(){},finish(){}};
const make=(hero='blue')=>{
  const g=new Run(stages.forest,{},hooks,{hero});
  g.world.barriers=[];g.time=10;
  return g;
};
function deal(g,e,id,base=100){
  const hp=e.hp;
  hit(g,e,base,g.player,id);
  return hp-e.hp;
}
{
  const g=make('yuzu');
  for(const [id,def] of Object.entries(enemies)){
    const b=!!def.pattern,e=g.spawn(id,50,0,b);
    e.hp=e.maxHp=1e6;
    const {armor,resist}=defenseOf(id);
    g.player.trueUntil=0;
    close(deal(g,e,'citrus'),100*(1-armor)*(b?.8:1));
    close(deal(g,e,'bladeWave'),100*(1-resist)*(b?.8:1));
    if(!b){assert(!e.poise);continue;}
    g.time+=.8;g.player.trueUntil=g.time+1;
    e.poise.value=BREAK_AT-.01;
    e.action={time:.1,wind:1};e.lift=87;
    close(deal(g,e,'citrus'),120);
    assert.equal(e.poise.left,3);assert.equal(e.action,null);assert.equal(e.lift,0);
    assert.equal(defenseOf(id,e),defenseOf(id));
    close(deal(g,e,'bladeRing'),165);
    g.player.trueUntil=0;
    close(deal(g,e,'citrus'),110*(1-armor));
    close(deal(g,e,'bladeWave'),110*(1-resist));
    stepPoise(e,2.9);deal(g,e,'trait');close(e.poise.left,.1);
    stepPoise(e,.1);assert.equal(e.poise.left,0);assert.equal(e.poise.value,0);
    close(deal(g,e,'bomb'),80*(1-armor));
  }
  g.world.dispose();
}
{
  const g=make('yuzu'),a=g.spawn('scarlet',9,0,true),b=g.spawn('scarlet',50,0,true);
  deal(g,a,'citrus',14);
  g.player.trueUntil=11;
  close(deal(g,b,'citrus',14),16.8);close(b.poise.value,1.2*a.poise.value);
  // 失衡清空招式预警与后续危险区，保留已经发射的飞弹，接触也不能扣血。
  b.dead=true;
  a.maneuver={time:.1,wind:1,timers:[{done:false}]};a.poise.value=BREAK_AT-.01;
  g.zones=[{owner:a},{owner:b}];g.shots=[{hostile:true}];
  deal(g,a,'bladeBreak',46);
  assert.equal(a.maneuver,null);assert.equal(g.zones.length,1);assert.equal(g.zones[0].owner,b);
  assert.equal(g.shots.length,1);g.shots.length=0;
  const {x,y}=a,hp=g.player.hp;
  a.hp=a.maxHp*.4;
  for(let k=0;k<180;k++){g.time+=1/60;g.stepEnemies(1/60);}
  close(a.x,x);close(a.y,y);close(g.player.hp,hp);
  assert(!a.enraged&&!a.maneuver&&!a.action);close(a.poise.left,0);
  g.stepEnemies(1/60);assert(a.enraged);
  const state=snapshotOf(g),saved=JSON.stringify(state),actual=JSON.stringify(a.poise);
  const options=['swordForce','swordEdge'].map(id=>({kind:'passive',id,level:1}));
  const scores=estimateDraft(state,options);
  assert.deepEqual(estimateDraft(state,[...options].reverse()),scores.reverse());
  assert.equal(JSON.stringify(state),saved);assert.equal(JSON.stringify(a.poise),actual);
  g.world.dispose();
}
{
  // 同 DPS，检查慢重击相对快攻的收益，以及几十枚齐射不能一轮打满。
  const fast=newPoise(),heavy=newPoise(),volley=newPoise();
  let small=0,large=0,burst=0;
  for(let k=0;k<100;k++){
    small+=impact(fast,k*.1,'bolt',2);
    burst+=impact(volley,0,'repeater',5);
  }
  for(let k=0;k<10;k++)large+=impact(heavy,k,'starbow',20);
  assert(large>small&&large<small*1.4&&burst<2);
  assert(impact(newPoise(),0,'bladeBreak',46)>impact(newPoise(),0,'bladeEcho',16));
  console.log('IMPACT',small,large,burst);
}
{
  // 每位角色使用自己的初始技能，在同一距离持续输出。只测首次失衡，不计通关或卡池排名。
  const durations=[];
  for(const id of Object.keys(heroes)){
    const g=make(id),e=g.spawn('hollow',65,0,true);
    e.hp=e.maxHp=1e7;g.player.moving=true;
    let f=0;
    for(;f<1800&&e.poise.left===0;f++){
      g.time+=1/60;stepSkills(g,1/60);g.fx.length=0;
    }
    assert.equal(e.poise.left,STAGGER,id);
    console.log('POISE',id,(f/60).toFixed(2));durations.push(f/60);
    g.world.dispose();
  }
  assert(Math.max(...durations)<14&&Math.min(...durations)>5);
}
