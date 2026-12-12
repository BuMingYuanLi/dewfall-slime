// 王权守灵。局部原点是吻端，龙脊由尾至颈采样；人物在此层之后绘制。
const ink='#101729',blue='#101b4e',scaleBlue='#2444a4',turquoise='#249aff';
const cold='#93f8ff',ivory='#fbffef',red='#dc3244',fire='#ff663b';
const clamp=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};

function fill(c,tone,edge,w=2){
  c.closePath();c.fillStyle=tone;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke();}
}
function plate(c,v,tone,edge,w){
  c.beginPath();c.moveTo(v[0],v[1]);
  for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);
  fill(c,tone,edge,w);
}

// 由四段相切的脊线生成两侧轮廓，腹鳞、背鳍与脊骨一起转动，不靠叠放圆片拼接。
const knots=[
  [95,77, 114,135, 58,144, 8,127],
  [8,127, -31,114, -71,153, -91,111],
  [-91,111, -112,67, -29,83, -44,53],
  [-44,53, -52,37, -103,54, -91,11],
  [-91,11, -84,-14, -67,-21, -43,-11]
];
const bones=Array.from({length:36},()=>({x:0,y:0,a:0,b:0,r:0}));
function coil(c,t,detail){
  const n=detail?7:4,last=knots.length*n;
  for(let i=0;i<=last;i++){
    const j=Math.min(knots.length-1,Math.floor(i/n)),k=knots[j];
    const u=i/n-j,v=1-u,b=bones[i],f=i/last;
    const d0=v*v*v,d1=3*u*v*v,d2=3*u*u*v,d3=u*u*u;
    const wave=1-smooth((f-.66)/.34);
    b.x=k[0]*d0+k[2]*d1+k[4]*d2+k[6]*d3+Math.sin(t*2.9-9*f)*wave*5;
    b.y=k[1]*d0+k[3]*d1+k[5]*d2+k[7]*d3+Math.cos(t*2.4-12*f)*wave*5;
    b.r=.6+11.6*Math.sqrt(f);
  }
  for(let i=0;i<=last;i++){
    const p=bones[Math.max(i-1,0)],q=bones[Math.min(i+1,last)],b=bones[i];
    const dx=q.x-p.x,dy=q.y-p.y,k=b.r/(Math.hypot(dx,dy)||1);
    b.a=-dy*k;b.b=dx*k;
  }
  function ribbon(a,b,tone,edge,w){
    c.beginPath();
    for(let i=0;i<=last;i++){
      const m=bones[i];
      if(i)c.lineTo(m.x+a*m.a,m.y+a*m.b);else c.moveTo(m.x+a*m.a,m.y+a*m.b);
    }
    for(let i=last;i>=0;i--){
      const m=bones[i];c.lineTo(m.x+b*m.a,m.y+b*m.b);
    }
    fill(c,tone,edge,w);
  }
  c.beginPath();
  for(let i=5;i<last-1;i+=2){
    const m=bones[i],q=bones[i-1],f=i%3===0?1.92:1.52;
    c.moveTo(m.x-m.a*.58,m.y-m.b*.58);
    c.lineTo(q.x-m.a*f+m.b*.53,q.y-m.b*f-m.a*.53);
    c.lineTo(q.x-q.a*.78,q.y-q.b*.78);c.closePath();
  }
  fill(c,blue,red,1.75);
  ribbon(-1,1,ink,red,2.4);
  ribbon(.3,.86,turquoise);
  if(detail)ribbon(.58,.76,cold);
  // 刃鳞的近端亮、远端暗，腹侧切口与鳞片共用法线。
  c.beginPath();
  for(let i=2;i<last;i++){
    const m=bones[i],q=bones[i-1];
    c.moveTo(m.x-m.a*.9,m.y-m.b*.9);
    c.lineTo(q.x-q.a*.42,q.y-q.b*.42);
    c.lineTo(m.x+m.a*.17,m.y+m.b*.17);
    c.lineTo(m.x-m.a*.52,m.y-m.b*.52);c.closePath();
  }
  fill(c,scaleBlue);
  if(detail){
    c.beginPath();
    for(let i=3;i<last;i+=2){
      const m=bones[i],q=bones[i-1];
      c.moveTo(m.x+.2*m.a,m.y+.2*m.b);
      c.lineTo(m.x+.88*m.a-m.b*.25,m.y+.88*m.b+m.a*.25);
      c.moveTo(m.x-m.a*.79,m.y-m.b*.79);c.lineTo(q.x-q.a*.4,q.y-q.b*.4);
    }
    c.strokeStyle=blue;c.lineWidth=1.6;c.stroke();
  }
}

