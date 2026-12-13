import {voxelSurface} from './voxel-core.js';

const cocoa='#512738',nut='#7e3f38',toffee='#ac6247',gold='#efb65a',glint='#ffecab',skin='#ffe3c0';
const ink='#130f28',midnight='#111936',navy='#202e56',azure='#2565c1',ice='#6ee6ff';
const ruby='#e92b46',red='#922441',white='#ffffef';

// 以脚底为原点。两段耳、发束、披风都围绕自己的悬点转动。
function head(v,royal,blink,sway,breath){
  const b=v.box,j=v.joint;
  const iris=royal?'#e43534':'#1975c6',shine=royal?'#ffb345':ice;
  // 后脑、脸颊、圆下巴与额前阴影分层，发尾留出脸的轮廓。
  b(0,1,-2,30,21,20,cocoa);b(0,3,-2,25,23,19,nut);
  b(0,1,2,27,19,17,skin);b(0,-7,3,22,9,15,skin);
  b(0,-11,3,16,3,13,'#ffcca9');
  b(0,10,0,28,7,19,nut);b(0,13,0,21,4,14,toffee);
  b(0,14.5,0,14,2,11,'#ba7352');
  for(const s of [-1,1]){
    j(s*7.8,11,-3,0,.13*s,-s*(s>0?.31:.22)+sway*.27+breath*.03,()=>{
      b(0,6,0,5.7,13,4,cocoa);b(0,12,0,4.2,6,3,nut);b(0,15,0,2.2,3,2,nut);
      b(s*.34,8,2,2.5,9,1,'#f69b90');b(s*.38,12.9,1.63,1.45,3,.9,'#ffcab0');
      b(0,3,0,6.3,2.6,4.7,ink);b(0,3.4,0,6.55,.95,4.9,gold);
      b(s*1.8,6.5,1.85,1,6,.9,toffee);
    });
    // 鬓角与侧刘海
    b(s*13,2,6,5,16,10,nut);b(s*13.4,-5,7,3,9,6,cocoa);
    b(s*12.6,-7,9,2.7,9,3,nut);b(s*14,5,8,2,9,5,toffee);
    b(s*10.9,6,10.8,4.2,10,3.2,nut);
    b(s*10.3,7,12.6,2.1,4,.9,toffee);
    b(s*13,-9,9.8,1.8,2.2,1.8,gold);
    b(s*8.6,-6,10.65,3.2,1.4,.55,'#fb9f8e');
    const x=s*6.2;
    if(blink){
      b(x,-2,11,6,1.2,1,ink);b(x+s*2.9,-1.3,11,1.5,1.1,1,ink);
    }else{
      b(x,-1.8,10.9,6.7,6.6,1,white);
      b(x+.5,-1.6,11.5,4.9,7,.82,ink);
      b(x+.5,-2.4,12,3.7,4.6,.6,iris);
      b(x+.5,-3.65,12.35,3.4,2,.6,shine);
      b(x+.62,-.9,12.5,2,3.5,.65,ink);
      b(x-.45,.13,13,1.95,2,.6,white);b(x+1.9,-2.8,12.9,1,1,.6,white);
      b(x,1.92,11.8,7.1,1.6,1.4,ink);b(x+s*3.6,2.6,12,1.9,1.43,1,ink);
      b(x-s*2.6,1.1,12,1.35,1.62,1,ink);
    }
  }
  b(.55,-7.3,10.8,2.5,.86,.85,'#94474a');
  b(.2,9,10.4,19,7,3,nut);
  for(const [x,y,w,h] of [[-8,7,4,7],[-4.1,8,4.8,8],[.4,7,5.3,10],[4.4,7.7,4.4,8.5],[8,8,3.5,7]]){
    j(x,y,11.7,0,0,(x+1)*.027,()=>{
      b(0,0,0,w,h,2.4,nut);b(.4,-h/2,.17,w*.56,2.6,2.52,cocoa);
      b(-w*.18,.8,1.36,w*.53,h*.76,.8,toffee);
      b(-w*.14,1.6,1.9,w*.65,1.4,.4,'#eea36d');
    });
  }
  // 蓝金星形发扣
  j(-12.5,4.5,11,0,0,.74,()=>{
    b(0,0,0,5.4,5.4,2,gold);b(0,0,1,3.6,3.6,1.8,navy);b(0,0,2,2,2,1,shine);
  });
}
function braid(v,wind,walk,active){
  const b=v.box;
  v.joint(-10,39,-5,.08,.16,.37+wind,()=>{
    b(-2,0,0,7,7,8,cocoa);b(-5,0,0,3,7.8,8.6,active?ruby:azure);
    b(-6,0,0,1.4,8.1,9,gold);
    v.joint(-7,0,0,-.08,0,.32+walk*.14,()=>{
      b(-3,0,0,8,8,7,nut);b(-3,1.6,3.5,6,2,1,toffee);
      b(-6,-3,0,7,8,6,nut);b(-8,-5,2.3,3,6,2,cocoa);
      b(-9,-9,0,5,9,5,nut);b(-9,-8,2.6,1.6,7,1,toffee);
      b(-10,-14,0,3.6,5,4,cocoa);b(-12,-16,0,3.7,3,2.5,nut);
    });
  });
}
function outfit(v,royal,wind){
  const b=v.box,j=v.joint;
  const glow=royal?ruby:ice;
  // 风衣后片、衬里和岔开的衣角
  j(-3,4,-5,.08,.15,-.91-wind*.55,()=>{
    b(0,-8,-1,11,17,4,midnight);b(0,-11,1,9,14,2,azure);
    b(-4,-12,1.8,2,14,1.2,glow);b(3,-15,1.7,3,11,1,navy);
    b(-1,-18,2,5,4,1.4,'#2255b0');
  });
  b(0,0,0,14,10,10,midnight);b(0,-5,0,18,6,12,navy);
  b(0,-8,0,20,3.2,14,midnight);b(0,-9.2,1,18,1,13,azure);
  for(const s of [-1,1]){
    b(7*s,-6.5,2,4,5,10,'#293c68');
    b(5*s,3,1,8,5,11,navy);
    j(s*3.6,2.4,5.9,0,0,-s*.56,()=>{b(0,0,0,3,8,2,azure);b(-s,0,1,1.1,8,.8,glow);});
  }
  b(0,5,1,15,3,12,royal?red:navy);b(0,4,7,8,2.2,1.5,'#bad6ea');
  b(0,-3,1,16,2.1,12,ink);b(.5,-3,7.1,4,2.4,1.2,gold);
  j(0,2.4,7,0,0,.785,()=>{b(0,0,0,4.6,4.6,2,gold);b(0,0,1,2.9,2.9,2,glow);});
}
function arm(v,x,y,u,w,a,b,front){
  const block=v.box;
  function segment(x1,y1,x2,y2,z,coat){
    const length=Math.hypot(x2-x1,y2-y1);
    v.joint(x1,y1,z,0,0,Math.atan2(y2-y1,x2-x1),()=>{
      block(length/2,0,0,length+2,5,5,coat);
      block(length*.75,0,.25,1.7,5.4,5.25,gold);
    });
  }
  segment(x,y,u,w,front?4:1,navy);
  segment(u,w,a,b,front?7:2,midnight);
  block(a,b,front?8.6:3,5.6,5.5,6,ink);
  block(a,b+.55,front?11.4:5.8,3.1,2.3,1.2,front?azure:gold);
}
function weapon(v,m,royal){
  const b=v.box,x=m.gripX,y=-m.gripY,dx=m.tipX*m.face-x,dy=-m.tipY-y;
  const angle=Math.atan2(dy,dx);
  const length=Math.hypot(dx,dy);
  const edge=royal?'#ff4b42':ice,light=royal?'#ffae73':'#daffff';
  // 收至头顶时剑身转去发束后方，斩击下落后再绕至身前。
  const behind=dy>7&&Math.abs(x+dx*.42)<15;
  v.joint(x,y,behind?-13:10,0,0,angle,()=>{
    b(-.7,0,0,12,2,2,ink);b(-6.7,0,0,2,3,3,gold);
    b(4.5,0,0,3,10,3,midnight);b(4.6,0,1.6,1.6,9,1.2,gold);
    b(5.25,0,2,2.9,3.6,1.9,edge);
    for(const s of [-1,1])b(6.3,s*4.4,.2,3,1.8,2,edge);
    const l=length-9;
    b(6+l/2,0,0,l,5,2.6,ink);b(6+l/2,.7,1.5,l,2.3,.9,royal?red:'#2547a2');
    b(6+l/2,-1.65,1.5,l,1.6,1.1,edge);b(6+l/2,-2.4,1.6,l,1,.8,light);
    b(length-3,0,0,4.4,3.6,2,midnight);b(length-1.4,-.4,.7,3,2.3,1.5,edge);
    b(length-.2,-.28,1,.9,1.2,1,light);
    for(let k=0;k<3;k++)b(8.4+k*3.1,.8,2.14,1.5,1.5,.65,k===0?gold:edge);
  });
}
export function dollModel(v,m,a){
  const {active,blink,walk,dash,bob,shift,wind,breath}=a;
  const b=v.box;
  braid(v,wind,walk,active);
  for(const s of [-1,1]){
    const stride=s*walk,advance=s>0?m.lead:-m.lead*.4;
    const x=s*4.6+advance+stride*2.9,h=Math.max(0,stride)*3.5+dash*1.9+(s===1?m.lift:0);
    v.joint(x,h,s*walk*3,-stride*.22,0,-stride*.28,()=>{
      b(0,6,0,5,10,5,ink);b(.6,2,1,6,4.8,7,midnight);b(1,.9,1,6.4,1.6,7.4,ink);
      b(.3,4,1,5.4,1.5,5.5,active?ruby:azure);b(1,2.4,4.6,3.5,1.1,1.1,gold);
    });
  }
  arm(v,shift-6,19-bob,shift-10,15-bob,m.offX,-m.offY,false);
  v.joint(shift*.74,15-bob,0,0,.17,-m.tilt*.72,()=>outfit(v,active,wind));
  v.joint(shift-.8,34-bob-breath,1,.015,.135+.09*m.force,-.43*m.tilt-.03*walk,()=>head(v,active,blink,wind,breath));
  arm(v,7+shift,19-bob,m.elbowX,-m.elbowY,m.gripX,-m.gripY,true);
  weapon(v,m,active);
}
let cache;
export function drawVoxelDoll(c,m,a,t,low){
  if(!globalThis.document?.createElement)return false;
  const rate=low?24:36,tick=Math.floor(t*rate);
  const key=[tick,m.index,m.face,a.active,a.blink,Math.round(m.gripX),Math.round(m.tipY)].join('/');
  if(!cache){
    const canvas=document.createElement('canvas');canvas.width=240;canvas.height=192;
    const ctx=canvas.getContext?.('2d');
    if(!ctx?.createImageData||!ctx.putImageData)return false;
    cache={canvas,ctx,v:voxelSurface(240,192,2,146)};
  }
  if(cache.key!==key){
    cache.v.begin(0,.085);
    dollModel(cache.v,m,a);
    cache.v.finish(cache.ctx);cache.key=key;
  }
  c.drawImage(cache.canvas,-60,-73,120,96);
  return true;
}
