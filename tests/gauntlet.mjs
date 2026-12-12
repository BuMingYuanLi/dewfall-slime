import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {hit} from '../src/engine/combat-core.js';
import {grantRelic} from '../src/engine/boss-relics.js';
import {stages} from '../src/data/stages.js';
import {swordArts,swordTraits} from '../src/data/swords.js';
import {route,Gauntlet,canStart,trophy} from '../src/engine/gauntlet.js';

const noop=()=>{},size={width:920,height:460},input={x:0,y:0,dash:false};
const hooks={sound:noop,notice:noop,finish:noop,choice:()=>assert.fail('unexpected prize'),cast:noop,bond:noop};
const source=(endless=true)=>new Run(stages.forest,{},hooks,{hero:endless?'yuzu':'blue',endless});
const full=g=>{
  for(const id of Object.keys(swordArts).slice(0,5))g.applyUpgrade({kind:'active',id,level:5});
  for(const id of Object.keys(swordTraits).slice(0,5))g.applyUpgrade({kind:'passive',id,level:5});
};
const state=g=>JSON.stringify([g.status,g.player,g.buffs,g.clock,g.time,g.targets,[...g.active],[...g.passive],g.level,[...g.relics],g.seeds]);
assert.equal(route.length,41);
assert.equal(new Set(route.map(e=>e.id)).size,41);
assert.equal(route.at(-1).id,'palace');
{
  const g=source(false);g.finish(false);
  assert(!canStart(g));assert.throws(()=>new Gauntlet(g));g.world.dispose();
}
{
  const g=source(),paid=[];
  g.hooks={...hooks,finish:(won,run,seeds)=>paid.push(seeds)};
  g.status='paused';assert(!canStart(g));full(g);
  g.active.get('citrus').level=4;assert(!canStart(g));g.active.get('citrus').level=5;
  g.seeds=21;const sequence=new Gauntlet(g);
  const r=sequence.fight(hooks);
  assert.equal(sequence.fight(hooks),null);
  r.hurt(1e8);assert.equal(r.status,'finished');
  assert(!sequence.clear(r));assert(!sequence.release());
  const retry=sequence.fight(hooks);
  assert.equal(retry.rush.index,0);assert(retry!==r);assert(r.world.disposed);
  sequence.abandon();sequence.abandon();assert.deepEqual(paid,[21]);
  assert.equal(g.status,'finished');assert(!sequence.release());assert(!sequence.fight(hooks));
  g.world.dispose();
}
for(const endless of [false,true]){
  const g=source(endless);
  if(endless){full(g);assert(!canStart(g));g.status='paused';}
  else g.finish(true);
  g.clock=318;g.time=242;g.player.hp=23;g.player.dashWait=1.23;
  g.spawn('golem',42,65);grantRelic(g,'scarlet');
  const frozen=state(g),tour=new Gauntlet(g);
  let rooms=0;
  for(const [i,encounter] of route.entries()){
    assert.equal(tour.release(),null);
    const r=tour.fight({...hooks,room:run=>{rooms++;assert(tour.clear(run));}});
    const e=r.targets[0];assert(e.boss);assert.equal(e.name,encounter.name);
    assert.equal(e.type,encounter.type);assert.equal(r.stageId,encounter.stageId);
    assert(!canStart(r));assert.equal(r.status,'running');assert.equal(r.player.hp,r.player.maxHp);
    assert.equal(r.player.dashWait,0);assert.equal(r.rush.index,i);
    if(i===1)assert.equal(r.player.maxHp,g.player.maxHp+20);
    if(i>0){
      assert.equal(r.rush.gift.name,trophy(g,route[i-1].id).name);
      assert(!/每击败|每触发|每次触发地形/.test(r.rush.gift.text));
    }
    assert.equal(r.world.workers.length,0);
    assert.notEqual(r.active.get(g.setup.weapon),g.active.get(g.setup.weapon));
    assert.notEqual(g.relicState.get('scarlet'),r.relicState.get('scarlet'));
    assert(!tour.clear(r));assert(!tour.release());
    // 让各首领实际出招及转阶段，禁止召唤和巡逻。
    r.player.invuln=100;r.active.clear();
    for(let t=0;t<550;t++){
      if(t===270)e.hp=e.maxHp*.45;
      r.step(1/30,input,size);
      assert.equal(r.targets.length,1);assert.equal(r.status,'running');assert(!r.prize&&!r.event.active);
    }
    assert(e.enraged);
    hit(r,e,1e9,r.player,'bolt');r.step(.016,input,size);r.step(.016,input,size);
    assert.equal(r.status,'room');assert(!tour.clear(r));assert.equal(rooms,i+1);
    assert.equal(r.seeds,0);assert(!r.prize);assert.equal(state(g),frozen);
    assert.equal(tour.complete,i===40);
  }
  assert.equal(tour.fight(hooks),null);
  assert.equal(tour.release(),g);assert.equal(tour.release(),null);
  assert.equal(state(g),frozen);assert(!g.world.disposed);g.world.dispose();
}
console.log('41 战 × 两类入口、全程单挑、战败重试、退出结算与原局冻结检查通过');
