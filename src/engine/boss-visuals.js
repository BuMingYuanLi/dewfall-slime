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
  c.drawImage(im,-width/2,-h*.49,width,h);
  if(!view.motion.matches){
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

// 危险边界沿命中平面绘制，不随首领抬手或跳跃改变位置。
export function telegraph(view,e,front,asset){
  const a=e.action;
  if(!a?.skill||a.time>a.wind+a.duration)return;
  const c=view.ctx,z=view.zoom,color=a.spec.color,p=clamp(a.time/a.wind);
  const live=a.struck,progress=clamp((a.time-a.wind)/a.duration);
  c.save();c.translate(view.x(e.x),view.y(e.y));c.scale(z,z*Y);
  const [mark,second]=crests[e.type];
  const emblem=(x,y,r,alpha,rotation=0)=>{
    if(e.enraged)stamp(c,asset,second,x,y,r*1.54,r*1.54,alpha*.64,-rotation);
    stamp(c,asset,mark,x,y,r,r,alpha,rotation);
  };
  if(!front&&!live){
    if(a.skill==='spiral'){
      const arms=e.enraged?4:3;
      for(let i=0;i<arms;i++){
        c.save();c.rotate(a.angle+i*TAU/arms);
        for(let j=1;j<=4;j++){
          const u=j/4;
          shard(c,54+u*95,0,4+p*5,color);
          line(c,48+u*95,-6,56+u*95,0,2,'#fff6cd');
        }
        c.restore();
      }
    }
    if(a.skill==='fan'||a.skill==='nova'||a.skill==='spiral')emblem(0,0,94+p*42,.86,p);
    if(a.skill==='flail'||a.skill==='laser'||a.skill==='twin'){
      // 与射线计算共用扇区和起始方向。链锤只有锤头伤人。
      const flail=a.skill==='flail',span=a.span;
      c.save();c.rotate(a.angle);
      c.strokeStyle='#ff8848';c.lineWidth=3;c.setLineDash([10,7]);
      c.beginPath();c.arc(0,0,flail?215:155,-span,span);c.stroke();
      if(flail){c.beginPath();c.arc(0,0,147,-span,span);c.stroke();}
      c.restore();
    }
  }
  if(a.rays&&front){
    const emitter=a.emitter;
    if(emitter){
      const {x,y}=emitter;
      if(live&&a.skill!=='flail')emblem(x,y/Y,88,.79,progress*3);
      if(a.skill==='flail'){
        const tip=a.rays[0];
        const d=Math.max(0,tip.end-27);
        const tx=d*Math.cos(tip.angle),ty=d*Math.sin(tip.angle);
        if(live){
          line(c,x,y/Y,tx,ty,8,'#262125');
          c.setLineDash([7,5]);line(c,x,y/Y,tx,ty,4,'#c5ac8b');c.setLineDash([]);
        }
      }else{
        const intensity=live?1:p;
        const radius=12+intensity*15;
        const g=c.createRadialGradient(x,y/Y,0,x,y/Y,radius*2);
        g.addColorStop(0,'#fffbdc');g.addColorStop(.36,color);g.addColorStop(1,color+'00');
        c.fillStyle=g;c.fillRect(x-radius*2,y/Y-radius*2,radius*4,radius*4);
        // 眼部将能量导向足前棱镜，再折射到与判定一致的扫射平面。
        line(c,x,y/Y,0,0,15*intensity,color+'70');
        line(c,x,y/Y,0,0,3+3*intensity,'#fff8da');
        shard(c,0,0,radius*1.44,color);shard(c,0,0,radius*.89,'#fffde9');
      }
    }
    for(const ray of a.rays){
      const {angle,start,end,width}=ray;
      if(end<=start)continue;
      c.save();c.rotate(angle);
      if(!live){
        const from=a.skill==='flail'?start:0;
        line(c,from,0,ray.length,0,7,'#361a2a');
        c.setLineDash([9,6]);line(c,from,0,ray.length,0,3.5,'#fff2bc');
        c.setLineDash([]);line(c,from,0,ray.length,0,5+p*9,color+'50');
        emblem(end,0,42+p*19,.9);
        if(a.sweep){
          const dir=Math.sign(a.angle-angle);
          for(let i=from+40;i<end;i+=78){
            const v=(p*31)%31;
            line(c,i-8,dir*v,i,dir*(v+10),3,color);
            line(c,i+8,dir*v,i,dir*(v+10),3,color);
          }
        }
      }else if(a.skill==='flail'){
        c.translate(Math.max(0,end-27),0);c.rotate(progress*9);
        for(let j=0;j<8;j++){c.rotate(Math.PI/4);shard(c,0,24,14,color);}
        const metal=c.createRadialGradient(-10,-13,2,0,0,31);
        metal.addColorStop(0,'#fff2c6');metal.addColorStop(.42,'#766051');metal.addColorStop(1,'#201e23');
        c.beginPath();c.arc(0,0,27,0,TAU);c.fillStyle=metal;c.fill();
      }else if(a.skill==='quake'){
        line(c,start,0,end,0,32,color+'4a');
        stamp(c,asset,'crack',(start+end)/2,0,end-start,49,.94);
        emblem(end,0,54,.99);
        for(let d=start;d<end;d+=16)shard(c,d,Math.sin(d)*10,14+(d-start)*.31,color);
      }else{
        c.lineCap='round';
        for(const [weight,ink] of [[3.4,'#521227a0'],[2,color],[.72,'#fffde5']])
          line(c,0,0,end,0,weight*width,ink);
        // 两侧流纹按实长裁剪，不延伸到墙后，也不产生形似独立敌弹的亮点。
        for(const side of [-1,1]){
          c.beginPath();
          for(let u=0;u<=32;u++){
            const k=u/32;
            c.lineTo(k*end,side*width*(.76+.39*Math.sin(k*24-progress*36)));
          }
          c.strokeStyle='#fff4bdce';c.lineWidth=1.9;c.stroke();
        }
        emblem(end,0,68,.96,progress*4);
        shard(c,end,0,18,'#fff6db');
      }
      c.restore();
    }
  }
  if(!front&&a.mode==='charge'&&!live){
    c.rotate(a.angle);const r=a.radius;
    c.fillStyle=color+'46';c.fillRect(0,-r,a.range,r*2);
    for(const d of [-r,r]){
      line(c,0,d,a.range,d,6,'#451e29');line(c,0,d,a.range,d,3,'#ffcb83');
    }
    emblem(a.range,0,r*1.5,.83);
    for(let i=20+(p*96)%48;i<a.range;i+=48){
      line(c,i-18,-r*.63,i,0,5,'#ffedbb');line(c,i,0,i-18,r*.63,5,'#ffedbb');
    }
  }
  if(!front&&a.leaping){
    c.translate(a.aim.x-e.x,a.aim.y-e.y);
    const r=a.radius;
    emblem(0,0,r*1.48,.56,progress);
    stamp(c,asset,'crack',0,0,r*1.94,r*1.94,progress*.9);
    c.fillStyle='#eb783542';c.strokeStyle=color;c.lineWidth=3;
    c.beginPath();for(let j=0;j<12;j++)c.lineTo(r*Math.cos(j*TAU/12),r*Math.sin(j*TAU/12));
    c.closePath();c.fill();c.strokeStyle='#451525';c.lineWidth=7;c.stroke();
    c.strokeStyle='#ffcf83';c.lineWidth=3;c.stroke();
    for(let i=0;i<4;i++){
      c.rotate(Math.PI/2);
      const d=r*(1-progress);
      line(c,d+21,-18,d,0,5,'#fff1ba');line(c,d+21,18,d,0,5,'#fff1ba');
    }
  }
  if(!front&&a.gates&&!live){
    for(const q of a.gates){
      const x=q.x-e.x,y=q.y-e.y;
      stamp(c,asset,'gate',x,y,122,122,.62+p*.32,p*2);
      emblem(x,y-30*p,54+p*27,.91);
      for(let k=-1;k<=1;k++)shard(c,x+14*k,y-23,16+p*19-Math.abs(k)*10,color);
      line(c,x-31,y,x+31,y,3,'#fff4cb');
    }
  }
  c.restore();
}
