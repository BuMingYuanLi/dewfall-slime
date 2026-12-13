import {waveHp} from './threat.js';
import {copyPoise,stepPoise} from './poise.js';
import {newWhirl} from './whirl-chance.js';
import { Run } from './run.js';
import { stepSkills } from './combat.js';
import { DamageLog } from './damage.js';
import { grantRelic, triggerRelics } from './boss-relics.js';
import { enemies, stages } from '../data/stages.js';
import { bonuses } from '../data/talents.js';
import { recipes } from '../data/skills.js';

const hz=60,dt=1/hz,seconds=20;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const noop=()=>{};

// 只恢复 Run 的战斗状态。不构造探索世界、地形线程或音画资源，也不复制实局中的对象引用。
function trial(s,card){
  const active=new Map(s.active.map(([id,v])=>[id,{
    level:v.level,ultimate:!!v.ultimate,wait:v.wait||0,deployWait:v.deployWait||0
  }]));
  const passive=new Map(s.passive),stage=stages[s.stageId]||stages.forest;
  const buffs=bonuses(s.meta||{}),clock=s.clock||0;
  const maxHp=(s.hero==='ruby'?100:125)+buffs.vitality+22*(passive.get('heart')||0);
  const p={x:0,y:0,dx:1,dy:0,maxHp,hp:maxHp,dashWait:s.dashWait||0,dash:s.dash||0,invuln:0,rush:s.rush||0,fizz:s.fizz||0,tailwind:s.tailwind||0};
  if(s.hero==='yuzu')Object.assign(p,{swordWait:s.swordWait,swordStep:s.swordStep,swordSpent:s.swordSpent,
    whirl:s.whirl?{...s.whirl}:newWhirl(),whirlReturn:s.whirlReturn&&{...s.whirlReturn},
    drainUntil:s.drainLeft||0,drainPower:s.drainPower||0,swordPose:s.swordPose&&{...s.swordPose},trueUntil:s.trueLeft||0,swordReady:s.readyIn||0});
  const game=Object.assign(Object.create(Run.prototype),{
    previewDps:true,stage,setup:{hero:s.hero},active,passive,buffs,time:0,clock,level:s.heroLevel||1,
    player:p,world:{barriers:[],addPickup:noop},event:{active:false},modal:[],status:'running',
    hooks:{sound:noop,notice:noop,bond:()=>true},damageLog:new DamageLog(active.keys().next().value),
    targets:[],shots:[],traps:[],sentries:[],dives:[],fx:[],relics:new Set(),
    heatUntil:clock+(s.heatLeft||0),kills:0,seeds:0,xp:0,rerolls:0,traitCount:s.traitCount||0,terrainUses:s.terrainUses||0,
    bondWaitUntil:s.bondWait||0,bondReady:new Map(s.bondReady||[])
  });
  for(const id of s.relics||[])grantRelic(game,id);
  // 实局快照中的常驻加成已包含遗物，覆盖而不重复叠加。
  Object.assign(buffs,s.buffs);
  for(const [id,state] of s.relicState||[])if(game.relics.has(id))Object.assign(game.relicState.get(id),state);
  p.hp=p.maxHp*clamp(s.hpRatio??1,0,1);
  if(card){
    game.status='choice';
    const from=card.kind==='fusion'?recipes.find(r=>r.to===card.id)?.from:undefined;
    game.choose(from?{...card,from}:card);
  }
  return game;
}

