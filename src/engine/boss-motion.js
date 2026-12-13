import {bossMoves,joints} from '../data/boss-actions.js';

import {parts} from '../data/boss-parts.js';
const smooth=t=>{const n=Math.max(0,Math.min(t,1));return n*n*(3-2*n);};

// 用角度驱动两个刚性骨段，末端比根关节稍晚反向。
// 所有曲线读取战斗时钟，暂停、低帧率或提前撞墙都无需额外计时器。
export function motion(art,action,t,reduced=false){
  const mode=action.mode,m=bossMoves[mode],impact=m.windup+m.strike;
  const rush=mode==='charge',slam=mode==='slam',fan=mode==='fan';
  // 招式的蓄力、持续、收招映射到关节时间线。跃击在落地时才砸下拳头。
  if(action.skill){
    const hitAt=action.wind+(action.leaping?action.duration:0);
    const hold=action.leaping?0:action.duration;
    const normalized=t<hitAt?t/hitAt*impact:t<hitAt+hold?impact:
      impact+(t-hitAt-hold)/action.recovery*m.recover;
    const pose=motion(art,{mode,range:0},normalized,reduced);
    const active=Math.min(1,Math.max(0,(t-action.wind)/action.duration));
    const wave=Math.sin(active*Math.PI)*(reduced?.25:1);
    if(action.leaping)pose.tilt+=.15*wave*Math.cos(active*Math.PI);
    for(const [i,limb] of pose.limbs.entries()){
      const side=i%2?-1:1;
      if(parts[art][i].kind==='wing'){
        limb.root+=side*.16*wave*Math.sin(active*Math.PI*5);
        limb.hinge+=side*.13*wave*Math.sin(active*Math.PI*5-.75);
      }
      if(action.sweep){
        limb.root+=side*wave*(action.skill==='flail'?.27:.15)*Math.cos(active*Math.PI);
        limb.hinge+=side*.08*wave;
      }else if(rush&&parts[art][i].kind==='leg'){
        limb.root+=side*.22*wave*Math.sin(t*27);
        limb.hinge-=side*.19*wave*Math.sin(t*27-.45);
      }else if(action.gates||action.skill==='spiral'){
        limb.root+=side*.16*wave*Math.sin(t*10);
      }
    }
    return pose;
  }
  const travel=rush?Math.min(m.dash,(action.range??m.dash*m.speed)/m.speed):0;
  const stop=Math.min(impact+travel,action.stopTime??Infinity);
  const rest=Math.max(.01,impact+m.recover-stop);
  const phase=Math.max(0,(t-stop)/rest);
  const snap=smooth((t-m.windup)/m.strike);
  const wind=t/m.windup,load=smooth(wind/.81)*(1-snap);
  
  const hit=snap*(1-smooth((phase-.09)/.91));
  const bounce=reduced?0:Math.sin(phase*Math.PI*3)*Math.pow(1-smooth(phase),2);
  const power=reduced?.49:1;
  const limbs=parts[art].map(({kind},k)=>{
    const side=k===0?1:-1,force=joints[art]?.[4+k]??1;
    const pre=smooth((wind-(k%2?.14:.025))/.78)*(1-smooth((t-m.windup+.025)/(m.strike+.025)));
    const tip=smooth((wind-(k%2?.24:.16))/.71)*(1-smooth((t-m.windup-.021)/m.strike));
    const snapTip=smooth((t-m.windup-.021)/m.strike)*(1-smooth((phase-.16)/.84));
    const step=Math.sin((t-impact)*22+k*Math.PI)*hit;
    const cycle=Math.sin(wind*7+k*.6)*load;
    let a,b;
    switch(kind){
      case 'cannon':
        a=.16*pre-.12*hit+.09*bounce;b=.14*tip-.24*snapTip;break;
      case 'robe':
        a=.14*pre+.31*hit+.04*cycle;b=-.19*tip+.23*snapTip;break;
      case 'fist':
        a=-.32*pre+.22*hit;b=.16*tip-.39*snapTip;break;
      case 'wing':
        a=.24*pre-.34*hit+.09*cycle+.1*bounce;
        b=.28*tip-.24*snapTip+.14*bounce;break;
      case 'tail':
        a=-.32*pre+.34*hit+.09*cycle;
        b=-.41*tip+.55*snapTip+.21*bounce;break;
      case 'leg':
        a=.27*pre-.29*hit+(rush?.25*step:0);
        b=-.33*tip+.22*snapTip+(rush?.28*step:.17*bounce);break;
      case 'claw':
        a=.27*pre-.21*hit+.065*step;b=.24*tip-.32*snapTip;break;
      case 'torch':
        a=.34*pre-.6*hit;b=-.32*tip+.31*snapTip+.11*bounce;break;
      case 'piston':
        a=-.13*pre+.16*hit+.035*step;b=.14*tip-.13*snapTip;break;
      default:
        a=slam?.56*pre-.12*hit:fan?-.2*pre+.41*hit:rush?.35*pre-.28*hit:-.19*pre+.48*hit;
        b=slam?.59*tip-.22*snapTip:-.26*tip+.28*snapTip;
        if(kind==='ball'){a*=1.32;b+=.28*tip+.25*bounce;}
        a+=.048*cycle+.12*bounce;b+=.15*bounce;
    }
    const scale=power*side*(kind==='piston'?1:force)*(art==='sphinx'?.52:art==='ancient'?.76:1);
    // 轮廓狭窄的关节限制摆幅，沉重的拳锤在收势时略微滞后。
    const limit=({selene:.43,luna:.61,amethyst:.68,hollow:.71,sunWarden:.7,sentinel:.68,scarlet:.65,runner:.6,duneScorpion:.7,ancient:.68,streetCrusher:.84,sandOracle:.66,bramble:.73,eclipse:.75})[art]??.94;
    return {root:a*scale*limit,hinge:b*scale*limit};
  });
  return {limbs,load,hit,bounce,power,tilt:power*((rush?.085:slam?.064:.035)*(hit-load)+.032*bounce),squash:0};
}
