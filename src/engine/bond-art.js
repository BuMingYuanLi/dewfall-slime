// 双弧从玩家脚边交汇，回响和装备栏同步，敌人的命中提示始终在其上层。
export function bondArt(v,g){
  const info=g.bondBloom;
  if(!info)return;
  const t=(g.time-info.start)/.94;
  if(t<0||t>=1)return;
  const {color,accent,name}=info.link,c=v.ctx,z=v.zoom;
  const small=v.motion.matches,alpha=Math.min(1,(1-t)*4);
  const x=v.x(g.player.x),y=v.y(g.player.y);
  if(!small&&t<.65){
    const u=t/.65,scale=Math.sin(Math.PI*u);
    c.save();c.globalAlpha=scale*.87;
    c.translate(v.x(info.x),v.y(info.y)-4*z);c.scale(z,z*.66);
    c.rotate(u*3.55);
    for(const hue of [color,accent]){
      const r=26+51*u;
      c.rotate(Math.PI);c.fillStyle=hue;
      c.beginPath();c.arc(0,0,r,0,2.45);
      c.quadraticCurveTo(-r*.54,r*.84,0,r-9*scale);
      c.quadraticCurveTo(r*.95,r*.77,r,0);c.fill();
      if((v.fxDensity??1)>.58)for(let i=0;i<4;i++){
        c.save();c.rotate(i*.67+.25);c.translate(r+6+13*u,0);
        c.beginPath();c.moveTo(0,-7);c.lineTo(3,0);c.lineTo(0,7);c.lineTo(-3,0);c.fill();c.restore();
      }
    }
    c.restore();
  }
  c.save();c.globalAlpha=alpha;c.translate(x,y-(g.player.doll?148:58)*z-(small?4:t*11));c.textAlign='center';
  const px=Math.max(11,Math.min(16,v.h*.033));c.font='bold '+px+'px sans-serif';
  c.lineWidth=3;c.lineJoin='round';c.strokeStyle='#071723';c.strokeText(name,0,0);
  const grad=c.createLinearGradient(-2*px,0,2*px,0);
  grad.addColorStop(0,color);grad.addColorStop(.5,'#fffce5');grad.addColorStop(1,accent);
  c.fillStyle=grad;c.fillText(name,0,0);c.restore();
}
