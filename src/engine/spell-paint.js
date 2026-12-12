import {actives} from '../data/skills.js';
import {spells,crests} from '../data/spell-art.js';
const TAU=Math.PI*2;

// 不使用加色叠加，避免多层光效堆成白斑。贴图未解码时仍有轨迹和判定线。
export function stamp(c,asset,name,x,y,w,h,opacity,angle=0){
  const img=asset('fxInk_'+name);
  if(!img?.naturalWidth||opacity<=0)return;
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=opacity;
  c.drawImage(img,-w/2,-h/2,w,h);c.restore();
}

export function density(game){
  const load=game.fx.length+game.shots.length*.6+game.dives.length*2;
  return Math.max(.36,1/(1+Math.max(0,load-18)*.025));
}

// 出招只读施放时间，避免用粒子队列重复计时或改变冷却。
// 细弧保留开口，印记绘制在实体和敌方警告下层。
export function casting(view,game,asset){
  const quality=view.fxDensity;
  if(quality<.64||view.motion.matches||!game.active?.size)return;
  const c=view.ctx,z=view.zoom,p=game.player;
  const x=view.x(p.x),y=view.y(p.y);
  for(const [id,skill] of game.active){
    const parts=spells[id],age=game.time-skill.firedAt;
    if(!parts||!(age>=0&&age<.27))continue;
    const u=age/.27,ease=1-(1-u)**3;
    const r=z*(22+24*ease),a=skill.angle??0;
    const {school,branches}=actives[id];
    const directed=school==='shot'||school==='chain'||branches?.includes('shot')||branches?.includes('chain');
    c.save();c.translate(x,y);c.scale(1,.71);c.rotate(a);
    c.globalAlpha=.77*quality*(1-u*u);c.lineCap='round';
    c.lineWidth=Math.max(1,z*(2.5-1.7*u));
    for(let i=0;i<parts.length;i++){
      const [name,color]=parts[i],rad=r+i*6*z;
      c.strokeStyle=color;c.beginPath();
      if(directed){
        // 射击和连锁向本次索敌方向展开双翼。
        for(const side of [-1,1]){
          c.moveTo(-rad*.57,side*rad*.47);
          c.quadraticCurveTo(rad*.55,side*rad*.99,rad*(.78+.45*ease),side*rad*.09);
        }
      }else{
        for(let j=0;j<3;j++){
          const start=j*TAU/3+(i?-1:1)*ease*.96;
          c.moveTo(rad*Math.cos(start),rad*Math.sin(start));
          c.arc(0,0,rad,start,start+1.14);
        }
      }
      c.stroke();
      if(quality>.78){
        const angle=directed?(i?-.32:.32):i*Math.PI+ease;
        stamp(c,asset,name,rad*Math.cos(angle),rad*Math.sin(angle),19*z,24*z,.83,angle);
      }
    }
    c.restore();
  }
}

