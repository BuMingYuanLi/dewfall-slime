// 剑式共用手绘切面。传入的坐标原点是施法帧选定的敌人，外层已缩放并做场地投影。
const depth=.71,unit=x=>Math.max(0,Math.min(1,x)),out=x=>1-(1-unit(x))**3;
const violet=['#07091e','#191553','#374dfa','#739eff','#eff9ff','#8ef1ff'];
const blood=['#050f26','#0d296b','#1853cb','#2d9dff','#edfaff','#81f3ff'];
const shadow=['#040819','#141a61','#203ee3','#739fff','#efffff','#72dfff'];
const jade=['#020823','#101b66','#2269e7','#4fbeff','#f4ffff','#d7f8ff'];
const crown=['#24091e','#90022a','#f71432','#ff6e54','#fff8ee','#66d3ff'];

function finish(c,color,ink,width=2){
  c.closePath();c.fillStyle=color;c.fill();
  if(ink){c.strokeStyle=ink;c.lineWidth=width;c.stroke();}
}
function form(c,points,color,ink,width){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  finish(c,color,ink,width);
}
function gleam(c,x,y,r,color){
  c.beginPath();c.moveTo(x-r*1.35,y);c.lineTo(x-.24*r,y-.19*r);
  c.lineTo(x+.08*r,y-r*1.57);c.lineTo(x+.21*r,y-r*.2);
  c.lineTo(x+r*1.34,y);c.lineTo(x+r*.22,y+r*.18);
  c.lineTo(x-r*.09,y+r*1.51);c.lineTo(x-r*.2,y+r*.18);finish(c,color);
}

// 封锋外侧四枚反刃的最外缘对应减攻判定半径。中间留白，以免遮住敌人的动作。
function fang(c,p,detail){
  c.beginPath();c.moveTo(80,-17);c.quadraticCurveTo(85,22,49,63);
  c.lineTo(58,39);c.lineTo(50,42);c.lineTo(67,15);c.lineTo(63,8);
  c.lineTo(69,-11);c.lineTo(74,4);finish(c,detail?p[1]:p[2],p[0],2.4);
  if(!detail)return;
  c.beginPath();c.moveTo(79,-8);c.quadraticCurveTo(80,23,56,53);
  c.lineTo(66,29);c.lineTo(60,32);c.lineTo(72,12);c.lineTo(73,19);finish(c,p[3]);
  form(c,[65,10,69,-5,72,10,68,18],p[5]);
}
function sword(c,p,detail){
  // 刀背、血槽、刃线和带护指的金属剑格。
  form(c,[0,-57,7,-39,5,21,3,30,-4,30,-6,22,-6,-37],p[1],p[0],2.7);
  form(c,[0,-55,5,-38,3,23,-1,27,-3,-28],p[3]);
  form(c,[0,-55,2,-38,0,13,-4,23,-5,-35],p[4]);
  if(detail)form(c,[-1,-32,2,-24,1,12,-1,20],p[2]);
  form(c,[-3,29,4,29,3,45,0,50,-4,45],p[2],p[0],2.6);
  form(c,[-16,19,-6,24,0,20,5,24,16,19,13,28,5,31,0,35,-5,31,-13,28],p[5],p[0],2.4);
  if(detail)form(c,[-5,27,0,22,5,27,0,32],p[2],p[0],1.5);
  if(detail){
    form(c,[-3,35,3,32,3,36,-3,39,-3,42,3,39,3,43,-3,46],p[5]);
    form(c,[-13,22,-6,26,-11,26],p[4]);
    gleam(c,0,27,2.7,p[4]);
  }
}
function lockHalf(c,p,detail){
  form(c,[1,-16,13,-12,16,-2,13,10,2,17,5,5,0,1,5,-5],p[5],p[0],2.2);
  if(!detail)return;
  form(c,[5,-11,11,-9,13,-2,10,7,5,11,8,5,4,1,8,-5],p[1]);
  form(c,[8,-6,11,-2,9,4,6,0],p[3]);
}
function seal(c,fx,u,p,detail){
  const breakage=unit((u-.37)/.59),fly=out(breakage);
  const size=fx.r/82;
  c.save();c.scale(size,size);
  for(let i=0;i<4;i++){
    c.save();c.rotate(i*Math.PI/2-.35+u*.19);fang(c,p,detail);c.restore();
  }
  c.restore();
  // 剑体朝向屏幕，锁片先扣合，再沿裂口向两侧飞散。
  const k=Math.min(1.22,size)*(fx.bond?1.12:1);
  c.translate(0,-20);c.scale(k,k/depth);
  for(let i=-1;i<=1;i+=2){
    c.save();c.scale(i,1);c.translate((1-out(u*6))*8+fly*9,fly*8);
    c.rotate(.66+.17*out(u*6)-fly*.22);sword(c,p,detail);c.restore();
  }
  for(let i=-1;i<=1;i+=2){
    c.save();c.scale(i,1);c.translate(4*(1-out(u*6))+fly*29,breakage*breakage*13-fly*6);
    c.rotate(fly*.86);lockHalf(c,p,detail);c.restore();
  }
  if(detail&&breakage>0){
    for(let i=0;i<6;i++){
      const a=i*2.4,d=13+fly*(27+i*3);
      c.save();c.rotate(a);c.translate(d,0);c.rotate(i+fly);
      form(c,[-6,-1,0,-4,5,0,-2,3],i%2?p[3]:p[5],p[0],1.6);c.restore();
    }
  }
  gleam(c,0,0,4+13*unit(1-5*Math.abs(u-.38)),p[4]);
}

