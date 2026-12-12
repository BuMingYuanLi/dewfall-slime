const unit=x=>Math.max(0,Math.min(1,x));
function finish(c,color,edge,width=1){
  c.closePath();c.fillStyle=color;c.fill();
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
}
function bone(c,x,y,u,v,w,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function oval(c,x,y,w,h,fill,edge,lw){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);finish(c,fill,edge,lw);
}

// 战斗逻辑在起手时已经把 swordStep 推进到下一式。第四、五斩分别反腕回挑、交叉斜切。
// 以判定朝向为中心计算剑尖，握持、主刃、拖影和剥落的小碎片全部共用这条轨迹。
const smooth=t=>{const u=unit(t);return u*u*(3-2*u);};
function strokePath(pose,index,face){
  const side=Math.cos(pose.angle),depth=Math.sin(pose.angle),r=pose.reach||120;
  const toward=Math.abs(side)>.14?Math.sign(side):face;
  const wide=pose.kind===2,heavy=pose.kind===3,reverse=index===3;
  const dx=pose.kind===0?1:-1,dy=reverse?-1:1;
  const clockwise=wide?face:Math.sign(Math.abs(side)>.49?side*dy:-depth*dx)||face;
  return q=>{
    if(heavy){
      // 抬臂举过耳尖，借俯身之势将剑锋砸向扇区正中。
      const a=(1-q)*(1-q),b=2*q*(1-q),d=q*q;
      const bow=96+62*Math.max(0,-depth);
      return [toward*(-34*a+bow*b)+r*side*d,-149*a-(136+27*Math.max(0,-depth))*b+(r*depth*.71-6)*d];
    }
    const k=2*q-1;
    const skew=dx*side;
    const angle=pose.angle+k*clockwise*(wide?1.66:.97-.28*Math.max(0,k*skew));
    const reach=wide?r:r*(.98-.24*k*k+.20*k*skew);
    const lift=wide?20+4*Math.sin(q*Math.PI):22+5*Math.abs(side)-dy*k*(index===4?21:16)*Math.abs(side);
    return [reach*Math.cos(angle),reach*.71*Math.sin(angle)-lift];
  };
}
function swordTime(age,heavy){
  // 横斩的中心和重斩的落点都对应 0.13 秒的实际伤害时刻。
  return heavy?smooth((age-.057)/.073):smooth((age-.055)/.15);
}

// 输出以脚底为原点的局部坐标。躯干和手脚已按角色朝向归一，
// 剑尖与刀光使用镜像前的场景坐标，让移动中背向目标的反手剑仍指向真实目标。
export function swordMotion(p,t,calm=false){
  const pose=p.swordPose,age=t-(pose?.start??-1);
  const active=!!pose&&age>=0&&age<.38;
  const kind=active?pose.kind:0,heavy=kind===3,wide=kind===2;
  const index=active&&p.swordStep!==undefined?(p.swordStep+5)%6:kind===3?5:kind;
  const cross=active&&index===4,rise=active&&index===3;
  const dx=active?Math.cos(pose.angle):0;
  const face=active&&!p.moving&&Math.abs(dx)>.14?Math.sign(dx):p.flip?-1:1;
  const back=face*dx<-.15?-1:1;
  const path=active?strokePath(pose,index,face):null;
  const clock=calm?.13:age;
  const progress=active?swordTime(clock,heavy):0;
  const wind=active?smooth(clock/.056)*(1-smooth((clock-.056)/.068)):0;
  const force=active?smooth((clock-.063)/.067)*(1-smooth((clock-.154)/.114)):0;
  const follow=active?smooth((clock-.13)/.078)*(1-smooth((clock-.208)/.118)):0;
  const settle=active?smooth((clock-.236)/.069)*(1-smooth((clock-.305)/.075)):0;
  const power=calm?.23:1;
  const shiftX=power*back*(-6*wind+(heavy?14:wide?7:11)*force+6*follow-2*settle);
  const dip=power*((heavy?-6:4)*wind+(heavy?10:rise?-4:wide?7:3)*force+5*follow-2*settle);
  const tilt=power*back*(-.16*wind+(heavy?.37:wide?.15:.22)*force+.11*follow-.06*settle);
  const lead=power*back*((heavy?17:wide?9:14)*smooth(clock/.13)*(1-smooth((clock-.239)/.141))-3*wind);
  const lift=power*(6*wind+2.8*settle);
  let gripX=17,gripY=-36,tipX=87*face,tipY=-16;
  const sx=11+shiftX,sy=-52+dip;
  if(active){
    const [px,py]=path(progress);
    const mix=smooth(clock/(heavy?.057:.055))*(1-smooth((clock-(heavy?.209:.218))/(heavy?.171:.162)));
    const ux=px*face-sx,uy=py-sy,dist=Math.hypot(ux,uy)||1;
    const arm=Math.max(12,Math.min(33,dist-71));
    const wx=sx+ux*arm/dist,wy=sy+uy*arm/dist;
    gripX+=(wx-gripX)*mix;
    gripY+=(wy-gripY)*mix;
    // 拔剑和归架按角度插值，避免高举转身时剑身线性穿过手腕。
    const rest=Math.atan2(20,70),angle=Math.atan2(uy,ux);
    const delta=Math.atan2(Math.sin(angle-rest),Math.cos(angle-rest));
    const a=rest+mix*delta;
    const length=Math.hypot(70,20)*(1-mix)+(dist-arm)*mix;
    if(mix===1){tipX=px;tipY=py;}
    else{tipX=(gripX+length*Math.cos(a))*face;tipY=gripY+length*Math.sin(a);}
  }
  const u=gripX-sx,v=gripY-sy,d=Math.hypot(u,v)||1;
  const fold=Math.sqrt(Math.max(0,17*17-d*d*.25))*(back<0?-.78:.78);
  const elbowX=sx+u*.5-v/d*fold,elbowY=sy+v*.5+u/d*fold;
  const offX=-15+shiftX*.6+7*wind-(wide?14:8)*force+5*follow;
  const offY=-35+dip-6*wind-(cross?16:6)*force+4*follow;
  return {active,kind,index,face,progress,wind,force,follow,settle,tipX,tipY,gripX,gripY,
    elbowX,elbowY,offX,offY,shiftX,dip,tilt,lead,lift,path,age,calm};
}

