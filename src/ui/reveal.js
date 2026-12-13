import {drawCutIn} from '../engine/royal-cutin.js';

// 特写期间战斗时钟暂停，沿用最后一帧战场，在独立透明层上绘制动画。
let layer;
export function showReveal(view,u){
  if(!layer){
    layer=document.createElement('canvas');
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    view.canvas.after(layer);
  }
  const {w,h}=view;
  const scale=Math.min(view.dpr,1.25,Math.sqrt(1250000/Math.max(1,w*h)));
  if(layer.width!==Math.round(w*scale))layer.width=Math.round(w*scale);
  if(layer.height!==Math.round(h*scale))layer.height=Math.round(h*scale);
  const c=layer.getContext('2d');
  c.setTransform(scale,0,0,scale,0,0);
  c.clearRect(0,0,w+1,h+1);
  layer.hidden=false;
  drawCutIn(c,w,h,u);
}
export function hideReveal(dispose=false){
  if(!layer)return;
  if(dispose===true){layer.remove();layer=null;}
  else if(!layer.hidden)layer.hidden=true;
}
