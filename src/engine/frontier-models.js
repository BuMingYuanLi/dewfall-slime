// 四种地标与旧地貌共用几何接口和落点调色板。
function coral(m){
  const p=m.p;
  m.frustum(0,0,0,.41,.33,.15,.83,p.rock,8);
  const twig=(x,y,z,u,v,w,r,s,color)=>{
    m.join(m.ring(x,y,z,r,r,6),m.ring(u,v,w,s,s,6),color);
  };
  twig(0,.09,0,.02,.57,0,.14,.074,p.accent);
  twig(.02,.53,0,-.1,.78,0,.075,.05,p.accent);
  twig(-.1,.77,0,-.08,.97,0,.05,.035,p.light);
  for(const d of [-1,1]){
    const h=d>0?.38:.5;
    twig(0,h-.17,0,.29*d,h,.03,.073,.061,p.accent);
    twig(.29*d,h,.03,.31*d,h+.26,.02,.061,.037,p.accent);
    twig(.29*d,h+.09,.03,.43*d,h+.19,.01,.045,.025,p.light);
    twig(.29*d,h+.15,.03,.19*d,h+.32,-.03,.036,.019,p.light);
    m.gem(.31*d,h+.27,.02,.052,.063,.05,p.light,5);
    m.gem(.22*d,.175,.21,.115,.112,.12,p.crystal,7);
  }
  m.gem(-.08,.97,0,.042,.035,.04,p.light,6);
  m.gem(-.02,.21,.24,.09,.078,.087,'#fff2db',8);
}

function ice(m){
  const p=m.p;
  m.frustum(0,0,0,.43,.32,.12,.82,p.rock,8);
  for(const [x,z,r,h,lean] of [[-.22,0,.115,.68,-.14],[.22,-.04,.14,.8,.13],[0,-.1,.18,1,-.04],[.08,.16,.095,.43,.09],[-.15,.17,.07,.36,-.07]]){
    const base=m.ring(x,.07,z,r,r,5,.3),rim=m.ring(x+lean,.74*h,z,r*.85,r*.85,5,.3);
    for(let i=0;i<5;i++){
      const j=(i+1)%5;
      m.face([base[i],base[j],rim[j],rim[i]],i%2?p.crystal:p.metal);
      m.face([rim[i],rim[j],[x+lean*1.2,h,z]],i%2?p.light:'#cbffff');
    }
  }
}

function kiln(m){
  const p=m.p;
  m.frustum(0,0,0,.46,.41,.13,.91,p.dark,8);
  m.frustum(0,.12,0,.39,.36,.49,.81,p.rock,8);
  for(const y of [.13,.49,.67])m.frustum(0,y,0,.46-y*.11,.42-y*.09,.068,1,p.metal,8);
  m.frustum(0,.56,0,.34,.31,.15,.89,p.dark,8);
  m.frustum(0,.719,0,.31,.28,.033,1,p.accent,8);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4;
    m.box(.347*Math.sin(a),.204,.32*Math.cos(a),.133,.247,.022,p.dark,-a);
    m.box(.366*Math.sin(a),.237,.337*Math.cos(a),.074,.178,.012,p.crystal,-a);
  }
  for(const [x,z,h] of [[0,-.04,.28],[.18,.06,.15],[-.16,.08,.2]]){
    m.frustum(x,.74,z,.127,.094,h,0,p.light,5);
  }
}

function lotus(m){
  const p=m.p;
  m.frustum(0,.02,0,.14,.14,.35,.65,p.trunk,7);
  // 同心花瓣的折线是真实棱边，正反两面均参与深度测试。
  function petal(angle,y,radius,reach,width,color,tip){
    const c=Math.cos(angle),s=Math.sin(angle);
    const point=(r,h,w)=>[c*r-s*w,y+h,s*r+c*w];
    const root=point(0,0,0),peak=point(radius,reach,0),mid=point(radius*.52,reach*.35+.03,0);
    for(const sign of [-1,1]){
      const edge=point(radius*.63,reach*.57,sign*width);
      m.face([root,mid,edge],color);m.face([mid,edge,peak],tip);
    }
  }
  for(let i=0;i<7;i++){
    const a=i*2*Math.PI/7;
    petal(a,.02,.46,.28,.167,p.leaf,'#a2d674');
    petal(a+.27,.29,.44,.31,.15,p.accent,'#ffadc4');
    petal(a,.31,.26,.51,.09,p.accent,p.crystal);
  }
  m.gem(0,.74,0,.142,.158,.142,p.light,9);
}

export function frontierModel(type,m){
  ({coral,iceShard:ice,kiln,lotus})[type](m);
}
