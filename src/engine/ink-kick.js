import {spells} from '../data/spell-art.js';

const ink='#17112d',white='#fffce3';
const clamp=x=>Math.min(1,Math.max(0,x));
// 共用的射出口轮廓，沿局部 +X 方向。水、晶、风三种形状分别用圆瓣、锋角和双分叉。
function flare(c,length,h,tone,shape){
  c.beginPath();c.moveTo(-h*.28,0);
  if(shape==='splash'){
    c.quadraticCurveTo(0,-h*1.2,length*.5,-h*.45);
    c.quadraticCurveTo(length*.4,-h*.89,length,-h*.09);
    c.quadraticCurveTo(length*.89,h*.55,length*.55,h*.32);
    c.quadraticCurveTo(length*.18,h*1.37,-h*.28,0);
  }else if(shape==='needle'||shape==='volley'){
    c.lineTo(length*.94,-h*.88);c.lineTo(length*.31,0);
    c.lineTo(length,h*.71);c.lineTo(length*.13,h*.47);
  }else{
    c.lineTo(length*.43,-h);c.lineTo(length*.31,-h*.26);
    c.lineTo(length,0);c.lineTo(length*.32,h*.28);c.lineTo(length*.48,h*.84);
    c.lineTo(0,h*.44);
  }
  c.closePath();c.strokeStyle=ink;c.lineWidth=Math.max(1,h*.31);c.stroke();
  c.fillStyle=tone;c.fill();
  c.beginPath();c.moveTo(-h*.19,0);c.lineTo(length*.26,-h*.38);
  c.lineTo(length*.7,0);c.lineTo(length*.23,h*.36);c.closePath();c.fillStyle=white;c.fill();
}

export function muzzle(view,id,age,width,height){
  if(age<0||age>=.17||view.motion.matches)return;
  const c=view.ctx,[[,tone,shape]]=spells[id],t=age/.17,u=1-(1-t)**3;
  const size=Math.max(15*view.zoom,width);
  c.save();c.lineJoin='round';c.translate(width*.42,-height*.06);
  c.globalAlpha*=Math.min(1,2.4*(1-t));
  if(t<.62)flare(c,size*(.52+.67*u),size*(.4-.3*t),tone,shape);
  if(view.fxDensity>.55){
    // 两侧迸出亮片，尾端分离，出手后迅速留出视野。
    for(const k of [-1,1]){
      c.save();c.rotate(k*.51);c.translate(size*(.22+u*(k>0?.59:.87)),k*size*.05);c.rotate(k*t*.8);
      c.fillStyle=ink;c.fillRect(0,-size*.078,size*.26,size*.15);
      c.fillStyle=white;c.fillRect(0,-size*.046,size*.22,size*.085);c.restore();
    }
  }
  c.restore();
}

