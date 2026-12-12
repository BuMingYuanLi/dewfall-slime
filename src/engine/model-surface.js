// 正交镜头与可复用的深度缓冲。关节在三维空间中摆动，逐像素决定前后遮挡。
const TAU=2*Math.PI;
const circles=new Map();
function circle(n){
  if(!circles.has(n))circles.set(n,Array.from({length:n},(_,i)=>[Math.cos(i*TAU/n),Math.sin(i*TAU/n)]));
  return circles.get(n);
}
const colorTable=new Map();
function rgb(color){
  if(!colorTable.has(color)){
    const hex=color.slice(1),n=parseInt(hex.length===3?hex.replace(/./g,s=>s+s):hex,16);
    colorTable.set(color,[n>>>16,n>>>8&255,n&255]);
  }
  return colorTable.get(color);
}
const unit=v=>{const n=Math.hypot(...v)||1;return v.map(i=>i/n)};
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export function surface(n){
  const depth=new Float32Array(n*n),image=new ImageData(n,n),pixels=image.data;
  let co,si,scale,cx,cy;
  function begin(yaw,extent){
    depth.fill(-Infinity);pixels.fill(0);scale=n/extent;
    co=Math.cos(yaw);si=Math.sin(yaw);cx=n*.5;cy=n*.813;
  }
  function project([x,y,z]){
    const d=z*co-x*si;
    return [cx+scale*(x*co+z*si),cy-scale*(y*.95-d*.31225),scale*(d*.95+y*.31225)];
  }
  function triangle(a,b,c,color){
    const x0=a[0],y0=a[1],z0=a[2],u=b[0]-x0,v=b[1]-y0,w=b[2]-z0;
    const s=c[0]-x0,t=c[1]-y0,h=c[2]-z0;
    const det=u*t-v*s;
    if(Math.abs(det)<.035)return;
    const l=Math.max(0,Math.ceil(Math.min(x0,b[0],c[0]))),r=Math.min(n-1,Math.floor(Math.max(x0,b[0],c[0])));
    const top=Math.max(0,Math.ceil(Math.min(y0,b[1],c[1]))),bottom=Math.min(n-1,Math.floor(Math.max(y0,b[1],c[1])));
    if(r<l||bottom<top)return;
    const nx=(v*h-w*t)/det,ny=(w*s-u*h)/det,inv=1/Math.sqrt(nx*nx+ny*ny+1);
    const light=Math.max(0,(.52-.44*nx-.73*ny)*inv),rim=Math.pow(1-inv,3);
    const [cr,cg,cb]=rgb(color),tone=.60+.48*light;
    const red=cr*tone+27*rim+16*light**6,green=cg*tone+32*rim,blue=cb*tone+12*(1-light)+40*rim;
    const dx=t/det,dy=-s/det,ex=-v/det,ey=u/det;
    for(let j=top;j<=bottom;j++){
      let f=(l-x0)*dx+(j-y0)*dy,g=(l-x0)*ex+(j-y0)*ey;
      for(let i=l,k=j*n+l;i<=r;i++,k++,f+=dx,g+=ex){
        if(f<-.0001||g<-.0001||f+g>1.0001)continue;
        const d=z0+f*w+g*h;
        if(d<=depth[k])continue;
        depth[k]=d;
        const q=k*4;
        pixels[q]=red;pixels[q+1]=green;pixels[q+2]=blue;pixels[q+3]=255;
      }
    }
  }
  function cap(points,color){
    for(let i=2;i<points.length;i++)triangle(points[0],points[i-1],points[i],color);
  }
  function face(points,color){cap(points.map(project),color)}
  function bridge(a,b,color){
    for(let i=0,j=a.length-1;i<a.length;j=i++){
      triangle(a[i],a[j],b[j],color);
      triangle(a[i],b[j],b[i],color);
    }
  }
  function orb([x,y,z],[rx,ry,rz],color,sides=8,rings=5){
    const ring=circle(sides);
    let prev;
    for(let i=0;i<=rings;i++){
      const theta=Math.PI*i/rings,sin=Math.sin(theta),v=y+ry*Math.cos(theta);
      const next=ring.map(([a,b])=>project([x+a*rx*sin,v,z+b*rz*sin]));
      if(prev)bridge(prev,next,color);
      prev=next;
    }
  }
  function bone(a,b,r1,r2,color,sides=7){
    const d=unit(b.map((v,i)=>v-a[i])),side=unit(cross(d,Math.abs(d[1])<.86?[0,1,0]:[0,0,1]));
    const up=cross(side,d),ring=circle(sides);
    const end=(pivot,r)=>ring.map(([x,y])=>project(pivot.map((v,i)=>v+r*(side[i]*x+up[i]*y))));
    const near=end(a,r1),far=end(b,r2);
    bridge(near,far,color);
    if(r1)cap(near,color);
    if(r2)cap(far,color);
  }
  function eye([x,y,z],r,color='#fff6bf'){
    orb([x,y,z],[r,r*1.15,r*.78],color,8,4);
    orb([x+.09*r,y-.08*r,z+r*.54],[r*.69,r*.89,r*.59],'#181325',8,4);
    orb([x-.15*r,y+.37*r,z+r*1.06],[r*.29,r*.32,r*.26],'#ffffff',6,3);
  }
  function finish(canvas){
    // 沿着边缘压暗一圈，前臂交叠身体时保留轮廓。
    for(let i=n+1;i<depth.length-n-1;i++){
      const z=depth[i];
      if(z===-Infinity)continue;
      const near=Math.max(depth[i-n],depth[i+n],depth[i-1],depth[i+1]);
      const outer=Math.min(depth[i-n],depth[i+n],depth[i-1],depth[i+1])===-Infinity;
      if(!outer&&near-z<scale*9)continue;
      const k=i*4,shade=outer?.53:.69;
      pixels[k]*=shade;pixels[k+1]*=shade;pixels[k+2]*=shade;
    }
    canvas.getContext('2d').putImageData(image,0,0);
  }
  return {begin,finish,face,bone,orb,eye};
}
