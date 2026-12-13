import {heroes} from '../data/heroes.js';
import {bySkill as actives} from '../data/swords.js';
import {stages} from '../data/stages.js';
import {portrait} from './crown.js';
import {weaponIcon} from '../data/art.js';

const prefix='bluebell.survival.v1.';
const two=n=>String(n).padStart(2,'0');
export const duration=ms=>two(Math.floor(ms/60000))+':'+two(Math.floor(ms/1000)%60)+'.'+String(ms%1000).padStart(3,'0');
const memory=new Map();
export function readBoard(id){
  if(memory.has(id))return memory.get(id);
  try{
    const saved=JSON.parse(localStorage.getItem(prefix+id));
    if(Array.isArray(saved))return saved.filter(r=>r&&Number.isSafeInteger(r.ms)&&r.ms>0&&
      Object.hasOwn(heroes,r.hero)&&Object.hasOwn(actives,r.weapon)&&Number.isFinite(r.date)&&Math.abs(r.date)<8.64e15)
      .sort((a,b)=>b.ms-a.ms).slice(0,10);
  }catch{}
  return [];
}
export function recordSurvival(run){
  if(!run.endless||!(run.clock>.001))return '';
  const id=run.startStageId||run.stageId, entry={ms:Math.round(run.clock*1000),...run.setup,date:Date.now()};
  const rows=[...readBoard(id),entry].sort((a,b)=>b.ms-a.ms).slice(0,10);
  const rank=rows.indexOf(entry)+1;
  try{localStorage.setItem(prefix+id,JSON.stringify(rows));memory.delete(id);}
  catch{memory.set(id,rows);}
  return duration(entry.ms)+(rank===1?' · 最长生存纪录':rank?' · 本章第 '+rank+' 名':' · 未进入前十')+(memory.has(id)?'（仅本次会话）':'');
}
export function records(id){
  const rows=readBoard(id);
  return '<div class="book-tabs">'+Object.entries(stages).map(([key,s])=>
    '<button data-board="'+key+'" aria-pressed="'+(key===id)+'">'+s.name+'</button>').join('')+
    '</div><p>本机无尽模式前十 · 生存越久排名越高，暂停和选牌不计时。</p>'+
    (rows.length?'<ol class="scores">'+rows.map((r,i)=>'<li><b>'+two(i+1)+'</b><strong>'+duration(r.ms)+
      '</strong><span><img alt="" src="'+portrait(heroes[r.hero],r.hero)+'">'+heroes[r.hero].name+
      '</span><span><img alt="" src="'+weaponIcon(r.weapon)+'">'+actives[r.weapon].name+
      '</span><small>'+new Date(r.date).toLocaleDateString('zh-CN')+'</small></li>').join('')+'</ol>':
      '<div class="no-score">尚无生存记录<br><small>从营地选择无尽模式，挑战这张地图。</small></div>');
}
