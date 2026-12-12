// 魔王兔专属剑术。只读取战斗特效的快照，不另设命中和移动时钟。
// 按地面坐标作画，统一投影到横屏。剑雨的垂直高度在投影后单独处理。
const tau=2*Math.PI,depth=.71;
const unit=t=>Math.max(0,Math.min(1,t)),ease=t=>1-(1-unit(t))**3;
const jade=['#11294b','#087d7d','#67ffde','#ffffdc'];
const gold=['#55203d','#db4835','#ffbc47','#fff7a8'];
const violet=['#302052','#5941bc','#acbcff','#f9f4ff'];
const seal=['#3e154e','#923fbb','#ed95ff','#fff1fb'];
const ruby=['#511939','#b6265f','#ff748c','#fff6cb'];

function finish(c,color,edge,width=2.6){
  c.closePath();c.fillStyle=color;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
}
function star(c,x,y,r,light){
  c.beginPath();c.moveTo(x,y-r*1.32);c.lineTo(x+r*.26,y-r*.26);
  c.lineTo(x+r,y);c.lineTo(x+r*.22,y+r*.23);c.lineTo(x,y+r*1.32);
  c.lineTo(x-r*.2,y+r*.26);c.lineTo(x-r,y);c.lineTo(x-r*.22,y-r*.3);
  finish(c,light);
}
function poly(c,points,fill,edge,width){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  finish(c,fill,edge,width);
}
// 弯月外缘直接贴着判定线。不同半径共享月刃的亮面和暗面。
function moon(c,r,start,sweep,width,colors,detail){
  if(r<=0||sweep<.03)return;
  const end=start+sweep;
  const band=(outer,inner,a,b,tone,edge)=>{
    c.beginPath();c.arc(0,0,outer,a,b);
    c.arc(0,0,Math.max(1,inner),b-(b-a)*.16,a+(b-a)*.29,true);
    finish(c,tone,edge);
  };
  band(r,r-width,start,end,colors[1],colors[0]);
  band(r-1,r-width*.54,start+sweep*.09,end-.012,colors[2]);
  if(detail)band(r-1.1,r-width*.23,start+sweep*.36,end-sweep*.065,colors[3]);
}
function strike(c,x,y,r,angle,colors,detail){
  c.save();c.translate(x,y);c.rotate(angle);
  c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(-r*.32,-r*.29,r,-r*.05);
  c.quadraticCurveTo(-r*.14,-r*.038,-r*.42,r*.18);finish(c,colors[1],colors[0],2.3);
  c.beginPath();c.moveTo(-r*.87,0);c.quadraticCurveTo(-r*.32,-r*.24,r*.88,-r*.06);
  c.quadraticCurveTo(-r*.18,-r*.086,-r*.4,r*.061);finish(c,colors[2]);
  if(detail)poly(c,[-r*.69,-r*.032,r*.35,-r*.093,-r*.29,-r*.027],colors[3]);
  c.restore();
}

function wave(c,fx,t,calm,detail){
  // 正面圆弧的尖端每秒行进 840，少动画模式也跟随剑气的实际位置。
  const w=fx.bond?44:26;
  c.translate(t*fx.r,0);
  if(detail)for(let i=-1;i<=1;i++){
    const off=i*w*.44;
    poly(c,[-9,off-2,-w*(i===0?2.2:1.64),off+i*4,-13,off+3],i===0?jade[2]:jade[3]);
  }
  c.beginPath();c.moveTo(-w,-w);
  c.bezierCurveTo(w*.36,-w*.63,w*.36,w*.63,-w,w);
  c.quadraticCurveTo(-w*.15,0,-w,-w);finish(c,jade[1],jade[0]);
  c.beginPath();c.moveTo(-w*.73,-w*.86);
  c.quadraticCurveTo(w*.72,0,-w*.75,w*.88);
  c.quadraticCurveTo(-w*.05,0,-w*.73,-w*.86);finish(c,jade[2]);
  c.beginPath();c.moveTo(-w*.56,-w*.69);
  c.quadraticCurveTo(w*.54,0,-w*.56,w*.69);
  c.quadraticCurveTo(-w*.04,0,-w*.56,-w*.69);finish(c,jade[3]);
  if(fx.bond)star(c,-w*.3,0,calm?7:8+Math.sin(18*t)*2,gold[3]);
}

