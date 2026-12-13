import {FAN_ANGLE} from './wave-elites.js';
import {drawContact} from './sword-contact.js';
import {paintSwordArt} from './sword-artwork.js';
import {drawLink} from './ink-links.js';
import {damageText} from './ink-kick.js';
import {impact,stamp,casting} from './spell-paint.js';
import {spells} from '../data/spell-art.js';
import {scatter} from './particles.js';
import { bossMoves } from '../data/boss-actions.js';
import { monsterTypes } from '../data/monsters.js';

const TAU=Math.PI*2;
const depth=.71;
const unit=n=>Math.min(1,Math.max(0,n));

export function decal(ctx,image,x,y,width,height,opacity,angle=0){
  if(!image.complete||!image.naturalWidth)return false;
  ctx.save();ctx.translate(x,y);
  if(angle)ctx.rotate(angle);
  ctx.globalAlpha=opacity;
  ctx.drawImage(image,-width/2,-height/2,width,height);
  ctx.restore();
  return true;
}

export function signature(game,style,point,r,angle=0,weaponId){
  if(game.fx.length>125&&r<50)return;
  const seconds=r>50?.56:.32;
  game.fx.push({kind:'signature',style,weaponId,x:point.x,y:point.y,r,angle,life:seconds,max:seconds});
}

export function warning(view,enemy,asset){
  const action=enemy.action;
  if(!action||action.struck)return;
  const {mode,aim,angle,time}=action, move=bossMoves[mode];
  const c=view.ctx,z=view.zoom;
  const intensity=unit(time/(action.wind||move.windup+move.strike));
  const center=mode==='slam'?aim:enemy;
  const x=view.x(center.x),y=view.y(center.y),r=move.radius*z;
  if(mode==='fan'||mode==='charge'){
    const distance=mode==='fan'?move.radius:action.range;
    const points=mode==='fan'
      ? [{x:enemy.x,y:enemy.y},...Array.from({length:13},(_,i)=>{
        const a=angle+move.spread*(i/6-1);
        return {x:enemy.x+Math.cos(a)*distance,y:enemy.y+Math.sin(a)*distance};
      })]
      : [[0,-move.radius],[distance,-move.radius],[distance,move.radius],[0,move.radius]].map(([u,v])=>({
        x:enemy.x+Math.cos(angle)*u-Math.sin(angle)*v,
        y:enemy.y+Math.sin(angle)*u+Math.cos(angle)*v
      }));
    c.save();c.globalAlpha=.37+.48*intensity;
    const endX=view.x(enemy.x+Math.cos(angle)*distance);
    const endY=view.y(enemy.y+Math.sin(angle)*distance);
    const fill=c.createLinearGradient(x,y,endX,endY);
    fill.addColorStop(0,'#c6894535');
    fill.addColorStop(.7,'#d3955347');
    fill.addColorStop(1,'#c77b3712');
    c.beginPath();points.forEach((point,i)=>{
      if(i===0)c.moveTo(view.x(point.x),view.y(point.y));
      else c.lineTo(view.x(point.x),view.y(point.y));
    });
    c.closePath();c.fillStyle=fill;c.fill();
    c.strokeStyle='#4a1525';c.lineWidth=5*z;c.stroke();
    c.setLineDash([9*z,4*z]);c.strokeStyle='#ffe0a4';c.lineWidth=2.6*z;c.stroke();
    c.restore();
    const stamp=Math.min(r,31*z);
    decal(c,asset('fxSigil'),x,y,stamp*2,stamp*2*depth,.42+intensity*.37);
    return;
  }
  if(mode==='slam'){
    const fill=c.createRadialGradient(0,0,0,0,0,r);
    fill.addColorStop(0,'#a6622910');fill.addColorStop(.72,'#a75e3454');fill.addColorStop(1,'#c57d442a');
    c.save();c.translate(x,y);c.scale(1,depth);c.globalAlpha=.4+intensity*.55;
    c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=fill;c.fill();
    c.setLineDash([3*z,5*z]);c.strokeStyle='#ffd19baf';c.lineWidth=1.2*z;c.stroke();
    c.restore();
  }
  decal(c,asset('fxSigil'),x,y,r*2.11,r*2.11*depth,.25+.68*intensity);
  if(mode==='nova'){
    const inner=r*(.57+.33*intensity);
    decal(c,asset('fxSigil'),x,y,inner*2,inner*2*depth,.20+.37*intensity);
  }
}

