import {spells} from '../data/spell-art.js';

const tau=Math.PI*2,cream='#fffbd1';
const kinds={
  ring:'sprout',grove:'sprout',mine:'smoke',comet:'smoke',supernova:'smoke',fox:'fire',sun:'fire',
  frost:'ice',winter:'ice',chill:'ice',glacier:'ice',shard:'ice',
  vortex:'wind',cyclone:'wind',scythe:'blade',reaper:'blade',crescent:'blade',
  thorn:'petal',rose:'petal',petal:'petal',drake:'petal',faerie:'petal',snare:'petal',cocoon:'petal',
  spark:'fork',tuning:'fork',relay:'fork',storm:'fork',prism:'prism',obelisk:'prism',
  gong:'wave',hail:'wave',chime:'wave',echo:'wave',spring:'splash',bolt:'splash',
  moth:'feather',flock:'feather',finch:'feather',owl:'star',stars:'star',beacon:'star'
};
// 轮廓墨色与背光色分开。亮色来自技能数据，融合时保留两个原始图案。
const dyes={
  sprout:['#173338','#198551'],smoke:['#431b38','#da4933'],fire:['#461934','#dc3140'],
  ice:['#212052','#3e72da'],wind:['#173654','#158973'],blade:['#38204f','#9d3983'],
  petal:['#491b47','#c53472'],fork:['#29205b','#7251d1'],prism:['#332356','#ab54d1'],
  wave:['#102e59','#2460bb'],splash:['#123453','#247eba'],feather:['#462340','#c56132'],
  star:['#371950','#7c4cad']
};

// 以伤害半径为 100。外缘的墨线断开，中央留空，首领的危险地块仍在上方绘制。
function contour(c,r,angle,tone,ink,pen,n){
  c.save();c.rotate(angle);
  const arc=tau/n;
  c.beginPath();
  for(let i=0;i<n;i++){
    const a=i*arc,b=a+arc*(i%2?.83:.66);
    c.moveTo(r*Math.cos(a),r*Math.sin(a));c.arc(0,0,r,a,b);
    c.arc(0,0,r-(i%2?3:6),b-.05,a+.18,true);c.closePath();
  }
  c.fillStyle=tone;c.strokeStyle=ink;c.lineWidth=pen;c.stroke();c.fill();c.restore();
}