function ghostEdge(c,tip,handX,handY,sun,opacity){
  const dx=tip[0]-handX,dy=tip[1]-handY;
  c.save();c.globalAlpha*=opacity;
  c.translate(handX,handY);c.rotate(Math.atan2(dy,dx));
  c.scale(Math.max(1,Math.hypot(dx,dy))/80,1);
  c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(53,-16,80,0);
  c.quadraticCurveTo(60,-3,41,3);c.lineTo(46,-1);c.lineTo(19,4);
  finish(c,sun?'#ff1f45':'#387dff',sun?'#821938':'#080e31',1.34);
  c.beginPath();c.moveTo(28,-2);c.quadraticCurveTo(57,-11,79,0);
  c.quadraticCurveTo(54,-6,28,-2);finish(c,sun?'#fff296':'#ccf9ff');
  c.restore();
}
// 调用时画布已经移动到角色脚底并按 zoom 缩放，需在镜像人物与身体之前画刀光。
export function drawRoyalSlash(view,motion,sun=false){
  const {active,path,age,calm,kind,face}=motion;
  if(!active||age<.055||age>=.373)return;
  const c=view.ctx,heavy=kind===3,wide=kind===2;
  const detail=!calm&&(view.fxDensity??1)>.55;
  const q=calm?1:swordTime(age,heavy);
  const tail=calm?0:smooth((age-(heavy?.185:.177))/.208);
  if(q-tail<.025)return;
  const fade=1-smooth((age-.224)/.151);
  const gold=sun?'#ffc38c':'#9dedff',white='#f8fcff',shade=sun?'#711332':'#02061c',deep=sun?'#db1744':'#0a1b5d';
  const hue=sun?'#ff213a':'#134de6',rim=sun?'#ff8a6a':'#6bd5ff';
  c.save();c.lineCap=c.lineJoin='round';c.globalAlpha*=fade*(calm?.69:.96);
  // 鬼影的肘、腕和残剑比本体晚半拍挥出，脸和衣服稍后正常覆盖。
  if(!calm&&q>.13){
    const u=q*.69,v=path(u);
    const handX=face*8+v[0]*.26,handY=-36+v[1]*.26;
    if(sun){
      const x=handX-10*face,y=handY-9;
      bone(c,-face*14,-54,x,y,12,'#bd144586');
      bone(c,x,y,handX,handY,9,'#ff4c3cb8');
      oval(c,handX,handY,6,6,'#ffb87dce','#bc2346',1.8);
    }
    ghostEdge(c,v,handX,handY,sun,sun?.81:.51);
    if(detail)ghostEdge(c,path(q*.36),face*8,-34,sun,.36);
  }
  const n=detail?(wide?26:20):13;
  const width=(heavy?42:wide?30:33)*(sun?1.16:1)*(1-.40*tail);
  // 朝向握柄一侧加厚，外侧始终贴合剑尖；斩击首尾削尖。
  const verts=[];
  const [mx,my]=path(.5),[nextX,nextY]=path(.51);
  const sign=Math.sign((nextY-my)*mx-(nextX-mx)*(my+18))||face;
  for(let i=0;i<=n;i++){
    const f=i/n,u=tail+(q-tail)*f;
    const [x,y]=path(u),[x1,y1]=path(u+.002);
    const vx=x1-x,vy=y1-y,d=Math.hypot(vx,vy)||1;
    const k=width*sign*Math.pow(Math.max(0,Math.sin(Math.PI*f)),.62)*(.77+.38*f)/d;
    verts.push([x,y,-vy*k,vx*k]);
  }
  function band(a,b,color,border,lo=0,hi=n,ragged=false){
    c.beginPath();
    for(let i=lo;i<=hi;i++){
      const [x,y,dx,dy]=verts[i];
      if(i===lo)c.moveTo(x+dx*a,y+dy*a);else c.lineTo(x+dx*a,y+dy*a);
    }
    for(let i=hi;i>=lo;i--){
      const [x,y,dx,dy]=verts[i],k=ragged&&i%5===3?b*.58:b;
      c.lineTo(x+dx*k,y+dy*k);
    }
    c.closePath();finish(c,color,border,2.28);
  }
  if(sun&&!calm)band(1.09,1.31,'#327affbc');
  band(-.065,1,deep,shade,0,n,true);
  band(-.01,.71,hue,null,0,n,true);
  band(.04,.41,rim);
  band(.07,.23,white);
  if(detail){
    band(.71,.78,gold,null,Math.floor(n*.32),n-1);
    band(-.24,-.17,sun?'#86dfff':'#509bff',null,1,Math.floor(n*.64));
    // 刃腹留出深色断口，让高速运动时仍有明确的锐边。
    for(let i=4;i<n-1;i+=5){
      const [x,y,dx,dy]=verts[i],v=verts[i-2];
      c.beginPath();c.moveTo(x+dx*.44,y+dy*.44);c.lineTo(x+dx*.83,y+dy*.83);
      c.lineTo(v[0]+v[2]*.67,v[1]+v[3]*.67);finish(c,shade);
    }
  }
  // 重斩砸下时在落点扯出两片开叉刃痕；回挑与回身扫切的副笔从内圈卷出。
  if(heavy&&age>=.125){
    const [tx,ty]=path(1),burst=calm?.42:unit((age-.125)/.19);
    c.save();c.translate(tx,ty);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const d=28+22*burst;
      c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(d*.44,-2,d,-18-15*burst);
      c.lineTo(d*.59,2);c.lineTo(d*.78,1);c.lineTo(d*.33,8);
      finish(c,hue,shade,2);
      c.beginPath();c.moveTo(3,1);c.lineTo(d*.71,-8);c.lineTo(d*.34,4);finish(c,white);
      if(detail){
        c.beginPath();c.moveTo(8,-6);c.lineTo(16,-32-27*burst);
        c.lineTo(19,-23-12*burst);finish(c,gold,shade,1.55);
      }
      c.restore();
    }
    c.restore();
  }else if(detail&&(wide||motion.index>=3)){
    c.save();c.scale(wide?.72:.8,wide?.72:.8);
    c.globalAlpha*=.85;band(.025,.36,sun?'#ff213a':'#286bfc',shade,1,n-2);
    band(.04,.17,sun?gold:white,null,2,n-2);
    c.restore();
  }
  if(age>=.12&&!calm){
    const travel=unit((age-.12)/.25);
    for(let j=0;j<(detail?8:4);j++){
      const u=(j+.6)*.118;
      if(u>q)continue;
      const [x,y]=path(u),[a,b]=path(u+.025);
      const spin=Math.atan2(b-y,a-x)+sign*(j%2?.62:-.5);
      const fall=travel*travel*17,reach=travel*(15+(j%3)*12);
      c.save();c.translate(x+Math.cos(spin)*reach,y+Math.sin(spin)*reach+fall);
      c.rotate(spin);const s=1.03-.67*travel;c.scale(s,s);
      c.beginPath();c.moveTo(-14,0);c.lineTo(3,-3.5);c.lineTo(9,0);c.lineTo(0,3);
      finish(c,j%2?rim:gold,shade,1.1);
      c.restore();
    }
  }
  c.restore();
}
