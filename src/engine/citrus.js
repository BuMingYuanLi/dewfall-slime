import {rollWhirl} from './whirl-chance.js';
import {whirlTalent} from '../data/whirl.js';
import {giftsFor} from '../data/hero-gifts.js';
import {blockedBy} from './barriers.js';
import {hit} from './combat-core.js';

export const SWORD_DURATION=15;
export const SWORD_COOLDOWN=45;
const range=120,contact=.13,animation=.38;
const sequence=[0,1,2,0,1,3];
const halfAngle=[55,55,95,29].map(degrees=>degrees*Math.PI/180);
const damage=[14,14,12,20];

// 王权按开启时刻计算冷却，暂停、选牌不流逝。所有伤害类型共用命中时的真伤窗口。
export function awakenSword(game){
  const p=game.player,t=game.time;
  if(game.setup?.hero!=='yuzu'||game.status!=='running'||p.hp<=0||p.swordReady>t||p.trueUntil>t)return false;
  p.spiritFacing=p.flip?-1:1;
  p.trueUntil=t+SWORD_DURATION;
  p.swordReady=t+SWORD_COOLDOWN;
  return true;
}

// 开技、剑势都按战斗时钟计算。所有剑术共用剑心、斩将与饮露的结算。
export const reachScale=g=>1+(g.passive.get('swordRange')||0)*.07;
export const intervalScale=g=>1-(g.passive.get('swordTempo')||0)*.06;
export function swordTick(g,dt){
  const heat=Math.min(dt,Math.max(0,(g.heatUntil||0)-(g.clock||0)));
  const rush=(g.passive.get('swordFlow')||0)*.12;
  // 只加速王权窗口内的那部分战斗时间，不改基础间隔，也不让加速跨出窗口。
  const until=g.player.trueUntil||0;
  const overlap=Math.max(0,Math.min(g.time,until)-Math.max(g.time-dt,until-SWORD_DURATION));
  const boost=overlap*((giftsFor(g.setup?.hero)[1]?.tempo||1)-1);
  return (dt+heat*.15+boost*(1+(dt?heat/dt:0)*.15))*(1+(g.buffs?.tempo||0)+(g.player.rush>0?rush:0));
}
export function bladeHit(g,e,base,source,id){
  if(e.dead)return;
  const p=g.player,t=g.time;
  const power=1+(g.passive.get('swordForce')||0)*.12+(p.drainUntil>t?p.drainPower:0);
  const focus=e.boss?1+(g.passive.get('swordFocus')||0)*.14:1;
  const hp=e.hp;
  hit(g,e,base*power*focus,source,id);
  const blood=g.passive.get('swordBlood');
  if(blood&&e.hp<hp&&p.hp>0&&p.hp<p.maxHp&&!(p.bloodAt>t)){
    const n=Math.min(p.maxHp-p.hp,blood*.6);
    p.hp+=n;p.bloodAt=t+1;
    if(!g.previewDps&&g.fx.length<88)g.fx.push({kind:'number',x:p.x,y:p.y-32,life:.5,max:.5,color:'#8dffd5',text:'+'+Number(n.toFixed(1))});
  }
}
function power(game,kind){
  const bonus=1+(game.buffs?.power||0);
  const levels=Math.max(0,Math.min(12,(game.level||1)-1));
  const rank=game.active?.get('citrus')?.level||1;
  return damage[kind]*(1+.045*levels)*(1+.2*(rank-1))*bonus;
}

// 圆形双击跟随角色。回刀重新取得当前位置、目标、墙体和王权状态。
const returnDelay=.145;
function sweep(g,index,angle){
  const p=g.player,royal=p.trueUntil>g.time;
  const r=(royal?whirlTalent.royalRadius:whirlTalent.radius)*reachScale(g);
  const amount=power(g,0)*(index?.95:.75);
  if(!g.previewDps){
    (p.whirlArcs??=[]).push({start:g.time,life:index?.33:.29,index,r,angle,royal});
    g.hooks?.cast?.(index?'whirlReturn':'royalWhirl',angle+index*Math.PI);
  }
  for(const e of g.targets){
    if(e.dead||Math.hypot(e.x-p.x,e.y-p.y)>r+e.size*.18)continue;
    if(!blockedBy(p,e,g.world.barriers))bladeHit(g,e,amount,p,whirlTalent.id);
  }
}
function advanceWhirl(g){
  const p=g.player,arcs=p.whirlArcs;
  if(arcs?.length){
    while(arcs.length&&g.time>=arcs[0].start+arcs[0].life)arcs.shift();
  }
  const ret=p.whirlReturn;
  if(ret&&g.time+1e-9>=ret.at){
    p.whirlReturn=null;
    sweep(g,1,ret.angle);
  }
}

// 起手锁定剑向，触刃时按玩家和敌人的实时位置重新判断。大体型取身体边缘。
function strike(game,pose){
  const p=game.player,barriers=game.world.barriers;
  const amount=power(game,pose.kind),cos=Math.cos(pose.angle),sin=Math.sin(pose.angle);
  const arc=halfAngle[pose.kind];
  for(const e of game.targets){
    if(e.dead)continue;
    const dx=e.x-p.x,dy=e.y-p.y,r=e.size*.18;
    const distance=Math.hypot(dx,dy);
    if(distance>range*reachScale(game)+r)continue;
    if(distance>r){
      const offset=Math.abs(Math.atan2(dy*cos-dx*sin,dx*cos+dy*sin));
      if(offset>arc+Math.asin(r/distance))continue;
    }
    if(!blockedBy(p,e,barriers))bladeHit(game,e,amount,p,'citrus');
  }
}

export function stepSword(game,dt){
  if(game.setup?.hero!=='yuzu')return;
  const p=game.player,t=game.time,pose=p.swordPose;
  advanceWhirl(game);
  if(p.swordWait>0){
    p.swordWait=Math.max(0,p.swordWait-swordTick(game,dt));
  }
  if(pose){
    const elapsed=(t-pose.start)*(pose.rate||1);
    if(!p.swordSpent&&elapsed+1e-9>=contact){
      p.swordSpent=true;
      strike(game,pose);
      // 每次已挥出的普通斩击只抽一次。判定在目标循环之外，命中几个敌人都不重抽。
      if(p.whirl&&rollWhirl(p.whirl,game.level,p.trueUntil>t)){
        p.whirlReturn={at:t+returnDelay,angle:pose.angle};
        sweep(game,0,pose.angle);
      }
    }
    // 高攻速下仍完整播完一斩，避免尚未触刃便被下一式覆盖。
    if(elapsed+1e-9<animation)return;
    p.swordPose=null;
  }
  if(p.swordWait>0)return;
  let nearest=null,gap=Infinity;
  for(const e of game.targets){
    if(e.dead)continue;
    const dx=e.x-p.x,dy=e.y-p.y;
    const d=Math.hypot(dx,dy)-e.size*.18;
    if(d>range*reachScale(game)||d>=gap||blockedBy(p,e,game.world.barriers))continue;
    gap=d;nearest=e;
  }
  if(!nearest)return;
  const index=p.swordStep||0,kind=sequence[index];
  const angle=Math.atan2(nearest.y-p.y,nearest.x-p.x);
  const rate=p.trueUntil>t?giftsFor(game.setup.hero)[1].tempo:1;
  p.swordPose={angle,kind,start:t,rate,reach:range*reachScale(game)};
  p.swordStep=(index+1)%sequence.length;
  p.swordSpent=false;
  p.swordWait=.78*intervalScale(game);
  p.attack=Math.max(p.attack||0,.17);
  game.hooks?.cast?.('citrus',angle);
}
