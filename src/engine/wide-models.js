// 横向地标按原来的宽度设置投影，脚下保留整块可见的障碍基座。
export const wideAspects={
  fallenLog:.48,mangroveRoot:.63,charredLog:.51,sunRuin:.57,
  reefArch:.69,glacierBlock:.63,slagHeap:.49,flowerBough:.68
};

// 两端在树干截面上取点，年轮与折枝都随观察角度转向。
function log(m,burned){
  const {p}=m,wood=burned?p.dark:p.trunk;
  const slice=(x,r)=>Array.from({length:9},(_,i)=>{
    const a=i*Math.PI*2/9;
    return [x,.154+x*.055+Math.cos(a)*r,x*.08+Math.sin(a)*r];
  });
  m.join(slice(-.445,.135),slice(.445,.164),wood);
  for(const side of [-1,1]){
    const r=side<0?.135:.164;
    m.face(slice(.445*side,r),wood);
    m.face(slice(.447*side,r*.78),burned?p.leaf:p.sand);
    m.face(slice(.449*side,r*.55),burned?p.dark:'#995c35');
    m.face(slice(.451*side,r*.33),burned?p.accent:'#e2af68');
  }
  for(const x of [-.26,.14]){
    m.join(m.ring(x,.21,0,.07,.064,6),m.ring(x-.09,.43+x*.22,.03,.044,.043,6),wood);
  }
  if(burned){
    for(const x of [-.29,-.04,.29]){
      m.gem(x,.26,.102,.104,.019,.022,p.accent,5);
      m.gem(x+.05,.09,.15,.048,.049,.045,p.leaf,5);
    }
    m.gem(.12,.14,.154,.068,.015,.011,p.light,4);
  }else{
    for(const x of [-.34,-.16,.09,.27])m.gem(x,.283,.015,.137,.069,.115,p.leaf,6);
    for(const x of [-.27,.14,.25]){
      m.frustum(x,.17,.146,.016,.014,.092,.82,'#ffecb0',5);
      m.gem(x,.27,.15,.055,.035,.055,p.accent,6);
    }
  }
}

function roots(m,flowering){
  const {p}=m;
  m.frustum(-.06,0,0,.248,.151,.25,.57,p.trunk,8);
  m.frustum(-.06,.248,0,.148,.094,.018,.82,p.sand,8);
  for(const side of [-1,1]){
    // 盘根在靠地面处向左右和镜头前方分叉。
    for(const z of [-.08,.115]){
      const tip=m.ring(.414*side,0,z,.076,.061,5);
      const knee=m.ring(.272*side,z>0?.147:.22,z,.09,.077,5);
      m.join(tip,knee,p.trunk);
      m.join(knee,m.ring(.064*side,.218,0,.09,.065,5),p.trunk);
    }
  }
  for(const [x,h,z] of [[-.31,.367,-.016],[.015,.51,-.045],[.311,.32,.033]]){
    m.join(m.ring(x*.62,.106,0,.051,.052,5),m.ring(x,h,z,.025,.024,5),p.trunk);
    for(const sign of [-1,1])m.gem(x+sign*.066,h-.034,z,.108,.047,.068,p.leaf,4);
    if(flowering){
      for(let i=0;i<5;i++){
        const a=i*Math.PI*.4;
        m.gem(x+.079*Math.cos(a),h+.03,z+.078*Math.sin(a),.067,.064,.065,i%2?p.accent:'#ffb2c7',3);
      }
      m.gem(x,h+.09,z,.048,.042,.046,p.light,4);
    }else{
      m.gem(x,h+.022,z,.058,.098,.045,p.light,5);
      m.gem(x-.055,h-.1,z+.098,.036,.055,.031,p.crystal,5);
    }
  }
}

