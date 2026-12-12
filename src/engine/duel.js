import {resetFields} from './fields.js';
import {obstacle} from './low-poly.js';
import {propSizes} from '../data/art.js';

const Y=.71,clamp=t=>Math.min(1,Math.max(0,t));
const touches=(b,d)=>b.right>d.left-20&&b.left<d.right+20&&b.bottom>d.top-20&&b.top<d.bottom+20;

// 区块重新载入时按世界坐标重放拆除结果，避免障碍物突然恢复。
export function clearSite(chunk,site,debris){
  if(!chunk.barriers.some(b=>touches(b,site)))return;
  if(chunk.room){
    const r=chunk.room;
    debris?.push({type:r.type,x:r.x,y:r.y+110*r.layout,width:321*r.layout,height:1});
    chunk.room=null;chunk.barriers=[];return;
  }
  chunk.props=chunk.props.filter(p=>{
    if(!p.block||!touches(p.block,site))return true;
    debris?.push({prop:p,type:p.skin||p.type,x:p.x,y:p.y,width:propSizes[p.type]*p.scale,flip:p.flip&&p.rise===1,
      height:p.rise>1?Math.min(.98,p.rise*.665):p.type==='pine'?(p.skin==='pine'?1.4:1.1):1});
    return false;
  });
  chunk.barriers=chunk.props.flatMap(p=>p.block?[p.block]:[]);
}

export function beginDuel(g){
  resetFields(g);
  const w=g.world,{x,y}=g.player;
  const left=x-560,right=x+560,top=y-480,bottom=y+480;
  const site={left,right,top,bottom};
  const walls=[{left:left-60,right:left,top:top-60,bottom:bottom+60},
    {left:right,right:right+60,top:top-60,bottom:bottom+60},
    {left,right,top:top-60,bottom:top},{left,right,top:bottom,bottom:bottom+60}];
  const d=g.duel={...site,x,y,walls,age:0,land:g.stage.regions[0],debris:[]};
  // 记录清场范围，稍后异步抵达的区块也会在 World.put 中清场。
  w.sites.push(site);
  for(const chunk of w.chunks.values())clearSite(chunk,site,d.debris);
  w.duelWalls=walls;w.dirty=true;w.barriers=walls;
  g.targets=[];g.shots=g.shots.filter(s=>!s.hostile);g.zones=[];
  g.event={active:false,intensity:0,next:Infinity,warned:false,end:0};
  g.skipRoom=null;
}
export function endDuel(g){
  if(!g.duel||g.duel.exit!==undefined)return;
  g.duel.exit=0;g.world.duelWalls=null;g.world.dirty=true;
  g.world.barriers=g.world.active.flatMap(c=>c.barriers);
  g.shots=g.shots.filter(s=>!s.hostile);g.zones=[];
  g.spawnWait=2;g.event.next=g.clock+g.stage.event.first[0];
}
export function stepDuel(g,dt){
  const d=g.duel;
  if(!d)return;
  d.age+=dt;
  if(d.age>1.2)d.debris.length=0;
  if(d.exit!==undefined&&(d.exit+=dt)>.85)g.duel=null;
}

