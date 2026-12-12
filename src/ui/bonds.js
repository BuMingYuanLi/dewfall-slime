import {bonds,activeBonds} from '../engine/bonds.js';
import {actives,MAX_LEVEL} from '../data/skills.js';
import {weaponIcon} from '../data/art.js';
import {partnerOf} from '../engine/progression.js';

export function bondPartner(id){
  const match=bonds.find(b=>b.a===id||b.b===id);
  return match?'　与'+actives[match.a===id?match.b:match.a].name+'联动「'+match.name+'」。':'';
}
function bondInfo(b){
  return '<div class="bond-info"><div><img alt="" src="'+weaponIcon(b.a)+'"><img alt="" src="'+weaponIcon(b.b)+'"></div>'+
    '<p><b>'+b.name+'</b> · '+actives[b.a].name+' ＋ '+actives[b.b].name+
    '<small>'+b.text+'　间隔 '+b.cooldown+' 秒</small></p></div>';
}
export function bondGuide(){
  return '<h3>技能羁绊</h3><p>拿齐两项技能，一级就能联动。各自保留原技能，冷却结束后可一起出招。若融合消耗了其中一项，羁绊随之解除。</p>'+
    bonds.map(bondInfo).join('');
}
export function bondPanel(game){
  const active=activeBonds(game);
  const missing=bonds.filter(b=>game.active.has(b.a)!==game.active.has(b.b));
  if(!active.length&&!missing.length)return '';
  return '<details class="pause-recipes"><summary>技能羁绊 · 已激活 '+active.length+'</summary>'+
    active.map(b=>{
      const remain=Math.max(0,(game.bondReady?.get(b.a)||0)-game.time);
      return bondInfo({...b,name:b.name+(remain>.16?' · '+remain.toFixed(1)+' 秒后就绪':' · 已就绪')});
    }).join('')+missing.map(b=>'<p>搭档 · '+actives[game.active.has(b.a)?b.b:b.a].name+' 可激活「'+b.name+'」</p>').join('')+'</details>';
}
export function routeHint(o,game){
  if(o.kind==='passive')return '';
  if(o.kind==='fusion')return '<small class="route ready">'+o.from.map(id=>actives[id].name).join(' ＋ ')+' · 腾出一格</small>';
  const bond=bonds.find(b=>b.a===o.id||b.b===o.id);
  if(bond){
    const peer=bond.a===o.id?bond.b:bond.a;
    const ready=game.active.has(peer),held=game.active.has(o.id);
    if(ready||!held||!partnerOf(o.id)){
      const label=ready?(held?'羁绊已激活':'激活羁绊'):'羁绊搭档';
      return '<small class="route bond'+(ready?' ready':'')+'"><img src="'+weaponIcon(peer)+'" alt="">'+
        '<span>'+label+' · '+(ready?bond.name:actives[peer].name)+'<br> '+(ready?bond.text:'凑齐即联动 · '+bond.name)+'</span></small>';
    }
  }
  const pair=partnerOf(o.id);
  if(!pair)return '';
  const other=game.active.get(pair.id);
  const ready=other?.level===MAX_LEVEL&&o.level===MAX_LEVEL;
  const detail=ready?'双满级':other?'搭档 Lv.'+other.level:'搭档';
  return '<small class="route'+(other?' ready':'')+'"><img src="'+weaponIcon(pair.id)+'" alt="">'+
    '<span>'+detail+' · '+actives[pair.id].name+'<br> → '+actives[pair.to].name+'</span></small>';
}
