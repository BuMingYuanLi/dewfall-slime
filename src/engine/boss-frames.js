import {frontierBosses} from '../data/frontier-enemies.js';
import {url} from '../data/art.js';

// 每行五张等宽透明帧。单独的有限缓存，切换首领后不长期保留所有解码画面。
const sheets=new Map();
function sheet(id,track){
  const key=id+'/'+track;
  if(sheets.has(key)){
    const img=sheets.get(key);sheets.delete(key);sheets.set(key,img);return img;
  }
  const img=new Image();img.decoding='async';img.src=url('actors/frames/'+key+'.webp');
  if(sheets.size>=7)sheets.delete(sheets.keys().next().value);
  sheets.set(key,img);return img;
}
export function warmBoss(id){
  sheet(id,'spawn');sheet(id,'idle');sheet(id,'move');
}
export function trackAt(e,defeat){
  const a=e.action;
  if(defeat||e.dead)return ['defeat',defeat];
  if(e.arrival>0)return ['spawn',1-e.arrival/1.05];
  if(a?.skill){
    if(a.time<a.wind)return [a.skill+'-wind',a.time/a.wind,a.skill+'-strike'];
    const t=a.time-a.wind;
    if(t<a.duration)return [a.skill+'-strike',t/a.duration,a.skill+'-recover'];
    return [a.skill+'-recover',(t-a.duration)/a.recovery];
  }
  if(e.enraged&&e.age-e.awakenedAt<.52)return ['rage',(e.age-e.awakenedAt)/.52];
  if(e.hurt>0)return ['hurt',1-e.hurt/.2];
  if(e.turn>0)return ['turn',1-e.turn/.22];
  return e.moving?['move',(e.gait*.015)%1]:['idle',(e.age*.87)%1];
}
// 仅映射三段表演动作。扇射、扫射和双光束共用 fan 姿态，技能判定和时序仍由战斗系统控制。
export function sheetTrack(type,track){
  const split=track.indexOf('-');
  if(split<0)return track;
  const pose=frontierBosses[type]?.tracks?.[track.slice(0,split)];
  return pose?pose+track.slice(split):track;
}
export function bakedPose(e,image,defeat,reduced){
  if(!image.naturalWidth||reduced||e.action&&!e.action.skill)return null;
  const [name,time,next]=trackAt(e,defeat);
  const strip=sheet(e.art,sheetTrack(e.type,name));
  if(next)sheet(e.art,sheetTrack(e.type,next));
  if(!strip.naturalWidth)return null;
  const w=image.naturalWidth,h=image.naturalHeight,d=Math.max(w,h)*464/290;
  return {canvas:strip,padX:(d/w-1)/2,padY:(d/h-1)/2,index:Math.min(4,Math.max(0,Math.floor(time*5)))};
}