// 落点余韵只绘制一次。融合沿用两种材料的纹样和色调，避免重复铺满范围。
function accent(c,parts,r,t,angle,big,z){
  const [,tone,path]=parts[0],edge=parts[1]?.[1]||'#fffde8';
  const u=1-(1-t)**3,front=Math.max(0,1-t*1.54),lift=Math.sin(Math.PI*t);
  const blade=path==='sweep'||path==='sickle';
  const ice=path==='splinter'||path==='thread'||path==='spike'||path==='facet';
  const feather=path==='flit'||path==='flutter'||path==='dance'||path==='lotus'||path==='bloom'||path==='dive';
  const tunnel=path==='inward',echo=path==='ripple'||parts[1]?.[2]==='ripple'||path==='echo'||path==='chord';
  c.save();c.scale(1,.71);c.lineCap='round';c.lineJoin='round';
  if(big||echo||blade){
    c.save();c.rotate(angle+(blade?5.1:tunnel?-2.8:1.05)*u);
    const radius=r*(tunnel?1-.72*u:.39+.61*u);
    c.strokeStyle=tone;c.lineWidth=Math.max(1.1*z,Math.min(5*z,r*.06)*(1-t));
    if(blade){
      // 一道由宽至尖的弯月刃光，连续扫过两个象限。
      c.fillStyle=tone;c.beginPath();c.arc(0,0,radius,-2.36,.5);
      c.arc(.08*radius,-.12*radius,.86*radius,.72,-2.26,true);
      c.closePath();c.fill();
      c.strokeStyle=edge;c.lineWidth=1.5*z;
      c.beginPath();c.arc(0,0,radius,-2.25,.49);c.stroke();
    }else{
      c.beginPath();
      for(let i=0;i<4;i++){
        const a=i*TAU/4;
        c.moveTo(radius*Math.cos(a),radius*Math.sin(a));
        c.arc(0,0,radius,a,a+.92);
      }
      c.stroke();
      if(echo){
        c.strokeStyle=edge;c.lineWidth=1.3*z;c.globalAlpha*=.8;
        c.beginPath();c.arc(0,0,radius*(.48+.32*t),0,TAU);c.stroke();
      }
    }
    c.restore();
  }
  // 一条合并路径绘制同组碎片，随时间抛起、回落。序号取样与玩法随机数隔离。
  const count=big?8:5,spread=path==='splinter'||path==='needle'||path==='arrow';
  c.globalAlpha*=big?.79:.94;c.fillStyle=tone;c.strokeStyle=edge;c.lineWidth=.86*z;c.beginPath();
  for(let i=0;i<count;i++){
    const seed=(i*.618+.17)%1;
    const a=angle+(spread?(i/(count-1)-.5)*2.8:i*TAU/count)+seed*.25+(feather?.87:0)*u;
    const flight=tunnel?1-u:u;
    const reach=r*(.19+flight*(.48+.27*seed)),h=Math.min(big?22*z:10*z,r*.43)*(.53+seed*.78)*(1-.64*t);
    const x=Math.cos(a)*reach,y=Math.sin(a)*reach-lift*h*(ice?1.24:1.96);
    const dir=ice&&big?-Math.PI/2+.41*Math.cos(a):feather?a+t*2.8:a;
    const dx=Math.cos(dir)*h,dy=Math.sin(dir)*h,w=ice?.32:.2;
    c.moveTo(x-dx*.36,y-dy*.36);
    if(feather){
      c.quadraticCurveTo(x-dy*.71,y+dx*.71,x+dx,y+dy);
      c.quadraticCurveTo(x+dy*.43,y-dx*.43,x-dx*.36,y-dy*.36);
    }else{
      c.lineTo(x-dy*w,y+dx*w);c.lineTo(x+dx,y+dy);c.lineTo(x+dy*w,y-dx*w);
    }
    c.closePath();
  }
  c.fill();c.stroke();
  if(front>0&&!big){
    const h=r*.78*front;
    c.globalAlpha*=front;c.fillStyle=edge;c.rotate(angle);
    c.beginPath();c.moveTo(h,0);c.lineTo(h*.17,h*.09);c.lineTo(0,h*.55);c.lineTo(-h*.17,h*.09);
    c.lineTo(-h,0);c.lineTo(-h*.17,-h*.09);c.lineTo(0,-h*.55);c.lineTo(h*.17,-h*.09);c.closePath();c.fill();
  }
  c.restore();
}

