import { blockedBy, standOutside, moveBody } from './barriers.js';
import { closest, dist, hit } from './combat-core.js';
import { signature } from './effects.js';
import { rankValue } from '../data/weapon-ranks.js';

const TIER=(game,id)=>game.passive.get(id)||0;
const leaf=['#94e5a0','fxLeaves'], frost=['#a9ebff','fxWater'], fire=['#ffb77f','fxImpact'];
const aimAt=(source,target)=>Math.atan2(target.y-source.y,target.x-source.x);
const targetNear=(game,source,radius,excluded)=>closest(game.targets,source,radius,excluded,game.world.barriers);
const sizeOfArea=(game,radius)=>radius*(1+TIER(game,'still')*.08);
const lifeOfTrap=(game,seconds)=>seconds*(1+TIER(game,'emberRune')*.20);
const rangeOfFamiliar=(game,radius)=>radius*(1+TIER(game,'tailwind')*.10);
const scaled=(school,key,skill,base)=>base*rankValue(school,key,skill.level,100)/100;

export function auraRadius(game,skill){
  return sizeOfArea(game,scaled('area','radius',skill,skill.ultimate?140:106));
}

function blast(game,weaponId,at,radius,damage,[color,art],freeze=0,slowPower=.31,style=null){
  radius=sizeOfArea(game,radius);
  signature(game,style||weaponId,at,radius,0,weaponId);
  for(const target of game.targets){
    if(target.dead||dist(target,at)>=radius+target.size*.18||blockedBy(at,target,game.world.barriers))continue;
    const amount=typeof damage==='function'?damage(target):damage;
    hit(game,target,style==='sun'&&target.burn?amount*2:amount,at,weaponId);
    if(freeze&&!target.dead){
      target.slow=Math.max(target.slow||0,freeze+TIER(game,'still')*.25);
      target.slowPower=Math.max(target.slowPower||0,slowPower);
    }
  }
}

function missile(game,from,angle,{weaponId,speed=540,size=5,damage,life=1.05,pierce=1,color='#80eaff',art='waterBolt',style='water',special}){
  game.shots.push({x:from.x,y:from.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,r:size,
    weaponId,damage,life,color,art,style,pierce,seen:new Set(),...special});
}

function volley(game,p,skill,damage,options){
  const target=options.target||targetNear(game,p,options.range||530);
  if(!target)return false;
  const angle=aimAt(p,target);
  const pierce=options.pierce+(skill.bond?.pierce||0)+rankValue('shot','pierce',skill.level)+Math.floor(TIER(game,'tailwind')/2);
  const count=options.count+rankValue('shot','shots',skill.level);
  // 同一轮首次命中全额结算，其余弹体仍可对不同目标打满伤害。
  const volleyHits=new Set(),returnHits=options.special?.turnAfter?new Set():null;
  skill.angle=angle;

  for(let i=0;i<count;i++){
    const spread=(i-(count-1)/2)*options.spread;
    // 偶数弹幕也保留一颗直击弹，避免远处小目标恰好站在两弹之间。
    missile(game,p,angle+(i===Math.floor(count/2)?0:spread),{...options,weaponId:skill.weaponId,pierce,damage,
      special:{...options.special,volleyHits,returnHits,bond:skill.bond}});
  }
  return true;
}

function waterBolts(game,p,skill,damage,ultimate,style='water'){
  return volley(game,p,skill,damage,{count:ultimate?3:1,spread:.17,
    pierce:ultimate?3:1,size:ultimate?8:5,range:ultimate?545:530,style});
}

function link(game,from,to,color,art='fxArc',hop=0,weaponId){
  game.fx.push({kind:'line',weaponId,x:from.x,y:from.y,toX:to.x,toY:to.y,color,art,hop,life:.29,max:.29});
}

