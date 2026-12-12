// node tests/balance.mjs。各张地图使用相同的移动轨迹和固定种子。
// 只替换刷怪时间表，直接运行游戏的移动、碰撞、敌人 AI、伤害和击杀逻辑。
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
  g.player.invuln=999;
  const dt=1/30,seconds=24;
  let hp=0;
  const add=(type,x,y)=>{
    const e=g.spawn(type,x,y,boss);
    hp+=e.hp;
  };
  for(let i=0;i<seconds*30;i++){
    g.time+=dt;
    const p=g.player;
    if(!boss)g.world.stream(p.x,p.y,800,640);
    if(boss&&!g.targets.length){
      add(stage.finalBoss,p.x+145,p.y);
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
    stepSkills(g,dt);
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
const original=Math.random;
try{
  if(compareRoutes){
    console.log('路线,武器,终极群怪,终极首领');
    for(const [route,name] of routes.entries()){
      for(const id of ['bloom','flock','starbow','rose','chill','gong','hail','scythe','reaper','cocoon']){
        console.log([name,id,...[false,true].map(boss=>measure([id],5,true,boss,route))].join(','));
      }
    }
  }else{
    console.log('武器,初始群怪,五级群怪,五级首领,终极群怪,终极首领,双五级群怪,双五级首领');
    for(const id of Object.keys(actives)){
      const pair=recipes.find(r=>r.to===id)?.from;
      const base=pair?['','','']:[measure([id],1,false,false),measure([id],5,false,false),measure([id],5,false,true)];
      const upgraded=ids=>[measure(ids,5,ids.length===1,false),measure(ids,5,ids.length===1,true)];
      console.log([id,...base,...upgraded([id]),...(pair?upgraded(pair):['',''])].join(','));
    }
  }
}finally{Math.random=original;}

