import {crests} from '../data/spell-art.js';

// 手绘逐格弹芯，朝右。1 为暗部、2 为主色、3 为亮面、4 为高光、5 为副色。
// 轮廓由相邻实心格生成，锚点落在伤害中心。尾鳍和尾迹不参与碰撞。
const art={
  drop:[7,4,[
    '.....2222',
    '...2333332',
    '..233444332',
    '.2234444232',
    '52333442221',
    '.5222222511',
    '..15522551',
    '....11111'
  ]],
  bolt:[8,5,[
    '.........5',
    '......5553',
    '...555344322',
    '.55534444222',
    '...1114433322',
    '.....244444443',
    '...234441111',
    '.2344455',
    '344555',
    '555'
  ]],
  needle:[9,3,[
    '55......3',
    '.552...3332',
    '..533334443332',
    '1334444444444442',
    '..522223332221',
    '.551...2211',
    '11......1'
  ]],
  leaf:[6,4,[
    '........3332',
    '.....2333342',
    '...22334442',
    '..25534432',
    '.255344322',
    '152443221',
    '.4422211',
    '421111',
    '1'
  ]],
  rose:[8,4,[
    '.....555...22',
    '55...5335222',
    '.55.33443332',
    '..553444233322',
    '.111344444444442',
    '..552444222211',
    '.55.52252221',
    '51...155511',
    '.....111'
  ]],
  crescent:[7,7,[
    '.33',
    '..3333',
    '....3443',
    '.....3443',
    '......3443',
    '......23442',
    '......52342',
    '.....553342',
    '......52342',
    '......23442',
    '......3421',
    '.....3421',
    '....3221',
    '..3211',
    '.21'
  ]],
  gem:[7,5,[
    '.......3',
    '......343',
    '.....33432',
    '...333344222',
    '..355334422221',
    '155544444444441',
    '..155222422551',
    '...112224551',
    '.....11251',
    '......151',
    '.......1'
  ]],
  comet:[9,5,[
    '.........3',
    '........343',
    '.55.....343',
    '...555.33432',
    '.....533444333',
    '1555553444444443',
    '.....533444332',
    '...555.23432',
    '.55.....242',
    '........242',
    '.........2'
  ]],
  ember:[8,5,[
    '.....55',
    '......533',
    '.555..53332',
    '...555334432',
    '...153344432',
    '155533444442',
    '..1553344321',
    '....1553221',
    '..15512211',
    '.11'
  ]],
  bud:[6,4,[
    '..55...33',
    '...5533433',
    '5...5344322',
    '.5552344332',
    '..5553444422',
    '.1155244321',
    '1...152221',
    '...551121',
    '..11'
  ]],
  // 敌弹共享朱红外壳。小怪用圆珠，首领按当前形态换弹头。
  bead:[4.5,4.5,[
    '...2222',
    '.22333322',
    '.23443332',
    '2344444332',
    '2334444322',
    '2334443222',
    '2233332251',
    '.22222251',
    '.15555511',
    '...1111'
  ]],
  fang:[5,5,[
    '.22',
    '.233322',
    '..2333322',
    '..22344332',
    '.2234444332',
    '123344444432',
    '.2234444321',
    '..22344321',
    '..1223221',
    '.122111',
    '.11'
  ]],
  coal:[5,5,[
    '...22222',
    '..2333332',
    '.234443332',
    '23442222332',
    '23223432232',
    '23234443232',
    '22223432222',
    '12252225221',
    '.125555521',
    '..1155511',
    '...11111'
  ]],
  spark:[5,5,[
    '.....2',
    '....232',
    '...23332',
    '..2334332',
    '.233444332',
    '23344444332',
    '.223444322',
    '..2234321',
    '...12221',
    '....151',
    '.....1'
  ]],
  seed:[5,5,[
    '..22...22',
    '.23322232',
    '.233333332',
    '..233433322',
    '.2234443322',
    '12334444332',
    '.2234443322',
    '..223332251',
    '.222225551',
    '.15511151',
    '..11...11'
  ]]
};

