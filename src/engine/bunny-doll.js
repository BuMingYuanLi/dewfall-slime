// 魔王兔。图形以足底为原点。耳朵、手腕、剑、披风和两只脚分开运动。
const ink='#36223c',fur='#fffced',shade='#d3c8dd',jade='#0b8165',pine='#142344';
const mint='#87ffd0',lemon='#fff49a',gold='#ffc13f',peel='#f77a27',white='#ffffff';
const tau=Math.PI*2,unit=x=>Math.max(0,Math.min(1,x));
const drawings=new Map(),plates=new Map();

function finish(c,color,edge,w,path){
  if(color){
    c.fillStyle=color;
    if(path)c.fill(path);else c.fill();
  }
  if(edge){
    c.strokeStyle=edge;c.lineWidth=w;
    if(path)c.stroke(path);else c.stroke();
  }
}
function shape(c,d,color,edge=ink,w=1.7){
  let path=drawings.get(d);
  if(!path){
    if(typeof Path2D==='function')path=new Path2D(d);
    else path=d.match(/[MLQCZ][^MLQCZ]*/g).map(step=>[
      {M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo',Z:'closePath'}[step[0]],
      step.slice(1).trim().split(/\s+/).filter(Boolean).map(Number)
    ]);
    drawings.set(d,path);
  }
  if(Array.isArray(path)){
    c.beginPath();for(const [fn,args] of path)c[fn](...args);
    finish(c,color,edge,w);
  }else finish(c,color,edge,w,path);
}
function oval(c,x,y,rx,ry,color,edge=null,w=1.55){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);finish(c,color,edge,w);
}
function bone(c,x,y,u,v,width,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
  c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
// 只缓存静态图层，不按动画帧或屏幕尺寸扩张缓存。
function plate(c,key,x,y,w,h,paint){
  if(typeof document==='undefined'){paint(c);return;}
  let layer=plates.get(key);
  if(!layer){
    layer=document.createElement('canvas');layer.width=w*4;layer.height=h*4;
    const ctx=layer.getContext('2d');ctx.scale(4,4);ctx.translate(-x,-y);
    ctx.lineJoin=ctx.lineCap='round';paint(ctx);plates.set(key,layer);
  }
  c.drawImage(layer,x,y,w,h);
}

function flower(c){
  shape(c,'M-1 2 Q-14 -1 -11 -10 Q-1 -10 1 -2 Q1 -11 9 -12 Q12 -3 1 3Z',jade,ink,1.4);
  shape(c,'M-8 -8 L-2 -5 L0 -2 M4 -5 L7 -9',null,mint,1.1);
  for(let j=0;j<5;j++){
    c.save();c.rotate(j*tau/5);
    shape(c,'M0 0 Q-7 -3 -4 -8 Q0 -11 4 -8 Q7 -4 0 0Z',peel,'#762d36',1.08);
    shape(c,'M-2 -7 Q1 -9 3 -6 L0 -2Z',gold,null);c.restore();
  }
  oval(c,0,0,4.3,4.3,gold,'#9a4225',1.2);
  oval(c,-1.2,-1.4,1.9,1.4,lemon);
  oval(c,2,1,.81,.84,peel);
}
function bell(c){
  oval(c,0,-4,1.7,2.3,gold,ink,1.2);
  oval(c,0,0,5.4,5.1,'#df6924',ink,1.48);
  oval(c,-.45,-.96,4.61,3.95,gold);
  oval(c,-1.91,-2.05,1.83,1.23,lemon);
  bone(c,-4.4,.37,4.4,.37,1.1,'#aa4921');
  oval(c,.34,2,1.31,1.33,ink);bone(c,.34,2,.34,4.5,1.04,ink);
}
function ear(c){
  shape(c,'M-4 3 C-9 -9 -10 -32 -2 -34 C6 -36 9 -13 4 2 Q0 6 -4 3Z',fur,ink,2.14);
  shape(c,'M2 -28 Q7 -17 3 -7 L3 -17 L1 -20Z M-7 -14 L-4 -8 L-6 -6Z','#d3c8dd',null);
  shape(c,'M-6 -2 Q-9 -16 -6 -26 Q-6 -9 -1 -7 L4 -10 L3 1Z',shade,null);
  shape(c,'M-2 -3 Q-6 -14 -4 -27 Q-2 -32 0 -27 Q4 -17 2 -5Z','#fa9187',null);
  shape(c,'M-1 -4 Q-4 -11 -3 -20 L1 -9Z','#ffcbc0',null);
}
function face(c,state){
  shape(c,'M-21 1 C-23 -11 -15 -18 -5 -17 L-9 -20 Q-2 -21 3 -18 L2 -20 Q7 -20 10 -16 C18 -15 22 -9 21 0 L24 3 L21 4 L23 7 Q19 16 2 16 Q-14 17 -22 9 L-21 6 L-25 5Z',shade,ink,2.34);
  shape(c,'M-20 0 Q-20 -16 -5 -16 L-6 -18 L5 -16 L5 -18 Q8 -17 9 -15 Q20 -13 20 1 L22 3 L19 4 L21 7 Q17 14 3 14 Q-12 14 -19 7 L-16 6 L-22 4Z',fur,null);
  // 银白刘海的阴影落在额角，保留眉眼与鼻尖之间的留白。
  shape(c,'M-20 0 Q-22 -16 -7 -18 L2 -16 L12 -15 Q21 -14 22 1 L16 -4 L17 1 L12 -7 L7 -9 L9 -5 L4 -7 L1 -3 L-2 -9 L-8 -6 L-10 -9 L-17 -2 L-15 -8Z','#c5bdd9',null);
  shape(c,'M-19 -5 Q-19 -16 -7 -18 L4 -18 Q18 -18 20 -5 L16 -9 L16 -5 L9 -11 L10 -8 L5 -10 L1 -6 L-2 -11 L-8 -8 L-7 -12 L-15 -6 L-14 -10Z',white,null);
  shape(c,'M-6 -13 L-8 -8 L-2 -11 L1 -6 L4 -11 M9 -14 L15 -6 L15 -10',null,'#9482a9',.88);
  shape(c,'M-7 -13 L-4 -15 L-5 -12 L0 -13 L-3 -11Z M7 -13 L11 -13 L13 -10Z','#e1d9ef',null);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    shape(c,'M16 -10 Q23 -9 22 -1 L26 1 L22 2 L23 8 L18 4 L16 6 L17 -3 L15 -4Z',shade,ink,1.2);
    shape(c,'M17 -8 Q21 -7 21 -2 L23 1 L20 0 L21 5 L18 2 L19 0Z',white,null);
    c.restore();
  }
  for(const s of [-1,1]){
    c.save();c.translate(1+s*9,0);c.scale(s,1);
    oval(c,5,6.1,4.24,2.44,'#ffaea2');
    bone(c,3.5,5.5,3,6.8,1,'#e6747b');bone(c,6.2,5.5,5.7,6.8,1,'#e6747b');
    if(state==='closed'||state==='hurt'){
      shape(c,state==='hurt'?'M5 -3 L-3 1 L5 3':'M-4 1 Q0 5 5 0',null,ink,2.24);
    }else{
      const royal=state==='sun',bright=royal?'#ffd56d':'#77ffdd';
      oval(c,0,.4,5.17,6.20,ink);
      oval(c,0,.66,4.15,5.14,royal?'#ae1648':'#104c68');
      shape(c,'M-4 1 Q0 3 4 1 Q4 6 0 6 Q-4 5 -4 1Z',royal?'#ff5037':'#09b89e',null);
      shape(c,'M-3 3 Q0 5 3 3 Q0 8 -3 3Z',bright,null);
      oval(c,-.43,-.27,2.38,3.83,'#231633');
      shape(c,'M-5 -2 Q-3 -7 4 -6 L7 -8 L6 -5 L8 -5 L5 -2 Q2 -5 -5 -2Z',ink,ink,1.06);
      oval(c,-1.6*s,-2.1,1.82,2.08,white);
      oval(c,1.77*s,1.91,1.02,1,white);
      oval(c,2.3*s,-1.36,.73,.68,bright);
      shape(c,state==='focus'||royal?'M-5 -5 Q-1 -6 4 -9':'M-4 -7 Q0 -10 3 -8',null,ink,1.52);
    }
    c.restore();
  }
  oval(c,1,7,5.33,3.96,white);
  shape(c,'M-1 4 Q1 3 3 4 Q1 7 -1 4Z','#f68776',ink,.91);
  shape(c,'M-3 7 Q-1 10 1 6 Q3 10 5 7',null,ink,1.28);
  // 金冠嵌一枚翡翠，侧边压住柚花。
  c.save();c.translate(2,-16);c.rotate(.1);
  shape(c,'M-9 2 L-12 -8 L-5 -5 L0 -12 L5 -5 L12 -8 L9 2 Q0 5 -9 2Z',peel,ink,1.8);
  shape(c,'M-8 -1 L-10 -6 L-5 -3 L0 -10 L5 -3 L10 -6 L8 -1Z',gold,null);
  shape(c,'M-8 0 Q0 3 8 0',null,lemon,1.48);
  shape(c,'M-10 -6 L-4 -2 L-8 -2Z M10 -6 L4 -2 L8 -2Z','#fef4b3',null);
  shape(c,'M-8 1 Q0 4 8 1 L7 4 Q0 6 -7 4Z','#a44434',ink,1.14);
  shape(c,'M-6 2 L-3 3 M3 3 L6 2',null,gold,1.12);
  shape(c,'M0 -8 L4 -3 L0 3 L-4 -3Z',state==='sun'?'#fb3147':jade,ink,1.2);
  shape(c,'M-3 -3 L0 -7 L1 -3 L0 1Z',state==='sun'?'#ffb360':mint,null);
  oval(c,-.9,-4,.86,1,white);
  for(const i of [-1,0,1])oval(c,i*11.5,i?-8:-12,1.48,1.54,lemon,ink,.82);
  c.restore();
  c.save();c.translate(-16,-11);c.rotate(-.26);c.scale(.87,.87);flower(c);c.restore();
}
function head(c,state,flop,bob){
  for(const s of [-1,1]){
    c.save();c.translate(s*10,-11);
    c.rotate(s*(s<0?.36:.16)-flop+s*bob);
    if(s<0)c.scale(-1,.92);
    plate(c,'ear',-11,-37,21,45,ear);c.restore();
  }
  plate(c,state,-30,-33,58,53,ctx=>face(ctx,state));
}
function coat(c){
  shape(c,'M-11 -25 L11 -25 L15 -9 Q7 -4 -1 -7 L-15 -8Z',pine);
  shape(c,'M-10 -23 L12 -23 L6 -6 L-4 -7Z','#fff2bc');
  shape(c,'M-11 -24 L10 -22 L-7 -9 L-14 -10Z',jade);
  shape(c,'M-10 -22 L3 -16 L10 -21',null,mint,1.52);
  shape(c,'M-12 -15 Q0 -12 12 -16 L13 -12 Q2 -8 -12 -11Z','#994032',ink,1.34);
  shape(c,'M-14 -28 Q-4 -33 10 -28 L20 -15 Q14 -10 8 -15 L0 -18 Q-12 -9 -20 -16Z',pine,ink,1.91);
  shape(c,'M-16 -20 Q-14 -17 -3 -20 L1 -23 Q9 -17 17 -19',null,mint,2);
  shape(c,'M-18 -16 Q-11 -12 0 -19 Q13 -13 18 -16',null,gold,1.4);
  c.save();c.translate(1,-17.4);bell(c);c.restore();
}
function foot(c,side,step,blow){
  c.save();c.translate(side*(8+blow*4)+step*4,-3-Math.max(0,step)*5);
  c.rotate(step*.34-side*.12);
  shape(c,'M-5 -8 Q5 -11 6 -4 Q10 -1 7 2 Q2 5 -6 2Z',fur);
  shape(c,'M-5 -6 Q0 -4 5 -6 L6 -3 Q0 -1 -5 -3Z',jade,ink,1);
  bone(c,-4,2,5,2,1.25,'#aa5a40');c.restore();
}
function hand(c,x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle);
  oval(c,0,0,5.62,5.11,shade,ink,1.77);
  oval(c,-.4,-.8,4.62,3.94,fur);
  shape(c,'M-3 -1 Q-1 -4 2 -2 L3 0',null,'#d59691',1.1);
  c.restore();
}

