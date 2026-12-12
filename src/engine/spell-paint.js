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

function motif(c,asset,part,r,t,angle,big,detail){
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
  if(!detail||!big)return;
  // 地面弧线按世界半径投影，留出负空间供怪物与预警使用。
  c.save();c.scale(1,.71);c.strokeStyle=color;c.lineWidth=Math.max(1,r*.018);
  c.globalAlpha*=.73;c.beginPath();
  for(let i=0;i<4;i++){
    const a=i*TAU/4+spin*(path==='inward'?-2:1.36);
    c.moveTo(r*Math.cos(a),r*Math.sin(a));c.arc(0,0,r,a,a+.93);
  }
  c.stroke();c.restore();
}

export function impact(view,fx,asset,x,y,t){
  const c=view.ctx,r=fx.r*view.zoom,big=fx.r>50;
  const layers=spells[fx.weaponId],quality=view.fxDensity;
  c.save();c.translate(x,y-(big?0:12*view.zoom));
  if(fx.bossType){
    const [primary,second]=crests[fx.bossType];
    const size=r*(1+1.1*t*(2-t));
    if(fx.awakened)stamp(c,asset,second,0,0,size*1.18,size*.86,.77*(1-t),-t);
    stamp(c,asset,primary,0,-size*.16,size,size,.96*(1-t*t),fx.angle);
  }else if(layers){
    c.globalAlpha=(big?Math.sqrt(quality)*.74:quality*.92)*(1-t*t);
    for(let i=0;i<layers.length;i++){
      c.save();
      if(i){c.translate(r*.21,-r*.27);c.scale(.76,.76);}
      const phase=i?Math.max(0,(t-.09)/.91):t;
      motif(c,asset,layers[i],r,phase,fx.angle,big,quality>.59&&!view.motion.matches);
      c.restore();
    }
  }else stamp(c,asset,'comet',0,-r*(1-t),r*2,r*2,1-t);
  c.restore();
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