function motif(c,asset,part,r,t,angle,detail){
  const [name,color,path]=part, ease=t*(2-t),spin=detail?ease:0;
  const h=r*(.65+.39*ease),lift=Math.sin(Math.PI*t)*r;
  const draw=(x,y,size,a=0,ratio=1,alpha=1)=>stamp(c,asset,name,x,y,size,size*ratio,alpha,a);
  const orbit=(n,rad,size,rotation,upright=false)=>{
    for(let i=0;i<n;i++){
      const a=rotation+i*TAU/n;
      draw(Math.cos(a)*rad,Math.sin(a)*rad*.71-(upright?size*.32:0),size,upright?0:a+1.57);
    }
  };
  switch(path){
    case 'splinter': orbit(detail?4:2,r*ease,.69*h,angle);break;
    case 'ripple': draw(0,0,h*1.96,spin*.33,.69);draw(0,0,h*1.1,-spin,.69);break;
    case 'thread': draw(0,0,h*1.9,angle,.27);draw(0,0,h*1.14,-angle,.58);break;
    case 'lotus': orbit(detail?6:3,r*ease*.64,.71*h,spin*.5,true);break;
    case 'flit': draw(-h*(1-ease),-lift*.55,1.72*h,angle-spin);break;
    case 'sweep': draw(0,0,h*2.04,spin*4,.77);break;
    case 'bloom': orbit(detail?5:3,r*ease,h*.59,spin);break;
    case 'orbit': orbit(detail?8:4,r*.97,h*(.13+.15*Math.sin(Math.PI*t)),spin*.31,true);break;
    case 'inward': draw(0,0,r*(2-1.42*ease),-spin*4,.78);break;
    case 'dance': draw(0,0,2*h,spin*2,.81);orbit(3,h,.32*h,-spin*2);break;
    case 'splash': draw(0,-lift*.21,h*1.6,angle*.16+spin*.61);break;
    case 'needle':
      draw(Math.cos(angle)*h*.52,Math.sin(angle)*h*.52,1.76*h,angle,.25);break;
    case 'volley': {
      // 散射苔籽的大小不随融合风眼一起放大，保留三束分散的小芽。
      const seed=Math.min(16,h*.63);
      for(let i=-1;i<=1;i++){
        const a=angle+i*.62+spin*.34,d=r*(.25+.7*ease);
        const x=Math.cos(a)*d,y=Math.sin(a)*d*.71;
        draw(x,y,seed*1.23,a+.9,.81);
        c.fillStyle=color;c.beginPath();c.ellipse(x,y,seed*.36,seed*.21,a,0,TAU);c.fill();
        c.fillStyle='#ffffc6';c.beginPath();c.arc(x,y-seed*.08,seed*.115,0,TAU);c.fill();
      }
      break;
    }
    case 'fall':
      stamp(c,asset,'comet',h*.92*(1-ease),-h*(1-ease)*1.33,1.86*h,1.86*h,1-t);
      draw(0,-h*.37,h*1.3,0,.32+ease);break;
    case 'arrow': draw(0,0,2*h,angle-2.36,.79);break;
    case 'sickle': draw(0,0,h*1.85,angle+spin*2.4);break;
    case 'flutter': draw(0,-lift*.44,h*(1.25+.45*Math.sin(t*13)),spin*.3,1/(1+.33*Math.sin(t*13)));break;
    case 'fork': draw(0,-h*.54,h*1.9,.25-spin*.6);break;
    case 'spike': orbit(4,.63*h,h*.76,0,true);draw(0,-h*.57,h*1.25);break;
    case 'facet': orbit(3,h*.74,h*.86,spin*1.4);break;
    case 'coil': draw(0,0,1.94*h,-spin*1.83);break;
    case 'column': draw(0,0,1.96*h,spin*2,.63);draw(0,-h*.67,.5*h,0,2.9);break;
    case 'echo': case 'chord':
      stamp(c,asset,'sound',0,0,h*1.95,h*.81,.94,path==='echo'?0:angle);
      if(path==='chord')draw(0,0,h*1.54,angle+1.57,.61);
      break;
    case 'dive': stamp(c,asset,'petals',0,0,h*1.82,h*1.34,.68,spin*2);draw(h*(1-ease),-h*(1-ease),h*1.63,-spin*.41);break;
    case 'sun': draw(0,0,h*1.23,spin*1.47);break;
    case 'star': draw(0,0,h*1.72,-spin*2.6);break;
    case 'float': draw(Math.sin(t*6)*h*.29,-h*.9*ease,h*1.7);break;
    case 'bud': orbit(3,h*.64,.91*h,spin*1.75);break;
    case 'rise': draw(0,-h*.46,h*1.5,0,.62+ease*.54);break;
    case 'flare': draw(0,-lift*.63,h*1.4,.22*Math.sin(t*9));break;
    case 'jet': draw(0,-lift*.69,h*1.31,0,.53+Math.sin(t*Math.PI));break;
  }
}

