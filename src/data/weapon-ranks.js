import { actives, MAX_LEVEL } from './skills.js';

// Each row is ordered from level one to five. Percentages are relative to
// the weapon's own base values, so individual weapons keep their identity.
const levels={
  shot:{shots:[0,0,1,1,2],pierce:[0,1,1,2,2]},
  area:{radius:[100,112,124,136,150],interval:[100,94,88,82,75]},
  chain:{jumps:[0,1,1,2,3],forks:[1,1,2,2,3]},
  summon:{allies:[1,2,3,4,5]},
  trap:{duration:[100,122,140,165,190],radius:[100,110,120,132,145],interval:[100,95,90,83,76]}
};

export function rankValue(school,key,level,fallback=0){
  const rank=Math.min(MAX_LEVEL,Math.max(1,level||1));
  return levels[school]?.[key]?.[rank-1]??fallback;
}

const labels={
  shots:['弹数',false],pierce:['穿透次数',false],radius:['作用半径',true],
  interval:['施放间隔',true],jumps:['每路额外跳跃',false],forks:['起始连锁路数',false],
  allies:['召唤数量',false],duration:['存在时间',true]
};

export function rankNotes(id,level){
  const school=actives[id].school;
  return Object.keys(levels[school]||{}).flatMap(key=>{
    const before=rankValue(school,key,level-1),after=rankValue(school,key,level);
    if(before===after)return [];
    const [name,percent]=labels[key];
    if(key==='interval'&&school==='trap')return ['放置间隔 '+before+'% → '+after+'%'];
    if(key==='shots'||key==='pierce'||key==='jumps')return [name+' +'+(after-before)];
    return [name+' '+before+(percent?'%':'')+' → '+after+(percent?'%':'')];
  });
}
