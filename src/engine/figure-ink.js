// 共用静态矢量图层，位置和关节运动按战斗时钟实时计算。
export const ink='#0a1028',steel='#809cc7',sky='#68eaff',gold='#ffe1a0',ivory='#fff6e6';
export const tau=Math.PI*2,unit=x=>Math.max(0,Math.min(1,x));
const drawings=new Map(),plates=new Map();

export function finish(c,color,edge,w,path){
  if(color){
    c.fillStyle=color;
    if(path)c.fill(path);else c.fill();
  }
  if(edge){
    c.strokeStyle=edge;c.lineWidth=w;
    if(path)c.stroke(path);else c.stroke();
  }
}
export function shape(c,d,color,edge=ink,w=1.7){
  let path=drawings.get(d);
  if(!path){
    if(typeof Path2D==='function')path=new Path2D(d);
    else path=d.match(/[MLQCZ][^MLQCZ]*/g).map(step=>[
      {M:'moveTo',L:'lineTo',Q:'quadraticCurveTo',C:'bezierCurveTo',Z:'closePath'}[step[0]],
      step.slice(1).trim().split(/\s+/).filter(Boolean).map(Number)
    ]);
    drawings.set(d,path);
  }
  if(Array.isArray(path)){
    c.beginPath();for(const [fn,args] of path)c[fn](...args);
    finish(c,color,edge,w);
  }else finish(c,color,edge,w,path);
}
export function oval(c,x,y,rx,ry,color,edge=null,w=1.55){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);finish(c,color,edge,w);
}
export function bone(c,x,y,u,v,width,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);
  c.lineWidth=width;c.strokeStyle=color;c.stroke();
}
// 只缓存静态图层，不按动画帧或屏幕尺寸扩张缓存。
export function plate(c,key,x,y,w,h,paint){
  if(typeof document==='undefined'){paint(c);return;}
  let layer=plates.get(key);
  if(!layer){
    layer=document.createElement('canvas');layer.width=w*4;layer.height=h*4;
    const ctx=layer.getContext('2d');ctx.scale(4,4);ctx.translate(-x,-y);
    ctx.lineJoin=ctx.lineCap='round';paint(ctx);plates.set(key,layer);
  }
  c.drawImage(layer,x,y,w,h);
}