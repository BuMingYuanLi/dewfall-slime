import {enemies} from '../data/stages.js';

// 首领和精英共用同一个取整位置和无尽轮次。下一位首领以实际抽到的次序为准。
const stamina=[1,1.22,1.52,1.92,2.36,1.78];
export function bossHp(type,index,round,arena=true){
  const scale=(1.6+index*.23)*(1.45+.05*Math.max(0,index-1))*(1+round*.6)*(1+Math.max(0,index-1)*.085);
  return 6*Math.round(enemies[type].hp*(scale*(arena?stamina[index]||1:1)));
}

// 保留不同首领间的差异。普通怪和首领使用相同的轮次增幅，首轮最高基础攻击 41。
export function bossPower(stage,type,round){
  const heavy=Math.max(...stage.mobs.map(id=>enemies[id].damage))*1.095;
  const power=.50*enemies[type].damage+1.30*heavy;
  return Math.min(41,power)*(1+round*.12);
}

export function waveHp(hp,clock){
  const t=Math.min(1,clock/300);
  const prior=Math.ceil(hp*(1.07+.19*t));
  return Math.ceil(prior*(1.55+1.31*t)+68*t);
}
