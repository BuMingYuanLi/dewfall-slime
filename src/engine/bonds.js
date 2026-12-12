import { closest } from './combat-core.js';
import { actives, schools } from '../data/skills.js';

// 一项技能只属于一组。先施放 a，再于同一步施放 b，只增强这两次额外施法。
// 先手召唤物若已击杀最后一怪，后手仍会在脚下布阵、埋雷或绽放花刃。
export const bonds=[
  {a:'bolt',b:'frost',name:'冰露穿心',cooldown:4,range:380,
    text:'霜铃减速延长 0.8 秒，水弹多穿透 2 次，对减速目标增伤 50%。',
    first:{pierce:2,vsSlow:1.5},second:{freeze:.8}},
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
    text:'陨火半径扩大 30%，喷涌范围扩大 25%，终场喷发伤害再翻倍。',
    first:{radius:1.25,eruption:2},second:{radius:1.3}},
  {a:'snare',b:'vortex',name:'风卷雪莲',cooldown:7,range:304,
    text:'风眼聚敌并减速 2.4 秒，雪莲半径扩大 35%，对减速目标增伤。',
    first:{radius:1.35},second:{freeze:2.4}},
  {a:'moth',b:'gong',name:'潮翼叠响',cooldown:5,range:122,
    text:'巡翼俯冲与鼓声夹击近敌，俯冲半径扩大 40%，鼓声回响伤害翻倍。',
    first:{radius:1.4},second:{echo:2}},
  {a:'drake',b:'ring',name:'龙芽绽放',cooldown:5,range:111,
    text:'苔光脉冲半径扩大 35%，幼龙俯冲半径扩大 50%，伤害提高 35%。',
    first:{radius:1.5,power:1.35},second:{radius:1.35}},
  {a:'crescent',b:'scythe',name:'双月回斩',cooldown:4,range:117,
    text:'弯刀双倍伤害门槛降低 15 个百分点，月镖回程伤害翻倍。',
    first:{returnScale:2},second:{threshold:.15}},
  {a:'needle',b:'silk',name:'寒丝引针',cooldown:5,range:310,
    text:'霜丝多跳 2 次，弩针命中减速目标时伤害提高 60%。',
    first:{vsSlow:1.6},second:{jumps:2}},
  {a:'owl',b:'beacon',name:'星灯守夜',cooldown:8,range:120,
    text:'夜枭每击多叠 1 层星光，灯台半径扩大 40%，对星光照过的目标增伤 60%，持续 3 秒。',
    first:{stars:1,lit:3},second:{radius:1.4,vsStar:1.6}},
  {a:'finch',b:'mine',name:'金翎引爆',cooldown:6,range:86,
    text:'山雀的增伤门槛提高到敌人生命低于 75%，地雷范围扩大 50%，对受伤目标增伤 50%。',
    first:{threshold:.25},second:{radius:1.5,vsWounded:1.5}},
  {a:'sprite',b:'petal',name:'灯花千瓣',cooldown:5,range:135,
    text:'灯芽溅射半径扩大 60%，花刃内圈扩大至整个外圈，圈内全部双击。',
    first:{radius:1.6},second:{fullBloom:true}},
  {a:'bloom',b:'chill',name:'霜火堡垒',cooldown:8,range:106,
    text:'寒霜环域减速延长 1.6 秒，炮台对减速目标增伤 50%。',
    first:{vsSlow:1.5},second:{freeze:1.6}},
  {a:'fox',b:'tuning',name:'狐火鸣雷',cooldown:5,range:205,
    text:'雷鸣多跳 2 次，狐火灼烧延长 2 秒。',
    first:{burn:2},second:{jumps:2}},
  {a:'repeater',b:'chime',name:'回音散射',cooldown:5,range:440,
    text:'回音多跳 1 次，苔籽多穿透 2 次，对 1.2 秒内被回音击中的敌人增伤 40%。',
    first:{pierce:2,vsChime:1.4},second:{jumps:1,chime:1.2}},
  // 两件融合武器独立组成新羁绊，不继承已消耗原料的联动。
  {a:'supernova',b:'winter',name:'霜天坠星',cooldown:7,range:310,
    text:'霜棱多跳 2 次，贯日星箭命中减速目标时增伤 35%。',
    first:{vsSlow:1.35},second:{jumps:2}},
  {a:'echo',b:'cocoon',name:'冰茧弦月',cooldown:8,range:304,
    text:'冰茧的雪莲半径扩大 30%，回旋月镖回程伤害提高 80%。',
    first:{returnScale:1.8},second:{radius:1.3}},
  {a:'relay',b:'rose',name:'雷塔蔷薇',cooldown:10,range:310,
    text:'花索标记延长 3 秒，信塔脉冲半径扩大 30%，覆盖更多标记目标。',
    first:{radius:1.3},second:{mark:3}},
  {a:'hail',b:'storm',name:'雷雨碎晶',cooldown:7,range:310,
    text:'晶弹多迸出 2 枚碎片，雷潮电弧多跳 2 次。',
    first:{fragments:2},second:{jumps:2}}
].map(bond=>{
  const {a,b}=bond;
  const color=id=>schools[actives[id].branches?.[0]||actives[id].school][2];
  const fusion=actives[a].school==='fusion';
  return {...bond,id:a+'-'+b,fusion,color:color(a),accent:color(a)===color(b)?schools.fusion[2]:color(b)};
});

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
    const target=closest(game.targets,p,bond.range,null,game.world.barriers);
    if(!target)continue;
    const {x,y}=target;
    // 召唤物本身也需有无遮挡的攻击路径，未起飞时不触发搭档。
    if(!cast(game,bond.a,bond.first))continue;
    ready.set(bond.a,now+bond.cooldown);
    game.bondWaitUntil=now+.4;
    cast(game,bond.b,bond.second);
    p.attack=.17;
    const shown=game.hooks?.bond?.(bond,{x,y});
    if(shown!==true&&game.fx.length<100)game.fx.push({kind:'number',text:bond.name,x:p.x,y:p.y-46,
      color:'#ffe9a1',life:.9,max:.9});
    break;
  }
}
