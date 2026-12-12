import {enemyPower} from './sword-arts.js';
import { monsterTypes } from '../data/monsters.js';
import { burst,dist } from './combat-core.js';
import { blockedBy,moveBody,pursuit } from './barriers.js';

const unit=n=>Math.min(1,Math.max(0,n));

export function walkEnemy(enemy,target,barriers,radius,speed,dt){
  const next=pursuit(enemy,target,barriers,radius);
  const nx=next.x-enemy.x,ny=next.y-enemy.y,length=Math.hypot(nx,ny)||1;
  const distance=Math.min(length,speed*dt),x=enemy.x,y=enemy.y;
  moveBody(enemy,nx/length*distance,ny/length*distance,barriers,radius);
  const moved=Math.hypot(enemy.x-x,enemy.y-y);
  enemy.moving=moved>.05;
  enemy.gait+=moved;
}

function strike(game,enemy,action,move,barriers){
  const p=game.player,{angle,aim}=action;
  if(move.mode==='shot'){
    // Keep small-monster volleys readable during late waves. Boss projectiles
    // are separate and never use this quota.
    if(game.minionShots>=15)return;
    game.minionShots++;game.hooks?.sound?.('enemyShot',enemy);
    game.shots.push({x:enemy.x,y:enemy.y,vx:Math.cos(angle)*move.speed,vy:Math.sin(angle)*move.speed,
      r:move.radius,damage:enemyPower(game,enemy)*.80,life:1.9,color:move.color,art:move.art||'fxEmber',hostile:true,minion:true});
    burst(game,enemy.x,enemy.y-11,19,move.color,.28,move.art||'fxEmber',angle);
    return;
  }
  game.hooks?.sound?.(move.mode==='pulse'?'pulse':'leaf',enemy,.79);
  const color=move.mode==='pulse'?'#d5a7ff':'#f0b678';
  const art=move.mode==='pulse'?'fxWater':move.mode==='bite'||move.mode==='sting'||move.mode==='sweep'?'fxSlash':'fxImpact';
  burst(game,aim.x,aim.y,move.radius,color,.39,art,angle);
  if(dist(p,aim)<move.radius+9&&dist(enemy,p)<move.range+move.lunge+move.radius&&
     !blockedBy(enemy,p,barriers)&&!blockedBy(aim,p,barriers))game.hurt(enemyPower(game,enemy),move.mode==='pulse'?'magic':'physical');
}

export function stepMonster(game,enemy,dt,barriers,radius,speed,gap){
  const profile=monsterTypes[enemy.type],move=profile.move;
  if(enemy.freezeUntil>game.clock){enemy.moving=false;return;}
  const action=enemy.monsterAction;
  // 已经发出的预警不重定向。蜃影吸引敌人，但玩家仍可能被流弹或范围攻击命中。
  const bait=game.lure;
  const p=bait&&dist(enemy,bait)<265&&!blockedBy(enemy,bait,barriers)?bait:game.player;
  if(p!==game.player)gap=dist(enemy,p);
  if(enemy.rootUntil>game.clock)speed=0;
  if(action){
    const impact=move.tell+move.hit, previous=action.time;
    action.time+=dt;
    if(!(enemy.rootUntil>game.clock)&&move.lunge&&previous<impact&&action.time>move.tell){
      const travel=move.lunge*(unit((action.time-move.tell)/move.hit)-unit((previous-move.tell)/move.hit));
      moveBody(enemy,Math.cos(action.angle)*travel,Math.sin(action.angle)*travel,barriers,radius);
    }
    if(!action.struck&&action.time>=impact){
      action.struck=true;
      strike(game,enemy,action,move,barriers);
    }
    if(action.time>=impact+move.recover){
      enemy.monsterAction=null;
      enemy.attackWait=move.cooldown;
    }
    return;
  }
  enemy.attackWait-=dt;
  const dx=p.x-enemy.x;
  if(Math.abs(dx)>10&&enemy.flip!==(dx<0)){
    enemy.flip=dx<0;enemy.turn=.18;
  }
  const ready=gap<move.range&&enemy.attackWait<=0&&!blockedBy(enemy,p,barriers);
  if(ready){
    const angle=Math.atan2(p.y-enemy.y,p.x-enemy.x);
    const reach=move.mode==='pulse'?0:Math.min(gap,move.range-move.radius*.23);
    const aim=move.mode==='shot'?{x:p.x,y:p.y}:{x:enemy.x+Math.cos(angle)*reach,y:enemy.y+Math.sin(angle)*reach};
    enemy.monsterAction={time:0,angle,aim,struck:false};
    enemy.moving=false;
    return;
  }
  if(gap>23)walkEnemy(enemy,p,barriers,radius,speed,dt);
  else enemy.moving=false;
}
