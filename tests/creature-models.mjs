import assert from 'node:assert/strict';
import {stages} from '../src/data/stages.js';
import {buildCreature} from '../src/engine/creature-models.js';
const ids=Object.values(stages).flatMap(s=>[...s.mobs,...s.bosses,s.finalBoss]);
assert.equal(new Set(ids).size,64);
for(const id of ids){
  const poses=new Set();
  for(let i=0;i<6;i++){
    const geo=[];
    function add(...args){
      const data=args.flat(3);
      assert(data.every(v=>typeof v==='string'?/^#[a-f0-9]{3,6}$/i.test(v):Number.isFinite(v)),id+' '+data);
      geo.push(args);
    }
    const pose={time:i*.34,stride:Math.sin(i),swing:Math.cos(i),walk:+(i===1),breath:Math.sin(i*.5),
      wind:+(i===2),hit:+(i===3),recover:+(i===4),air:0,rage:+(i>3),hurt:+(i===5),mode:'slam',skill:id,turn:.23};
    assert(buildCreature({bone:add,face:add,orb:add,eye:add},id,pose));
    assert(geo.length>5,id);poses.add(JSON.stringify(geo));
  }
  assert(poses.size>=4,id);
}
console.log('64 种模型动作与有限坐标通过');
