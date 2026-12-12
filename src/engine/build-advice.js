import {bySkill as actives,byTrait as passives,swordPairs,swordArts} from '../data/swords.js';
import {bonds} from './bonds.js';

// 沿用伤害统计的口径，只比较仍在装备栏的武器。已消耗材料的在途伤害不能抢占推荐。
export function leaders(g){
  let max=0,best=[];
  for(const id of g.active.keys()){
    const damage=(g.damageLog?.weapons.get(id)?.damage||0)+
      (id==='citrus'?(g.damageLog?.weapons.get('royalWhirl')?.damage||0):0);
    if(damage>max){max=damage;best=[id];}
    else if(max>0&&damage===max)best.push(id);
  }
  return best;
}
export function mate(id,link){return id===link.a?link.b:id===link.b?link.a:null;}
export function linked(primary,id){return (swordArts[id]?swordPairs:bonds).find(b=>primary.includes(mate(id,b)))}
function supports(id,level,weapon){
  const def=actives[weapon],p=passives[id],schools=def.branches||[def.school];
  if(swordArts[weapon])return ['swordTempo','swordForce','swordEdge','swordRange','swordFocus','swordFlow'].includes(id);
  if(!p||p.universal)return false;
  if(p.damage&&p.schools?.some(k=>schools.includes(k)))return true;
  if(id==='tailwind')return schools.includes('chain')||schools.includes('summon')||
    (schools.includes('shot')&&(level===2||level===4));
  if(id==='emberRune')return schools.includes('trap');
  if(id==='still')return schools.includes('area')||['moth','gong','owl','sprite','prism','mine','snare','chill','finch','drake','bloom'].includes(weapon);
  return false;
}
export function advice(o,g){
  const primary=leaders(g);
  if(!primary.length)return null;
  const passive=o.kind==='passive',fusion=o.kind==='fusion';
  const pair=!passive&&linked(primary,o.id);
  const partner=pair&&mate(o.id,pair);
  const who=partner||primary.find(id=>passive?supports(o.id,o.level,id):!fusion&&o.id===id);
  if(!who)return null;
  const type=partner?(g.active.has(o.id)?'强化联动':'激活羁绊'):passive?'增幅主力':'主力升级';
  const skill=g.active.get(who),name=skill.ultimate&&actives[who].ultimate||actives[who].name;
  return {type,who,name,pair};
}
