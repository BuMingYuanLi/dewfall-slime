// 预警沿真实判定边界收口，保留圆环内侧的安全地面。落点碎片随地貌变换。
const tau=Math.PI*2;
const particles={
  forest:['#95d775','#fadd84',5],desert:['#e7a352','#ffedb0',3],
  city:['#7293ab','#ff9855',4],moon:['#a18ae0','#f1ddff',6],
  reef:['#5dd6cb','#d7fff6',7],frost:['#91cdff','#f6ffff',3],
  forge:['#db653c','#ffda7e',4],grove:['#ef83b2','#ffeebd',5]
};
function border(c,d,r,hole){
  c.beginPath();
  if(d){
    c.arc(d,0,r,-Math.PI/2,Math.PI/2);c.arc(0,0,r,Math.PI/2,Math.PI*1.5);
    c.closePath();
  }else{
    c.arc(0,0,r,0,tau);
    if(hole){c.moveTo(hole,0);c.arc(0,0,hole,0,tau,true);}
  }
}
function shards(c,d,r,h,p,land){
  const [body,tip,n]=particles[land]||particles.forest;
  for(let i=0;i<12;i++){
    const a=i*2.4,w=(i%3+2)*2;
    const v=(h+(r-h)*(.25+.55*p))*(i%2?-1:1);
    const x=d?d*i/11:Math.cos(a)*v,y=d?v*.54:Math.sin(a)*v;
    c.save();c.translate(x,y-Math.sin(p*Math.PI)*(18+i*3));
    c.rotate(a+p*2.8);c.beginPath();
    for(let j=0;j<n;j++)c.lineTo(Math.cos(j*tau/n)*w,Math.sin(j*tau/n)*w*1.8);
    c.closePath();c.fillStyle=body;c.fill();c.strokeStyle=tip;c.lineWidth=1.6;c.stroke();
    c.restore();
  }
}
export function drawSignatures(v,g){
  if(!g.duel)return;
  const c=v.ctx,z=v.zoom;
  for(const e of g.targets){
    const m=e.maneuver;
    if(!m||e.dead)continue;
    c.save();c.beginPath();
    const d=g.duel;
    c.rect(v.x(d.left),v.y(d.top),(d.right-d.left)*z,(d.bottom-d.top)*.71*z);c.clip();
    for(const q of m.zones){
      const dt=m.time-q.time,t=Math.min(1,(m.time-q.shown)/(q.time-q.shown||1));
      if(t<0||m.time>Math.max(q.time+.34,q.end||0))continue;
      const dx=q.b.x-q.a.x,dy=q.b.y-q.a.y,len=Math.hypot(dx,dy);
      c.save();c.translate(v.x(q.a.x),v.y(q.a.y));c.scale(z,.71*z);c.rotate(Math.atan2(dy,dx));
      const r=q.r,h=q.hole;
      const active=dt>=0,progress=Math.min(1,Math.max(0,dt/.34));
      c.globalAlpha=active&&q.kind!=='rush'?1-progress:1;
      border(c,len,r,h);
      c.fillStyle=active?m.color+'96':t>.75?'#e4513959':'#9129344a';c.fill('evenodd');
      c.strokeStyle='#271325bc';c.lineWidth=5/z;c.stroke();
      // 最后 0.18 秒仅提亮即将命中的轮廓，多个落点分别计时。
      const soon=!active&&dt>=-.18;
      c.strokeStyle=active?'#fff6c9':soon?'#fff8ba':'#ff9873';c.lineWidth=(soon?3.3:2)/z;c.stroke();
      if(!active){
        c.setLineDash([7,5]);c.strokeStyle='#ffedb1';c.lineWidth=1.65/z;
        border(c,len,h+(r-h)*Math.max(.04,1-t),0);c.stroke();c.setLineDash([]);
        if(len){
          for(let x=21;x<len-9;x+=49){
            c.beginPath();c.moveTo(x-6,-8);c.lineTo(x+3,0);c.lineTo(x-6,8);
            c.strokeStyle=m.color;c.lineWidth=3;c.stroke();
          }
        }else for(let i=0;i<8;i++){
          c.rotate(tau/8);c.beginPath();c.moveTo(r-1,-6);c.lineTo(r-12,0);c.lineTo(r-1,6);
          c.fillStyle=m.color;c.fill();
        }
      }else if(!v.motion.matches&&progress<1)shards(c,len,r,h,progress,d.land);
      c.restore();
    }
    c.restore();
  }
}
