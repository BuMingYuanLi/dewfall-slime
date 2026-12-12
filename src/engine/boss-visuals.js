import {stages} from '../data/stages.js';
import {bossMoves} from '../data/boss-actions.js';
import {crests} from '../data/spell-art.js';
import {stamp} from './spell-paint.js';
import {intel} from './encounters.js';
import {awakenedArt} from '../data/art.js';
const TAU=Math.PI*2,Y=.71;
const clamp=x=>Math.max(0,Math.min(1,x));

export function mantle(view,e,asset,x,y,size,height,alpha,flip,tilt){
  const c=view.ctx,m=intel(e.type),im=asset(awakenedArt(e.art));
  if(!im.complete||!im.naturalWidth)return;
  const age=e.age-e.awakenedAt,grow=view.motion.matches?1:clamp(age/.52);
  const width=size*view.zoom*m.span*(.42+.58*grow),h=width*im.naturalHeight/im.naturalWidth;
  const pulse=view.motion.matches?0:Math.sin(age*3.4);
  c.save();c.translate(x,y);c.rotate(tilt*.56);if(flip)c.scale(-1,1);
  c.globalAlpha=alpha*grow;
  const mount=-height*m.mount;
  const glow=c.createRadialGradient(0,mount,1,0,mount,width*.54);
  glow.addColorStop(0,m.color+'c0');glow.addColorStop(1,m.color+'00');
  c.fillStyle=glow;c.fillRect(-width*.55,mount-width*.55,width*1.1,width*1.1);
  c.translate(0,mount+pulse*3*view.zoom);
  c.scale(1+pulse*.028,1-pulse*.045);
  if(e.tint)c.filter=e.tint;
  c.drawImage(im,-width/2,-h*.49,width,h);
  if(e.tint)c.filter='none';
  if(!view.motion.matches&&(view.fxDensity??1)>.6){
    c.fillStyle=m.color;
    for(let i=0;i<12;i++){
      const u=(age*.62+i*.618)%1;
      c.globalAlpha=alpha*Math.sin(u*Math.PI);
      c.save();c.translate(Math.sin(i*49)*width*.44,(.44-u)*h);c.rotate(Math.PI/4);c.fillRect(-2,-2,4,4);c.restore();
    }
  }
  c.restore();
}
function line(c,x,y,tx,ty,width,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function shard(c,x,y,size,color){
  c.fillStyle=color;c.beginPath();
  c.moveTo(x,y-size);c.lineTo(x+size*.45,y);c.lineTo(x,y+size);c.lineTo(x-size*.45,y);c.fill();
}

// 倒计时由当前招式的战斗时钟驱动，低动效保留刻度与危险边界。
function timer(c,x,y,r,t,color,awakened){
  const start=-Math.PI/2,end=start+TAU*t;
  c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=6;c.strokeStyle='#271333c0';c.stroke();
  c.beginPath();c.arc(x,y,r,start,end);c.lineWidth=3;c.strokeStyle='#fff0bf';c.stroke();
  if(awakened){
    c.beginPath();c.arc(x,y,r-6,start,end);c.lineWidth=2;c.strokeStyle=color;c.stroke();
  }
}

// 弹阵外侧的短刻线只指发射方向。弹头由实际生成的敌弹绘制，不预演飞行。
function salvo(c,e,a,p,detail,emblem){
  const fan=a.skill==='fan',spiral=a.skill==='spiral';
  const n=fan?7:spiral?(e.enraged?4:3):e.pattern==='cycle'?16:12;
  const spread=fan?bossMoves.fan.spread:0;
  const turn=e.tactic%2?1.72:-1.72;
  const live=a.struck,color=a.spec.color;
  // 螺旋的 beat 指向下一次发射，末轮之后不再显示蓄力。
  if(spiral&&live&&a.beat>a.duration)return;
  const elapsed=a.time-a.wind;
  const phase=live?(spiral?clamp(1-(a.beat-elapsed)/.205):clamp(elapsed/a.duration)):p;
  const radius=fan?78:59,spin=detail?phase:0;
  if(!live)timer(c,0,0,radius,p,color,e.enraged);
  emblem(0,0,radius*1.22,live?.43:.65,live?0:spin*.58);
  if(live&&!spiral){
    if(!detail)return;
    c.globalAlpha*=1-phase;
  }
  const angle=a.angle-spread+(spiral&&live?a.beat*turn:0);
  const step=fan?2*spread/(n-1):TAU/n;
  const inner=radius+5,outer=inner+10+(detail?phase*18:0);
  c.beginPath();
  for(let i=0;i<n;i++){
    const theta=angle+step*i,dx=Math.cos(theta),dy=Math.sin(theta);
    c.moveTo(inner*dx,inner*dy);
    c.lineTo(outer*dx,outer*dy);
    if(spiral){
      // 同一段折线的尾钩标明下一拍旋转方向。
      const bend=theta+turn*.11;
      c.lineTo((outer-2)*Math.cos(bend),(outer-2)*Math.sin(bend));
    }
  }
  c.strokeStyle='#401833';c.lineWidth=6;c.stroke();
  c.strokeStyle=color;c.lineWidth=3;c.stroke();
  if(detail){c.strokeStyle='#fff9cf';c.lineWidth=1.2;c.stroke();}
}

function sweepGuide(c,a){
  const flail=a.skill==='flail',first=a.rays[0];
  // 扇弧提示扫动方向，按本帧可见距离缩短。链锤不画成整条危险射线。
  const r=flail?first.end:Math.min(145,first.end,a.rays[1]?.end??Infinity);
  if(r<12)return;
  c.save();c.rotate(a.angle);c.setLineDash([9,7]);
  c.strokeStyle='#ffb066';c.lineWidth=3;
  c.beginPath();c.arc(0,0,r,-a.span,a.span);c.stroke();
  if(flail&&first.start>0){
    c.beginPath();c.arc(0,0,first.start,-a.span,a.span);c.stroke();
  }
  c.restore();
}
// 每位首领沿用本章材质。王宫的月海执政官也沿用月岩。
const homeland=Object.fromEntries(Object.values(stages).flatMap(s=>
  [...s.bosses,s.finalBoss].map(id=>[id,s.regions[0]])));
const materials={
  forest:['#493327','#8b6242','#be965f','#91bc61'],
  desert:['#73432a','#bb7743','#efc37b','#e5a859'],
  city:['#252c3a','#637487','#b7cad1','#e6aa59'],
  moon:['#342c55','#74639c','#b9afcf','#b298d8'],
  reef:['#114053','#168788','#68cec1','#caeee2'],
  frost:['#294667','#6292b2','#b2d8ed','#edf3ef'],
  forge:['#342225','#785041','#ac8463','#ec863f'],
  grove:['#294435','#598345','#acc872','#f294ac']
};
function facet(c,ink,...pts){
  c.fillStyle=ink;c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();c.fill();
}

// 身体上的旧发射点仅作为链锤挂点，其他招式从脚下的碰撞平面发力。
function tether(c,a){
  const {x,y}=a.emitter,tip=a.rays[0],d=(tip.start+tip.end)/2;
  if(tip.end<=tip.start)return;
  const tx=d*Math.cos(tip.angle),ty=d*Math.sin(tip.angle);
  line(c,x,y/Y,tx,ty,7,'#262125');
  c.setLineDash([7,5]);line(c,x,y/Y,tx,ty,3,'#c5ac8b');c.setLineDash([]);
}

function sweep(c,ray,land,progress,detail){
  const {start,end,width}=ray,r=width+8;
  const [shade,body,top,accent]=materials[land];
  // 只缩放整段分片，不把末段画到障碍物后方。暗底代表完整命中宽度。
  c.fillStyle='#24192777';c.fillRect(start,-r,end-start,2*r);
  const n=Math.ceil((end-start)/(detail?42:60)),len=(end-start)/n;
  const wave=detail?progress*13:0;
  for(let i=0;i<n;i++){
    const l=start+i*len,h=i===n-1?end:l+len,x=l+len*.5;
    const sign=i%2?1:-1,s=sign*r;
    const v=detail?Math.sin(i*1.43-wave):0;
    const peak=x+len*.16*v;
    if(land==='city'||land==='forge'){
      // 链节交错铰接，街区伸出切削刃，锻炉以烧红的销钉锁住厚链。
      const high=r*(i%2 ? .32 : .61)+v*1.6;
      const a=l+len*.19,b=h-len*.19;
      facet(c,shade,l,0,a,-high,b,-high,h,0,b,high,a,high);
      facet(c,body,l,0,a,-high,b,-high,h,0,b,high*.55,a,high*.55);
      facet(c,top,l,0,a,-high,b,-high,x,-high*.51);
      line(c,a,0,b,0,high*.69,shade);
      if(land==='city'){
        facet(c,body,a,0,h,s*.93,b,0);
        facet(c,top,x,0,h,s*.93,b,0);
      }else{
        line(c,a,-high*.83,a,high*.83,4,accent);
        if(detail)line(c,b,-high*.83,b,high*.83,3,top);
      }
    }else if(land==='reef'){
      // 两层水裙包住卷起的浪头。浪沫只沿波峰出现。
      facet(c,shade,l,r*.48,l,-r*.38,peak,-r*.77,h,-r*.38,h,r*.48,x,r*.88);
      facet(c,body,l,r*.35,l,-r*.36,peak,-r*.85,h,-r*.36,h,r*.35,x,r*.63);
      facet(c,top,l,-r*.11,peak,-r*.9,h,-r*.34,x,-r*.38,x,r*.07);
      if(detail)facet(c,accent,peak,-r*.88,h,-r*.49,x,-r*.56);
    }else if(land==='forest'||land==='grove'){
      // 交织的双股枝条，共用关节，藤节上长出叶片或花萼。
      const y=s*(.45+.11*v);
      for(const side of [-1,1]){
        const k=y*side;
        facet(c,shade,l,-5,x,k-6,h,-5,h,5,x,k+7,l,5);
        facet(c,body,l,-5,x,k-6,h,-5,h,1,x,k+3,l,1);
        if(detail)facet(c,top,l,-4,x,k-5,h,-4,x,k-2);
      }
      facet(c,accent,l,0,peak,s*.94,x,y);
      if(land==='grove'){
        facet(c,accent,l,0,x,-s*.84,peak,-s*.42,h,0,x,-s*.2);
        if(detail)facet(c,'#f8d398',x,-s*.27,peak,-s*.62,h,-s*.2);
      }
    }else{
      // 沙岩是成列的钝齿，冰棱高且尖，月岩带凹坑和零碎陨石。
      const ice=land==='frost',moon=land==='moon';
      const a=l+len*.21,b=h-len*.17;
      const q=r*(.79+.1*v),u=ice?h:peak;
      facet(c,shade,l,0,a,-q*.5,b,-q*.7,h,0,b,q,x,q*.83,a,q*.7);
      facet(c,body,l,0,a,-q*.68,u,-q,h,0,b,q*.61,x,q*.5);
      facet(c,top,l,0,a,-q*.68,u,-q,x,-q*.12);
      if(ice)facet(c,accent,x,-q*.12,h,-q,b,q*.53);
      else if(moon){
        facet(c,shade,x,-q*.28,b,-q*.36,b,0,x,q*.14);
        if(detail)facet(c,accent,l,q*.45,a,q*.58,a,q*.89,l,q*.78);
      }else{
        facet(c,accent,l,0,x,q*.5,h,0,x,q*.72);
        if(detail)facet(c,top,a,-q*.49,peak,-r*.99,b,-q*.78);
      }
    }
    // 每个关节各留一对短刻线，横扫边缘可在不同地面上辨认。
    const tick=Math.min(len*.23,9);
    for(const k of [-r,r])line(c,x-tick,k,x+tick,k,2.1,'#efb678');
  }
  facet(c,shade,end-len*.23,-r*.59,end,0,end-len*.23,r*.59);
}

function rayGuide(c,a,ray,p,detail){
  const from=ray.start,to=ray.length,band=ray.width+8;
  const color=a.spec.color;
  // 裂地波的 end 只有首段长度，预警使用整段可达长度。
  if(a.skill==='flail'){
    c.lineCap='round';
    line(c,from,0,to,0,band*2,color+'51');
    c.lineCap='butt';
  }else{
    c.fillStyle=color+'32';c.fillRect(from,-band,to-from,2*band);
  }
  for(const side of [-1,1])line(c,from,side*band,to,side*band,1.5,'#ffbe83c0');
  line(c,from,0,to,0,7,'#361a2a');
  c.setLineDash([9,6]);line(c,from,0,to,0,3.5,'#fff2bc');c.setLineDash([]);
  const dir=Math.sign(a.angle-ray.angle);
  c.beginPath();
  for(let i=from+30;i<to-10;i+=86){
    if(a.sweep){
      const v=dir*(band+2+(detail?6*p:0));
      c.moveTo(i-9,v);c.lineTo(i,v+dir*10);c.lineTo(i+9,v);
    }else{
      c.moveTo(i-9,-10);c.lineTo(i,0);c.lineTo(i-9,10);
    }
  }
  c.strokeStyle=color;c.lineWidth=3;c.stroke();
  line(c,to,-band,to,band,3,'#ffe3a9');
}

function hammer(c,ray,color,progress,detail){
  const d=(ray.start+ray.end)/2;
  // 锤头扫过的短线段有圆形端点，链条没有伤害判定。
  c.lineCap='round';
  line(c,ray.start,0,ray.end,0,2*(ray.width+8),'#39192ba0');
  line(c,ray.start,0,ray.end,0,2*ray.width,color+'96');
  c.translate(d,0);
  if(detail)c.rotate(progress*8);
  c.beginPath();c.arc(0,0,34,0,TAU);c.fillStyle='#401833';c.fill();
  for(let j=0;j<8;j++){c.rotate(Math.PI/4);shard(c,0,26,12,color);}
  if(detail){
    const metal=c.createRadialGradient(-10,-13,2,0,0,28);
    metal.addColorStop(0,'#fff2c6');metal.addColorStop(.42,'#766051');metal.addColorStop(1,'#201e23');
    c.fillStyle=metal;
  }else c.fillStyle='#63516a';
  c.beginPath();c.arc(0,0,26,0,TAU);c.fill();c.lineWidth=2;c.strokeStyle='#ffdfa1';c.stroke();
  shard(c,0,0,14,color);
}

function fault(c,ray,color,asset,detail){
  const {start,end,width}=ray,band=width+8;
  line(c,start,0,end,0,band*2,color+'4a');
  stamp(c,asset,'crack',(start+end)/2,0,end-start,2*band,.94);
  // 地刺由后往前升起，尖端止于当前波峰。
  if(detail)for(let d=start+8;d<end-8;d+=16)shard(c,d,0,8+(d-start)*.21,color);
  line(c,end,-band,end,band,4,'#fff0b9');
}

function charge(c,e,a,p,detail,emblem){
  const r=a.radius,live=a.struck,color=a.spec.color;
  const travelled=Math.hypot(e.x-a.from.x,e.y-a.from.y);
  const left=Math.max(0,a.range-travelled);
  c.rotate(a.angle);
  // 预警和冲锋共用终点，经过的路段不再显示危险色。
  c.fillStyle=color+(live?'25':'44');c.fillRect(0,-r,left,r*2);
  for(const d of [-r,r]){
    line(c,0,d,left,d,6,'#451e29');line(c,0,d,left,d,3,'#ffcb83');
  }
  if(!live){
    const span=Math.min(left,r*1.32);
    if(span>12)emblem(left-span*.5,0,span,.73);
  }
  c.beginPath();
  for(let i=20+(detail&&!live?(p*96)%48:0);i<left;i+=48){
    c.moveTo(i-16,-r*.53);c.lineTo(i,0);c.lineTo(i-16,r*.53);
  }
  c.lineWidth=4;c.strokeStyle='#ffedbb';c.stroke();
  if(live){
    // 速度线只贴着首领两侧，前缘以半圆标出实际接触位置。
    if(detail){
      const trail=Math.min(travelled,85);
      for(const side of [-1,1]){
        line(c,-trail,side*r*.85,0,side*r*.66,5,color+'b0');
        line(c,-trail*.63,side*r*.59,0,side*r*.46,2,'#fff8d4');
      }
    }
    c.beginPath();c.arc(0,0,r,-Math.PI/2,Math.PI/2);
    c.strokeStyle='#4b1927';c.lineWidth=8;c.stroke();
    c.strokeStyle='#fff2bf';c.lineWidth=4;c.stroke();
  }
}
function landing(c,e,a,progress,detail,emblem,asset){
  c.translate(a.aim.x-e.x,a.aim.y-e.y);
  const r=a.radius;
  emblem(0,0,r*1.27,.51,detail?progress:0);
  stamp(c,asset,'crack',0,0,r*1.78,r*1.78,progress*.74);
  c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle='#eb783542';c.fill();
  c.strokeStyle='#451525';c.lineWidth=7;c.stroke();
  c.strokeStyle='#ffcf83';c.lineWidth=3;c.stroke();
  // 只在起跳之后收束，圆形外沿始终固定于锁定的落点。
  if(a.struck){
    c.beginPath();c.arc(0,0,r*(1-progress),0,TAU);
    c.strokeStyle='#fff1bafa';c.lineWidth=2.5;c.stroke();
  }
  const d=r*(detail ? .8-.54*progress : .8);
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);
    line(c,d+14,-12,d,0,4,'#fff1ba');line(c,d+14,12,d,0,4,'#fff1ba');
  }
}

