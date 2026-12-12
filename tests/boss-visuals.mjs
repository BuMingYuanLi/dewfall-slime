import assert from 'node:assert/strict';
import {enemies} from '../src/data/stages.js';
import {crests} from '../src/data/spell-art.js';
import {intel} from '../src/engine/encounters.js';
import {attacks,startAttack,stepAttack} from '../src/engine/boss-combat.js';
import {telegraph} from '../src/engine/boss-visuals.js';

function scene(type,skill,enraged=false,barriers=[]){
  const g={player:{x:180,y:0},hurt(){},world:{barriers,duelWalls:[]},zones:[],fx:[],shots:[]};
  const e={...enemies[type],type,enraged,x:0,y:0,tactic:1};
  const a=startAttack(g,e,skill);
  if(a.sweep)a.emitter={x:5,y:-64};
  return {g,e,a};
}
// 缺图、低动效和负载较高时也要绘出危险边界，画笔和战斗状态不得泄漏。
function draw(e,mode='full'){
  const paths=[],seen=new Set(),stack=[];
  const ctx={globalAlpha:1,save(){stack.push(this.globalAlpha);},restore(){
    assert(stack.length);this.globalAlpha=stack.pop();
  },createRadialGradient(){return {addColorStop(){}};}};
  for(const name of ['beginPath','closePath','translate','rotate','scale','moveTo','lineTo',
    'fillRect','arc','fill','stroke','setLineDash','drawImage']){
    ctx[name]=(...args)=>{
      for(const arg of args)if(typeof arg==='number')assert(Number.isFinite(arg),name);
      if(name==='arc')assert(args[2]>=0);
      paths.push([name,...args]);
    };
  }
  const view={ctx,x:x=>x,y:y=>.71*y,zoom:.8,motion:{matches:mode==='reduced'},fxDensity:mode==='busy'?.36:1};
  const asset=id=>{seen.add(id);return {naturalWidth:mode==='busy'?0:224};};
  const before=JSON.stringify(e);
  for(const front of [false,true])telegraph(view,e,front,asset);
  assert.equal(stack.length,0);assert.equal(ctx.globalAlpha,1);
  assert.equal(JSON.stringify(e),before);
  return {paths,seen};
}

const tested=new Set();
for(const [type,marks] of Object.entries(crests)){
  for(const enraged of [false,true]){
    const deck=intel(type)[enraged?'awakened':'base'].split(' ');
    for(const skill of deck){
      const {e,a,g}=scene(type,skill,enraged);
      tested.add(skill);
      stepAttack(g,e,a.wind*.7);assert(!a.struck);
      for(const mode of ['full','reduced','busy']){
        const {seen,paths}=draw(e,mode);
        assert(seen.has('fxInk_'+marks[enraged?1:0]),type+' '+skill);
        assert(paths.some(([name])=>name==='stroke'));
      }
      stepAttack(g,e,a.wind*.3+a.duration*.4);assert(a.struck);
      for(const mode of ['full','reduced','busy'])draw(e,mode);
      stepAttack(g,e,a.duration*.6+.02);
      assert.equal(draw(e).paths.length,0);
    }
  }
}
assert.equal(tested.size,Object.keys(attacks).length);
for(const [type,skill,enraged] of [['orbit','fan',false],['scarlet','nova',false],['selene','spiral',true]]){
  // 对比最后一帧预告中的每条刻线和真正飞出的第一波弹道。
  const {e,g,a}=scene(type,skill,enraged);
  stepAttack(g,e,a.wind-.01);
  const spokes=draw(e).paths.filter(([k])=>k==='moveTo');
  assert.equal(g.shots.length,0);
  stepAttack(g,e,.02);
  assert.equal(spokes.length,g.shots.length);
  for(let j=0;j<spokes.length;j++){
    const [,x,y]=spokes[j],{vx,vy}=g.shots[j];
    assert(Math.abs(x*vy-y*vx)<1e-6&&x*vx+y*vy>0);
  }
}
{
  // 光束正中扫过掩体，仅画至射线和墙面交点。
  const {e,g,a}=scene('overseer','laser',false,[{left:72,right:100,top:-220,bottom:220}]);
  stepAttack(g,e,a.wind+a.duration*.5);
  const end=a.rays[0].end;
  assert(end>65&&end<=72);
  const {paths}=draw(e);
  assert(paths.some(([k,x,y])=>k==='lineTo'&&x===end&&y===0));
  assert(!paths.some(([k,x])=>k==='lineTo'&&x>end+.01));
}
{
  const {e,g,a}=scene('bramble','rush');
  stepAttack(g,e,a.wind+a.duration*.5);
  const lane=draw(e).paths.find(([k])=>k==='fillRect');
  assert(Math.abs(lane[3]+e.x-a.range)<.01);
}
{
  const {e,g,a}=scene('hollow','leap');
  stepAttack(g,e,a.wind+a.duration*.5);
  const {paths}=draw(e,'reduced');
  assert(paths.some(([k,x,y])=>k==='translate'&&x===a.aim.x-e.x&&y===a.aim.y-e.y));
  assert(paths.some(([k,,,r])=>k==='arc'&&r===a.radius));
}
console.log('首领双阶段招式、预警收束、射线截断、剩余冲刺路线与落点轮廓通过。');
