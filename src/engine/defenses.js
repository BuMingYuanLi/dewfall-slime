import { recipes } from '../data/skills.js';

// 每项先物抗、后法抗，单位为百分数。按实战材质与招式分组，借用同一模型的敌人可以有不同弱点。
const profiles=new Map();
const stats=(armor,resist,state='')=>Object.freeze({armor:armor/100,resist:resist/100,state});
const undefended=stats(0,0);
function register(group,boss=false){
  for(const [id,[a,r]] of Object.entries(group)){
    const base=stats(a,r);
    const profile={base};
    if(boss){
      // 起手只保护擅长的一侧，另一侧仍然适合抢攻。收招时双抗都留下约三成。
      const guard=bonus=>a>r?stats(a+bonus,r,'蓄力'):stats(a,r+bonus,'蓄力');
      profile.guard=guard(9);
      profile.special=guard(13);
      profile.open=stats(Math.round(a*.3),Math.round(r*.3),'破绽');
    }
    profiles.set(id,profile);
  }
}

register({
  // 菌盖、甲壳和硬皮：短距撕咬或尾刺。
  mushroom:[22,4],scorpion:[27,3],reefCrab:[30,4],frostHound:[26,6],groveBud:[23,7],
  // 岩壳、树皮、金属机身。轻型飞行哨机比重型石像更脆。
  golem:[32,3],sandstone:[33,4],moonRock:[34,5],reefGuard:[33,7],frostRock:[35,6],
  drone:[23,3],wreck:[32,4],forgeDrone:[25,2],forgeGolem:[35,5],groveBark:[31,6],
  // 灵体、幻象与能量聚合物，靠术法远射或近身放电。
  wisp:[2,27],mirage:[4,29],static:[3,32],moonJelly:[3,30],moonEye:[7,25],
  reefJelly:[4,31],frostWisp:[2,34],forgeSpark:[5,33],groveFae:[3,35]
});

register({
  // 岩铠、石雕、硬木与冰晶重甲，以跃击、裂地和震荡压制。
  hollow:[36,4],ancient:[35,9],sunWarden:[34,6],sphinx:[36,10],amethyst:[38,7],
  reefSpire:[34,9],frostGiant:[39,6],frostKing:[38,10],groveOak:[39,7],
  // 冲撞与扑击的兽类，钳甲比皮毛更耐斩击。
  bramble:[28,5],duneScorpion:[33,4],eclipse:[30,7],reefClaw:[35,5],
  frostWolf:[31,6],groveStag:[32,8],
  // 履带、链锤、装甲炮座和炉体。
  streetCrusher:[38,5],runner:[34,4],sentinel:[39,9],orbit:[29,7],
  forgeHammer:[40,5],forgeCart:[37,6],forgeWarden:[35,8],forgeCore:[40,10],
  // 菌群召唤、孢子、翅鳞幻术和海潮法术。
  scarlet:[6,30],dusk:[3,32],mirageKing:[5,33],luna:[4,36],reefRay:[6,29],
  frostMoth:[4,38],frostEye:[7,34],groveCap:[5,27],groveWing:[3,35],
  // 祭司、法术核心及持续发射能量波的浮眼与线圈。
  sandOracle:[6,36],selene:[9,39],reefOracle:[5,37],reefQueen:[8,40],groveHeart:[10,39],
  overseer:[8,28],coil:[7,35],forgeCoil:[8,38]
},true);

export function defenseOf(type,enemy){
  if(enemy?.eliteDefense)return enemy.eliteDefense;
  const profile=profiles.get(type);
  if(!profile)return undefended;
  const {base}=profile;
  if(!profile.guard||!enemy||enemy.dead||enemy.poise?.left>0||enemy.boss===false)return base;
  const special=enemy.maneuver;
  const action=special||enemy.action;
  if(!action||!(action.time>=0)||!Number.isFinite(action.wind))return base;
  const {time,wind,duration,recovery}=action;
  if(time<wind){
    // 跳跃绝招的 wind 是第一次落地，起跳后已脱离地面蓄力姿态。
    if(special&&special.motions?.some(m=>time>=m.start))return base;
    return special?profile.special:profile.guard;
  }
  // 与动作收势同步。绝招要等所有延迟段排完，不能在两段之间短暂露出破绽。
  const finish=wind+duration;
  if(time>=finish&&time<finish+recovery){
    if(special&&(time>=special.last+recovery||special.timers?.some(t=>!t.done)))return base;
    return profile.open;
  }
  return base;
}

// 弹体、连锁、溅射、灼烧与召唤伤害沿用武器来源。融合武器按配方第一件的主属性统一结算。
const physical=new Set([
  'needle','repeater','crescent','starbow','shard','thorn','scythe','petal',
  'mine','bloom','snare','moth','drake','finch','bomb','citrus','royalWhirl','bladeRing','bladeBreak','bladeEcho'
]);
for(const {from,to} of recipes)if(physical.has(from[0]))physical.add(to);

export function damageClass(id,game){
  // 以命中时刻为准。无来源的场地事件不属于角色攻击。
  if(id&&game?.setup?.hero==='yuzu'&&game.player?.trueUntil>game.time)return 'true';
  return physical.has(id)?'physical':'magic';
}
