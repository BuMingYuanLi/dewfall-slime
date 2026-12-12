// 剑痕依附在受击点。复用跳字的计时，碎片的位置由时间和入射方向决定。
const unit=x=>Math.min(1,Math.max(0,x)),pi=Math.PI;
const moon=['#040b27','#184be9','#6bdaff','#f4feff'];
const crown=['#3f041d','#ff0d32','#ff8450','#fff8dd'];
const flame=['#060a1d','#2334c7','#72beff','#eaf9ff'];
const frost=['#061135','#1944db','#99d9ff','#fafbff'];
const seal=['#0a1038','#3823e8','#84a7ff','#fffaff'];
const blood=['#051039','#074ec8','#86edff','#ffefff'];
// 刀路朝向按屏幕确定，避免左右斜斩随角色镜像后方向相同。
const blades={
  0:[pi*.268,moon],1:[pi*.732,moon],2:[-.07,moon],3:[pi*.5,flame],
  bladeWave:[-.67,moon],bladeRing:[.24,moon],royalWhirl:[-.33,frost],bladeRain:[pi*.46,frost],
  bladeBreak:[pi*.55,flame],bladeWeak:[-.93,seal],bladeDrain:[.84,blood],bladeEcho:[-1.02,frost]
};
function fill(c,tone,edge,width){
  c.closePath();
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  c.fillStyle=tone;c.fill();
}

// 朱锋、暗槽、净白切面不等宽。剑尖先拉长，收尾从刀背一侧抽走。
function nick(c,k,amount,bend,split){
  const y=bend;
  c.beginPath();c.moveTo(-21,y);
  c.quadraticCurveTo(-12,-6-y*.35,-2,-3);
  c.lineTo(-5,-6);c.lineTo(5,-3);c.lineTo(2,-5);
  c.quadraticCurveTo(10,-3,23,y*.28);
  c.quadraticCurveTo(10,.1,6,2.4);
  c.lineTo(9,3);c.lineTo(-1,3.4);c.lineTo(-6,5.5);c.lineTo(-4,3.2);
  c.quadraticCurveTo(-11,2.5,-21,y);
  fill(c,k[1],k[0],2.7);
  c.beginPath();c.moveTo(-19,y*.86);
  c.quadraticCurveTo(-7,-4-y*.49,3,-1.5);c.lineTo(-1,-3.5);
  c.lineTo(22,y*.28);c.quadraticCurveTo(8,-.4,-3,3.3);c.lineTo(-2,1.6);
  fill(c,k[2]);
  c.beginPath();c.moveTo(-14,y*.46);c.quadraticCurveTo(-3,-2.7-y*.14,17,y*.21);
  c.lineTo(5,.3);c.lineTo(2,1.7);c.lineTo(-2,.5);fill(c,k[3]);
  if(split){
    // 切开的碎痕沿两侧滑移，保留不规则断口。
    const d=amount*6;
    c.beginPath();c.moveTo(-16,-3-d);c.lineTo(-4,-8-d);c.lineTo(3,-6-d);
    c.lineTo(-5,-6-d);c.lineTo(-8,-4-d);
    c.moveTo(17,3+d);c.lineTo(6,6+d);c.lineTo(-6,6+d);c.lineTo(8,4+d);
    fill(c,k[2]);
  }
}

function splinters(c,k,t,angle,kind,heavy,finish){
  const n=finish?7:heavy?6:4;
  for(let i=0;i<n;i++){
    const seed=(i*.618+.27)%1,u=unit((t-i%3*.034)*(1+seed*.24));
    if(u>=1)continue;
    const side=i%2?-1:1,travel=u*(2-u),a=angle+side*(.44+seed*.97)+(i===3?pi:0);
    const reach=4+(10+seed*18+(finish?6:0))*travel;
    // 速度沿击退方向，飞行后半段受重力下坠。重斩压低弹出角度。
    const vx=Math.cos(a),vy=Math.sin(a),height=kind===3||kind==='bladeBreak'?14:8;
    const x=vx*reach,y=vy*reach*.75-height*4*u*(1-u)+12*u*u;
    const w=(1.1+seed*1.8)*(1-.65*u),len=2+(1-u)*(5+seed*6);
    c.save();c.translate(x,y);c.rotate(a+side*u*(i%3===0?3.7:.49));
    c.beginPath();c.moveTo(-len,0);c.lineTo(-1,-w);c.lineTo(w,.1);
    c.lineTo(w*.18,w*.91);c.lineTo(-len*.42,w*.26);fill(c,i%2?k[1]:k[2],k[0],1.5);
    c.beginPath();c.moveTo(-len*.59,0);c.lineTo(-1,-w*.95);c.lineTo(w,.1);fill(c,k[3]);
    c.restore();
  }
}

export function drawContact(view,fx,x,y,phase){
  const id=fx.cutKind,blade=blades[id];
  if(!blade||!Object.hasOwn(blades,id))return false;
  const c=view.ctx,calm=!!view.motion?.matches,q=view.fxDensity??1;
  const hard=fx.heavy||fx.finish,detail=!calm&&q>.57;
  const progress=unit(phase/(detail?(hard?.68:.52):.3));
  if(progress>=1)return true;
  const k=fx.damageClass==='true'?crown:blade[1];
  const t=calm?.14:progress,hit=unit(t*1.75),side=Math.cos(fx.angle||0)<0?-1:1;
  const angle=id==='bladeWave'||id==='bladeDrain'||id==='bladeRing'?side*blade[0]:blade[0];
  const scale=Math.max(.63,view.zoom)*(hard?1.2:1)*(q<.57?.84:1);
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.globalAlpha*=unit((1-progress)*2.6)*(calm?.66:.96);
  c.lineJoin='round';
  if(detail)splinters(c,k,t,fx.angle||0,id,fx.heavy,fx.finish);
  if(hit<1){
    const snap=1-(1-unit(hit*3))**3,release=unit((hit-.26)/.74);
    const bent=id==='bladeRing'||id==='bladeWave'||id===2;
    c.rotate(angle);c.translate(8*release*release-2*(1-snap),0);
    c.scale(.76+.28*snap-release*.31,(1-.91*release)*(id===3||id==='bladeBreak'?1.38:1));
    if(detail&&(id==='bladeEcho'||id==='bladeRain'||id==='bladeWeak')){
      c.save();
      if(id==='bladeRain')c.translate(-7,-8);
      c.rotate(id==='bladeRain'?.13:id==='bladeWeak'?-.38:1.58);
      c.scale(.72,.59);nick(c,k,hit,1,false);c.restore();
    }
    nick(c,k,hit,bent?8:1.3,detail&&(hard||id==='bladeBreak'));
  }
  c.restore();
  return true;
}
