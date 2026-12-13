import {swordPool,swordPairs} from '../data/swords.js';
import {linked} from './build-advice.js';
import {bonds} from './bonds.js';
import { actives, passives, recipes, MAX_LEVEL, ACTIVE_SLOTS, PASSIVE_SLOTS } from '../data/skills.js';
import { upgrades } from '../data/stages.js';

const saveKey='bluebell.echo-woods.v1';
export function readSave() {
  try {
    const saved=JSON.parse(localStorage.getItem(saveKey)) || {};
    const skills={};
    for (const id of Object.keys(upgrades)) skills[id]=Math.max(0,Math.min(upgrades[id].max,Math.floor(Number(saved.skills?.[id])||0)));
    return { seeds:Math.max(0,Math.floor(Number(saved.seeds)||0)), skills };
  } catch { return {seeds:0,skills:{}}; }
}
export function writeSave(save) {
  try { localStorage.setItem(saveKey,JSON.stringify(save)); } catch {}
}

export function shuffled(items,rng=Math.random) {
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

export function upgradesFor(active,passive,chest=false) {
  if(active.has('citrus'))return swordPool(active,passive,chest);
  const options=[];
  const consumed=new Set(recipes.filter(r=>active.has(r.to)).flatMap(r=>r.from));
  for(const [id,def] of Object.entries(actives)){
    if(def.school==='fusion'||consumed.has(id)) continue;
    const skill=active.get(id);
    if(skill && skill.level<MAX_LEVEL) options.push({kind:'active',id,level:skill.level+1});
    else if(!skill && !chest && active.size<ACTIVE_SLOTS) options.push({kind:'active',id,level:1});
    else if(skill && !chest && !skill.ultimate) options.push({kind:'ultimate',id,level:MAX_LEVEL});
  }
  for(const id of Object.keys(passives)){
    const level=passive.get(id)||0;
    if(level<MAX_LEVEL && (level>0 || (!chest&&passive.size<PASSIVE_SLOTS))) options.push({kind:'passive',id,level:level+1});
  }
  if(!chest) for(const recipe of recipes){
    if(!active.has(recipe.to) && recipe.from.every(id=>active.get(id)?.level===MAX_LEVEL)) {
      options.push({kind:'fusion',id:recipe.to,from:recipe.from,level:MAX_LEVEL});
    }
  }
  return options;
}

export function partnerOf(id){
  const recipe=recipes.find(r=>r.from.includes(id));
  if(recipe)return {id:recipe.from.find(other=>other!==id),to:recipe.to};
}

// 只过滤尚未获得、当前无法生效的被动，不影响宝箱和已装备技能的成长。
export function levelPool(active,passive,hero){
  if(hero==='yuzu'||active.has('citrus'))return swordPool(active,passive,false);
  const branches=new Set([...active.keys()].flatMap(id=>actives[id].branches||[actives[id].school]));
  const has=ids=>ids.some(id=>active.has(id));
  return upgradesFor(active,passive).filter(o=>{
    if(o.level!==1||o.kind!=='passive')return true;
    if(o.id==='shatter')return hero==='lilac'||has(['silk','cocoon','chill','frost','beacon','sun','glacier','winter'])||active.get('snare')?.ultimate||active.get('vortex')?.ultimate;
    if(o.id==='tailwind')return ['chain','summon','shot'].some(b=>branches.has(b));
    if(o.id==='still')return branches.has('area')||has(['silk','finch','snare','cocoon','sprite','mine','prism','moth','owl','stars','flock','beacon','spring','sun'])||active.get('fox')?.ultimate;
    return !passives[o.id].schools||passives[o.id].schools.some(b=>branches.has(b));
  });
}

export function rollLevelOptions(pool,rng=Math.random,active=new Map(),primary=[]){
  const open=shuffled(pool,rng), choices=[];
  const take=match=>{
    const i=open.findIndex(match);
    if(i<0)return false;
    choices.push(...open.splice(i,1));
    return true;
  };
  // 每次保留发现新武器与投入已有技能的机会。只有未成对的武器参与配方倾斜。
  const fresh=o=>o.kind==='active'&&o.level===1;
  if(active.has('citrus')){
    const mate=o=>fresh(o)&&swordPairs.some(b=>o.id===b.a&&active.has(b.b)||o.id===b.b&&active.has(b.a));
    if(!(rng()<.52&&take(mate)))take(fresh);
    if(!take(o=>o.level>1&&o.kind==='active'))take(o=>o.kind==='active');
    take(o=>o.kind==='passive');
    return shuffled([...choices,...open.slice(0,3-choices.length)],rng);
  }
  const paired=o=>o.kind==='active'&&active.has(partnerOf(o.id)?.id);
  // 一个发现位。保留原先的融合配方机会，再给未凑齐的羁绊少量倾斜。
  const bondMate=o=>fresh(o)&&bonds.some(b=>o.id===b.a&&active.has(b.b)||o.id===b.b&&active.has(b.a));
  const draw=rng();
  if(draw>=.36&&draw<.54){
    if(!take(o=>fresh(o)&&linked(primary,o.id))&&!take(bondMate))take(fresh);
  }else if(!(draw<.36&&take(o=>fresh(o)&&paired(o))))take(fresh);
  const fusion=rng()<.72&&take(o=>o.kind==='fusion');
  const evolved=!fusion&&rng()<.5&&take(o=>o.kind==='ultimate');
  if(!fusion&&!evolved){
    if(!(rng()<.45&&take(o=>o.level>1&&paired(o))))take(o=>o.level>1);
  }
  if(!choices.some(o=>o.kind==='passive')&&rng()<.72)take(o=>o.kind==='passive');
  return shuffled([...choices,...open.slice(0,3-choices.length)],rng);
}
