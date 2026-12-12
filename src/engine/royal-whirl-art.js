// 回旋斩。笔触以「落后刀尖的角步数、距足底的百分比」成对记录。
// 负角步表示直切到缺口，其余段沿切向连接。尾巴随挥剑展开，收刀时折回。
const ink=['#040921','#0c1850','#1639b7','#207ffd','#52dfff','#f3ffff','#98eaff'];
const blood=['#23061c','#6f072b','#c90831','#ff2e36','#ff8556','#fff6db','#8ae4ff'];
const turn=Math.PI*2,unit=x=>Math.max(0,Math.min(1,x));
const xs=new Float64Array(64),ys=new Float64Array(64);
let lastStep=0;
function angles(step){
  if(step===lastStep)return;
  lastStep=step;
  const x=Math.cos(step),y=Math.sin(step);
  xs[0]=1;ys[0]=0;
  for(let i=1;i<xs.length;i++){
    xs[i]=xs[i-1]*x+ys[i-1]*y;
    ys[i]=ys[i-1]*x-xs[i-1]*y;
  }
}

function brush(c,path,tone,width,edge){
  let a=path[0],r=100+(path[1]-100)*width;
  c.beginPath();c.moveTo(xs[a]*r,ys[a]*r);
  for(let i=2;i<path.length;i+=2){
    const b=Math.abs(path[i]),s=100+(path[i+1]-100)*width;
    const x=xs[b]*s,y=ys[b]*s;
    if(path[i]<0)c.lineTo(x,y);
    else{
      const arc=(b-a)*lastStep;
      // 短弧的三次曲线控制柄，径向增量连续，远端自然收尖。
      const bend=arc*(1+arc*arc/48)/3,dr=(s-r)/3;
      c.bezierCurveTo(xs[a]*(r+dr)+ys[a]*r*bend,ys[a]*(r+dr)-xs[a]*r*bend,
        x-xs[b]*dr-ys[b]*s*bend,y-ys[b]*dr+xs[b]*s*bend,x,y);
    }
    a=b;r=s;
  }
  c.closePath();c.fillStyle=tone;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=1.33;c.stroke();}
}

// 首刀背锋撕开，回刀压低至内沿，留出一条透底裂隙。
const spine=[0,100, 9,100,18,99,27,97,37,91, 28,93,-31,90,22,87,
  -26,83,16,84,-19,80,10,82,-15,75,6,83,-9,77,3,89,-5,84,0,100];
const core=[0,100, 9,99,19,98,30,95, 21,92,-24,90,15,89,-20,85,
  9,86,-12,82,4,88,-6,85,0,100];
const face=[0,100, 9,99,18,98,27,96, 18,95,-21,93,11,92,-16,89,
  7,91,-9,88,2,95,-3,92,0,100];
const edge=[1,100, 11,99,20,98, 12,96,-15,95,6,95,-9,94,1,100];
const white=[1,100, 8,99,15,98, 10,97,-12,96,6,97,1,100];
const splinter=[5,85,11,82,17,83, 13,80,-16,78,9,80,-11,77,5,85];
const frost=[7,84,14,82, 11,81,-12,80,7,84];
const torn=[6,78,14,72,21,74,30,83, 23,73,-25,72,18,66,-20,69,
  12,67,-16,64,7,72,-9,69,6,78];
const fire=[8,75,15,71,24,76, 18,69,-20,71,13,69,-15,67,8,75];
const tip=[0,100,3,93,-2,93,6,86,-3,89,0,100];
const chip=[10,96,14,95,-12,94,17,94,-12,93,10,96];
const tail=[19,102,28,101,38,96,48,86, 36,96,-38,93,29,99,-32,97,19,102];
const wisp=[22,88,32,89,43,84, 34,86,-36,84,28,87,22,88];
const crest=[2,104,8,103,17,102, 9,105,-12,106,6,106,2,104];
const peel=[17,78,24,82,33,90, 24,81,-26,81,20,78,17,78];

function fragments(c,k,q,phase,second){
  // 每片从刃线刚经过的位置飞出，先沿切线滑行再向外散落。
  for(let i=0;i<12;i++){
    const birth=(i+.35)/12;
    if(q<=birth)break;
    const seed=(i*.618+(second?.31:.06))%1;
    const age=(phase-birth*1.72/(1.57+Math.sqrt(2.4649-2.28*birth)))/(.16+.12*seed);
    if(age<=0||age>=1)continue;
    const a=turn*(birth-q)+(.22+.31*seed)*age;
    const r=88+seed*10+(8+11*seed)*age*age;
    const len=(6+seed*12)*(1-age),w=(1-age)*(1+seed*1.7);
    c.save();c.rotate(a);c.translate(r,0);c.rotate(-seed*.5+age*.59);
    c.beginPath();c.moveTo(0,-len);c.lineTo(w,0);c.lineTo(-w*.22,len*.31);
    c.lineTo(-w*.85,-len*.26);c.closePath();
    c.fillStyle=i%4===0?k[6]:i%3?k[5]:k[4];c.fill();
    c.restore();
  }
}

