import {advice,leaders,mate} from '../engine/build-advice.js';
import {bonds,activeBonds} from '../engine/bonds.js';
import {MAX_LEVEL} from '../data/skills.js';
import {bySkill as actives,swordPairs,swordArts} from '../data/swords.js';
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
    '<h3>基础武器 · 16 组</h3>'+bonds.filter(b=>!b.fusion).map(bondInfo).join('')+
    '<h3>融合武器 · 4 组</h3>'+bonds.filter(b=>b.fusion).map(bondInfo).join('')+'<h3>魔王兔 · 3 组剑术羁绊</h3>'+swordPairs.map(bondInfo).join('');
}
export function bondPanel(game){
  const pool=game.setup?.hero==='yuzu'?swordPairs:bonds;
  const active=pool.filter(b=>game.active.has(b.a)&&game.active.has(b.b));
  const missing=pool.filter(b=>game.active.has(b.a)!==game.active.has(b.b));
  if(!active.length&&!missing.length)return '';
  return '<details class="pause-recipes"><summary>技能羁绊 · 已激活 '+active.length+'</summary>'+
    active.map(b=>{
      const remain=Math.max(0,(game.bondReady?.get(b.a)||0)-game.time);
      return bondInfo({...b,name:b.name+(remain>.16?' · '+remain.toFixed(1)+' 秒后就绪':' · 已就绪')});
    }).join('')+missing.map(b=>'<p>搭档 · '+actives[game.active.has(b.a)?b.b:b.a].name+' 可激活「'+b.name+'」</p>').join('')+'</details>';
}
export function topNote(game){
  const ids=leaders(game);
  if(!ids.length)return '';
  const id=ids[0],def=actives[id],name=game.active.get(id).ultimate&&def.ultimate||def.name;
  return '<span class="lead-skill">'+(ids.length===1?'输出最高':'并列主力')+' · '+name+'</span>';
}
export function recommendation(o,g){
  const note=advice(o,g);
  if(!note)return '';
  return '<span class="recommend" data-lead="'+note.who+'">主力 · '+(note.pair?'联动':note.type==='增幅主力'?'增幅':'提升')+note.name+'</span>';
}
export function routeHint(o,game){
  if(o.kind==='passive')return '';
  if(o.kind==='fusion'){
    const lost=activeBonds(game).filter(b=>o.from.includes(b.a)||o.from.includes(b.b));
    const add=bonds.find(b=>game.active.has(mate(o.id,b)));
    const cost=lost.length?' · 解除'+lost.map(b=>b.name).join('、'):'';
    return '<small class="route ready">'+o.from.map(id=>actives[id].name).join(' ＋ ')+(add?' · 激活'+add.name:' · 腾出一格')+cost+'</small>';
  }
  const bond=(swordArts[o.id]?swordPairs:bonds).find(b=>b.a===o.id||b.b===o.id);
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

export function bondFlare(g,link){
  g.bondBloom={link,start:g.time,x:g.player.x,y:g.player.y};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(const [id,col] of [[link.a,link.color],[link.b,link.accent]]){
    const slot=document.querySelector('.slot[data-skill="'+id+'"]');
    if(!slot)continue;
    slot.animate?.([{boxShadow:'0 0 0 2px '+col+',0 0 12px '+col,transform:reduced?'none':'translateY(-4px)'},
      {boxShadow:'0 0 0 1px '+col+'00',transform:'none'}],{duration:680,easing:'ease-out'});
  }
  return true;
}