export function monsterWarning(view,enemy){
  const action=enemy.monsterAction;
  if(!action||action.struck)return;
  const {move}=monsterTypes[enemy.type],z=view.zoom,ctx=view.ctx;
  const progress=unit(action.time/(move.tell+move.hit));
  if(move.mode==='shot'){
    const x=view.x(enemy.x),y=view.y(enemy.y)-14*z;
    const beam=22+progress*16, angle=action.angle;
    const dx=Math.cos(angle)*beam*z,dy=Math.sin(angle)*beam*z*depth;
    ctx.save();ctx.globalAlpha=.75+progress*.25;
    ctx.strokeStyle=move.color;ctx.lineWidth=1.6*z;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);
    if(enemy.isElite)for(const side of (enemy.chief?[-2,-1,1,2]:[-1,1])){
      const a=angle+side*FAN_ANGLE;
      ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*beam*z,y+Math.sin(a)*beam*z*depth);
    }
    ctx.strokeStyle='#501934';ctx.lineWidth=5*z;ctx.stroke();
    ctx.strokeStyle='#ffce8a';ctx.lineWidth=2.4*z;ctx.stroke();ctx.restore();
    return;
  }
  const x=view.x(action.aim.x),y=view.y(action.aim.y);
  const r=(move.radius+9)*z;
  view.oval(x,y,r,r*depth,'rgba(226,155,89,'+(.09+progress*.14)+')');
  view.oval(x,y,r,r*depth,'#4d1722cc',4*z);
  view.oval(x,y,r,r*depth,'#ffcb84',2*z);
}

function pulse(view,fx,asset,x,y,phase){
  const {ctx:c,zoom:z}=view;
  const radius=fx.r*z*(.32+phase*.76),angle=Math.atan2(Math.sin(fx.angle)*depth,Math.cos(fx.angle));
  const alpha=Math.pow(1-phase,.66)*.88;
  const style=fx.art||'fxWater';
  if(style==='fxSlash'||style==='fxDust'){
    const dust=style==='fxDust', drift=(dust?21:25)*z*phase;
    const advance=dust?-1:1;
    decal(c,asset(style),x+Math.cos(angle)*drift*advance,y+Math.sin(angle)*drift*advance,
      radius*(dust?2.8:2.15),radius*(dust?1.0:1.35),alpha*(dust?.58:1),angle+(dust?0:Math.PI));
  }else if(style==='fxEmber'){
    decal(c,asset(style),x,y-7*z,radius*2,radius*1.1,alpha,angle);
  }else if(!decal(c,asset(style),x,y,radius*2.17,radius*2.17*depth,alpha)){
    c.save();c.globalAlpha=alpha;view.oval(x,y,radius,radius*depth,fx.color,1.5*z);c.restore();
  }
}

