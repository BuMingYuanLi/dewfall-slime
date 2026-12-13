// 地面为 y=0，树冠或石尖最高为 y=1。各模型共用投影器提供的地貌配色。
function mix(a,b,t){
  const left=parseInt(a.slice(1),16),right=parseInt(b.slice(1),16);
  const byte=shift=>Math.round(((left>>shift)&255)*(1-t)+((right>>shift)&255)*t);
  return '#'+[16,8,0].map(shift=>byte(shift).toString(16).padStart(2,'0')).join('');
}

// 只连侧面，避免在连续的岩层和树冠内部生成重叠顶盖。
function band(m,low,high,color){
  for(let i=0;i<low.length;i++){
    const j=(i+1)%low.length;
    m.face([low[i],high[i],high[j],low[j]],color);
  }
}
function tip(m,base,point,color){
  for(let i=0;i<base.length;i++)m.face([base[i],point,base[(i+1)%base.length]],color);
}

function tree(m,skin){
  const {trunk,leaf,light}=m.p;
  const flare=skin==='oak'?.177:.139;
  const root=m.ring(0,0,0,flare,flare*.87,8);
  const stem=m.ring(.008,.115,0,.067,.056,8);
  band(m,root,stem,trunk);
  m.join(stem,m.ring(-.027,.48,0,.049,.044,8),trunk);

  if(skin==='pine'){
    // 松针分三层挑出，裙边长短交错。
    for(const [y,r,h,turn,color] of [[.22,.388,.43,0,leaf],[.416,.312,.404,.28,leaf],[.61,.225,.39,.05,mix(leaf,light,.35)]]){
      const skirt=m.ring(0,y,0,r,r*.87,10,turn);
      for(let i=1;i<skirt.length;i+=2){
        skirt[i][0]*=.8;skirt[i][1]+=.047;skirt[i][2]*=.8;
      }
      tip(m,skirt,[-.02,y+h,0],color);
    }
    return;
  }

  // 两根斜枝托住偏向两侧的树冠。
  const fork=(side,h)=>m.join(m.ring(0,.235,0,.053,.046,5),
    m.ring(side*.238,h,-.012,.032,.03,5),trunk);
  fork(-1,.53);fork(1,.49);
  function crown(x,y,z,r,h,color){
    const low=m.ring(x,y,z,r*.73,r*.59,6,.14);
    const rim=m.ring(x,y+h*.42,z,r,r*.81,6,.14);
    band(m,low,rim,color);
    m.join(rim,m.ring(x-r*.08,y+h,z,r*.49,r*.40,6,.14),color);
  }
  if(skin==='willow'){
    crown(0,.48,-.03,.391,.39,leaf);
    crown(-.074,.705,-.046,.252,.295,mix(leaf,light,.36));
    // 柳条沿树冠外缘悬垂，正面留空以露出树干。
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5+.12,x=Math.cos(a),z=Math.sin(a);
      const bottom=z>.87?.365:.16+.051*(i%4);
      const rim=m.ring(.357*x,.57,.282*z,.096,.087,5);
      tip(m,rim,[.379*x,bottom,.305*z],i%3?leaf:mix(leaf,light,.42));
      tip(m,rim,[.268*x,.767,.22*z],leaf);
    }
  }else if(skin==='maple'){
    const red=mix(leaf,'#cd492a',.82),amber=mix(light,'#ffa33e',.82);
    crown(-.244,.396,.012,.221,.341,red);
    crown(.226,.418,.025,.238,.305,amber);
    crown(-.021,.465,.125,.252,.356,mix(red,amber,.29));
    crown(.056,.586,-.098,.26,.414,red);
    crown(-.17,.624,-.058,.173,.29,amber);
  }else if(skin==='jacaranda'){
    const bloom=mix(leaf,'#9558da',.84),lilac=mix(light,'#d69fff',.84);
    crown(0,.441,-.038,.333,.315,leaf);
    crown(-.271,.49,.036,.195,.312,bloom);
    crown(.238,.482,.06,.224,.263,lilac);
    crown(-.019,.599,.154,.197,.25,lilac);
    crown(.113,.64,-.088,.247,.36,bloom);
    crown(-.176,.696,-.042,.164,.216,lilac);
  }else{
    crown(-.204,.391,.021,.261,.394,leaf);
    crown(.184,.365,-.025,.282,.444,leaf);
    crown(.042,.492,.146,.254,.318,mix(leaf,light,.25));
    crown(-.044,.594,-.063,.331,.406,mix(leaf,light,.39));
  }
}