// 四种剑路的切向量使用世界比例。投影后分别向右下、左下、水平和竖直。
// 不翻转剑路。人物面朝左边时，仍以屏幕上看到的斜向为准。
const cuts=[[.58,.815],[-.58,.815],[1,0],[0,1]];
function strokePath(pose){
  const [u,v]=cuts[pose.kind]||cuts[0],dx=Math.cos(pose.angle),dy=Math.sin(pose.angle);
  const sign=dy*u-dx*v<0?-1:1;
  return q=>{
    const bend=4*q*(1-q),along=54*(q*2-1),front=65+17*bend;
    return [front*dx+along*u-29*v*sign*bend,(front*dy+along*v+29*u*sign*bend)*.71-12];
  };
}
function glint(c,x,y,r,color){
  c.save();c.translate(x,y);c.scale(r,r);
  shape(c,'M0 -1 L.24 -.24 L.77 0 L.24 .19 L0 1 L-.19 .19 L-.8 0 L-.19 -.23Z',color,null);
  c.restore();
}
function slash(c,path,age,calm,sun,detail){
  if(age<.067||age>.305)return;
  const q=calm?.93:unit((age-.067)/.126),tail=calm?.11:unit((age-.123)/.18);
  if(q<=tail)return;
  const width=(sun?16:12)*(calm?.76:1-.48*tail),n=detail?13:8;
  const strip=[];
  for(let i=0;i<=n;i++){
    const t=i/n,f=tail+(q-tail)*t;
    const [x,y]=path(f),[a,b]=path(f+.002);
    const k=Math.pow(Math.sin(Math.PI*t),.72)*width/(Math.hypot(a-x,b-y)||1);
    strip.push([x,y,(y-b)*k,(a-x)*k]);
  }
  c.save();c.globalAlpha*=.91*(1-unit((age-.193)/.112));
  function band(lo,hi,fill,edge){
    c.beginPath();
    for(let i=0;i<=n;i++){
      const [x,y,nx,ny]=strip[i];if(i)c.lineTo(x+nx*hi,y+ny*hi);else c.moveTo(x,y);
    }
    for(let i=n;i>=0;i--){
      const [x,y,nx,ny]=strip[i];c.lineTo(x+nx*lo,y+ny*lo);
    }
    c.closePath();finish(c,fill,edge,2.1);
  }
  if(sun&&!calm){
    // 剑身的残迹沿刃线的内缘回收，外缘不改变原本剑程。
    c.save();c.translate(0,-2);c.scale(.86,.86);
    c.globalAlpha*=.67;band(-.84,.83,'#f01842','#920c34');
    if(detail){c.scale(.86,.86);c.globalAlpha*=.5;band(-.61,.58,'#ff3157');}
    c.restore();
  }
  band(-.78,.85,sun?'#f32349':'#0b977f',sun?'#6f1233':'#163451');
  band(-.52,.43,sun?'#ff9b50':mint);
  band(-.36,.08,white);
  if(detail)band(.62,.73,lemon);
  if(age>=.117){
    const [x,y]=path(.53);
    glint(c,x,y,calm?6:13*(1-tail),white);
    if(detail&&!calm)for(let j=0;j<5;j++){
      const a=j*tau/5+q,r=10+30*tail;
      glint(c,x+r*Math.cos(a),y+r*.84*Math.sin(a),(4+j%2*2)*(1-tail),j%2?lemon:sun?'#ff3746':mint);
    }
  }
  c.restore();
}