function link(view,fx,asset,x,y,phase){
  if(drawLink(view,fx,asset,x,y,phase))return;
  const c=view.ctx,z=view.zoom;
  const dx=view.x(fx.toX)-x,dy=view.y(fx.toY)-y,len=Math.hypot(dx,dy);
  if(len<1)return;
  const layers=spells[fx.weaponId],tone=layers?.[0][1]||fx.color;
  const vine=fx.art==='vine',star=fx.art==='star',bell=fx.art==='chime';
  const silk=fx.art==='silk',shard=fx.weaponId==='shard'||fx.weaponId==='hail';
  const calm=view.motion.matches,detail=!calm&&view.fxDensity>.65;
  const anim=calm?.46:phase,q=calm?1:unit((phase-Math.min(5,fx.hop||0)*.043)*4.6);
  if(!q)return;
  c.save();c.translate(x,y-12*z);c.rotate(Math.atan2(dy,dx));
  const count=Math.max(3,Math.min(detail?18:8,Math.ceil(len/(17*z))));
  // 纹样、装饰与连线取自同一条波形，转弯时不会漂出主线。
  function offset(u){
    const w=Math.sin(u*Math.PI);
    if(silk)return Math.sin(u*17-anim*8)*8*w;
    if(shard)return 0;
    if(fx.weaponId==='tuning')return Math.sin(u*26-anim*12)*10*w;
    if(fx.weaponId==='prism'||fx.weaponId==='winter')return Math.abs(u-.5)*16*w;
    if(vine)return (14+3*Math.sin(u*17))*w;
    if(star)return -19*w;
    if(bell)return Math.sin(u*15-anim*9)*7*w;
    if(fx.art==='fxSlash')return 11*w;
    return Math.sin(u*count*2.43+fx.x+Math.floor(anim*4))*w*Math.min(12,len*.1);
  }
  c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(0,0);
  for(let i=1;i<=count;i++){
    const u=i/count*q;
    c.lineTo(u*len,offset(u)*z);
  }
  for(const [width,opacity,color] of [[7,.15,tone],[2.7,.91,vine?'#8ad47a':tone],[1,.97,layers?.[1]?.[1]||'#ffffea']]){
    c.globalAlpha=(1-phase)*opacity*view.fxDensity;c.strokeStyle=color;c.lineWidth=width*z;c.stroke();
  }
  if(detail&&silk){
    // 两股丝线绕同一条命中路径交编，低画质仅保留主线。
    c.beginPath();c.moveTo(0,0);
    for(let j=1;j<=count;j++){
      const u=j/count*q;
      c.lineTo(u*len,-offset(u)*z);
    }
    c.lineWidth=1.6*z;c.strokeStyle=layers?.[1]?.[1]||'#a9fff2';c.stroke();
  }
  if(detail&&layers){
    const mark=layers.at(-1)[0];
    const pos=Math.min(q,.1+.9*unit(phase*1.86));
    stamp(c,asset,mark,len*pos,offset(pos)*z,22*z,22*z,1-phase,shard?phase*4:0);
  }
  if((vine||star||bell)&&detail){
    for(let i=1;i<=4;i++){
      const u=i/5;
      if(u>q)continue;
      const px=u*len,py=offset(u)*z;
      c.save();c.translate(px,py);c.rotate(i%2?.95:-.95);
      c.fillStyle=fx.color;c.beginPath();
      if(vine){
        c.moveTo(0,0);c.quadraticCurveTo(4*z,-5*z,10*z,0);c.quadraticCurveTo(3*z,6*z,0,0);
      }else{
        for(let j=0;j<8;j++){
          const r=(j%2?1.7:5)*z;
          c.lineTo(Math.cos(j*TAU/8)*r,Math.sin(j*TAU/8)*r);
        }
      }
      c.fill();c.restore();
    }
  }
  c.restore();
}

// 浪返在起跳点命中，水冠沿原判定半径展开，水珠顺冲刺方向拉出尾迹。
function tide(view,asset,fx,x,y,t){
  const c=view.ctx,r=fx.r*view.zoom,u=1-(1-t)**3,angle=fx.angle;
  c.save();c.translate(x,y);c.scale(1,depth);c.rotate(angle);
  c.globalAlpha=(1-t*t)*.91;
  const n=view.motion.matches?3:7;
  for(let i=0;i<n;i++){
    const a=i*TAU/n+u*.48;
    c.save();c.rotate(a);c.translate(r*(.27+.65*u),0);
    stamp(c,asset,'wave',0,0,r*.66,r*.68,.92,1.48);
    c.restore();
  }
  c.strokeStyle='#b2ffff';c.lineWidth=2.2*view.zoom;
  for(const side of [-1,1]){
    c.beginPath();c.moveTo(r*u*1.04,side*13*view.zoom);
    c.quadraticCurveTo(r*.4,side*r*.81,-r*.68*u,side*r*.48);c.stroke();
  }
  if(!view.motion.matches)for(let i=0;i<22;i++){
    const a=i*2.4,d=r*(.19+u*(.61+(i%5)*.08));
    c.fillStyle=i%3?'#9defff':'#fff';
    c.beginPath();c.ellipse(Math.cos(a)*d,Math.sin(a)*d,5*view.zoom,2.4*view.zoom,a,0,TAU);c.fill();
  }
  c.restore();
}

