import { monsterTypes } from '../data/monsters.js';

const TAU=Math.PI*2;
const unit=n=>Math.min(1,Math.max(0,n));

export function monsterMotion(enemy,defeat,reduced){
  const profile=monsterTypes[enemy.type],action=enemy.monsterAction,move=profile.move;
  const type=enemy.model||enemy.type,metal=['drone','moonEye','static','wreck'].includes(type);
  const heavy=['golem','moonRock','sandstone'].includes(type);
  const clock=enemy.age*(heavy?2.65:type==='moonJelly'?3.7:4.6)+enemy.poseSeed;
  const pulse=Math.sin(clock);
  const stride=enemy.gait/profile.stride*TAU+enemy.poseSeed;
  const step=enemy.moving?Math.sin(stride):0;
  let height=profile.hover+pulse*profile.hover*.24+Math.max(0,step)*profile.lift;
  let squash=pulse*.025+step*profile.squash;
  let lean=step*profile.sway;
  // 不同体重、材质和运动方式各自控制重心、落地回弹与滞后。
  let slide=0;
  if(type==='mushroom'){
    const hop=Math.max(0,step);
    height=profile.lift*hop;
    squash=.016*pulse+Math.max(0,-step)*.13-hop*.083;
    lean=.053*step;
  }else if(type==='moonJelly'||type==='wisp'||type==='mirage'){
    const bell=Math.sin(clock-.73);
    slide=2.1*Math.cos(clock*.68);
    height=profile.hover*(1+.32*pulse)+1.4*step;
    squash=(type==='moonJelly'?.117:.048)*bell;
    lean=.065*Math.cos(clock*.68)-.026*step;
  }else if(metal){
    const tracked=type==='wreck';
    height=tracked?Math.abs(step)*1.1:profile.hover+2.7*pulse;
    slide=tracked?0:1.6*Math.sin(clock*.56);
    lean=tracked?.023*step:.053*Math.cos(clock*.56)+(enemy.moving?.066:0)*(enemy.flip?-1:1);
    squash=0;
  }else if(heavy){
    height=Math.abs(step)*profile.lift;
    lean=step*.047;slide=step*1.85;
    squash=.011*pulse-.013*Math.abs(step);
  }else if(type==='scorpion'){
    height=1.2*Math.abs(step);slide=step*1.5;lean=.04*step;
  }
  let alpha=1,frameTime=enemy.age,state=enemy.moving?'move':'idle';
  const turn=enemy.turn/.18;
  lean+=(enemy.flip?1:-1)*turn*.105;
  if(turn>.025){state='turn';frameTime=.18-enemy.turn;}

  if(action){
    const t=action.time,impact=move.tell+move.hit;
    if(t<move.tell){state='charge';frameTime=t;}
    else if(t<impact+.085){state='attack';frameTime=t-move.tell;}
    else {state='recover';frameTime=t-impact-.085;}
    const wind=unit(t/move.tell)*(1-unit((t-move.tell)/move.hit));
    const release=unit((t-move.tell)/move.hit)*(1-unit((t-impact)/move.recover));
    const direction=enemy.flip?-1:1;
    const settle=Math.sin(19*Math.max(0,t-impact))*(1-unit((t-impact)/move.recover));
    squash+=(wind*.107-release*.076+.035*settle)*(metal?.14:heavy?.41:1);
    if(move.mode==='shot')slide+=direction*(wind*2-release*5+settle*1.6);
    if(move.mode==='slam')height+=Math.max(0,settle)*2.8;
    lean+=direction*(wind*-.105+release*.178+.05*settle);
    height+=move.mode==='bite'?Math.sin(unit((t-move.tell)/(move.hit+.073))*Math.PI)*10:wind*(move.mode==='slam'?5:2);
  }

  const recoil=enemy.hurt/.20*(1-defeat);
  if(recoil&&(!action||state==='recover')){state='hurt';frameTime=.20-enemy.hurt;}
  const hitAngle=enemy.hitAngle||0,motion=reduced?.58:1;
  lean+=Math.cos(hitAngle)*recoil*.19;
  squash+=recoil*.085;
  if(enemy.age<.24&&!defeat){
    const arrive=unit(enemy.age/.24);
    alpha=.35+arrive*.65;
    squash+=(1-arrive)*.19;
    state='spawn';frameTime=enemy.age;
  }
  if(defeat){
    alpha=1-defeat;
    lean+=(enemy.flip?-1:1)*defeat*.82;
    height=profile.hover*(1-defeat)-defeat*3;
    squash+=defeat*.33;
    state='defeat';frameTime=defeat*(enemy.float?.50:.42);
  }
  return {height:profile.hover+(height-profile.hover)*motion,squash:squash*motion,tilt:lean*motion,alpha,state,frameTime,
    recoilX:(slide+Math.cos(hitAngle)*recoil*6)*motion,recoilY:Math.sin(hitAngle)*recoil*4*motion};
}
