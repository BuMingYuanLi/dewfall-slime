import {bossFrame} from './voxel-boss.js';
import {eliteAura,eliteMark,pairedBody} from './elite-art.js';
import {stages} from '../data/stages.js';
import {monsterTypes} from '../data/monsters.js';
import {intel} from './encounters.js';
import {frontierCreature} from './frontier-creatures.js';
import {wildCreature} from './wild-creatures.js';
import {minionCreature} from './minion-creatures.js';
import {surface} from './model-surface.js';

// 主色、受光面、暗面、局部点色、饰边。敌人的原始地貌跟随物种，跨图后不会串色。
const themes={
  forest:['53895c','a4d983','392d39','ef6151','f7b952'],
  desert:['bf7745','ffe5a3','562743','24d8ca','e9ac40'],
  city:['486886','a1bac8','202236','ff6748','ffb550'],
  moon:['856bc6','c6d7ff','322557','82ecff','f5d28a'],
  reef:['218b91','a5f4dc','193357','ff7276','ffcc78'],
  frost:['659ed0','deffff','353861','9efcff','d6bbff'],
  forge:['915246','efa579','352431','ff6631','ffc363'],
  grove:['68ac69','dfeda3','462742','ff83af','ffdb76']
};
const species=new Map();
for(const [land,stage] of Object.entries(stages)){
  const [base,light,dark,accent,gold]=themes[land].map(x=>'#'+x);
  for(const id of [...stage.mobs,...stage.bosses,stage.finalBoss]){
    const mob=stage.mobs.includes(id),color=mob?accent:intel(id).color;
    species.set(id,{land,builder:mob?minionCreature:['forest','desert','city','moon'].includes(land)?wildCreature:frontierCreature,
      palette:{base,light,dark,accent:color,gold,eye:'#fff8d9'}});
  }
}
export function buildCreature(m,id,pose){
  const s=species.get(id);
  if(!s)return false;
  s.builder(m,id,pose,s.palette);
  return true;
}
const clamp=x=>Math.max(0,Math.min(1,x));
const pools=new Map();
function pool(boss){
  if(!pools.has(boss)){
    const low=(navigator.deviceMemory||8)<=4;
    const n=boss?(low?352:496):(low?80:104);
    pools.set(boss,{mesh:surface(n),n,limit:boss?3:low?64:112,frames:new Map(),built:0});
  }
  return pools.get(boss);
}
function poseOf(e,calm,distant){
  const boss=e.boss,action=e.maneuver||e.action||e.monsterAction;
  const profile=monsterTypes[e.type],mv=profile?.move;
  const shared=!boss&&!action,hurt=+(e.hurt>.065),flinch=shared&&hurt;
  // 被群攻命中时，每个物种只做一个收身姿势，方向与后坐仍按各自命中计算。
  const walk=+!!(e.moving&&!action&&!flinch),rage=+!!e.enraged;
  const hz=calm?10:boss?24:distant?6:12;
  const stride=profile?.stride||85;
  const angle=calm||flinch?0:walk?e.gait/stride*6.283+(e.poseSeed||0):e.age*3.1;
  // 远处六步对应近处十二步中的偶数帧，距离或密度变化时复用同一张图。
  const count=12,step=distant?2:1;
  const cycle=Math.floor(angle*count/(6.283*step))*step%count;
  const tick=Math.floor(e.age*hz);
  const time=boss?tick/hz:cycle*6.283/(3.1*count);
  const phase=boss?angle:cycle*6.283/count;
  const since=action?Math.floor(action.time*hz)/hz:0;
  const windup=action?.wind||mv?.tell||1,duration=action?.duration||mv?.hit||.2,after=action?.recovery||mv?.recover||.4;
  const pressing=clamp((since-windup)/Math.min(.14,duration));
  const recover=clamp((since-windup-duration)/after);
  const wind=clamp(since/windup)*(1-pressing);
  const hit=pressing*(1-recover)*(action&&duration>.55?.85+.15*Math.cos((since-windup)*14):1);
  const turn=.22+wind*.24-hit*.38+.065*Math.sin(phase)*walk;
  const air=clamp((e.lift||0)/178);
  const mode=action?(action.mode||mv?.mode):(walk?'move':'idle'),skill=action?.skill||mode;
  // 同组第 0–11 格为待机，12–23 格为步行，24 为受击。
  const group=shared?e.type+'/'+(+!!calm)+'/'+rage+'/':'';
  const key=shared?group+(hurt?24:walk*12+cycle):
    [e.type,mode,skill,walk,calm,boss?(action?0:tick):cycle,Math.round(since*hz),rage,hurt].join('/');
  return {key,group,cycle,time,stride:walk*Math.sin(phase),swing:walk*Math.cos(phase),breath:calm?0:Math.sin(boss?time*3.5:phase),
    walk,wind,hit,recover,air,rage,hurt,mode,skill,turn};
}
// 优先借同种最近的步态，其次借站姿或行走姿势。借帧不写入目标键，下一帧可补齐。
const offsets=[0,1,11,2,10,3,9,4,8,5,7,6];
function nearby(frames,a){
  for(let pass=0;pass<2;pass++){
    const base=(pass?1-a.walk:a.walk)*12;
    for(const offset of offsets){
      const key=a.group+(base+(a.cycle+offset)%12);
      if(frames.has(key))return key;
    }
  }
  return a.key;
}
function frame(e,a,clock){
  const cache=pool(!!e.boss),{mesh,n,frames,limit}=cache;
  let key=a.key;
  if(a.group){
    if(cache.clock!==clock){cache.clock=clock;cache.built=0;}
    // 每个战斗帧最多补三张常规姿势。同种无可借帧时仍绘制，首领和主动招式不降级。
    if(cache.built>=3&&!frames.has(key))key=nearby(frames,a);
  }
  let canvas=frames.get(key);
  if(canvas){frames.delete(key);frames.set(key,canvas);return canvas;}
  if(a.group)cache.built++;
  if(frames.size>=limit){
    const first=frames.keys().next().value;
    canvas=frames.get(first);frames.delete(first);
  }else{
    canvas=document.createElement('canvas');
    canvas.width=canvas.height=n;
  }
  mesh.begin(a.turn,164);
  buildCreature(mesh,e.type,a);
  mesh.finish(canvas);frames.set(a.key,canvas);
  return canvas;
}
// 同种小怪共享有限组步态。人物位移、技能预警和碰撞仍由每个模拟帧驱动。
export function drawCreature(view,e,x,y,size,defeat=0){
  if(!species.has(e.type))return false;
  const c=view.ctx,z=view.zoom,p=view.hero,calm=view.motion.matches;
  const distant=!e.boss&&!e.monsterAction&&!e.action&&!e.maneuver&&p&&((p.x-e.x)**2+(p.y-e.y)**2>310**2||(view.fxDensity??1)<.6);
  const a=poseOf(e,calm,distant),boss=e.boss;
  const slack=boss&&!defeat&&e.poise?.left>0?
    (calm?1:Math.min(1,(3-e.poise.left)*6,e.poise.left*4)):0;
  const model=(boss&&bossFrame(e,a,calm,view.fxDensity??1,slack))||frame(e,a,view.battleTime);
  const hover=e.float?10:monsterTypes[e.type]?.hover||0;
  const lift=Math.min(e.lift||0,Math.max(46,y/z-size*.88-30));
  const altitude=lift+(hover?hover+(calm?0:3*a.breath):0);
  const arrival=clamp(1-(e.arrival||0)/1.05);
  const foot=y-z*(altitude*(1-slack)+(1-arrival)*19-size*.055*slack);
  const width=size*z*(boss?1.50:1.69);
  const overlap=boss&&p&&e.y>p.y&&foot>view.y(p.y)-46*z&&Math.abs(e.x-p.x)<size*.55&&(e.y-p.y)*.71<size+20;
  if(e.action?.sweep)e.action.emitter={x:0,y:(foot-y)/z-size*.47};
  view.oval(x,y,size*z*.34*(1-a.air*.5),size*z*.089,defeat?'#10132944':'#08162599');
  if(e.slow>0&&!defeat)view.oval(x,y,size*.35*z,size*.13*z,'#9fdbec77',1.25);
  if(e.isElite&&!defeat)eliteAura(view,e,x,y,size,species.get(e.type).palette.accent);
  if(a.rage&&!defeat)view.oval(x,y,size*.38*z,size*.11*z,species.get(e.type).palette.accent,2);
  c.save();c.globalAlpha=(1-defeat)*(.2+.8*arrival)*(overlap?.61:1);
  // 只偏移当前绘制的躯体，碰撞、脚下位置和出招预警仍对齐实战坐标。
  if(!calm&&!defeat&&e.hurt>0&&Number.isFinite(e.hitAngle)){
    const heavy=e.heavyUntil>view.battleTime;
    const kick=z*(boss?2.8:4.8)*(heavy?1.42:1)*Math.min(1,e.hurt/.20)**3;
    c.translate(kick*Math.cos(e.hitAngle),kick*Math.sin(e.hitAngle)*.71);
  }
  c.translate(x,foot);if(e.flip)c.scale(-1,1);
  if(slack)c.rotate(-.21*slack);
  if(defeat&&!calm)c.rotate(.62*defeat*defeat);
  if(e.variant==='fused')pairedBody(c,model,width,e.age,calm);
  else c.drawImage(model,-width*.5,-width*.813,width,width);
  c.restore();
  if(e.isElite&&!defeat)eliteMark(view,e,x,foot,width);
  if(slack){
    // 悬浮碎星直接画在战斗画布，复用首领姿势缓存，低动态模式保留静止标记。
    const r=size*z;
    c.save();c.globalAlpha=slack;c.translate(x,foot-r*.83);
    c.lineWidth=1.7;c.strokeStyle='#63391f';c.fillStyle='#ffe88b';
    for(let i=0;i<3;i++){
      const theta=(calm?.23:view.battleTime*3.6)+i*Math.PI*2/3;
      c.save();c.translate(Math.cos(theta)*r*.19,Math.sin(theta)*r*.046);
      c.rotate(theta*.5);const d=Math.max(5,r*.041);
      c.beginPath();for(let k=0;k<8;k++){
        const a=k*Math.PI/4,len=k%2?d*.29:d;
        c.lineTo(Math.cos(a)*len,Math.sin(a)*len);
      }
      c.closePath();c.stroke();c.fill();c.restore();
    }
    c.restore();
  }
  return true;
}
export function creaturePortrait(id){
  if(!species.has(id))return '';
  const e={type:id,boss:true,gait:0,age:.42};
  return frame(e,poseOf(e,true,false)).toDataURL();
}