// 一枚卷浪由外翻浪冠、蓝色暗面与断开的白沫构成，浪心保留负空间。
function breaker(c,x,y,size,a,detail){
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
  c.beginPath();c.moveTo(-36,18);
  c.bezierCurveTo(-6,4,-32,-34,6,-31);
  c.quadraticCurveTo(24,-30,21,-12);c.lineTo(15,-18);
  c.quadraticCurveTo(17,-9,7,-8);c.quadraticCurveTo(12,-19,2,-18);
  c.bezierCurveTo(-16,-17,-4,11,-24,22);c.lineTo(-18,11);
  c.lineTo(-23,13);fill(c,turquoise,ink,2.6);
  c.beginPath();c.moveTo(-31,15);
  c.bezierCurveTo(-8,-4,-25,-28,5,-28);
  c.quadraticCurveTo(-9,-23,-6,-11);c.lineTo(-11,-15);
  c.quadraticCurveTo(-9,6,-31,15);fill(c,scaleBlue);
  c.beginPath();c.moveTo(-22,-9);c.lineTo(-28,-6);
  c.bezierCurveTo(-23,-29,-3,-40,14,-29);c.lineTo(10,-26);
  c.quadraticCurveTo(24,-22,20,-13);c.lineTo(14,-20);
  c.quadraticCurveTo(15,-13,9,-10);c.quadraticCurveTo(11,-19,2,-20);
  c.lineTo(5,-23);c.quadraticCurveTo(-9,-24,-14,-13);
  c.lineTo(-14,-19);fill(c,ivory);
  if(detail){
    c.beginPath();c.moveTo(-12,-32);c.quadraticCurveTo(-29,-32,-33,-17);
    c.quadraticCurveTo(-27,-25,-12,-32);fill(c,cold);
    for(let i=0;i<4;i++){
      const px=-21+i*11,py=-34-(i%2?6:1);
      c.beginPath();c.ellipse(px,py,2,3+i%2,i*.68,0,6.284);fill(c,i%2?cold:ivory);
    }
  }
  c.restore();
}

// 牛角由眉骨向后折，反弧上挑，较远的一侧藏在鬃后。
function horn(c,x,y,angle,k,near){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
  c.beginPath();c.moveTo(-6,3);
  c.bezierCurveTo(-31,2,-34,-12,-31,-27);
  c.quadraticCurveTo(-24,-5,-8,-11);c.lineTo(3,-8);c.lineTo(6,0);
  fill(c,near?turquoise:scaleBlue,ink,2.4);
  c.beginPath();c.moveTo(-31,-26);c.quadraticCurveTo(-21,-4,-6,-11);
  c.lineTo(3,-7);c.quadraticCurveTo(-26,-4,-31,-26);fill(c,near?ivory:cold);
  plate(c,[-19,-6,-12,-2,-14,1,-21,-4],blue);
  c.restore();
}
function whiskers(c,t,far){
  const h=Math.sin(t*4.3)*4;
  c.beginPath();c.moveTo(-5,2);
  if(far)c.bezierCurveTo(14,-2,9,-31,23+h,-35);
  else{
    c.bezierCurveTo(-15,19,-44,4,-50,17+h);
    c.bezierCurveTo(-58,34+h,-70,26,-72,19-h);
  }
  c.lineWidth=3.6;c.strokeStyle=ink;c.stroke();
  c.lineWidth=1.65;c.strokeStyle=far?red:cold;c.stroke();
}
function head(c,t,bite,detail){
  const drift=Math.sin(t*3.3);
  if(detail)whiskers(c,t,true);
  horn(c,-25,-21,.57+drift*.025,.8,false);
  // 颊鬃与鳍向后分叉。
  c.beginPath();c.moveTo(-21,-13);c.lineTo(-38,-33);c.lineTo(-39,-26);
  c.lineTo(-57,-38);c.lineTo(-53,-25);c.lineTo(-73,-28+3*drift);
  c.lineTo(-59,-14);c.lineTo(-76,-10);c.lineTo(-56,-4);
  c.lineTo(-69,7-drift*4);c.lineTo(-47,2);c.lineTo(-52,14);
  c.lineTo(-31,4);fill(c,ink,red,2.4);
  plate(c,[-34,-15,-64,-24,-49,-9,-68,-11,-49,-3,-61,4,-34,-2],scaleBlue);
  plate(c,[-39,-11,-56,-16,-42,-7,-55,-4,-38,-4],turquoise);
  // 口腔、下颌与獠牙在独立的转轴上，吐息时张开。
  c.save();c.translate(-29,1);c.rotate(.08+.34*bite);
  plate(c,[-8,-7,26,-1,27,5,22,9,6,9,-5,14,-3,7,-12,10],ink,red,1.8);
  plate(c,[-4,-2,22,2,12,7,3,5],red);
  plate(c,[1,5,7,4,15,6,23,3,25,5,20,8,5,8,-2,11],turquoise);
  plate(c,[15,5,19,0,19,5,23,3,22,6,9,7],ivory);
  c.restore();
  // 额面与龙吻。鼻梁分出硬边亮面，眼窝保留浓墨。
  plate(c,[-53,-16,-43,-24,-31,-21,-22,-24,-17,-14,-8,-10,0,-10,4,-4,0,1,
    -8,3,-19,-1,-27,0,-37,6,-32,0,-49,3,-43,-6,-56,-8],blue,ink,3);
  plate(c,[-43,-23,-30,-20,-22,-23,-16,-13,-10,-11,-21,-10,-32,-15,-41,-13],scaleBlue);
  plate(c,[-44,-19,-36,-26,-22,-21,-18,-17,-34,-20],turquoise);
  plate(c,[-38,-16,-28,-17,-14,-8,-24,-6,-35,-9,-29,-10],ink);
  plate(c,[-34,-16,-17,-10,-26,-9],turquoise);
  plate(c,[-29,-15,-20,-11,-25,-10],ivory);
  plate(c,[-26,-14,-24,-13,-25,-9],ink);
  plate(c,[-20,-8,-9,-10,0,-10,2,-6,-3,-5,-5,-8],turquoise);
  plate(c,[-8,-6,-2,-7,-4,-4],ink);
  plate(c,[-14,0,-10,6,-9,0,-7,0,-6,4,-4,0],ivory,ink,1.2);
  plate(c,[-39,-4,-27,-7,-33,-3,-22,-5,-31,0,-44,1],cold);
  horn(c,-39,-20,-.16+drift*.035,1,true);
  if(detail){
    plate(c,[-42,-14,-50,-20,-35,-17,-28,-13],ivory);
    plate(c,[-12,-12,-7,-16,-8,-10],cold,ink,1.3);
  }
  whiskers(c,t,false);
}

