import {landmark} from './landmark-models.js';
import {wideModel,wideAspects} from './wide-models.js';
import {frontierModel} from './frontier-models.js';

// 原场景沿 Y 轴压缩到 71%。相机正交投影，深度缓冲负责交叉枝叶、矿簇和炉体的遮挡。
const fields=['trunk','leaf','light','rock','dark','accent','metal','sand','crystal'];
const colors={
  forest:'74422d 348359 9bde79 778b83 273947 ffcc68 738289 d9b77a 7adcd4',
  marsh: '4a3d45 24746d 87d4c0 526d78 1d3042 67edd0 517784 9f9273 80dcca',
  ember: '63363a b85836 ffb449 725055 311f36 ff7449 855e54 d38041 f67757',
  desert:'80442e 4c9773 b8d578 b06244 512f39 ffb46a b27e57 e8a45a ffce62',
  oasis: '725038 429b72 c1ed95 997054 353b44 76fff1 a88a56 d4ac6b 74dcca',
  city:  '614137 547656 97b79c 636c76 232c45 ffc84c 7b91a3 c79674 6aeaff',
  ruins: '624843 808854 abbb76 84756e 352e3d e1883a 907d77 ad8458 57d6ce',
  moon:  '483978 625ba1 e3b6ff 695e91 242347 a881ff 7188a5 b9a5cf ba88ff',
  tidepool:'785675 429d8b ffd5a2 5e98a0 205276 ff8569 80c3b9 edce91 9ffdeb',
  rime:  '594765 7e9abd f7fcff 96b9d8 39477b e6faff a7cced deeaf3 8addff',
  slag:  '542e2d 99422a ffd582 694555 24182b ff511d 734b49 b96738 e37524',
  reef:  '60365b 1e9289 ffb37c 437a89 163c60 ff6976 64abaf dfbf99 88fff2',
  frost: '433f65 6691b8 ecffff 7299bf 233665 b7edff 8abcda d0e8ec 7adaff',
  forge: '6b3630 9c4934 ffde91 74535a 342335 ff6924 966452 c97447 ffac35',
  grove: '76434a 479c63 ffe79b 637971 2e3547 f586aa 95ad8a d8b177 ffdeee'
};
export const palette=Object.fromEntries(Object.entries(colors).map(([id,row])=>{
  const values=row.split(' ');
  return [id,Object.fromEntries(fields.map((key,i)=>[key,'#'+values[i]]))];
}));
const tau=Math.PI*2;
const sizes={...wideAspects,pine:1.36,stone:.77,sandstone:1.05,cactus:1.36,moonStone:.82,crystal:1.2,
  rubble:.69,barricade:.73,coral:1.1,iceShard:1.25,kiln:1.07,lotus:1.04};
export const modelTypes=Object.keys(sizes);

function geometry(p){
  const faces=[];
  const face=(points,color)=>faces.push({points,color});
  const ring=(x,y,z,rx,rz,sides=7,angle=0)=>Array.from({length:sides},(_,i)=>{
    const a=angle+tau*i/sides;
    return [x+Math.cos(a)*rx,y,z+Math.sin(a)*rz];
  });
  function join(bottom,top,color){
    for(let i=0;i<bottom.length;i++){
      const j=(i+1)%bottom.length;
      face([bottom[i],bottom[j],top[j],top[i]],color);
    }
    face(top,color);
  }
  function frustum(x,y,z,rx,rz,h,scale,color,n=7,a=0){
    join(ring(x,y,z,rx,rz,n,a),ring(x,y+h,z,rx*scale,rz*scale,n,a),color);
  }
  function box(x,y,z,w,h,d,color,a=0){
    const c=Math.cos(a),s=Math.sin(a);
    const floor=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+(w*u*c-d*v*s)/2,y,z+(w*u*s+d*v*c)/2]);
    join(floor,floor.map(([x,y,z])=>[x,y+h,z]),color);
  }
  function gem(x,y,z,rx,ry,rz,color,n=7){
    const loop=ring(x,y,z,rx,rz,n);
    for(let i=0;i<n;i++)for(const sign of [-1,1])face([loop[i],loop[(i+1)%n],[x,y+sign*ry,z]],color);
  }
  return {p,faces,face,ring,join,frustum,box,gem};
}

