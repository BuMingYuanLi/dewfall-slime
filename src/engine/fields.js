import {fieldTypes} from '../data/fields.js';
import {dist,burst} from './combat-core.js';
import {blockedBy,moveBody} from './barriers.js';

// 冷却跟随世界，而不跟随会卸载的区块。进单挑、进王宫和跨地图时撤销临时效果。
export function resetFields(g){
  if(g.fields)for(const s of g.fields.values())s.until=Math.min(s.until,g.clock);
  g.fields=g.world.fieldTimers??=new Map();
  g.fieldInside=null;g.fieldHint=null;g.draft=null;g.lure=null;
  g.shields=[];g.heatUntil=0;g.dewUntil=0;
}

function activate(g,key,f){
  const {kind}=f,def=fieldTypes[kind],p=g.player,now=g.clock,until=now+def.duration;
  const state={feature:f,until,ready:now+def.recharge};
  if(kind==='roots')state.caught=new WeakSet();
  g.fields.set(key,state);
  g.terrainUses++;
  g.fieldHint={kind,until,end:Math.max(until,now+1.6)};
  g.hooks.sound('relic',f);
  burst(g,f.x,f.y,f.r,def.color,.36,'fxSigil');
  if(kind==='mirror'){
    const radius=146;
    burst(g,f.x,f.y,radius,def.color,.4,'fxIceCrown');
    g.shots=g.shots.filter(s=>!(s.hostile&&s.minion&&dist(f,s)<=radius&&!blockedBy(f,s,g.world.barriers)));
    for(const e of g.targets){
      if(e.dead||e.boss||dist(e,f)>radius||blockedBy(f,e,g.world.barriers))continue;
      e.freezeUntil=until;e.monsterAction=null;e.attackWait=Math.max(e.attackWait,.35);
      e.moving=false;
    }
  }else if(kind==='current'){
    g.draft={until,x:Math.cos(f.angle),y:Math.sin(f.angle)};
  }else if(kind==='bellows'){
    g.heatUntil=until;
  }else if(kind==='nectar'){
    const heal=Math.min(p.maxHp-p.hp,3);
    p.hp+=heal;g.dewUntil=until;
    if(heal>0)g.fx.push({kind:'number',x:p.x,y:p.y-27,text:'+'+Math.ceil(heal),color:def.color,life:.65,max:.65});
  }
}

export function stepFields(g,chunks,dt,input){
  if(!g.terrainEnabled||g.palace||g.world.duelWalls)return;
  const now=g.clock,p=g.player,walls=g.world.barriers;
  let inside=null,near=null,nearest=Infinity;
  for(const chunk of chunks){
    const f=chunk.feature;
    if(!f||Math.abs(f.x-p.x)>200||Math.abs(f.y-p.y)>200)continue;
    const d=dist(f,p);
    if(d>f.r+105||blockedBy(p,f,walls))continue;
    if(d<nearest){near=chunk;nearest=d;}
    if(d>f.r)continue;
    // 跃潮带只响应主动顺向输入，原地站立、逆向走和闪避不会被强制推动。
    inside=chunk.key;
    if(g.fieldInside===inside||g.fields.get(inside)?.ready>now)continue;
    if(f.kind==='current'){
      // 用夹角判断方向。轻推触屏摇杆也能借力，尚未触发时允许在带内调整方向。
      const length=Math.hypot(input.x,input.y);
      if(p.dash||length<.1||input.x*Math.cos(f.angle)+input.y*Math.sin(f.angle)<.55*length){
        inside=null;continue;
      }
    }
    activate(g,inside,f);
  }
  g.fieldInside=inside;
  if(!(g.fieldHint?.end>now)){
    g.fieldHint=near?{kind:near.feature.kind,ready:g.fields.get(near.key)?.ready||0,end:now}:null;
  }
  if(g.draft){
    const d=g.draft;
    if(now>=d.until||p.dash||input.x*d.x+input.y*d.y<-.15)g.draft=null;
    else{
      const step=Math.min(dt,d.until-now)*278;
      moveBody(p,d.x*step,d.y*step,walls,13);
    }
  }
  g.shields.length=0;g.lure=null;
  for(const [key,state] of g.fields){
    const {until,ready,feature:f}=state;
    if(now>=ready){g.fields.delete(key);continue;}
    if(now>=until)continue;
    if(f.kind==='relay'){g.shields.push(f);continue;}
    if(f.kind==='mirage'){g.lure=f;continue;}
    if(f.kind!=='roots'&&f.kind!=='gravity')continue;
    for(const e of g.targets){
      if(e.dead||e.boss)continue;
      const gap=dist(f,e);
      if(f.kind==='roots'){
        if(e.float||gap>f.r||state.caught.has(e)||blockedBy(f,e,walls))continue;
        state.caught.add(e);e.rootUntil=now+1.5;
        burst(g,e.x,e.y,26,'#93ed90',.28,'fxLeaves');
      }else if(gap>10&&gap<208&&!e.monsterAction&&!blockedBy(f,e,walls)){
        const factor=Math.min(gap-10,dt*115)/gap;
        moveBody(e,(f.x-e.x)*factor,(f.y-e.y)*factor,walls,e.size*.18);
      }
    }
  }
}

export function fieldStatus(g){
  const h=g.fieldHint;
  if(!h||g.world.duelWalls||g.palace||g.incoming)return '';
  const def=fieldTypes[h.kind];
  if(h.end>g.clock){
    const suffix=def.duration>2?' '+Math.ceil(h.until-g.clock)+' 秒':'';
    return def.name+' · '+def.hint+suffix;
  }
  if(h.ready>g.clock)return def.name+' · '+Math.ceil(h.ready-g.clock)+' 秒后恢复';
  return def.name+' · '+def.hint;
}
