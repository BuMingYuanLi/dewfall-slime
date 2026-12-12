// node tools/bond-benchmark.mjs。只切换羁绊计时器，保持两件武器、地图种子、初始等级一致。
import {bonds} from '../src/engine/bonds.js';
import {beginDuel} from '../src/engine/duel.js';
import {hazards} from '../src/engine/encounters.js';
import {Run} from '../src/engine/run.js';
import {stepSkills} from '../src/engine/combat.js';
import {stages} from '../src/data/stages.js';
import {actives,recipes} from '../src/data/skills.js';
import {random} from '../src/engine/terrain.js';

// 默认轨迹和随机种子保持不变；--routes 另外检查近身绕圈、左右折返和远距走位。
const compareRoutes=process.argv.includes('--routes');
const routes=['原轨迹','近身绕圈','左右折返','持续走位'];
function trial(stage,ids,level,ultimate,boss,route){
  const rng=random(7142+route*1879);
  const g=new Run(stage,{}, {sound(){},notice(){}},{weapon:ids[0]});
  g.active=new Map(ids.map(id=>[id,{level,ultimate,wait:.1}]));
  g.phase=stage.phases[level===1?0:4];
  g.player.invuln=999;g.bondWaitUntil=enabled?0:Infinity;
  g.hooks.finish=()=>{};
  if(boss)beginDuel(g);
  const dt=1/30,seconds=24;
  let hp=0;
  const add=(type,x,y)=>{
    const e=g.spawn(type,x,y,boss);
    hp+=e.hp;
  };
  for(let i=0;i<seconds*30;i++){
    g.time+=dt;g.clock+=dt;
    const p=g.player;
    if(!boss)g.world.stream(p.x,p.y,800,640);
    if(boss&&!g.targets.length){
      if(!g.world.duelWalls)beginDuel(g);
      add(stage.finalBoss,p.x+(p.x>0?-145:145),p.y);
      // 增加测试靶耐久，避免首领死亡、掉落或地图复原打断取样。
      hp-=g.targets[0].hp;g.targets[0].hp=g.targets[0].maxHp=500000;hp+=500000;
    }else if(!boss&&i%(level===1?18:10)===0){
      const angle=rng()*Math.PI*2;
      for(let j=0;j<(level===1?1:2);j++){
        const r=265+rng()*120,a=angle+j*.22;
        add(stage.mobs[Math.floor(rng()*3)],p.x+r*Math.cos(a),p.y+r*Math.sin(a));
      }
    }
    // 首领战绕场并短暂停步，群怪战持续走位。隔离道具、角色特性和局外强化。
    let pace=boss?(g.time%4<2?.67:0):.82;
    let angle=g.time*(boss?1.6:1.13);
    if(route===1){pace=.44;angle=g.time*2.1;}
    if(route===2){pace=.72;angle=Math.PI*(Math.floor(g.time/1.6)%2);}
    if(route===3){pace=.95;angle=g.time*.91;}
    g.stepPlayer(dt,{x:Math.cos(angle)*pace,y:Math.sin(angle)*pace});
    g.stepEnemies(dt);
    hazards(g,dt);stepSkills(g,dt);
    g.targets=g.targets.filter(e=>!e.dead);
    g.fx.length=0;
  }
  const loss=hp-g.targets.reduce((n,e)=>n+e.hp,0);
  g.world.dispose();
  return loss/seconds;
}

function measure(ids,level,ultimate,boss,route=0){
  let sum=0;
  for(const [index,stage] of Object.values(stages).entries()){
    Math.random=random(791+index+route*883);
    sum+=trial(stage,ids,level,ultimate,boss,route);
  }
  return Math.round(sum/Object.keys(stages).length);
}
let enabled=false;
const original=Math.random;
try{
 console.log('羁绊,群怪基础,群怪联动,群怪变化,首领基础,首领联动,首领变化');
 for(const b of bonds){
   const row=[b.name];
   for(const boss of [false,true]){
     const run=()=>[0,1,2,3].reduce((n,i)=>n+measure([b.a,b.b],b.fusion?5:3,b.fusion,boss,i),0)/4;
     enabled=false;const a=run();enabled=true;const c=run();
     row.push(a,c,((c/a-1)*100).toFixed(1)+'%');
   }
   console.log(row.join(','));
 }
}finally{Math.random=original;}
