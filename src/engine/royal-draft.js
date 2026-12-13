import {swordArts,swordTraits} from '../data/swords.js';
import {snapshotOf,bestFor} from './draft-state.js';
import {leaders} from './build-advice.js';
import {estimateDraft} from './dps-preview.js';

// 对未来的采集、经济类牌采用明确的战斗分类。防护、吸血和扩大剑围均属战斗。
const combatIds=new Set([...Object.keys(swordArts),'swordForce','swordTempo','swordRange',
  'swordEdge','swordBlood','swordGuard','swordFocus','swordFlow']);
export const combatCard=card=>card.combat??combatIds.has(card.id);

export function chooseRoyal(lead,options,deltas){
  const best=bestFor(lead,options,deltas);
  if(best!==-1&&combatCard(options[best]))return options[best];
  // 全部增伤为零时仍选战斗牌。负增益要排在零收益以后，同分依次看主力和牌序。
  let pick=-1;
  for(let i=0;i<options.length;i++){
    if(!combatCard(options[i]))continue;
    if(pick<0||deltas[i]>deltas[pick]||
       (deltas[i]===deltas[pick]&&lead.includes(options[i].id)&&!lead.includes(options[pick].id)))pick=i;
  }
  return options[pick];
}

export function beginRoyalDraft(g,cards,level){
  if(!cards.some(combatCard))return false;
  const snapshot=snapshotOf(g),lead=leaders(g);
  const job=g.royalPick={level,card:null};
  const ready=scores=>{
    if(g.royalPick!==job||g.status==='finished'||job.card)return;
    // 模拟器、旧 WebView 或后台线程异常时，以同一快照在本线程执行完全相同的预演。
    if(!Array.isArray(scores)||scores.length!==cards.length||!scores.every(Number.isFinite))
      scores=estimateDraft(snapshot,cards);
    job.card=chooseRoyal(lead,cards,scores);
  };
  if(g.hooks.royalDraft)g.hooks.royalDraft(snapshot,cards,ready);
  else ready(null);
  return true;
}

export function applyRoyalDraft(g){
  const job=g.royalPick;
  if(!job)return true;
  if(!job.card)return false;
  const option=job.card;
  g.royalPick=null;
  g.applyUpgrade(option);
  const name=(swordArts[option.id]||swordTraits[option.id])?.name||option.id;
  const queue=g.royalNotes??=[];
  queue.push({name,rank:option.level,level:job.level});
  return true;
}
