import assert from 'node:assert/strict';
import {frontierSpecials} from '../src/engine/frontier-specials.js';
import {frontierBosses} from '../src/data/frontier-enemies.js';

assert.deepEqual(Object.keys(frontierSpecials).sort(),Object.keys(frontierBosses).sort());
const distinct=new Set();
for(const [id,[name,hint,mode,plan]] of Object.entries(frontierSpecials)){
  assert(name&&hint&&['slam','nova','fan','charge'].includes(mode),id);
  assert(!distinct.has(name));distinct.add(name);
  for(const rage of [true,false])for(const side of [-1,1])for(const move of [0,1]){
    const center={x:7,y:11},player={x:157,y:11},boss={x:-93,y:11};
    const at=(f,r,p=player)=>({x:p.x+f,y:p.y+r});
    const radial=(p,r,a)=>({x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r});
    const queue=[];
    let hits=0,now=0,landed=0;
    function check(p,r,t){
      assert(Number.isFinite(p.x+p.y+r+t)&&r>0,id);
      assert(t>=.9&&t<=4.3&&t-now>=.8,id+' 起手时间 '+t);
      hits++;
    }
    plan({at,radial,boss,center,player,side,rage,disc:check,
      ring(p,r,safe,t){assert(safe>0&&safe<r,id);check(p,r,t);},
      lane(p,q,r,t){assert(Math.hypot(q.x-p.x,q.y-p.y)>0,id);check(p,r,t);},
      jump(p,start,end,r){
        assert(start>=.9&&start>=landed&&start-now>=.8&&end>start,id);
        landed=end;check(p,r,end);
      },
      delay(t,fn){assert(t>=0&&t<4.3,id);queue.push([t,fn]);}
    });
    assert(hits>0,id);
    for(const [t,fn] of queue.sort((a,b)=>a[0]-b[0])){
      now=t;fn(at(t*83*move,side*move*48*t));
    }
  }
}
console.log('五至八章专属招式的范围、静止与移动快照、预警和起落时序通过。');
