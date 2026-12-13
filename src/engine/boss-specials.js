import {wildCounters} from './wild-counters.js';
import {frontierCounters} from './frontier-counters.js';
import {enemyPower} from './sword-arts.js';
import {wildSpecials} from './wild-specials.js';
import {frontierSpecials} from './frontier-specials.js';
import {intel} from './encounters.js';
export const counters={...wildCounters,...frontierCounters};
export const signatures={...wildSpecials,...frontierSpecials};
const copy=({x,y})=>({x,y}),clamp=t=>Math.min(1,Math.max(0,t));
function inArena(d,p,pad=38){
  return {x:Math.max(d.left+pad,Math.min(d.right-pad,p.x)),y:Math.max(d.top+pad,Math.min(d.bottom-pad,p.y))};
}
// 线段和端部共用胶囊判定。预警的外边界就是玩家脚底的判定边界。
export function reaches(p,z){
  const {a,b,r,hole}=z;
  const x=b.x-a.x,y=b.y-a.y;
  const t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1));
  const d=Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y);
  return d<=r&&d>=hole;
}
export function startSignature(g,e){
  // 每轮依次施展两招，切换阶段不重置。招式被破韧打断后仍推进轮次。
  const step=e.specialCount||0,second=step%2===1;
  const profile=(second?counters:signatures)[e.type],d=g.duel;
  if(!profile||!d||d.exit!==undefined||!g.world.duelWalls||e.action||e.maneuver||e.guardian)return false;
  const [label,hint,mode,create]=profile;
  const boss=copy(e),player=copy(g.player),center=copy(d);
  const angle=Math.atan2(player.y-boss.y,player.x-boss.x),x=Math.cos(angle),y=Math.sin(angle);
  const m=e.maneuver={skill:e.type,second,mode,label,hint,time:0,wind:Infinity,duration:0,recovery:e.pressure?(e.enraged?.35:.48):(e.enraged?.90:1.05),
    zones:[],motions:[],timers:[],last:0,color:intel(e.type).color,spent:false};
  e.phasePending=false;e.specialCount=step+1;
  e.moving=false;e.flip=player.x<boss.x;
  function zone(a,b,r,hole,time,kind){
    const z={kind,a,b,r,hole,time,shown:Math.max(m.time,time-.89),spent:false};
    m.zones.push(z);
    m.wind=Math.min(m.wind,time);
    m.last=Math.max(m.last,time);
    m.duration=m.last-m.wind+.18;
    return z;
  }
  function travel(kind,point,start,end,r){
    const dst=inArena(d,point,Math.max(41,e.size*.22));
    const src=m.motions.at(-1)?.dst||boss;
    const z=kind==='jump'?zone(dst,dst,r,0,end,kind):zone(src,dst,r,0,start,kind);
    z.end=end;z.shown=Math.max(m.time,Math.min(z.shown,start-.23));
    m.motions.push({kind,start,end,src,dst,z});m.last=Math.max(m.last,end);
    m.duration=m.last-m.wind+.18;
  }
  const s={boss,player,center,side:Math.floor(step/2)%2?1:-1,rage:!!e.enraged,
    // 调用时只读取已经采样的移动速度。返回独立坐标，预警开始后不追踪。
    lead:seconds=>{
      const p=g.player,vx=p.vxSample||0,vy=p.vySample||0;
      const t=Math.min(seconds,116/(Math.hypot(vx,vy)||1));
      return inArena(d,{x:p.x+t*vx,y:p.y+t*vy});
    },
    // 只在横向移动占主导时沿切向外推。瞄准当前这一步，变向和停步均可骗过预判。
    orbit:seconds=>{
      const p=g.player,dx=p.x-e.x,dy=p.y-e.y,len=Math.hypot(dx,dy);
      if(len<66)return s.lead(.29);
      const vx=p.vxSample||0,vy=p.vySample||0;
      const tangent=(dx*vy-dy*vx)/len,radial=(dx*vx+dy*vy)/len;
      if(Math.abs(tangent)<Math.max(82,Math.abs(radial)))return s.lead(.41);
      const angle=Math.atan2(dy,dx)+Math.max(-1.42,Math.min(1.42,tangent*seconds/len));
      return inArena(d,s.radial(e,len,angle));
    },
    at:(f,r,p=player)=>({x:p.x+x*f-y*r,y:p.y+y*f+x*r}),
    radial:(p,r,t)=>({x:p.x+r*Math.cos(t),y:p.y+r*Math.sin(t)}),
    disc:(p,r,t)=>zone(p,p,r,0,t,'disc'),
    ring:(p,r,h,t)=>zone(p,p,r,h,t,'ring'),
    lane:(a,b,r,t)=>zone(a,b,r,0,t,'lane'),
    jump:(p,start,end,r)=>travel('jump',p,start,end,r),
    rush:(p,start,end,r)=>travel('rush',p,start,end,r),
    delay:(time,fn)=>m.timers.push({time,fn})
  };
  create(s);
  g.hooks?.notice?.(e.name+' · '+label,hint);
  g.hooks?.sound?.('windup',e,.92);
  return true;
}
export function stepSignature(g,e,dt){
  const m=e.maneuver;
  if(!m)return;
  if(!g.world.duelWalls||!g.duel||e.dead){e.lift=0;e.maneuver=null;return;}
  const prev=m.time;
  m.time+=dt;
  for(const event of m.timers){
    if(!event.done&&m.time>=event.time){event.done=true;event.fn(copy(g.player));}
  }
  e.lift=0;
  const strike=z=>{
    // 闪避只躲开当次命中。后续落点仍需避让，实际受击或护盾格挡后整套停止伤害。
    if(m.spent||g.player.invuln>0||!reaches(g.player,z))return;
    // 一个完整专属连招最多吃一次伤害，预警密集处不叠伤。
    g.hurt(enemyPower(g,e)*1.16,['slam','charge','sweep'].includes(m.mode)?'physical':'magic');m.spent=true;
  };
  for(const move of m.motions){
    const {kind,start,end,src,dst,z}=move;
    if(m.time<start||prev>=end)continue;
    const t=clamp((m.time-start)/(end-start)),last=copy(e);
    e.x=src.x+(dst.x-src.x)*t;e.y=src.y+(dst.y-src.y)*t;
    if(Math.abs(dst.x-src.x)>5)e.flip=dst.x<src.x;
    if(kind==='jump')e.lift=148*Math.sin(t*Math.PI);
    else strike({...z,a:last,b:copy(e)});
  }
  let sound=false;
  for(const z of m.zones){
    if(z.spent||z.time>m.time)continue;
    z.spent=true;sound=true;
    if(z.kind!=='rush')strike(z);
  }
  if(sound)g.hooks?.sound?.('boom',e,1.14);
  if(m.time>m.last+m.recovery&&!m.timers.some(t=>!t.done)){
    e.maneuver=null;e.lift=0;e.attackWait=e.phasePending?.39:e.enraged?.42:.63;
    if(e.pressure)e.attackWait=e.enraged?.07:.18-.015*e.pressure;
    e.nextSignature=e.phasePending?0:e.tactic+(e.enraged||!m.second?1:2);
  }
}
