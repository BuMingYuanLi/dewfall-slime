import {frontierMobs,colors} from '../data/frontier-enemies.js';

// 小怪按源帧与配色缓存，静止、走动、受击和网格变形共用同一底图。
const painted=new WeakMap();
export function mobArt(entry,image){
  const key=frontierMobs[entry.type]?.palette;
  if(!key||image.complete===false)return image;
  const width=image.naturalWidth??image.width,height=image.naturalHeight??image.height;
  if(!width||!height)return image;
  let row=painted.get(image);
  if(!row){row=new Map();painted.set(image,row);}
  if(row.has(key))return row.get(key);
  const scale=Math.min(1,160/Math.max(width,height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(width*scale));
  canvas.height=Math.max(1,Math.round(height*scale));
  const c=canvas.getContext('2d');
  c.filter=colors[key];
  c.drawImage(image,0,0,canvas.width,canvas.height);
  row.set(key,canvas);
  return canvas;
}
