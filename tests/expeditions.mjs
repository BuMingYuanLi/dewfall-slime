import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {makeChunk,HOUSE_CHANCE} from '../src/engine/terrain.js';
import {moveBody} from '../src/engine/barriers.js';
import {encounter,visit,resolvePortal,palaceStep} from '../src/engine/expeditions.js';
import {stages} from '../src/data/stages.js';
const noop=()=>{},hooks={notice:noop,choice:noop,portal:noop,sound:noop,finish:noop};
const g=new Run(stages.moon,{},hooks,{endless:true});
g.stageId='moon';
const local=new Run(stages.moon,{},hooks,{endless:false});
let rocks=0;
const samples={};
for(const [id,stage] of Object.entries(stages)){
  let count=0;
  for(let x=-50;x<50;x++)for(let y=-50;y<50;y++){
    const c=makeChunk(1689,x,y,stage);
    for(const prop of c.props)if(prop.type==='moonStone'){
      assert(prop.block&&c.barriers.includes(prop.block));
      const p={x:prop.block.left-55,y:prop.y-10};
      moveBody(p,130,0,[prop.block],13);
      assert(p.x<prop.block.left&&p.x>prop.block.left-14);rocks++;
    }
    if(c.room)count++;
    if(c.room?.encounter===undefined)continue;
    assert(!['travel','palace'].includes(encounter(local,c.room)));
    if(id==='moon')samples[encounter(g,c.room)]??=c;
  }
  console.log(id,count+'/10000');assert(Math.abs(count/10000-HOUSE_CHANCE)<.0035);
}
assert(rocks>1000);
assert.equal(Object.keys(samples).length,6);
const enter=c=>{Object.assign(g.player,{x:c.room.x,y:c.room.y});visit(g,c);g.offer();};
const world=g.world;
enter(samples.palace);resolvePortal(g,false);
assert.equal(g.world,world);assert.equal(g.status,'running');
g.player.y+=90;visit(g,samples.palace);enter(samples.palace);resolvePortal(g,true);
assert(g.palace&&g.world.arena&&g.incoming);
palaceStep(g,4.61);
const boss=g.targets[0];assert(boss.guardian&&boss.hp>4800);
boss.arrival=0;boss.hp=boss.maxHp*.45;g.stepEnemies(.02);
assert(boss.enraged);palaceStep(g,10);assert.equal(g.zones.length,5);
g.zones=[];g.player.x=g.player.y=0;palaceStep(g,4);
assert.equal(g.zones.length,3);assert(g.zones.every(z=>z.owner===boss&&z.wait>=1));
boss.dead=true;g.kill(boss);
g.step(.02,{x:0,y:0},{width:1080,height:800});
assert.equal(g.world,world);assert(!g.palace&&!g.prize&&g.bossIndex===0);
for(let i=0;i<2;i++){assert(g.relic&&g.status==='choice');g.choose(g.cards[0]);}
assert.equal(g.status,'running');enter(samples.palace);assert.equal(g.status,'running');
g.player.hp=10;enter(samples.spring);assert(g.player.hp>10);
enter(samples.wind);assert.equal(g.player.tailwind,30);
const before=g.rerolls;enter(samples.cache);assert.equal(g.rerolls,before+2);
const gear=g.active,clock=g.clock;
enter(samples.travel);resolvePortal(g,true);
assert(world.disposed&&g.stage!==stages.moon&&g.active===gear&&g.clock===clock);
local.traitCount=2;local.pressDash({x:1,y:0});assert(local.fx.some(f=>f.kind==='tide'));
g.world.dispose();local.world.dispose();
console.log('月岩碰撞、屋内事件、挑战限制、跨图保留、宫殿二阶段及返回奖励通过。');