// 中心以两级硬边呈现接触点，随后碎片沿入射方向散开，位置不依赖刷新率。
function star(c,r,n,fill,line){
  c.beginPath();
  for(let i=0;i<2*n;i++){
    const a=i*Math.PI/n,arm=r*(i%2?.38:i%4?.71:1);
    c.lineTo(arm*Math.cos(a),arm*Math.sin(a));
  }
  c.closePath();
  if(line){c.lineWidth=line;c.strokeStyle=ink;c.stroke();}
  c.fillStyle=fill;c.fill();
}
export function contact(view,fx,asset,x,y,phase){
  const parts=spells[fx.weaponId];
  if(!parts||fx.bossType||fx.r>50)return false;
  const c=view.ctx,z=view.zoom,q=view.fxDensity??1,calm=view.motion.matches;
  const [,tone,path]=parts[0],edge=parts[1]?.[1]||white;
  const t=calm?.28:clamp(phase),p=1-(1-t)**3;
  const r=z*Math.min(29,Math.max(13,fx.r*.79)),a=fx.angle||0;
  c.save();c.translate(x,y-12*z);c.rotate(Math.atan2(Math.sin(a)*.71,Math.cos(a)));
  c.globalAlpha*=Math.sqrt(q)*Math.min(1,2.8*(1-clamp(phase)));c.lineJoin='round';
  const si=path==='splash'||path==='float',cut=path==='sickle'||path==='sweep';
  if(!calm&&q>.49){
    const n=q>.76?7:4;
    for(let i=0;i<n;i++){
      const theta=(i*2.4-.46),dir=Math.cos(theta);
      const dist=r*(.21+p*(1.12+i%3*.39))*(dir>.25?1.23:.91);
      const h=r*(.24+.1*(i%2))*(1-.57*t);
      c.save();c.rotate(theta);c.translate(dist,0);
      c.beginPath();
      if(si)c.ellipse(0,0,h,h*.6,0,0,Math.PI*2);
      else{c.moveTo(h*1.4,0);c.lineTo(-h,-h*.37);c.lineTo(-h*.6,h*.39);c.closePath();}
      c.lineWidth=Math.max(1,z*1.9);c.strokeStyle=ink;c.stroke();c.fillStyle=i%2?tone:edge;c.fill();
      c.fillStyle=white;c.fillRect(-h*.16,-h*.27,h*.57,h*.31);c.restore();
    }
  }
  if(t<.56){
    const radius=r*(.93+.34*Math.sin(t*6))*Math.min(1,(.56-t)*3.3);
    c.save();c.scale(cut?1.61:1.12,cut?.47:1);c.rotate(.18+t*.47);
    star(c,radius,si?7:6,tone,Math.max(1,z*2.9));
    star(c,radius*.7,si?7:6,white,0);c.restore();
  }
  for(let i=0;i<parts.length;i++){
    const img=asset('fxInk_'+parts[i][0]);
    if(!img?.naturalWidth)continue;
    c.save();c.translate((i?-.92:.72)*r*p,(i?1:-1)*r*p*.68);
    c.rotate((i?-1:1)*t*1.64);
    const w=r*(.93+.57*p);
    c.drawImage(img,-w*.5,-w*.5,w,w);c.restore();
  }
  c.restore();return true;
}

// 直接用已有伤害事件驱动，避免给每次暴击或击败再开一个粒子队列。
export function damageText(view,fx,x,y,phase){
  const c=view.ctx,z=view.zoom,calm=view.motion.matches,q=view.fxDensity??1;
  const t=calm?.35:clamp(phase),hard=fx.heavy,sign=Math.cos(fx.angle||0)>=0?1:-1;
  const strong=hard||fx.finish;
  c.save();c.lineJoin='round';c.textAlign='center';
  c.globalAlpha*=clamp(2.5*(1-phase))*Math.sqrt(q);
  if(fx.cutKind==null&&strong&&t<.49&&q>.61&&!calm){
    c.save();c.translate(x,y);c.rotate(fx.angle||0);
    const fly=1-(1-t*2)**2;
    for(let i=0;i<5;i++){
      const a=i*1.2566+.37,h=z*(hard?7:5)*(1-t),d=z*(13+fly*(i%2?21:33));
      c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d-6*z);c.rotate(t*4+i);
      if(hard)star(c,h*1.55,4,'#ffdc47',2*z);
      else{c.fillStyle=ink;c.fillRect(-h,-h,2*h,2*h);c.fillStyle=fx.color;c.fillRect(-.7*h,-.7*h,h*1.4,h*1.4);}
      c.restore();
    }
    c.restore();
  }
  const lift=1-(1-t)**3;
  const lane=fx.lane||0;
  c.translate(Math.round(x+lane*31+sign*lift*(hard?17:6)),Math.round(y-16-(Math.abs(lane)%2)*16-lift*(hard?41:29)+t*t*9));
  const pop=calm?1:1+(hard?.43:.19)*Math.sin(Math.PI*clamp(t*5))-.2*t*t;
  c.scale(pop,pop);
  if(hard&&!calm)c.rotate(-sign*.12*(1-t));
  c.font=hard?'1000 17px system-ui':'900 13px system-ui';
  c.strokeStyle=fx.damageClass==='true'?'#5e061f':ink;c.lineWidth=hard?4.4:3.2;
  const floating=fx.damageClass==='true'?'真'+fx.text:fx.text;
  c.strokeText(floating,0,0);c.fillStyle=fx.damageClass==='true'?'#ffab98':hard?'#ffe86a':fx.color;
  c.fillText(floating,0,0);c.restore();
}
