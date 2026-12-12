import assert from 'node:assert/strict';
import {dropRoyalDew,stepRoyalDew,collectRoyalDew,paintRoyalDew} from '../src/engine/royal-dew.js';

function game(){
  const sounds=[];
  const old={kind:'xp',value:9,x:21,y:0};
  return {setup:{hero:'yuzu'},time:8,player:{x:0,y:0,trueUntil:8.01},
    xp:3,world:{pickups:new Map([['0,0',[old]]]),barriers:[{left:35,right:45,top:-90,bottom:90}]},
    sounds,hooks:{sound:id=>sounds.push(id)}};
}
const g=game(),enemy={x:120,y:0,xp:4};
stepRoyalDew(g,.02);collectRoyalDew(g);paintRoyalDew({},g);
g.setup.hero='blue';
assert.equal(dropRoyalDew(g,enemy),false);
g.setup.hero='yuzu';g.time=g.player.trueUntil;
assert.equal(dropRoyalDew(g,enemy),false);
g.time=8;
assert.equal(dropRoyalDew(g,{...enemy,boss:true}),false);
assert.equal(dropRoyalDew(g,{...enemy,guardian:true}),false);
assert.equal(dropRoyalDew({...g,previewDps:true},enemy),true);
assert.equal(g.royalDew,undefined);

const sprites=[];
const view={zoom:1,x:x=>x,y:y=>y*.71,visible:()=>true,motion:{matches:false},
  oval(){},sprite:(id,x,y,size)=>sprites.push({id,x,y,size})};
function paint(){
  const before=JSON.stringify(g.royalDew);
  sprites.length=0;
  paintRoyalDew(view,g);
  assert.equal(JSON.stringify(g.royalDew),before);
  return sprites[0];
}
function advance(dt){g.time+=dt;stepRoyalDew(g,dt);}

// 即便磁铁已经生效、脚下就有目标，也先完成落地动作。王权结束后仍追上闪避中的角色。
g.magnetTime=2;
assert.equal(dropRoyalDew(g,enemy),true);
assert.equal(dropRoyalDew(g,{x:0,y:0,xp:1}),true);
const start=paint();
assert.equal(start.id,'gem');
advance(.13);
const landing=paint();
assert.equal(landing.x,enemy.x);assert(landing.y>start.y);
advance(.09);
assert.equal(paint().x,enemy.x);assert.equal(g.xp,3);
assert.equal(dropRoyalDew(g,enemy),false);
advance(.14);
const flying=paint();
assert(flying.x>0&&flying.x<enemy.x);
g.player.x=-100;g.player.y=60;
advance(.12);
assert.equal(g.xp,4);
assert(paint().x<0);
view.motion.matches=true;view.fxDensity=.32;
assert(Number.isFinite(paint().y));
advance(.2);
assert.equal(paint(),undefined);assert.equal(g.xp,8);
assert.deepEqual(g.sounds,['xp','xp']);
assert.equal(g.world.pickups.get('0,0')[0].value,9);

// 大批同帧结算、传送清算、长帧均不可漏领或重复领取。
g.magnetTime=0;g.player.trueUntil=g.time+2;
for(let i=0;i<80;i++)dropRoyalDew(g,{...enemy,x:1000+i});
paint();assert.equal(sprites.length,80);
advance(1);
assert.equal(g.xp,328);assert.equal(g.sounds.length,3);
dropRoyalDew(g,enemy);
advance(.31);
dropRoyalDew(g,enemy);
collectRoyalDew(g);collectRoyalDew(g);advance(2);
assert.equal(g.xp,336);assert.equal(g.royalDew.length,0);
assert.equal(g.sounds.length,4);
console.log('王权露珠落地、追随、磁铁隔离与跨图结算通过');
