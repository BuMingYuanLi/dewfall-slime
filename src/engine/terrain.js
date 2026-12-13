import {byLand} from '../data/fields.js';
import {houseStyles,treeStyles} from '../data/scenery.js';
import {obstaclePools,wreckChance,wreckSpacing} from '../data/wrecks.js';
import { surfaces,details } from '../data/landscape.js';
import { biomes } from '../data/stages.js';
import { propSizes, propFootprints } from '../data/art.js';
import { regionForChunk, blendAt } from './regions.js';

export const SIZE = 460;
export const HOUSE_CHANCE=.004;
export const CHEST_CHANCE=.012;
export const key = (x,y) => x + ',' + y;
export const cell = n => Math.floor(n / SIZE);

export function random(seed) {
  let value = seed | 0;
  return () => {
    value = (value + 0x6D2B79F5) | 0;
    let a = Math.imul(value ^ (value >>> 15), value | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  };
}

function coordinateSeed(seed, x, y) {
  return seed ^ Math.imul(x, 32717131) ^ Math.imul(y, 89762953);
}

const pick=(values,rng)=>values[Math.floor(rng()*values.length)];

function makeProp(type,x,y,scale,rng,rise=1){
  scale*=rise>1?1.24:1.30;
  const prop={type,x,y,scale,rise,flip:rng()<.5};
  const footprint=propFootprints[type];
  if(footprint){
    const [halfWidth,depth]=footprint, width=scale*propSizes[type];
    prop.block={left:x-width*halfWidth,right:x+width*halfWidth,top:y-width*depth,bottom:y-2};
  }
  return prop;
}

function naturalProps(biome,ox,oy,rng){
  const [min,max]=biome.density, count=min+Math.floor(rng()*(max-min+1));
  const props=[];
  let trees=0;
  for(let i=0;i<count*2&&props.length<count;i++){
    const x=ox+57+rng()*(SIZE-114), y=oy+57+rng()*(SIZE-114);
    const type=pick(biome.props,rng);
    const spacing=type==='pine'?122:78;
    if(Math.hypot(x,y)<155||props.some(p=>Math.hypot(p.x-x,p.y-y)<spacing))continue;
    if(type==='pine'&&trees>=1)continue;
    const prop=makeProp(type,x,y,.66+rng()*.48,rng);
    if(!clearLot(prop,props))continue;
    if(type==='pine')trees++;
    props.push(prop);
  }
  return props;
}

function cityProps(biome,ox,oy,rng,density,origin){
  // A district shares a density bias, but each block still chooses independent
  // lots. Empty blocks and plazas leave routes between larger silhouettes.
  const count=origin?1:rng()<.10+.22*density?1+Number(density>.78&&rng()<.12):0;
  const props=[];
  for(let i=0;i<count;i++){
    const type=pick(biome.structures.filter(id=>!props.some(p=>p.type===id)),rng);
    const x=ox+(origin?261+rng()*31:count===2?(i===0?147:313):149+rng()*162);
    const y=oy+(origin?280:count===2?(i===0?210:363):189+rng()*171);
    const scale=count===2?.80+rng()*.12:.86+rng()*.23;
    props.push(makeProp(type,x,y,scale,rng,1.20+rng()*.34));
  }
  const clutter=rng()<.29?1:0;
  for(let i=0;i<clutter;i++){
    const type=pick(biome.props,rng);
    const x=ox+(origin?99:93+rng()*274), y=oy+(origin?170:119+rng()*231);
    const prop=makeProp(type,x,y,.84+rng()*.18,rng);
    if(clearLot(prop,props))props.push(prop);
  }
  return props;
}

function overlap(a,b,pad){
  return a.right+pad>b.left&&a.left-pad<b.right&&a.bottom+pad>b.top&&a.top-pad<b.bottom;
}

function clearLot(prop,others){
  return !prop.block||others.every(item=>!item.block||!overlap(prop.block,item.block,39));
}

function scenery(biome,ox,oy,rng,density,origin){
  if(biome.ground==='street')return cityProps(biome,ox,oy,rng,density,origin);
  return naturalProps(biome,ox,oy,rng).filter(p=>!p.block||rng()<(biome.ground==='sand'?.39:biome===biomes.moon?.50:.61));
}

// 大型障碍独立抽取，每区块至多一处。街区沿车道停放，其余按实际落点选择地貌模型。
function wreckCandidate(seed,cx,cy,stage,region){
  const rng=random((seed^0x673f23ab)+Math.imul(cx,1597334677)+Math.imul(cy,3812015801));
  const roll=rng();
  if(roll>=wreckChance.urban)return null;
  region??=regionForChunk(seed,cx,cy,stage,random);
  const u=.24+rng()*.52;
  const land=v=>blendAt(region,cx,cy,u,v)>.5?region.patch:region.base;
  const v=biomes[land(.94)].ground==='street'?.94+rng()*.038:.23+rng()*.54;
  const id=land(v);
  if(biomes[id].ground!=='street'&&roll>=wreckChance.wild)return null;
  const x=(cx+u)*SIZE,y=(cy+v)*SIZE;
  if(Math.hypot(x,y)<165)return null;
  const priority=rng();
  return {...makeProp(pick(obstaclePools[id],rng),x,y,.94+rng()*.10,rng),priority};
}

function addWreck(seed,cx,cy,stage,region,props,item){
  const candidate=wreckCandidate(seed,cx,cy,stage,region);
  if(!candidate||!clearLot(candidate,props))return;
  if(item&&Math.abs(item.x-candidate.x)<105&&Math.abs(item.y-candidate.y)<86)return;
  if(props.some(p=>Math.abs(candidate.x-p.x)<92&&Math.abs(candidate.y-p.y)<63))return;
  // 邻格在不同线程或先后加载时也要得到相同结果。只比较候选，不递归生成整个区块。
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    if(!i&&!j)continue;
    const other=wreckCandidate(seed,cx+i,cy+j,stage);
    if(other&&other.priority<candidate.priority&&Math.hypot(other.x-candidate.x,other.y-candidate.y)<wreckSpacing)return;
  }
  props.push(candidate);
}

