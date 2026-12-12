import {monsterTypes} from '../data/monsters.js';
import {bossHp,bossPower,waveHp} from './threat.js';

export const FAN_ANGLE=.29,WARD_RADIUS=137;
const names={gold:'金冠精英',red:'赤冠统领',guard:'护阵者',duelist:'决斗狂',fused:'双生契',iron:'铁魄',spirit:'灵魄'};
const twin=kind=>kind==='iron'||kind==='spirit';
const skin=(a,b)=>({armor:a/100,resist:b/100,state:''});

// 每个决斗狂使用独立序列，选牌预演只复制状态，不消耗实战的随机数。
export function rerollDuelist(e){
  let n=e.guardSeed;
  const draw=()=>{
    n^=n<<13;n^=n>>>17;n^=n<<5;
    return (n>>>0)%91;
  };
  const a=draw(),r=draw();
  e.guardSeed=n;
  e.eliteDefense=skin(a,r);
}

// 精英不会成为首领，不占用宝箱、韧性、分阶段及击杀进度。
export function makeElite(g,e,kind,ref=g.bosses[g.bossIndex]){
  const index=g.bossIndex+1,mode=monsterTypes[e.type].move.mode;
  const chief=kind==='red'||kind==='duelist',child=twin(kind);
  e.isElite=true;e.chief=chief;e.eliteKind=mode==='shot'?'volley':['slam','pulse'].includes(mode)?'heavy':'hunter';
  e.variant=kind;e.name=names[kind]+' · '+e.name;e.referenceBoss=ref;
  e.plates=e.plateCount=chief?4:2;
  e.hp=e.maxHp=bossHp(ref,index,g.round)/(chief||child?2:3);
  e.damage=bossPower(g.stage,ref,g.round)*(chief?.93:.80);
  e.xp*=chief?4:2;
  e.speed*=e.eliteKind==='hunter'?1.29:1.16;
  if(chief)e.speed*=1.12;
  e.drawSize*=chief?1.52:kind==='fused'?1.58:1.32;
  if(kind==='duelist'){
    e.guardSeed=(Math.floor(e.poseSeed*1e8)^0x719ed31)||1;
    rerollDuelist(e);
  }
  if(kind==='guard')g.warden=e;
  if(child)e.eliteDefense=kind==='iron'?skin(90,0):skin(0,90);
}

// 自然刷怪替换原有名额。两只分身独占本次遭遇，预警前留出作战时间。
export function reinforceWave(g,e){
  const intensity=Math.min(1,g.clock/300);
  e.hp=e.maxHp=waveHp(e.maxHp,g.clock);
  e.damage*=1.04+.055*intensity;
  const lead=g.nextBoss-g.clock;
  if(g.clock<(g.nextElite??25)||lead<14||g.bossIndex>=5||g.incoming||g.prize||
     g.world.duelWalls||g.palace||g.splitPending||!g.bosses[g.bossIndex])return;
  const live=g.targets.filter(o=>o.isElite&&!o.dead);
  if(live.length>=(g.clock<120?1:2)||live.some(o=>o.variant==='fused'||twin(o.variant)))return;
  let kind;
  if(!live.length&&g.clock>=(g.nextTwin??87)&&lead>=28){
    kind='fused';g.nextTwin=g.clock+112;
  }else if(g.clock>=(g.nextChief??45)&&lead>=20&&!live.some(o=>o.chief)){
    kind=g.redNext?'red':'duelist';g.redNext=!g.redNext;
    g.nextChief=g.clock+52-intensity*9;
  }else{
    kind=g.guardNext&&!live.some(o=>o.variant==='guard')?'guard':'gold';
    g.guardNext=kind==='gold';
  }
  makeElite(g,e,kind);
  g.nextElite=g.clock+21.5-5*intensity;
}

export function protects(g,e){
  const w=g.warden;
  return w&&!w.dead&&w.plates>0&&!e.isElite&&!e.boss&&
    (w.x-e.x)**2+(w.y-e.y)**2<=WARD_RADIUS**2;
}

// 等杀伤结算结束再拆分，防止同一爆炸遍历到刚生成的分身。
export function releaseTwin(g,e){
  if(e===g.warden)g.warden=null;
  if(e.variant==='fused'){
    g.splitPending={x:e.x,y:e.y,type:e.type,ref:e.referenceBoss,wait:.42};
    g.fx.push({kind:'ring',x:e.x,y:e.y,r:88,color:'#e0abff',life:.42,max:.42,art:'fxPrism',angle:0});
    return;
  }
  if(!twin(e.variant))return;
  const other=g.targets.find(o=>o!==e&&!o.dead&&twin(o.variant));
  if(!other)return;
  other.broken=true;other.eliteDefense=skin(0,0);
  g.fx.push({kind:'number',x:other.x,y:other.y-55,text:'断契 · 双抗归零',color:'#fff0aa',life:.88,max:.88});
}

export function stepTwins(g,dt){
  const t=g.splitPending;
  if(!t||(t.wait-=dt)>0)return;
  g.splitPending=null;
  if(g.world.duelWalls||g.palace||g.bossIndex>=5)return;
  const a=Math.atan2(t.y-g.player.y,t.x-g.player.x)+Math.PI/2;
  for(const side of [-1,1]){
    const e=g.spawn(t.type,t.x+Math.cos(a)*side*68,t.y+Math.sin(a)*side*68);
    makeElite(g,e,side<0?'iron':'spirit',t.ref);
    e.attackWait=side<0?.68:1.20;
  }
}

// 首领入场及过门只结算在场精英已损失血量对应的经验，不计击杀或回能。
export function retireElites(g){
  g.splitPending=null;g.warden=null;
  for(const e of g.targets||[]){
    if(e.isElite&&!e.dead&&e.hp>0&&!e.retired){
      e.retired=true;
      g.xp+=Math.floor(e.xp*Math.max(0,1-e.hp/e.maxHp));
    }
  }
}

// 护甲均分前半条血。单次破甲不溢出，真伤照常削甲，连招下一段可立即再打。
export function crackPlate(g,e,amount){
  const capacity=e.hp-e.maxHp*(.5+(e.plates-1)/(2*e.plateCount));
  if(amount<capacity)return amount;
  e.plates--;
  if(!g.previewDps&&g.fx.length<100){
    g.fx.push({kind:'ring',x:e.x,y:e.y,r:e.size*.76,color:e.chief?'#ff7459':'#ffcf6b',life:.34,max:.34,art:'fxDust',angle:0});
    g.hooks?.sound?.('crit',e);
  }
  return Math.max(0,capacity);
}