// 羽尖朝向回流方向，两侧有破开的羽枝与浅色中脊。飞行时只保留短尾迹。
function feather(c,p,detail){
  c.beginPath();c.moveTo(-24,-3);
  c.quadraticCurveTo(-12,-15,4,-7);c.lineTo(2,-10);
  c.quadraticCurveTo(14,-6,20,0);c.quadraticCurveTo(3,13,-11,8);
  c.lineTo(-5,5);c.lineTo(-18,6);c.lineTo(-12,2);
  c.lineTo(-27,4);c.lineTo(-17,0);finish(c,p[2],p[0],2.5);
  c.beginPath();c.moveTo(-21,-3);c.quadraticCurveTo(-6,-13,16,-1);
  c.lineTo(-6,-3);c.lineTo(-2,-6);finish(c,p[3]);
  c.beginPath();c.moveTo(-15,3);c.quadraticCurveTo(3,-4,21,0);
  c.quadraticCurveTo(4,0,-15,3);finish(c,p[4]);
  form(c,[-3,5,11,2,2,7,-5,7],p[1]);
  if(detail){
    form(c,[4,-4,11,0,4,4,-2,0],p[5],p[1],1.4);
    gleam(c,4,0,3.6,p[4]);
  }
}
function siphon(c,fx,u,p,detail,calm){
  const dx=fx.fromX-fx.x,dy=(fx.fromY-fx.y)*depth;
  const hasSource=Number.isFinite(dx)&&Number.isFinite(dy);
  const angle=hasSource?Math.atan2(dy,dx):0;
  const length=hasSource?Math.hypot(dx,dy):0;
  const radius=fx.r/42;
  c.scale(1,1/depth);
  c.translate(0,-17);
  // 敌人处的裂羽与受击同步，随后只沿施法时记录的两端移动。
  if(u<.8){
    c.save();c.rotate(angle);c.scale(radius,radius);c.globalAlpha*=unit((.8-u)*2.4);
    for(let i=-1;i<=1;i+=2){
      c.save();c.scale(1,i);c.translate(-8+13*out(u*2.3),23-6*out(u*2.3));
      c.rotate(-.51);feather(c,p,false);c.restore();
    }
    c.restore();
  }
  if(!hasSource)return;
  c.save();c.rotate(angle);
  const n=detail?(fx.bond?4:3):1;
  for(let i=0;i<n;i++){
    const v=unit((u-i*.067)/.72);
    if(v===1||v===0&&i)continue;
    const f=v*v*(2-v),apex=(i%2?1:-1)*Math.min(23+i*5,length*.31);
    const px=length*f,py=4*f*(1-f)*apex;
    c.save();c.translate(px,py);c.rotate(Math.atan2(4*(1-2*f)*apex,length||1));
    const s=(i?.69:1.09)*(1-.35*f);
    c.scale(s,s);
    if(detail&&length>72){
      const tail=12+26*Math.sin(v*Math.PI);
      form(c,[-10,-2,-23-tail,-6,-33,-1,-39,3],p[2],p[0],1.6);
      form(c,[-14,4,-23-tail*.69,9,-26,4],p[5]);
    }
    feather(c,p,detail);c.restore();
  }
  c.restore();
  if(u<.54&&!calm)return;
  // 收势时一双羽翼向玩家身侧扬起，保留脸部与脚下的可见区域。
  const rise=calm?.8:out((u-.54)/.31);
  c.translate(dx,dy+6);c.scale(.58+.38*rise,.58+.38*rise);
  for(let i=-1;i<=1;i+=2){
    c.save();c.scale(i,1);c.translate(26,-9*rise);c.rotate(2.74-rise*.13);
    feather(c,p,detail);c.restore();
  }
  gleam(c,0,0,6+3*rise,p[5]);
}

