import {actives} from '../data/skills.js';
import {giftsFor} from '../data/hero-gifts.js';
import {standOutside} from './barriers.js';

// 满条单位为一次标准输出所需的秒数。只有命中会涨条，脱战既不自动涨条也不清空。
export const BREAK_AT=9, STAGGER=3;
const capacity=2.55, refill=1.13;
export const newPoise=()=>({value:0,left:0,reserve:capacity,stamp:null,hits:{}});
export const bossScale=e=>!e.boss?1:e.poise?.left>0?1.10:.80;

// 持续与多段招式按单次脉冲计算，不把召唤冷却当作每一发的蓄力。
const pulse={
  snare:1,cocoon:1,obelisk:1.18,relay:1.18,bloom:.82,beacon:1.1,spring:1.12,flock:.8,
  fox:1,glacier:.48,sun:1.1,gong:1.4,crescent:.84,echo:.64,
  citrus:.78,royalWhirl:.24,bladeRing:1.62,bladeWave:1.09,bladeBreak:1.71,
  bladeEcho:.86,bladeRain:.73,bladeWeak:2.68,bladeDrain:3.2,
  trait:.45,bomb:1.45
};
export function impact(s,time,id,base){
  const period=pulse[id]??actives[id]?.cooldown??.65;
  const prev=s.hits[id],gap=prev?Math.max(0,time-prev.at):period;
  // 一轮齐射的后续弹丸只分摊少量额外冲击。没有逐弹保底，拆成几十段也不能无限放大。
  const chain=gap<.09?(prev?.chain||0)+1:0;
  const dt=Math.min(period,gap+(chain?period*.09*Math.pow(.55,chain-1):0));
  s.hits[id]={at:time,chain};
  const weight=Math.pow(dt,.91)*Math.pow(Math.min(6,base/20),.19);
  // 全技能共用一个可恢复的爆发额度。密集命中的超额部分递减，普通单招基本不受影响。
  const elapsed=s.stamp==null?0:Math.max(0,time-s.stamp);
  const room=Math.min(capacity,s.reserve+refill*elapsed);
  s.stamp=time;s.reserve=Math.max(0,room-weight);
  return Math.min(room,weight)+.045*Math.max(0,weight-room);
}

export function strikePoise(g,e,id,base){
  if(!e.boss||e.dead||!(base>0))return;
  const s=e.poise??=newPoise();
  if(s.left>0)return;
  const crown=id&&g.setup?.hero==='yuzu'&&g.player.trueUntil>g.time;
  const amount=impact(s,g.time,id||'field',base)*(crown?giftsFor('yuzu')[1].impact:1);
  s.value=Math.min(BREAK_AT,s.value+amount);
  if(s.value<BREAK_AT)return;
  s.left=STAGGER;
  // 中断未出手的招式、跳跃和后续落点。已经飞出的弹幕保留。
  e.action=null;e.maneuver=null;e.moving=false;e.lift=0;e.arrival=0;e.attackWait=.48;
  if(g.world?.barriers?.length)standOutside(e,g.world.barriers,e.size*.18);
  if(g.zones)g.zones=g.zones.filter(z=>z.owner!==e);
  if(!g.previewDps){
    g.hooks?.sound?.('crit',e);
    g.fx.push({kind:'number',x:e.x,y:e.y-e.size*.57,text:'失衡  +10%',color:'#fff0a0',life:.85,max:.85});
  }
}

export function stepPoise(e,dt){
  const s=e.poise;
  if(!(s?.left>0))return false;
  s.left=Math.max(0,s.left-dt);
  if(s.left<1e-8)e.poise=newPoise();
  return true;
}

// 选牌时转为相对时间，不能修改实局或让不同选项共用一次命中的余额。
export function copyPoise(state,now=0){
  if(!state)return newPoise();
  const hits={};
  for(const [id,v] of Object.entries(state.hits))hits[id]={at:v.at-now,chain:v.chain};
  return {...state,stamp:state.stamp==null?null:state.stamp-now,hits};
}
