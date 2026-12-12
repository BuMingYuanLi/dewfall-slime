import { recipes } from '../data/skills.js';

// 每行依次是物防和法抗百分数。石甲、机械偏物防，游魂、施法者偏法抗。
// 各地图都保留两种弱点，防御取自敌人本身，不随当前地图或借用的模型改变。
const rates={
  mushroom:[5,0],wisp:[0,11],golem:[13,2],
  scarlet:[6,12],hollow:[17,5],dusk:[5,15],bramble:[14,6],ancient:[17,9],
  scorpion:[9,2],mirage:[1,12],sandstone:[14,3],
  duneScorpion:[15,6],sunWarden:[8,14],mirageKing:[5,17],sandOracle:[7,16],sphinx:[10,18],
  drone:[8,1],static:[0,13],wreck:[14,4],
  overseer:[7,14],streetCrusher:[18,5],runner:[16,7],coil:[6,17],sentinel:[19,10],
  moonJelly:[1,12],moonEye:[3,9],moonRock:[15,2],
  amethyst:[17,8],orbit:[13,6],luna:[5,18],eclipse:[15,7],selene:[9,19],
  reefCrab:[12,2],reefJelly:[0,14],reefGuard:[14,5],
  reefClaw:[17,6],reefRay:[6,15],reefOracle:[7,17],reefSpire:[16,8],reefQueen:[10,19],
  frostHound:[10,3],frostWisp:[1,14],frostRock:[15,5],
  frostGiant:[18,7],frostWolf:[15,6],frostMoth:[5,19],frostEye:[8,17],frostKing:[18,10],
  forgeDrone:[10,0],forgeSpark:[2,15],forgeGolem:[15,4],
  forgeHammer:[19,6],forgeCart:[18,8],forgeCoil:[6,18],forgeWarden:[16,9],forgeCore:[20,11],
  groveBud:[3,8],groveFae:[1,15],groveBark:[14,3],
  groveCap:[7,15],groveStag:[16,6],groveWing:[5,18],groveOak:[19,7],groveHeart:[11,20]
};

const profiles=new Map(Object.entries(rates).map(([id,[a,r]])=>[id,Object.freeze({armor:a/100,resist:r/100})]));
const undefended=Object.freeze({armor:0,resist:0});
export function defenseOf(type){
  return profiles.get(type)||undefended;
}

// 弹体、连锁、溅射、灼烧与召唤伤害沿用武器来源。融合武器按配方第一件的主属性统一结算。
const physical=new Set([
  'needle','repeater','crescent','starbow','shard','thorn','scythe','petal',
  'mine','bloom','snare','moth','drake','finch','bomb','citrus','bladeRing','bladeBreak','bladeEcho'
]);
for(const {from,to} of recipes)if(physical.has(from[0]))physical.add(to);

export function damageClass(id,game){
  // 以命中时刻为准。无来源的场地事件不属于角色攻击。
  if(id&&game?.setup?.hero==='yuzu'&&game.player?.trueUntil>game.time)return 'true';
  return physical.has(id)?'physical':'magic';
}
