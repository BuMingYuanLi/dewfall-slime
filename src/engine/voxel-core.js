// 正交体素渲染。每节骨骼共用同一深度缓冲，肩、前臂、手和剑可穿过模型的前后层。
// 以投影后的三个局部基向量直接确定朝向相机的面，每个长方体最多光栅化三个面。
const {sin,cos,abs,min,max,ceil,floor}=Math;
const tones=new Map();
function tone(hex,light){
  let base=tones.get(hex);
  if(!base){
    const n=parseInt(hex.slice(1),16);
    base=[n>>>16,n>>8&255,n&255];tones.set(hex,base);
  }
  const cold=max(0,1-light);
  const r=min(255,base[0]*light),g=min(255,base[1]*light+cold*7),b=min(255,base[2]*light+cold*26);
  return (255<<24)|(b<<16)|(g<<8)|r;
}
export function voxelSurface(width,height,scale,originY){
  const n=width*height;
  const depth=new Float32Array(n),paint=new Uint32Array(n);
  const frames=[new Float64Array(12)];
  let m=frames[0],level=0,image,out,flash=0;
  function begin(yaw=0,pitch=.2,glow=0){
    depth.fill(-1e5);paint.fill(0);flash=glow;
    const c=cos(yaw),s=sin(yaw),u=cos(pitch),v=sin(pitch);
    m[0]=c;m[1]=-s*v;m[2]=-s*u;
    m[3]=0;m[4]=-u;m[5]=v;
    m[6]=s;m[7]=c*v;m[8]=c*u;
    m[9]=width/2;m[10]=originY;m[11]=0;
  }
  function joint(x,y,z,rx,ry,rz,draw){
    const a=m,b=frames[++level]??=new Float64Array(12);
    const i=cos(rx),j=sin(rx),k=cos(ry),l=sin(ry),u=cos(rz),v=sin(rz);
    for(let d=0;d<3;d++){
      const ax=a[d],ay=a[d+3],az=a[d+6];
      const X=ax*k-az*l,Z=ax*l+az*k,Y=ay*i+Z*j;
      b[d]=X*u+Y*v;b[d+3]=Y*u-X*v;b[d+6]=Z*i-ay*j;
      b[d+9]=a[d+9]+(ax*x+ay*y+az*z)*scale;
    }
    m=b;
    try{draw();}finally{m=a;level--;}
  }
  function face(x,y,z,axis,half,aa,ha,bb,hb,color){
    const nz=m[axis+2];
    if(abs(nz)<.00001)return;
    const sign=nz>0?1:-1,nx=m[axis]*sign,ny=m[axis+1]*sign;
    x+=nx*half;y+=ny*half;z+=abs(nz)*half;
    const ax=m[aa]*ha,ay=m[aa+1]*ha,az=m[aa+2]*ha;
    const bx=m[bb]*hb,by=m[bb+1]*hb,bz=m[bb+2]*hb;
    const det=ax*by-ay*bx;
    if(abs(det)<1e-6)return;
    const w=abs(ax)+abs(bx),h=abs(ay)+abs(by);
    const left=max(0,ceil(x-w-.5001)),right=min(width-1,floor(x+w-.4999));
    const top=max(0,ceil(y-h-.5001)),bottom=min(height-1,floor(y+h-.4999));
    const du=by/det,dv=-ay/det,ru=-bx/det,rv=ax/det;
    const rgb=tone(color,.88+.18*abs(nz)-nx*.235-ny*.34+flash);
    for(let row=top;row<=bottom;row++){
      const py=row+.5-y;
      let u=(left+.5-x)*du+py*ru,v=(left+.5-x)*dv+py*rv;
      let off=width*row+left;
      for(let col=left;col<=right;col++,off++,u+=du,v+=dv){
        if(abs(u)>1.00001||abs(v)>1.00001)continue;
        const d=z+az*u+bz*v;
        if(depth[off]<=d+.0001){depth[off]=d;paint[off]=rgb;}
      }
    }
  }
  function box(x,y,z,w,h,d,color){
    const X=m[9]+(x*m[0]+y*m[3]+z*m[6])*scale;
    const Y=m[10]+(x*m[1]+y*m[4]+z*m[7])*scale;
    const Z=m[11]+(x*m[2]+y*m[5]+z*m[8])*scale;
    const a=w*scale*.5,b=h*scale*.5,c=d*scale*.5;
    face(X,Y,Z,0,a,3,b,6,c,color);
    face(X,Y,Z,3,b,6,c,0,a,color);
    face(X,Y,Z,6,c,0,a,3,b,color);
  }
  function finish(ctx){
    if(!image){
      image=ctx.createImageData(width,height);
      out=new Uint32Array(image.data.buffer);
    }
    // 轮廓只描一次，不给每个小方块加黑边。大深度落差产生局部接触阴影。
    const bias=scale*2.5;
    for(let i=0;i<n;i++){
      const c=paint[i];
      if(!c){
        out[i]=paint[i+1]||paint[i-1]||paint[i-width]||paint[i+width]?0xf12a1420:0;
        continue;
      }
      const d=depth[i]+bias;
      out[i]=depth[i-width]>d||depth[i-1]>d||depth[i+1]>d||depth[i+width]>d?
        0xff000000|((c&0xfcfcfc)>>>2)*3:c;
    }
    ctx.putImageData(image,0,0);
  }
  return {box,joint,begin,finish};
}

// 模型是独立的显示设置，切换时不写入角色存档。
const pref='dewfall.battle-models';
let enabled=true;
try{enabled=globalThis.localStorage?.getItem(pref)!=='classic';}catch{}
export const usingVoxels=()=>enabled;
export function switchModels(){
  enabled=!enabled;
  try{globalThis.localStorage?.setItem(pref,enabled?'voxel':'classic');}catch{}
  return enabled;
}
