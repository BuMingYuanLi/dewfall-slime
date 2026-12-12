export {bossPose} from './segments.js';
import { monsterTypes } from '../data/monsters.js';

const monsterPoses={
  bite:{gather:[[-.05,-.055],[.06,-.055],[-.06,.14]],strike:[[.04,.055],[-.06,.06],[.19,-.16]]},
  sting:{gather:[[.09,.04],[-.07,.05],[-.075,.08],[-.17,-.17]],strike:[[-.11,-.05],[.11,.07],[.09,-.05],[.19,.15]]},
  shot:{gather:[[.07,-.09],[-.10,-.09],[-.04,.02]],strike:[[-.14,.06],[.12,.04],[.13,-.08]]},
  sweep:{gather:[[-.13,-.11],[.055,-.02],[-.065,.02]],strike:[[.14,.065],[.14,.045],[.08,-.055]]},
  pulse:{gather:[[.07,.06],[-.07,.06],[0,.08]],strike:[[-.15,-.075],[.14,-.08],[0,-.15]]},
  slam:{gather:[[-.09,-.24],[.10,-.21],[-.03,-.11]],strike:[[.095,.13],[-.03,.112],[.055,.15]]}
};

const cache=new WeakMap();
const unit=n=>Math.min(1,Math.max(0,n));
const ease=n=>{const x=unit(n);return x*x*(3-2*x);};

export function monsterPose(enemy,image,reduced){
  const action=enemy.monsterAction,profile=monsterTypes[enemy.type];
  if(!action||!profile)return null;
  const move={windup:profile.move.tell,strike:profile.move.hit,recover:profile.move.recover};
  return poseSprite(enemy,image,reduced,action,profile.anchors,move,monsterPoses[profile.move.mode],
    reduced?10:24,4,125);
}

// 普通怪使用低分辨率网格。
function poseSprite(enemy,image,reduced,action,anatomy,move,pose,fps,slices,resolution){
  const iw=image.naturalWidth??image.width,ih=image.naturalHeight??image.height;
  if(!action||!anatomy||image.complete===false||!iw||!ih)return null;
  const [left,right,head,facing,tail]=anatomy;
  const tick=Math.floor(action.time*fps);
  let stored=cache.get(enemy);
  if(stored?.action!==action||stored?.tick!==tick||stored?.fps!==fps||stored?.image!==image){
    const scale=Math.min(1,resolution/Math.max(iw,ih));
    const width=Math.round(iw*scale),height=Math.round(ih*scale);
    const xpad=Math.ceil(width*.30),ypad=Math.ceil(height*.30);
    const canvas=stored?.canvas||document.createElement('canvas');
    if(canvas.width!==width+xpad*2||canvas.height!==height+ypad*2){
      canvas.width=width+xpad*2;canvas.height=height+ypad*2;
    }
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const t=Math.min(action.time,(tick+.3)/fps);
    const lunge=ease((t-move.windup)/move.strike);
    const gather=ease(t/move.windup)*(1-lunge);
    const progress=unit((t-move.windup-move.strike)/move.recover);
    const strike=lunge*(1-ease(progress));
    const rigid=['drone','moonEye','static','wreck'].includes(enemy.model||enemy.type);
    const factor=(reduced?.55:1)*(rigid?.38:.87);
    const anchors=tail?[left,right,head,tail]:[left,right,head];
    const points=Array.from({length:slices+1},(_,j)=>Array.from({length:slices+1},(_,i)=>{
      const u=i/slices,v=j/slices;
      let dx=0,dy=0;
      anchors.forEach(([x,y],k)=>{
        const influence=ease(1-Math.hypot((u-x)/.51,(v-y)/.52));
        const [ax,ay]=pose.gather[k]||[0,0], [bx,by]=pose.strike[k]||[0,0];
        const direction=k>=2?facing:1;
        dx+=(ax*gather+bx*strike)*influence*direction;
        dy+=(ay*gather+by*strike)*influence;
      });
      return {x:(u+dx*factor)*width+xpad,y:(v+dy*factor)*height+ypad};
    }));
    const cellW=width/slices,cellH=height/slices;
    for(let j=0;j<slices;j++) for(let i=0;i<slices;i++){
      const a=points[j][i],b=points[j][i+1],c=points[j+1][i],d=points[j+1][i+1];
      triangle(ctx,image,width,height,a,b,c,i*cellW,j*cellH,cellW,cellH);
      triangle(ctx,image,width,height,d,c,b,(i+1)*cellW,(j+1)*cellH,-cellW,-cellH);
    }
    stored={canvas,action,tick,fps,image,padX:xpad/width,padY:ypad/height};
    cache.set(enemy,stored);
  }
  return stored;
}

function triangle(ctx,image,width,height,p0,p1,p2,sx,sy,cellW,cellH){
  const ax=(p1.x-p0.x)/cellW,ay=(p1.y-p0.y)/cellW;
  const bx=(p2.x-p0.x)/cellH,by=(p2.y-p0.y)/cellH;
  const centerX=(p0.x+p1.x+p2.x)/3,centerY=(p0.y+p1.y+p2.y)/3;
  ctx.save();ctx.beginPath();
  for(const [i,p] of [p0,p1,p2].entries()){
    const x=p.x+(p.x-centerX)*.045,y=p.y+(p.y-centerY)*.045;
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.closePath();ctx.clip();
  ctx.transform(ax,ay,bx,by,p0.x-ax*sx-bx*sy,p0.y-ay*sx-by*sy);
  ctx.drawImage(image,0,0,width,height);
  ctx.restore();
}