// 最近的目标与后排错开，给直射、穿透、跳跃和溅射同样的队形。数量限幅，避免密集场景拖慢选牌。
const offsets=[[0,0],[51,6],[18,-52],[66,52],[118,-14],[88,-65],[8,97],[30,-114]];
function formation(g,s){
  const boss=!!s.boss;
  const count=boss?1:clamp(Math.round(s.near||3),1,offsets.length);
  const range=Number.isFinite(s.range)&&(boss||s.near>0)?clamp(s.range,16,620):130;
  const phase=g.stage.phases.filter(v=>v.at<=g.clock).pop()||g.stage.phases[0];
  for(let i=0;i<count;i++){
    const type=boss?(enemies[s.bossType]?s.bossType:g.stage.finalBoss):(enemies[s.enemyTypes?.[i]]?s.enemyTypes[i]:g.stage.mobs[i%g.stage.mobs.length]);
    const def=enemies[type],[x,y]=offsets[i];
    // 主要靶按相同血线从当前血量进入斩杀期，避免高伤方案提前清场。
    // 群战保留一只按本关生命生成的小怪，供击杀、羽爆与遗物结算。
    const elite=boss?null:s.eliteStates?.[i];
    const expendable=count>1&&i===1&&!elite;
    const maxHp=expendable?waveHp(Math.round(def.hp*phase.hp*(1+(s.round||0)*.44)),g.clock):1e8;
    g.targets.push({type,boss,poise:boss?copyPoise(s.poise):null,damage:def.damage,size:def.size,float:def.float,x:range+x,y,maxHp,hp:maxHp,
      ...elite,expendable,start:clamp(s.enemyHpRatio??1,.05,1)});
  }
  return Math.min(110,range*.6);
}

function score(s,card){
  const g=trial(s,card),p=g.player,amplitude=formation(g,s);
  let previous=0,sum=0,samples=0;
  for(let frame=1;frame<=seconds*hz;frame++){
    g.time=frame*dt;g.clock=(s.clock||0)+g.time;
    // 对所有选项重放同一轮接近和撤离，保留风眼等技能造成的额外位移。
    const offset=amplitude*(Math.cos(g.time*Math.PI/5)-1)*.5;
    for(let i=0;i<g.targets.length;i++){
      let e=g.targets[i];
      if(e.dead){
        e=g.targets[i]={type:e.type,damage:e.damage,size:e.size,float:e.float,x:e.x,y:e.y,
          maxHp:e.maxHp,hp:e.maxHp,expendable:true};
      }
      if(e.boss&&stepPoise(e,dt))e.interrupted=true;
      if(e.boss&&!e.interrupted&&s.bossAction){
        const a=s.bossAction,key=a.special?'maneuver':'action';
        const end=(a.special?a.last:a.wind+a.duration)+a.recovery;
        if(a.time+g.time<end){
          if(!e[key])e[key]={...a,timers:a.timers?.map(x=>({...x}))};
          e[key].time=a.time+g.time;
          if(e[key].timers)for(const timer of e[key].timers)if(timer.time<=e[key].time)timer.done=true;
        }else e[key]=null;
      }
      e.x+=offset-previous;
      if(!e.expendable)e.hp=e.maxHp*Math.max(.04,e.start*(1-g.time/seconds));
      if(e.slow>0)e.slow=Math.max(0,e.slow-dt);
    }
    previous=offset;
    p.dashWait-=dt;p.dash=Math.max(0,p.dash-dt);
    p.rush=Math.max(0,(p.rush||0)-dt);p.tailwind=Math.max(0,(p.tailwind||0)-dt);
    p.hp=Math.min(p.maxHp,p.hp+(g.passive.get('mend')||0)*.55*dt);
    if(p.dashWait<=0)g.pressDash({x:1,y:0});
    p.moving=s.moving!==false||p.dash>0;
    triggerRelics(g,'tick',dt);
    stepSkills(g,dt);
    g.fx.length=0;
    // 平均多个截止点，避免最后一发、回镖或炮台终场爆发恰好跨过边界决定排序。
    if(frame>=12*hz&&frame%(hz/2)===0){
      const {total,trait}=g.damageLog.snapshot(g.time);
      sum+=(total+trait)/g.time;
      samples++;
    }
  }
  return sum/samples;
}

// 返回每个选项相对不选牌的预计秒伤变化。保留负数和零，由调用方决定是否推荐。
export function estimateDraft(snapshot,options){
  if(!options.length)return [];
  const baseline=score(snapshot,null);
  return options.map(card=>score(snapshot,card)-baseline);
}