function arc(game,p,skill,damage,count,range,freeze=false,style='spark',reach=310){
  const seen=new Set();
  if(p!==game.player)seen.add(p);
  const forks=rankValue('chain','forks',skill.level)+(style==='chime'&&skill.ultimate?1:0);
  const hops=count+(skill.bond?.jumps||0)+rankValue('chain','jumps',skill.level);
  let end=null;
  // Different branches of a single cast share the hit set.
  for(let branch=0;branch<forks;branch++){
    let from=p;
    for(let i=0;i<hops;i++){
      const to=targetNear(game,from,i===0?reach:range*(1+TIER(game,'tailwind')*.10),seen);
      if(!to){
        // 第一跳就没有去处时，将部分连锁能量回流。每次施法至多触发一次。
        if(branch===0&&i===1&&from!==p&&!from.dead&&p===game.player){
          const ratio=Math.min(1.4,.32+(hops-2)*.11+(forks-1)*.19);
          hit(game,from,damage*ratio,p,skill.weaponId);
          signature(game,freeze?'winter':style,from,42,aimAt(from,p),skill.weaponId);
        }
        break;
      }
      if(i===0&&branch===0)skill.angle=aimAt(p,to);
      const vines=style==='thorn';
      link(game,from,to,vines?'#fc85b0':freeze?'#b4e7ff':style==='chime'?'#7ff9d0':'#e0a6ff',vines?'vine':freeze?'winter':style,i,skill.weaponId);
      signature(game,freeze?'winter':style,to,29,aimAt(from,to),skill.weaponId);
      hit(game,to,damage*(1-i*.045)*(branch===0?1:.68),from,skill.weaponId);
      if(skill.bond?.chime)to.chimeUntil=game.time+skill.bond.chime;
      if(style==='silk'&&!to.dead){
        to.slow=Math.max(to.slow||0,(skill.ultimate?3:1.6)+TIER(game,'still')*.25);
        to.slowPower=Math.max(to.slowPower||0,skill.ultimate?.4:.25);
      }
      if(vines){
        to.markUntil=Math.max(to.markUntil||0,game.time+(skill.ultimate?5:3)+(skill.bond?.mark||0));
        to.markPower=skill.ultimate?.35:.20;
      }
      if(freeze)blast(game,skill.weaponId,to,43,damage*.24,frost,1.4);
      seen.add(to);
      end=from=to;
    }
  }
  return end;
}

function mine(game,p,skill,damage,ultimate){
  if(game.traps.length>=12)game.traps.shift();
  game.traps.push({weaponId:skill.weaponId,x:p.x,y:p.y,damage,life:lifeOfTrap(game,scaled('trap','duration',skill,7)),age:0,
    r:scaled('trap','radius',skill,ultimate?126:73)*(skill.bond?.radius||1),
    trigger:scaled('trap','radius',skill,58)*(skill.bond?.radius||1),vsWounded:skill.bond?.vsWounded});
  return true;
}

// 上限按种类独立，避免后放的灯台把另一件装备的炮台顶掉。
function place(game,entry){
  const same=game.sentries.filter(item=>item.id===entry.id);
  if(same.length>=10)game.sentries.splice(game.sentries.indexOf(same[0]),1);
  game.sentries.push(entry);
  return true;
}

function turret(game,p,skill,damage,enhanced,id){
  const target=targetNear(game,p,scaled('trap','radius',skill,270));
  if(!target)return false;
  const angle=aimAt(p,target);
  const from={x:p.x+Math.cos(angle)*61,y:p.y+Math.sin(angle)*61};
  if(blockedBy(p,from,game.world.barriers))Object.assign(from,{x:p.x,y:p.y});
  standOutside(from,game.world.barriers,7);
  place(game,{...from,id,damage,enhanced,angle,bond:skill.bond,wait:.15,pulse:0,
    range:scaled('trap','radius',skill,236),life:lifeOfTrap(game,scaled('trap','duration',skill,enhanced?9:6.7))});
  return true;
}

export function familiarCount(skill){
  return skill?rankValue('summon','allies',skill.level)+(skill.ultimate?1:0):0;
}

export const orbits={
  finch:[79,2.1,.8],reaper:[86,-2.3,.8],
  drake:[105,1.71,1],faerie:[120,-1.65,1],
  sprite:[71,2.4,0],moth:[89,-1.82,1.2],flock:[107,-1.82,1.2],
  fox:[54,-2.25,.53],owl:[112,1.47,2],sun:[62,-2.6,.4],stars:[121,1.6,2]
};
export function familiarPosition(p,t,index,id,count=1){
  const [radius,speed,offset]=orbits[id];
  const angle=t*speed+index*Math.PI*2/count+offset;
  return {x:p.x+Math.cos(angle)*radius,y:p.y+Math.sin(angle)*radius};
}

