import {usingVoxels} from './voxel-core.js';
import {drawVoxelDoll} from './voxel-doll.js';
// 战斗用 Q 版。独立的脸、耳朵、发束和动作，不使用整备头像的图层。
// 足底到发顶约 49，耳尖约 62，与暮绒等高。判定与刀光仍按世界坐标计算。
import {shape as s, oval as o, bone as line, plate, ink, sky, gold, ivory, unit} from './figure-ink.js';
import {swordMotion,drawRoyalSlash} from './royal-slash.js';
import {drawWhirl,turnBlade} from './royal-whirl-art.js';
import {drawSpirit} from './dragon-spirit.js';

const dark='#25162c',hair='#673746',nut='#995342',shine='#e39763',skin='#ffebce';
const night='#142044',blue='#2762d7',azure='#62ceff',rose='#e92954';
function ear(c){
  s(c,'M-2 3 Q-7 -8 -1 -19 C4 -18 6 -7 3 2 L1 5Z',hair,dark,1.55);
  s(c,'M0 1 Q-3 -6 -1 -14 Q2 -9 1 -1Z','#ff9d95',null);
  s(c,'M-3 -2 Q-5 -10 -1 -18',null,'#ffc499',1);
  s(c,'M-4 -2 L3 -3 L3 0 L-4 1Z',gold,ink,.85);
}
function hairKnot(c){
  // 高马尾在身后卷起，外部轮廓和衣摆保持间隙。
  s(c,'M2 -2 Q-12 -5 -13 10 Q-14 17 -20 18 Q-14 20 -9 16 L-13 22 Q-3 18 -2 8 L1 11 L4 3Z',hair,dark,1.5);
  s(c,'M-2 0 Q-10 0 -12 10 Q-8 4 -5 4 L-7 10 L0 3Z',nut,null);
  s(c,'M-9 5 Q-6 1 -3 2 M-5 11 L-9 16',null,shine,1.27);
  s(c,'M-7 -2 L-4 -6 L3 -2 L2 4 L-5 6 L-4 2Z',night,ink,1.3);
  s(c,'M-5 0 L-2 -3 L0 0 L-2 3Z',sky,gold,.78);
}
function eye(c,x,y,k,active,blink){
  c.save();c.translate(x,y);c.scale(k,Math.abs(k));
  if(blink){s(c,'M-4 0 Q-1 3 3 0',null,dark,1.6);c.restore();return;}
  o(c,0,0,3.95,4.6,'#fffef9');
  o(c,.2,0,3.35,4.4,active?'#ae312d':'#155784',dark,.9);
  s(c,'M-2.8 1 Q0 3.6 3 1 Q2 5 0 4 Q-2 4 -2.8 1Z',active?'#ffb343':'#5bebff',null);
  o(c,.35,-.7,1.88,3.3,'#1b142c');
  o(c,-1.04,-1.77,1.37,1.42,'#fff');
  o(c,1.17,2.24,.74,.74,ivory);
  s(c,'M-5 -5 L-3 -4.3 Q0 -6 4 -3 L4 -1 Q1 -3 -2 -2.8 L-4 0 L-6 -2 L-4 -2Z',dark,null);
  c.restore();
}
function face(c,active,blink){
  // 大额头、小下巴和低位眼线是战斗形象的独立比例。
  s(c,'M-17 4 C-22 -13 -8 -18 1 -16 Q19 -16 17 3 L19 10 L14 8 L14 14 L8 11 L-3 12 L-12 14 L-11 10 L-17 13Z',hair,dark,1.8);
  s(c,'M-12 -3 Q0 -12 14 -4 L15 4 Q15 13 4 13 Q-7 14 -12 7Z',skin,dark,1.24);
  o(c,-8,8,2.7,1.12,'#ffa49a');o(c,12.3,7.7,1.7,1,'#ffab96');
  eye(c,-3.45,3.05,1.14,active,blink);
  eye(c,9,2.96,-.97,active,blink);
  s(c,active?'M2 9 L4 8.5':'M2 8.6 Q3 9.6 5 8.4',null,'#863b4c',.92);
  s(c,'M-15 9 Q-23 -3 -14 -12 Q-6 -19 5 -15 Q18 -14 18 1 L12 -4 L13 0 L8 -4 L6 1 L4 -7 Q1 -2 -6 -2 L-4 -6 L-10 1 L-11 10 L-15 5Z',nut,dark,1.24);
  s(c,'M-17 -3 Q-13 -12 -4 -14 Q-13 -8 -12 -1 L-7 -6 L-14 4Z M-5 -3 L3 -12 L2 -8 L0 -5Z M8 -12 L15 -6 L12 -6 L16 -2 L9 -6Z',hair,null);
  s(c,'M-12 -9 L-7 -13 L-8 -10 L-3 -13 L-6 -9 L-9 -8Z M0 -11 L5 -13 L4 -10 L2 -11 L0 -8Z M10 -10 L14 -7 L12 -7Z',shine,null);
  s(c,'M-15 -10 Q-10 -16 1 -16 M5 -15 Q13 -14 16 -7',null,'#ffc597',.96);
  s(c,'M-14 -5 L-10 -9 M-15 -7 L-12 -5',null,gold,1.26);
  s(c,'M-17 1 L-14 4 L-16 8 L-19 4Z',azure,night,1);
}
function coat(c){
  s(c,'M-9 -10 L7 -10 L10 -4 L10 2 L14 7 L2 9 L-11 7 L-15 9 L-10 1Z',night,ink,1.8);
  s(c,'M-8 0 L-3 1 L-6 6 L0 7 L3 3 L5 7 L10 5 L7 0 L11 4 L13 7 L2 9 L-11 7Z',blue,null);
  s(c,'M-13 -7 L-6 -11 L3 -6 L9 -10 L10 -5 L3 0 L-4 -2Z','#214c86',ink,1.15);
  s(c,'M-11 -8 L3 -3 L9 -7 M-8 6 L-2 7',null,azure,1.6);
  s(c,'M-8 0 L9 -2 L8 1 L-8 3Z',dark,ink,.8);
  s(c,'M0 -4 L2 -7 L5 -4 L3 -1Z',sky,gold,1);
  s(c,'M-5 0 L-1 0 L-2 3 L-6 3Z','#c4deff',ink,.8);
}
function hem(c){
  s(c,'M0 -3 Q-11 3 -21 -3 L-16 5 L-20 5 Q-13 12 -1 7 L5 2Z','#172c67',ink,1.55);
  s(c,'M1 -1 Q-6 6 -18 0 L-13 5 L-16 5 Q-7 9 2 3Z',blue,null);
  s(c,'M-19 -1 Q-11 4 -2 0',null,sky,1.3);
}
function stepBoot(c,side,walk,m){
  const f=side>0,d=walk*side;
  c.save();c.translate(4.6*side+5.6*d+(f?m.lead:-m.force*1.3),-3.6-Math.max(0,-d)*4-(f?m.lift:0));
  c.rotate(-d*.32);
  s(c,'M-3 -9 L3 -9 L3 -2 L6 0 L5 3 L-4 3Z',night,ink,1.72);
  s(c,'M-3 -5 L3 -6 L4 -3 L-2 -2Z',f?blue:'#394786',null);
  s(c,'M-2 1 L4 1',null,azure,1.1);c.restore();
}
function hand(c,x,y){
  c.save();c.translate(x,y);
  s(c,'M-4 -2 L-1 -5 L4 -3 L4 1 L1 4 L-4 2Z','#4b223d',ink,1.33);
  s(c,'M-3 -2 L1 -3 L3 0 L-1 0Z',rose,null);
  c.restore();
}
function sword(c,x,y,tx,ty,active){
  const len=Math.hypot(tx-x,ty-y);
  c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x));
  line(c,-7,0,4,0,4.6,ink);line(c,-6,0,3,0,1.65,rose);
  c.scale(Math.max(.01,len/32),1);
  s(c,'M3 -3 L12 -4 L10 -2.3 L26 -2.5 L33 -4 L28 1 L12 2.8 L6 4Z','#070b21',ink,1.54);
  s(c,'M5 2 L12 -.7 L11 1 L29 -1.8 L25 .6 L11 2.5Z',active?'#ff2741':'#3276ff',null);
  s(c,'M8 3 L22 1.5 L30 -1',null,active?'#ffad74':'#98e6ff',1.14);
  s(c,'M4 -7 L10 -1 L5 7 L4 1Z','#70203a',ink,1.15);
  s(c,'M5 -5 L8 -1 L6 3',null,'#ff5161',1.5);
  c.restore();hand(c,x,y);
}
function flame(c){
  s(c,'M-5 0 Q-16 -8 -11 -23 L-7 -16 C-10 -30 4 -33 1 -49 Q11 -42 7 -26 L12 -30 Q15 -8 5 0Z','#b30d38','#ff3650',1.7);
  s(c,'M-5 -1 Q-10 -12 -6 -21 L-3 -16 Q-4 -25 4 -36 L3 -22 L8 -26 L6 -12 L9 -15 L3 -2Z','#ff4342',null);
  s(c,'M-3 -1 L-6 -12 L-3 -9 L3 -21 L1 -12 L4 -14 L2 -3Z','#ff9950',null);
  s(c,'M-1 -3 L-1 -8 L2 -11 L1 -5Z','#fff0ad',null);
}
function fire(c,x,y,angle,width,height){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(width,height);
  plate(c,'flame',-16,-52,33,55,flame);c.restore();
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


function burning(c,t,calm,detail){
  c.save();c.globalAlpha*=calm?.52:.95;
  for(const side of [-1,1]){
    const h=calm?0:Math.sin(8*t+side);
    fire(c,22*side,1,side*(.27+h*.055),.78,.98+h*.13);
    fire(c,39*side,-20,side*.16,.93,1.35-h*.16);
    fire(c,34*side,-52,side*.23,.6,1.12+h*.14);
  }
  if(!calm)for(let i=0,n=detail?19:8;i<n;i++){
    const u=(t*(.88+i%4*.14)+i*.468)%1,d=i%2?1:-1;
    const x=d*(14+(i*19%27)+6*Math.sin(u*7+i)),y=-u*(93+i%5*12);
    c.save();c.translate(x,y);c.rotate(d*Math.sin(u*5)*.6);
    const w=(1-u)*2.8+.4;
    c.fillStyle=i%3?'#ff2f46':'#ff9a49';c.fillRect(-w*.5,-2*w,w*1.5,w*2.8);
    c.fillStyle='#ffda87';c.fillRect(0,-w,w*.64,w);c.restore();
  }
  c.restore();
}


function sleeve(c,sx,sy,ex,ey,x,y){
  line(c,sx,sy,ex,ey,8.2,ink);line(c,ex,ey,x,y,7.8,ink);
  line(c,sx,sy,ex,ey,5.1,blue);line(c,ex,ey,x,y,4.8,night);
  o(c,ex,ey,2.8,2.6,night,azure,.97);
}
export function drawDoll(view,p,x,y,t,defeat=0){
  const c=view.ctx,z=view.zoom,calm=!!view.motion?.matches,time=calm?0:t;
  const m=swordMotion(defeat?{...p,swordPose:null}:p,t,calm);
  const active=p.trueUntil>t,detail=(view.fxDensity??1)>.62;
  const age=active?Math.max(0,15-(p.trueUntil-t)):0,spirit=p.spiritFacing??m.face;
  const rings=!defeat&&p.whirlArcs;
  if(rings?.length){
    for(const fx of rings)drawWhirl(view,fx,x,y,(t-fx.start)/fx.life);
    const last=rings[rings.length-1];
    turnBlade(m,last,(t-last.start)/last.life);
  }
  const walk=p.moving&&!calm&&!defeat?Math.sin(time*15):0;
  const dash=p.dash&&!calm?Math.sin(Math.PI*unit(p.dash/.21)):0;
  const breath=.54*Math.sin(time*3.8);
  const bob=m.dip-Math.abs(walk)*2.2-dash*2.4,shift=m.shiftX+dash*2.8;
  const wind=.10*walk+.49*dash+.29*m.force-.17*m.wind;
  c.save();c.translate(x,y);c.scale(z,z);c.lineCap=c.lineJoin='round';
  o(c,0,0,19,5.3,'#050c24a8');
  o(c,0,0,25.5,9,null,active?'#ff526a':'#99eeffb9',active?2:1.34);
  if(active){
    c.save();c.scale(.56,.56);
    drawSpirit(c,time,age,calm,detail,spirit);
    burning(c,time,calm,detail);c.restore();
  }
  if(m.active)drawRoyalSlash(view,m,active);
  c.scale(m.face,1);
  if(defeat){c.globalAlpha*=1-defeat*.83;c.rotate(-defeat*.74);}
  const blink=!!defeat||!!p.hurt&&p.hurt>.21||(!calm&&!m.active&&time%4.3>4.18);
  if(!usingVoxels()||!drawVoxelDoll(c,m,{active,blink,walk,dash,bob,shift,wind,breath},t,!detail)){
    const hx=shift-.6,hy=-34+bob+breath;
    const tilt=m.tilt+dash*.15;
    c.save();c.translate(hx-10,hy-6);c.rotate(.05+wind+breath*.068);
    plate(c,'chibiTail',-23,-8,30,34,hairKnot);c.restore();
    c.save();c.translate(shift-5,-17+bob);c.rotate(-.1+wind+breath*.09);
    plate(c,'chibiHem',-24,-6,34,20,hem);c.restore();
    stepBoot(c,-1,walk,m);stepBoot(c,1,walk,m);
    sleeve(c,shift-6,-19+bob,shift-10,-15+bob,m.offX,m.offY);hand(c,m.offX,m.offY);
    c.save();c.translate(shift*.74,-13+bob);c.rotate(tilt*.77);
    plate(c,'chibiCoat',-18,-14,36,27,coat);c.restore();
    c.save();c.translate(hx,hy);c.rotate(.42*tilt+.035*walk-.07*m.wind);
    for(const i of [-1,1]){
      c.save();c.translate(i*8,-10);
      c.rotate(i*(i===1?.46:.31)-wind*.71+.056*breath*i);
      plate(c,'chibiEar',-7,-22,15,30,ear);c.restore();
    }
    plate(c,blink?'chibiBlink':active?'chibiRoyal':'chibiNormal',-22,-21,44,39,ctx=>face(ctx,active,blink));
    c.restore();
    // 剑柄与剑身在抬手时从头后掠过，下压后转到身前，避免劈到自己的眼睛。
    sleeve(c,7+shift,-19+bob,m.elbowX,m.elbowY,m.gripX,m.gripY);
    const tx=m.tipX*m.face,ty=m.tipY;
    if(ty<hy+13&&(m.active||rings?.length)){
      c.save();c.beginPath();c.rect(-100,-100,200,200);
      c.moveTo(hx+13,hy+2);c.ellipse(hx,hy+2,13,10,0,0,Math.PI*2);c.clip('evenodd');
      sword(c,m.gripX,m.gripY,tx,ty,active);c.restore();
    }else sword(c,m.gripX,m.gripY,tx,ty,active);
  }
  if(active){c.scale(.57,.53);emberFeet(c,time,calm);}
  c.restore();
  if(active&&age<1.04){
    c.save();c.translate(x,y);c.scale(z*.56,z*.56);
    drawSpirit(c,time,age,calm,detail,spirit,true);c.restore();
  }
  if(rings?.length)for(const fx of rings)drawWhirl(view,fx,x,y,(t-fx.start)/fx.life,true);
  return true;
}
