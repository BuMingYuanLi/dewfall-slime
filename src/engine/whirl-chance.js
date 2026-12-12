import {whirlPercent} from '../data/whirl.js';

// 每局由世界种子初始化两个独立的随机流。选牌只复制这些整数，不消耗实战机会。
export function newWhirl(seed=0){
  return {normalSeed:(seed^0x85ebca6b)>>>0,royalSeed:(seed^0x243f6a88)>>>0,
    normalDebt:0,royalDebt:0,normalDry:0,royalDry:0,skip:false};
}

export function rollWhirl(state,level,royal){
  // 常态最短节奏为「刀 + 回旋、刀、刀 + 回旋」。王权绕过间隔，但回到常态不能紧接上次回旋。
  if(state.skip&&!royal){state.skip=false;return false;}
  const debt=royal?'royalDebt':'normalDebt',dry=royal?'royalDry':'normalDry';
  const seed=royal?'royalSeed':'normalSeed';
  const next=state[seed]=(Math.imul(state[seed],1664525)+1013904223)>>>0;
  // 200 格代表一次完整触发，半个百分点一格。余额 = 理论触发总数 - 实际次数。
  const add=whirlPercent(level,royal)*2;
  const chance=add+state[debt]*.5;
  const owed=state[debt]+=add;
  state[dry]+=add;
  // 早触发会降低短期机会，久未触发则提高。每条概率流误差均小于 1 次。
  // 未出期间累计到 1.30 次也强制补发，途中升级按每刀当时的概率加权。
  const proc=owed>=200||state[dry]>=260||(owed>0&&next/4294967296*200<chance);
  if(proc){state[debt]-=200;state[dry]=0;}
  state.skip=proc;
  return proc;
}
