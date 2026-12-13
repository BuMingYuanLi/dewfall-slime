// 守灵从身侧抬头，拖着绕足而过的尾流俯冲入剑。坐标以足底为原点，调用端缩放 .56。
const ink='#080e2c',blue='#0c2156',scaleBlue='#185bdc',turquoise='#319dff';
const cold='#78ebff',ivory='#ffffed',red='#e8203f',fire='#ff7149';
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

// 颈部的时间、位置与切线速度。零点以前的弧线只用于尾部采样。
const route=[
  [-.88,170,-128,110,470],[-.6,136,-4,-370,345],[-.38,2,42,-728,21],
  [-.17,-121,6,-376,-362],[0,-151,-63,74,-481],[.22,-87,-157,465,-185],
  [.43,11,-152,426,-16],[.58,85,-164,470,103],[.724,128,-111,-34,629],
  [.91,62,-14,-498,341]
];
function sample(p,time){
  let j=1;
  while(j<route.length-1&&time>route[j][0])j++;
  const a=route[j-1],b=route[j],span=b[0]-a[0];
  const u=clamp((time-a[0])/span),h=u*u*(3-2*u);
  const v=u*(1-u)*span,left=(1-u)*v,right=u*v;
  p.x=a[1]+(b[1]-a[1])*h+a[3]*left-b[3]*right;
  p.y=a[2]+(b[2]-a[2])*h+a[4]*left-b[4]*right;
}

const spine=Array.from({length:53},()=>({x:0,y:0,a:0,b:0,r:0,tilt:0}));
const lead={},lag={};
let stamp=-1,segments=0,pitch=0,turn=0;
function swim(age,n){
  if(stamp===age&&segments===n)return;
  stamp=age;segments=n;
  const end=Math.min(.91,age),fold=smooth((age-.59)/.42);
  const delay=(.63+.2*smooth(age/.22))*(1-fold);
  const swell=(1-.94*smooth((age-.735)/.275));
  sample(lead,end+.027);sample(lag,end-.039);
  pitch=Math.atan2(lead.y-lag.y,lead.x-lag.x);
  for(let i=0;i<=n;i++){
    const p=spine[i],u=i/n,f=1-u;
    sample(p,end-u*delay);
    // 扭动从颈传到尾；末段的波幅和躯干一起收窄，避免剑尖处堆出线团。
    const wave=age*15-11*u,amp=swell*u*(1-fold);
    p.x+=Math.sin(wave)*10*amp;p.y+=Math.cos(wave*1.42)*11*amp;
    p.r=(11+4*Math.sin(4.8*u))*swell*Math.pow(f,.71)*(1-smooth((age-.81)/.10)*f);
    p.tilt=Math.sin(wave-1.1);
  }
  for(let i=0;i<=n;i++){
    const p=spine[i],a=spine[Math.max(0,i-1)],b=spine[Math.min(i+1,n)];
    const dx=a.x-b.x,dy=a.y-b.y,h=p.r/(Math.hypot(dx,dy)||1);
    p.a=-dy*h;p.b=dx*h;
  }
  const p=spine[4],neck=spine[0],q=Math.atan2(neck.y-p.y,neck.x-p.x);
  turn=Math.sin(pitch-q);
}

function ribbon(c,from,to,tone,n,tail=0){
  c.beginPath();
  for(let i=0;i<=n;i++){
    const p=spine[i],k=from+tail*p.tilt;
    if(i)c.lineTo(p.x+p.a*k,p.y+p.b*k);
    else c.moveTo(p.x+p.a*k,p.y+p.b*k);
  }
  for(let i=n;i>=0;i--){
    const p=spine[i],k=to+tail*p.tilt;
    c.lineTo(p.x+p.a*k,p.y+p.b*k);
  }
  fill(c,tone);
}

function body(c,n,detail){
  // 鳍片的末端向后两节取样，转弯时鳍尖滞后于鳍根。
  c.beginPath();
  for(let i=1;i<n-3;i+=3){
    const p=spine[i],q=spine[i+2],r=spine[i+1];
    const k=1.94+.32*q.tilt+(i<8?.6:0);
    c.moveTo(p.x-.73*p.a,p.y-.73*p.b);
    c.quadraticCurveTo(r.x-r.a*1.42,r.y-r.b*1.42,q.x-q.a*k,q.y-q.b*k);
    c.lineTo(r.x-r.a,r.y-r.b);c.lineTo(q.x-q.a*1.13,q.y-q.b*1.13);
    c.lineTo(q.x-.63*q.a,q.y-.63*q.b);c.closePath();
  }
  fill(c,red);
  ribbon(c,-1.43,-1.24,fire,n,.33);
  ribbon(c,1.22,1.49,turquoise,n,.37);
  ribbon(c,-1,1,ink,n);
  ribbon(c,-.87,.74,blue,n);
  ribbon(c,-.53,.55,scaleBlue,n,.14);
  ribbon(c,.34,.84,turquoise,n);
  ribbon(c,.63,.79,cold,n);
  if(!detail)return;
  ribbon(c,-1.67,-1.57,red,n,.46);
  ribbon(c,1.21,1.29,ivory,n,.37);
  c.beginPath();
  for(let i=1;i<n-2;i+=2){
    const p=spine[i],q=spine[i+1];
    c.moveTo(p.x-.85*p.a,p.y-.85*p.b);
    c.lineTo(q.x-.34*q.a,q.y-.34*q.b);
    c.lineTo(p.x+.28*p.a,p.y+.28*p.b);
    c.lineTo(p.x-.29*p.a,p.y-.29*p.b);c.closePath();
  }
  fill(c,turquoise);
}