export function impact(view,fx,asset,x,y,t){
  const c=view.ctx,r=fx.r*view.zoom,big=fx.r>50;
  const layers=spells[fx.weaponId],quality=view.fxDensity??1;
  c.save();c.translate(x,y-(big?0:12*view.zoom));
  if(fx.bossType){
    const [primary,second]=crests[fx.bossType];
    const size=r*(1+1.1*t*(2-t));
    if(fx.awakened)stamp(c,asset,second,0,0,size*1.18,size*.86,.77*(1-t),-t);
    stamp(c,asset,primary,0,-size*.16,size,size,.96*(1-t*t),fx.angle);
  }else if(layers){
    const calm=view.motion.matches,detail=!calm&&quality>.62;
    const angle=fx.angle??0;
    c.globalAlpha=(big?Math.sqrt(quality)*.72:quality*.92)*(1-t*t);
    for(let i=0;i<layers.length;i++){
      c.save();
      if(i){c.translate(r*.21,-r*.27);c.scale(.76,.76);}
      const phase=calm?.42:i?Math.max(0,(t-.09)/.91):t;
      if(quality<.49){
        // 弹幕拥挤时保留每条分支的标记与色调，每层仅绘制一次。
        const [name,,path]=layers[i];
        const size=path==='volley'?Math.min(26*view.zoom,r):r*1.65;
        stamp(c,asset,name,0,0,size,size*(big?.71:1),.91,angle);
      }else motif(c,asset,layers[i],r,phase,angle,detail);
      c.restore();
    }
    if(detail)accent(c,layers,r,t,angle,big,view.zoom);
  }else stamp(c,asset,'comet',0,-r*(1-t),r*2,r*2,1-t);
  c.restore();
}

// 主体与弹尾共用当前投影角度，转向和回旋时不预绘下一帧的位置。
function wake(c,parts,x,y,r,a,time){
  const [,color,path]=parts[0],second=parts[1]?.[1]||'#ffffdc';
  const crystal=path==='splinter',crescent=path==='sickle',flame=path==='flare'||path==='bud';
  const beat=Math.sin(time*13),stretch=crystal?3.7:crescent?2.3:flame?3.2+beat*.5:2.86;
  c.save();c.translate(x,y);c.rotate(a);
  c.fillStyle=color;c.strokeStyle=second;c.lineWidth=Math.max(.65,r*.13);
  c.globalAlpha*=.76;c.beginPath();
  for(const side of [-1,1]){
    const h=r*side*(1.08+.17*beat);
    c.moveTo(r*.94,0);
    if(crystal){
      c.lineTo(-r*.32,h*1.44);c.lineTo(-r*stretch,h*.89);c.lineTo(-r*.54,h*.43);
    }else{
      c.quadraticCurveTo(-r*.68,h*(crescent?2.9:1.94),-r*stretch,h*.74);
      c.quadraticCurveTo(-r*.43,h*.58,r*.94,0);
    }
    c.closePath();
  }
  c.fill();c.stroke();c.restore();
}

export function projectile(view,asset,s,x,y,a,time){
  const c=view.ctx,r=s.r*view.zoom;
  if(s.bossType){
    const pair=crests[s.bossType];
    stamp(c,asset,pair[s.awakened?1:0],x-Math.cos(a)*r,y-Math.sin(a)*r,4.6*r,3.3*r,.97,a);
    return;
  }
  const layers=spells[s.weaponId];
  if(!layers)return;
  const [name,,path]=layers[0],blade=path==='sickle',needle=path==='needle';
  const calm=view.motion.matches;
  if(!calm&&view.fxDensity>.72)wake(c,layers,x,y,r,a,time);
  if(calm)time=0;
  if(path==='volley'){
    stamp(c,asset,'leaf',x,y,3.8*r,3.4*r,.96,time*17);
    return;
  }
  const angle=blade?time*15:path==='arrow'?a-2.36:path==='flare'?a+1.57:a;
  if(layers[1]){
    const size=layers[1][2]==='volley'?2.8:5;
    stamp(c,asset,layers[1][0],x-Math.cos(a)*r*2,y-Math.sin(a)*r*2,r*size,r*size*.8,.84,a);
  }
  stamp(c,asset,name,x,y,r*(needle?6:4.45),r*(needle?1.25:4.45),1,angle);
}

