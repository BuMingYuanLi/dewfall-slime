import assert from 'node:assert/strict';
import {drawDoll} from '../src/engine/bunny-doll.js';
import {drawContact} from '../src/engine/sword-contact.js';
import {paintSwordArt} from '../src/engine/sword-artwork.js';
import {swordMotion} from '../src/engine/royal-slash.js';
const stack=[];
const ctx=new Proxy({globalAlpha:1},{
  get(c,k){
    if(k in c)return c[k];
    return (...args)=>{
      if(k==='save')stack.push(c.globalAlpha);
      if(k==='restore'){assert(stack.length);c.globalAlpha=stack.pop();}
      for(const a of args)if(typeof a==='number')assert(Number.isFinite(a),k);
    };
  },
  set(c,k,v){if(k==='globalAlpha')assert(v>=0&&v<=1,k+' '+v);c[k]=v;return true;}
});
const sequence=[0,1,2,0,1,3];
const extra=['bladeWave','bladeRing','bladeRain','bladeBreak','bladeWeak','bladeDrain','bladeEcho'];
for(const matches of [false,true])for(const fxDensity of [.42,1])for(const royal of [false,true]){
  const hero={trueUntil:royal?15:0};
  const view={hero,ctx,fxDensity,zoom:.61,battleTime:.25,motion:{matches}};
  const check=()=>{assert.equal(stack.length,0);assert.equal(ctx.globalAlpha,1);};
  for(const angle of [0,1.45,3.1,4.8]){
    for(const [i,kind] of sequence.entries()){
      const p={...hero,flip:angle>2,swordStep:(i+1)%6,swordPose:{angle,kind,start:0,reach:131}};
      const m=swordMotion(p,.13,matches);
      assert(m.active&&m.index===i&&m.kind===kind);
      for(const time of [0,.08,.13,.19,.26,.37,.42]){
        drawDoll(view,p,100,200,time);check();
      }
    }
    for(const id of extra)for(const t of [0,.2,.44,.8,.99]){
      const fx={weaponId:id,r:id==='bladeWave'?490:130,fromX:15,fromY:-25,x:130,y:51,angle,max:.36,bond:true};
      assert(paintSwordArt(view,fx,70,40,t));check();
      drawContact(view,{cutKind:id,heavy:true,damageClass:royal?'true':'magic',angle},70,40,t);
      check();
    }
  }
}
console.log('魔王兔的刀锋、灵龙、剑术联动、密集战斗与少动效绘制通过。');
