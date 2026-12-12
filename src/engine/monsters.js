import {FAN_ANGLE} from './wave-elites.js';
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
    game.hooks?.sound?.('enemyShot',enemy);
    const fan=enemy.chief&&game.minionShots<=10?2:enemy.isElite&&game.minionShots<=12?1:0;
    for(let i=-fan;i<=fan;i++){
      const aim=angle+FAN_ANGLE*i;
      game.minionShots++;
      game.shots.push({x:enemy.x,y:enemy.y,vx:Math.cos(aim)*move.speed,vy:Math.sin(aim)*move.speed,
        r:move.radius,damage:enemyPower(game,enemy)*(enemy.isElite?(i?.88:1):.80),life:1.9,color:move.color,art:move.art||'fxEmber',hostile:true,minion:true});
    }
    burst(game,enemy.x,enemy.y-11,19,move.color,.28,move.art||'fxEmber',angle);
    return;
  }
  game.hooks?.sound?.(move.mode==='pulse'?'pulse':'leaf',enemy,.79);
  const color=move.mode==='pulse'?'#d5a7ff':'#f0b678';
  const art=move.mode==='pulse'?'fxWater':move.mode==='bite'||move.mode==='sting'||move.mode==='sweep'?'fxSlash':'fxImpact';
  burst(game,aim.x,aim.y,move.radius,color,.39,art,angle);
  if(enemy.isElite&&game.zones){
    // 固定落点。轻型沿原方向追击，重型在原落点触发余震，击杀施法者可消掉预警。
    const heavy=enemy.eliteKind==='heavy',ahead=heavy?0:56;
    const pt={x:aim.x+Math.cos(angle)*ahead,y:aim.y+Math.sin(angle)*ahead};
    if(enemy.chief&&!action.lured){
      // 猎手在出手时封截去路，重型再震远端。第二圈共用地面预警，阵亡立即取消。
      const to=heavy?{x:aim.x+Math.cos(angle)*128,y:aim.y+Math.sin(angle)*128}:
        anticipate(enemy,p,dist(enemy,p),.55,103,barriers);
      if(!blockedBy(enemy,to,barriers))game.zones.push({x:to.x,y:to.y,r:heavy?78:69,
        wait:1.41,max:1.41,color:'#ff7765',style:heavy?'mine':'leaf',owner:enemy,
        aftershock:true,physical:move.mode!=='pulse',damage:enemyPower(game,enemy)*.90});
    }
    if(!blockedBy(enemy,pt,barriers))game.zones.push({...pt,r:heavy?move.radius+23:42,
      wait:.85,max:.85,color,style:heavy?'mine':'leaf',owner:enemy,aftershock:true,
      physical:move.mode!=='pulse',damage:enemyPower(game,enemy)*.90});
  }
  if(dist(p,aim)<move.radius+9&&dist(enemy,p)<move.range+move.lunge+move.radius&&
     !blockedBy(enemy,p,barriers)&&!blockedBy(aim,p,barriers))game.hurt(enemyPower(game,enemy),move.mode==='pulse'?'magic':'physical');
}

// 只用已经走出的速度做短预判。急转、停步、贴脸或躲到掩体后都能破坏预判。
function anticipate(enemy,p,gap,seconds,limit,barriers){
  const vx=p.vxSample||0,vy=p.vySample||0;
  if((!vx&&!vy)||gap<34||!limit)return p;
  const t=Math.min(seconds,limit/Math.hypot(vx,vy));
  const ahead={x:p.x+vx*t,y:p.y+vy*t};
  if(barriers.length&&(blockedBy(p,ahead,barriers)||blockedBy(enemy,ahead,barriers)))return p;
  return ahead;
}

