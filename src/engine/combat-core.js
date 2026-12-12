import { blockedBy } from './barriers.js';

export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

export function closest(targets,source,radius=Infinity,excluded=null,barriers=[]){
  let best=null, distance=radius;
  for(const target of targets){
    if(target.dead||excluded?.has(target))continue;
    const gap=dist(source,target);
    if(gap<distance&&!blockedBy(source,target,barriers)){best=target;distance=gap;}
  }
  return best;
}

export function burst(game,x,y,r,color,seconds=.48,art='fxWater',angle=0){
  game.fx.push({kind:'ring',x,y,r,color,life:seconds,max:seconds,art,angle});
}

export function hit(game,target,amount,source=game.player,origin=true){
  if(target.dead)return;
  let critical=false,resonance=false,farInk=false;
  // 同一目标共享武器连击数。炸弹和角色特性不会触发暴击或叠层。
  if(origin&&origin!=='bomb'&&origin!=='trait'&&game.passive){
    const buffs=game.passive;
    // 分裂弹和召唤物也以玩家的位置计算距离，不按发射点计算。
    farInk=game.setup?.hero==='ink'&&dist(target,game.player)>=180;
    if(farInk)amount*=1.25;
    const bonus=(target.markUntil>game.time?target.markPower:0)
      +(target.slow>0?(buffs.get('shatter')||0)*.16:0)
      +(target.hp<target.maxHp*.4?(buffs.get('hunt')||0)*.24:0);
    critical=buffs.has('crit')&&Math.random()<buffs.get('crit')*.07;
    amount*=(1+bonus)*(critical?2:1)*(target.boss?1+(game.buffs?.bane||0):1);
    if(buffs.has('cadence')){
      target.beats=((target.beats||0)+1)%5;
      if(!target.beats){
        resonance=true;
        amount+=16*buffs.get('cadence');
        burst(game,target.x,target.y,33,'#dbb2ff',.34,'fxPrism');
      }
    }
  }
  // 先结算本次命中的有效伤害，再用剩余生命计算霜裂，避免过量伤害或重复归属。
  const effective=Math.min(target.hp,amount);
  game.damageLog?.record(origin,effective);
  if(game.setup?.hero==='ice'&&target.boss&&!target.frostBreach){
    target.frostBreach=true;
    game.damageLog?.record('trait',Math.min(45,target.hp-effective));
    amount+=45;
    burst(game,target.x,target.y,62,'#b9faff',.54,'fxIceCrown');
  }
  target.hp=Math.max(0,target.hp-amount);
  target.hurt=.20;
  if(origin!=='bomb')game.hooks?.sound?.(critical||resonance?'crit':'hit',target);
  target.hitAngle=Math.atan2(target.y-source.y,target.x-source.x);
  if(game.fx.length<100)game.fx.push({kind:'number',x:target.x,y:target.y-15,text:Math.ceil(amount)+(critical?'!':''),
    color:farInk?'#c6b4ff':critical?'#ffab62':resonance?'#ecacff':target.boss?'#f1cc84':'#daf8e9',life:.55,max:.55});
  if(target.hp>0)return;
  target.dead=true;
  game.kill(target);
}
