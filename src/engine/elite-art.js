// 精英使用当地种族模型和色板。金冠和两枚护甲格在小屏幕上也能看到。
export function eliteAura(view,e,x,y,size,accent){
  const c=view.ctx,r=size*view.zoom,t=view.motion.matches?0:e.age*.6;
  c.save();c.translate(x,y);c.scale(1,.36);
  c.beginPath();c.arc(0,0,r*.48,0,Math.PI*2);
  c.fillStyle='#ffac3a23';c.fill();
  c.strokeStyle='#271128bb';c.lineWidth=4;c.stroke();
  c.lineWidth=1.7;c.strokeStyle=e.plates?'#ffd378':accent;c.stroke();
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
  for(let i=0;i<2;i++){
    const start=i*12.5;
    c.fillStyle=fill>25+start?'#ffcd5b':'#41314a';
    c.fillRect(start+1,-2.5,Math.max(0,Math.min(11.5,fill-25-start)),5);
    c.fillStyle='#2b1536';c.fillRect(start,-3,1.4,6);
  }
  c.beginPath();c.moveTo(-7,-4);c.lineTo(-10,-14);c.lineTo(-4,-10);c.lineTo(0,-18);
  c.lineTo(4,-10);c.lineTo(10,-14);c.lineTo(7,-4);c.closePath();
  c.fillStyle='#ffcf64';c.stroke();c.fill();c.strokeStyle='#fff7bf';c.lineWidth=1;c.stroke();
  c.fillStyle=e.plates?'#bc353b':'#75416b';c.beginPath();c.moveTo(0,-13);
  c.lineTo(2.5,-9);c.lineTo(0,-6);c.lineTo(-2.5,-9);c.closePath();c.fill();
  c.restore();
}