function lantern(game,p,skill,damage){
  let attacked=false;
  const count=familiarCount(skill);
  for(let i=0;i<count;i++){
    const from=familiarPosition(p,game.time,i,'sprite',count);
    const target=targetNear(game,from,rangeOfFamiliar(game,225));
    if(!target)continue;
    attacked=true;
    link(game,from,target,'#ffdd88','fxSlash',0,skill.weaponId);
    signature(game,'lantern',target,24,0,skill.weaponId);
    const strike=damage/(1+(count-1)*.22);
    hit(game,target,strike,from,skill.weaponId);
    // 灯花溅射只打周围敌人，单体目标不会吃两次伤害。
    const r=sizeOfArea(game,(skill.ultimate?73:52)*(skill.bond?.radius||1));
    for(const e of game.targets){
      if(e!==target&&!e.dead&&dist(target,e)<r&&!blockedBy(target,e,game.world.barriers))
        hit(game,e,strike*.45,target,skill.weaponId);
    }
  }
  return attacked;
}

function dive(game,p,skill,damage,enhanced,id){
  let used=false;
  const seen=new Set();
  const count=familiarCount(skill);
  for(let index=0;index<count;index++){
    const from=familiarPosition(p,game.time,index,id,count);
    const target=targetNear(game,from,rangeOfFamiliar(game,235),seen)||
      targetNear(game,from,rangeOfFamiliar(game,210));
    if(!target)continue;
    used=true;seen.add(target);
    game.dives.push({id,index,from,target,aim:{x:target.x,y:target.y},damage:damage/(1+(count-1)*.27),
      age:0,landed:false,r:(enhanced?68:53)*(skill.bond?.radius||1)});
  }
  return used;
}

export function familiarDisplay(game,id,index){
  const home=familiarPosition(game.player,game.time,index,id,familiarCount(game.active.get(id)));
  const lift=20+Math.sin(game.time*8+index)*3;
  const dive=game.dives.find(d=>d.id===id&&d.index===index);
  if(!dive)return {...home,lift};
  // 命中时刻与 stepDeployments 共用，回程追随移动中的环绕点。
  const out=dive.age<.23, t=out?dive.age/.23:(dive.age-.23)/.27;
  const a=out?dive.from:dive.aim,b=out?dive.aim:home;
  const u=t*t*(3-2*t);
  return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,lift:9+(lift-9)*(out?1-u:u)+29*Math.sin(t*Math.PI),
    tilt:Math.sign(b.x-a.x)*Math.sin(t*Math.PI)*.68};
}

function crescent(g,p,s,d,echo=false){
  const base=echo?2:1;
  return volley(g,p,s,d,{count:s.ultimate?2:1,spread:.16,pierce:base,speed:590,range:375,
    life:2.05,size:7.3,art:echo?'weaponEcho':'weaponCrescent',style:echo?'echo':'crescent',
    special:{turnAfter:.65,returnScale:(s.ultimate?1.5:1)*(s.bond?.returnScale||1),
      capacity:base+rankValue('shot','pierce',s.level)+Math.floor(TIER(g,'tailwind')/2)}});
}

export function onMissileHit(g,shot,target){
  // 同一轮弹幕共享碎裂次数，穿透与散射都不能重复引发回声。
  if(shot.crystal&&!shot.crystal.spent){
    const {weaponId:id,damage,crystal}=shot;
    crystal.spent=true;
    const seen=new Set([target]);
    const fragments=(crystal.full?4:2)+(shot.bond?.fragments||0);
    for(let i=0;i<fragments;i++){
      const e=targetNear(g,target,crystal.full?195:138,seen);
      if(!e)break;
      seen.add(e);
      link(g,target,e,'#86ffff','fxSlash',0,id);
      signature(g,id,e,26,aimAt(target,e),id);
      hit(g,e,damage*(crystal.full?.78:.55),target,id);
    }
    if(id==='hail')echoAt(g,id,target,148,damage*1.35);
  }
  if(shot.weaponId==='supernova')blast(g,shot.weaponId,target,74,shot.damage*.28,fire,0,0,'meteor');
  if(shot.style==='echo'&&shot.returning&&!shot.rang){
    shot.rang=true;
    arc(g,target,{level:1,weaponId:shot.weaponId},shot.damage*.62,4,182,false,'chime',205);
  }
  if(shot.style==='fox'&&!target.dead){
    // 多只灵狐刷新同一个灼烧，不重置下一跳的时间。
    const ticks=Math.max(target.burn?.ticks||0,3+(shot.bond?.burn||0));
    target.burn={weaponId:shot.weaponId,ticks,wait:target.burn?.wait??1,damage:shot.damage*.62,splash:shot.splash};
  }
}

