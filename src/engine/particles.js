// 绘制地面冲击的碎片。每次攻击的碎片由序号决定，不消耗玩法随机数。
const TAU=Math.PI*2;
const tones={
  water:'#71e8ff',needle:'#b9ff91',leaf:'#8efb9a',spark:'#d997ff',chime:'#70ffe7',frost:'#87e9ff',
  prism:'#ffb1fd',mine:'#fc9354',lantern:'#ffce72',fern:'#ffbc52',wing:'#ffdd95',storm:'#95b6ff',
  grove:'#adff68',winter:'#b4ecff',flock:'#ffe29c',crescent:'#98fff2',echo:'#c993ff',thorn:'#ff8db2',
  vortex:'#9fffd6',spring:'#53d9ff',fox:'#ff9352',sun:'#ffcc4e',meteor:'#ead1ff'
};
export function scatter(view,fx,x,y,t){
  const c=view.ctx,r=fx.r*view.zoom,style=fx.style;
  const ice=style==='winter'||style==='frost',leaf=['leaf','grove','vortex','thorn','needle'].includes(style);
  const spin=style==='vortex',big=fx.r>50,fly=t*(2-t);
  const color=tones[style]||'#ffbc7c';
  const count=view.motion.matches?4:big?14:6;
  c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
  if(big){
    c.save();c.scale(1,.71);
    const rad=r*(spin?1-.81*fly:.56+.44*fly);
    const g=c.createRadialGradient(0,0,0,0,0,rad);
    g.addColorStop(0,color+'03');g.addColorStop(.86,color+'30');g.addColorStop(1,color+'02');
    c.globalAlpha=1-t;c.fillStyle=g;c.fillRect(-rad,-rad,rad*2,rad*2);
    for(let j=0;j<3;j++){
      const a=TAU*j/3+(spin?5:1)*fly;
      c.strokeStyle=color;c.lineWidth=(spin?4:2.2)*view.zoom*(1-t);
      c.beginPath();c.arc(0,0,rad,a,a+1.43);c.stroke();
    }
    c.restore();
  }
  for(let i=0;i<count;i++){
    const seed=(i*.61803399+.33)%1;
    const a=fx.angle+i*TAU/count+(spin?5:leaf?1.3:.22)*fly+seed*.21;
    const reach=r*(.53+.46*seed)*(spin?1-fly:.13+.87*fly);
    const h=(big?Math.min(31,r*.23):r*.54)*(.58+seed*.58);
    const lift=ice?h*.46:h*Math.sin(Math.PI*t);
    c.save();c.translate(Math.cos(a)*reach,Math.sin(a)*reach*.71-lift);
    c.rotate(ice?Math.cos(a)*.5:a+(leaf?.88:0));
    c.globalAlpha=Math.min(1,4*(1-t))*(.66+seed*.32);
    c.fillStyle=color;c.strokeStyle='#fffce1';c.lineWidth=Math.max(.65,view.zoom);
    c.beginPath();
    if(leaf){
      c.moveTo(-h*.47,0);c.quadraticCurveTo(-h*.18,-h*.57,h*.43,0);
      c.quadraticCurveTo(h*.01,h*.39,-h*.47,0);c.fill();
      c.moveTo(-h*.47,0);c.lineTo(h*.17,0);
    }else if(ice){
      c.moveTo(-h*.22,h*.4);c.lineTo(0,-h*(.5+fly));c.lineTo(h*.21,h*.2);c.closePath();c.fill();
      c.moveTo(0,-h*(.5+fly));c.lineTo(h*.03,h*.29);
    }else{
      c.moveTo(-h*.78,0);c.lineTo(h*.21,0);c.lineWidth=h*.26;c.strokeStyle=color;c.stroke();
      c.lineWidth=h*.085;c.strokeStyle='#ffffec';
    }
    c.stroke();c.restore();
  }
  c.restore();
}
