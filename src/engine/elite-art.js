import {WARD_RADIUS} from './wave-elites.js';

const tones={iron:'#ffb369',spirit:'#88d8ff',duelist:'#fba0bd',guard:'#80f4c0',fused:'#e1b7ff'};
const titles={iron:'铁魄',spirit:'灵魄',duelist:'决斗狂',guard:'护阵',fused:'双生'};
const color=e=>e.broken?'#fff0ab':tones[e.variant];

export function drawEliteLinks(v,g){
  const c=v.ctx,z=v.zoom;
  const w=g.warden;
  if(w&&!w.dead&&w.plates&&v.visible(w.x,w.y,WARD_RADIUS)){
    const x=v.x(w.x),y=v.y(w.y),r=WARD_RADIUS*z;
    v.oval(x,y,r,r*.71,'#6df2c318');
    v.oval(x,y,r,r*.71,'#69e2b6a0',1.5);
    c.save();c.translate(x,y);c.scale(1,.71);
    c.strokeStyle='#beffe3';c.lineWidth=2;
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);c.beginPath();c.moveTo(r-4,-5);c.lineTo(r+3,0);c.lineTo(r-4,5);c.stroke();
    }
    c.restore();
  }
  const a=g.targets.find(e=>e.variant==='iron'&&!e.dead&&!e.broken);
  if(!a)return;
  const b=g.targets.find(e=>e.variant==='spirit'&&!e.dead);
  if(!b||(!v.visible(a.x,a.y,260)&&!v.visible(b.x,b.y,260)))return;
  const ax=v.x(a.x),ay=v.y(a.y),bx=v.x(b.x),by=v.y(b.y);
  c.save();
  const grad=c.createLinearGradient(ax,ay,bx,by);grad.addColorStop(0,tones.iron);grad.addColorStop(1,tones.spirit);
  c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo((ax+bx)/2,(ay+by)/2+32*z,bx,by);
  c.strokeStyle='#241228ab';c.lineWidth=4;c.stroke();c.setLineDash([6,4]);
  c.lineDashOffset=v.motion.matches?0:-v.battleTime*14;c.strokeStyle=grad;c.lineWidth=2;c.stroke();c.restore();
}

// 合体时两个本地模型共用一次碰撞和一条血，沿用当前物种已经绘制的骨架帧。
export function pairedBody(c,model,width,age,calm){
  const w=width*.77;
  for(const k of [-1,1]){
    c.save();
    c.translate(k*width*.124,calm?0:Math.sin(age*5)*k*1.7);
    c.scale(k,1);c.drawImage(model,-w*.5,-w*.813,w,w);
    c.restore();
  }
  c.save();c.translate(0,-width*.213);
  c.rotate(Math.PI/4);c.lineWidth=1.4;
  c.fillStyle='#954acf';c.strokeStyle='#ffeeff';
  c.fillRect(-4,-4,8,8);c.strokeRect(-4,-4,8,8);c.restore();
}

// 精英使用当地种族模型和色板。金冠两格、赤冠四格在小屏幕上也能看到。
export function eliteAura(view,e,x,y,size,accent){
  const c=view.ctx,r=size*view.zoom,t=view.motion.matches?0:e.age*.6;
  c.save();c.translate(x,y);c.scale(1,.36);
  c.beginPath();c.arc(0,0,r*.48,0,Math.PI*2);
  c.fillStyle=e.chief?'#ff26443b':'#ffac3a23';c.fill();
  c.strokeStyle='#271128bb';c.lineWidth=4;c.stroke();
  c.lineWidth=1.7;c.strokeStyle=color(e)||(e.chief?'#ff634e':e.plates?'#ffd378':accent);c.stroke();
  if(e.chief){
    c.beginPath();c.arc(0,0,r*.55,0,Math.PI*2);c.strokeStyle='#ffca84';c.lineWidth=1;c.stroke();
  }
  c.rotate(t);c.fillStyle='#ffefac';
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);c.beginPath();c.moveTo(r*.58,0);
    c.lineTo(.45*r,-3);c.lineTo(.395*r,0);c.lineTo(.45*r,3);c.closePath();c.fill();
  }
  c.restore();
}
export function eliteMark(view,e,x,foot,width){
  const c=view.ctx,k=Math.min(1.18,Math.max(.78,view.zoom));
  c.save();c.translate(x,foot-width*(e.variant==='fused'?.45:.56)-5*k);c.scale(k,k);
  c.lineJoin='round';c.strokeStyle='#271428';c.lineWidth=2;
  c.fillStyle='#25132b';c.fillRect(-27,-4,54,8);
  c.fillStyle='#72273d';c.fillRect(-25,-2.5,50,5);
  const fill=Math.max(0,Math.min(50,50*e.hp/e.maxHp));
  c.fillStyle='#ff7465';c.fillRect(-25,-2.5,Math.min(25,fill),5);
  const unit=25/e.plateCount;
  for(let i=0;i<e.plateCount;i++){
    const start=i*unit;
    c.fillStyle=fill>25+start?(e.chief?'#ff9450':'#ffcd5b'):'#41314a';
    c.fillRect(start+1,-2.5,Math.max(0,Math.min(unit-1,fill-25-start)),5);
    c.fillStyle='#2b1536';c.fillRect(start,-3,1.4,6);
  }
  if(e.chief){
    for(const side of [-1,1]){
      c.beginPath();c.moveTo(6*side,-5);c.lineTo(16*side,-9);c.lineTo(19*side,-18);
      c.lineTo(9*side,-13);c.closePath();c.stroke();c.fillStyle='#ffba68';c.fill();
    }
  }
  c.beginPath();c.moveTo(-7,-4);c.lineTo(-10,-14);c.lineTo(-4,-10);c.lineTo(0,-18);
  c.lineTo(4,-10);c.lineTo(10,-14);c.lineTo(7,-4);c.closePath();
  c.fillStyle=e.chief?'#e62b46':'#ffcf64';c.stroke();c.fill();c.strokeStyle='#fff7bf';c.lineWidth=1;c.stroke();
  c.fillStyle=e.plates?(e.chief?'#fff6c5':'#bc353b'):'#75416b';c.beginPath();c.moveTo(0,-13);
  c.lineTo(2.5,-9);c.lineTo(0,-6);c.lineTo(-2.5,-9);c.closePath();c.fill();
  if(tones[e.variant]){
    let label=e.broken?'断契':e.variant==='guard'&&!e.plates?'破阵':titles[e.variant];
    const def=e.eliteDefense;
    if(def)label+=' 物'+Math.round(def.armor*100)+' 法'+Math.round(def.resist*100);
    c.font='bold 13px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
    const len=def?(e.variant==='duelist'?116:101):44;
    c.fillStyle='#091727eb';c.fillRect(-len/2,-36,len,17);
    c.fillStyle=color(e);c.fillText(label,0,-27,len-4);
  }
  c.restore();
}
