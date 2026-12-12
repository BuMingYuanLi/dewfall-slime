import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {stages,enemies} from '../src/data/stages.js';
import {beginDuel} from '../src/engine/duel.js';
import {signatures,counters,startSignature,stepSignature,reaches} from '../src/engine/boss-specials.js';
import {startAttack,stepAttack} from '../src/engine/boss-combat.js';

const names=new Set(),plans=new Set();
assert.deepEqual(Object.keys(counters).sort(),Object.keys(signatures).sort());
for(const stage of Object.values(stages))for(const type of [...stage.bosses,stage.finalBoss]){
  names.add(signatures[type][0]);names.add(counters[type][0]);
  for(const rage of [false,true])for(const edge of [false,true]){
    const g=new Run(stage,{},{notice(){},sound(){}});
    beginDuel(g);g.bossIndex=type===stage.finalBoss?5:3;
    const e=g.spawn(type,-177,22,true);
    assert(e.damage>enemies[type].damage&&e.damage<=41);
    e.enraged=rage;
    let hit=0;g.hurt=d=>{assert(d>0);hit++;};
    assert(startSignature(g,e));
    assert.equal(e.maneuver.label,signatures[type][0]);
    for(let i=0;i<350&&e.maneuver;i++)stepSignature(g,e,.02);
    assert(!e.maneuver);
    Object.assign(e,{x:-190,y:-45});
    Object.assign(g.player,{x:edge?489:12,y:edge?425:0,vxSample:134,vySample:-89});
    assert(startSignature(g,e));
    const m=e.maneuver,locks=new Map();
    assert(m.second&&m.label===counters[type][0]&&m.hint);
    hit=0;
    for(let f=0;f<350&&e.maneuver;f++){
      for(const z of m.zones){
        const key=JSON.stringify([z.a,z.b,z.r,z.hole,z.time]);
        if(!locks.has(z))locks.set(z,key);
        assert.equal(locks.get(z),key,type+' 预警偏移');
      }
      if(edge){g.player.x-=1.7;g.player.y-=1.1;}
      stepSignature(g,e,.02);
      assert(Number.isFinite(e.x+e.y)&&Math.abs(e.x)<560&&Math.abs(e.y)<480,type);
      assert(hit<=1&&e.lift>-.0001,type);
    }
    assert(!e.maneuver&&e.attackWait>0&&m.timers.every(t=>t.done),type);
    assert(m.zones.length>=2&&m.zones.every(z=>z.spent&&z.time-z.shown>=.75&&z.r>z.hole&&Number.isFinite(z.a.x+z.a.y+z.b.x+z.b.y)),type);
    // 每一拍都留有地面空位，也验证不会生成整场无解的封锁。
    for(const time of new Set(m.zones.map(z=>z.time))){
      const live=m.zones.filter(z=>Math.abs(z.time-time)<.06);
      let clear=false;
      for(let x=-476;x<=476&&!clear;x+=68)for(let y=-408;y<=408;y+=68){
        if(live.every(z=>!reaches({x,y},z))){clear=true;break;}
      }
      assert(clear,type);
    }
    if(!rage&&!edge)plans.add(JSON.stringify(m.zones));
    assert(startSignature(g,e));assert(!e.maneuver.second);
    g.world.dispose();
  }
}
assert.equal(names.size,80);assert.equal(plans.size,40);
{
  const g=new Run(stages.forest,{},{notice(){},sound(){}});
  beginDuel(g);const e=g.spawn('hollow',-234,0,true);
  g.player.vySample=190;
  const a=startAttack(g,e,'rush');
  assert(a.aim.y>70&&a.aim.y<=112);
  const locked=a.aim.y;
  g.player.y=-180;g.player.vySample=-200;stepAttack(g,e,.5);
  assert.equal(a.aim.y,locked);
  g.world.dispose();
}
{
  // 围绕首领匀速移动时，监察飞眼会朝弧线前方点名，折返不改变已锁定的落点。
  const g=new Run(stages.city,{},{notice(){},sound(){}});
  beginDuel(g);const e=g.spawn('overseer',-140,0,true);
  e.specialCount=1;g.player.vySample=184;
  startSignature(g,e);stepSignature(g,e,.65);
  const point=e.maneuver.zones.find(z=>z.kind==='disc').a;
  assert(point.x<-36&&point.y>84);
  assert(Math.abs(Math.hypot(point.x+140,point.y)-140)<.01);
  const prior={...point};g.player.vySample=-184;g.player.y=-90;
  stepSignature(g,e,.3);assert.deepEqual(point,prior);
  g.world.dispose();
}
console.log('40 套新招，160 次常态、狂暴和边角轮转，预警锁定及单次受击检查通过');