function wind(g,p,s,d,combined=false){
  const eye=targetNear(g,p,350);
  if(!eye)return false;
  const radius=scaled('area','radius',s,s.ultimate?144:108);
  for(const e of g.targets){
    if(e.dead||e.boss||e===eye||dist(eye,e)>sizeOfArea(g,radius)||blockedBy(eye,e,g.world.barriers))continue;
    const strength=s.ultimate?.72:.46;
    moveBody(e,(eye.x-e.x)*strength,(eye.y-e.y)*strength,g.world.barriers,e.size*.18);
  }
  if(combined){
    volley(g,p,s,d*.63,{count:5,spread:.069,pierce:3,speed:550,range:360,
      size:5.5,art:'needleShot',style:'needle',target:eye});
  }
  blast(g,s.weaponId,eye,radius,d,leaf,s.bond?.freeze||(s.ultimate?1.2:0),.3,'vortex');
  return true;
}

function spring(g,p,s,d,id='spring'){
  const target=targetNear(g,p,scaled('trap','radius',s,290));
  if(!target)return false;
  return place(g,{id,x:target.x,y:target.y,damage:d,enhanced:s.ultimate,angle:0,wait:0,pulse:0,
    range:scaled('trap','radius',s,s.ultimate?99:76)*(s.bond?.radius||1),
    eruption:s.bond?.eruption,life:lifeOfTrap(g,scaled('trap','duration',s,4.2))});
}

function companions(g,p,s,d,id){
  const fox=id==='fox'||id==='sun',count=familiarCount(s),seen=new Set();
  const damage=d/(1+.29*(count-1));
  let used=false;
  for(let i=0;i<count;i++){
    const from=familiarPosition(p,g.time,i,id,count);
    const range=rangeOfFamiliar(g,fox?262:295);
    if(fox){
      const target=targetNear(g,from,range,seen)||targetNear(g,from,range);
      if(!target)continue;
      seen.add(target);
      missile(g,from,aimAt(from,target),{weaponId:id,art:'fxEmber',style:'fox',damage,speed:495,
        size:6.4,life:range/495+.12,special:{splash:s.ultimate,bond:s.bond}});
    }else{
      // 保持集火，使低级夜枭也能叠满三击。首领进入射程时优先转火。
      const lock=s.prey&&!s.prey.dead&&dist(s.prey,from)<=range&&!blockedBy(from,s.prey,g.world.barriers)?s.prey:null;
      let target=lock;
      for(const e of g.targets){
        if(e.dead||dist(e,from)>range||blockedBy(from,e,g.world.barriers))continue;
        if(!target||(e.boss&&!target.boss)||(target!==lock&&!!e.boss===!!target.boss&&e.hp>target.hp))target=e;
      }
      if(!target)continue;
      s.prey=target;
      link(g,from,target,'#f2c5ff','star',0,id);
      signature(g,'star',target,26,0,id);
      hit(g,target,damage,from,id);
      if(s.bond?.lit)target.litUntil=g.time+s.bond.lit;
      target.starlight=(target.starlight||0)+1+(s.bond?.stars||0);
      if(target.starlight>=(s.ultimate?2:3)){
        target.starlight=0;
        blast(g,id,target,id==='stars'?102:61,damage*1.6,['#eed4ff','fxPrism'],0,0,'meteor');
      }
    }
    used=true;
  }
  return used;
}

