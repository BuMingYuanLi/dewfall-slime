// 光晕只生成一次。粒子相位和视差固定在世界坐标上，避免摇镜时贴着屏幕移动。
const palette={
  reef:['#68fff4','#ff9f94','#002745e0'],frost:['#b5fcff','#eceaff','#101c4dd9'],
  forge:['#ff6228','#ffe098','#330a16db'],grove:['#a5ffaf','#ffa3ce','#150f33d4'],
  forest:['#aaffde','#ffdc70','#011b2ee0'],desert:['#ffdc7b','#ffe6a8','#361428cc'],
  city:['#81adce','#ffa86a','#050e25cf'],moon:['#b498ff','#e9cfff','#100c39df']
};
const sprites=new Map();
function glow(color){
  if(sprites.has(color))return sprites.get(color);
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  const c=tile.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,color);g.addColorStop(.32,color+'99');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(0,0,128,128);sprites.set(color,tile);return tile;
}
export function light(c,color,x,y,w,h,a){
  c.save();c.globalAlpha=a;c.drawImage(glow(color),x-w/2,y-h/2,w,h);c.restore();
}
const wrap=(x,n)=>x-n*Math.floor(x/n);
export function atmosphere(view,game){
  const {ctx:c,w,h,camera,zoom:z}=view;
  const [cool,warm,edge]=palette[game.stageId]||palette.forest;
  const still=view.motion.matches,t=still?0:game.time;
  c.save();
  c.globalCompositeOperation='screen';
  const n=Math.min(46,Math.ceil(w*h/30000));
  for(let i=0;i<n;i++){
    const r=.5+.5*Math.sin(t*(.75+i%5*.12)+i*3.73),speed=1.04+i%3*.09;
    const x=wrap(.618033*i*w-camera.x*z*speed+16*Math.sin(t*.76+i),w+36)-18;
    const y=wrap(i*i*47.113+91-camera.y*z*.71*speed-t*(6+i%9),h+36)-18;
    const size=1.25+r,color=i%3===0?cool:warm;
    c.globalAlpha=.09+.48*r;c.fillStyle=color;
    c.drawImage(glow(color),x-4*size,y-4*size,8*size,8*size);
    c.fillRect(x-size*.5,y-size*.5,size,size);
  }
  c.restore();
  const shade=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.26,w/2,h/2,Math.hypot(w,h)*.55);
  const danger=game.player.hp/game.player.maxHp<.25;
  shade.addColorStop(0,'#00000000');shade.addColorStop(.57,edge.slice(0,7)+'32');
  shade.addColorStop(1,danger?'#941437ce':game.targets.some(e=>e.arrival>.1)?'#4c122ad9':edge);
  c.fillStyle=shade;c.fillRect(0,0,w,h);
}

