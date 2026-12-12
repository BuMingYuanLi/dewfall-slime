import {Run} from './run.js';
import {bossHp} from './threat.js';
import {beginDuel} from './duel.js';
import {grantRelic,bossRelics,swordRelics} from './boss-relics.js';
import {palaceRadius,spawnGuardian,throneName} from './expeditions.js';
import {stages,enemies} from '../data/stages.js';
import {ACTIVE_SLOTS,PASSIVE_SLOTS,MAX_LEVEL} from '../data/skills.js';

// 宫主与月球终章共用模型，路线用遭遇编号区分两场战斗。
export const route=Object.entries(stages).flatMap(([stageId,s])=>
  [...s.bosses,s.finalBoss].map(id=>({stageId,id,type:id,name:enemies[id].name}))
).concat({stageId:'moon',id:'palace',type:'selene',name:throneName});

export function fullBuild(g){
  return g.active.size===ACTIVE_SLOTS&&g.passive.size===PASSIVE_SLOTS&&
    [...g.active.values()].every(s=>s.level>=MAX_LEVEL)&&
    [...g.passive.values()].every(level=>level>=MAX_LEVEL);
}
export function canStart(g){
  return !!g&&!g.rush&&(g.endless?g.status==='paused'&&fullBuild(g):g.status==='finished'&&g.won);
}

function equip(g,source){
  g.level=source.level;
  g.passive=new Map(source.passive);
  g.active.clear();g.damageLog.weapons.clear();
  for(const [id,s] of source.active){
    g.active.set(id,{level:s.level,ultimate:!!s.ultimate,wait:.1});
    g.damageLog.equip(id,0);
  }
  // 重建独立的遗物计数器。永久加成已包含在原局的最大生命和被动属性中。
  for(const id of source.relics)grantRelic(g,id);
  g.buffs={...source.buffs};
  g.player.hp=g.player.maxHp=source.player.maxHp;
}

// 当原遗物依赖于清怪、升级、地形或已经持有时，给予一战限定的余响。
const echoes=[
  ['scarlet reefOracle groveCap groveStag','生命上限与当前生命增加 20 点。',g=>{g.player.maxHp+=20;g.player.hp+=20;}],
  ['dusk sandOracle reefRay frostWolf groveWing','闪避冷却缩短 0.25 秒。',g=>{g.buffs.dash-=.25;}],
  ['streetCrusher frostMoth','对首领的伤害加成提高 12 个百分点。',g=>{g.buffs.bane+=.12;}],
  ['coil forgeCart forgeWarden','攻击冷却推进速度提高 10 个百分点。',g=>{g.buffs.tempo+=.10;}],
  ['','受到伤害减少 6 个百分点。',g=>{g.buffs.armor-=.06;}]
];
export function trophy(source,id){
  const relic=(source.setup.hero==='yuzu'?swordRelics:bossRelics)[id];
  const effect=echoes.find(([ids])=>ids.split(' ').includes(id))||
    (source.relics.has(id)?echoes.at(-1):null);
  if(effect)return {name:relic.name+' · 余响',text:effect[1],apply:effect[2]};
  return {name:relic.name,text:relic.text,apply:g=>grantRelic(g,id)};
}

export class Gauntlet{
  constructor(source){
    if(!canStart(source))throw Error('首领连战尚未解锁');
    this.source=source;
    this.cleared=0;this.current=null;
  }
  get complete(){return this.cleared===route.length;}
  fight(hooks){
    if(!this.source||this.complete||this.current&&!['room','finished'].includes(this.current.status))return null;
    const i=this.cleared,encounter=route[i],palace=encounter.id==='palace';
    const {source}=this;
    this.current?.world.dispose();
    const g=new Run(stages[encounter.stageId],source.meta,{...source.hooks,...hooks},
      {...source.setup,endless:false,terrain:false,arena:palaceRadius});
    this.current=g;
    g.stageId=g.startStageId=encounter.stageId;
    equip(g,source);
    g.bossIndex=5;g.nextBoss=g.event.next=Infinity;g.bossCleared=i;
    g.rush={index:i,total:route.length,won:false};
    if(i>0){
      const gift=trophy(source,route[i-1].id);
      gift.apply(g);
      g.rush.gift=gift;
    }
    if(palace)g.palace={beat:4};
    else{beginDuel(g);g.duel.age=1;g.duel.standalone=true;}
    g.player.x=-94;g.player.dx=1;g.player.dy=0;
    const boss=g.rush.boss=palace?spawnGuardian(g):g.spawn(encounter.type,192,0,true);
    if(palace){
      // 王宫原先按角色等级放大，连战有固定次序，以最后一场的 1.25 倍为准。
      const last=route[i-1].type;
      boss.hp=boss.maxHp=6*Math.round(bossHp(last,5,0)*(1.12+.013*(i-1))*1.25/6);
    }else{
      // 全部以章节尾战为基准，按连战次序平滑增血，不再叠加无尽轮次。
      boss.hp=boss.maxHp=6*Math.round(boss.maxHp/6*(1.12+.013*i));
      boss.arrival=.95;boss.attackWait=.10;
    }
    return g;
  }
  clear(g){
    if(!this.source||g!==this.current||g.status!=='room'||!g.rush.won||
      g.rush.index!==this.cleared||!g.rush.boss.dead||g.player.hp<=0)return false;
    g.bossCleared=++this.cleared;
    return true;
  }
  release(){
    if(!this.complete)return null;
    const g=this.source;
    this.current?.world.dispose();this.current=null;this.source=null;
    return g;
  }
  abandon(){
    const source=this.source;
    if(!source||this.complete)return;
    this.current?.world.dispose();this.current=null;this.source=null;
    if(source.endless)source.finish(false);
    else source.world.dispose();
  }
}
