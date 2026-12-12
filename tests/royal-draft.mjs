import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {stages} from '../src/data/stages.js';
import {bestCard} from '../src/ui/draft-preview.js';
import {beginRoyalDraft,chooseRoyal} from '../src/engine/royal-draft.js';
import {estimateDraft} from '../src/engine/dps-preview.js';

function make(hero='yuzu'){
  const menus=[],jobs=[];
  const g=new Run(stages.forest,{},{
    notice(){},sound(){},finish(){},choice:(...args)=>menus.push(args),
    royalDraft:(s,cards,reply)=>jobs.push({s,cards,reply})
  },{hero});
  g.player.trueUntil=5;
  g.world.barriers=[];
  return {g,menus,jobs};
}
{
  const {g,menus,jobs}=make();
  const foe=g.spawn('scarlet',82,0,true);
  foe.attackWait=30;
  g.modal.push('level');g.offer();
  const {s,cards,reply}=jobs[0];
  const scores=estimateDraft(s,cards),pick=bestCard(g,cards,scores);
  const winner=chooseRoyal([],cards,scores);
  if(pick!==-1)assert.equal(cards[pick],winner);
  assert.equal(menus.length,0);assert.equal(g.status,'running');assert(!g.cards);
  g.reroll(0);g.choose(cards[0]);assert.equal(g.rerolls,2);
  g.step(.033,{x:1,y:0},{width:960,height:460});
  assert(g.player.x>0&&g.time>0&&jobs.length===1);
  g.status='paused';reply(scores);
  g.offer();assert(!g.royalNotes);
  g.status='running';g.offer();g.offer();
  assert.equal(g.royalNotes.length,1);assert.equal(g.royalNotes[0].rank,winner.level);
  assert.equal(g.active.get(winner.id)?.level??g.passive.get(winner.id),winner.level);
  assert(!g.royalPick);assert.equal(g.status,'running');assert(!menus.length);
  g.world.dispose();
}
{
  // 连升两级，结果跨过王权结束时刻。第二次预演必须看到第一张，不重抽也不冻结战斗。
  const {g,menus,jobs}=make();
  g.player.trueUntil=.05;g.xp=30;
  g.step(.01,{x:0,y:0},{width:960,height:460});
  assert.equal(g.level,3);assert.equal(jobs.length,1);
  const first=jobs[0].cards[0];
  g.time=6;jobs[0].reply([5,1,2]);g.offer();
  assert.equal(jobs.length,2);
  const next=jobs[1].s;
  assert.equal(new Map(next.active).get(first.id)?.level??new Map(next.passive).get(first.id),first.level);
  jobs[0].reply([0,8,9]);assert(!g.royalPick.card);
  jobs[1].reply(null);g.offer();
  assert.deepEqual(g.royalNotes.map(n=>n.level),[2,3]);
  assert(!menus.length);g.modal.push('level');g.offer();
  assert.equal(menus.length,1);assert.equal(g.status,'choice');g.world.dispose();
}
for(const [hero,kind] of [['blue','level'],['yuzu','relic'],['yuzu','chest']]){
  const {g,menus,jobs}=make(hero);g.modal.push(kind);g.offer();
  assert.equal(g.status,'choice');assert.equal(menus.length,1);assert(!jobs.length);
  g.world.dispose();
}
{
  const {g,jobs}=make();
  const utility=['study','reach','fortune'].map(id=>({kind:'passive',id,level:1}));
  assert.equal(beginRoyalDraft(g,utility,3),false);assert(!jobs.length);
  const guard={id:'swordGuard',kind:'passive',level:1};
  assert.equal(chooseRoyal([],utility,[0,0,0]),undefined);
  assert.equal(chooseRoyal([], [utility[0],guard,utility[2]],[0,0,0]),guard);
  assert.equal(chooseRoyal(['citrus'],[{id:'bladeRing'},{id:'citrus'}],[7,7]).id,'citrus');
  delete g.hooks.royalDraft;
  g.modal.push('level');g.offer();assert.equal(g.royalNotes.length,1);
  g.world.dispose();
}
console.log('王权升级预演、后台选牌、暂停、连续升级与例外检查通过。');
