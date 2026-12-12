import {crackPlate,rerollDuelist,protects} from './wave-elites.js';
import {bossScale,strikePoise} from './poise.js';
import { defenseOf, damageClass } from './defenses.js';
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

// 王权只在命中时放大一次，剑术、羁绊、遗物和伤害预演共享本次结算。
const CROWN_MULTIPLIER=1.5;

export function hit(game,target,amount,source=game.player,origin=true){
  if(target.dead)return;
  // 本次命中先按原有状态结算，打满后的下一段才吃易伤。
  const pressure=amount,scale=bossScale(target);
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
    // 选牌预演按双倍暴击的期望值比较，不读取实战随机数。五瓣共鸣的固定值在暴击之后结算。
    const preview=game.previewDps===true,critPower=2;
    const chance=(buffs.get('swordEdge')||buffs.get('crit')||0)*.07;
    critical=!preview&&chance>0&&Math.random()<chance;
    const critScale=preview?1+chance*(critPower-1):critical?critPower:1;
    amount*=(1+bonus)*critScale*(target.boss?1+(game.buffs?.bane||0):1);
    if(buffs.has('cadence')){
      target.beats=((target.beats||0)+1)%5;
      if(!target.beats){
        resonance=true;
        amount+=16*buffs.get('cadence');
        burst(game,target.x,target.y,33,'#dbb2ff',.34,'fxPrism');
      }
    }
  }
  // 先完成增伤、暴击和连击，再按本次攻击的属性统一减免一次。
  const kind=damageClass(origin,game),def=defenseOf(target.type,target);
  if(kind==='true')amount*=CROWN_MULTIPLIER;
  else amount*=1-(kind==='physical'?def.armor:def.resist);
  // 先结算本次命中的有效伤害，再用剩余生命计算霜裂，避免过量伤害或重复归属。
  amount*=scale;
  if(kind!=='true'&&protects(game,target))amount*=.65;
  if(target.plates>0)amount=crackPlate(game,target,amount);
  const effective=Math.min(target.hp,amount);
  game.damageLog?.record(origin,effective);
  if(game.setup?.hero==='ice'&&target.boss&&!target.frostBreach){
    target.frostBreach=true;
    const breach=45*(1-def.resist)*scale;
    game.damageLog?.record('trait',Math.min(breach,target.hp-effective));
    amount+=breach;
    burst(game,target.x,target.y,62,'#b9faff',.54,'fxIceCrown');
  }
  target.hp=Math.max(0,target.hp-amount);
  target.hurt=.20;
  if(critical||resonance)target.heavyUntil=game.time+.12;
  if(origin!=='bomb')game.hooks?.sound?.(critical||resonance?'crit':'hit',target);
  target.hitAngle=Math.atan2(target.y-source.y,target.x-source.x);
  const cutKind=game.setup?.hero==='yuzu'&&origin&&origin!=='bomb'&&origin!=='trait'
    ?(origin==='citrus'?(game.player?.swordPose?.kind??2):origin):null;
  // 同一目标的连招伤害分列，保留每段的数值和命中位置。
  let lane=0;
  if(cutKind!=null){
    const n=game.time-(target.lastCut??-1)<.44?((target.cutSlot||0)+1)%5:0;
    lane=[0,-1,1,-2,2][n];target.cutSlot=n;target.lastCut=game.time;
  }
  if(game.fx.length<100)game.fx.push({cutKind,lane,kind:'number',damage:true,damageClass:kind,heavy:critical||resonance,finish:target.hp<=0,angle:target.hitAngle,
    x:target.x,y:target.y-15,text:Math.ceil(amount)+(critical?'!':''),
    color:farInk?'#c6b4ff':critical?'#ffab62':resonance?'#ecacff':target.boss?'#f1cc84':'#daf8e9',life:.55,max:.55});
  if(target.hp>0){
    if(target.variant==='duelist'&&effective>0)rerollDuelist(target);
    if(target.boss)strikePoise(game,target,origin,pressure);
    return;
  }
  target.dead=true;
  game.kill(target);
}