// Each weapon owns its cast. The combat loop handles cooldowns, stats, and
// collision once for the entire arsenal.
function starVolley(g,p,s,d,fire=false){
  return volley(g,p,s,d,{count:s.ultimate?3:1,spread:.105,pierce:s.ultimate?5:3,
    speed:815,life:.91,range:670,size:6.3,color:'#a1ecff',art:'fxPrism',style:fire?'meteor':'star'});
}
function moonTower(g,p,s,d){
  const target=targetNear(g,p,345);
  if(!target)return false;
  return place(g,{id:s.weaponId,x:target.x,y:target.y,damage:d,angle:0,wait:0,pulse:0,
    range:scaled('trap','radius',s,s.ultimate?135:95)*(s.bond?.radius||1),
    life:lifeOfTrap(g,scaled('trap','duration',s,s.ultimate?7:4.1))});
}

function crystalVolley(g,p,s,d){
  return volley(g,p,s,d,{count:1,spread:.142,pierce:1,speed:638,size:6.3,range:508,
    style:'shard',art:'fxPrism',special:{crystal:{full:s.ultimate,spent:false}}});
}

// 回声固定在第一次震击或碎裂的位置，玩家可以主动引敌追入。
function echoAt(g,id,at,range,damage){
  return place(g,{id,x:at.x,y:at.y,angle:0,range,damage,life:.45,wait:.45,pulse:0});
}

function gong(g,p,s,d){
  const r=scaled('area','radius',s,122);
  if(!targetNear(g,p,sizeOfArea(g,r)))return false;
  blast(g,s.weaponId,p,r,d,frost);
  return echoAt(g,s.weaponId,p,s.ultimate?r*1.25:r,d*(s.ultimate?1.3:.65)*(s.bond?.echo||1));
}

function snowLotus(g,p,s,d){
  const first=targetNear(g,p,scaled('trap','radius',s,304));
  if(!first)return false;
  const woven=s.weaponId==='cocoon';
  if(woven)arc(g,p,s,d*1.2,5,178,false,'silk',scaled('trap','radius',s,304));
  return place(g,{id:s.weaponId,x:first.x,y:first.y,damage:d*(woven?.52:1),
    angle:0,wait:0,pulse:0,enhanced:s.ultimate,range:scaled('trap','radius',s,85)*(s.bond?.radius||1),
    life:lifeOfTrap(g,scaled('trap','duration',s,3.25))});
}

function finches(g,p,s,d){
  const count=familiarCount(s),range=rangeOfFamiliar(g,253);
  let used=false;
  for(let i=0;i<count;i++){
    const from=familiarPosition(p,g.time,i,s.weaponId,count);
    let prey;
    for(const e of g.targets){
      if(e.dead||dist(e,from)>range||blockedBy(from,e,g.world.barriers))continue;
      if(!prey||e.hp*prey.maxHp<prey.hp*e.maxHp)prey=e;
    }
    if(!prey)continue;
    const scale=prey.hp<prey.maxHp*(.5+(s.bond?.threshold||0))?(s.ultimate?2:1.5):1;
    link(g,from,prey,'#ffd776','fxSlash',0,s.weaponId);
    signature(g,s.weaponId,prey,28,aimAt(from,prey),s.weaponId);
    const strike=d/(1+.31*(count-1));
    hit(g,prey,strike*scale,from,s.weaponId);
    if(prey.dead)blast(g,s.weaponId,prey,s.ultimate?106:83,strike*1.2,leaf);
    used=true;
  }
  return used;
}

function sweep(g,p,s,d){
  const r=scaled('area','radius',s,s.ultimate?156:117);
  if(!targetNear(g,p,sizeOfArea(g,r)))return false;
  blast(g,s.weaponId,p,r,e=>e.hp>e.maxHp*((s.ultimate?.5:.75)-(s.bond?.threshold||0))?d*2:d,leaf);
  return true;
}

