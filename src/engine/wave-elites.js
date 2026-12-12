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
  e.isElite=true;e.name='精英 · '+e.name;e.plates=2;
  e.eliteKind=mode==='shot'?'volley':['slam','pulse'].includes(mode)?'heavy':'hunter';
  const growth=100+Math.min(g.clock,440)*1.22;
  e.hp=e.maxHp=Math.ceil((e.hp*3.5+growth*(1+g.round*.44))*(e.eliteKind==='heavy'?1.18:1));
  e.xp*=2;e.damage*=1.19;
  e.speed*=e.eliteKind==='hunter'?1.29:1.16;
  e.drawSize*=1.32;
  g.nextElite=g.clock+24-7*intensity;
}

// 两层甲各占总生命四分之一。单次破甲不溢出，真伤照常削甲，连招下一段可立即再打。
export function crackPlate(g,e,amount){
  const capacity=e.hp-e.maxHp*(e.plates===2?.75:.5);
  if(amount<capacity)return amount;
  e.plates--;
  if(!g.previewDps&&g.fx.length<100){
    g.fx.push({kind:'ring',x:e.x,y:e.y,r:e.size*.76,color:'#ffcf6b',life:.34,max:.34,art:'fxDust',angle:0});
    g.hooks?.sound?.('crit',e);
  }
  return Math.max(0,capacity);
}
