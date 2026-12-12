import assert from 'node:assert/strict';
import {recordSurvival,readBoard,duration} from '../src/ui/records.js';
import {parts} from '../src/data/boss-parts.js';
import {motion} from '../src/engine/boss-motion.js';
import {bossMoves} from '../src/data/boss-actions.js';
import {enemies,stages} from '../src/data/stages.js';
const db=new Map();
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)},configurable:true});
const run={endless:true,stageId:'city',setup:{hero:'blue',weapon:'bolt'}};
assert.equal(recordSurvival({...run,endless:false,clock:320}),'');
assert.deepEqual(readBoard('city'),[]);
for(let i=13;i>0;i--)recordSurvival({...run,clock:180+i*.02});
assert.equal(readBoard('forest').length,0);
assert.deepEqual(readBoard('city').map(r=>r.ms),Array.from({length:10},(_,i)=>180260-20*i));
for(const id of Object.keys(stages)){
  if(id==='city')continue;
  recordSurvival({...run,startStageId:id,clock:93});
  assert.equal(readBoard(id).length,1);
  assert.equal(readBoard(id)[0].ms,93000);
}
assert.equal(readBoard('city').length,10);
assert.equal(duration(180020),'03:00.020');
db.set('bluebell.survival.v1.city','invalid');
assert.deepEqual(readBoard('city'),[]);
localStorage.setItem=()=>{throw Error('disabled')};
assert.match(recordSurvival({...run,clock:101}),/仅本次会话/);
assert.equal(readBoard('city')[0].ms,101000);
for(const {pattern,art} of Object.values(enemies)){
  if(!pattern)continue;
  for(const mode of pattern==='cycle'?Object.keys(bossMoves):[pattern]){
    const m=bossMoves[mode],end=m.windup+m.strike+m.recover;
    const sample=t=>motion(art,{mode},t).limbs;
    assert.equal(sample(0).length,parts[art].length);
    assert(parts[art].length>=2);
    for(let i=0;i<parts[art].length;i++){
      const {root,hinge}=sample(m.windup)[i];
      assert(Math.abs(root)>.01&&Math.abs(hinge)>.01);
      assert(Math.abs(sample(end)[i].root)+Math.abs(sample(end)[i].hinge)<1e-8);
    }
  }
}
console.log('八章榜单隔离、前十截取、存储回退与首领分段关节检查通过。');