export const casts={
  shard:crystalVolley,hail:crystalVolley,gong,
  silk:(g,p,s,d)=>!!arc(g,p,s,d,s.ultimate?5:3,178,false,'silk'),
  snare:snowLotus,cocoon:snowLotus,finch:finches,scythe:sweep,
  reaper:(g,p,s,d)=>{
    const cut=sweep(g,p,s,d*.91);
    return finches(g,p,s,d*.66)||cut;
  },
  starbow:starVolley,supernova:(g,p,s,d)=>starVolley(g,p,s,d,true),
  comet:(g,p,s,d)=>{
    const a=targetNear(g,p,410);if(!a)return false;
    const b=s.ultimate&&targetNear(g,p,410,new Set([a]));
    for(const at of [a,b])if(at)blast(g,s.weaponId,at,scaled('area','radius',s,98)*(s.bond?.radius||1),d,fire,0,0,'meteor');
    return true;
  },
  petal:(g,p,s,d)=>{
    const r=scaled('area','radius',s,135);
    if(!s.bond?.fullBloom&&!targetNear(g,p,sizeOfArea(g,r)))return false;
    for(const scale of [1,s.bond?.fullBloom?1:s.ultimate?.85:.52])blast(g,s.weaponId,p,r*scale,d,leaf,0,0,'thorn');
    return true;
  },
  tuning:(g,p,s,d)=>{
    const end=arc(g,p,s,d,3,169,false,'chime');if(!end)return false;
    if(s.ultimate)blast(g,s.weaponId,end,93,d,fire,0,0,'storm');
    else if(!end.dead){link(g,p,end,'#ffd969','chime',0,s.weaponId);hit(g,end,d*.63,p,s.weaponId);}
    return true;
  },
  obelisk:moonTower,relay:moonTower,
  drake:(g,p,s,d)=>dive(g,p,s,d,s.ultimate,'drake'),
  faerie:(g,p,s,d)=>{
    const used=dive(g,p,s,d,true,'faerie');
    if(used)blast(g,s.weaponId,p,166,d,leaf,0,0,'thorn');
    return used;
  },
  bolt:(g,p,s,d)=>waterBolts(g,p,s,d,s.ultimate),
  ring:(g,p,s,d)=>{
    const radius=scaled('area','radius',s,s.ultimate?157:111)*(s.bond?.radius||1);
    if(!targetNear(g,p,sizeOfArea(g,radius)+9))return false;
    blast(g,s.weaponId,p,radius,d,leaf,0,0,'leaf');return true;
  },
  spark:(g,p,s,d)=>!!arc(g,p,s,d,s.ultimate?4:2,165),
  mine:(g,p,s,d)=>mine(g,p,s,d,s.ultimate),
  sprite:lantern,
  needle:(g,p,s,d)=>volley(g,p,s,d,{count:s.ultimate?3:2,spread:.049,pierce:s.ultimate?5:2,
    speed:790,life:s.ultimate?.96:.76,range:610,size:5.5,color:'#c2f7b6',art:'needleShot',style:'needle'}),
  frost:(g,p,s,d)=>{
    const target=targetNear(g,p,380);
    if(!target)return false;
    s.angle=aimAt(p,target);
    blast(g,s.weaponId,target,scaled('area','radius',s,s.ultimate?126:87),d,frost,(s.ultimate?2.85:1.65)+(s.bond?.freeze||0),s.ultimate?.43:.32,'frost');
    return true;
  },
  prism:(g,p,s,d)=>{
    const end=arc(g,p,s,d,s.ultimate?5:3,s.ultimate?188:153,false,'prism');
    if(!end)return false;
    blast(g,s.weaponId,end,s.ultimate?111:66,d*.68,fire,0,0,'prism');
    return true;
  },
  bloom:(g,p,s,d)=>turret(g,p,s,d,s.ultimate,'bloom'),
  moth:(g,p,s,d)=>dive(g,p,s,d,s.ultimate,'moth'),
  chill:(g,p,s,d)=>{
    const radius=scaled('area','radius',s,s.ultimate?140:106);
    if(!targetNear(g,p,auraRadius(g,s)+9))return false;
    blast(g,s.weaponId,p,radius,d,frost,(s.ultimate?1.55:.86)+(s.bond?.freeze||0),.29);
    return true;
  },
  repeater:(g,p,s,d)=>volley(g,p,s,d,{count:s.ultimate?5:3,spread:.115,
    pierce:s.ultimate?3:1,speed:535,life:.83,range:440,size:5.7,color:'#bff29e',art:'needleShot',style:'needle'}),
  chime:(g,p,s,d)=>!!arc(g,p,s,d,s.ultimate?4:2,241,false,'chime',440),
  beacon:(g,p,s,d)=>{
    place(g,{x:p.x,y:p.y,id:'beacon',damage:d,angle:0,wait:.45,pulse:0,
      range:scaled('trap','radius',s,s.ultimate?126:94)*(s.bond?.radius||1),
      vsStar:s.bond?.vsStar,life:lifeOfTrap(g,scaled('trap','duration',s,s.ultimate?9.2:6.4))});
    return true;
  },
  crescent, vortex:wind, spring,
  thorn:(g,p,s,d)=>!!arc(g,p,s,d,s.ultimate?5:3,170,false,'thorn'),
  fox:(g,p,s,d)=>companions(g,p,s,d,'fox'),
  owl:(g,p,s,d)=>companions(g,p,s,d,'owl'),
  echo:(g,p,s,d)=>crescent(g,p,s,d,true),
  cyclone:(g,p,s,d)=>wind(g,p,s,d,true),
  rose:(g,p,s,d)=>{
    const marked=arc(g,p,s,d*.81,5,185,false,'thorn');
    return volley(g,p,s,d*.8,{count:3,spread:.055,pierce:4,speed:760,range:590,
      size:5.5,art:'needleShot',style:'thorn'})||!!marked;
  },
  glacier:(g,p,s,d)=>{
    if(!(s.deployWait>0)&&spring(g,p,s,d*.77,'glacier'))s.deployWait=2.9*(1-TIER(g,'haste')*.06);
    return casts.chill(g,p,s,d);
  },
  sun:(g,p,s,d)=>{
    let placed=false;
    if(!(s.deployWait>0)){
      placed=place(g,{x:p.x,y:p.y,id:'sun',damage:d*.72,angle:0,wait:.4,pulse:0,
        range:164,life:lifeOfTrap(g,13)});
      s.deployWait=3.3*(1-TIER(g,'haste')*.06);
    }
    return companions(g,p,s,d,'sun')||placed;
  },
  stars:(g,p,s,d)=>companions(g,p,s,d,'stars'),
  storm:(g,p,s,d)=>{
    const fired=waterBolts(g,p,s,d*.72,true,'storm');
    return !!arc(g,p,s,d*.60,7,165,false,'storm')||fired;
  },
  grove:(g,p,s,d)=>{
    blast(g,s.weaponId,p,219,d*.78,leaf,0,0,'grove');mine(g,p,s,d*.62,true);return true;
  },
  winter:(g,p,s,d)=>{
    const end=arc(g,p,s,d,6,166,true);
    if(!end)return false;
    blast(g,s.weaponId,end,131,d*.75,frost,2.7,.40,'winter');
    return true;
  },
  flock:(g,p,s,d)=>{
    const placed=turret(g,p,s,d*.52,true,'flock');
    return dive(g,p,s,d*.84,true,'flock')||placed;
  }
};