// 块石错开上层截面。林地有苔面，月岩保留撞击坑和冷色矿粒。
function boulder(m,lunar){
  const {rock,dark,light,leaf,crystal}=m.p;
  const foot=m.ring(-.054,0,-.01,.385,.327,7,.24);
  const shoulder=m.ring(-.074,.58,-.018,.39,.333,7,.24);
  const top=m.ring(-.019,.94,-.031,.246,.21,7,.24);
  band(m,foot,shoulder,mix(dark,rock,.65));
  band(m,shoulder,top,rock);
  if(lunar){
    const lip=m.ring(-.015,1,-.025,.156,.129,7,.24);
    const pit=m.ring(-.015,.907,-.025,.108,.09,7,.24);
    band(m,top,lip,mix(rock,light,.19));
    band(m,lip,pit,dark);
    m.face(pit,dark);
    m.gem(-.145,.456,.312,.036,.083,.032,crystal,4);
    m.gem(-.072,.37,.312,.023,.045,.02,crystal,4);
  }else{
    m.join(top,m.ring(-.038,1,-.017,.194,.165,7,.24),mix(leaf,rock,.31));
    m.gem(-.164,.873,.209,.078,.111,.056,leaf,5);
  }
  m.join(m.ring(.273,0,.068,.194,.207,5),m.ring(.25,.438,.07,.132,.138,5),rock);
  m.frustum(.093,0,.262,.151,.142,.241,.51,mix(rock,dark,.32),6);
}

function sandstone(m){
  const {sand,rock,dark}=m.p;
  const clay=mix(sand,rock,.53),seam=mix(dark,sand,.47);
  // 水平岩层在颈部收窄，顶层向一侧探出。
  function mesa(x,z,r,h){
    const ring=(y,k,dx)=>m.ring(x+dx*r,y*h,z,r*k,r*k*.79,7,.19);
    let before=ring(0,1,0);
    for(const [y,k,dx,color] of [
      [.31,.94,.02,clay],[.37,.81,.03,seam],[.66,.75,.11,sand],
      [.76,.7,.115,clay],[.826,.98,.09,seam],[1,.904,.055,sand]
    ]){
      const next=ring(y,k,dx);
      band(m,before,next,color);
      before=next;
    }
    m.face(before,mix(sand,'#ffdf9d',.33));
  }
  mesa(-.154,-.07,.304,1);
  mesa(.242,.025,.21,.641);
  m.frustum(-.019,0,.208,.222,.16,.214,.75,clay,6,.32);
}

function cactus(m){
  const {leaf,light,accent}=m.p;
  const green=mix(leaf,'#56a76b',.43);
  function arm(x,y,z,r,top){
    const bottom=m.ring(x,y,z,r,r,8);
    const ridge=m.ring(x,top-.045,z,r*.92,r*.92,8);
    band(m,bottom,ridge,green);
    m.join(ridge,m.ring(x,top,z,r*.52,r*.52,8),mix(green,light,.32));
  }
  arm(0,0,0,.127,.91);
  for(const [x,y,top] of [[-.303,.263,.703],[.287,.423,.794]]){
    const joint=m.ring(x,y+.154,0,.08,.08,8);
    band(m,m.ring(x*.18,y,0,.08,.08,8),joint,green);
    arm(x,y+.154,0,.08,top);
  }
  // 花苞与棱上的短刺。
  m.gem(.023,.938,0,.078,.062,.077,mix(accent,'#ff5a6e',.7),6);
  m.gem(-.313,.722,0,.049,.042,.047,accent,5);
  for(const h of [.18,.407,.639,.78])m.gem(-.014,h,.118,.021,.021,.036,'#f8e4ae',4);
}

