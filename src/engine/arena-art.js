import {biomes} from '../data/stages.js';
import {palette} from './low-poly.js';

// 保持与单挑地面 1120 × 960 的投影一致。只在换图时生成，不消耗游戏随机数。
const W=1120,H=682;
export const arenaLands=['reef','frost','forge','grove'];
let cached;
function surface(w,h,scale,draw){
  const width=Math.round(w*scale),height=Math.round(h*scale);
  const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(width,height):globalThis.document?.createElement?.('canvas');
  if(!canvas)return null;
  canvas.width=width;canvas.height=height;
  const c=canvas.getContext?.('2d');
  if(!c?.createRadialGradient||!c.ellipse)return null;
  c.scale(width/w,height/h);
  c.lineCap='round';c.lineJoin='round';
  draw(c);
  return canvas;
}
function line(c,ink,width,...points){
  c.beginPath();c.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.strokeStyle=ink;c.lineWidth=width;c.stroke();
}
function leaf(c,x,y,w,h,angle,color){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function bloom(c,x,y,k,p){
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    leaf(c,x+k*4*Math.cos(a),y+k*4*Math.sin(a),4.5*k,2.7*k,a,j%2?p.accent:p.crystal);
  }
  leaf(c,x,y,k*2.5,k*2.5,0,p.light);
}
function ripple(c,x,y,w,h,ink){
  c.beginPath();c.moveTo(x,y);
  c.bezierCurveTo(x+w*.36,y-h,x+w*.64,y+h,x+w,y);
  c.strokeStyle=ink;c.lineWidth=1.7;c.stroke();
}
function texture(c,land,p,rng){
  c.fillStyle=biomes[land].base;c.fillRect(0,0,W,H);
  if(land==='reef'){
    // 浅水沙纹，亮边与水下阴影错开。
    for(let i=0;i<210;i++){
      const x=rng()*(W+140)-140,y=rng()*H,w=45+175*rng(),h=12+29*rng();
      ripple(c,x,y+3,w,h,p.dark+'64');
      ripple(c,x,y,w,h,p.crystal+'20');
      if(i%3===0)ripple(c,x+7,y-6,w*.68,h*.7,p.light+'25');
    }
  }else if(land==='frost'){
    // 冰面由错位折面组成，接缝仅在局部反光。
    for(let i=0;i<94;i++){
      const x=W*rng(),y=H*rng(),dx=(rng()-.5)*264,dy=36+rng()*129;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.lineTo(x+dx*1.8+74,y+dy*.44);
      c.closePath();c.fillStyle=(i%2?p.crystal:p.light)+'12';c.fill();
      if(i%3===0)line(c,p.light+'45',1,x,y,x+dx,y+dy,x+dx*.67,y+dy+29);
    }
  }else if(land==='forge'){
    for(let j=0;j<8;j++)for(let i=-1;i<7;i++){
      const x=168*i+84*(j%2),y=j*88;
      c.fillStyle=p.dark+'bc';c.fillRect(x,y,168,88);
      c.fillStyle=i%2?p.rock+'85':p.metal+'63';c.fillRect(x+2,y+2,164,84);
      line(c,p.sand+'55',2,x+3,y+83,x+3,y+3,x+164,y+3);
      for(const u of [12,154]){
        leaf(c,x+u,y+12,4,3,0,p.dark);
        leaf(c,x+u,y+11,2.4,1.7,0,p.metal);
      }
    }
  }else{
    for(let i=0;i<440;i++){
      const x=W*rng(),y=H*rng(),a=rng()*Math.PI;
      leaf(c,x,y,12+rng()*26,6+rng()*9,a,p.leaf+'51');
      leaf(c,x-9,y+4,11,4,a-.6,p.light+'1d');
      if(i%4===0)leaf(c,x-3,y-2,4,2,a,p.accent+'65');
    }
  }
  // 淡化中央细节，保留招式预警的对比度。
  const wash=c.createRadialGradient(W/2,H/2,50,W/2,H/2,642);
  wash.addColorStop(0,biomes[land].base+'87');
  wash.addColorStop(.6,p.dark+'37');wash.addColorStop(1,p.dark+'bf');
  c.fillStyle=wash;c.fillRect(0,0,W,H);
  c.strokeStyle=p.crystal+'49';c.lineWidth=2;c.strokeRect(15,15,W-30,H-30);
  for(const side of [0,1]){
    c.save();if(side){c.translate(W,H);c.rotate(Math.PI);}
    for(let i=0;i<12;i++){
      const x=W*(i+.5)/12;
      if(land==='reef'){
        ripple(c,x-42,37,84,26,p.crystal+'79');
        ripple(c,x-42,45,84,26,p.crystal+'59');
        leaf(c,x+17,30,3,2,0,p.light+'a0');
      }else if(land==='frost'){
        for(let j=0;j<3;j++){
          const a=j*Math.PI/3,u=16*Math.cos(a),v=16*Math.sin(a);
          line(c,p.light+'79',2,x-u,39-v,x+u,39+v);
        }
      }else if(land==='forge'){
        c.fillStyle=p.dark;c.fillRect(x-34,24,68,13);
        for(let k=-3;k<=3;k++)line(c,p.accent+'ab',4,x+8*k-2,34,x+8*k+2,27);
      }else{
        ripple(c,x-W/24,35,W/12,27,p.leaf);
        leaf(c,x-16,28,11,5,-.38,p.leaf);
        leaf(c,x+14,43,11,5,.38,p.leaf);
        bloom(c,x,35,1,p);
      }
    }
    c.restore();
  }
}

