import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {Run} from '../src/engine/run.js';
import {stages,enemies} from '../src/data/stages.js';
import {artUrl,awakenedArt} from '../src/data/art.js';
import {startAttack,stepAttack,attacks} from '../src/engine/boss-combat.js';
import {intel} from '../src/engine/encounters.js';

const noop=()=>{};
const game=new Run(stages.city,{},{notice:noop,finish:noop,sound:noop,choice:noop});
const wall={left:75,right:110,top:-250,bottom:250};
function setup(id,skill){
  game.world.barriers=[];game.targets=[];game.shots=[];game.fx=[];
  Object.assign(game.player,{x:194,y:0,hp:125,invuln:0});
  const e=game.spawn(id,0,0,true);
  startAttack(game,e,skill);
  return e;
}
for(const [id,def] of Object.entries(enemies)){
  if(!def.pattern)continue;
  assert(existsSync(new URL(artUrl(awakenedArt(id)))));
  const {base,awakened,minion}=intel(id);
  assert(enemies[minion]&&!enemies[minion].pattern);
  assert.notEqual(base.split(' ')[0],awakened.split(' ')[0]);
  for(const skill of new Set((base+' '+awakened).split(' '))){
    assert(attacks[skill]);
    const e=setup(id,skill);
    for(let i=0;i<500&&e.action;i++)stepAttack(game,e,.02);
    assert.equal(e.action,null);assert(Number.isFinite(e.x+e.y));assert.equal(game.zones.length,0);
  }
}
for(const blocked of [true,false]){
  const e=setup('overseer','laser');
  if(blocked)game.world.barriers=[wall];
  const a=startAttack(game,e,'laser');
  stepAttack(game,e,a.wind-.01);
  assert.equal(game.player.hp,125);
  stepAttack(game,e,.01+a.duration*.5);
  assert.equal(game.player.hp===125,blocked);
  assert.equal(a.rays[0].end<100,blocked);
}
for(const skill of ['rush','trample']){
  const e=setup('bramble',skill);
  const seen=new Set();
  for(let i=0;i<500&&e.action;i++){
    seen.add(e.action.leg);
    stepAttack(game,e,.02);
  }
  assert.equal(seen.size,skill==='rush'?2:3);
  assert(game.player.hp<125);
  game.world.barriers=[wall];e.x=e.y=0;startAttack(game,e,skill);
  for(let i=0;i<500&&e.action;i++)stepAttack(game,e,.02);
  assert(e.x<wall.left-15);
}
for(const dodge of [false,true]){
  const e=setup('hollow','leap'),a=e.action;
  stepAttack(game,e,a.wind+a.duration*.5);
  assert(e.lift>120&&game.player.hp===125);
  if(dodge)game.player.y=160;
  stepAttack(game,e,a.duration*.5+.001);
  assert.equal(e.lift,0);assert.equal(e.x,194);assert.equal(game.player.hp===125,dodge);
}
const king=setup('scarlet','summon');king.enraged=true;
for(let i=0;i<4;i++){
  const a=startAttack(game,king,'summon');
  stepAttack(game,king,a.wind+.01);
}
const adds=game.targets.filter(e=>e.master===king);
assert.equal(adds.length,7);assert(adds.every(e=>e.type==='mushroom'&&!e.boss));
game.world.dispose();
console.log('二十套形态素材、扫射遮挡、连撞次数、跳砸躲避、召唤上限和全招式收势通过。');
