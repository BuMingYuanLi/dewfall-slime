import {swordPairs} from '../data/swords.js';
import {blockedBy,runupLength} from './barriers.js';
import {stepSword,bladeHit,reachScale,swordTick,intervalScale} from './citrus.js';

// 冷却、索敌距离、攻击半径、单段伤害、动作时长。飞月剑气按实际行进距离决定时长。
const arts={
  bladeWave:[1.09,495,495,22,0],
  bladeRing:[1.62,155,200,31,.4],
  bladeRain:[2.18,390,93,15,.62],
  bladeBreak:[1.71,183,183,46,.36],
  bladeWeak:[2.68,290,82,28,.36],
  bladeDrain:[3.20,252,42,38,.35],
  bladeEcho:[.86,422,46,16,.32]
};
const links={
  bladeWave:[1.3,'#50adff','#c9f0ff'],
  bladeRing:[1.25,'#aadfff','#75a6ff'],
  bladeDrain:[1.3,'#92adff','#80e1ff']
};
const pairs=swordPairs.map(({a,b,name,cooldown})=>[a,b,name,cooldown,...links[a]]);
const body=e=>(e.size||0)*.18;
const clear=(g,p,e)=>!blockedBy(p,e,g.world.barriers);

// 封锋与夺势仅取更强的减攻。绝不改写敌人的初始攻击值。
export function enemyPower(g,e){
  const weak=e.weakUntil>g.time?e.weakPower:0,drain=e.drainUntil>g.time?e.drainPower:0;
  return e.damage*(1-Math.max(weak,drain));
}

function find(g,id,reach){
  const p=g.player;
  let best=null,low=Infinity;
  for(const e of g.targets){
    if(e.dead)continue;
    const d=Math.hypot(p.x-e.x,p.y-e.y)-body(e);
    if(d>reach)continue;
    // 追影优先补刀，夺势先找攻击力高的目标。距离相同时保持固定顺序。
    const score=id==='bladeEcho'?e.hp/e.maxHp*10000+d:id==='bladeDrain'?d-(e.damage||0)*1000:d;
    if(score<low&&clear(g,p,e)){best=e;low=score;}
  }
  return best;
}
function circle(g,a,apply){
  for(const e of g.targets){
    if(!e.dead&&Math.hypot(e.x-a.x,e.y-a.y)<=a.r+body(e)&&clear(g,a,e))apply(e);
  }
}
function land(g,a,e,factor=1){
  bladeHit(g,e,a.attack*factor,a,a.weaponId);
}
function echo(g,a,e){
  if(!e.dead)land(g,a,e,e.hp<e.maxHp*.5?1.5:1);
}
function casting(g,id,target,bond=1){
  const p=g.player,skill=g.active.get(id),level=skill.level||1;
  const [, ,radius,base,life]=arts[id],linked=bond>1;
  const angle=Math.atan2(target.y-p.y,target.x-p.x);
  const atPlayer=id==='bladeWave'||id==='bladeRing'||id==='bladeBreak';
  const at=atPlayer?p:target;
  const spread=linked&&(id==='bladeRing'||id==='bladeRain')?1.25:1;
  const a={weaponId:id,x:at.x,y:at.y,angle,r:radius*reachScale(g)*spread,bond:linked,
    start:g.time,attack:base*(1+.2*(level-1))*(1+(g.buffs?.power||0))*bond};
  if(id==='bladeWave')a.r=runupLength(p,angle,a.r,g.world.barriers,0);
  const duration=life||a.r/840;
  if(duration<=0)return false;
  if(!g.previewDps){
    // 完全重合的同帧双发只绘制羁绊版本，两个伤害实例均保留。
    const slot=linked&&skill.firedAt===g.time?g.fx.findIndex(f=>f.kind==='sword'&&!f.bond&&
      f.weaponId===id&&f.life===f.max&&f.angle===angle&&f.x===a.x&&f.y===a.y):-1;
    if(slot>=0||g.fx.length<126)g.fx[slot<0?g.fx.length:slot]={kind:'sword',...a,life:duration,max:duration,fromX:p.x,fromY:p.y};
  }
  if(!linked){skill.firedAt=g.time;skill.angle=angle;}
  g.hooks?.cast?.(id,angle);
  const defer=()=>{
    a.world=g.world;a.walls=g.world.duelWalls;
    (g.swordActions??=[]).push(a);
  };
  switch(id){
    case 'bladeWave':a.hit=new Set();a.last=0;defer();break;
    case 'bladeRain':a.pulses=0;defer();break;
    case 'bladeBreak':defer();break;
    case 'bladeRing':circle(g,a,e=>land(g,a,e));break;
    case 'bladeWeak':
      circle(g,a,e=>{
        e.weakPower=.18+.03*(level-1);
        e.weakUntil=Math.max(e.weakUntil||0,g.time+3.5+(linked?2:0));
        land(g,a,e);
      });
      break;
    case 'bladeDrain':{
      if(target.dead)break;
      target.drainPower=.1+.02*(level-1);
      target.drainUntil=Math.max(target.drainUntil||0,g.time+3+(linked?2:0));
      // 每窃取一点攻击强化 8%，上限 35%。同一时刻反复命中不累加。
      const bonus=Math.min(.35,(target.damage||0)*target.drainPower*.08);
      p.drainPower=p.drainUntil>g.time?Math.max(p.drainPower,bonus):bonus;
      p.drainUntil=Math.max(p.drainUntil||0,target.drainUntil);
      land(g,a,target);
      break;
    }
    case 'bladeEcho':
      echo(g,a,target);
      if(linked){a.target=target;defer();}
      break;
  }
  return true;
}

