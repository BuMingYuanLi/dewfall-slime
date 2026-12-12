import {relicList} from '../engine/boss-relics.js';
export function relicCard(item){
  if(!item)return '';
  return '<div class="relic-card"><b>✦ '+(item.duplicate?'重复补偿':'专属遗物')+' · '+item.name+'</b><span>'+
    (item.duplicate?'恢复 18 点生命，增加 1 次重抽机会。':item.text)+'</span></div>';
}
export function relicPanel(game){
  const items=relicList(game);
  return items.length?'<details class="pause-recipes"><summary>首领遗物 · '+items.length+'</summary>'+items.map(relicCard).join('')+'</details>':'';
}
