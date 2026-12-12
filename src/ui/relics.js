import {relicList} from '../engine/boss-relics.js';
import {stages} from '../data/stages.js';

// 章色与剑徽组合。全部内联，手机离线时不额外加载图片。
const colors=['#a4df8a','#f4c96a','#f69b92','#c9acff','#53ded0','#94ceff','#ff8654','#ffaccf'];
const crests=[
  'M6 3h4v13H6zM18 3h-4v13h4zM4 16h16M8 17v4m8-4v4',
  'M12 2 5 7l3 9 4 4 4-4 3-9zM12 5v12M8 11h8',
  'M4 17Q15 15 19 3Q21 16 8 19zM5 14l6 7M8 18l-4 3',
  'M5 4l14 16M19 4 5 20M5 14l5 5M14 19l5-5M5 9V4h5M14 4h5v5',
  'M12 2l3 7-3 8-3-8zM3 9l3 8h12l3-8-5 3M3 9l5 3M7 20h10',
  'M12 2l3 8-3 11-3-11zM4 13h16M5 4v6M19 4v6'
];
const badges=new Map([['palace',['#ffe4a1',crests[5]]]]);
Object.values(stages).forEach((stage,i)=>{
  [...stage.bosses,stage.finalBoss].forEach((id,j)=>badges.set(id,[colors[i],crests[j]]));
});
function badge(id){
  const [color,path]=badges.get(id)||badges.get('palace');
  return '<svg width="24" height="24" style="vertical-align:middle" aria-hidden="true" viewBox="0 0 24 24">'+
    '<circle cx="12" cy="12" r="11.5" fill="#1e1a35"/><path d="'+path+'" fill="none" stroke="'+color+
    '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
export function relicCard(item){
  if(!item)return '';
  const icon=item.sword?badge(item.id):'✦';
  const label=item.duplicate?'重复补偿':item.sword?'剑术遗物':'专属遗物';
  return '<div class="relic-card"><b>'+icon+' '+label+' · '+item.name+'</b><span>'+
    (item.duplicate?'恢复 18 点生命，增加 1 次重抽机会。':item.text)+'</span></div>';
}
export function relicPanel(game){
  const items=relicList(game);
  const title=game.setup?.hero==='yuzu'?'剑术遗物':'首领遗物';
  return items.length?'<details class="pause-recipes"><summary>'+title+' · '+items.length+'</summary>'+items.map(relicCard).join('')+'</details>':'';
}
