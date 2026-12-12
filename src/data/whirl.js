// 双月回旋是魔王兔额外的固有天赋。与两格角色天赋、剑术抽取池分开。
export const whirlTalent=Object.freeze({
  id:'royalWhirl',name:'双月回旋斩',school:'area',radius:140,royalRadius:182,
  summary:'普攻有概率追加两圈斩击。王权可连发。',
  text:'常态斩出两圈蓝色剑气，触发后下一次普攻不判定，第二次起恢复机会。王权下变为红色，半径增加 30%，每次普攻均可触发。每刀只判一次，未触发会累计保底。回旋斩、其他剑术与羁绊无法引发回旋。'
});
// 随本局角色等级成长，1 到 11 级每级增加 2.5 个百分点。
export function whirlPercent(level,royal){
  return (royal?45:10)+2.5*Math.min(10,Math.max(0,(level||1)-1));
}