// 伤害判定不依赖绘图队列。剑气以整帧扫过的线段判定，剑雨固定落点重查每段。
function pending(g,a){
  if(a.world!==g.world||a.walls!==g.world.duelWalls)return false;
  const age=g.time-a.start+1e-9;
  if(a.weaponId==='bladeWave'){
    const next=Math.min(age*840,a.r),c=Math.cos(a.angle),s=Math.sin(a.angle);
    for(const e of g.targets){
      if(e.dead||a.hit.has(e))continue;
      const x=e.x-a.x,y=e.y-a.y,d=x*c+y*s,m=body(e);
      if(d<a.last-m||d>next+m||Math.abs(x*s-y*c)>(a.bond?44:26)+m||!clear(g,a,e))continue;
      a.hit.add(e);land(g,a,e);
    }
    a.last=next;
    return next<a.r;
  }
  if(a.weaponId==='bladeRain'){
    while(a.pulses<3&&age>=.12+.15*a.pulses){
      circle(g,a,e=>land(g,a,e));a.pulses++;
    }
    return a.pulses<3;
  }
  if(a.weaponId==='bladeBreak'){
    if(age<.11)return true;
    circle(g,a,e=>{
      const dx=e.x-a.x,dy=e.y-a.y;
      if(dx*Math.cos(a.angle)+dy*Math.sin(a.angle)>=Math.hypot(dx,dy)*.743-body(e))land(g,a,e);
    });
  }
  if(a.weaponId==='bladeEcho'){
    if(age<.16)return true;
    if(g.targets.includes(a.target)&&clear(g,a,a.target))echo(g,a,a.target);
  }
  return false;
}
export function stepArts(g,dt){
  if(g.setup?.hero!=='yuzu')return;
  stepSword(g,dt);
  if(!g.active?.has('citrus'))return;
  if(g.swordActions?.length)g.swordActions=g.swordActions.filter(a=>pending(g,a));
  const tick=swordTick(g,dt),reach=reachScale(g);
  for(const [id,skill] of g.active){
    const spec=arts[id];
    if(!spec)continue;
    skill.wait=(skill.wait||0)-tick;
    if(skill.wait>0)continue;
    const target=find(g,id,spec[1]*reach);
    skill.wait=target&&casting(g,id,target)?spec[0]*intervalScale(g):.11;
  }
  if(g.time<(g.bondWaitUntil||0))return;
  for(const [a,b,name,cooldown,mult,color,accent] of pairs){
    if(!g.active.has(a)||!g.active.has(b))continue;
    const ready=g.bondReady??=new Map();
    if(g.time<(ready.get(a)||0))continue;
    const range=Math.min(arts[a][1],arts[b][1])*reach;
    const target=find(g,a,range);
    if(!target){ready.set(a,g.time+.12);continue;}
    casting(g,a,target,mult);
    casting(g,b,target,mult);
    ready.set(a,g.time+cooldown);
    g.bondWaitUntil=g.time+.4;
    const warm=g.player.trueUntil>g.time;
    g.hooks?.bond?.({a,b,name,cooldown,color:warm?'#ff4668':color,accent:warm?'#71caff':accent},target);
    break;
  }
}

