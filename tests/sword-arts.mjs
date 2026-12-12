import assert from 'node:assert/strict';
import {enemyPower,stepArts} from '../src/engine/sword-arts.js';
import {awakenSword} from '../src/engine/citrus.js';

function run(...arts){
  const g={player:{x:0,y:0,hp:80,maxHp:100},world:{barriers:[]},buffs:{},time:0,clock:0,level:1,
    setup:{hero:'yuzu'},status:'running',active:new Map(['citrus',...arts].map(id=>[id,{wait:0,level:1}])),
    targets:[],passive:new Map(),fx:[],strikes:[],bonds:[],hooks:{bond:b=>g.bonds.push(b)},
    damageLog:{record:(id,n)=>g.strikes.push([id,n])}};
  g.add=(x,y=0)=>{
    const e={x,y,damage:15,hp:5000,maxHp:5000,size:40};
    g.targets.push(e);return e;
  };
  g.step=(dt=.01)=>{g.time+=dt;g.clock+=dt;stepArts(g,dt);};
  return g;
}
{
  const g=run('bladeWave'),first=g.add(154),second=g.add(245),behind=g.add(377);
  g.world.barriers=[{left:290,right:308,top:-45,bottom:45}];
  g.step();assert.equal(first.hp,5000);
  g.step(.2);assert.equal(first.hp,4978);assert.equal(second.hp,5000);
  g.step(.4);assert.equal(first.hp,4978);assert.equal(second.hp,4978);assert.equal(behind.hp,5000);
}
{
  const g=run('bladeDrain','bladeWeak'),e=g.add(186);
  assert(awakenSword(g));
  g.step();
  assert.equal(g.bonds[0].name,'封王夺势');
  assert.equal(e.damage,15);assert(Math.abs(enemyPower(g,e)-12.3)<1e-8);
  assert(Math.abs(g.player.drainPower-.12)<1e-8);
  assert(e.drainUntil>5&&e.weakUntil>5&&g.player.drainUntil>5);
  g.time=6;assert.equal(enemyPower(g,e),15);
}
for(const [a,b,title] of [['bladeWave','bladeEcho','月影双行'],['bladeRing','bladeRain','千锋归环']]){
  const g=run(a,b);g.add(80);g.player.swordWait=5;
  for(const id of [a,b])g.active.get(id).wait=50;
  g.step();
  for(let i=0;i<40;i++)g.step(.02);
  assert.deepEqual(g.bonds.map(v=>v.name),[title]);
  // 同样的联动开王权，所有段数保留，每段在原有联动增幅之上只乘一次。
  const boosted=run(a,b);boosted.add(80);boosted.player.swordWait=5;
  for(const id of [a,b])boosted.active.get(id).wait=50;
  assert(awakenSword(boosted));
  boosted.step();
  for(let i=0;i<40;i++)boosted.step(.02);
  assert.deepEqual(boosted.strikes,g.strikes.map(([id,n])=>[id,n*1.5]));
  assert(g.strikes.some(v=>v[0]===a));
  assert.equal(g.strikes.filter(v=>v[0]===b).length,b==='bladeRain'?3:2);
  assert(g.active.get(a).wait>49);
}
{
  const g=run('bladeBreak'),front=g.add(174),back=g.add(-178);
  g.passive.set('swordBlood',2);g.passive.set('swordForce',1);
  g.step();g.step(.12);
  assert.equal(g.player.hp,81.2);
  assert(Math.abs(front.hp-(5000-46*1.12))<1e-6);
  assert.equal(back.hp,5000);
}
{
  const g=run('bladeRain'),e=g.add(250);
  g.step();g.step(.13);assert.equal(e.hp,4985);
  e.y=180;g.step(.4);assert.equal(e.hp,4985);
}
{
  const g=run('bladeWave');g.add(170);g.setup.hero='blue';g.step();g.step(.4);
  assert.equal(g.strikes.length,0);
}
console.log('魔王兔剑气、剑雨、扇斩、窃取虚弱和三组剑术联动通过。');


{
  // 卡池轮斩保持原来的近身起手条件，出刀后才扫到外圈。
  const g=run('bladeRing'),outer=g.add(198),out=g.add(214);
  g.step();assert.equal(outer.hp,5000);
  const inner=g.add(-110);
  g.step(.13);assert.equal(inner.hp,4969);assert.equal(outer.hp,4969);assert.equal(out.hp,5000);
  assert.equal(g.active.get('bladeRing').wait,1.62);
  assert.equal(g.fx.find(f=>f.weaponId==='bladeRing').r,200);
}
{
  const g=run('bladeRing','bladeRain'),outer=g.add(240);
  g.add(-112);g.step();
  assert.equal(outer.hp,5000-31*1.25);
  assert.equal(g.fx.find(f=>f.weaponId==='bladeRing'&&f.bond).r,250);
}