export function buildModel(type,skin,land){
  if(!Object.hasOwn(sizes,type))return null;
  const m=geometry(palette[land]||palette.forest);
  if(Object.hasOwn(wideAspects,type))wideModel(type,m);
  else if(['coral','iceShard','kiln','lotus'].includes(type))frontierModel(type,m);
  else landmark(type,skin||type,m);
  return m.faces;
}

const vertical=Math.sqrt(1-.71*.71);
function project([x,y,z],c,s){
  const side=x*c+z*s,depth=z*c-x*s;
  return [side,depth*.71-y*vertical,depth*vertical+y*.71];
}

// 每种模型只在首次出现时离屏计算。三角形重心坐标同时插值深度和接地阴影。
function triangle(a,b,c,rgb,w,h,data,depth){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2];
  const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  if(Math.abs(nz)<1e-8)return;
  const lit=Math.max(0,(-nx*.53-ny*.72+nz*.45)*Math.sign(nz)/Math.hypot(nx,ny,nz));
  const light=.61+lit*.61;
  const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])));
  const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
  for(let y=y0;y<=y1;y++){
    const shade=light*(1-.21*Math.max(0,3*y/h-2));
    for(let x=x0;x<=x1;x++){
      const dx=x+.5-a[0],dy=y+.5-a[1];
      const u=(dx*vy-dy*vx)/nz,v=(dy*ux-dx*uy)/nz;
      if(u<-.00001||v<-.00001||u+v>1.00001)continue;
      const z=a[2]+u*uz+v*vz,i=y*w+x;
      if(z<depth[i])continue;
      depth[i]=z;
      data[4*i]=(rgb>>16)*shade;data[4*i+1]=((rgb>>8)&255)*shade;
      data[4*i+2]=(rgb&255)*shade+(1-lit)*8;data[4*i+3]=255;
    }
  }
}

export function rasterize(type,skin,land,angle,w){
  const faces=buildModel(type,skin,land);
  const h=Math.round(w*(type==='pine'&&skin&&skin!=='pine'?1.11:sizes[type]));
  const data=new Uint8ClampedArray(w*h*4),depth=new Float32Array(w*h).fill(-Infinity);
  const c=Math.cos(angle),s=Math.sin(angle);
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const face of faces){
    face.points=face.points.map(pt=>{
      const p=project(pt,c,s);
      left=Math.min(left,p[0]);right=Math.max(right,p[0]);top=Math.min(top,p[1]);bottom=Math.max(bottom,p[1]);
      return p;
    });
  }
  const sx=(w-3)/(right-left),sy=(h-3)/(bottom-top);
  for(const {points,color} of faces){
    const rgb=parseInt(color.slice(1),16);
    for(const p of points){p[0]=1.5+(p[0]-left)*sx;p[1]=1.5+(p[1]-top)*sy;p[2]*=sx;}
    for(let i=2;i<points.length;i++)triangle(points[0],points[i-1],points[i],rgb,w,h,data,depth);
  }
  return {data,w,h};
}

const cache=new Map();
export function obstacle(prop){
  if(!Object.hasOwn(sizes,prop.type))return null;
  const {type,skin,land,flip}=prop,key=[type,skin,land,Number(flip)].join('/');
  if(cache.has(key))return cache.get(key);
  const small=(navigator.deviceMemory||8)<5;
  const width=(type==='pine'?224:160)*(small?.75:1);
  const {data,w,h}=rasterize(type,skin,land,flip?-.32:.31,width);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  canvas.getContext('2d').putImageData(new ImageData(data,w,h),0,0);
  if(cache.size>=(small?40:80))cache.delete(cache.keys().next().value);
  cache.set(key,canvas);
  return canvas;
}
