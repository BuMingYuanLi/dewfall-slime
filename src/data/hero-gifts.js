// 角色两项固有天赋，与营地成长和局内技能槽分开。
const recharge=Object.freeze({
  id:'recharge',name:'击杀回能',summary:'击杀使王权冷却减少 1 秒。',
  onKill(g){
    const p=g.player;
    if(p.swordReady>g.time)p.swordReady=Math.max(g.time,p.swordReady-1);
  }
});
const frenzy=Object.freeze({
  id:'frenzy',name:'狂刃',summary:'王权时普攻与剑术冷却减半，破韧量 +20%。',
  tempo:2,impact:1.2
});
const royal=Object.freeze([recharge,frenzy]);
const vacant=Object.freeze([null,null]);
export const giftsFor=hero=>hero==='yuzu'?royal:vacant;