const palette={
  surf:['#143e91','#227bfa','#40e8ff','#fffef3','#36baff'],
  thunder:['#431b87','#784dfe','#6befff','#ffffff','#ffce42'],
  sprig:['#14504a','#23b67a','#ceff55','#ffffe3','#6bec84'],
  briar:['#4c2068','#cd41a2','#ff99cd','#fff2d8','#6effaa'],
  moon:['#403297','#646aff','#b2ecff','#fffaff','#e588ff'],
  bell:['#344993','#23b4d3','#a0ffef','#fffafa','#f7d35c'],
  ice:['#174985','#268bce','#79fff9','#ffffff','#8860ff'],
  hail:['#292d94','#7461ce','#93e5ff','#ffffff','#8cffcc'],
  sun:['#703371','#ffb12a','#ffe35e','#fffde2','#affaff'],
  flame:['#78245e','#fb912f','#ffd954','#fffecd','#ef6dcc'],
  fern:['#355334','#e4a732','#ffeb83','#fffede','#54f698'],
  wing:['#49195e','#ff8dda','#ffd779','#fffce6','#91efff'],
  danger:['#76132f','#f02736','#ff8732','#fff9bf','#bc102e'],
  frenzy:['#680d3a','#ec1237','#ffbd20','#ffffff','#ff5283']
};
const friendly={
  bolt:['drop','surf'],storm:['bolt','thunder'],needle:['needle','sprig'],
  repeater:['leaf','sprig'],cyclone:['needle','bell'],rose:['rose','briar'],
  crescent:['crescent','moon'],echo:['crescent','bell'],shard:['gem','ice'],
  hail:['gem','hail'],starbow:['comet','sun'],supernova:['comet','flame'],
  fox:['ember','flame'],sun:['ember','sun'],bloom:['bud','fern'],flock:['bud','wing']
};
const styleIds={water:'bolt',fern:'bloom',star:'starbow',meteor:'supernova',thorn:'rose'};
const enemyShapes={
  claw:'fang',briar:'fang',wing:'fang',bolt:'fang',beam:'fang',wave:'fang',
  gear:'coal',gate:'coal',moon:'coal',eclipse:'coal',dawn:'coal',galaxy:'coal',
  gem:'spark',ice:'spark',sand:'spark',crack:'spark',flame:'spark',fire:'spark',
  petals:'seed',vine:'seed',leaf:'seed',spore:'seed',spring:'seed'
};

// 每种外形与色板只编译一次。浏览器直接贴小画布，离屏渲染不可用时用同一组色条。
const cache=new Map();
function sprite(shape,tint){
  const key=shape+'/'+tint;
  if(cache.has(key))return cache.get(key);
  const [x,y,rows]=art[shape],colors=palette[tint];
  const w=Math.max(...rows.map(r=>r.length))+2,h=rows.length+2;
  const pixels=new Uint8Array(w*h);
  for(let v=0;v<rows.length;v++)for(let u=0;u<rows[v].length;u++){
    const value=Number(rows[v][u]);
    if(!value)continue;
    const k=(v+1)*w+u+1;
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)pixels[k+w*j+i]||=6;
    pixels[k]=value;
  }
  const strips=[];
  for(let j=0;j<h;j++){
    for(let i=0;i<w;){
      const start=i,v=pixels[j*w+i++];
      while(i<w&&pixels[j*w+i]===v)i++;
      if(v)strips.push([v===6?'#1d142c':colors[v-1],start,j,i-start]);
    }
  }
  const draw=c=>{
    for(const [color,i,j,n] of strips){
      c.fillStyle=color;c.fillRect(i,j,n,1);
    }
  };
  const tile=typeof document==='undefined'?null:document.createElement('canvas');
  if(tile){tile.width=w;tile.height=h;}
  const ctx=tile?.getContext?.('2d');
  if(ctx)draw(ctx);
  const result={x:x+1.5,y:y+1.5,w,h,colors,tile:ctx?tile:null,draw};
  cache.set(key,result);
  return result;
}

export function drawShot(view,asset,s,x,y,a,time){
  const hostile=!!(s.hostile||s.bossType),calm=!!view.motion?.matches;
  const detail=view.fxDensity??1,phase=calm?0:Math.floor((time||0)*13);
  const crescent=s.style==='crescent'||s.style==='echo'||s.weaponId==='crescent'||s.weaponId==='echo';
  let body;
  if(hostile){
    const crest=crests[s.bossType]?.[s.awakened?1:0];
    body=sprite(enemyShapes[crest]||'bead',s.awakened?'frenzy':'danger');
  }else{
    const pair=friendly[s.weaponId]||friendly[styleIds[s.style]||s.style]||friendly.bolt;
    body=sprite(pair[0],pair[1]);
  }
  const radius=(s.r||5)*view.zoom;
  const unit=hostile?Math.max(.82,radius/5.1):Math.max(.85,radius/4);
  const c=view.ctx,alpha=c.globalAlpha;
  c.save();
  c.translate(x,y);c.rotate(a);c.scale(unit,unit);
  c.imageSmoothingEnabled=false;
  // 仅尾迹做离散抖动。弹头不闪、不缩放，朝向完全由当前速度决定。
  if(!calm&&detail>.46){
    const tick=phase%3,side=phase%2?1:-1;
    const rear=hostile?5:crescent?2:Math.ceil(body.x)-1,span=hostile?3:5;
    c.globalAlpha=alpha*(hostile?.59:.72);
    c.fillStyle=body.colors[1];
    if(crescent){
      c.fillRect(-rear-span-1,-5,span,1);
      c.fillRect(-rear-span-1,4,span,1);
    }else c.fillRect(-rear-span,-1,span,2);
    c.fillStyle=hostile?body.colors[2]:body.colors[4];
    c.fillRect(-rear-span-3-tick,side-1,2,2);
    if(detail>.72&&!hostile){
      c.globalAlpha=alpha*.68;
      c.fillStyle=body.colors[2];
      c.fillRect(-rear-span+tick-2,side*(crescent?6:3),span-1,1);
      c.fillRect(-rear-span-6-tick,-side*2,2,1);
      if(s.returning)c.fillRect(-rear-span-3,-side*4,4,1);
    }
    c.globalAlpha=alpha;
  }
  c.translate(-body.x,-body.y);
  if(body.tile)c.drawImage(body.tile,0,0);
  else body.draw(c);
  c.restore();
  return true;
}
