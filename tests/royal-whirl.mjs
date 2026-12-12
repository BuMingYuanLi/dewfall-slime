import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {stepSword,awakenSword} from '../src/engine/citrus.js';
import {newWhirl,rollWhirl} from '../src/engine/whirl-chance.js';
import {whirlTalent,whirlPercent} from '../src/data/whirl.js';
import {snapshotOf} from '../src/ui/draft-preview.js';
import {estimateDraft} from '../src/engine/dps-preview.js';
import {damageReport} from '../src/ui/damage-report.js';
import {heroes} from '../src/data/heroes.js';
import {stages} from '../src/data/stages.js';
import {swordArts} from '../src/data/swords.js';
import {damageClass} from '../src/engine/defenses.js';
import {stepArts} from '../src/engine/sword-arts.js';

const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' vs '+b);
assert.equal(heroes.yuzu.signature,whirlTalent);
assert.equal(Object.values(heroes).filter(h=>h.signature).length,1);
assert(!swordArts.royalWhirl);
assert.equal(damageClass('royalWhirl'),'physical');
for(const royal of [false,true]){
  assert.equal(whirlPercent(1,royal),royal?45:10);
  assert.equal(whirlPercent(99,royal),royal?70:35);
  for(let level=1;level<=11;level++){
    const state=newWhirl(12345678);
    const p=whirlPercent(level,royal)/100;
    let count=0,eligible=0,run=0,worst=0,previous=-4,shortest=Infinity;
    for(let i=0;i<100000;i++){
      const held=!royal&&state.skip;
      const seed=state.normalSeed;
      const yes=rollWhirl(state,level,royal);
      if(held){
        assert(!yes&&!state.skip);
        assert.equal(state.normalSeed,seed);
        continue;
      }
      eligible++;
      if(yes){
        count++;run=0;
        if(previous>=0)shortest=Math.min(shortest,i-previous);
        previous=i;
      }else worst=Math.max(worst,++run);
      assert(Math.abs(count-eligible*p)<1);
    }
    assert(worst<Math.ceil(1.3/p));
    assert(worst>=1);
    if(level===11)assert.equal(shortest,royal?1:2);
    if([1,6,11].includes(level))console.log('WHIRL',royal?'crown':'base',level,eligible,count,worst,shortest);
  }
}
{
  const s=newWhirl(99),expect=[0,0],actual=[0,0];
  for(let i=0;i<50000;i++){
    const n=+(i%23<12),level=1+Math.floor(i/1200);
    if(n||!s.skip)expect[n]+=whirlPercent(level,!!n)/100;
    actual[n]+=+rollWhirl(s,level,!!n);
    assert(Math.abs(actual[n]-expect[n])<1.000001);
  }
}
function game(){
  const g=new Run(stages.forest,{},{notice(){},sound(){},cast(){}},{hero:'yuzu'});
  g.world.barriers=[];g.time=g.clock=7;
  Object.assign(g.player.whirl,{normalDebt:180,royalDebt:110});
  return g;
}
const next=(g,dt)=>{g.time+=dt;g.clock+=dt;stepSword(g,dt);};
function mob(g,x,y=0){
  const e=g.spawn('mushroom',x,y);
  e.hp=e.maxHp=10000;return e;
}
{
  const g=game(),p=g.player,front=mob(g,60),back=mob(g,-128),far=mob(g,170),blocked=mob(g,0,-80);
  g.world.barriers=[{top:-56,bottom:-44,left:-15,right:15}];
  next(g,.01);next(g,.13);
  // 单刀、多目标，剑舞和第一圈分别独立结算。第一圈不能绕墙。
  close(10000-front.hp,14*1.75*.78);
  close(10000-back.hp,14*.75*.78);
  close(blocked.hp,10000);close(far.hp,10000);
  const seed=p.whirl.normalSeed;
  const state=snapshotOf(g),copy=JSON.stringify(state);
  const options=['swordTempo','swordForce'].map(id=>({kind:'passive',id,level:1}));
  const scores=estimateDraft(state,options);
  assert(scores.every(n=>n>0));
  assert.deepEqual(estimateDraft(state,options),scores);
  assert.equal(JSON.stringify(state),copy);
  assert.equal(JSON.stringify(snapshotOf(g)),copy);
  assert(damageReport(g).includes('双月回旋斩'));
  assert.equal(p.whirlArcs.length,1);
  p.x=48;next(g,.14);close(far.hp,10000);
  next(g,.01);
  close(10000-front.hp,14*2.7*.78);
  close(10000-back.hp,14*.75*.78);
  close(10000-far.hp,14*.95*.78);
  assert.equal(p.whirlArcs.length,2);
  assert.equal(p.whirl.normalSeed,seed);
  next(g,.5);assert(!p.whirlReturn);
  assert.equal(p.whirl.normalSeed,seed);
  next(g,.15);assert.equal(p.whirl.normalSeed,seed);assert(!p.whirl.skip);
  g.world.dispose();
}
{
  const g=game(),p=g.player,near=mob(g,65),far=mob(g,-177);
  next(g,.01);next(g,.13);
  assert(awakenSword(g));next(g,.15);
  close(10000-near.hp,14*(1.75*.78+.95*1.5));
  close(10000-far.hp,14*.95*1.5);
  assert.deepEqual(p.whirlArcs.map(s=>[s.r,s.royal]),[[140,false],[182,true]]);
  assert.equal(p.whirl.royalDebt,110);
  g.world.dispose();
}
{
  const g=game(),p=g.player;
  const e=mob(g,70);
  g.active.set('bladeEcho',{wait:0,level:1});g.active.set('bladeWave',{wait:0,level:1});
  p.swordWait=2;const before=JSON.stringify(p.whirl);
  for(let i=0;i<30;i++){g.time+=.02;stepArts(g,.02);}
  assert(e.hp<10000);assert.equal(JSON.stringify(p.whirl),before);
  g.world.dispose();
}
{
  const g=game(),p=g.player;
  assert(awakenSword(g));
  const target=mob(g,60),orb=mob(g,-118);orb.hp=2;
  next(g,.01);next(g,.07);
  assert(orb.dead);assert.equal(g.kills,1);
  assert.equal(g.royalDew.length,1);assert.equal(g.xp,0);
  assert.equal(p.swordReady,51);
  next(g,.16);assert.equal(g.kills,1);
  assert.equal(g.royalDew.length,1);
  g.stepWorld([],.12);assert.equal(g.xp,0);
  g.stepWorld([],1);assert.equal(g.xp,orb.xp);
  assert.equal(p.whirl.royalDebt,0);assert(target.hp<10000);
  g.world.dispose();
}
console.log('回旋斩的概率、间隔、独立双击、追身、阻挡、经验球、王权切换与选牌隔离通过');
