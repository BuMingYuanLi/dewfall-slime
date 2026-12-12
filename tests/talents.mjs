import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {upgrades,buyTalent,talentIcon} from '../src/data/talents.js';
import {readSave,writeSave} from '../src/engine/progression.js';
import {Run} from '../src/engine/run.js';
import {stages} from '../src/data/stages.js';
import {stepSkills,hit} from '../src/engine/combat.js';
let raw=JSON.stringify({seeds:42,skills:{power:3,vitality:4,pace:2}});
globalThis.localStorage={getItem:()=>raw,setItem:(_,s)=>raw=s};
const old=readSave();
assert.deepEqual([old.seeds,old.skills.power,old.skills.vitality,old.skills.pace,old.skills.fate],[42,3,4,2,0]);
assert(!buyTalent(old,'power'));
const save={seeds:10000,skills:{}};
for(const [id,u] of Object.entries(upgrades)){
 assert(existsSync(new URL(talentIcon(id))));
 for(let i=1;i<=u.max;i++){
  const before=save.seeds;
  assert(buyTalent(save,id));
  assert.equal(save.seeds,before-u.cost*i);
 }
 assert(!buyTalent(save,id));
}
writeSave(save);assert.deepEqual(readSave(),save);
let reward;
const g=new Run(stages.forest,save.skills,{sound(){},notice(){},choice(){},finish(won,run,n){reward=n;}},{hero:'blue',weapon:'bolt'});
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);
assert.equal(g.player.maxHp,200);
assert.equal(g.rerolls,5);
assert.equal(g.threshold,12);
g.hurt(20);near(g.player.hp,183);
g.stepPlayer(.1,{x:1,y:0});near(g.player.x,28.34);
g.pressDash({x:1,y:0});near(g.player.dashWait,1.5);
const boss=g.spawn('scarlet',300,0,true);
hit(g,boss,10,g.player,'bolt');near(boss.maxHp-boss.hp,12*.7*.8);
hit(g,boss,10,g.player,'bomb');near(boss.maxHp-boss.hp,(12*.7+10*.94)*.8);
stepSkills(g,.1);near(g.shots[0].damage,18*1.4);
stepSkills(g,.1);near(g.active.get('bolt').wait,.66-.115);
const drop={x:g.player.x+120,y:0,kind:'xp',value:2};g.world.addPickup(drop);
g.stepWorld([],.01);assert(drop.x<g.player.x+120);
g.player.hp=100;g.xp=g.threshold;g.step(.01,{x:0,y:0},{width:800,height:600});
near(g.player.hp,122);
g.seeds=20;g.finish(true);assert.equal(reward,70);g.finish(false);assert.equal(reward,70);
g.world.dispose();
console.log('12 permanent effects, old save, purchase prices, caps and settlement passed.');
