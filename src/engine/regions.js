// A patch lives inside a ten-by-ten chunk district. Its center and outline come
// from the same seed in the worker and on the main thread.
export const REGION_GRID=7;
const DISTRICT=10;
const FOREIGN_CHANCE=.16, LOCAL_CHANCE=.25;
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{const t=clamp(n);return t*t*(3-2*t);};

function districtPatch(seed,x,y,stage,random){
  const rng=random(seed^0x95ab5689^Math.imul(x,797003413)^Math.imul(y,64256117));
  const roll=rng();
  const local=stage.regions.slice(1).filter(id=>!stage.foreign?.includes(id));
  const choices=roll<FOREIGN_CHANCE?stage.foreign:roll<FOREIGN_CHANCE+LOCAL_CHANCE?local:null;
  if(!choices?.length)return null;
  const cx=x*DISTRICT+4.48+rng()*1.04,cy=y*DISTRICT+4.48+rng()*1.04;
  if(Math.hypot(cx,cy)<6.2)return null;
  return { name:choices[Math.floor(rng()*choices.length)],cx,cy,rx:2.68+rng()*.82,
    ry:2.52+rng()*.96,phase:rng()*Math.PI*2 };
}

function coverage(patch,x,y){
  const dx=(x-patch.cx)/patch.rx,dy=(y-patch.cy)/patch.ry;
  const angle=Math.atan2(dy,dx);
  const edge=1+.084*Math.cos(angle*3+patch.phase)+.032*Math.sin(angle*5+patch.phase);
  // Soft shoulders are part of the patch. Both chunks sample the exact same
  // coordinates at a shared edge so the ground fades across chunk boundaries.
  return ease((edge+.16-Math.hypot(dx,dy))/.32);
}

export function regionForChunk(seed,cx,cy,stage,random){
  const base=stage.regions[0];
  const ix=Math.floor(cx/DISTRICT),iy=Math.floor(cy/DISTRICT);
  let best=null,peak=0;
  for(let y=iy-1;y<=iy+1;y++)for(let x=ix-1;x<=ix+1;x++){
    const patch=districtPatch(seed,x,y,stage,random);
    if(!patch||Math.abs(patch.cx-cx-.5)>4.9||Math.abs(patch.cy-cy-.5)>4.9)continue;
    const weights=[];
    let weight=0;
    for(let j=0;j<REGION_GRID;j++)for(let i=0;i<REGION_GRID;i++){
      const value=coverage(patch,cx+i/(REGION_GRID-1),cy+j/(REGION_GRID-1));
      weights.push(value);weight=Math.max(weight,value);
    }
    if(weight>peak){best={base,patch:patch.name,weights};peak=weight;}
  }
  return best||{base,patch:null};
}

export function regionWeight(region,x,y){
  if(!region.patch)return 0;
  const last=REGION_GRID-1;
  const sx=clamp(x)*last,sy=clamp(y)*last;
  const ix=Math.min(Math.floor(sx),last-1),iy=Math.min(Math.floor(sy),last-1);
  const a=iy*REGION_GRID+ix, b=a+REGION_GRID;
  const fx=sx-ix,fy=sy-iy,w=region.weights;
  return (w[a]+(w[a+1]-w[a])*fx)*(1-fy)+(w[b]+(w[b+1]-w[b])*fx)*fy;
}

// 连续世界噪声，负坐标与正坐标共用格点。
function lattice(x,y){
 let h=Math.imul(x,374761393)+Math.imul(y,668265263);
 h=Math.imul(h^(h>>>13),1274126177);
 return ((h^(h>>>16))>>>0)/4294967296;
}
export function noise(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=ease(x-a),v=ease(y-b);
 return ((1-u)*lattice(a,b)+u*lattice(a+1,b))* (1-v)
        +((1-u)*lattice(a,b+1)+u*lattice(a+1,b+1))*v;
}
export function blendAt(region,cx,cy,u,v){
 const w=regionWeight(region,u,v);
 if(w<=0||w>=1)return w;
 const x=cx+u,y=cy+v;
 const edge=(noise(x*4,y*4)-.5)*.38+(noise(x*17,y*17)-.5)*.17+(noise(x*48,y*48)-.5)*.08;
 return ease(w+edge*4*w*(1-w));
}
