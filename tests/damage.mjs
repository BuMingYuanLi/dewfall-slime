import assert from 'node:assert/strict';
import {Run} from '../src/engine/run.js';
import {stages} from '../src/data/stages.js';
import {hit,stepSkills} from '../src/engine/combat.js';
import {damageReport} from '../src/ui/damage-report.js';

const noop=()=>{};
const run=(hero,weapon)=>new Run(stages.forest,{}, {sound:noop,choice:noop,notice:noop,finish:noop},{hero,weapon});
const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
{
  const g=run('ice','bolt');
  const initial=g.damageLog.snapshot(0);
  assert.equal(initial.rows[0].id,'bolt');
  assert.equal(initial.rows[0].dps,0);assert.equal(initial.rows[0].share,0);
  const e=g.spawn('scarlet',40,0,true);
  e.hp=24;g.time=10;
  hit(g,e,10,g.player,'bolt');hit(g,e,90,g.player,'bolt');
  const boss=g.damageLog.snapshot(10);
  close(boss.trait,18.4);close(boss.total,5.6);
  const b=g.spawn('golem',80,0);
  b.hp=17;g.triggerItem('bomb');g.stepSpecials(.6);
  close(g.damageLog.snapshot(10).bomb,17*1.2*.68);
  close(b.hp,17*(1-1.2*.68));
  const report=damageReport(g);
  assert(report.includes('角色特性与遗物 18')&&report.includes('全图炸弹 14'));
  assert.equal(boss.rows[0].share,1);
  g.world.dispose();
}
{
  const g=run('blue','bolt');
  g.time=6;g.status='choice';g.choose({kind:'active',id:'spark',level:1});
  const a=g.active.get('bolt'),b=g.active.get('spark');
  a.level=b.level=5;b.wait=1000;a.wait=0;
  g.time=12;
  const e=g.spawn('golem',190,0);e.hp=e.maxHp=2000;
  // 发弹后立刻融合。旧飞弹的伤害保留在原武器，分母止于融合时间。
  stepSkills(g,.01);
  assert(g.shots.length&&e.hp===2000);
  g.status='choice';g.choose({kind:'fusion',id:'storm',from:['bolt','spark'],level:5});
  g.active.get('storm').wait=2;
  for(let i=0;i<25;i++){g.time+=.02;stepSkills(g,.02);}
  const before=g.damageLog.snapshot(g.time);
  const old=before.rows.find(r=>r.id==='bolt');
  assert.equal(old.end,12);assert.equal(old.duration,12);assert.equal(old.share,1);
  assert.equal(before.rows.find(r=>r.id==='spark').duration,6);
  close(old.damage,2000-e.hp);
  close(old.dps,old.damage/12);
  assert.equal(before.rows.find(r=>r.id==='storm').damage,0);
  g.time=15;g.active.get('storm').wait=0;stepSkills(g,.02);
  const after=g.damageLog.snapshot(15);
  close(after.total,2000-e.hp);
  close(after.dps,after.total/15);
  close(after.rows.find(r=>r.id==='storm').dps,(after.total-before.total)/3);
  close(after.rows.reduce((sum,r)=>sum+r.share,0),1);
  assert(after.rows.every((r,i)=>!i||after.rows[i-1].damage>=r.damage));
  assert(damageReport(g).includes('已用于融合'));
  g.world.dispose();
}
{
  const g=run('blue','fox'),e=g.spawn('golem',60,0);
  e.hp=e.maxHp=5000;
  g.active.set('sun',{level:5,ultimate:true,wait:0});g.damageLog.equip('sun',0);
  // 相同的狐火模型、溅射与灯台同时工作时，必须按来源武器累计。
  for(let i=0;i<250;i++){g.time+=.02;stepSkills(g,.02);}
  const s=g.damageLog.snapshot(g.time);
  assert(s.rows.every(r=>r.damage>0));
  close(s.total,5000-e.hp);
  g.world.dispose();
}
console.log('有效伤害、非武器来源、融合前后归属、持有秒伤和占比检查通过。');
