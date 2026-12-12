import assert from 'node:assert/strict';
import { estimateDraft } from '../src/engine/dps-preview.js';
import { recipes } from '../src/data/skills.js';

const active=(id,level=1)=>({kind:'active',id,level});
const passive=(id,level=1)=>({kind:'passive',id,level});
const base={hero:'blue',active:[['bolt',{level:1}]],passive:[],meta:{},stageId:'forest',near:1,range:90,boss:true};
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);

{
  const s={...base,active:[['bolt',{level:1,wait:.48}]],meta:{bane:3},clock:70};
  const options=[passive('focus'),passive('nectar'),passive('edge')];
  const state=JSON.stringify({s,options}),random=Math.random;
  const [focus,nectar,edge]=estimateDraft(s,options);
  // 三个被动都有效。基础水弹只受伤害倍率影响，实际增量应严格成比例。
  assert(nectar>focus&&focus>edge&&edge>0);
  close(nectar/.16,focus/.15);close(focus/.15,edge/.09);
  const [crit,haste,guard]=estimateDraft(s,[passive('crit'),passive('haste'),passive('ward')]);
  close(crit/.07,focus/.15);assert(haste>0);assert.equal(guard,0);
  assert.deepEqual(estimateDraft(s,[...options].reverse()),[edge,nectar,focus]);
  assert.deepEqual(estimateDraft(s,[]),[]);
  assert.equal(JSON.stringify({s,options}),state);
  assert.equal(Math.random,random);
}
{
  const s={...base,active:[['bolt',{level:1,wait:99}]]};
  // 不选牌时不能偷偷重置技能的剩余冷却。
  assert.deepEqual(estimateDraft(s,[passive('nectar'),passive('crit')]),[0,0]);
  const [near]=estimateDraft(base,[active('ring')]);
  const [far,bow]=estimateDraft({...base,range:540},[active('ring'),active('starbow')]);
  assert(near>0&&far===0&&bow>0);
  const [area,pierce]=estimateDraft({...base,boss:false,near:7,passive:[['tailwind',1]]},
    [active('ring'),passive('tailwind',2)]);
  assert(area>near&&pierce>0);
}
{
  const [alone]=estimateDraft({...base,active:[['frost',{level:1}]]},[passive('focus')]);
  assert.equal(alone,0);
  const [frost]=estimateDraft(base,[active('frost')]);
  const [independent]=estimateDraft({...base,active:[['starbow',{level:1}]]},[active('frost')]);
  assert(frost>independent&&independent>0);
  const [shatter]=estimateDraft({...base,active:[...base.active,['frost',{level:1}]]},[passive('shatter')]);
  assert(shatter>0);
  const [longer]=estimateDraft({...base,active:[['bloom',{level:1}]]},[passive('emberRune')]);
  assert(longer>0);
}
{
  // 融合后真实移除两件材料，并与已有的另一件融合武器形成羁绊。
  const recipe=recipes.find(r=>r.to==='storm');
  const s={...base,stageId:'forge',relics:['forgeCoil','forgeHammer','overseer'],clock:304,
    active:[['bolt',{level:5}],['spark',{level:5}],['hail',{level:5,ultimate:true}]]};
  const card={kind:'fusion',id:'storm',level:5,from:recipe.from};
  const options=[card,{kind:'ultimate',id:'bolt',level:5},passive('haste')];
  const before=JSON.stringify(s),scores=estimateDraft(s,options);
  assert.equal(scores.length,3);assert(scores.every(Number.isFinite));
  assert(scores[0]>0&&scores[1]>0);
  assert.deepEqual(estimateDraft(s,options),scores);
  assert.equal(JSON.stringify(s),before);
}
{
  const s={...base,active:[['bolt',{level:5,ultimate:true}]],passive:[['crit',2],['rush',1]],
    hero:'zest',moving:true,heatLeft:3,dashWait:.5};
  const options=[passive('cadence'),passive('hunt'),passive('rush',2)];
  const values=estimateDraft(s,options);
  assert(values.every(n=>n>0));
  const [low]=estimateDraft({...s,enemyHpRatio:.28},[passive('hunt')]);
  assert(low>values[1]);
}
console.log('逐卡秒伤增量、命中与攻速、暴击期望、羁绊、融合和快照隔离检查通过。');
