// 魔王兔的衣装和人体关节。人物朝右，左右镜像只作用在角色局部坐标。
import {shape as s,oval as o,bone as b,plate,ink,steel,sky,gold,ivory,unit,tau} from './figure-ink.js';
import {head,pony} from './royal-face.js';
import {swordMotion,drawRoyalSlash} from './royal-slash.js';
import {drawDragon} from './dragon-spirit.js';
const navy='#142344',ocean='#2044a3',blue='#3885dd',edge='#597598';
function train(c){
  s(c,'M-1 1 C-19 3 -39 17 -68 2 L-57 17 L-63 18 Q-50 29 -38 29 L-44 34 C-27 35 -11 31 10 13Z',navy,ink,2);
  s(c,'M-2 6 Q-29 23 -60 9 L-48 20 L-55 18 Q-37 32 -22 23 L-34 31 Q-6 28 5 11Z',ocean,null);
  s(c,'M-60 9 Q-32 24 -1 5 M-56 21 L-45 26 M-38 31 L-18 25',null,'#599af3',1.36);
  s(c,'M-67 3 Q-42 16 -23 9',null,sky,1.26);
  s(c,'M-56 10 L-51 11 L-51 15 L-55 14Z',gold,null);
}
function jacket(c){
  // 蓝里翻领长外套、斜背带、银扣及短褶裙。
  s(c,'M-12 -24 Q-23 -21 -20 -11 L-16 1 L-23 17 L-11 18 L-14 23 L-1 20 L5 23 L12 17 L20 17 L15 5 L13 -15 L8 -23Z',navy,ink,2);
  s(c,'M-11 0 L14 -3 L24 16 L14 17 L11 22 L3 20 L-6 22 L-13 19 L-19 20Z','#26366c',ink,1.6);
  s(c,'M-13 17 L-7 4 L-9 19 L-3 16 L0 4 L1 17 L7 18 L5 3 L12 15 L11 19 L17 15 L10 1 L20 12 L19 8 L16 -3 L-9 -1Z','#0d1432',null);
  s(c,'M-16 16 L-9 19 L0 17 L7 19 L12 16 L21 14',null,blue,1.45);
  s(c,'M-8 -22 L-8 -30 L6 -28 L8 -15 L2 -9Z','#e8b196',ink,1.35);
  s(c,'M-16 -18 L-9 -19 L5 -10 L12 -16 L14 7 L-4 10 L-19 14 L-14 2Z','#111c36',ink,1.8);
  s(c,'M-17 -12 L-6 -10 L2 -3 L-5 8 L-17 13 L-10 1Z','#233e60',null);
  s(c,'M-20 -10 L-24 -21 L-14 -27 L-7 -23 L7 -15 L13 -21 L16 -17 L8 -8 L3 -6 L-13 -16Z','#1f4b78',ink,1.7);
  s(c,'M-24 -21 Q-12 -25 5 -11 L13 -18',null,sky,2.4);
  s(c,'M-11 -18 L6 0 L19 12 M5 -8 L9 4',null,gold,1.07);
  s(c,'M-15 4 L15 -3 L16 2 L-15 9Z','#131729',ink,1.1);
  s(c,'M4 0 L10 -2 L12 3 L6 5Z','#364c63',ivory,1.46);
  s(c,'M-1 -12 L5 -15 L9 -10 L5 -4Z','#18bfce',gold,1);
  s(c,'M-13 6 L-4 4 L-2 9 L-12 12Z',edge,ink,1.3);
  s(c,'M-22 12 L-11 9 L-12 14 L-20 16Z',ocean,sky,1);
}
function leg(c,side,roll,advance,lift,hip){
  const x=side*5,y=-32+hip,ex=side*10+advance,ey=-5-lift;
  const kx=(ex+x)*.5+3+lift*.56,ky=(ey+y)*.5-1;
  b(c,x,y,kx,ky,12,ink);b(c,x,y,kx,ky,9.7,side<0?'#282037':'#473043');
  b(c,kx,ky,ex,ey,9.2,ink);b(c,kx,ky,ex,ey,6.5,'#201e39');
  if(side>0)b(c,x+3,y,kx+2,ky,1.65,'#9c6e72');
  c.save();c.translate(ex,ey);c.rotate(roll);
  s(c,'M-5 -6 L4 -9 L5 -3 L11 0 L10 4 L-6 4Z','#18284c',ink,1.8);
  s(c,'M-4 -4 L4 -6 L4 -3 L-3 -1Z',blue,null);
  s(c,'M-3 2 L10 1 M4 -6 L5 -2',null,sky,1.2);
  c.restore();
}
function glove(c,x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle);
  s(c,'M-7 -5 L1 -6 L6 -2 L5 4 L1 6 L-6 4Z','#12142f',ink,1.5);
  s(c,'M-6 -3 L-2 -4 L1 1 L5 0 L1 4 L-5 2Z','#922547',null);
  s(c,'M-3 -4 L0 -1 L4 -2 M-6 0 L-2 3',null,'#ff5159',1);
  c.restore();
}
function arm(c,x,y,elbowX,elbowY,hx,hy,front){
  b(c,x,y,elbowX,elbowY,15,ink);b(c,x,y,elbowX,elbowY,11,front?'#28385c':'#1d2d4b');
  b(c,elbowX,elbowY,hx,hy,12,ink);b(c,elbowX,elbowY,hx,hy,8,front?'#4b213b':'#233356');
  c.save();c.translate(elbowX,elbowY);c.rotate(Math.atan2(hy-elbowY,hx-elbowX));
  s(c,'M-10 0 L-6 -7 L2 -8 L11 -4 L6 5 L-4 6Z','#141f39',ink,1.4);
  s(c,'M-6 -6 L5 -4 L9 -1 L-4 -2 L1 3 L-8 0Z',front?'#ba2043':'#4462a8',null);
  s(c,'M-5 -6 L6 -4 L9 -1',null,front?'#ff6658':sky,1.65);
  c.restore();
}
function blade(c,hx,hy,tx,ty,royal){
  const d=Math.hypot(tx-hx,ty-hy),a=Math.atan2(ty-hy,tx-hx);
  c.save();c.translate(hx,hy);c.rotate(a);
  b(c,-15,0,10,0,7.4,ink);b(c,-15,0,9,0,3.2,'#88213c');
  s(c,'M-19 -1 L-13 -4 L-11 1 L-16 4Z',ink,'#eb425b',1.1);
  c.save();c.translate(7,0);c.scale(Math.max(.08,(d-7)/65),1);
  if(royal){
    s(c,'M-5 0 L1 -9 L16 -7 L10 -13 L33 -7 L29 -11 L52 -4 L69 -2 L63 2 L34 7 L15 6 L8 11Z','#f51c4599',null);
    s(c,'M0 -6 L10 -10 L8 -6 L33 -6 L29 -8 L65 -2 L32 6 L16 5 L10 8 L3 4Z','#ff3346',null);
  }
  s(c,'M0 -4 L15 -6 L14 -4 L50 -4 L66 -7 L56 2 L37 4 L21 4 L12 7 L3 5Z','#090d22',ink,1.68);
  s(c,'M1 -4 L12 -6 L8 -3 L34 -3 L22 -1 L12 2 L15 -1 L2 2Z',royal?'#db0b39':'#293abc',null);
  s(c,'M14 -4 L50 -4 L64 -6',null,royal?'#4b98ed':'#4b99ff',1.35);
  s(c,'M0 3 L17 0 L14 3 L44 1 L62 -4 L51 2 L27 4 L21 3 L12 6Z',royal?'#ff4e37':'#155edd',null);
  s(c,'M2 3 L16 1 L13 4 L41 2 L58 -2',null,royal?ivory:'#88dcff',1.22);
  c.restore();
  s(c,'M8 1 L3 -11 L9 -7 L13 -2 L11 4 L3 12Z','#401530',ink,1.45);
  s(c,'M4 -9 L11 -2 L8 5 L4 9 M8 -4 L15 0 L9 3Z',null,'#ff394f',1.88);
  o(c,9,0,2.2,2.8,royal?ivory:'#ff556b');c.restore();
  glove(c,hx,hy,a);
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
  c.save();c.globalAlpha*=calm?.52:.78;
  for(const side of [-1,1]){
    const h=calm?0:Math.sin(8*t+side);
    fire(c,22*side,1,side*(.27+h*.055),.78,.98+h*.13);
    fire(c,34*side,-23,side*.12,.74,1.10-h*.16);
    fire(c,27*side,-52,side*.19,.44,.82+h*.14);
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

export function drawDoll(view,p,x,y,t,defeat=0){
  const c=view.ctx,z=view.zoom,calm=!!view.motion?.matches,clock=calm?0:t;
  const m=swordMotion(defeat?{...p,swordPose:null}:p,t,calm);
  const strong=p.trueUntil>t,detail=(view.fxDensity??1)>.59;
  const walk=p.moving&&!calm&&!defeat?Math.sin(clock*15):0;
  const dash=p.dash&&!calm?Math.sin(Math.PI*unit(p.dash/.21)):0;
  const bob=m.dip-2*Math.abs(walk)-dash*3,shift=m.shiftX+dash*6;
  const wind=.12*walk+.44*dash+.25*m.force-.14*m.wind;
  c.save();c.translate(x,y);c.scale(z,z);c.lineCap=c.lineJoin='round';
  o(c,0,1,23,6.5,'#050c24a8');
  o(c,0,1,25,8,null,strong?'#ff526a':'#78c7ffb9',strong?2:1.4);
  if(strong){
    drawDragon(c,clock,Math.max(0,15-(p.trueUntil-t)),calm,detail,m.face);
    burning(c,clock,calm,detail);
  }
  if(m.active)drawRoyalSlash(view,m,strong);
  c.scale(m.face,1);
  if(defeat){c.globalAlpha*=1-defeat*.83;c.rotate(-defeat*.74);}
  const hx=shift-1,hy=-83+bob+Math.sin(clock*3.7)*.86;
  const tilt=m.tilt+dash*.16;
  pony(c,hx,hy,wind,clock);
  c.save();c.translate(shift-9,-56+bob);c.rotate(-.27+wind+.04*Math.sin(clock*4));
  plate(c,'lining',-72,-3,87,43,train);c.restore();
  leg(c,-1,walk*.27,-9*walk-2*m.force,Math.max(0,walk)*6,bob*.65);
  leg(c,1,-walk*.22,10*walk+m.lead,Math.max(0,-walk)*6+m.lift,bob*.65);
  arm(c,shift-12,-53+bob,shift-19,-39+bob,m.offX,m.offY,false);
  glove(c,m.offX,m.offY,-.78);
  c.save();c.translate(shift*.75,-43+bob);c.rotate(tilt*.75);
  plate(c,'jacket',-27,-33,55,61,jacket);c.restore();
  arm(c,11+shift,-52+bob,m.elbowX,m.elbowY,m.gripX,m.gripY,true);
  head(c,hx,hy,tilt*.62+.036*walk,wind*.7,!!defeat||(!calm&&!m.active&&clock%4.3>4.18));
  blade(c,m.gripX,m.gripY,m.tipX*m.face,m.tipY,strong);
  if(strong)emberFeet(c,clock,calm);
  c.restore();return true;
}
let portrait;
export function dollPortrait(){
  if(portrait)return portrait;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=320;
  const c=canvas.getContext('2d');c.lineCap=c.lineJoin='round';
  c.scale(3.75,3.75);c.translate(42,49);
  pony(c,0,0,.26,.1);
  c.save();c.translate(0,40);jacket(c);c.restore();
  head(c,0,0,-.064,.045,false);
  portrait=canvas.toDataURL('image/png');return portrait;
}