function quartz(m){
  const {rock,crystal,light}=m.p;
  m.frustum(0,0,0,.389,.32,.182,.82,rock,7,.33);
  // 晶簇从共同的岩座向外倾斜，每根有独立的棱线和尖端。
  function prism(x,z,r,dx,h,color){
    const base=m.ring(x,.088,z,r,r*.83,5,.345);
    const shoulder=m.ring(x+dx,h*.79,z,r*.89,r*.74,5,.345);
    band(m,base,shoulder,color);
    tip(m,shoulder,[x+dx*1.25,h,z],mix(color,light,.36));
  }
  prism(-.032,-.074,.184,.047,1,crystal);
  prism(-.194,.038,.119,-.139,.694,mix(crystal,'#6e8dff',.43));
  prism(.188,.042,.125,.142,.61,mix(crystal,'#ec99ff',.37));
  prism(.043,.196,.109,-.063,.448,mix(crystal,light,.28));
}

// 断墙切面和露出的钢筋共同形成不规则天际线。
function rubble(m){
  const {metal,rock,dark}=m.p;
  const rust=mix(metal,'#b96739',.66);
  function slab(x,z,w,d,left,right,color){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
    const bottom=[[a,0,c],[b,0,c],[b,0,e],[a,0,e]];
    const broken=[[a,left,c],[b,right,c],[b,right,e],[a,left,e]];
    m.join(bottom,broken,color);
  }
  slab(-.178,-.124,.47,.24,.656,.781,rock);
  slab(.184,-.116,.313,.239,.558,.317,mix(rock,dark,.29));
  m.box(-.311,.572,-.082,.049,.428,.049,rust);
  m.box(-.131,.631,-.082,.045,.244,.045,rust);
  m.box(-.216,.831,-.09,.249,.032,.045,rust);
  slab(-.086,.105,.358,.261,.371,.461,mix(metal,rock,.55));
  m.box(.263,0,.089,.317,.214,.235,rock,.23);
  m.box(.227,.195,.076,.237,.132,.213,dark,-.16);
  m.box(-.322,0,.23,.196,.154,.182,dark,-.23);
  m.frustum(.026,0,.267,.153,.139,.17,.45,rock,5,.31);
}

function barricade(m){
  const {metal,dark,accent}=m.p;
  const yellow=mix(accent,'#ffbe32',.8);
  for(const side of [-1,1]){
    const x=side*.334;
    m.box(x,0,0,.192,.098,.517,dark);
    m.box(x,.096,0,.097,.777,.144,metal);
    m.box(x,.86,0,.148,.048,.169,dark);
    m.frustum(x,.906,0,.059,.059,.094,.79,'#ff773b',6);
  }
  m.box(0,.138,.006,.801,.09,.142,metal);
  m.box(0,.327,.049,.928,.426,.161,dark);
  // 斜纹在路障前侧，厚边和金属包角从侧面也可见。
  for(const x of [-.43,-.211,.008,.227]){
    m.face([[x,.354,.132],[x+.111,.354,.132],[x+.204,.726,.132],[x+.093,.726,.132]],yellow);
  }
  for(const x of [-.421,.421]){
    m.box(x,.355,.126,.058,.37,.029,metal);
    for(const y of [.427,.652])m.box(x,y,.146,.028,.03,.018,'#fff2cf');
  }
}

export function landmark(type,skin,m){
  switch(type){
    case 'pine': return tree(m,skin||'pine');
    case 'stone': return boulder(m,false);
    case 'moonStone': return boulder(m,true);
    case 'sandstone': return sandstone(m);
    case 'cactus': return cactus(m);
    case 'crystal': return quartz(m);
    case 'rubble': return rubble(m);
    case 'barricade': return barricade(m);
  }
}
