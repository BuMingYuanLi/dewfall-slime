// 蹬地、腾空、着地用同一条时间线，触地瞬间才触发脚步声。
// 战斗只读取真实脚底坐标，绘画高度不影响碰撞和受击判定。
const clamp=x=>Math.max(0,Math.min(1,x));
const tau=2*Math.PI;
export function stepBounce(g,dt,travel){
  const p=g.player;
  p.hop??=0;
  p.roll??=0;
  p.roll+=(p.dx*(p.moving?1:0)-p.roll)*(1-Math.exp(-dt*11));
  if(p.dash){p.hop=0;p.land=0;return;}
  p.land=Math.max(0,(p.land||0)-dt);
  const speed=travel/Math.max(dt,.001);
  if(speed>5&&p.moving||p.hop>0){
    p.hop+=dt*Math.min(3.45,1.65+speed*.0048);
    if(p.hop>=1){
      p.hop=p.moving&&speed>5?p.hop-1:0;
      p.land=.14;
      g.hooks.sound(g.bio==='marsh'?'mud':'hop');
    }
  }
}
export function bounce(p,t,reduced){
  const phase=p.hop||0,air=clamp((phase-.14)/.79);
  const jump=4*air*(1-air),takeoff=Math.sin(clamp(phase/.19)*Math.PI);
  const land=Math.sin(clamp((p.land||0)/.14)*Math.PI);
  const hit=Math.sin(Math.PI*clamp((p.hurt||0)/.27));
  const dash=Math.sin(Math.PI*clamp((p.dash||0)/.21));
  const cast=Math.sin(Math.PI*clamp((p.attack||0)/.17));
  const strength=reduced?.28:1;
  const breathe=Math.sin(t*3.1)*.024;
  const squash=(takeoff*.075+land*.115-jump*.084+dash*.19+hit*.11+cast*.04+breathe)*strength;
  const roll=p.roll||0;
  const tilt=(roll*(.084*jump-.052*land)+p.dx*dash*.14-p.dx*hit*.15+Math.sin(t*2.1)*.013)*strength;
  const height=(jump*9.5+dash*4+hit*3)*strength;
  const blink=!reduced&&((t%4.61>4.46)||(t%9.22>4.18&&t%9.22<4.27));
  return {height,tilt,squash,blink,shadow:1-height*.021};
}

// 每只史莱姆在换装时才创建一次闭眼图层。用眼旁同材质的亮部覆盖眼睛，再画弧形眼线。
const faces={
  slimePearl:[.33,.64,.67,.64],slimeQuartz:[.33,.64,.67,.64],
  slimeZest:[.33,.64,.67,.64],slimeInk:[.33,.64,.67,.64],
  slime:[.34,.58,.65,.58],slimeRuby:[.34,.57,.66,.57],
  slimeGale:[.38,.56,.63,.56],slimeMoon:[.32,.61,.66,.61],
  slimeBloom:[.34,.58,.66,.58],slimeMoss:[.34,.55,.66,.55],
  slimeAmber:[.31,.63,.65,.63],slimeLilac:[.34,.70,.65,.70],slimeIce:[.33,.62,.66,.62]
};
const cache=new WeakMap();
export function closedEyes(id,img){
  if(!img.naturalWidth||!faces[id])return null;
  if(cache.has(img))return cache.get(img);
  const canvas=document.createElement('canvas'),w=canvas.width=img.naturalWidth,h=canvas.height=img.naturalHeight;
  const c=canvas.getContext('2d');
  c.drawImage(img,0,0);
  const pixels=c.getImageData(0,0,w,h).data;
  const coords=faces[id];
  for(const j of [0,2]){
    let left=w,right=0,top=h,bottom=0;
    for(let y=Math.floor((coords[j+1]-.088)*h);y<(coords[j+1]+.088)*h;y++){
      for(let x=Math.floor((coords[j]-.07)*w);x<(coords[j]+.07)*w;x++){
        const i=(x+y*w)*4;
        if(pixels[i+3]>190&&pixels[i]+pixels[i+1]+pixels[i+2]<170){
          left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
        }
      }
    }
    if(right<=left||bottom<=top)continue;
    const x=(left+right)/2,y=(top+bottom)/2,rx=(right-left)/2+3,ry=(bottom-top)/2+3;
    c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.clip();
    c.drawImage(img,left-rx*.77,y-ry,rx*.58,ry*2,x-rx,y-ry,rx*2,ry*2);
    c.restore();
    c.lineCap='round';c.strokeStyle='#06122b';c.lineWidth=w*.017;
    c.beginPath();c.moveTo(x-rx*.78,y);c.quadraticCurveTo(x,y-ry*.74,x+rx*.78,y);c.stroke();
  }
  cache.set(img,canvas);return canvas;
}