function sword(c,x,y,tx,ty,sun){
  const dx=tx-x,dy=ty-y,angle=Math.atan2(dy,dx);
  c.save();c.translate(x,y);c.rotate(angle);
  bone(c,-10,0,9,0,6,ink);bone(c,-10,0,10,0,3.11,'#ad4842');
  oval(c,-10,0,2.5,2.86,gold,ink,1.14);
  c.save();c.translate(7,0);c.scale(Math.max(10,Math.hypot(dx,dy)-7)/45,1);
  if(sun){
    shape(c,'M1 -3 L13 -9 L11 -6 L22 -12 L20 -8 L39 -10 L36 -5 L49 0 L33 7 L5 6Z','#fa1744c9','#ab1736',1.31);
    shape(c,'M9 -3 L21 -8 L20 -5 L34 -7 L30 -2Z','#ff9252',null);
  }
  shape(c,'M0 -4 L31 -4 L45 0 L36 4 L7 5 L0 3Z',sun?lemon:'#d5fff7',ink,1.8);
  shape(c,'M1 0 L41 0 L35 3 L6 4Z',sun?'#fb3045':'#4998b8',null);
  shape(c,'M3 -3 L33 -3 L40 -1 L9 -1Z',white,null);
  shape(c,'M1 -3 L14 0 L2 3Z',pine,null);
  shape(c,'M6 -.2 L25 -.2',null,sun?gold:'#39dbbd',1.14);
  c.restore();
  shape(c,'M6 -3 L4 -9 L10 -6 L11 -2 L10 5 L5 9 L6 3Z',gold,ink,1.76);
  shape(c,'M7 -6 L9 -4 L9 3 L7 5',null,lemon,1.23);
  oval(c,8,0,2.8,2.8,sun?peel:jade,ink,1.13);
  c.restore();
}