// 远程优先找同时能走到、能看见目标的侧翼射点。转角两边都不通则交回原有绕障寻路。
function firingPoint(enemy,p,focus,range,nx,ny,side,barriers,radius){
  const back=range*.69,offset=range*.35;
  for(let i=0;i<2;i++){
    const along=i?-side:side;
    const point={x:focus.x-back*nx-along*offset*ny,y:focus.y-back*ny+along*offset*nx};
    if(!barriers.length||(!blockedBy(enemy,point,barriers,radius)&&!blockedBy(point,p,barriers)))return point;
  }
  return p;
}

function approach(enemy,p,move,gap,barriers,radius){
  const ranged=move.mode==='shot';
  const flank=move.mode==='sting'||move.mode==='bite';
  const press=move.mode==='pulse'||move.mode==='sweep';
  const seed=enemy.poseSeed||0,side=Math.floor(seed*3)%2?1:-1;
  const nx=(p.x-enemy.x)/gap,ny=(p.y-enemy.y)/gap;
  // 快速近战抢侧翼，范围攻击卡在前进方向，重型敌人压正面。越近越直接追身。
  const closing=unit((gap-30)/100);
  const focus=anticipate(enemy,p,gap,ranged ? .26 : press ? .35 : flank ? .42 : .19,
    closing*(ranged?32:press?45:flank?62:27),barriers);
  if(ranged&&gap<move.range*1.48)
    return firingPoint(enemy,p,focus,move.range,nx,ny,side,barriers,radius);
  if(!flank&&!ranged&&move.mode!=='sweep')return focus;
  const span=side*unit((gap-move.range*.82)/120)*
    (move.mode==='sting'?72:move.mode==='sweep'?31:44);
  if(!span)return focus;
  const point={x:focus.x-ny*span,y:focus.y+nx*span};
  return barriers.length&&blockedBy(enemy,point,barriers,radius)?p:point;
}

function steer(enemy,p,move,gap,barriers,radius,lured){
  // 每只怪错开重算。缓存只供寻路，绝不拿旧位置判定攻击。
  const age=enemy.age||0;
  const direct=lured||gap>480||(gap<move.range*.75&&move.mode!=='shot');
  if(enemy.planFor===p&&(direct?enemy.waypoint===p:enemy.planUntil>age))return enemy.waypoint;
  const point=direct?p:approach(enemy,p,move,gap,barriers,radius);
  if(enemy.planFor!==p||(enemy.route===enemy.waypoint&&point!==enemy.waypoint))enemy.routeUntil=0;
  enemy.planFor=p;enemy.planUntil=direct?0:age+.24+(enemy.poseSeed||0)*.014;
  enemy.waypoint=point;
  return point;
}

function prepare(enemy,p,move,gap,barriers,lured){
  const shot=move.mode==='shot',pulse=move.mode==='pulse';
  const lead=shot ? .31+gap/move.speed*.18 : move.mode==='sting' ? .21 : move.mode==='bite' ? .13 : .18;
  const limit=shot ? gap*.34 : Math.min(gap*.48,move.radius*.69);
  const target=lured||pulse?p:anticipate(enemy,p,gap,lead,limit,barriers);
  const angle=Math.atan2(target.y-enemy.y,target.x-enemy.x);
  const reach=pulse?0:Math.min(target===p?gap:dist(enemy,target),move.range-move.radius*.23);
  const aim=shot?{x:target.x,y:target.y}:{x:enemy.x+Math.cos(angle)*reach,y:enemy.y+Math.sin(angle)*reach};
  enemy.monsterAction={time:0,angle,aim,struck:false,lured};
  enemy.planUntil=enemy.routeUntil=0;
  enemy.moving=false;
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
      enemy.attackWait=move.cooldown*(enemy.chief?.49:enemy.isElite?.72:1);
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
    prepare(enemy,p,move,gap,barriers,p!==game.player);
    return;
  }
  if(speed>0&&gap>23){
    const waypoint=steer(enemy,p,move,gap,barriers,radius,p!==game.player);
    walkEnemy(enemy,waypoint,barriers,radius,speed,dt);
  }else enemy.moving=false;
}