export function stepDeployments(game,dt){
  for(const e of game.targets){
    if(e.dead||!e.burn)continue;
    const fireTick=e.burn;
    fireTick.wait-=dt;
    if(fireTick.wait>0)continue;
    if(fireTick.splash)blast(game,fireTick.weaponId,e,52,fireTick.damage,fire,0,0,'fox');
    else{
      hit(game,e,fireTick.damage,game.player,fireTick.weaponId);
      signature(game,'fox',e,23,0,fireTick.weaponId);
    }
    fireTick.wait+=1;
    if(--fireTick.ticks===0)e.burn=null;
  }
  game.traps=game.traps.filter(trap=>{
    trap.age+=dt;trap.life-=dt;
    if(trap.age>.35&&targetNear(game,trap,trap.trigger||58)){
      game.hooks?.sound?.('boom',trap,1.5);
      const amount=trap.vsWounded?e=>trap.damage*(e.hp<e.maxHp?trap.vsWounded:1):trap.damage;
      blast(game,trap.weaponId,trap,trap.r,amount,fire,0,0,'mine');
      return false;
    }
    return trap.life>0;
  });
  game.sentries=game.sentries.filter(sentry=>{
    sentry.life-=dt;sentry.wait-=dt;sentry.pulse=Math.max(0,sentry.pulse-dt);
    if(sentry.id==='gong'||sentry.id==='hail'){
      if(sentry.life>0)return true;
      blast(game,sentry.id,sentry,sentry.range,sentry.damage,frost);
      return false;
    }
    if(sentry.id==='snare'||sentry.id==='cocoon'){
      if(sentry.life<=0)return false;
      if(sentry.wait<=0){
        // 按命中前的减速状态结算增伤，再施加本次寒霜。
        blast(game,sentry.id,sentry,sentry.range,
          e=>sentry.damage*(e.slow>0?(sentry.enhanced?2:1.5):1),frost,sentry.enhanced?1.4:0,.25);
        sentry.wait=1;sentry.pulse=.25;
      }
      return true;
    }
    if(sentry.id==='obelisk'||sentry.id==='relay'){
      if(sentry.life<=0)return false;
      if(sentry.wait<=0){
        blast(game,sentry.id,sentry,sentry.range,sentry.damage,frost,0,0,'prism');
        if(sentry.id==='relay')arc(game,sentry,{level:3,weaponId:'relay'},sentry.damage*.68,3,174,false,'storm');
        sentry.wait=1.18;sentry.pulse=.25;
      }
      return true;
    }
    if(sentry.id==='spring'||sentry.id==='glacier'){
      const final=sentry.life<=0,ice=sentry.id==='glacier';
      if(final||sentry.wait<=0){
        const damage=sentry.damage*(final?(sentry.enhanced?3:2)*(sentry.eruption||1):1);
        blast(game,sentry.id,sentry,sentry.range,damage,frost,ice?1.45:0,.32,ice?'winter':'spring');
        sentry.wait=1.12;sentry.pulse=.32;
      }
      return !final;
    }
    if(sentry.life<=0)return false;
    if(sentry.wait<=0){
      if(sentry.id==='beacon'||sentry.id==='sun'){
        if(targetNear(game,sentry,sizeOfArea(game,sentry.range)+15)){
          const amount=sentry.vsStar?e=>sentry.damage*(e.litUntil>game.time?sentry.vsStar:1):sentry.damage;
          blast(game,sentry.id,sentry,sentry.range,amount,leaf,.95,.24,sentry.id==='sun'?'sun':'lantern');
        }
        sentry.pulse=.23;sentry.wait=1.1;
        return true;
      }
      const target=targetNear(game,sentry,sentry.range||236);
      if(target){
        const count=sentry.enhanced?3:1;
        game.hooks?.sound?.('fire',sentry,1.34);
        sentry.angle=aimAt(sentry,target);
        const style=sentry.id==='flock'?'flock':'fern';
        signature(game,style,sentry,sentry.enhanced?50:35,sentry.angle,sentry.id);
        // 先分配不同目标，再由同轮火弹共享命中记录。前排中弹后不会挡住射向后排的火弹。
        const locked=sentry.enhanced?new Set():null;
        const group=sentry.enhanced?{seen:new Set()}:null;
        let next=target;
        for(let i=0;i<count&&next;i++){
          missile(game,sentry,aimAt(sentry,next),{weaponId:sentry.id,speed:460,size:5.5,
            damage:sentry.damage,life:Math.max(.64,(sentry.range||236)/460+.09),color:'#ffc069',art:'fxEmber',style,
            special:sentry.bond?{...group,bond:sentry.bond}:group});
          if(i+1<count){
            locked.add(next);
            next=targetNear(game,sentry,sentry.range||236,locked);
          }
        }
        sentry.pulse=.17;sentry.wait=sentry.enhanced?.63:.82;
      }else sentry.wait=.14;
    }
    return true;
  });
  game.dives=game.dives.filter(dive=>{
    if(!game.active.has(dive.id))return false;
    dive.age+=dt;
    if(!dive.landed&&dive.age>=.23){
      dive.landed=true;
      // 修正普通步行的位移，冲刺或越过障碍的目标仍可躲开俯冲。
      const target=dive.target;
      if(target&&!target.dead&&dist(target,dive.aim)<42&&!blockedBy(dive.from,target,game.world.barriers))
        dive.aim={x:target.x,y:target.y};
      link(game,dive.from,dive.aim,'#ffe6a2','fxSlash',0,dive.id);
      blast(game,dive.id,dive.aim,dive.r,dive.damage,fire,0,0,dive.id==='flock'?'flock':dive.id==='moth'?'wing':'thorn');
    }
    return dive.age<.50;
  });
}