function cape(c,wind){
  c.save();c.translate(-4,-23);c.rotate(wind);
  shape(c,'M-3 -3 C-18 -6 -25 3 -36 -3 L-31 5 L-40 6 L-33 12 L-37 15 Q-24 24 -7 16 L1 13 L14 17 L11 0Z','#181630',ink,2.13);
  shape(c,'M-5 0 L-12 12 L-32 16 L-25 11 L-34 8 L-27 7 L-32 1 Q-22 6 -10 -1Z','#34365e',null);
  shape(c,'M-29 14 L-20 8 L-30 8 L-14 3 L-6 4 L-18 15Z','#075347',null);
  shape(c,'M-33 1 L-28 6 L-36 7 L-30 12 L-33 15 Q-20 21 0 11 L13 15',null,gold,1.62);
  shape(c,'M-27 13 L-19 8 L-24 7 L-15 5',null,'#6ec9a4',1.22);
  c.restore();
}

// 红莲灵影的轮廓和两耳分别缓存，身体随步伐侧移，耳尖稍稍滞后。
function spiritHead(c){
  shape(c,'M-5 -30 L0 -36 L5 -30 L15 -32 L20 -24 Q33 -18 33 -5 L39 2 L34 3 L40 12 L26 10 L32 23 L18 17 L15 31 L0 42 L-15 31 L-18 17 L-32 23 L-26 10 L-40 12 L-34 3 L-39 2 L-33 -5 Q-33 -18 -20 -24 L-15 -32Z','#861135','#ff4551',2.1);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    shape(c,'M4 -18 L17 -27 L18 -20 L28 -15 L22 -14 L32 -1 L26 -2 L29 8 L22 3 L19 15 L14 1Z','#e92545',null);
    shape(c,'M9 -11 L25 -16 L22 -12 L30 -13 L24 -7 L13 -6Z','#520d35',null);
    shape(c,'M11 -10 L27 -14 L19 -8 L15 -8Z','#fff4b5',null);
    shape(c,'M19 6 L36 9 L30 4 L33 3 M13 -23 L15 -27',null,'#ff8762',1.67);
    c.restore();
  }
  shape(c,'M-9 -28 L0 -24 L9 -28 L0 -14Z','#f03a53',null);
  shape(c,'M0 -32 L3 -25 L0 -19 L-3 -25Z','#ffb344',null);
}
function spiritEar(c){
  shape(c,'M-8 2 Q-15 -18 -8 -39 L-3 -32 L3 -47 Q14 -33 9 -12 L13 -17 L8 2 L0 12Z','#ba1942','#ff4f5b',1.92);
  shape(c,'M-4 2 L-7 -15 L-4 -23 L-1 -11 L5 -36 Q9 -26 3 -8 L7 -11 L2 1Z','#ff3e44',null);
  shape(c,'M-1 -5 L4 -25 L3 -11Z','#ffbe6b',null);
}
function flame(c){
  shape(c,'M-5 0 Q-16 -8 -11 -23 L-7 -16 C-10 -30 4 -33 1 -49 Q11 -42 7 -26 L12 -30 Q15 -8 5 0Z','#b30d38','#ff3650',1.7);
  shape(c,'M-5 -1 Q-10 -12 -6 -21 L-3 -16 Q-4 -25 4 -36 L3 -22 L8 -26 L6 -12 L9 -15 L3 -2Z','#ff4342',null);
  shape(c,'M-3 -1 L-6 -12 L-3 -9 L3 -21 L1 -12 L4 -14 L2 -3Z','#ff9950',null);
  shape(c,'M-1 -3 L-1 -8 L2 -11 L1 -5Z','#fff0ad',null);
}
function fire(c,x,y,angle,width,height){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(width,height);
  plate(c,'flame',-16,-52,33,55,flame);c.restore();
}
function spirit(c,p,t,calm,dense,facing,step,forward,bob){
  const wave=calm?0:Math.sin(t*4.2),sway=calm?0:Math.sin(t*6.7);
  const drift=!calm&&p.moving?(p.dx||0)*(p.dash?18:8):0;
  const trail=!calm&&p.moving?(p.dy||0)*7:0;
  c.save();c.globalAlpha*=calm?.45:.62;
  c.translate(-drift+forward*facing*.38,-60+wave*2+bob*.62-trail);
  for(const s of [-1,1]){
    c.save();c.translate(s*19,-19);c.rotate(s*(.25+sway*.06)-.15*step-.012*drift);
    plate(c,'spirit-ear',-17,-50,34,65,spiritEar);c.restore();
  }
  plate(c,'spirit',-44,-39,88,84,spiritHead);
  c.restore();
  c.save();c.globalAlpha*=calm?.58:.88;
  for(const s of [-1,1]){
    const wobble=s*sway;
    fire(c,19*s,2,s*(.42+wave*.12)-drift*.01,.86,.91+wobble*.12);
    fire(c,32*s,-18-trail,s*(.18-.11*wave)-drift*.01,.71,1.02-wobble*.19);
    if(!dense)fire(c,24*s-drift*.45,-45+bob,s*(.09+.12*sway),.56,.78+wobble*.14);
  }
  if(!calm){
    const count=dense?8:19;
    for(let j=0;j<count;j++){
      const s=j%2?1:-1,u=(t*(.74+j%4*.12)+j*.3819)%1;
      const size=Math.max(1,Math.round((1-u)*(3+j%4)));
      const x=Math.round(s*(18+(j*7%20)+Math.sin(7*u+j)*5)-drift*u*2.1);
      const y=Math.round(-u*(74+(j*23%55))-trail*u);
      c.fillStyle=u>.7?'#ff435272':j%3?'#ff314c':'#ff9955';
      c.fillRect(x,y,size,size);
      if(size>3){c.fillStyle='#ffdd89';c.fillRect(x,y,2,2);}
    }
  }
  c.restore();
}
function emberFeet(c,clock,calm){
  // 前层火舌限制在足侧，主角的脸和剑路始终留空。
  c.save();c.globalAlpha*=.83;
  for(const s of [-1,1]){
    const h=calm?0:Math.sin(clock*9+s*1.4);
    fire(c,14*s,4,s*.46,.48,.42+.123*h);
    fire(c,23*s,-1,s*.21,.32,.32-.08*h);
  }
  c.restore();
}

