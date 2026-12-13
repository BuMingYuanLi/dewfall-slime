import {enemyPower} from './sword-arts.js';
import {intel,nextMode} from './encounters.js';
import {blockedBy,runupLength,standOutside} from './barriers.js';
import {dist} from './combat-core.js';
import {bossAttack} from './combat.js';
const TAU=2*Math.PI;
const clamp=t=>Math.min(1,Math.max(0,t));
const aimAt=(e,p)=>Math.atan2(p.y-e.y,p.x-e.x);
const point=(p,a,d)=>({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d});

// 动作和攻击独立配置。起手、持续和硬直均按战斗时钟推进。
export const attacks={
  laser:['横扫','fan',1.1,1.56,.65],twin:['双向扫击','fan',1.15,1.65,.72],
  rush:['二连冲撞','charge',.85,.58,.39],trample:['三连冲撞','charge',.74,.54,.37],
  leap:['跃击','slam',.55,.82,.68],doubleLeap:['连续跃击','slam',.48,.75,.48],
  summon:['召唤援军','nova',1.21,.3,.68],spiral:['螺旋弹幕','nova',.84,1.7,.53],
  flail:['链锤横扫','slam',.95,1.28,.55],quake:['裂地冲锋波','slam',.92,.81,.55],
  fan:['扇形齐射','fan',.78,.14,.49],nova:['星爆','nova',.86,.14,.54]
};
export function startAttack(g,e,skill=nextMode(e),leg=0){
  const [label,mode,wind,duration,recovery]=attacks[skill];
  // 蓄力前短距截击，预警一旦出现，方向和落点就不再跟着玩家变化。
  let p=g.player;
  if(g.world.duelWalls&&dist(e,p)>60&&['rush','trample','leap','doubleLeap','fan'].includes(skill)){
    const vx=p.vxSample||0,vy=p.vySample||0;
    // 只在起手取样一次。连续冲撞每段重新锁定，预警后绝不转弯。
    const windup=leg?.49:wind;
    const predict=(skill==='leap'||skill==='doubleLeap') ? .59 : windup*.65;
    const lead=Math.min(predict+(e.enraged?.05:0),112/(Math.hypot(vx,vy)||1));
    const next={x:p.x+vx*lead,y:p.y+vy*lead};
    if(!blockedBy(e,next,g.world.barriers)&&!blockedBy(p,next,g.world.barriers))p=next;
  }
  const angle=aimAt(e,p),spec=intel(e.type);
  const a=e.action={skill,mode,label,leg,angle,aim:{x:p.x,y:p.y},from:{x:e.x,y:e.y},
    time:0,wind:leg?.49:wind,duration,recovery,struck:false,beat:0,spec,
    radius:mode==='charge'?e.size*.25+12:skill==='doubleLeap'?93:112};
  // 蓄力音与判定同长，连招缩短前摇时音高同步抬升。
  g.hooks?.sound?.('windup',e,1/a.wind);
  e.flip=p.x<e.x;
  a.leaping=skill==='leap'||skill==='doubleLeap';
  a.sweep=skill==='laser'||skill==='twin'||skill==='flail';
  if(mode==='charge'){
    const max=Math.min(skill==='rush'?338:386,dist(e,p)+95);
    a.range=runupLength(e,angle,max,g.world.barriers,e.size*.18);
    a.label=label+' '+(leg+1)+'/'+(skill==='rush'?2:3);
    a.duration=Math.max(.12,a.range/(skill==='rush'?555:690));
    a.repeats=skill==='rush'?2:3;
  }
  if(a.leaping){
    a.repeats=skill==='leap'?1:2;
    if(a.repeats>1)a.label=label+' '+(leg+1)+'/2';
    standOutside(a.aim,g.world.barriers,e.size*.18);
  }
  // 把连招末段之后的一部分走位时间移到收招，保留躲完再反击的时间。
  if(g.world.duelWalls&&!(leg+1<a.repeats)){
    a.opening=e.enraged?.09:.16;
    a.recovery=e.pressure?Math.max(.32,recovery*(e.enraged?.61:.75)):recovery+a.opening;
  }
  if(e.guardian)a.recovery=Math.max(.31,a.recovery*.70);
  if(skill==='summon'){
    if(g.world.duelWalls||g.rush)a.label='封印爆裂';
    const n=e.enraged?4:3;
    a.gates=Array.from({length:n},(_,i)=>{
      const q=point(e,angle+(i-(n-1)/2)*1.04,164);
      standOutside(q,g.world.barriers,24);return q;
    });
  }
  a.span=skill==='flail'?1.9:skill==='twin'?1.13:.89;
  if(a.sweep||skill==='quake')a.rays=rays(g,e,a,0);
  return a;
}

