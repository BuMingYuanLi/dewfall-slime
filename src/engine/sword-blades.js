// 魔王兔的剑技以世界坐标投影。所有碎片都根据施法进度求位，不影响碰撞或战斗随机数。
const depth=.71,unit=x=>Math.max(0,Math.min(1,x)),out=x=>1-(1-unit(x))**3;
const tau=2*Math.PI,drawings=new Map();
// 轮廓、背锋、中层、刃面、亮刃、镶边。
const tide=['#050b24','#0d1f66','#165de8','#54c7ff','#eefbff','#9cecff'];
const gale=['#040a1d','#0b2161','#164dc8','#2da5ff','#f3faff','#87efff'];
const dusk=['#09091f','#172261','#3348ef','#86ccff','#fffaff','#36b9ff'];
const forge=['#070b21','#0d1946','#2020a5','#478dff','#effbff','#77dfff'];
const king=['#24071c','#89052c','#f31738','#ff6745','#fffce6','#54bdff'];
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
function shape(c,d,color,edge=null,w=1.7){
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

function flash(c,x,y,s,k,angle=.1){
  if(s<=.2)return;
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
  shape(c,'M0 -1.48 L.19 -.26 L1.14 -.08 L.24 .18 L.03 1.3 L-.21 .24 L-1.45 .03 L-.18 -.17 Z',k[5],k[0],.11);
  shape(c,'M0 -1 L.11 -.1 L.74 0 L.12 .09 L.03 .8 L-.09 .14 L-.9 .04 L-.1 -.1 Z',k[4]);
  c.restore();
}
function flake(c,x,y,angle,len,w,tone){
  const a=Math.cos(angle),b=Math.sin(angle);
  c.beginPath();c.moveTo(x-len*a,y-len*b);c.lineTo(x-w*b,y+w*a);
  c.lineTo(x+w*1.4*a,y+w*1.4*b);c.lineTo(x+w*b,y-w*a);finish(c,tone);
}

// 飞月。最外缘固定在实际判定点，锋背破成三股。尾部折片落在剑气走过的位置。
function wave(c,fx,t,calm,detail,k){
  const dist=fx.r*t,w=fx.bond?44:26;
  c.translate(0,-7);c.rotate(fx.angle||0);c.translate(dist,0);c.scale(w/30,w/30);
  const clock=calm?0:dist*.091;
  if(detail){
    c.save();c.scale(.86+.16*Math.cos(clock),1);
    shape(c,'M-13 -8 Q-52 -25 -107 -18 Q-72 -19 -65 -13 L-81 -12 Q-46 -10 -29 -3 L-55 -5 L-17 2 L-18 6 Q-48 13 -82 10 Q-72 15 -50 15 L-89 22 Q-44 21 -11 13 Z',k[1]);
    shape(c,'M-17 -10 Q-54 -19 -77 -17 L-24 -7 Z M-17 11 Q-42 19 -68 19 L-48 16 L-56 15 Z',k[3]);
    c.restore();
    for(let i=0;i<9;i++){
      const p=(t*4.2+i*.618)%1,y=(i%2?1:-1)*(6+(i%5)*4+p*9);
      flake(c,-20-p*74,y,.07*Math.sin(clock+i),6+(i%4)*3,2.6*(1-p),i%2?k[4]:k[5]);
    }
  }
  if(fx.bond){
    c.save();c.translate(-32,0);c.scale(.7,.85);
    shape(c,'M-32 -32 Q34 -2 -27 34 L-16 19 L-37 20 Q8 -1 -32 -32 Z',k[5],k[0],2.2);
    shape(c,'M-21 -25 Q21 -1 -17 24 Q7 -1 -21 -25 Z',k[4]);c.restore();
  }
  shape(c,'M-44 -31 C-17 -28 -2 -15 0 0 Q-6 23 -51 32 L-26 17 L-45 22 L-15 4 L-33 5 L-20 0 L-47 -15 L-24 -11 Z',k[1],k[0],2.5);
  shape(c,'M-40 -29 Q-6 -19 -1 0 Q-6 18 -43 29 L-17 13 L-26 15 Q-6 1 -29 -9 L-17 -6 Z',k[2]);
  shape(c,'M-36 -27 Q-6 -17 -1 0 Q-7 17 -39 27 L-11 10 L-16 11 L-9 1 L-31 -3 L-14 -4 Z',k[3]);
  shape(c,'M-28 -23 Q-5 -14 -.5 0 Q-8 17 -35 25 Q-12 12 -8 2 L-17 0 L-7 -2 Z',k[4]);
  if(detail||fx.bond)flash(c,-9,0,fx.bond?9:5+Math.cos(clock),k,clock*.14);
}

// 回身。前缘如刀尖，背面挑出锯齿状长须。上下两片错位扭转，留出人物轮廓。
function sweep(c,k,large){
  shape(c,'M-96 -16 C-83 -72 -23 -110 33 -91 C79 -77 104 -31 99 14 L93 1 Q95 25 75 49 L79 32 L61 41 Q80 13 60 -15 L73 -6 L52 -38 L65 -34 Q49 -54 20 -58 L38 -49 Q10 -60 -17 -58 L-9 -64 Q-53 -60 -76 -36 L-57 -55 Z',k[1],k[0],1.9);
  shape(c,'M-87 -33 Q-47 -105 28 -91 Q89 -78 98 -1 L87 -17 Q94 7 77 37 Q81 1 66 -15 L77 -10 Q64 -38 50 -47 L63 -43 Q38 -68 -3 -64 L15 -69 Q-43 -71 -87 -33 Z',k[2]);
  shape(c,'M-89 -31 Q-46 -107 27 -92 Q86 -77 97 -7 L88 -21 L85 -10 L79 -37 L76 -29 Q54 -75 7 -75 L21 -71 Q-43 -82 -89 -31 Z',k[3]);
  shape(c,'M-72 -54 Q-24 -106 33 -89 Q79 -75 93 -23 L78 -52 L78 -46 Q58 -79 16 -84 L31 -84 Q-23 -96 -72 -54 Z',k[4]);
  if(large){
    shape(c,'M-91 -21 Q-70 -57 -37 -64 Q-62 -53 -91 -21 Z M-32 -52 Q3 -60 25 -47 L7 -49 L14 -46 Q-6 -51 -32 -52 Z M72 -4 Q80 14 64 29 L68 16 L63 19 Z',k[5]);
    shape(c,'M-36 -94 Q-16 -101 10 -99 L-8 -97 L-4 -95 Z M49 -90 Q74 -78 85 -57 L63 -78 L65 -75 Z M96 19 L87 42 L93 19 Z',k[4]);
  }
}
function ring(c,fx,t,detail,k){
  const r=fx.r/100,peel=out(t*1.24),spin=(fx.angle||0)+peel*4.12;
  c.scale(r,r);c.rotate(spin);
  c.save();c.scale(1,1-.31*t*t);sweep(c,k,detail);c.restore();
  c.save();c.rotate(3.22);c.scale(.97,.91);sweep(c,k,false);c.restore();
  if(fx.bond||detail){
    c.save();c.rotate(1.5*t);
    shape(c,'M-60 -9 Q-57 38 -10 51 L-13 54 L3 58 Q-58 57 -60 -9 Z M52 -18 Q45 -46 10 -55 Q55 -50 52 -18 Z',k[5]);
    c.restore();
  }
  if(detail){
    for(let i=0;i<13;i++){
      const a=i*2.399+t*(i%3+1),l=45+((i*31)%41)+16*peel;
      flake(c,l*Math.cos(a),l*Math.sin(a),a+1.32,5+i%4*3,1+i%3*.66,i%3?k[4]:k[5]);
    }
    flash(c,85,-22,6+4*Math.cos(7*t),k,-spin);
    flash(c,-72,42,6,k,.5-spin);
  }
}

// 每道落剑带有独立的护手、剑脊、嵌石、缠柄。落地后剑身继续下沉，裂土被推向两侧。
function steel(c,k,detail){
  shape(c,'M0 2 L-9 -19 L-7 -45 L-10 -54 L-7 -60 L7 -60 L10 -54 L7 -45 L9 -19 Z',k[1],k[0],2.9);
  shape(c,'M0 1 L-8 -20 L-6 -46 L-9 -54 L-2 -47 L0 -52 Z',k[3]);
  shape(c,'M0 1 L-9 -19 L-7 -44 L-5 -30 L-7 -20 Z M0 1 L1 -46 L2 -34 L3 -41 L2 -14 Z M0 1 L7 -22 L7 -40 L9 -19 Z',k[4]);
  shape(c,'M1 -19 L2 -39 L7 -46 L5 -27 Z M-7 -41 L-1 -35 L-1 -32 L-7 -35 Z',k[2]);
  shape(c,'M-3 -57 L-4 -76 L0 -82 L4 -76 L3 -57 Z',k[1],k[0],2.4);
  shape(c,'M-20 -64 L-7 -60 L0 -65 L7 -60 L20 -64 L13 -54 L6 -54 L0 -45 L-6 -54 L-13 -54 Z',k[5],k[0],2.5);
  shape(c,'M-17 -62 L-6 -58 L-11 -58 Z M3 -59 L17 -62 L9 -58 Z M-5 -54 L0 -61 L5 -54 L0 -48 Z',k[0]);
  shape(c,'M-3 -55 L0 -59 L3 -55 L0 -51 Z M-4 -76 L0 -81 L4 -76 L0 -73 Z',k[3]);
  if(detail)shape(c,'M-3 -66 L3 -70 L3 -67 Z M-3 -71 L3 -74 L3 -71 Z M-2 -55 L0 -58 L0 -53 Z M-6 -27 L0 -23 L0 -20 Z',k[4]);
}
function stones(c,progress,k,n){
  // 飞起、翻转和下坠共用同一条抛物线。
  for(let i=0;i<n;i++){
    const u=progress,side=i%2?1:-1,span=4*u*(1-u);
    const dx=side*(6+u*(20+i*5)),dy=(i%3-1)*14*u-span*(14+(i*13)%31);
    const s=(.7+(i%3)*.35)*(1-u*.7);
    c.save();c.translate(dx,dy);c.rotate(side*(u*5+i));c.scale(s,s);
    shape(c,'M-5 1 L-1 -6 L4 -2 L3 4 L-2 3 Z',k[0]);
    shape(c,'M-4 0 L-1 -6 L3 -2 L-1 0 Z',i%3?k[2]:k[5]);c.restore();
  }
}
function fall(c,x,y,elapsed,tilt,k,scale,detail,small=false){
  if(elapsed<-.12||elapsed>=.2)return;
  const dropping=unit(-elapsed/.12),age=unit(elapsed/.2),strike=out(age*3);
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.globalAlpha*=unit((.2-elapsed)*11)*unit((.124+elapsed)*32);
  if(elapsed>=0&&!small){
    c.save();c.scale(.4+.6*strike,.45+.55*strike);
    shape(c,'M-3 -8 L-31 -22 L-22 -12 L-46 -15 L-26 -8 L-28 -3 L-7 3 L-21 13 L-35 12 L-27 17 L-39 26 L-12 16 L1 6 L26 20 L18 9 L42 12 L25 6 L27 3 L9 1 L24 -10 L39 -14 L27 -14 L34 -22 Z',k[0]);
    shape(c,'M-29 -17 L-6 -5 L-12 -20 L2 -12 L19 -14 L7 1 L32 10 L13 7 L17 12 L2 5 L-25 15 L-4 2 Z',k[2]);
    shape(c,'M-21 -10 L-4 -4 L-3 -13 L6 -4 L19 -10 L5 1 L21 7 L1 4 L-17 11 L-5 2 Z',k[4]);
    c.restore();
    if(detail)stones(c,age,k,5);
  }
  c.scale(1,1/depth);
  c.translate(tilt*100*dropping*dropping,-dropping*dropping*100+Math.sin(age*7)*4);
  c.rotate(tilt);c.scale(1,1-age*.24);
  if(dropping>0&&detail){
    shape(c,'M-10 -27 L-15 -98 L-8 -88 L-7 -139 L0 -81 L5 -121 L6 -78 L17 -109 L8 -31 Z',k[2]);
    shape(c,'M-12 -41 L-14 -109 L-8 -51 Z M7 -52 L14 -119 L12 -51 Z',k[4]);
  }
  if(small){
    shape(c,'M0 0 L-7 -17 L-6 -48 L-16 -58 L-3 -56 L0 -74 L4 -56 L14 -58 L6 -48 L7 -17 Z',k[1],k[0],2);
    shape(c,'M0 0 L-6 -20 L-5 -50 L0 -43 Z M1 -8 L4 -39 L5 -18 Z',k[3]);
    shape(c,'M-14 -57 L-3 -54 L0 -60 L3 -54 L14 -57 L0 -47 Z',k[5]);
  }else steel(c,k,detail);
  if(elapsed>=0&&!small){
    c.save();c.scale(1,1-age*.85);
    shape(c,'M-33 -26 L-9 -10 L-17 -45 L-3 -14 L4 -5 L12 -36 L10 -13 L32 -26 L14 -4 L26 -7 L9 2 L-15 3 Z',k[3]);
    shape(c,'M-21 -16 L-3 -4 L-10 -32 L2 -8 L16 -15 L10 -6 L26 -11 L6 1 L-5 2 Z',k[4]);c.restore();
    flash(c,2,-7,(1-age)*19,k,.28);
  }
  c.restore();
}
function rain(c,fx,t,calm,detail,k){
  const r=fx.r,s=Math.min(1.28,r/90),time=t*(fx.max||.62);
  c.save();c.scale(r/100,r/100);
  for(let i=0;i<3;i++){
    c.rotate(tau/3);
    shape(c,'M-64 -58 L-34 -78 L-41 -79 L-12 -91 L-18 -99 L1 -92 L11 -97 L6 -90 L32 -86 L25 -84 L64 -62 L23 -78 L-3 -80 L-1 -76 L-9 -82 L-33 -78 Z',k[1],k[0],1.6);
    shape(c,'M-53 -67 L-14 -87 L-8 -85 L-13 -90 L1 -88 L5 -92 L4 -87 L42 -75 L11 -82 L-5 -81 L-18 -84 Z',k[3]);
    if(fx.bond)flash(c,0,-89,7,k);
  }
  c.restore();
  for(let i=0;i<3;i++){
    const since=calm?.065:time-.12-.15*i;
    const a=i*tau/3-2.32,x=r*.43*Math.cos(a),y=r*.38*Math.sin(a);
    if(detail)fall(c,-x*1.46,-y*1.55,since,-.25,k,s*.64,false,true);
    fall(c,x,y,since,.13-i*.13,k,s*(i===2?1.08:.91),detail,calm&&i<2);
  }
}

// 破阵。前摇只显一面压低的刀锋，触地帧瞬间撕开扇面。刃痕在闪光退去以后保留。
function heavy(c,fx,t,detail,k){
  const contact=.11/(fx.max||.36),lead=unit(t/contact),age=unit((t-contact)/(1-contact));
  const reach=fx.r/100,jolt=1-Math.pow(1-age,4);
  c.rotate(fx.angle||0);c.scale(reach,reach);
  if(t<contact){
    c.save();c.rotate(-.75*(1-lead*lead));c.scale(.58+.42*lead,.45+.55*lead);
    shape(c,'M10 0 Q57 -2 83 -34 L69 -32 L98 -53 Q77 -15 55 -8 L70 -8 Q52 -3 10 0 Z',k[1],k[0],1.8);
    shape(c,'M19 0 Q65 -7 94 -48 Q81 -21 60 -11 L66 -12 Q48 -3 19 0 Z',k[3]);
    shape(c,'M24 0 Q63 -8 90 -41 Q69 -10 24 0 Z',k[4]);
    flash(c,89,-39,6+lead*2,k);c.restore();
    return;
  }
  // 刀尖沿斜弧甩出，尾锋稍后才抽离。弧迹与地缝共用命中一刻。
  if(age<.66){
    const swing=out(age*2.2),shrink=unit(1-age*1.48);
    c.save();c.rotate(swing*.72-.47);c.scale(.88+.12*swing,.82+.12*shrink);
    c.globalAlpha*=shrink;
    shape(c,'M53 -81 Q82 -69 92 -44 L89 -62 Q102 -36 100 -13 L105 -26 Q106 36 47 88 Q71 55 72 36 L64 41 Q83 12 76 -13 L83 -5 Q84 -43 53 -81 Z',k[1],k[0],1.7);
    shape(c,'M61 -75 Q95 -49 97 -19 L99 -32 Q102 31 54 79 Q83 37 86 11 L77 19 L89 -7 L86 -2 Q88 -42 61 -75 Z',k[2]);
    shape(c,'M75 -60 Q97 -35 98 -8 Q100 26 66 64 Q96 18 91 4 L93 -15 L90 -12 Q89 -35 75 -60 Z',k[3]);
    shape(c,'M86 -42 Q111 3 73 50 Q97 14 91 -24 L93 -17 Z',k[4]);
    c.restore();
  }
  const shock=out(age*5);
  c.save();c.translate(17,0);c.scale(.94+shock*.06,.42+shock*.58);c.translate(-17,0);
  shape(c,'M12 0 L42 -9 L39 -15 L58 -11 L63 -22 L77 -18 L93 -29 L81 -13 L72 -14 L67 -4 L85 -6 L92 -2 L100 -3 L92 5 L79 3 L70 11 L83 28 L62 17 L52 13 L46 16 L24 4 Z',k[0]);
  shape(c,'M18 0 L46 -6 L43 -10 L60 -7 L65 -19 L63 -6 L84 -4 L97 -2 L72 3 L81 9 L62 6 L68 16 L47 9 L55 5 Z',k[1]);
  shape(c,'M22 0 L55 -4 L53 -8 L62 -4 L93 -2 L60 3 L66 7 L45 3 L49 2 Z',k[2]);
  shape(c,'M36 0 L71 -3 L62 -1 L86 -2 L57 2 Z',k[4]);
  for(const side of [-1,1]){
    c.save();c.scale(1,side);c.rotate(side===1?.05:-.08);
    shape(c,'M28 5 L51 17 L53 24 L73 34 L71 42 L85 48 L67 44 L68 37 L50 28 L31 29 L41 25 L44 20 Z',k[0]);
    shape(c,'M33 7 L48 18 L49 24 L70 36 L69 40 L67 37 L47 26 L36 28 L46 24 L46 19 Z',k[2]);
    c.globalAlpha*=unit((1-age)*1.44);
    c.translate(0,14*jolt);
    shape(c,'M19 5 L53 13 L44 5 L86 17 L74 19 L97 29 L80 24 L86 35 L64 20 L74 40 L61 31 L72 53 Q50 24 19 5 Z',k[1],k[0],1.5);
    shape(c,'M21 5 L61 15 L51 9 L78 16 L69 18 L83 30 L59 18 L66 30 L61 27 L63 36 Z',k[3]);
    shape(c,'M32 8 L68 17 L57 17 L61 24 Z M73 21 L82 27 L79 23 Z',k[4]);c.restore();
  }
  if(detail){
    for(let i=0;i<11;i++){
      const a=(i-5)*.137,dist=47+jolt*(29+(i*47)%24);
      flake(c,dist*Math.cos(a),dist*Math.sin(a),a,Math.max(2,13-11*age),1.8-i%3*.41,i%2?k[4]:k[2]);
    }
    c.save();c.translate(61,4);c.scale(.62,.73);stones(c,age,k,8);c.restore();
  }
  c.restore();
  if(age<.56){
    c.save();c.translate(76,0);c.scale(1-age*.86,1-age*1.63);
    shape(c,'M-39 -1 L-8 -5 L-27 -29 L-4 -11 L1 -42 L6 -9 L21 -20 L11 -2 L25 3 L8 6 L15 22 L4 13 L-3 41 L-6 10 L-25 20 L-9 4 Z',k[3]);
    shape(c,'M-34 0 L-4 -3 L-16 -18 L-1 -6 L2 -26 L5 -3 L14 -8 L9 0 L21 2 L5 4 L8 12 L0 7 L-3 26 L-4 6 L-17 14 L-6 3 Z',k[4]);
    c.restore();
  }
}

const moves=new Set(['bladeWave','bladeRing','bladeRain','bladeBreak']);
export function drawBlades(c,fx,t,calm,detail,royal){
  const id=fx.weaponId;
  if(!(fx.r>0)||!moves.has(id))return false;
  c.save();c.lineJoin=c.lineCap='round';
  const u=calm?.5:unit(t),full=detail&&!calm;
  if(id==='bladeWave')wave(c,fx,unit(t),calm,full,royal?king:tide);
  else if(id==='bladeRing')ring(c,fx,u,full,royal?king:gale);
  else if(id==='bladeRain')rain(c,fx,u,calm,full,royal?king:dusk);
  else heavy(c,fx,u,full,royal?king:forge);
  c.restore();
  return true;
}