function breath(c,phase,detail){
  if(phase<0||phase>=1)return;
  const count=detail?10:4;
  for(let i=0;i<count;i++){
    const u=(phase-i/count*.31)/.69;
    if(u<=0||u>=1)continue;
    const seed=(i*.618)%1;
    const x=2+(19+30*seed)*u,y=3+Math.sin(i*4)*u*7-u*u*(31+seed*24);
    const k=(1-u*.73)*(1+seed*.55);
    c.save();c.translate(x,y);c.rotate(-u*1.62+Math.cos(i)*.36);c.scale(k,k);
    plate(c,[-9,-1,-3,-1,-5,-4,4,-1,2,2,-4,3],red,ink,1.2);
    plate(c,[-4,0,2,-1,0,2],i%2?ivory:fire);
    c.restore();
  }
}

// 坐标已对齐角色足底。登场一秒后缩回左肩，翻面只改变左右，不翻转上下。
export function drawDragon(c,t,age,calm,detail,facing){
  const time=calm?0:t,life=Math.max(0,age);
  const rise=calm?1:smooth(life/.32);
  const crest=calm?0:1-smooth((life-.64)/.81);
  const k=(.65+.32*crest)*(.33+.67*rise);
  const bob=Math.sin(time*2.7);
  const phase=calm?-1:life<1?(life-.18)/.71:((life-1)%3.1-2.2)/.73;
  const bite=phase>0&&phase<1?Math.sin(phase*Math.PI):0;
  const fine=detail&&!calm;
  c.save();c.lineJoin=c.lineCap='round';
  c.globalAlpha*=rise*(.69+.26*crest);
  c.scale(facing<0?-1:1,1);
  c.translate(-27-(1-rise)*13+crest*6+2*bite,-7-145*k+2*bob);
  c.scale(k,k);
  if(fine)breaker(c,-91,-4,.8,-.68+bob*.08,true);
  coil(c,time,fine);
  breaker(c,78,109,.82,1.1+bob*.09,fine);
  breaker(c,-77,92,1.04,-.63+bob*.08,fine);
  if(fine)breaker(c,-52,118,.6,.32-bob*.13,false);
  c.translate(-43,-11);
  c.rotate(.05*bob-.14*bite);
  c.translate(43,11);
  head(c,time,bite,fine);
  breath(c,phase,fine);
  c.restore();
}

// 直接绘制到人物的变换矩阵，避免每帧在两个画布之间拷贝材质。
export function drawSpirit(c,t,age,calm,detail,facing){
  if(calm||age>0)drawDragon(c,t,age,calm,detail,facing);
}
