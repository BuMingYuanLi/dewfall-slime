import {biomes} from '../data/stages.js';
import {url} from '../data/art.js';
import {surfaces,details} from '../data/landscape.js';
import {SIZE,random} from './terrain.js';
import {blendAt,noise} from './regions.js';

const maps=new Map(),pending=new Map();
const mod=(v,n)=>((v%n)+n)%n;
export const GROUND_W=448,GROUND_H=318;
function surface(width,height){
  if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(width,height);
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  return canvas;
}

// 原图的两条边在重叠区内平滑对接。依次处理横纵方向，四角也共享同一纹理。
// 只在解码时做一次，避免逐帧读回 GPU 像素。
function wrap(image){
  const size=768,pad=96,n=size-pad;
  const canvas=surface(size,size),ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,size,size);
  const pixels=ctx.getImageData(0,0,size,size),data=pixels.data;
  for(let k=0;k<pad;k++){
    const t=k/(pad-1),f=t*t*(3-2*t);
    for(let j=0;j<size;j++){
      const a=4*(j*size+k);
      for(let c=0;c<3;c++){
        data[a+c]=data[a+c]*f+data[a+n*4+c]*(1-f);
      }
    }
  }
  for(let k=0;k<pad;k++){
    const t=k/(pad-1),f=t*t*(3-2*t);
    for(let j=0;j<n;j++){
      const b=4*(k*size+j);
      for(let c=0;c<3;c++)data[b+c]=data[b+c]*f+data[b+n*size*4+c]*(1-f);
    }
  }
  canvas.width=canvas.height=n;
  ctx.putImageData(pixels,0,0);
  image.close?.();
  return canvas;
}

async function load(id){
  const ground=!!surfaces[id];
  const src=url('world/'+(ground?'ground/'+(surfaces[id].file||id)+'.webp':'detail/'+id+'.png'));
  let image;
  if(typeof createImageBitmap==='function'){
    const response=await fetch(src);
    image=await createImageBitmap(await response.blob());
  }else{
    image=new Image();image.src=src;await image.decode();
  }
  maps.set(id,ground&&id!=='city'?wrap(image):image);
}

export function prepareGround(stage){
  // 同一主题的主副地貌共享解码后的纹理，保留各自的颜色、装饰和随机位置。
  const ids=[...new Set(stage.regions.map(id=>surfaces[id].theme||id)),...Object.keys(details)];
  return Promise.all(ids.map(id=>{
    if(!pending.has(id))pending.set(id,load(id).catch(()=>pending.delete(id)));
    return pending.get(id);
  }));
}

// 纹理周期独立于区块尺寸，坐标穿过原点也能连续取样。
function tile(ctx,image,cx,cy,period,offset=0){
  const {width:w,height:h}=ctx.canvas;
  const x=mod(cx+offset,period),y=mod(cy+offset,period);
  for(let i=-x;i<1;i+=period)for(let j=-y;j<1;j+=period)
    ctx.drawImage(image,i*w,j*h,w*period,h*period);
}

function streets(ctx,w,h,chunk){
  const x=w*58/SIZE,y=h*58/SIZE;
  ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.rect(x,y,w-2*x,h-2*y);ctx.clip('evenodd');
  ctx.fillStyle='#222c33';ctx.fillRect(0,0,w,h);
  const wear=maps.get('ruins');
  if(wear){ctx.globalAlpha=.17;tile(ctx,wear,chunk.cx,chunk.cy,2);ctx.globalAlpha=1;}
  ctx.fillStyle='#e1bb6c78';
  for(let i=2;i<12;i++){
    const a=i/14;
    ctx.fillRect(a*w,0,w*.036,1.4);ctx.fillRect(a*w,h-1.4,w*.036,1.4);
    ctx.fillRect(0,a*h,1.8,h*.036);ctx.fillRect(w-1.8,a*h,1.8,h*.036);
  }
  ctx.fillStyle='#c8d4c95a';
  for(let i=0;i<5;i++){
    ctx.fillRect(x+6,3+i*y/5,11,y*.1);ctx.fillRect(w-x-17,h-5-i*y/5,11,y*.1);
  }
  ctx.restore();
  ctx.strokeStyle='#141d27b5';ctx.lineWidth=6;ctx.strokeRect(x,y,w-2*x,h-2*y);
  ctx.strokeStyle='#9d9c90';ctx.lineWidth=2;ctx.strokeRect(x,y,w-2*x,h-2*y);
}

