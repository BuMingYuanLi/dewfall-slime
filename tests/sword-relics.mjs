import assert from 'node:assert/strict';
import {bossRelics,swordRelics,grantRelic,relicList,triggerRelics} from '../src/engine/boss-relics.js';
import {relicPanel,relicCard} from '../src/ui/relics.js';
import {DamageLog} from '../src/engine/damage.js';

function game(hero='yuzu'){
  return {setup:{hero},player:{x:0,y:0,dx:1,dy:0,hp:60,maxHp:125,dashWait:1,invuln:0,swordReady:45,swordWait:.8},
    targets:[{type:'golem',x:90,y:0,hp:1e5,maxHp:1e5}],active:new Map([['citrus',{level:1,wait:.8}]]),
    passive:new Map(),fx:[],shots:[],world:{barriers:[]},damageLog:new DamageLog('citrus'),buffs:{armor:0,bane:0,pace:0,tempo:0,wisdom:0},
    time:10,clock:10,status:'running',terrainUses:0,rerolls:0};
}
const ids=Object.keys(swordRelics);
assert.deepEqual(ids.sort(),Object.keys(bossRelics).sort());
assert.equal(new Set(ids.map(id=>swordRelics[id].name)).size,ids.length);
for(const id of ids){
  const g=game(),s=grantRelic(g,id);
  assert.equal(s.name,swordRelics[id].name);
  assert(s.sword&&s.text&&!s.duplicate&&s.name!==bossRelics[id].name);
  assert(relicCard(s).includes('<svg')&&relicPanel(g).includes(s.name));
  for(const event of ['dash','kill','hurt','level'])triggerRelics(g,event);
  for(let i=0;i<20;i++){
    g.time+=.5;g.clock+=.5;
    triggerRelics(g,'tick',.5);
  }
  assert(Number.isFinite(g.player.hp));
  assert.equal(g.damageLog.weapons.size,1);
  assert.equal(g.damageLog.other.trait,0);
  assert(grantRelic(g,id).duplicate);
  assert.equal(relicList(g).length,1);
  const ordinary=game('blue'),old=grantRelic(ordinary,id);
  assert.equal(old.name,bossRelics[id].name);
  assert(!old.sword);
}
{
  const g=game();grantRelic(g,'forgeHammer');
  g.player.swordPose={kind:3};g.player.swordSpent=true;
  for(let i=0;i<10;i++)triggerRelics(g,'tick',.01);
  assert.equal(g.damageLog.weapons.get('citrus').damage,75*(1-.32));
  g.player.swordSpent=false;triggerRelics(g,'tick',.01);
  g.player.trueUntil=20;g.player.swordSpent=true;triggerRelics(g,'tick',.01);
  assert.equal(g.damageLog.weapons.get('citrus').damage,75*(1-.32)+75*1.5);
}
{
  const g=game();grantRelic(g,'frostKing');
  g.player.trueUntil=20;
  for(let i=0;i<5;i++)triggerRelics(g,'tick',.1);
  assert.equal(g.damageLog.weapons.get('citrus').damage,185*1.5);
  g.world.barriers=[{left:42,right:49,top:-10,bottom:10}];
  grantRelic(g,'duneScorpion');triggerRelics(g,'dash');
  assert.equal(g.damageLog.weapons.get('citrus').damage,185*1.5);
}
{
  const g=game();grantRelic(g,'ancient');
  g.player.hp=0;triggerRelics(g,'hurt');
  assert.equal(g.player.hp,50);assert.equal(g.player.swordReady,g.time);
  g.player.hp=0;triggerRelics(g,'hurt');assert.equal(g.player.hp,0);
}
console.log('剑术遗物清单、专属剑徽、真伤、连斩计数、遮挡与角色隔离通过。');
