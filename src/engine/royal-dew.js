// 王权露珠先在击杀位置落定。只在掉落时判定王权，普通拾取物和磁铁不读写这个队列。
const fall=.13,launch=.24;

export function dropRoyalDew(g,target){
  const p=g.player;
  if(g.setup?.hero!=='yuzu'||!(p?.trueUntil>g.time)||target.boss||target.guardian||!(target.xp>0))return false;
  if(g.previewDps)return true;
  const {x,y,xp:value}=target,d=Math.hypot(x-p.x,y-p.y);
  (g.royalDew??=[]).push({x,y,value,age:0,flight:.22+Math.min(.34,d/1350)});
  return true;
}

function credit(g,value){
  if(!value)return;
  g.xp+=value;
  g.hooks?.sound?.('xp',g.player);
}

// 同帧同时到达的露珠合并播放一次拾取音。原地压缩队列，升级交由 Run.step 统一结算。
export function stepRoyalDew(g,dt){
  const drops=g.royalDew;
  if(!drops?.length)return;
  let keep=0,value=0;
  for(let i=0;i<drops.length;i++){
    const d=drops[i];
    d.age+=dt;
    if(d.age+1e-9>=launch+d.flight)value+=d.value;
    else drops[keep++]=d;
  }
  drops.length=keep;
  credit(g,value);
}

// 跨图时保留仍在落地和飞行的经验，清空后重复调用不会再入账。
export function collectRoyalDew(g){
  const drops=g.royalDew;
  if(!drops?.length)return;
  let value=0;
  for(const d of drops)value+=d.value;
  drops.length=0;
  credit(g,value);
}

export function paintRoyalDew(view,g){
  const drops=g.royalDew;
  if(!drops?.length)return;
  const p=g.player,z=view.zoom,calm=!!view.motion?.matches;
  const fine=!calm&&drops.length<=18&&(view.fxDensity??1)>.6;
  for(const d of drops){
    // 从落点对当前脚下位置插值，闪避不会甩开露珠。曲线高度只影响投影。
    const t=Math.max(0,(d.age-launch)/d.flight);
    const u=t*t*(3-2*t);
    const dx=p.x-d.x,dy=p.y-d.y;
    const x=d.x+dx*u,y=d.y+dy*u;
    if(!view.visible(x,y,58))continue;
    const sx=view.x(x),sy=view.y(y);
    const size=9+Math.min(5,d.value*.5);
    let lift=0;
    if(t>0){
      lift=9*u+(calm?0:4*u*(1-u)*(fine?27:15));
    }else{
      const f=d.age/fall;
      if(f<1)lift=(calm?5:18)*(1-f*f);
      else if(!calm){
        const b=Math.min(1,(d.age-fall)/.075);
        lift=14*b*(1-b);
      }
      if(fine)view.oval(sx,sy,size*.52*z,2.3*z,'#2417338a');
    }
    const bottom=sy-(2+lift)*z;
    if(fine&&t>.04){
      const trail=4*t*(1-t),offset=Math.min(u,trail*19/(Math.hypot(dx,dy)||1));
      const tx=dx*offset*z,ty=dy*offset*z*.71;
      view.oval(sx-tx,bottom-3*z-ty,1.6*z,1.6*z,'#ffb465');
      view.oval(sx-tx*.5,bottom-4*z-ty*.5,2.1*z,2.1*z,'#fff7be');
    }
    view.sprite('gem',sx,bottom,size*(t>.82?1-(t-.82)*3:1));
  }
}
