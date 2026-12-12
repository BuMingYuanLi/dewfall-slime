import {monsterTypes} from '../data/monsters.js';

// 局部坐标以原图顶部为零，中心到两侧各 50。每个尖片有亮面和背光面。
function leaf(c,x,y,u,v,r,dark,lit){
  const w=r/Math.hypot(u,v),a=x+.4*u,b=y+.4*v,dx=-v*w,dy=u*w;
  c.beginPath();c.moveTo(x,y);c.lineTo(a+dx,b+dy);c.lineTo(x+u,y+v);
  c.lineTo(a-dx,b-dy);c.closePath();c.fillStyle=dark;c.fill();
  c.beginPath();c.moveTo(x,y);c.lineTo(a-dx,b-dy);c.lineTo(x+u,y+v);
  c.closePath();c.fillStyle=lit;c.fill();
}
function joint(c,x,y,dx,dy,tipX,tipY,width,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.lineTo(x+tipX,y+tipY);
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function jewel(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
}
const green='#75bb48',lime='#cbf37a',rose='#ef7eb4',pink='#ffd0d6';
const cyan='#59e4da',foam='#c4fff4',ice='#9addff',white='#edfaff';
const gold='#ffc666',rust='#b4552c',steel='#596b8f',silver='#c6dfeb',lilac='#bca3ff';

// 主动作来自原动画；附肢按同一步幅交替，蓄力时收拢，命中瞬间舒展。
export function drawMobDetails(view,entry,x,foot,size,ratio,flip,alpha,motion){
  const profile=monsterTypes[entry.type];
  if(!profile||!Number.isFinite(ratio)||ratio<=0||alpha<.06)return;
  const c=view.ctx,scale=size*view.zoom/100,action=entry.monsterAction;
  const still=view.motion.matches,seed=entry.poseSeed||0;
  const idle=still?0:Math.sin(entry.age*3.6+seed);
  const step=still||!entry.moving?0:Math.sin(entry.gait/profile.stride*Math.PI*2+seed);
  let cast=0;
  if(action){
    const t=action.time,{tell,hit,recover}=profile.move;
    cast=t<tell?-t/tell:t<tell+hit?2*(t-tell)/hit-1:Math.max(0,1-(t-tell-hit)/recover);
    if(still)cast*=.32;
  }
  c.save();c.globalAlpha=alpha;c.translate(x,foot);
  if(motion?.tilt)c.rotate(motion.tilt);
  const squash=motion?.squash||0;
  c.scale((flip?-1:1)*scale*(1+squash),scale*ratio*(1-squash));c.translate(0,-100);
  c.lineJoin='round';c.lineCap='round';
  // 以下姿态均以未镜像原画为准，单边细节只画一次。
  if(entry.type==='mushroom'){
    leaf(c,-10,21,-12, -11+idle*3,6,green,lime);
    leaf(c,-9,21,9+step*3,-15-5*cast,5,'#518747',green);
  }else if(entry.type==='groveBud'){
    for(let i=-1;i<=1;i++)leaf(c,-8,19,i*(14+4*cast)+step*2,-17+Math.abs(i)*6+idle*2,6,rose,pink);
    jewel(c,-8,18,4,gold);
  }else if(entry.type==='scorpion'){
    leaf(c,-7,31,-8-6*cast,17+idle*3+step*2,6,'#995031',gold);
    leaf(c,21,54,12+3*step,-12-4*cast,5,rust,gold);
  }else if(entry.type==='mirage'){
    joint(c,-18,31,-16,4+idle*3,-28+step*3,23+cast*9,5,'#5266bf');
    leaf(c,-17,33,12+4*step,-21-5*cast+idle*2,5,'#237ebd',gold);
    jewel(c,-17,33,4,gold);
  }else if(entry.type==='forgeGolem'){
    for(let i=0;i<3;i++)joint(c,-32+i*7,60,1,-10,4,-15-2*idle-3*step-5*cast,4,i===1?gold:rust);
    leaf(c,15,73,14+cast*6,-3+step*2,4,rust,gold);
  }else{
    for(const s of [-1,1]){
      const bend=idle*2+s*step*4,reach=cast*7;
      switch(entry.type){
        case 'wisp':
          leaf(c,28*s,60,19*s,-25+bend-reach,8,'#3ca79e',foam);
          break;
        case 'golem':
          joint(c,22*s,22,s*9,-11,s*8,-16+bend-reach,4,'#755638');
          leaf(c,26*s,17,17*s,-5+bend-reach,6,green,lime);
          break;
        case 'sandstone':
          leaf(c,28*s,25,s*(15+cast*4),-17+bend,7,'#9a6336',gold);
          joint(c,s*28,40,s*8,13,s*7,29+bend+reach,4,'#ce9439');
          break;
        case 'drone':
          joint(c,s*30,19,s*8,-6,s*(13+cast*5),bend+4,3,silver);
          jewel(c,s*33,18,3+cast,'#fff0a5');
          break;
        case 'static':
          joint(c,38*s,48,s*8,-9,s*(9+cast*5),-29+bend,4,steel);
          jewel(c,s*(47+cast*5),19+bend,4,'#77f6ff');
          break;
        case 'wreck':
          joint(c,3+10*s,51,s*5,-9,s*4,-20+bend-reach,4,steel);
          jewel(c,3+14*s,31+bend-reach,3,gold);
          break;
        case 'moonJelly':
          joint(c,21*s,60,8*s+step*5,13,s*9+bend,28+reach,3,lilac);
          jewel(c,s*30+bend,88+reach,3,white);
          break;
        case 'moonEye':
          leaf(c,34*s,48,s*(18+3*cast),-11+bend-reach,6,steel,silver);
          jewel(c,44*s,42+bend,3,cyan);
          break;
        case 'moonRock':
          leaf(c,s*19,24,9*s,-18+bend-reach,6,'#7065bd',lilac);
          joint(c,s*26,55,7*s,6,3*s,14+bend,3,lilac);
          break;
        case 'reefCrab':
          leaf(c,28*s,74,19*s,-18+bend-reach,9,'#18889b',cyan);
          leaf(c,25*s,71,5*s,-16+bend-4*cast,5,'#177990',foam);
          break;
        case 'reefJelly':
          leaf(c,s*31,41,20*s,-18+bend-reach,8,'#23abc3',cyan);
          joint(c,16*s,59,s*10,14,4*s+bend,30+reach,3,foam);
          break;
        case 'reefGuard':
          joint(c,s*27,29,8*s,-10,8*s,-22+bend-reach,5,'#f88177');
          joint(c,s*34,20,7*s,-2,s*10,-12+bend,3,'#ffb48d');
          jewel(c,s*28,30,4,foam);
          break;
        case 'frostHound':
          leaf(c,s*32,72,16*s,-23+bend-reach,6,'#629dd7',ice);
          leaf(c,s*36,76,16*s,-7+bend-reach,5,ice,white);
          break;
        case 'frostWisp':
          leaf(c,s*22,27,12*s,-22+bend-reach,7,'#82a6ef',white);
          leaf(c,s*33,68,8*s,19+bend+reach,5,'#5694d3',ice);
          break;
        case 'frostRock':
          leaf(c,s*12,22,6*s,-21+bend-reach,8,'#5f9ed7',white);
          leaf(c,s*28,37,12*s,-20+bend-reach,7,'#7bbddd',ice);
          break;
        case 'forgeDrone':
          leaf(c,23*s,45,s*(22+cast*6),13+bend,8,'#9f4324',gold);
          joint(c,30*s,16,7*s,-6,12*s,bend,4,'#ff7546');
          break;
        case 'forgeSpark':
          leaf(c,s*19,26,10*s,-18+bend-reach,7,rust,gold);
          leaf(c,34*s,68,12*s,15+bend+reach,5,'#ff663e',gold);
          break;
        case 'groveFae':
          leaf(c,30*s,55,s*(18+cast*4),-21+bend,9,rose,pink);
          leaf(c,30*s,58,s*(16+cast*4),13+bend,7,green,lime);
          break;
        case 'groveBark':
          leaf(c,s*20,21,19*s,-12+bend-reach,9,green,lime);
          leaf(c,s*24,20,5*s,-16+bend-reach,6,rose,pink);
          jewel(c,22*s,21,4,gold);
          break;
      }
    }
  }
  c.restore();
}
