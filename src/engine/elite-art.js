// 精英使用当地种族模型和色板。金冠两格、赤冠四格在小屏幕上也能看到。
export function eliteAura(view,e,x,y,size,accent){
  const c=view.ctx,r=size*view.zoom,t=view.motion.matches?0:e.age*.6;
  c.save();c.translate(x,y);c.scale(1,.36);
  c.beginPath();c.arc(0,0,r*.48,0,Math.PI*2);
  c.fillStyle=e.chief?'#ff26443b':'#ffac3a23';c.fill();
  c.strokeStyle='#271128bb';c.lineWidth=4;c.stroke();
  c.lineWidth=1.7;c.strokeStyle=e.chief?'#ff634e':e.plates?'#ffd378':accent;c.stroke();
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
  c.save();c.translate(x,foot-width*.61-6*k);c.scale(k,k);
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
  c.restore();
}
