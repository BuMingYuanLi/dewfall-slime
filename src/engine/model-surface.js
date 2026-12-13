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
  const detailed=n>168;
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
  // 椭球直接求每条正交视线的前交点。由隐函数梯度得到连续法线，
  // 即使脸颊或指节只有十多个像素，弧面也不会出现三角形拼接痕迹。
  function ellipsoid(x,y,z,rx,ry,rz,color){
    const [px,py,pz]=project([x,y,z]),[red,green,blue]=rgb(color);
    const A=(rx*scale)**2,B=(ry*scale)**2,C=(rz*scale)**2;
    const x2=co*co,y2=si*si,H=.95,V=.31225;
    const ra=Math.sqrt(A*x2+C*y2),rb=Math.sqrt((A*y2+C*x2)*V*V+B*H*H);
    const left=Math.max(0,Math.ceil(px-ra)),right=Math.min(n-1,Math.floor(px+ra));
    const top=Math.max(0,Math.ceil(py-rb)),bottom=Math.min(n-1,Math.floor(py+rb));
    const uu=x2/A+y2/C,dd=y2/A+x2/C,ud=si*co*(1/C-1/A);
    const uv=-V*ud,uw=H*ud,vv=H*H/B+V*V*dd;
    const vw=V*H*(1/B-dd),ww=V*V/B+H*H*dd;
    for(let j=top;j<=bottom;j++){
      const v=py-j;
      for(let i=left,q=j*n+left;i<=right;i++,q++){
        const u=i-px,b=u*uw+v*vw,d=b*b-ww*(uu*u*u+2*uv*u*v+vv*v*v-1);
        if(d<0)continue;
        const root=Math.sqrt(d),w=(root-b)/ww,at=pz+w;
        if(at<=depth[q])continue;
        depth[q]=at;
        const nx=u*uu+v*uv+w*uw,ny=u*uv+v*vv+w*vw;
        const inv=1/Math.sqrt(nx*nx+ny*ny+d),nz=root*inv;
        const light=(-.48*nx+.74*ny+.47*root)*inv;
        const half=Math.max(0,(-.28*nx+.43*ny+.858*root)*inv);
        const h4=half*half*half*half,h16=h4*h4*h4*h4;
        const spec=h16*23+h16*h16*h16*h16*12;
        const rim=(1-nz)**2*Math.max(0,.18+(.47*nx+.77*ny)*inv);
        const soft=.49+Math.max(0,.24+.45*light)+.025*ny*inv;
        const k=q*4;
        pixels[k]=red*soft+spec+rim*73+Math.max(0,light)*6;
        pixels[k+1]=green*soft+spec+rim*97+3;
        pixels[k+2]=blue*soft+spec+rim*111+13-Math.max(0,light)*12;
        pixels[k+3]=255;
      }
    }
  }
  function orb([x,y,z],[rx,ry,rz],color,sides=8,rings=5){
    if(detailed&&rx>0&&ry>0&&rz>0)return ellipsoid(x,y,z,rx,ry,rz,color);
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
    if(detailed&&Math.max(r1,r2)>3)sides=Math.max(sides,Math.max(r1,r2)>10?14:10);
    const d=unit(b.map((v,i)=>v-a[i])),side=unit(cross(d,Math.abs(d[1])<.86?[0,1,0]:[0,0,1]));
    const up=cross(side,d),ring=circle(sides);
    const end=(pivot,r)=>ring.map(([x,y])=>project(pivot.map((v,i)=>v+r*(side[i]*x+up[i]*y))));
    const near=end(a,r1),far=end(b,r2);
    bridge(near,far,color);
    if(r1)cap(near,color);
    if(r2)cap(far,color);
  }
  function eye([x,y,z],r,color='#fff6bf'){
    if(detailed){
      // 眼眶、虹膜、瞳孔和双高光位于不同深度，跟头部一起转。
      orb([x,y+.11*r,z-.16*r],[1.16*r,1.32*r,.78*r],'#322038');
      orb([x,y,z],[r,r*1.11,r*.79],color);
      orb([x+.06*r,y-.025*r,z+.48*r],[.775*r,.94*r,.63*r],'#251933');
      orb([x+.04*r,y-.31*r,z+.78*r],[.68*r,.63*r,.42*r],'#5f5781');
      orb([x+.06*r,y+.025*r,z+.86*r],[.54*r,.72*r,.51*r],'#120f26');
      orb([x-.16*r,y+.36*r,z+1.32*r],[.25*r,.28*r,.15*r],'#fffefa');
      orb([x+.37*r,y-.43*r,z+1.19*r],[.117*r,.123*r,.11*r],'#c4faff');
      return;
    }
    orb([x,y,z],[r,r*1.15,r*.78],color,8,4);
    orb([x+.09*r,y-.08*r,z+r*.54],[r*.69,r*.89,r*.59],'#181325',8,4);
    orb([x-.15*r,y+.37*r,z+r*1.06],[r*.29,r*.32,r*.26],'#ffffff',6,3);
  }
  function finish(canvas){
    // 沿着边缘压暗一圈，前臂交叠身体时保留轮廓。
    for(let i=n+1;i<depth.length-n-1;i++){
      const z=depth[i];
      if(z===-Infinity){
        if(detailed&&(depth[i+1]>-Infinity||depth[i-1]>-Infinity||depth[i-n]>-Infinity||depth[i+n]>-Infinity)){
          const k=i*4;
          pixels[k]=28;pixels[k+1]=22;pixels[k+2]=44;pixels[k+3]=194;
        }
        continue;
      }
      const near=Math.max(depth[i-n],depth[i+n],depth[i-1],depth[i+1]);
      const outer=Math.min(depth[i-n],depth[i+n],depth[i-1],depth[i+1])===-Infinity;
      if(!outer&&near-z<scale*9)continue;
      const k=i*4,shade=outer?(detailed?.77:.53):.69;
      pixels[k]*=shade;pixels[k+1]*=shade;pixels[k+2]*=shade;
    }
    canvas.getContext('2d').putImageData(image,0,0);
  }
  return {begin,finish,face,bone,orb,eye};
}