// 物体从顶部开始错落坍塌，碎片沿用场景物件实际显示的投影或贴图，位置不消耗战斗随机数。
function collapse(v,d,asset){
  const c=v.ctx,z=v.zoom;
  for(const o of d.debris){
    const model=o.prop&&obstacle(o.prop),img=model||asset(o.type);
    if(!model&&!img.naturalWidth)continue;
    const w=z*o.width,h=model?w*img.height/img.width:w*o.height*img.naturalHeight/img.naturalWidth;
    const x=v.x(o.x),y=v.y(o.y);
    if(x+w<0||x-w>v.w||y<0||y-h>v.h)continue;
    c.save();c.translate(x,y);if(!model&&o.flip)c.scale(-1,1);
    for(let i=0;i<12;i++){
      const a=i%4,b=Math.floor(i/4),t=clamp((d.age-b*.09-i%3*.045)/.78);
      if(t>=1)continue;
      c.save();c.globalAlpha=1-t*t;
      c.translate((a-1.5)*(w/4+22*t*z),(b-2.5)*h/3*(1-t*t)-z*31*Math.sin(t*Math.PI));
      c.rotate((a-1.5)*t*.45);
      c.drawImage(img,a*img.width/4,b*img.height/3,img.width/4,img.height/3,-w/8,-h/6,w/4+.5,h/3+.5);
      c.restore();
    }
    c.restore();
  }
}
export function duelFloor(v,d,asset){
  const c=v.ctx,z=v.zoom,x=v.x(d.left),y=v.y(d.top),w=1120*z,h=960*z*Y;
  const alpha=clamp(d.age/.85)*(1-clamp((d.exit||0)/.85));
  c.save();c.globalAlpha=alpha;
  c.fillStyle='#03081486';c.fillRect(0,0,v.w,v.h);
  const tile=asset('floor_'+d.land);
  if(tile.naturalWidth)c.drawImage(tile,x,y,w,h);
  else{c.fillStyle='#163340';c.fillRect(x,y,w,h);}
  const wash={reef:'#00688170',frost:'#8ccdff55',forge:'#a9371355',grove:'#85923340'}[d.land];
  if(wash){
    c.fillStyle=wash;c.fillRect(x,y,w,h);
    // 沿场边重复章节徽纹，中央留给预警和玩家脚下的判定圈。
    c.strokeStyle={reef:'#6cecdc90',frost:'#e7ffff8a',forge:'#ffbf7899',grove:'#ffd4dd88'}[d.land];
    c.lineWidth=2*z;
    for(let i=0;i<10;i++)for(const row of [0,1]){
      c.save();c.translate(x+w*(i+.5)/10,y+(row?h-27*z:27*z));
      c.scale(z,row?-.71:.71);
      c.beginPath();
      if(d.land==='reef'){
        c.moveTo(-32,0);c.bezierCurveTo(-18,-22,8,21,32,0);
        c.moveTo(-32,9);c.bezierCurveTo(-18,-13,8,30,32,9);
      }else if(d.land==='forge'){
        for(const a of [-19,0,19]){c.moveTo(a-8,8);c.lineTo(a,-7);c.lineTo(a+8,8);}
      }else{
        for(let n=0;n<6;n++){
          c.rotate(Math.PI/3);c.moveTo(0,0);
          if(d.land==='grove')c.bezierCurveTo(-15,23,15,23,0,0);
          else{c.lineTo(0,20);c.moveTo(-6,15);c.lineTo(0,9);c.lineTo(6,15);}
        }
      }
      c.stroke();c.restore();
    }
  }
  c.strokeStyle='#ffe4a0';c.lineWidth=2*z;c.strokeRect(x,y,w,h);c.restore();
}
export function rails(v,d,asset){
  const c=v.ctx,z=v.zoom,img=asset('rail_'+d.land),x=v.x(d.left),y=v.y(d.top),w=1120*z,h=960*z*Y;
  const t=clamp(d.age/.68)*(1-clamp((d.exit||0)/.68));
  c.save();c.globalAlpha=t;
  if(img.naturalWidth){
    for(const side of [-1,1]){
      const px=side<0?x:x+w;
      for(let i=0;i<6;i++){
        c.save();c.translate(px,y+i*h/6);c.transform(0,1,side,-.48,0,0);
        c.drawImage(img,0,-27*z*t,h/6+2*z,27*z*t);c.restore();
      }
      for(let i=0;i<6;i++){
        const py=side<0?y:y+h;
        c.drawImage(img,x+i*w/6,py-41*z*t,w/6+2*z,43*z*t);
      }
    }
  }
  c.restore();collapse(v,d,asset);
}