// 相邻九宫格只保留最小候选值，加载顺序和跨区块走位不会改变分布。
export const FIELD_CHANCE=.15;
function fieldRoll(seed,x,y){return random(coordinateSeed(seed^0x587da08b,x,y))()}
function fieldAt(seed,cx,cy,region,barriers,props){
  const roll=random(coordinateSeed(seed^0x587da08b,cx,cy)),origin=!cx&&!cy;
  const priority=roll();
  if(priority>=FIELD_CHANCE)return null;
  for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
    if((x||y)&&fieldRoll(seed,cx+x,cy+y)<=priority)return null;
  }
  const r=64+Math.floor(roll()*9);
  for(let i=0;i<16;i++){
    const px=90+roll()*(origin&&i<8?150:280),py=90+roll()*(origin&&i<8?150:280);
    const x=cx*SIZE+px,y=cy*SIZE+py;
    if(Math.hypot(x,y)<155)continue;
    const pad=r+16;
    if(barriers.some(b=>x>b.left-pad&&x<b.right+pad&&y>b.top-pad&&y<b.bottom+pad))continue;
    if(props.some(o=>Math.abs(o.x-x)<r+20&&o.y>=y&&o.y-y<r+(o.rise>1?310:o.type==='pine'?168:46)))continue;
    const land=blendAt(region,cx,cy,px/SIZE,py/SIZE)>.5?region.patch:region.base;
    const kind=byLand[land];
    const angle=kind==='current'&&origin?Math.PI/4:Math.floor(roll()*8)*Math.PI/4;
    return {kind,x,y,r,angle};
  }
  return null;
}

