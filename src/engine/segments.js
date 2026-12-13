import {parts} from '../data/boss-parts.js';
import {motion} from './boss-motion.js';

const layers=new Map(),frames=new WeakMap();
function sheet(w,h){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas;
}

// 在首个可见帧按轮廓裁出各层。只缓存一套静态切片，动画时不读回像素。
function split(image,id){
  const w=image.naturalWidth,h=image.naturalHeight;
  const point=([x,y])=>[x*w/100,y*h/100];
  const trunk=sheet(w,h),base=trunk.getContext('2d');
  base.drawImage(image,0,0);
  const limbs=parts[id].map(({root,hinge,tip,r,points})=>{
    const start=point(root),joint=point(hinge),end=point(tip);
    const mask=new Path2D();
    for(let i=0;i<points.length;i+=2)mask.lineTo(points[i]*w/100,points[i+1]*h/100);
    mask.closePath();
    const radius=r*Math.min(w,h)/100;
    base.globalCompositeOperation='destination-out';base.fill(mask);
    // 肩窝保留重叠圆片，折肘时遮住关节缝。
    base.save();base.globalCompositeOperation='source-over';base.beginPath();
    base.arc(...start,radius*1.16,0,Math.PI*2);base.clip();base.drawImage(image,0,0);base.restore();
    const angle=Math.atan2(end[1]-joint[1],end[0]-joint[0]),len=2*(w+h);
    function slice(front){
      const canvas=sheet(w,h),c=canvas.getContext('2d');
      c.clip(mask);c.translate(...joint);c.rotate(angle);
      c.beginPath();c.rect(front?-radius*.22:-len,-len,len+radius*.22,len*2);
      c.moveTo(radius*.88,0);c.arc(0,0,radius*.88,0,Math.PI*2);
      c.clip();c.resetTransform();c.drawImage(image,0,0);
      return canvas;
    }
    return {start,joint,upper:slice(false),lower:slice(true)};
  });
  // 肢体根部补上内侧边缘，避免抬手时大块复制躯干或原图背景。
  base.globalCompositeOperation='destination-over';
  for(const [i,{start}] of limbs.entries()){
    const radius=parts[id][i].r*Math.min(w,h)/100;
    base.save();base.beginPath();base.arc(...start,radius*1.35,0,Math.PI*2);base.clip();
    base.drawImage(image,i<2?(i?-1:1)*radius*.14:0,0);base.restore();
  }
  // 世界素材缓存会持有原图，限制额外肢体画布，避免无尽模式保留全套切片。
  if(layers.size>=3)layers.delete(layers.keys().next().value);
  const result={trunk,limbs};layers.set(image,result);return result;
}
function pivot(ctx,[x,y],angle){
  ctx.translate(x,y);ctx.rotate(angle);ctx.translate(-x,-y);
}
export function bossPose(enemy,image,reduced){
  if(!parts[enemy.art]||!image.complete||!image.naturalWidth)return null;
  const {action,art}=enemy,w=image.naturalWidth,h=image.naturalHeight;
  const tick=Math.floor(action?action.time*(reduced?16:40):enemy.age*(reduced?8:21));
  const old=frames.get(enemy);
  if(old?.action===action&&old.tick===tick&&old.reduced===reduced&&old.image===image)return old;
  const body=action?motion(art,action,action.time,reduced):stridePose(enemy,reduced);
  const {trunk,limbs}=layers.get(image)||split(image,art);
  const pad=Math.ceil(Math.max(w,h)*.29);
  const canvas=old?.image===image?old.canvas:sheet(w+2*pad,h+2*pad);
  const c=canvas.getContext('2d');
  c.clearRect(0,0,canvas.width,canvas.height);
  c.save();c.translate(pad,pad);c.drawImage(trunk,0,0);
  limbs.forEach(({start,joint,upper,lower},i)=>{
    const turn=body.limbs[i];
    c.save();pivot(c,start,turn.root);c.drawImage(upper,0,0);
    pivot(c,joint,turn.hinge);c.drawImage(lower,0,0);c.restore();
  });
  c.restore();
  const frame={action,tick,reduced,image,canvas,body,padX:pad/w,padY:pad/h};
  frames.set(enemy,frame);return frame;
}
// 步行时左右交替，飞翼按同一节拍镜像扇动，末梢比肩部慢半拍。
function stridePose(enemy,reduced){
  const beat=enemy.gait*.096,age=enemy.age,amp=reduced?.22:1;
  const limbs=parts[enemy.art].map(({kind},i)=>{
    const side=i%2?-1:1;
    const wing=kind==='wing',tail=kind==='tail',rigid=kind==='piston'||kind==='cannon';
    const t=wing?age*6.7:tail?age*3.2:enemy.moving?beat:age*2.6;
    const gain=amp*(wing?.155:tail?.094:rigid?.018:enemy.moving?.076:.032)*side;
    return {root:gain*Math.sin(t),hinge:gain*.65*Math.sin(t-.71)};
  });
  return {limbs,tilt:amp*.012*Math.sin(age*3),squash:0};
}