// 每片笔触由一个暗面、一个亮面和短高光构成，沿局部 X 轴向外展开。
function mark(c,kind,back,tone,ink,pen,shine,odd){
  c.fillStyle=back;c.strokeStyle=ink;c.lineWidth=pen*1.6;c.beginPath();
  switch(kind){
    case 'smoke':
      c.moveTo(-32,5);c.quadraticCurveTo(-29,-16,-15,-12);
      c.bezierCurveTo(-8,-29,15,-21,13,-6);
      c.bezierCurveTo(28,1,11,22,-2,14);c.quadraticCurveTo(-14,23,-32,5);break;
    case 'fire':
      c.moveTo(-37,4);c.quadraticCurveTo(-20,-22,-2,-14);c.lineTo(-7,-8);
      c.quadraticCurveTo(7,-14,21,-4);c.quadraticCurveTo(7,-2,6,9);
      c.quadraticCurveTo(-2,24,-37,4);break;
    case 'ice':case 'prism':
      c.moveTo(-34,0);c.lineTo(-10,-11);c.lineTo(19,odd?5:-4);
      c.lineTo(-5,10);c.lineTo(-21,8);break;
    case 'petal':
      c.moveTo(-37,0);c.bezierCurveTo(-22,-12,5,-29,15,-8);
      c.lineTo(8,-2);c.lineTo(16,3);c.bezierCurveTo(10,22,-20,17,-37,0);break;
    case 'sprout':
      c.moveTo(-29,1);c.quadraticCurveTo(-12,-20,19,-9);
      c.lineTo(10,-3);c.lineTo(14,-2);c.quadraticCurveTo(1,23,-29,1);break;
    case 'fork':
      c.moveTo(-48,1);c.lineTo(-12,-15);c.lineTo(-14,-4);c.lineTo(20,-8);
      c.lineTo(-8,12);c.lineTo(-6,3);c.lineTo(-26,12);break;
    case 'feather':
      c.moveTo(-36,2);c.quadraticCurveTo(-8,-22,20,-10);
      c.lineTo(6,0);c.lineTo(10,2);c.lineTo(-6,7);c.lineTo(-4,11);c.quadraticCurveTo(-24,13,-36,2);break;
    case 'star':
      c.moveTo(-32,0);c.lineTo(-6,-5);c.lineTo(0,-17);c.lineTo(4,-5);
      c.lineTo(19,0);c.lineTo(4,5);c.lineTo(0,17);c.lineTo(-6,4);break;
    default:
      c.moveTo(-30,2);c.quadraticCurveTo(-6,-4,4,-11);
      c.bezierCurveTo(20,-17,25,4,12,8);
      c.quadraticCurveTo(7,0,2,9);c.quadraticCurveTo(-5,14,-30,2);
  }
  c.closePath();c.stroke();c.fill();
  c.fillStyle=tone;c.beginPath();
  if(kind==='smoke'||kind==='fire'){
    c.moveTo(-24,0);c.quadraticCurveTo(-18,-12,-9,-8);
    c.bezierCurveTo(-3,-21,13,-12,7,-4);c.lineTo(10,2);c.quadraticCurveTo(-3,12,-24,0);
  }else if(kind==='ice'||kind==='prism'||kind==='fork'){
    c.moveTo(-25,0);c.lineTo(-10,-8);c.lineTo(-7,-1);c.lineTo(15,odd&&kind!=='fork'?4:-4);
    c.lineTo(-5,6);c.lineTo(-9,1);
  }else if(kind==='star'){
    c.moveTo(-24,0);c.lineTo(-4,-3);c.lineTo(0,-12);c.lineTo(2,-2);
    c.lineTo(13,0);c.lineTo(0,6);c.lineTo(-3,2);
  }else{
    c.moveTo(-25,1);c.quadraticCurveTo(-8,-13,11,-7);
    c.quadraticCurveTo(5,-4,-5,3);c.lineTo(-10,1);c.lineTo(-8,5);
  }
  c.closePath();c.fill();
  if(!shine)return;
  c.beginPath();c.moveTo(-18,-2);c.lineTo(-7,-6);c.lineTo(-10,-2);c.lineTo(-3,-1);
  c.lineTo(-15,1);c.closePath();c.fillStyle=cream;c.fill();
}

// 斩击拖出长短不一的弯月，风眼则将叶刃折向中心。
function sweep(c,n,kind,angle,pen,ink,back,tone,detail){
  const gust=kind==='wind',blade=kind==='blade';
  const span=tau/n;
  c.save();c.rotate(angle);
  for(let i=0;i<n;i++){
    const r=96-i%2*7,end=span*(blade?.84:.91);
    c.beginPath();c.moveTo(r,0);c.arc(0,0,r,0,end);
    if(gust)c.quadraticCurveTo(-24,41,12,10);
    else c.lineTo((r-6)*Math.cos(end-.09),(r-6)*Math.sin(end-.09));
    c.arc(0,0,r-(blade?20:15),end-.22,.16,true);c.closePath();
    c.lineWidth=pen*1.7;c.strokeStyle=ink;c.fillStyle=back;c.stroke();c.fill();
    c.beginPath();c.arc(0,0,r-1,.035,end-.08);
    c.arc(0,0,r-9,end*.68,.15,true);c.closePath();c.fillStyle=tone;c.fill();
    if(detail){
      c.beginPath();c.arc(0,0,r-2,.1,end*.45);c.strokeStyle=cream;c.lineWidth=2.3;c.stroke();
    }
    c.rotate(span);
  }
  c.restore();
}