function ring(c,r,u,detail){
  const pos=u*5.6-.84;
  // 刃尖转身，脚底与身前仍然可见。
  for(let i=0;i<2;i++){
    const k=pos+Math.PI*i;
    moon(c,r,k,2.85,Math.min(29,r*.18),jade,detail);
    if(detail){
      moon(c,r*.8,k-.27,1.67,9,gold,true);
      star(c,r*.95*Math.cos(k+2.42),r*.95*Math.sin(k+2.42),9,jade[3]);
    }
  }
}

function falling(c,x,y,elapsed,calm,detail){
  if(!calm&&(elapsed<-.12||elapsed>.19))return;
  const jump=calm?0:unit(-elapsed/.12);
  const landed=calm?.26:unit(elapsed/.19);
  c.save();c.translate(x,y);c.globalAlpha*=1-landed*landed;
  if(!jump){
    for(let i=-1;i<=1;i++){
      const spread=(1+landed)*14;
      poly(c,[i*5,1,i*spread*1.28,-spread*(i?1:2),i*8+4,0],i?gold[2]:violet[2],violet[0],1.8);
    }
    if(detail)star(c,0,0,13*(1-landed),violet[3]);
  }
  c.scale(1,1/depth);c.translate(0,-jump*jump*77+landed*4);
  c.rotate(.13);
  poly(c,[0,0,-6,-16,-5,-47,5,-47,6,-16],violet[2],violet[0]);
  poly(c,[-4,-44,0,-43,0,-6,-4,-17],violet[3]);
  poly(c,[0,-42,4,-39,4,-16,0,-6],violet[1]);
  poly(c,[-13,-51,-4,-49,-2,-59,2,-59,4,-49,13,-51,10,-44,0,-42,-10,-44],gold[2],violet[0],2);
  if(detail)star(c,0,-46,4,violet[3]);
  c.restore();
}
function rain(c,fx,r,u,calm,detail){
  const elapsed=u*(fx.max||.62);
  for(let i=0;i<3;i++){
    const a=i*tau/3-.4;
    moon(c,r,a,1.68,7,violet,detail);
  }
  for(let i=0;i<3;i++){
    const a=i*tau/3-2.37,x=r*.39*Math.cos(a),y=r*.41*Math.sin(a);
    const since=elapsed-.12-i*.15;
    if(detail)falling(c,-x*1.29,-y*1.29,since,false,false);
    falling(c,x,y,since,calm,detail);
  }
}

function heavy(c,fx,r,u,detail){
  const hit=.11/(fx.max||.36),width=42*Math.PI/180;
  const rise=ease(u/hit),power=unit((u-hit)/(1-hit));
  const reach=r*(.62+.38*rise);
  moon(c,reach,-width,width*2,26,gold,detail);
  c.save();c.scale(reach/100,reach/100);
  // 剑锋撞地后，裂纹在扇形内迅速分岔，保留碎片之间的空隙。
  poly(c,[14,0,62,-12,55,-4,93,-9,100,0,68,7,75,12,44,8],gold[1],gold[0],1.7);
  poly(c,[23,0,56,-7,51,-2,94,-3,63,5,68,8],gold[2]);
  poly(c,[34,0,82,-2,59,3],gold[3]);
  if(u>=hit){
    for(const s of [-1,1]){
      c.save();c.scale(1,s);c.translate(0,power*6);
      poly(c,[40,7,75,15,66,20,83,35,55,24,60,18],gold[2],gold[0],1.61);
      if(detail)poly(c,[54,30,71,43,56,37],gold[3]);
      c.restore();
    }
    star(c,86,0,16*(1-power),gold[3]);
  }
  c.restore();
}

