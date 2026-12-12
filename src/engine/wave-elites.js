import {monsterTypes} from '../data/monsters.js';

// 只在自然刷怪时替换原名额。计时不补发，首领、旅舍和召唤物独立。
export const FAN_ANGLE=.29;
export function reinforceWave(g,e){
  const intensity=Math.min(1,g.clock/300);
  e.hp=e.maxHp=Math.ceil(e.maxHp*(1.07+.19*intensity));
  e.damage*=1.04+.055*intensity;
  if(g.clock<(g.nextElite??25)||g.incoming||g.prize||g.world.duelWalls||g.palace)return;
  if(g.targets.filter(o=>o.isElite&&!o.dead).length>=(g.clock<120?1:2))return;
  const mode=monsterTypes[e.type].move.mode;
  // 统领占一个正常精英名额。两只统领不会同时在场，也不积攒补发。
  const chief=g.clock>=(g.nextChief??64)&&!g.targets.some(t=>t.chief&&!t.dead);
  e.isElite=true;e.chief=chief;e.name=(chief?'赤冠统领 · ':'金冠精英 · ')+e.name;
  e.plates=e.plateCount=chief?4:2;
  if(chief)g.nextChief=g.clock+64-12*intensity;
  e.eliteKind=mode==='shot'?'volley':['slam','pulse'].includes(mode)?'heavy':'hunter';
  const growth=100+Math.min(g.clock,440)*1.22;
  e.hp=e.maxHp=Math.ceil((e.hp*3.5+growth*(1+g.round*.44))*(e.eliteKind==='heavy'?1.18:1));
  if(chief)e.hp=e.maxHp=Math.ceil(e.hp*2.35);
  e.xp*=chief?4:2;e.damage*=1.19;
  e.speed*=e.eliteKind==='hunter'?1.29:1.16;
  if(chief)e.speed*=1.12;
  e.drawSize*=chief?1.52:1.32;
  g.nextElite=g.clock+24-7*intensity;
}

// 护甲均分前半条血。单次破甲不溢出，真伤照常削甲，连招下一段可立即再打。
export function crackPlate(g,e,amount){
  const capacity=e.hp-e.maxHp*(.5+(e.plates-1)/(2*e.plateCount));
  if(amount<capacity)return amount;
  e.plates--;
  if(!g.previewDps&&g.fx.length<100){
    g.fx.push({kind:'ring',x:e.x,y:e.y,r:e.size*.76,color:e.chief?'#ff7459':'#ffcf6b',life:.34,max:.34,art:'fxDust',angle:0});
    g.hooks?.sound?.('crit',e);
  }
  return Math.max(0,capacity);
}
