import { closest } from './combat-core.js';

// a 先发射、放置或起飞，b 在同一步结算。这样即使 b 击杀最后一怪，
// a 也已出手。仅为这两次额外施法传入增幅，不改装备栏和普通技能的冷却。
export const bonds=[
  {a:'bolt',b:'frost',name:'冰露穿心',cooldown:4,range:380,
    text:'霜铃冻缓敌群，水弹多穿透 2 次，对减速目标增伤 50%。',
    first:{pierce:2,vsSlow:1.5}},
  {a:'starbow',b:'thorn',name:'星藤猎场',cooldown:5,range:310,
    text:'花索标记延长 2 秒，星箭对标记目标额外增伤 40%。',
    first:{vsMark:1.4},second:{mark:2}},
  {a:'shard',b:'prism',name:'千棱折光',cooldown:5,range:310,
    text:'晶弹多迸出 2 枚碎片，棱镜雷弧多跳 1 次再引爆。',
    first:{fragments:2},second:{jumps:1}},
  {a:'obelisk',b:'spark',name:'月塔聚雷',cooldown:8,range:310,
    text:'月塔照射半径扩大 35%，萤电借塔势多跳 3 次。',
    first:{radius:1.35},second:{jumps:3}},
  {a:'spring',b:'comet',name:'熔泉喷涌',cooldown:8,range:290,
    text:'彗星落入泉眼，喷涌范围扩大 25%，终场喷发伤害再翻倍。',
    first:{radius:1.25,eruption:2}},
  {a:'snare',b:'vortex',name:'风卷雪莲',cooldown:7,range:304,
    text:'风眼将敌人卷入雪莲并减速 2.4 秒，触发雪莲的减速增伤。',
    second:{freeze:2.4}},
  {a:'moth',b:'gong',name:'潮翼叠响',cooldown:5,range:122,
    text:'巡翼俯冲与鼓声夹击近敌，俯冲半径扩大 40%，鼓声回响伤害翻倍。',
    first:{radius:1.4},second:{echo:2}},
  {a:'drake',b:'ring',name:'龙芽绽放',cooldown:5,range:111,
    text:'苔光脉冲催开龙翼花雨，幼龙俯冲半径扩大 50%，伤害提高 35%。',
    first:{radius:1.5,power:1.35}},
  {a:'crescent',b:'scythe',name:'双月回斩',cooldown:4,range:117,
    text:'弯刀横扫时掷出月镖，月镖回程伤害翻倍。',
    first:{returnScale:2}},
  {a:'needle',b:'silk',name:'寒丝引针',cooldown:5,range:310,
    text:'霜丝多跳 2 次，弩针命中减速目标时伤害提高 60%。',
    first:{vsSlow:1.6},second:{jumps:2}}
];

const equipped=(game,bond)=>game.active.has(bond.a)&&game.active.has(bond.b);

export function activeBonds(game){
  return bonds.filter(bond=>equipped(game,bond));
}

// 只记本局模拟时间。暂停冻结，跨图保留剩余时间；技能升级换对象不重置。
// 准备好后再按低频率找敌。多对同时就绪时错开发动，长帧也不补发积压招式。
export function stepBonds(game,cast){
  if(game.active.size<2||game.time+1e-8<(game.bondWaitUntil||0))return;
  const p=game.player,now=game.time;
  for(const bond of bonds){
    if(!equipped(game,bond))continue;
    const ready=game.bondReady??=new Map();
    if(now+1e-8<(ready.get(bond.a)||0))continue;
    ready.set(bond.a,now+.16);
    if(!closest(game.targets,p,bond.range,null,game.world.barriers))continue;
    // 召唤物本身也需有无遮挡的攻击路径，未起飞时不触发搭档。
    if(!cast(game,bond.a,bond.first))continue;
    ready.set(bond.a,now+bond.cooldown);
    game.bondWaitUntil=now+.4;
    cast(game,bond.b,bond.second);
    p.attack=.17;
    if(game.fx.length<100)game.fx.push({kind:'number',text:bond.name,x:p.x,y:p.y-46,
      color:'#ffe9a1',life:.9,max:.9});
    game.hooks?.bond?.(bond);
    break;
  }
}