function railing(c,land,p){
  c.fillStyle=p.dark;c.fillRect(0,30,188,14);
  c.fillStyle=p.rock;c.fillRect(0,28,188,9);
  c.fillStyle=p.metal;c.fillRect(0,28,188,3);
  if(land==='frost'){
    for(let i=0;i<12;i++){
      const x=16*i,h=[16,7,23,12,4,21][i%6];
      for(const s of [-1,1]){
        c.beginPath();c.moveTo(x-3,h);c.lineTo(x,39);c.lineTo(x+s*11,33);
        c.fillStyle=s<0?p.light:p.crystal;c.fill();
      }
    }
  }else if(land==='reef'){
    ripple(c,0,25,188,21,p.crystal);
    for(const x of [16,59,104,158]){
      const y=x===59?10:5;
      line(c,p.accent,5,x,34,x-4,18,x+2,y);
      line(c,p.accent,4,x-3,21,x-13,17,x-13,11);
      line(c,p.light,4,x-1,26,x+9,22,x+10,14);
      leaf(c,x+2,y,3,3,0,p.light);
      leaf(c,x+18,30,5,4,0,p.crystal);
    }
  }else if(land==='forge'){
    c.fillStyle=p.dark;c.fillRect(0,17,188,10);
    c.fillStyle=p.accent;c.fillRect(0,20,188,3);
    for(const x of [23,70,117,164]){
      c.fillStyle=p.dark;c.fillRect(x-12,7,24,33);
      c.fillStyle=p.metal;c.fillRect(x-9,9,18,23);
      c.fillStyle=p.rock;c.fillRect(x-12,5,24,7);
      c.fillStyle=p.crystal;c.fillRect(x-8,5,16,2);
      leaf(c,x,21,4,4,0,p.dark);
    }
  }else{
    c.fillStyle=p.trunk;c.fillRect(0,24,188,10);
    for(const x of [24,71,118,165]){
      line(c,p.trunk,5,x-14,31,x-6,17,x+13,15,x+20,28);
      leaf(c,x-11,16,11,5,.45,p.leaf);
      leaf(c,x+13,12,10,5,-.65,p.leaf);
      bloom(c,x,15,1.24,p);
      leaf(c,x-9,31,12,5,-.45,p.leaf);
    }
  }
}

export function arenaArt(land){
  if(!arenaLands.includes(land))return null;
  if(cached?.land===land)return cached;
  const p=palette[land],small=(globalThis.navigator?.deviceMemory??8)<5;
  let seed=217;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const floor=surface(W,H,small ? .7 : 1,c=>texture(c,land,p,rng));
  const rail=surface(188,44,1,c=>railing(c,land,p));
  if(!floor||!rail)return null;
  cached={land,floor,rail};
  return cached;
}
