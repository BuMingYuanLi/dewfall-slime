import {stages} from '../data/stages.js';
import {leaders} from '../engine/build-advice.js';

// 数值只留在估算器。选牌时战斗冻结，采集同一批目标和当前已装备的技能。
function guardSnapshot(e){
  const a=e.maneuver||e.action;
  if(!a)return null;
  const {time,wind,duration,recovery,last}=a;
  return {time,wind,duration,recovery,last,special:!!e.maneuver,
    motions:a.motions?.map(m=>({start:m.start})),timers:a.timers?.map(x=>({time:x.time,done:x.done}))};
}
export function snapshotOf(g){
  const p=g.player;
  const pack=[];
  let nearest=null,range=Infinity,near=0,boss=false;
  for(const e of g.targets){
    if(e.dead)continue;
    const d=Math.hypot(e.x-p.x,e.y-p.y);
    if(e.boss&&!boss){boss=true;range=Infinity;}
    if(d<=440){near++;if(!e.boss)pack.push({type:e.type,d});}
    if((e.boss||!boss)&&d<range){range=d;nearest=e;}
  }
  return {stageId:Object.keys(stages).find(key=>stages[key]===g.stage)||g.stageId,
    enemyTypes:pack.sort((a,b)=>a.d-b.d).slice(0,8).map(e=>e.type),
    drainLeft:Math.max(0,(p.drainUntil||0)-g.time),drainPower:p.drainPower,swordWait:p.swordWait,swordStep:p.swordStep,swordSpent:p.swordSpent,
    swordPose:p.swordPose&&{...p.swordPose,start:p.swordPose.start-g.time},
    trueLeft:Math.max(0,(p.trueUntil||0)-g.time),readyIn:Math.max(0,(p.swordReady||0)-g.time),
    // 只记录已预告的一招，不猜测尚未确定的下一招。
    bossAction:boss?guardSnapshot(nearest):null,
    bossType:boss?nearest?.type:undefined,hero:g.setup.hero,meta:{...g.meta},boss,near,range:nearest?range:200,
    buffs:{...g.buffs},heatLeft:Math.max(0,(g.heatUntil||0)-g.clock),dashWait:p.dashWait,moving:!!p.moving,
    hpRatio:p.hp/p.maxHp,enemyHpRatio:nearest?nearest.hp/nearest.maxHp:1,heroLevel:g.level,
    relics:[...g.relics],traitCount:g.traitCount,terrainUses:g.terrainUses,
    rush:p.rush,fizz:p.fizz,tailwind:p.tailwind,dash:p.dash,
    relicState:Array.from(g.relicState||[],([id,state])=>[id,{...state,next:Math.max(0,(state.next||0)-g.time)}]),
    bondReady:Array.from(g.bondReady||[],([id,at])=>[id,Math.max(0,at-g.time)]),
    bondWait:Math.max(0,(g.bondWaitUntil||0)-g.time),clock:g.clock,rerolls:g.rerolls,passive:[...g.passive],
    active:[...g.active].map(([id,s])=>[id,{level:s.level,ultimate:!!s.ultimate,wait:s.wait||0,deployWait:s.deployWait||0}])};
}
// 不将防御、经验和拾取效果虚报成增伤。并列时优先主力，其余按牌面顺序。
export function bestCard(g,options,deltas){
  if(deltas.length!==options.length||!deltas.every(Number.isFinite))return -1;
  const peak=Math.max(...deltas);
  if(!(peak>.0001))return -1;
  const lead=leaders(g);
  const i=options.findIndex((o,k)=>Math.abs(deltas[k]-peak)<1e-7&&lead.includes(o.id));
  return i===-1?deltas.indexOf(peak):i;
}

let worker,serial=0,pending=null;
function display(id,deltas){
  if(pending?.id!==id)return;
  const {g,options,body}=pending;
  pending=null;
  if(g.status!=='choice'||!body.closest('dialog[open][data-type="choice"]'))return;
  const best=bestCard(g,options,deltas);
  const button=body.querySelector('[data-option="'+best+'"]');
  if(!button)return;
  const tag=document.createElement('span');
  tag.className='best-damage';tag.textContent='★ 伤害提升最高';
  button.appendChild(tag);
}
function fallback(){
  worker?.terminate();worker=null;
  const job=pending;
  if(!job)return;
  import('../engine/dps-preview.js').then(({estimateDraft})=>{
    if(pending===job)display(job.id,estimateDraft(job.snapshot,job.options));
  }).catch(()=>{if(pending===job)pending=null;});
}
export function cancelDraft(){pending=null;}
export function rateDraft(g,options,body){
  const id=++serial,snapshot=snapshotOf(g);
  pending={id,g,options,body,snapshot};
  try{
    if(!worker){
      worker=new Worker(new URL('../engine/draft-worker.js',import.meta.url),{type:'module'});
      worker.onmessage=({data})=>display(data.id,data.deltas);
      worker.onerror=()=>fallback();
    }
    worker.postMessage({id,snapshot,options});
  }catch{fallback();}
}