function footing(c,p,clock,strong,calm){
  oval(c,0,0,21,6.4,'#12142b99');
  oval(c,0,0,23,8,null,strong?'#ff455b':'#b2ffe8bd',strong?2.28:1.24);
  if(strong)for(let i=0;i<6;i++){
    const a=i*tau/6+(calm?0:clock*2.4);
    glint(c,26*Math.cos(a),9*Math.sin(a)-2,3+i%2,'#ffbe75');
  }
  if(p.dash&&!calm)for(let i=1;i<=3;i++){
    const x=-p.dx*i*13,y=-p.dy*.71*i*13;
    oval(c,x,y-12,15-i*2,4,strong?'#ff37596b':'#7dffe662');
    bone(c,x,y-18+i*4,x-p.dx*17,y-p.dy*12-18+i*4,2.4,strong?'#ff7044':mint);
  }
}

export function drawDoll(view,p,x,y,t,defeat=0){
  const c=view.ctx,z=view.zoom,calm=!!view.motion?.matches;
  const pose=p.swordPose,age=t-(pose?.start??-1);
  const cutting=!!pose&&age>=0&&age<.38&&!defeat;
  const strong=p.trueUntil>t;
  const wind=cutting&&!calm?unit(age/.07)*(1-unit((age-.07)/.08)):0;
  const strike=cutting?unit((age-.063)/.067)*(1-unit((age-.146)/.234)):0;
  const facing=cutting&&Math.abs(Math.cos(pose.angle))>.14?Math.sign(Math.cos(pose.angle)):p.flip?-1:1;
  const clock=calm?0:t,beat=Math.sin(clock*3.6),dash=p.dash&&!calm?Math.sin(Math.PI*unit(p.dash/.21)):0;
  const step=p.moving&&!calm&&!defeat?Math.sin(t*16):0,ouch=p.hurt&&!calm?Math.sin(Math.PI*unit(p.hurt/.27)):0;
  const bob=-2.3*Math.abs(step)-dash*3+wind*2+defeat*5;
  const path=cutting?strokePath(pose):null;
  const force=calm?0:strike;
  const forward=6*force-3*wind+dash*4-ouch*4;
  const headY=-36+bob+.7*beat+defeat*6;
  const state=defeat||ouch>.64?'hurt':!calm&&!cutting&&t%4.3>4.17?'closed':strong?'sun':cutting?'focus':'idle';
  c.save();c.translate(x,y);c.scale(z,z);c.lineCap=c.lineJoin='round';
  footing(c,p,clock,strong,calm);
  if(strong)spirit(c,p,clock,calm,(view.fxDensity??1)<.58,facing,step,forward,bob);
  if(cutting)slash(c,path,age,calm,strong,!calm&&(view.fxDensity??1)>.55);
  c.scale(facing,1);
  if(defeat){c.globalAlpha*=1-defeat*.75;c.rotate(-defeat*.56);}
  c.save();c.translate(forward*.48,bob);
  cape(c,.06*beat+.32*dash+.21*force+.08*step);
  oval(c,-15,-10,6,6,fur,ink,1.65);c.restore();
  for(const s of [-1,1]){
    bone(c,5*s,-11+bob,8*s+step*s*4,-4,7,ink);
    foot(c,s,s*step,force);
  }
  c.save();c.translate(forward*.62,bob);
  plate(c,'coat',-23,-34,46,34,coat);c.restore();
  const bx=-16+forward*.55-step*2,by=-15+bob+wind*2+force*4;
  bone(c,-10+forward*.5,-19+bob,bx,by,9,ink);
  bone(c,-10+forward*.5,-19+bob,bx,by,6,jade);
  hand(c,bx,by,-.26);
  const hx=16+forward+wind*3+force*4-step,hy=-15+bob+step*2+force*3-wind*2;
  const tx=hx+35,ty=hy-31+beat*2+dash*15;
  let endX=tx,endY=ty;
  if(cutting){
    const u=calm?.54:unit((age-.067)/.126);
    const [px,py]=path(u);
    const travel=calm?1:unit(age/.065)*(1-unit((age-.21)/.17));
    endX+=(px*facing-endX)*travel;endY+=(py-endY)*travel;
  }
  bone(c,10+forward*.6,-19+bob,hx,hy,10,ink);
  bone(c,10+forward*.6,-19+bob,hx,hy,6.8,jade);
  sword(c,hx,hy,endX,endY,strong);
  c.save();c.translate(forward,headY);c.rotate(.04*step+.12*dash+.09*force-.14*ouch);
  head(c,state,.10*step+.33*dash+.15*force,.034*beat);c.restore();
  hand(c,hx,hy,.25+force*.65);
  if(strong)emberFeet(c,clock,calm);
  if(!cutting&&!defeat&&!calm&&Math.sin(t*4)>.84)glint(c,tx-6,ty+4,3.6,white);
  c.restore();
  return true;
}

let portrait;
export function dollPortrait(){
  if(portrait)return portrait;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const c=canvas.getContext('2d');
  c.scale(3.2,3.2);c.translate(40,52);
  c.lineCap=c.lineJoin='round';
  c.save();c.translate(0,36);coat(c);c.restore();
  head(c,'idle',-.035,.06);
  portrait=canvas.toDataURL('image/png');
  return portrait;
}
