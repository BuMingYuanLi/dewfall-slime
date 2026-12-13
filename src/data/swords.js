import {actives,passives,MAX_LEVEL,ACTIVE_SLOTS,PASSIVE_SLOTS} from './skills.js';

const art=(name,text)=>({name,text,school:'area'});
export const swordArts={
  citrus:art('斜月剑舞','近身左右斜斩，第三剑横扫，第六剑竖劈。'),
  bladeWave:art('飞月剑气','向前推出一道穿透剑气，沿途斩中多个敌人。'),
  bladeRing:art('回身轮斩','近身触发，向外横扫半径 200 的一圈敌人。'),
  bladeRain:art('落星剑雨','在目标所在区域连续落下三轮剑刃。'),
  bladeBreak:art('破阵重斩','蓄力斩向正面，对扇形区域内的敌人造成重击。'),
  bladeWeak:art('封锋','群体剑封，削弱敌方攻击力 3.5 秒。'),
  bladeDrain:art('夺势','窃取敌人攻击力强化自身 3 秒，增幅最多 35%。'),
  bladeEcho:art('追影剑','追斩残血目标，敌人生命低于一半时额外增伤 50%。')
};
export const swordTraits={
  swordForce:{name:'剑心',text:'每级提升 12% 剑术伤害。'},
  swordTempo:{name:'迅剑',text:'每级缩短 6% 剑术攻击间隔。'},
  swordRange:{name:'长锋',text:'每级扩大 7% 剑术攻击范围和射程。'},
  swordEdge:{name:'会心',text:'每级增加 7% 暴击率，暴击造成双倍伤害。'},
  swordBlood:{name:'饮露',text:'剑术命中回复生命，每级 0.6 点，每秒最多一次。'},
  swordGuard:{name:'守势',text:'每级降低 5% 受到的伤害。'},
  swordFocus:{name:'斩将',text:'每级提高 14% 对首领的剑术伤害。'},
  swordFlow:{name:'踏燕',text:'闪避后 1.5 秒内，每级加快 12% 剑术冷却。'}
};
export const swordPairs=[
  {a:'bladeWave',b:'bladeEcho',name:'月影双行',cooldown:5,text:'双招增伤 30%，剑气加宽，追影多斩一次。'},
  {a:'bladeRing',b:'bladeRain',name:'千锋归环',cooldown:6,text:'双招增伤 25%，轮斩与剑雨范围扩大 25%。'},
  {a:'bladeDrain',b:'bladeWeak',name:'封王夺势',cooldown:7,text:'双招增伤 30%，窃力与削弱延长 2 秒。'}
];
// 查名、提示和战报可共用索引，普通武器与专属剑术始终使用不同抽取池。
export const bySkill={...actives,...swordArts},byTrait={...passives,...swordTraits};
export function swordPool(active,passive,chest){
  const list=[];
  for(const [kind,held,defs,limit] of [['active',active,swordArts,ACTIVE_SLOTS],['passive',passive,swordTraits,PASSIVE_SLOTS]]){
    for(const id of Object.keys(defs)){
      const v=held.get(id),level=(v?.level??v)??0;
      if(level<MAX_LEVEL&&(level||(!chest&&held.size<limit)))list.push({kind,id,level:level+1});
    }
  }
  return list;
}
export function swordText(id,level){
  if(id==='bladeWeak')return '剑封周围目标，降低 '+(18+3*(level-1))+'% 攻击力，持续 3.5 秒。';
  if(id==='bladeDrain')return '窃取 '+(10+2*(level-1))+'% 敌方攻击力强化自身 3 秒，增幅上限 35%。';
  return swordArts[id].text+(level>1?' 本招基础伤害再提高 20%。':'');
}