import assert from 'node:assert/strict';
import {spells} from '../src/data/spell-art.js';
import {casting,impact,projectile} from '../src/engine/spell-paint.js';
import {paintEffects} from '../src/engine/effects.js';

// 记录几何指令而不比较透明度。少动画模式仍允许淡入淡出。
function sample(id,quality,calm,t,zoom){
  const stack=[],ops=[],calls=[];
  const ctx=new Proxy({globalAlpha:1},{
    get(obj,key){
      if(key in obj)return obj[key];
      return (...args)=>{
        if(key==='save')stack.push(obj.globalAlpha);
        if(key==='restore'){assert(stack.length,id);obj.globalAlpha=stack.pop();}
        for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),id+' '+key);
        ops.push([key,...args]);
      };
    },
    set(obj,k,v){
      if(k==='globalAlpha')assert(v>=0&&v<=1,id);
      obj[k]=v;return true;
    }
  });
  const img=name=>({naturalWidth:128,name});
  const view={ctx,zoom,fxDensity:quality,motion:{matches:calm},visible:()=>true,x:x=>x*zoom,y:y=>y*zoom};
  const game={player:{x:0,y:0},time:.13,active:new Map([[id,{angle:.49,firedAt:0}]]),specials:[]};
  casting(view,game,img);
  if(quality<.5||calm)assert.equal(ops.length,0,id);
  else assert(ops.some(([name])=>name==='stroke'),id);
  for(const r of [26,124]){
    const before=ops.length;
    impact(view,{r,weaponId:id,angle:.49},img,14,32,t);
    const draws=ops.slice(before).filter(([name])=>name==='drawImage');
    if(quality<.49)assert.equal(draws.length,spells[id].length,id);
    calls.push(draws.length);
  }
  projectile(view,img,{r:5,weaponId:id},40,15,.49,t);
  game.fx=[{kind:'line',x:0,y:0,toX:190,toY:60,max:1,life:1-t,weaponId:id,art:id}];
  paintEffects(view,game,img);
  assert.equal(stack.length,0,id);
  assert.equal(ctx.globalAlpha,1,id);
  assert(calls.every(count=>count>0),id);
  return ops;
}

for(const id of Object.keys(spells)){
  const full=sample(id,1,false,.21,1);
  const crowded=sample(id,.36,false,.21,1);
  assert(full.length>crowded.length,id);
  assert(JSON.stringify(full)!==JSON.stringify(sample(id,1,false,.71,1)),id);
  assert.deepEqual(sample(id,1,true,.18,.61),sample(id,1,true,.79,.61),id);
}
console.log('武器施放、弹道、双层命中、绘制状态、少动画与拥挤场景检查通过。');