function weaken(c,r,u,detail){
  const s=1-.3*ease(u*2);
  for(let i=0;i<2;i++)moon(c,r*s,Math.PI*i+.18,2.59,11,seal,detail);
  c.translate(0,-24);c.scale(1,1/depth);
  for(let j=0;j<2;j++){
    const h=-21+u*18+j*12;
    poly(c,[-21,h-5,0,h+3,21,h-5,13,h+8,0,h+14,-13,h+8],
      j?seal[2]:seal[1],seal[0],2);
    if(detail)poly(c,[-15,h,0,h+5,15,h,0,h+9],seal[3]);
  }
}

function steal(c,fx,r,u,calm,detail){
  const phi=u*2;
  for(let i=0;i<2;i++)moon(c,r*(1-.5*u),phi+Math.PI*i,2.62,12,ruby,detail);
  const dx=fx.fromX-fx.x,dy=fx.fromY-fx.y;
  if(calm||!Number.isFinite(dx+dy))return;
  const length=Math.hypot(dx,dy);
  c.rotate(Math.atan2(dy,dx));
  for(let i=0;i<(detail?3:1);i++){
    const f=unit((u-i*.095)*1.25),lift=4*f*(1-f);
    const x=length*f,y=lift*(i===1?22:-25+i*6)-13;
    poly(c,[x-19,y,x-3,y-7,x+6,y,x-4,y+7],ruby[2],ruby[0],1.8);
    star(c,x-3,y,4,gold[3]);
  }
}

function echo(c,r,u,detail){
  const swing=ease(u*1.9);
  c.translate(0,-11);
  strike(c,0,r*(swing-.87),r*1.25,-.8,violet,detail);
  if(u>.19)strike(c,0,r*(.63-swing),r*1.16,.87,jade,detail);
  if(detail&&u>.24)star(c,0,-4,13*(1-u),gold[3]);
}

const moves=new Set(['bladeWave','bladeRing','bladeRain','bladeBreak','bladeWeak','bladeDrain','bladeEcho']);
export function paintSwordArt(view,fx,x,y,t){
  const id=fx.weaponId,r=fx.r;
  if(!moves.has(id)||!(r>0))return false;
  const c=view.ctx,z=view.zoom,q=view.fxDensity??1;
  const calm=!!view.motion?.matches,detail=!calm&&q>.58;
  const u=calm?.48:unit(t),fade=id==='bladeWave'?1:unit((1-t)*2.65);
  c.save();c.translate(x,y);c.scale(z,z*depth);
  c.globalAlpha*=fade*(calm?.66:.56+.42*q);
  c.lineJoin=c.lineCap='round';
  if(id==='bladeWave')c.translate(0,-7);
  if(id==='bladeWave'||id==='bladeBreak'||id==='bladeEcho')c.rotate(fx.angle||0);
  // 王权附着在剑锋的短促红色方火。保留原剑招的轮廓和命中时间。
  if(view.hero?.trueUntil>view.battleTime&&detail){
    c.save();
    const wave=id==='bladeWave',count=q>.85?11:6;
    for(let i=0;i<count;i++){
      const a=i*2.4,seed=(i*.618)%1;
      const dy=-Math.sin(Math.PI*u)*(5+seed*24);
      const rad=(wave?30:Math.min(r,130))*(.4+seed*.48)*ease(u*2);
      const dx=wave?r*u:0;
      const h=(2.6+4*seed)*(1-.65*u);
      c.fillStyle='#6a0b35';c.fillRect(dx+rad*Math.cos(a)-1,dy+rad*Math.sin(a)-1,h+2,h+2);
      c.fillStyle=i%3?'#ff3754':'#ff9666';c.fillRect(dx+rad*Math.cos(a),dy+rad*Math.sin(a),h,h);
    }
    c.restore();
  }
  if(id==='bladeWave')wave(c,fx,unit(t),calm,detail);
  else if(id==='bladeRing')ring(c,r,u,detail);
  else if(id==='bladeRain')rain(c,fx,r,u,calm,detail);
  else if(id==='bladeBreak')heavy(c,fx,r,u,detail);
  else if(id==='bladeWeak')weaken(c,r,u,detail);
  else if(id==='bladeDrain')steal(c,fx,r,u,calm,detail);
  else if(id==='bladeEcho')echo(c,r,u,detail);
  c.restore();
  return true;
}