// 追影的残像以长耳、发梢与飘带剪影呈现，只作短促随斩，不移动玩家。
function shade(c,p){
  c.beginPath();c.moveTo(-33,6);
  c.quadraticCurveTo(-14,3,-11,-6);c.lineTo(-16,-4);
  c.lineTo(-9,-14);c.quadraticCurveTo(-31,-33,-25,-35);
  c.quadraticCurveTo(-15,-35,-4,-18);
  c.quadraticCurveTo(-13,-42,-5,-40);
  c.quadraticCurveTo(1,-37,1,-19);
  c.quadraticCurveTo(11,-17,14,-7);c.lineTo(9,-9);c.lineTo(11,-3);
  c.lineTo(6,0);c.lineTo(12,10);c.lineTo(-3,7);
  c.lineTo(-19,15);c.lineTo(-12,6);finish(c,p[1],p[0],2.3);
  form(c,[-22,-31,-14,-27,-7,-17],p[2]);
  form(c,[-4,-18,-5,-34,-1,-28],p[3]);
  form(c,[-2,-9,8,-7,3,-5],p[4]);
  c.beginPath();c.moveTo(7,-2);c.quadraticCurveTo(-12,2,-39,-10);
  c.lineTo(-27,0);c.lineTo(-41,-2);c.quadraticCurveTo(-8,8,7,1);finish(c,p[2]);
}
function cleave(c,age,p,detail,second){
  if(age>=1)return;
  const flight=out(age*1.37),fall=age*age;
  c.save();c.globalAlpha*=unit((1-age)*2.4);
  c.rotate(second?.75:-.62);
  if(second)c.scale(1,-1);
  if(detail){
    c.save();c.translate(17+flight*32,4);c.rotate(.43);c.scale(.81,.81);
    c.globalAlpha*=.86-.44*flight;shade(c,p);c.restore();
  }
  c.translate(-4+flight*8,fall*7);
  // 前刃穿过目标，背面由两层断开的色块组成。刃口在接触帧最宽。
  c.scale(1,.98-.56*flight+.32*unit(1-age*6));
  c.beginPath();c.moveTo(-66,15);
  c.quadraticCurveTo(-29,-8,13,-11);c.lineTo(6,-16);c.lineTo(36,-10);
  c.lineTo(29,-14);c.quadraticCurveTo(51,-14,68,-9);
  c.quadraticCurveTo(11,-8,-32,15);
  c.lineTo(-25,8);c.lineTo(-50,16);c.lineTo(-40,9);finish(c,p[1],p[0],2.8);
  c.beginPath();c.moveTo(-58,12);c.quadraticCurveTo(-7,-11,57,-10);
  c.quadraticCurveTo(9,-8,-25,7);c.lineTo(-16,0);finish(c,p[2]);
  c.beginPath();c.moveTo(-46,9);c.quadraticCurveTo(3,-10,63,-9);
  c.quadraticCurveTo(13,-5,-46,9);finish(c,p[4]);
  if(detail){
    const d=5+13*flight;
    form(c,[-45,-d,-21,-d-8,10,-d-11,-15,-d-4],p[3],p[0],1.5);
    form(c,[-15,d,18,d-12,7,d-5,25,d-7],p[5]);
    form(c,[29,-6,47,-d,61,-d-4,52,-d+1],p[2]);
  }
  c.restore();
  gleam(c,0,-3,15*unit(1-age*2.4),p[4]);
}

export function drawSigil(c,fx,t,calm,detail,royal){
  const id=fx.weaponId;
  if(!(fx.r>0)||(id!=='bladeWeak'&&id!=='bladeDrain'&&id!=='bladeEcho'))return false;
  const u=calm?.42:unit(t),fine=detail&&!calm;
  c.save();c.lineJoin=c.lineCap='round';
  if(id==='bladeWeak')seal(c,fx,u,royal?crown:violet,fine);
  else if(id==='bladeDrain')siphon(c,fx,u,royal?crown:blood,fine,calm);
  else{
    c.translate(0,-16);c.rotate(fx.angle||0);c.scale(fx.r/46,fx.r/46);
    const elapsed=u*(fx.max||.32);
    cleave(c,calm?.23:unit(elapsed/(fx.bond?.23:.32)),royal?crown:shadow,fine,false);
    // 常规追影只有一击。羁绊追击与战斗逻辑的 160 毫秒延迟一致。
    if(fx.bond&&(calm||elapsed>=.16)){
      cleave(c,calm?.23:unit((elapsed-.16)/.16),royal?crown:jade,fine,true);
    }
  }
  c.restore();
  return true;
}