// 人物手腕和刀光共用同一条加速曲线，末段给碎光留出消隐时间。
function progress(phase){
  const u=unit(phase/.86);
  return u+.57*u*(1-u);
}
export function turnBlade(m,fx,phase){
  if(m.calm||phase<0||phase>.9)return;
  const sign=fx.index?-1:1,q=progress(phase);
  const angle=fx.angle+sign*turn*q,dx=Math.cos(angle)*m.face,dy=Math.sin(angle);
  const k=unit(phase*13)*unit((.9-phase)*5);
  // 抬肩、屈肘、转腕，双脚与衣摆反向借力。保留下一次普攻的原始刃路和判定。
  m.tilt+=k*(.18*dx+.05*sign);m.dip+=k*(1.6+dy);
  m.shiftX+=k*dx*2.5;m.lead+=k*sign*dx*3.6;
  m.offX-=k*dx*4;m.offY+=k*(dy*4-2);
  const sx=7+m.shiftX,sy=-19+m.dip;
  m.gripX+=k*(sx+dx*12-m.gripX);m.gripY+=k*(sy+4+dy*7.5-m.gripY);
  const u=m.gripX-sx,v=m.gripY-sy,d=Math.hypot(u,v)||1;
  const bend=Math.sqrt(Math.max(0,56-d*d*.25))*(dx<-.4?-1:1);
  m.elbowX=sx+u*.5-v/d*bend;m.elbowY=sy+v*.5+u/d*bend;
  const a=Math.atan2(m.tipY-m.gripY,m.tipX*m.face-m.gripX);
  const diff=Math.atan2(dy*.71,dx)-a;
  const direction=a+Math.atan2(Math.sin(diff),Math.cos(diff))*k;
  m.tipX=(m.gripX+32*Math.cos(direction))*m.face;
  m.tipY=m.gripY+32*Math.sin(direction);
}

export function drawWhirl(view,fx,x,y,phase,front=false){
  if(!(fx.r>0)||!(phase>=0&&phase<1))return;
  const c=view.ctx,s=fx.r*view.zoom/100,second=fx.index===1;
  const calm=!!view.motion?.matches,density=view.fxDensity??1;
  const detail=!calm&&density>.6,k=fx.royal?blood:ink;
  const q=progress(phase),sign=second?-1:1;
  const release=unit((phase-.79)/.21);
  const extent=1-.84*(1-unit(q*1.92))**3;
  const width=(second?1.07:.94)*(1-.47*release*release);
  angles((second?.097:.086)*extent*(1-.6*release*release));

  // 先在屏幕空间切近景和远景，再旋转刀光。分界对齐设备像素，避免半透明接缝。
  const dpr=view.dpr||1,cut=(Math.round(y*dpr)/dpr-y)/(.71*s);
  c.save();c.translate(x,y);c.scale(s,.71*s);
  c.beginPath();c.rect(-136,cut+(front?0:-136),272,136);c.clip();
  c.rotate((fx.angle||0)+sign*turn*(calm?.8:q));c.scale(1,sign);c.lineJoin='round';
  c.globalAlpha*=(calm?.44:.63+.29*density)*(.26+.74*unit(phase*14))*(1-release**2);
  if(detail){
    brush(c,tail,k[3],width);
    brush(c,wisp,k[6],width);
    brush(c,crest,k[4],width);
    brush(c,peel,k[3],width);
  }
  if(second){
    brush(c,torn,k[2],width,k[0]);
    brush(c,fire,k[4],width);
  }
  brush(c,spine,k[1],width,k[0]);
  brush(c,core,k[2],width);
  brush(c,face,k[3],width);
  brush(c,edge,k[4],width);
  brush(c,white,k[5],width);
  brush(c,tip,k[5],width);
  if(detail){
    brush(c,splinter,k[3],width);
    brush(c,chip,k[1],width);
    fragments(c,k,q,phase,second);
  }
  if(detail||fx.royal)brush(c,frost,k[6],width);
  c.restore();
}