function ruin(m){
  const {p}=m;
  m.box(0,0,0,.92,.086,.32,p.rock);
  m.box(.02,.082,0,.87,.091,.278,p.sand);
  for(const [x,h] of [[-.292,.322],[.301,.164]]){
    m.frustum(x,.17,0,.151,.129,h,.81,p.rock,7);
    m.frustum(x,.171,0,.17,.142,.05,.9,p.metal,7);
    m.frustum(x,.132+h,0,.156,.139,.066,1.09,p.sand,7);
    m.frustum(x,.196+h,0,.148,.123,.018,.92,p.accent,7);
  }
  m.box(-.002,.155,-.009,.31,.181,.205,p.sand,-.08);
  m.gem(0,.262,.103,.074,.087,.032,p.dark,4);
  m.gem(0,.262,.127,.045,.052,.016,p.crystal,4);
  for(const x of [-.381,-.307,-.23])m.box(x,.274,.109,.025,.109,.021,p.accent);
  m.frustum(.213,0,.162,.182,.087,.105,.51,p.sand,6);
}

function arch(m){
  const {p}=m;
  m.frustum(0,0,0,.507,.195,.132,.88,p.rock,9);
  for(const side of [-1,1]){
    m.join(m.ring(side*.31,.072,0,.167,.159,7),m.ring(side*.292,.479,-.012,.129,.127,7),p.rock);
    m.join(m.ring(side*.292,.448,-.012,.139,.121,7),m.ring(side*.107,.708,0,.157,.137,7),p.rock);
    const x=.335*side;
    m.frustum(x,.138,.081,.046,.035,.319,.64,p.accent,6);
    for(const k of [-1,1]){
      const tip=x+k*.078;
      m.join(m.ring(x,.246,.08,.035,.032,5),m.ring(tip,.357,.082,.021,.02,5),p.accent);
      m.frustum(tip,.354,.082,.022,.022,.085,.76,p.light,5);
    }
    m.gem(side*.161,.126,.162,.078,.079,.062,p.crystal,5);
  }
  m.gem(-.032,.684,-.02,.239,.128,.15,p.leaf,7);
  m.gem(.045,.745,-.019,.089,.104,.092,p.light,6);
  m.gem(.028,.141,.11,.073,.068,.074,'#ffe9d4',7);
}

function ridge(m,hot){
  const {p}=m;
  m.frustum(0,0,0,.49,.21,.108,.95,hot?p.dark:p.rock,8);
  const blocks=hot
    ? [[-.32,.02,.172,.19],[-.14,-.055,.175,.241],[.113,-.06,.224,.388],
      [.33,.01,.159,.21],[.205,.111,.156,.174],[-.048,.135,.205,.126]]
    : [[-.306,-.014,.182,.28],[-.078,-.068,.201,.506],[.192,-.04,.184,.416],
      [.361,.026,.121,.217],[.026,.104,.151,.234],[-.211,.107,.129,.137]];
  for(const [x,z,r,h] of blocks){
    const ring=(y,k)=>m.ring(x+x*.21*y,y*h,z,r*k,r*.65*k,hot?5:6,.12);
    m.join(ring(.08,1),ring(.52,.99),hot?p.dark:p.metal);
    m.join(ring(.52,.99),ring(hot ? .72 : .61,1.01),hot?p.accent:p.crystal);
    m.join(ring(hot ? .72 : .61,1.01),ring(.95,.855),hot?p.rock:p.accent);
    m.join(ring(.95,.86),ring(1,.73),hot?p.dark:p.light);
    if(hot){
      m.gem(x,h*.63,z+r*.6,.019,h*.263,.022,p.crystal,4);
      m.gem(x,h*1.02,z,.097,.027,.033,p.accent,5);
    }
  }
}

export function wideModel(type,m){
  switch(type){
    case 'fallenLog': return log(m,false);
    case 'charredLog': return log(m,true);
    case 'mangroveRoot': return roots(m,false);
    case 'flowerBough': return roots(m,true);
    case 'sunRuin': return ruin(m);
    case 'reefArch': return arch(m);
    case 'glacierBlock': return ridge(m,false);
    case 'slagHeap': return ridge(m,true);
  }
}
