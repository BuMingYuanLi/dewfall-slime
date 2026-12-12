import {stepArts,enemyPower} from './sword-arts.js';
import { stepBonds } from './bonds.js';
import {intel} from './encounters.js';
import { actives, passives } from '../data/skills.js';
import { bossMoves } from '../data/boss-actions.js';
import { blockedBy, runupLength } from './barriers.js';
import { dist, hit, burst } from './combat-core.js';
import { casts, stepDeployments, onMissileHit } from './weapons.js';
import { signature } from './effects.js';
import { rankValue } from '../data/weapon-ranks.js';

export { dist, hit, burst } from './combat-core.js';

const TAU=Math.PI*2;

function shotContact(a,b,target,radius){
  const dx=b.x-a.x,dy=b.y-a.y,length=dx*dx+dy*dy;
  const t=length?Math.max(0,Math.min(1,((target.x-a.x)*dx+(target.y-a.y)*dy)/length)):0;
  const rx=a.x+dx*t-target.x,ry=a.y+dy*t-target.y;
  return rx*rx+ry*ry<radius*radius?t:null;
}

// 按线段第一次入圆的时刻比较护盾和玩家，避免高速敌弹隔着玩家被身后的闸拦截。
function entryTime(a,b,center,radius){
  const x=a.x-center.x,y=a.y-center.y,dx=b.x-a.x,dy=b.y-a.y;
  const c=x*x+y*y-radius*radius;
  if(c<=0)return 0;
  const dot=x*dx+y*dy,den=dx*dx+dy*dy,det=dot*dot-c*den;
  if(dot>=0||det<0)return Infinity;
  const time=(-dot-Math.sqrt(det))/den;
  return time<=1?time:Infinity;
}

function stepShots(game,dt){
  const barriers=game.world.barriers;
  game.shots=game.shots.filter(shot=>{
    shot.life-=dt;
    if(shot.life<=0)return false;
    const from={x:shot.x,y:shot.y};
    // 轨迹采样在模拟步中完成，折返和变向时不会提前画出未走过的路线。
    const trail=shot.trail??=[];
    trail.unshift(from);
    if(trail.length>6)trail.pop();
    if(shot.turnAfter!==undefined){
      shot.turnAfter-=dt;
      if(!shot.returning&&shot.turnAfter<=0){
        shot.returning=true;
        shot.seen.clear();
        shot.pierce=shot.capacity;
        shot.damage*=shot.returnScale;
      }
      if(shot.returning){
        const gap=dist(shot,game.player);
        if(gap<9)return false;
        const speed=Math.min(690,gap/dt);
        shot.vx=(game.player.x-shot.x)*speed/gap;
        shot.vy=(game.player.y-shot.y)*speed/gap;
      }
    }
    shot.x+=shot.vx*dt;shot.y+=shot.vy*dt;
    const wall=blockedBy(from,shot,barriers);
    if(wall){
      const angle=Math.atan2(shot.vy,shot.vx);
      const range=runupLength(from,angle,dist(from,shot),barriers,0);
      shot.x=from.x+Math.cos(angle)*range;
      shot.y=from.y+Math.sin(angle)*range;

    }
    if(shot.hostile){
      if(shot.minion&&game.shields?.length){
        const targetTime=entryTime(from,shot,game.player,shot.r+13);
        for(const shield of game.shields){
          const t=entryTime(from,shot,shield,shield.r+shot.r);
          if(t===Infinity||t>targetTime)continue;
          burst(game,from.x+(shot.x-from.x)*t,from.y+(shot.y-from.y)*t,20,'#79edff',.22,'fxWater');
          return false;
        }
      }
      if(shotContact(from,shot,game.player,shot.r+13)!==null&&(!wall||!blockedBy(shot,game.player,barriers))){
        burst(game,shot.x,shot.y,17,shot.color,.23,'fxEmber',Math.atan2(shot.vy,shot.vx));
        game.hurt(shot.damage,'magic');return false;
      }
      if(wall)burst(game,shot.x,shot.y,15,shot.color,.20,'fxEmber',Math.atan2(shot.vy,shot.vx));
      return !wall;
    }
    // Sweeping the segment keeps fast projectiles from skipping small targets
    // between frames. Resolve in travel order before spending penetration.
    const contacts=[];
    for(const target of game.targets){
      if(target.dead||shot.seen.has(target))continue;
      const t=shotContact(from,shot,target,target.size*.28+shot.r);
      if(t!==null&&(!wall||!blockedBy(shot,target,barriers)))contacts.push({target,t});
    }
    contacts.sort((a,b)=>a.t-b.t);
    for(const {target} of contacts){
      const hits=shot.returning?shot.returnHits:shot.volleyHits;
      const repeat=hits?.has(target)?(shot.repeatScale??.51):1;
      // 按弹体真正命中时的状态结算。途中敌人可能已解冻、失去标记或离开回音时限。
      const bonus=shot.bond?.vsSlow&&target.slow>0?shot.bond.vsSlow:
        shot.bond?.vsMark&&target.markUntil>game.time?shot.bond.vsMark:
        shot.bond?.vsChime&&target.chimeUntil>game.time?shot.bond.vsChime:1;
      hit(game,target,shot.damage*repeat*bonus,from,shot.weaponId);
      hits?.add(target);
      onMissileHit(game,shot,target);
      if(shot.style)signature(game,shot.style,target,22,Math.atan2(shot.vy,shot.vx),shot.weaponId);
      shot.seen.add(target);
      if(--shot.pierce<=0){
        if(shot.turnAfter===undefined||shot.returning)return false;
        shot.turnAfter=0;
        shot.x=target.x;shot.y=target.y;
        return true;
      }
    }
    if(wall&&shot.style)signature(game,shot.style,shot,17,Math.atan2(shot.vy,shot.vx),shot.weaponId);
    return !wall;
  });
}

