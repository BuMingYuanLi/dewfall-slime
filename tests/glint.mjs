import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {actives,recipes} from '../src/data/skills.js';
import {spells,crests,textures} from '../src/data/spell-art.js';
import {artUrl,effectsArt} from '../src/data/art.js';
import {stages,enemies} from '../src/data/stages.js';
import {Run} from '../src/engine/run.js';
import {stepSkills} from '../src/engine/combat.js';
import {density,impact} from '../src/engine/spell-paint.js';

assert.deepEqual(Object.keys(spells).sort(),Object.keys(actives).sort());
assert.deepEqual(Object.keys(crests).sort(),Object.keys(enemies).filter(k=>enemies[k].pattern).sort());
assert.equal(new Set(Object.values(spells).filter(v=>v.length===1).map(v=>v[0][2])).size,Object.keys(actives).length-recipes.length);
assert.equal(new Set(Object.values(crests).map(v=>v.join('/'))).size,40);
for(const id of textures){
  const key='fxInk_'+id;
  assert(effectsArt.includes(key)&&existsSync(new URL(artUrl(key))),id);
}
for(const {from,to} of recipes)assert.deepEqual(spells[to],from.flatMap(id=>spells[id]));
const noop=()=>{};
const ctx=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??noop});
for(const [id,layers] of Object.entries(spells)){
  const g=new Run(stages.forest,{}, {notice:noop,sound:noop,choice:noop,finish:noop});
  g.active=new Map([[id,{level:5,ultimate:true,wait:0}]]);
  g.world.barriers=[];
  const target=g.spawn('scarlet',40,0,true);target.hp=target.maxHp=50000;
  let hit;
  for(let i=0;i<220&&!hit;i++){
    g.time+=.02;stepSkills(g,.02);
    hit=g.fx.find(f=>f.kind==='signature'&&f.weaponId===id);
    g.fx=g.fx.filter(f=>(f.life-=.02)>0);
  }
  assert(hit,id+' 缺少命中特效来源');
  for(const quality of [1,.36]){
    const draws=new Set();
    impact({ctx,zoom:1,motion:{matches:false},fxDensity:quality},hit,key=>{
      draws.add(key);return {naturalWidth:224};
    },0,0,.4);
    for(const [name] of layers)assert(draws.has('fxInk_'+name),id+' 缺少 '+name);
  }
}
assert(density({fx:Array(180),shots:[],dives:[]})<.5);
console.log('48 件武器实战命中及双层绘制、40 套首领纹样与素材预载检查通过。');