export function makeChunk(seed, cx, cy, stage) {
  const rng = random(coordinateSeed(seed,cx,cy));
  const region=regionForChunk(seed,cx,cy,stage,random);
  const name=blendAt(region,cx,cy,.5,.5)>.5?region.patch:region.base;
  const biome = biomes[name];
  const ox = cx*SIZE, oy = cy*SIZE;
  const streets=biome.ground==='street';
  const density=random(coordinateSeed(seed^0x60da47,Math.floor(cx/3),Math.floor(cy/3)))();
  const origin=cx===0&&cy===0;
  const props=scenery(biomes[region.base],ox,oy,rng,density,origin).filter(prop=>{
    const weight=blendAt(region,cx,cy,(prop.x-ox)/SIZE,(prop.y-oy)/SIZE);
    return weight<(prop.rise>1?.47:.57);
  });
  if(region.patch){
    const maxProps=Math.max(biomes[region.base].density?.[1]||4,biomes[region.patch].density?.[1]||4);
    for(const prop of scenery(biomes[region.patch],ox,oy,rng,density,false)){
      if(props.length>=maxProps)break;
      if(prop.type==='pine'&&props.filter(item=>item.type==='pine').length>=2)continue;
      const weight=blendAt(region,cx,cy,(prop.x-ox)/SIZE,(prop.y-oy)/SIZE);
      const spaced=props.every(item=>Math.hypot(item.x-prop.x,item.y-prop.y)>(prop.type==='pine'?109:58));
      if(spaced&&weight>(prop.rise>1?.76:.57)&&clearLot(prop,props))props.push(prop);
    }
  }
  // 所有可进建筑共用一个名额，补给箱占独立区间。出生区不抽取。
  const roll=random((seed^0x5f115b)+Math.imul(cx,102679)+Math.imul(cy,957749));
  const draw=origin?1:roll(),skins=random((seed^0x759cf801)+Math.imul(cx,158365237)+Math.imul(cy,17263717));
  let room=null,item=null;
  if(draw<HOUSE_CHANCE){
    // 原有特殊建筑在对应主地貌中占用一定比例，混合地貌仅生成对应旅舍。
    const special=roll();
    const type=region.base===name&&name==='forest'&&special<.12?'temple':
      region.base===name&&name==='desert'&&special<.23?'pyramid':null;
    const layout=type?1.15:.94+roll()*.42;
    room={type:type||pick(houseStyles[name],skins),x:ox+230,y:oy+210,layout};
    if(!type)Object.assign(room,{encounter:roll(),destination:roll()});
    props.length=0;
  }else if(draw<HOUSE_CHANCE+CHEST_CHANCE){
    item={x:ox+(streets?45:75+rng()*310),y:oy+75+rng()*310,drop:rng()<.5?'bomb':'magnet'};
  }
  if(!room)addWreck(seed,cx,cy,stage,region,props,item);
  for(const prop of props){
    if(prop.type==='pine')prop.skin=pick(treeStyles,skins);
    // 以碰撞物的实际落点取色，跨区块的同一片地貌享有一致的材质。
    if(prop.block&&prop.rise===1){
      prop.land=blendAt(region,cx,cy,(prop.x-ox)/SIZE,(prop.y-oy)/SIZE)>.5?region.patch:region.base;
    }
  }
  const barriers=props.flatMap(prop=>prop.block?[prop.block]:[]);
  if(room){
    for(const [a,b,c,d] of [[-145,-104,145,-88],[-145,-90,-129,112],[129,-90,145,112],[-145,96,-43,112],[43,96,145,112]]){
      barriers.push({left:room.x+a*room.layout,top:room.y+b*room.layout,right:room.x+c*room.layout,bottom:room.y+d*room.layout});
    }
  }
  if(item&&barriers.some(block=>overlap({left:item.x-19,right:item.x+19,top:item.y-19,bottom:item.y+19},block,9))){
    item.x=ox+32;
  }
  // 单独的随机序列，调整装饰不会改变宝箱与碰撞。
  const scatter=random(coordinateSeed(seed^0x2aa349,cx,cy)),decor=[];
  const count=(streets?4:7)+Math.floor(scatter()*5);
  for(let i=0;i<count*3&&decor.length<count;i++){
    const u=.056+scatter()*.888,v=.11+scatter()*.84,x=ox+u*SIZE,y=oy+v*SIZE;
    if(room&&Math.abs(x-room.x)<165*room.layout&&Math.abs(y-room.y)<138*room.layout)continue;
    if(item&&Math.hypot(x-item.x,y-item.y)<42)continue;
    if(props.some(p=>Math.hypot(x-p.x,y-p.y)<propSizes[p.type]*p.scale*.42+16)
      ||decor.some(d=>Math.hypot(x-d.x,y-d.y)<53))continue;
    const weight=blendAt(region,cx,cy,u,v);
    const land=scatter()<weight?region.patch:region.base;

    const street=biomes[land].ground==='street';
    const curb=Math.min(u,v,1-u,1-v)*SIZE;
    if(street&&curb<42&&scatter()<.88)continue;
    const type=pick(surfaces[land].decor,scatter);
    if(decor.some(d=>d.type===type&&Math.hypot(x-d.x,y-d.y)<148))continue;
    if(type==='cone'&&(curb>98||decor.some(d=>d.type==='cone')))continue;
    decor.push({type,x,y,width:details[type]*1.26*(.41+.64*scatter()),flip:scatter()<.5});
  }
  const feature=room||item?null:fieldAt(seed,cx,cy,region,barriers,props);
  const visibleDecor=feature?decor.filter(o=>Math.hypot(o.x-feature.x,o.y-feature.y)>feature.r+5):decor;
  return {key:key(cx,cy),cx,cy,room,biome:name,region,decor:visibleDecor,props,item,barriers,feature};
}