function weaponDamage(game,id,skill){
  const p=game.player;
  const def=actives[id],branches=def.branches||[def.school];
  let bonus=1+(game.buffs?.power||0);
  for(const [passive,tier] of game.passive){
    const effect=passives[passive];
    if(effect.damage&&(effect.universal||effect.schools?.some(school=>branches.includes(school))))bonus+=tier*effect.damage;
  }
  const hero=game.setup?.hero;
  if(hero==='ruby')bonus*=1+.75*(1-p.hp/p.maxHp);
  if(hero==='moon')bonus*=Math.max(.8,2-.3*(game.active.size-1));
  if(hero==='blossom')bonus*=branches.some(v=>v==='summon'||v==='trap')?1.4:.85;
  const growth=def.school==='fusion'?1:(1+(skill.level-1)*.11)*(skill.ultimate?1.38:1);
  return def.damage*growth*bonus;
}

function bondCast(game,id,bond){
  const skill={...game.active.get(id),weaponId:id,bond};
  const damage=weaponDamage(game,id,skill)*(bond?.power||1);
  const used=casts[id](game,game.player,skill,damage);
  if(used){
    const held=game.active.get(id);
    held.firedAt=game.time;held.angle=skill.angle;
    game.hooks?.cast?.(id,skill.angle);
  }
  return used;
}

export function stepSkills(game,dt){
  if(game.setup?.hero==='yuzu'){
    stepArts(game,dt);
    stepShots(game,dt);
    return;
  }
  const p=game.player;
  // 闪柠的加速只覆盖增益窗口内的冷却时间，与永久天赋、冲刺被动叠加。
  const charged=Math.min(dt,p.fizz||0);
  if(charged)p.fizz-=charged;
  const hot=Math.min(dt,Math.max(0,(game.heatUntil||0)-(game.clock||0)));
  const cooldownStep=(dt+charged*.4+hot*.15)*(1+(game.buffs?.tempo||0)+(p.rush>0?(game.passive.get('rush')||0)*.18:0));
  for(const [id,skill] of game.active){
    skill.wait-=cooldownStep*(game.setup?.hero==='gale'?(p.moving?1.24:.8):1);
    if(skill.deployWait>0)skill.deployWait-=cooldownStep;
    if(skill.wait>0)continue;
    const def=actives[id],damage=weaponDamage(game,id,skill);
    // 伤害来源跟随施法者，不能按共用的贴图或特效名称推断。
    skill.weaponId=id;
    const used=casts[id](game,p,skill,damage);
    const interval=rankValue(def.school,'interval',skill.level,100)/100;
    skill.wait=used?def.cooldown*interval*(1-(game.passive.get('haste')||0)*.06):.12;
    if(used){
      p.attack=.17;
      skill.firedAt=game.time;
      game.hooks?.cast?.(id,skill.angle);
    }
  }
  stepBonds(game,bondCast);
  stepDeployments(game,dt);
  stepShots(game,dt);
}

export function bossAttack(game,e,{mode,angle}){
  const spec=intel(e.type);
  const fan=mode==='fan', count=fan?7:e.pattern==='cycle'?16:12;
  const spread=bossMoves.fan.spread;
  for(let i=0;i<count;i++){
    const a=angle+(fan?(i/(count-1)*2-1)*spread:i*TAU/count);
    const speed=fan?235:174;
    game.shots.push({x:e.x,y:e.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,r:7,
      damage:enemyPower(game,e)*.8,life:3.2,color:spec.color,hostile:true,elite:true,bossType:e.type,awakened:e.enraged});
  }
}