export function drawBurst(view,fx,asset,x,y,t){
  if(fx.bossType||!(fx.r>50||fx.weaponId==='winter'&&fx.r>42))return false;
  const id=fx.weaponId,layers=spells[id];
  if(!layers)return false;
  const r=fx.r*view.zoom;
  if(!(r>0))return false;
  const calm=!!view.motion?.matches,q=view.fxDensity??1;
  const c=view.ctx,kind=kinds[id]||'star',[ink,back]=dyes[kind];
  const tone=layers[0][1],alt=layers[1]?.[1]||tone;
  const u=calm?.37:Math.min(1,Math.max(0,t));
  const dense=q<.49,detail=!calm&&q>.66&&r>32;
  const snap=1-(1-Math.min(1,u*3.6))**3,late=Math.max(0,(u-.32)/.68);
  const freeze=kind==='ice'||kind==='prism',wind=kind==='wind';
  const arc=wind||kind==='blade'||kind==='wave';
  const pen=Math.max(1.65,Math.min(5.6,190/r));
  const n=dense?4:detail?8:6;
  const offset=(fx.angle||0)+((fx.x||0)*.031+(fx.y||0)*.013)%tau;
  const phase=offset+(kind==='blade'?u*2.7:wind?-u*2.3:freeze?0:u*.38);
  const fade=Math.min(1,Math.max(0,(1-t)*1.84));
  const alpha=c.globalAlpha*fade*(calm?.54:.46+.4*q);
  c.save();c.translate(x,y);c.scale(r*.01,r*.0071);
  c.globalAlpha=alpha;c.lineJoin='round';c.lineCap='round';
  // 快速抵达边界，之后只让碎片消散，避免虚报伤害范围。
  contour(c,83+14*snap,offset+.16,alt,ink,pen,dense?4:7);
  if(!dense){
    c.save();
    const size=.58+.42*snap;
    c.scale(size,size);
    if(arc){
      if(kind==='wave')contour(c,36+u*44,-phase,cream,back,pen,4);
      sweep(c,kind==='blade'?2:wind?4:3,kind,phase,pen,ink,back,tone,detail);
    }else{
      const reach=kind==='smoke'?61+late*20:freeze?78:70+late*11;
      const scale=(1-.68*late)*(freeze?1.08:1);
      c.rotate(phase);
      for(let i=0;i<n;i++){
        const odd=i%2;
        c.save();c.translate(reach-odd*9,0);c.scale(scale,scale);
        if(kind==='petal'||kind==='feather'||kind==='sprout')c.rotate(odd?.4:.16);
        mark(c,kind,back,odd?alt:tone,ink,pen,detail,odd);
        c.restore();c.rotate(tau/n);
      }
    }
    c.restore();
  }
  if(detail){
    // 双尖短排线从冲击中心甩出，后段收成飞沫。合并为一条路径。
    const d=23+62*u,len=(1-u)*22;
    c.save();c.rotate(phase+.28);c.beginPath();
    for(let i=0;i<7;i++){
      c.moveTo(d-len,0);c.lineTo(d+3,-3);c.lineTo(d+9,0);c.lineTo(d-2,3);c.closePath();
      c.rotate(tau/7);
    }
    c.strokeStyle=ink;c.lineWidth=pen;c.fillStyle=cream;c.stroke();c.fill();c.restore();
  }
  // 纹章每层只采样一次。融合的两种纹章并排，绝不进入第二轮粒子绘制。
  const size=(dense?80:63)*(1-.28*late);
  for(let i=0;i<layers.length;i++){
    const img=asset('fxInk_'+layers[i][0]);
    if(!img?.naturalWidth)continue;
    const dx=layers.length>1?(i?1:-1)*22:0;
    c.drawImage(img,dx-size*.5,-size*.56,size,size*1.12);
  }
  c.restore();
  return true;
}