function floorEffect(fx){
  return fx.kind==='tide'||fx.kind==='signature'&&fx.r>50||fx.kind==='ring'&&!['fxSlash','fxEmber'].includes(fx.art);
}
export function paintFloor(view,game,asset){
  casting(view,game,asset);
  for(const fx of game.fx){
    if(!floorEffect(fx)||!view.visible(fx.x,fx.y,fx.r*1.5+25))continue;
    const x=view.x(fx.x),y=view.y(fx.y),phase=unit(1-fx.life/fx.max);
    if(fx.kind==='tide'){tide(view,asset,fx,x,y,phase);continue;}
    if(fx.kind==='signature')impact(view,fx,asset,x,y,phase);
    else{
      pulse(view,fx,asset,x,y,phase);
      if(fx.art==='fxImpact'&&fx.r>80)scatter(view,fx,x,y,phase);
    }
  }
}

export function paintEffects(view,game,asset){
  const {ctx:c,zoom:z}=view,p=game.player;
  // 同一小片区域只显示最新的一次友方溅射与数字，保留每条连锁和所有敌方信号。
  const seen=view.fxDensity<.78?new Set():null;
  let contacts=view.fxDensity<.7?3:7;
  if(p.doll){
    for(const f of game.fx)if(f.kind==='sword'&&view.visible(f.x,f.y,f.r+60))
      paintSwordArt(view,f,view.x(f.x),view.y(f.y),1-f.life/f.max);
  }
  for(let i=game.fx.length-1;i>=0;i--){
    const fx=game.fx[i];
    if(fx.kind==='corpse'||floorEffect(fx))continue;
    const pad=fx.kind==='sword'?fx.r+60:fx.kind==='line'?Math.hypot(fx.toX-fx.x,fx.toY-fx.y)+28:90;
    if(!view.visible(fx.x,fx.y,pad))continue;
    const x=view.x(fx.x),y=view.y(fx.y),phase=1-fx.life/fx.max;
    if(seen&&(fx.kind==='number'||fx.weaponId&&fx.kind==='signature')){
      const cell=(Math.floor(x/(38*z))*65536+Math.floor(y/(44*z)))*2+(fx.kind==='number'?1:0);
      if(seen.has(cell))continue;
      seen.add(cell);
    }
    if(fx.kind==='sword'){if(!p.doll)paintSwordArt(view,fx,x,y,phase);continue;}
    if(fx.kind==='ring')pulse(view,fx,asset,x,y,phase);
    if(fx.kind==='line')link(view,fx,asset,x,y,phase);
    if(fx.kind==='signature')impact(view,fx,asset,x,y,phase);
    if(fx.kind==='number'){
      if(view.fxDensity<.6&&phase>.46)continue;
      if(fx.cutKind!=null&&phase<.68&&(fx.finish||contacts-- > 0))drawContact(view,fx,x,y,phase);
      if(fx.damage){damageText(view,fx,x,y,phase);continue;}
      c.save();c.globalAlpha=(1-phase)*view.fxDensity;
      c.fillStyle=fx.color;c.font='bold 13px system-ui';c.textAlign='center';
      c.strokeStyle='#1b1225';c.lineWidth=2.4;c.strokeText(fx.text,x,y-22-phase*26);
      c.fillText(fx.text,x,y-22-phase*26);c.restore();
    }
  }
  for(const special of game.specials){
    const q=1-special.life/special.max,x=view.x(p.x),y=view.y(p.y);
    if(special.kind==='bomb'){
      const r=20+Math.pow(q,2.85)*Math.hypot(view.w,view.h);
      decal(c,asset('fxImpact'),x,y,r*2,r*2*depth,Math.sin(q*Math.PI)*.45);
      if(q<.5)view.sprite('bomb',x,y-26-q*42,36,{alpha:1-q});
    }else{
      for(let i=0;i<18;i++){
        const a=i*2.399+q*2,r=Math.pow(1-q,1.65)*Math.hypot(view.w,view.h)*(.24+(i%6)*.065);
        decal(c,asset('fxWater'),x+Math.cos(a)*r,y+Math.sin(a)*r*depth,11*z,7*z,1-q*.65);
      }
      view.sprite('magnet',x,y-56,34,{alpha:1-q});
    }
  }
}
