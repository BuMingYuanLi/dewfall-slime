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
// 以判定朝向计算刀光外缘。长锋影响扇面，实体剑与关节长度固定。
const smooth=t=>{const u=unit(t);return u*u*(3-2*u);};
function strokePath(pose,index,face){
  const side=Math.cos(pose.angle),depth=Math.sin(pose.angle),r=pose.reach||120;
  const toward=Math.abs(side)>.14?Math.sign(side):face;
  const wide=pose.kind===2,heavy=pose.kind===3,reverse=index===3;
  const dx=pose.kind===0?1:-1,dy=reverse?-1:1;
  const clockwise=wide?face:Math.sign(Math.abs(side)>.49?side*dy:-depth*dx)||face;
  return (q,out=[])=>{
    if(heavy){
      // 抬臂举过耳尖，借俯身之势将剑锋砸向扇区正中。
      const a=(1-q)*(1-q),b=2*q*(1-q),d=q*q;
      const bow=.84*r+50*Math.max(0,-depth);
      out[0]=toward*(-22*a+bow*b)+r*side*d;
      out[1]=-90*a-(88+33*Math.max(0,-depth))*b+(r*depth*.71-5)*d;
      return out;
    }
    const k=2*q-1;
    const skew=dx*side;
    const angle=pose.angle+k*clockwise*(wide?1.66:.97-.28*Math.max(0,k*skew));
    const reach=wide?r:r*(.98-.24*k*k+.20*k*skew);
    const lift=wide?10+3*Math.sin(q*Math.PI):11+4*Math.abs(side)-dy*k*(index===4?16:12)*Math.abs(side);
    out[0]=reach*Math.cos(angle);out[1]=reach*.71*Math.sin(angle)-lift;
    return out;
  };
}
function swordTime(age,heavy){
  // 横斩的中心和重斩的落点都对应 0.13 秒的实际伤害时刻。
  return heavy?smooth((age-.057)/.073):smooth((age-.055)/.15);
}

// 输出以脚底为原点的局部坐标。躯干和手脚已按角色朝向归一，
// 剑尖与刀光使用镜像前的场景坐标，让移动中背向目标的反手剑仍指向真实目标。
export function swordMotion(p,t,calm=false){
  const pose=p.swordPose,age=(t-(pose?.start??-1))*(pose?.rate||1);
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
  const shiftX=power*back*(-2.5*wind+(heavy?4.6:wide?2.8:4)*force+1.9*follow-.86*settle);
  const dip=power*((heavy?-2.4:1.7)*wind+(heavy?3.1:rise?-1.8:wide?2.3:1.1)*force+1.4*follow-.9*settle);
  const tilt=power*back*(-.12*wind+(heavy?.23:wide?.11:.16)*force+.07*follow-.043*settle);
  const lead=active?power*back*((heavy?6.7:wide?4:5.6)*smooth(clock/.13)*(1-smooth((clock-.239)/.141))-1.3*wind):0;
  const lift=power*(2.8*wind+1.24*settle);
  let gripX=10,gripY=-13,tipX=41*face,tipY=-6;
  const sx=7+shiftX,sy=-21+dip;
  if(active){
    const [px,py]=path(progress);
    const mix=smooth(clock/(heavy?.057:.055))*(1-smooth((clock-(heavy?.209:.218))/(heavy?.171:.162)));
    // 抬腕时从脸侧绕出；反手剑从下颏前通过，剑尖的方向单独对准刀光。
    const ux=px*face-sx,uy=py-sy,dist=Math.hypot(ux,uy)||1;
    const up=Math.max(0,-uy/dist),side=ux/dist;
    const ax=side*12.8+up*5,ay=4+uy/dist*8.7+up*3.2;
    const limit=Math.min(1,13.6/(Math.hypot(ax,ay)||1));
    gripX+=(sx+ax*limit-gripX)*mix;
    gripY+=(sy+ay*limit-gripY)*mix;
    const rest=Math.atan2(7,31),angle=Math.atan2(py-gripY,px*face-gripX);
    const delta=Math.atan2(Math.sin(angle-rest),Math.cos(angle-rest));
    const a=rest+mix*delta,length=Math.hypot(31,7);
    tipX=(gripX+length*Math.cos(a))*face;tipY=gripY+length*Math.sin(a);
  }
  const u=gripX-sx,v=gripY-sy,d=Math.hypot(u,v)||1;
  const fold=Math.sqrt(Math.max(0,7.1*7.1-d*d*.25))*(back<0?-.87:.87);
  const elbowX=sx+u*.5-v/d*fold,elbowY=sy+v*.5+u/d*fold;
  const offX=-10+shiftX+3*wind-(wide?7:4.2)*force+2*follow;
  const offY=-13+dip-2.3*wind-(cross?6.2:2.4)*force+1.3*follow;
  return {active,kind,index,face,progress,wind,force,follow,settle,tipX,tipY,gripX,gripY,
    elbowX,elbowY,offX,offY,shiftX,dip,tilt,lead,lift,path,age,calm};
}