// 地表细节只在区块生成时绘制，独立的随机序列不改变刷怪、房屋或碰撞。
function accents(c,id,cx,cy,w,h){
  if(!['reef','forge','grove','frost'].includes(id))return;
  const roll=random(Math.imul(cx,107249)^Math.imul(cy,906689)^0x165c51);
  c.save();c.lineCap='round';c.lineJoin='round';
  if(id==='reef'){
    c.strokeStyle='#90fff634';
    for(let i=0;i<16;i++){
      const x=52+roll()*(w-104),y=10+roll()*(h-20),r=14+roll()*32;
      c.lineWidth=.8+roll()*1.6;
      c.beginPath();c.ellipse(x,y,r,r*.19,0,.1,2.85);c.stroke();
      c.beginPath();c.ellipse(x+r*.28,y+4,r*.61,r*.19,0,.2,2.02);c.stroke();
    }
  }else if(id==='grove'){
    for(let i=0;i<42;i++){
      const x=24+roll()*(w-48),y=20+roll()*(h-40);
      c.fillStyle=roll()<.34?'#ffd4d047':'#b5ed6f35';
      for(let j=0;j<3;j++){
        c.beginPath();c.ellipse(x+roll()*19,y+roll()*8,1+roll()*3,1+roll(),roll()*3,0,Math.PI*2);c.fill();
      }
    }
  }else{
    const ice=id==='frost';
    for(let i=0;i<(ice?4:2);i++){
      const x=80+roll()*(w-160),y=55+roll()*(h-110);
      c.save();c.translate(x,y);c.scale(1,.71);c.rotate(Math.PI*roll());
      c.beginPath();c.moveTo(-70,0);c.lineTo(-35,-7);c.lineTo(-18,6);c.lineTo(12,2);
      c.lineTo(25,-13);c.lineTo(43,-10);c.lineTo(67,-21);
      c.moveTo(-18,6);c.lineTo(-13,24);c.lineTo(10,35);
      c.lineWidth=ice?4:9;c.strokeStyle=ice?'#37568249':'#3216216b';c.stroke();
      c.lineWidth=ice?1.5:3;c.strokeStyle=ice?'#dbfdff56':'#ec532664';c.stroke();
      if(!ice){c.lineWidth=1;c.strokeStyle='#ffa747ab';c.stroke();}
      c.restore();
    }
  }
  c.restore();
}

function material(canvas,chunk,id){
  const {cx,cy}=chunk,ctx=canvas.getContext('2d'),{width:w,height:h}=canvas;
  const b=biomes[id],spec=surfaces[id],theme=spec.theme||id,map=maps.get(theme);
  ctx.fillStyle=b.base;ctx.fillRect(0,0,w,h);
  if(map){
    if(id==='city')ctx.drawImage(map,0,0,w,h);
    else tile(ctx,map,cx,cy,spec.file?3:2);
    // 第二层跨区块使用不同周期，弱化花纹与裂痕的大面积重复。
    if(spec.file){
      ctx.globalAlpha=.18;tile(ctx,map,cx,cy,2,.43);ctx.globalAlpha=1;
    }
    ctx.globalAlpha=spec.opacity;ctx.fillStyle=spec.tint;ctx.fillRect(0,0,w,h);
    ctx.globalAlpha=1;
  }
  accents(ctx,theme,cx,cy,w,h);
  if(b.ground==='street'){
    streets(ctx,w,h,chunk);
    const wear=maps.get('ruins');
    if(wear){
      ctx.globalAlpha=.29;
      ctx.globalCompositeOperation='multiply';tile(ctx,wear,cx,cy,2);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    }
  }
}

// 小尺寸遮罩按世界坐标生成，再由画布双线性放大。光斑、碎土及道路一起跨区过渡。
function shade(chunk,mask){
  const n=81,canvas=surface(n,n),ctx=canvas.getContext('2d'),im=ctx.createImageData(n,n);
  const {region,cx,cy}=chunk;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=i/(n-1),v=j/(n-1),x=cx+u,y=cy+v,k=4*(j*n+i);
    const w=region.patch?blendAt(region,cx,cy,u,v):0;
    if(mask){im.data[k+3]=255*w;continue;}
    const shade=noise(x*1.32,y*1.32)*.65+noise(x*4.6,y*4.6)*.25+noise(x*14,y*14)*.10;
    const edge=4*w*(1-w);
    im.data[k]=edge*156+6;im.data[k+1]=edge*103+19;im.data[k+2]=edge*43+28;
    im.data[k+3]=Math.max(0,119-shade*135)+edge*28;
  }
  ctx.putImageData(im,0,0);
  return canvas;
}

export function paintGround(texture,chunk){
  const {region,cx,cy}=chunk,{width:w,height:h}=texture;
  const ctx=texture.getContext('2d'),full=region.patch&&region.weights.every(v=>v===1);
  material(texture,chunk,full?region.patch:region.base);
  if(region.patch&&!full){
    const layer=surface(w,h),c=layer.getContext('2d');
    material(layer,chunk,region.patch);
    c.globalCompositeOperation='destination-in';c.drawImage(shade(chunk,true),0,0,w,h);
    ctx.drawImage(layer,0,0);
  }
  ctx.drawImage(shade(chunk,false),0,0,w,h);
  // 不参与碰撞和逐帧深度排序的小物件直接烘进地表。
  for(const prop of chunk.decor){
    const image=maps.get(prop.type);
    if(!image)continue;
    const x=(prop.x/SIZE-cx)*w,y=(prop.y/SIZE-cy)*h;
    const width=prop.width*w/SIZE,height=Math.min(y,width*image.height/image.width);
    ctx.save();ctx.translate(x,y);if(prop.flip)ctx.scale(-1,1);
    const ao=ctx.createRadialGradient(0,0,0,0,0,width*.76);
    ao.addColorStop(0,'#030d1b9c');ao.addColorStop(1,'#030d1b00');
    ctx.save();ctx.translate(0,-2);ctx.scale(1,.43);ctx.fillStyle=ao;ctx.fillRect(-width,-width,width*2,width*2);ctx.restore();
    ctx.globalAlpha=.83;ctx.drawImage(image,-width/2,-height,width,height);ctx.restore();
  }
  return texture;
}