export function telegraph(view,e,front,asset){
  const a=e.action;
  if(!a?.skill||a.time>=a.wind+a.duration)return;
  if((front&&!a.rays)||(!front&&a.rays&&a.struck))return;
  const c=view.ctx,z=view.zoom,color=a.spec.color,p=clamp(a.time/a.wind);
  const detail=!view.motion.matches&&(view.fxDensity??1)>.6;
  const live=a.struck,progress=clamp((a.time-a.wind)/a.duration);
  c.save();c.translate(view.x(e.x),view.y(e.y));c.scale(z,z*Y);
  c.lineCap='butt';c.lineJoin='round';
  const [mark,second]=crests[e.type];
  const emblem=(x,y,r,alpha,rotation=0)=>{
    if(e.enraged)stamp(c,asset,second,x,y,r*1.36,r*1.36,alpha*.66,-rotation);
    stamp(c,asset,mark,x,y,r,r,alpha,rotation);
  };
  if(front){
    if(live&&a.emitter&&a.skill==='flail')tether(c,a);
    for(const ray of a.rays){
      if(ray.end<=ray.start)continue;
      c.save();c.rotate(ray.angle);
      if(!live)rayGuide(c,a,ray,p,detail);
      else if(a.skill==='flail')hammer(c,ray,color,progress,detail);
      else if(a.skill==='quake')fault(c,ray,color,asset,detail);
      else sweep(c,ray,homeland[e.type]||'moon',progress,detail);
      c.restore();
    }
  }else if(a.skill==='fan'||a.skill==='nova'||a.skill==='spiral'){
    salvo(c,e,a,p,detail,emblem);
  }else{
    if(!live){
      if(a.sweep)sweepGuide(c,a);
      if(!a.gates){
        emblem(0,0,52,.8);
        timer(c,0,0,36,p,color,e.enraged);
      }
    }
    if(a.mode==='charge')charge(c,e,a,p,detail,emblem);
    if(a.leaping)landing(c,e,a,progress,detail,emblem,asset);
    if(a.gates&&!live){
      for(const q of a.gates){
        const x=q.x-e.x,y=q.y-e.y;
        stamp(c,asset,'gate',x,y,114,114,.52+p*.27,detail?p*1.5:0);
        emblem(x,y-(detail?23*p:16),51,.75);
        timer(c,x,y,49,p,color,e.enraged);
        for(let k=-1;k<=1;k++)shard(c,x+14*k,y-15,14+p*14-Math.abs(k)*7,color);
      }
    }
  }
  c.restore();
}