// 以前在 450 以外完全停手。近战跨场追击，远程在玩家站位两侧预告落点。
export function closeDistance(g,e){
  const p=g.player;
  e.tactic++;
  if(e.pattern==='charge')return startAttack(g,e,'rush');
  if(e.pattern==='slam'||(e.pattern==='cycle'&&e.tactic%2))return startAttack(g,e,'leap');
  const a=startAttack(g,e,'summon');
  a.label=e.pattern==='fan'?'交错落印':'环形封路';
  const n=e.enraged?4:3,angle=a.angle;
  const side=e.tactic%2?1:-1;
  a.gates=Array.from({length:n},(_,i)=>{
    const offset=e.pattern==='fan'?angle+Math.PI*.5*(i%2?side:-side):angle+Math.PI*2*i/(n-1);
    const q=point(a.aim,offset,i===0?0:i===3?216:123);
    standOutside(q,g.world.barriers,24);
    return q;
  });
  return a;
}

// 射线长度和朝向由表现与命中共用。主角脚底到线段的最近距离用于判定。
function rays(g,e,a,t){
  const flail=a.skill==='flail',quake=a.skill==='quake',twin=a.skill==='twin';
  const span=a.span;
  const offset=(2*t-1)*span*(e.tactic%2?1:-1);
  const offsets=quake?[-.43,0,.43]:twin?[offset,-offset]:[offset];
  return offsets.map(delta=>{
    const angle=a.angle+delta,limit=flail?215:quake?468:635;
    const length=runupLength(e,angle,limit,g.world.barriers,0);
    const start=quake?Math.min(length,limit*t):flail?Math.max(0,length-68):0;
    const end=quake?Math.min(length,start+91):length;
    return {angle,start,end,length,width:flail?32:quake?19:twin?9:13};
  });
}
function touches(p,origin,angle,start,end,width){
  const dx=p.x-origin.x,dy=p.y-origin.y,c=Math.cos(angle),s=Math.sin(angle);
  const u=Math.max(start,Math.min(end,c*dx+s*dy));
  return Math.hypot(dx-c*u,dy-s*u)<=width;
}
// 记录施放瞬间的形态，换阶段后不会改变已飞出的弹幕。
function imprint(g,e,q,r,life,angle=0){
  g.fx.push({kind:'signature',bossType:e.type,awakened:e.enraged,x:q.x,y:q.y,r,angle,life,max:life});
}
function fire(g,e,a){
  const {spec,skill}=a;
  const cue={twin:'laser',trample:'rush',doubleLeap:'leap',nova:'pulse',fan:'spark',spiral:'pulse'}[skill]||skill;
  g.hooks?.sound?.(cue,e,skill==='twin'?.95:skill==='trample'?1.23:1);
  if(skill==='fan'||skill==='nova')bossAttack(g,e,a);
  if(a.gates&&(g.world.duelWalls||g.rush)){
    // 封场期间保留原召唤动作与节奏，改为延时爆裂，绝不生成援军。
    for(const q of a.gates)g.zones.push({...q,r:78,wait:1,max:1,color:spec.color,style:'meteor',damage:enemyPower(g,e),owner:e});
  }else if(a.gates){
    let remaining=Math.min(7-g.targets.filter(t=>t.master===e&&!t.dead).length,g.phase.cap+6-g.targets.length);
    for(const q of a.gates){
      if(remaining--<=0)break;
      const minion=g.spawn(spec.minion,q.x,q.y);
      minion.master=e;minion.attackWait=1.1;
      minion.hp=minion.maxHp=Math.ceil(minion.hp*.76);
      imprint(g,e,q,56,.5);
    }
  }
  if(!a.leaping)imprint(g,e,e,e.size*.72,.42);
}
export function stepAttack(g,e,dt){
  const a=e.action,p=g.player,b=g.world.barriers;
  const previous=a.time;
  a.time+=dt;
  if(a.time<a.wind)return;
  if(!a.struck){a.struck=true;fire(g,e,a);}
  const elapsed=a.time-a.wind,t=clamp(elapsed/a.duration);
  if(previous<a.wind+a.duration){
    if(a.sweep||a.skill==='quake'){
      // 低帧率下也沿扫过的弧线检测，避免跳过近距离或远端目标。
      const last=clamp((previous-a.wind)/a.duration);
      const samples=Math.max(1,Math.ceil((t-last)*90));
      for(let i=1;i<=samples;i++){
        a.rays=rays(g,e,a,last+(t-last)*i/samples);
        if(a.rays.some(r=>r.end>r.start&&touches(p,e,r.angle,r.start,r.end,r.width+8))&&!blockedBy(e,p,b))g.hurt(enemyPower(g,e),'magic');
      }
    }else if(a.mode==='charge'){
      const old=dist(e,a.from),d=a.range*t;
      Object.assign(e,point(a.from,a.angle,d));
      if(touches(p,a.from,a.angle,old,d,a.radius)&&!blockedBy(e,p,b))g.hurt(enemyPower(g,e));
      if(elapsed>=a.beat){a.beat+=.078;imprint(g,e,e,52,.31,a.angle);}
    }else if(a.leaping){
      const u=t*t*(3-2*t);
      e.x=a.from.x+(a.aim.x-a.from.x)*u;e.y=a.from.y+(a.aim.y-a.from.y)*u;
      e.lift=4*t*(1-t)*178;
      if(t===1){
        g.hooks?.sound?.('boom',e);
        if(dist(p,e)<a.radius&&!blockedBy(p,e,b))g.hurt(enemyPower(g,e)*1.2);
        imprint(g,e,e,a.radius,.57);
        for(let i=0;i<7;i++){
          const q=point(e,i*TAU/7,a.radius*.67);
          imprint(g,e,q,42,.39,i*TAU/7);
        }
      }
    }else if(a.skill==='spiral'){
      const n=e.enraged?4:3;
      while(a.beat<=Math.min(elapsed,a.duration)){
        for(let i=0;i<n;i++){
          const r=a.angle+i*TAU/n+a.beat*(e.tactic%2?1.72:-1.72);
          g.shots.push({x:e.x,y:e.y,vx:Math.cos(r)*202,vy:Math.sin(r)*202,r:6,damage:enemyPower(g,e)*.68,
            life:2.85,color:a.spec.color,hostile:true,elite:true,bossType:e.type,awakened:e.enraged});
        }
        g.hooks?.sound?.('enemyShot',e,1+a.beat*.24);
        a.beat+=.205;
      }
    }
  }
  if(elapsed>=a.duration+a.recovery){
    if(a.leg+1<a.repeats&&dist(p,e)<610){startAttack(g,e,a.skill,a.leg+1);return;}
    e.action=null;e.lift=0;
    e.attackWait=e.phasePending?.39:
      g.world.duelWalls?(e.pattern==='cycle'?.94:1.27)*(e.enraged?.57:1)-(a.opening||0):
      (e.pattern==='cycle'?1.46:1.88)*(e.enraged?.63:1);
    // 每轮攻击后只留短暂移位，用下一招自己的前摇提示玩家。
    if(e.pressure)e.attackWait=e.enraged?.08:.22-.02*e.pressure;
    else if(e.guardian)e.attackWait=e.enraged?.16:.28;
  }
}