// 只复用一次挥刀中暂存的采样值。外部调用 path(q) 得到的点仍相互独立。
const strip=Array.from({length:27},()=>[0,0,0,0]);
const pos=[0,0],tangent=[0,0];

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
    const u=q*.69,v=path(u,pos);
    const shoulder=face*6,arm=13/(Math.hypot(v[0]-shoulder,v[1]+21)||1);
    const handX=shoulder+(v[0]-shoulder)*arm,handY=-21+(v[1]+21)*arm;
    if(sun){
      const x=handX-5*face,y=handY-4;
      bone(c,-face*6,-23,x,y,6,'#bd144586');
      bone(c,x,y,handX,handY,5,'#ff4c3cb8');
      oval(c,handX,handY,3.4,3.4,'#ffb87dce','#bc2346',1.2);
    }
    ghostEdge(c,v,handX,handY,sun,sun?.74:.39);
    if(detail)ghostEdge(c,path(q*.36,pos),face*5,-15,sun,.33);
  }
  const n=detail?(wide?26:20):13;
  const width=(heavy?45:wide?36:37)*(sun?1.16:1)*(1-.40*tail);
  // 朝向握柄一侧加厚，外侧始终贴合剑尖；斩击首尾削尖。
  const verts=strip;
  const [mx,my]=path(.5,pos),[nextX,nextY]=path(.51,tangent);
  const sign=Math.sign((nextY-my)*mx-(nextX-mx)*(my+11))||face;
  for(let i=0;i<=n;i++){
    const f=i/n,u=tail+(q-tail)*f;
    const [x,y]=path(u,pos),[x1,y1]=path(u+.002,tangent);
    const vx=x1-x,vy=y1-y,d=Math.hypot(vx,vy)||1;
    const k=width*sign*Math.pow(Math.max(0,Math.sin(Math.PI*f)),.62)*(.77+.38*f)/d;
    const v=verts[i];v[0]=x;v[1]=y;v[2]=-vy*k;v[3]=vx*k;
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
  // 内锋从实际剑尖发出，贴着前一段剑路向后卷起。归架后只留悬空残月。
  const join=calm?1:1-smooth((age-.198)/.042);
  if(join>0){
    const tipX=motion.tipX,tipY=motion.tipY;
    const stop=calm&&!heavy?n*.5:n;
    const [x,y]=calm?path(motion.progress,pos):verts[n];
    const v=verts[Math.floor(stop*.63)],w=verts[Math.floor(stop*.3)];
    const mx=(x+tipX)*.5,my=(y+tipY)*.5;
    c.save();c.globalAlpha*=join;
    c.beginPath();c.moveTo(tipX,tipY);
    c.quadraticCurveTo(mx+v[2]*.26,my+v[3]*.26,x,y);
    c.quadraticCurveTo(v[0],v[1],w[0]+w[2],w[1]+w[3]);
    c.bezierCurveTo(v[0]+v[2]*.7,v[1]+v[3]*.7,mx+v[2],my+v[3],tipX,tipY);
    finish(c,deep,shade,1.8);
    c.beginPath();c.moveTo(tipX,tipY);
    c.quadraticCurveTo(mx+v[2]*.35,my+v[3]*.35,x,y);
    c.quadraticCurveTo(v[0]+v[2]*.21,v[1]+v[3]*.21,v[0]+v[2]*.61,v[1]+v[3]*.61);
    c.quadraticCurveTo(mx+v[2]*.75,my+v[3]*.75,tipX,tipY);
    finish(c,rim);
    c.restore();
  }
  if(sun&&!calm)band(1.09,1.31,'#327affbc');
  // 分裂的弧线从主刃下方追上来。只向内旋，不虚增判定距离。
  if(detail&&q>.2){
    c.save();c.translate(0,-9);c.rotate(-sign*(.19+.17*tail));c.scale(.79,.77);
    c.translate(0,9);c.globalAlpha*=.81;
    band(-.03,.36,hue,shade,0,n-3,true);
    band(.05,.16,gold,null,1,n-4);
    c.rotate(-sign*.16);c.scale(.81,.84);
    band(.1,.36,rim,null,0,n-5,true);
    c.restore();
  }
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
      const [a,b,nx,ny]=verts[i+1];
      c.beginPath();c.moveTo(x+dx*.93,y+dy*.93);
      c.lineTo(a+nx*.65,b+ny*.65);
      c.lineTo(x+dx*1.33,y+dy*1.33);c.lineTo(x+dx*1.13,y+dy*1.13);
      c.lineTo(v[0]+v[2]*1.29,v[1]+v[3]*1.29);
      finish(c,hue,shade,1.26);
    }
  }
  // 重斩砸下时在落点扯出两片开叉刃痕；回挑与回身扫切的副笔从内圈卷出。
  if(heavy&&age>=.125){
    const [tx,ty]=path(1,pos),burst=calm?.42:unit((age-.125)/.19);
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
      const [x,y]=path(u,pos),[a,b]=path(u+.025,tangent);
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