// 双角分出后掠的枝杈，近侧有一条明亮的骨脊。
function horn(c,x,y,angle,k,near){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
  c.beginPath();c.moveTo(4,1);c.lineTo(-4,3);
  c.bezierCurveTo(-17,4,-30,-5,-43,-28);
  c.quadraticCurveTo(-30,-16,-20,-15);
  c.lineTo(-25,-29);c.quadraticCurveTo(-15,-12,-3,-10);
  c.lineTo(4,-5);fill(c,near?turquoise:scaleBlue,ink,2.3);
  c.beginPath();c.moveTo(-41,-26);c.quadraticCurveTo(-25,-12,-15,-13);
  c.lineTo(-21,-22);c.lineTo(-3,-9);c.lineTo(2,-5);
  c.quadraticCurveTo(-23,-7,-41,-26);fill(c,near?ivory:cold);
  plate(c,[-19,-6,-12,-2,-14,1,-21,-4],blue);
  c.restore();
}
function whiskers(c,t,far){
  const h=Math.sin(16*(t-.11))*9+turn*18;
  c.beginPath();c.moveTo(-5,2);
  if(far){
    c.bezierCurveTo(16,-7,7,-33,-13,-39);
    c.quadraticCurveTo(-31,-44,-37,-35+h*.36);
  }else{
    c.bezierCurveTo(-20,24,-46,4,-56,16+h*.32);
    c.bezierCurveTo(-78,38+h,-84,19+h,-109,27-h*.68);
  }
  c.lineWidth=3.8;c.strokeStyle=ink;c.stroke();
  c.lineWidth=1.9;c.strokeStyle=far?fire:cold;c.stroke();
}
function head(c,t,bite,detail){
  const drift=Math.sin((t-.065)*16)-turn*.83;
  if(detail)whiskers(c,t,true);
  horn(c,-23,-21,.53+drift*.052,.74,false);
  // 颊鬃与鳍向后分叉。
  c.save();c.translate(-29,-9);c.rotate(turn*.22+drift*.05);c.translate(29,9);
  c.beginPath();c.moveTo(-21,-13);c.lineTo(-38,-33);c.lineTo(-39,-26);
  c.lineTo(-57,-38);c.lineTo(-53,-25);c.lineTo(-73,-28+3*drift);
  c.lineTo(-59,-14);c.lineTo(-76,-10);c.lineTo(-56,-4);
  c.lineTo(-69,7-drift*4);c.lineTo(-47,2);c.lineTo(-52,14);
  c.lineTo(-31,4);fill(c,ink,red,2.4);
  plate(c,[-34,-15,-64,-24,-49,-9,-68,-11,-49,-3,-61,4,-34,-2],scaleBlue);
  plate(c,[-39,-11,-56,-16,-42,-7,-55,-4,-38,-4],turquoise);
  c.restore();
  // 上升时张颌，俯冲时收拢。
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
  plate(c,[-35,-16,-20,-11,-24,-10,-30,-12],ivory);
  plate(c,[-27,-15,-24,-13,-25,-9],red);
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

function fragments(c,u,count){
  if(u<=0||u>=1)return;
  c.save();c.translate(62,-14);
  c.globalAlpha*=Math.sin(u*Math.PI);
  for(let i=0;i<count;i++){
    const a=i*2.4-.5;
    const r=(7+23*u)*(1+(i%3)*.28);
    c.save();c.rotate(a);c.translate(r,0);
    c.scale(1-u*.73,1-u*.73);
    plate(c,[-8,0,1,-2.4,6,0,1,2],i%3===0?fire:i%2?cold:ivory);
    c.restore();
  }
  c.restore();
}

function fly(c,age,calm,detail,facing,layer){
  if(!(age>0&&age<1.04)||calm&&layer===0)return;
  c.save();c.scale(facing<0?-1:1,1);c.lineJoin=c.lineCap='round';
  if(calm){
    c.globalAlpha*=.52;
    fragments(c,age/.76,4);
    c.restore();return;
  }
  const n=detail?52:32;
  if(age<1&&(layer!==1||age<.67)){
    swim(age,n);
    c.save();
    c.globalAlpha*=smooth(age/.088)*(1-smooth((age-.895)/.105));
    // 只有游到脚边的尾流经过人物身前，头和长须不会横穿脸部。
    c.save();
    if(layer!==-1){
      c.beginPath();c.rect(-260,layer?0:-320,520,320);c.clip();
    }
    body(c,n,detail);
    c.restore();
    if(layer!==1&&age<.91){
      const b=spine[0],dive=smooth((age-.70)/.21);
      const k=(.91+.21*smooth(age/.28))*(1-dive);
      const bite=Math.sin(smooth((age-.12)/.63)*Math.PI);
      c.translate(b.x,b.y);c.rotate(pitch+.07*Math.sin(age*14));
      c.scale(k,k);c.translate(38,8);
      head(c,age,bite,detail);
    }
    c.restore();
  }
  if(layer!==0)fragments(c,(age-.835)/.205,detail?10:5);
  c.restore();
}

// 轨迹由王权触发后的年龄驱动，暂停时不会随墙钟继续游动。
export function drawDragon(c,t,age,calm,detail,facing){
  fly(c,age,calm,detail,facing,-1);
}
export function drawSpirit(c,t,age,calm,detail,facing,front=false){
  fly(c,age,calm,detail,facing,front?1:0);
}
