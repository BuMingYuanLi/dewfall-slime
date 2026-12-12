import assert from 'node:assert/strict';
import {crests} from '../src/data/spell-art.js';
import {projectile} from '../src/engine/spell-paint.js';
import {muzzle,damageText} from '../src/engine/ink-kick.js';
import {hit} from '../src/engine/combat-core.js';
import {drawLink} from '../src/engine/ink-links.js';
const stack=[],ops=[];
const ctx=new Proxy({globalAlpha:1},{
  get(c,k){
    if(k in c)return c[k];
    return (...args)=>{
      if(k==='save')stack.push(c.globalAlpha);
      if(k==='restore'){assert(stack.length);c.globalAlpha=stack.pop();}
      for(const a of args)if(typeof a==='number')assert(Number.isFinite(a),k);
      ops.push(k);
    };
  },
  set(c,k,v){if(k==='globalAlpha')assert(v>=0&&v<=1);c[k]=v;return true;}
});
for(const fxDensity of [.36,1])for(const zoom of [.334,1.12])for(const matches of [false,true]){
  const view={ctx,zoom,fxDensity,motion:{matches},x:x=>x,y:y=>y};
  for(const bossType of [null,...Object.keys(crests)])for(const awakened of [false,true]){
    ops.length=0;
    const s=Object.freeze({hostile:true,bossType,awakened,r:7});
    projectile(view,null,s,150,85,1.6,.15);
    assert(ops.includes('fillRect'));assert.equal(stack.length,0);
    assert.equal(ctx.globalAlpha,1);
  }
  assert.equal(drawLink(view,{kind:'line',hostile:true,weaponId:'spark'},null,1,1,.1),false);
  ops.length=0;muzzle(view,'bolt',.04,24,14);
  assert.equal(ops.length===0,matches);
  for(const t of [0,.1,.5,.95]){
    damageText(view,{heavy:true,angle:.11,color:'#fff',text:'96!'},30,50,t);
    assert.equal(stack.length,0);assert.equal(ctx.globalAlpha,1);
  }
}
const target={x:30,y:0,hp:40,maxHp:40},g={time:0,player:{x:0,y:0},fx:[],kill(){}};
hit(g,target,44,g.player,'bolt');
assert.equal(target.hp,0);assert.equal(g.fx.find(v=>v.damage).finish,true);
console.log('双阶段首领与普通敌弹、高密度弹幕、后坐、击败反馈与少动画通过');
