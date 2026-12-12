import {swordEntries} from './sword-relics.js';
import {blockedBy,moveBody} from './barriers.js';
import {burst,dist,hit} from './combat-core.js';

// 遗物以首领 ID 为键，所有次数、冷却和一次性效果只保存在当前 Run 中。
function heal(g,n){
  const p=g.player,amount=Math.min(n,p.maxHp-p.hp);
  if(amount<=0||p.hp<=0)return;
  p.hp+=amount;
  if(g.fx.length<100)g.fx.push({kind:'number',x:p.x,y:p.y-30,text:'+'+Math.ceil(amount),color:'#c6ffab',life:.65,max:.65});
}
function visible(g,target,r){
  return !target.dead&&dist(g.player,target)<=r&&!blockedBy(g.player,target,g.world.barriers);
}
function around(g,r){
  return g.targets.filter(e=>visible(g,e,r)&&!(e.arrival>0)&&!e.lift);
}
function strike(g,e,damage){
  // 独立伤害归入特性，不给武器虚增秒伤，也不触发武器暴击和连击。
  hit(g,e,damage,g.player,'trait');
}
function pulse(g,r,damage,art,color){
  const list=around(g,r);
  if(list.length)burst(g,g.player.x,g.player.y,r,color,.39,art);
  for(const e of list)strike(g,e,damage);
  return list;
}
function mark(g,e,seconds,bonus){
  if(!(e.markUntil>g.time)||e.markPower<=bonus){
    e.markPower=bonus;e.markUntil=Math.max(e.markUntil||0,g.time+seconds);
  }
}
function chill(e,seconds,power){
  e.slow=Math.max(e.slow||0,seconds);
  e.slowPower=Math.max(e.slowPower||0,power);
}
function freeze(g,e,seconds){
  if(e.boss){chill(e,seconds,.5);return;}
  e.freezeUntil=Math.max(e.freezeUntil||0,g.clock+seconds);
  e.monsterAction=null;e.attackWait=Math.max(e.attackWait,.35);e.moving=false;
}
function sweep(g,r){
  const before=g.shots.length;
  g.shots=g.shots.filter(s=>!s.hostile||!visible(g,s,r));
  return before-g.shots.length;
}
function hasten(g,seconds){
  for(const skill of g.active.values()){
    skill.wait=Math.max(0,skill.wait-seconds);
    if(skill.deployWait>0)skill.deployWait=Math.max(0,skill.deployWait-seconds);
  }
}
function every(n,fn){
  return (g,state,obj)=>{
    state.count=(state.count||0)+1;
    if(state.count%n===0)fn(g,state,obj);
  };
}
function cycle(seconds,fn){
  return (g,state,dt)=>{
    state.elapsed=(state.elapsed||0)+dt;
    if(state.elapsed+1e-9<seconds)return;
    state.elapsed=Math.max(0,state.elapsed-seconds);
    fn(g,state);
  };
}
function wind(g,n){g.player.tailwind=Math.max(g.player.tailwind||0,n);}
const gift=(name,text,effects)=>({name,text,...effects});
const entries={
  palace:gift('蚀星王印','每次升级获得 1 次重抽，并让所有武器冷却推进 1 秒。',{
    level:g=>{g.rerolls++;hasten(g,1);}
  }),
  // 回声森林
  scarlet:gift('绯菌孢囊','每击败 6 只小怪，回复 5 点生命并获得 4 点经验。',{
    kill:every(6,g=>{heal(g,5);g.xp+=4;})
  }),
  hollow:gift('古卫年轮','生命上限与当前生命立即增加 24，之后每升三级再增加 6，最多再加 30。',{
    gain:g=>{g.player.maxHp+=24;heal(g,24);},
    level:every(3,(g,s)=>{if(s.count<=15){g.player.maxHp+=6;heal(g,6);}})
  }),
  dusk:gift('暮蝶纱翼','闪避时消除周围 150 以内的敌弹。每消除一枚，推进所有武器冷却 0.15 秒，最多 0.9 秒。',{
    dash:g=>{const n=sweep(g,150);if(n){hasten(g,Math.min(6,n)*.15);burst(g,g.player.x,g.player.y,150,'#c0b4f7',.32,'fxWing');}}
  }),
  bramble:gift('反刺荆冠','受伤且存活时反击，对身边 160 以内的敌人造成 62 点伤害，定身小怪 1.4 秒。',{
    hurt:(g,s)=>{s.retort=true;},
    tick:(g,s)=>{if(s.retort){s.retort=false;for(const e of pulse(g,160,62,'fxLeaves','#a8cd7a'))if(!e.boss&&!e.dead)e.rootUntil=Math.max(e.rootUntil||0,g.clock+1.4);}}
  }),
  ancient:gift('长夜心芽','首次受到致命伤时恢复至 45% 生命，获得 2.5 秒无敌。每局一次。',{
    hurt:(g,s)=>{if(g.player.hp<=0&&!s.used){
      s.used=true;g.player.hp=g.player.maxHp*.45;g.player.invuln=Math.max(2.5,g.player.invuln);
      burst(g,g.player.x,g.player.y,90,'#a1ee83',.7,'fxBlossom');
      g.hooks.notice('长夜心芽','已消耗本局唯一一次复生。');
    }}
  }),
  // 赤沙荒原
  duneScorpion:gift('铜尾钩','闪避时刺击前方 175 范围内的敌人，造成 40 点伤害，令其受武器伤害提高 20%，持续 3 秒。',{
    dash:g=>{
      const p=g.player;
      for(const e of around(g,175)){
        if((e.x-p.x)*p.dx+(e.y-p.y)*p.dy<0)continue;
        mark(g,e,3,.2);strike(g,e,40);
      }
    }
  }),
  sunWarden:gift('烈日铭石','每 5 秒迸发日炎。生命过半时灼伤周围 220 内的敌人 65 点，否则恢复 7 点生命。',{
    tick:cycle(5,g=>g.player.hp>g.player.maxHp/2?pulse(g,220,65,'fxEmber','#efab64'):heal(g,7))
  }),
  mirageKing:gift('蜃影薄纱','每第二次闪避时，无敌时间至少为 0.8 秒。',{
    dash:every(2,g=>{g.player.invuln=Math.max(g.player.invuln,.8);})
  }),
  sandOracle:gift('沙漏残页','立即获得 2 次换牌，此后每升三级激活一次全图磁铁。',{
    gain:g=>{g.rerolls+=2;},level:every(3,g=>g.triggerItem('magnet'))
  }),
  sphinx:gift('狮首金印','对首领的武器伤害加成提高 30 个百分点，每场首领战首次击中你时立即刷新闪避。',{
    gain:g=>{g.buffs.bane+=.30;},
    hurt:g=>{const e=g.targets.find(v=>v.boss&&!v.dead);if(e&&!e.sealSpent){e.sealSpent=true;g.player.dashWait=0;}}
  }),
  // 沉寂之城
  overseer:gift('巡查目镜','每 3 秒标记 440 以内生命最高的敌人，使其受到的武器伤害提高 28%，持续 3 秒。',{
    tick:cycle(3,g=>{
      const e=around(g,440).sort((a,b)=>b.hp-a.hp)[0];
      if(e)mark(g,e,3,.28);
    })
  }),
  streetCrusher:gift('清障楔','每击败 5 只小怪，下一次闪避将震击 205 内的敌人，造成 105 点伤害。最多储存一次。',{
    kill:every(5,(g,s)=>{s.loaded=true;}),
    dash:(g,s)=>{if(s.loaded){s.loaded=false;pulse(g,205,105,'fxDust','#eace94');}}
  }),
  runner:gift('疾行履带','移速加成提高 12 个百分点。击败小怪使闪避剩余冷却减少 0.22 秒。',{
    gain:g=>{g.buffs.pace+=.12;},kill:g=>{g.player.dashWait=Math.max(0,g.player.dashWait-.22);}
  }),
  coil:gift('静电捕网','每 5 秒吸收 210 以内的敌弹，每枚回复 3 点生命，最多回复 15 点。',{
    tick:cycle(5,g=>{const n=sweep(g,210);if(n)heal(g,Math.min(15,3*n));})
  }),
  sentinel:gift('零号调度器','每 2.5 秒将剩余冷却最长的一件武器立即就绪，包括该武器的放置冷却。',{
    tick:cycle(2.5,g=>{
      let longest;
      for(const skill of g.active.values())if(!longest||skill.wait>longest.wait)longest=skill;
      if(longest){longest.wait=0;longest.deployWait=0;}
    })
  }),
  // 月球
  amethyst:gift('晶脊护片','受到伤害降低 8 个百分点。受击后无敌时间增加 0.32 秒。',{
    gain:g=>{g.buffs.armor-=.08;},hurt:g=>{g.player.invuln+=.32;}
  }),
  orbit:gift('轨道瞄具','每 2 秒打击距离 150 至 480 之间最远的敌人，造成 78 点伤害。',{
    tick:cycle(2,g=>{
      const p=g.player,e=around(g,480).sort((a,b)=>dist(p,b)-dist(p,a))[0];
      if(e&&dist(p,e)>=150){burst(g,e.x,e.y,32,'#98b7e3',.31,'fxPrism');strike(g,e,78);}
    })
  }),
  luna:gift('月蛾鳞粉','闪避时令周围 210 内的敌人减速 45%，持续 2 秒。命中至少两只时恢复 3 点生命。',{
    dash:g=>{const list=around(g,210);for(const e of list)chill(e,2,.45);if(list.length>=2)heal(g,3);}
  }),
  eclipse:gift('蚀狼獠牙','每 2.5 秒扑杀 280 内生命不足四成的最近敌人，造成 125 点伤害。若击败目标，恢复 8 点生命。',{
    tick:cycle(2.5,g=>{
      const e=around(g,280).filter(t=>t.hp<t.maxHp*.4).sort((a,b)=>dist(g.player,a)-dist(g.player,b))[0];
      if(e){strike(g,e,125);if(e.dead)heal(g,8);}
    })
  }),
  selene:gift('月海星冕','每 7 秒在 420 内生命最高的敌人处落星。落点 125 内造成 150 点伤害。',{
    tick:cycle(7,g=>{
      const core=around(g,420).sort((a,b)=>b.hp-a.hp)[0];if(!core)return;
      burst(g,core.x,core.y,125,'#cfb7ec',.49,'fxPrism');
      for(const e of around(g,545))if(dist(core,e)<=125&&!blockedBy(core,e,g.world.barriers))strike(g,e,150);
    })
  }),
  // 潮汐礁湾
  reefClaw:gift('绯潮双钳','每 2.4 秒夹击 180 内最近的两个敌人，各造成 52 点伤害。只有一个目标时造成 92 点。',{
    tick:cycle(2.4,g=>{
      const pair=around(g,180).sort((a,b)=>dist(g.player,a)-dist(g.player,b)).slice(0,2);
      for(const e of pair)strike(g,e,pair.length===1?92:52);
    })
  }),
  reefRay:gift('逐浪鳍','经验拾取半径增加 42。每击败 4 只小怪，额外扩大 168，持续 2 秒。',{
    gain:g=>{g.buffs.magnet+=.5;},
    kill:every(4,g=>{g.player.surge=Math.max(g.player.surge||0,2);})
  }),
  reefOracle:gift('回流螺壳','每 4 秒推出潮水，将 190 内未出招的小怪推离最多 70。每推动一个回复 2 点生命，上限 8 点。',{
    tick:cycle(4,g=>{
      let n=0;
      for(const e of around(g,190)){
        if(e.boss||e.monsterAction)continue;
        const angle=Math.atan2(e.y-g.player.y,e.x-g.player.x),x=e.x,y=e.y;
        moveBody(e,Math.cos(angle)*70,Math.sin(angle)*70,g.world.barriers,e.size*.18);
        if(Math.hypot(x-e.x,y-e.y)>1)n++;
      }
      if(n){heal(g,Math.min(8,n*2));burst(g,g.player.x,g.player.y,190,'#93e6ed',.43,'fxSplash');}
    })
  }),
  reefSpire:gift('潮狮珊瑚冠','每 3.5 秒照亮周围 310 内的飞行敌人和首领，造成 68 点伤害并减速 30%，持续 2 秒。',{
    tick:cycle(3.5,g=>{for(const e of around(g,310))if(e.float||e.boss){chill(e,2,.3);strike(g,e,68);}})
  }),
  reefQueen:gift('满潮王冠','每第三次闪避掀起巨浪，清除 260 内的敌弹并对范围内敌人造成 118 点伤害。',{
    dash:every(3,g=>{sweep(g,260);pulse(g,260,118,'fxWater','#8bd7cc');})
  }),
  // 霜镜冰原
  frostGiant:gift('冰脊壁垒','受伤后冰封 180 内的小怪 2 秒，范围内首领改为减速。',{
    hurt:g=>{for(const e of around(g,180))freeze(g,e,2);burst(g,g.player.x,g.player.y,180,'#a5d1ef',.34,'fxIceCrown');}
  }),
  frostWolf:gift('雪踪狼爪','每击败 7 只小怪刷新闪避，获得 3 秒疾风，移速提高且闪避冷却减半。',{
    kill:every(7,g=>{g.player.dashWait=0;wind(g,3);})
  }),
  frostMoth:gift('雪绒茧','每 3 秒冻结 360 内生命最高的小怪 1.5 秒，并使其受到的武器伤害提高 35%，持续 3 秒。',{
    tick:cycle(3,g=>{
      const e=around(g,360).filter(t=>!t.boss).sort((a,b)=>b.hp-a.hp)[0];
      if(e){freeze(g,e,1.5);mark(g,e,3,.35);}
    })
  }),
  frostEye:gift('极夜蝶晶','每隔 0.8 秒对 160 内的敌人施加 32% 减速，持续 1.2 秒。',{
    tick:cycle(.8,g=>{for(const e of around(g,160))chill(e,1.2,.32);})
  }),
  frostKing:gift('狮王霜颚','每 4 秒对 235 内的敌人造成 48 点伤害并减速 4.5 秒。已减速或冻结时伤害翻倍。',{
    tick:cycle(4,g=>{
      const list=around(g,235);
      if(list.length)burst(g,g.player.x,g.player.y,235,'#c6e3ee',.42,'fxIceCrown');
      for(const e of list){strike(g,e,e.slow>0||e.freezeUntil>g.clock?96:48);chill(e,4.5,.25);}
    })
  }),
  // 熔心锻场
  forgeHammer:gift('铸铁锤芯','每第二次闪避重击周围 135 内的敌人，造成 75 点伤害。对首领额外造成 75 点。',{
    dash:every(2,g=>{
      burst(g,g.player.x,g.player.y,135,'#f3bb86',.34,'fxImpact');
      for(const e of around(g,135))strike(g,e,e.boss?150:75);
    })
  }),
  forgeCart:gift('赤钢风箱','每击败 5 只小怪，获得 4 秒地火风箱效果，武器冷却速度提高 15%。',{
    kill:every(5,g=>{g.heatUntil=Math.max(g.heatUntil||0,g.clock+4);})
  }),
  forgeCoil:gift('电弧绕组','每 3 秒攻击 330 内最近的敌人。基础伤害 33，每件已装备武器再加 12 点。',{
    tick:cycle(3,g=>{
      const e=around(g,330).sort((a,b)=>dist(g.player,a)-dist(g.player,b))[0];
      if(e){burst(g,e.x,e.y,36,'#ffbd7c',.3,'fxArc');strike(g,e,33+12*g.active.size);}
    })
  }),
  forgeWarden:gift('锻炉扳手','升级时将所有武器立即就绪，并额外回复 9 点生命。',{
    level:g=>{hasten(g,Infinity);heal(g,9);}
  }),
  forgeCore:gift('熔心余火','受伤后若存活且生命低于四成，恢复 28 点生命并获得 6 秒风箱加速。冷却 18 秒。',{
    hurt:(g,s)=>{
      if(g.player.hp>=g.player.maxHp*.4||s.next>g.time)return;
      s.next=g.time+18;heal(g,28);g.heatUntil=Math.max(g.heatUntil||0,g.clock+6);
    }
  }),
  // 回春花谷
  groveCap:gift('伞下花粉','升级所需经验降低 10 个百分点。每击败 10 只小怪，获得 8 点额外经验。',{
    gain:g=>{g.buffs.wisdom-=.1;},kill:every(10,g=>{g.xp+=8;})
  }),
  groveStag:gift('翠角藤环','闪避时定身 188 内的地面小怪 1.8 秒。每缠住一个回复 1 点生命，最多 5 点。',{
    dash:g=>{
      let n=0;
      for(const e of around(g,188))if(!e.boss&&!e.float){e.rootUntil=Math.max(e.rootUntil||0,g.clock+1.8);n++;}
      heal(g,Math.min(5,n));
    }
  }),
  groveWing:gift('流芳蝶翅','每触发一次地形机关，恢复 6 点生命并获得 4 秒疾风。每第三次还会获得一次换牌。',{
    gain:(g,s)=>{s.fields=g.terrainUses||0;},
    tick:(g,s)=>{
      if(!(g.terrainUses>s.fields))return;
      s.fields=g.terrainUses;heal(g,6);wind(g,4);
      s.count=(s.count||0)+1;if(s.count%3===0)g.rerolls++;
    }
  }),
  groveOak:gift('古卫根须','每连续静止 2 秒，恢复 5 点生命并对 180 内的敌人造成 58 点伤害。',{
    tick:(g,s,dt)=>{
      if(g.player.moving){s.rest=0;return;}
      s.rest=(s.rest||0)+dt;
      if(s.rest>=2){s.rest-=2;heal(g,5);pulse(g,180,58,'fxLeaves','#aed583');}
    }
  }),
  groveHeart:gift('万花灵蕊','每 8 秒花开。恢复 12 点生命，对 225 内的敌人造成 90 点伤害，满血时改为 150 点。',{
    tick:cycle(8,g=>{
      const damage=g.player.hp>=g.player.maxHp?150:90;
      heal(g,12);pulse(g,225,damage,'fxBlossom','#ffbcda');
    })
  })
};

const swords=swordEntries({heal,around,mark,sweep,cycle,every,gift});
const swordUser=g=>g.setup?.hero==='yuzu';
export const swordRelics=Object.fromEntries(Object.entries(swords).map(([id,{name,text}])=>[id,{id,name,text,sword:true}]));
export const bossRelics=Object.fromEntries(Object.entries(entries).map(([id,{name,text}])=>[id,{id,name,text}]));
export function relicList(g){
  return Array.from(g.relics||[],id=>{
    const def=(swordUser(g)?swordRelics:bossRelics)[id];
    return id==='ancient'&&g.relicState.get(id)?.used?{...def,text:'复生已使用，本局不再触发。'}:def;
  });
}
export function grantRelic(g,id){
  const table=swordUser(g)?swords:entries;
  if(!Object.hasOwn(table,id))return null;
  g.relics??=new Set();
  g.relicState??=new Map();
  const duplicate=g.relics.has(id);
  if(duplicate){
    heal(g,18);g.rerolls++;
  }else{
    g.relics.add(id);
    const state={};
    g.relicState.set(id,state);
    table[id].gain?.(g,state);
  }
  return {...(swordUser(g)?swordRelics:bossRelics)[id],duplicate};
}
export function triggerRelics(g,event,value){
  if(!g.relics?.size||g.status!=='running')return;
  const table=swordUser(g)?swords:entries;
  // 复生单独处理，其他受击收益只在非致命伤时触发。
  if(g.player.hp<=0){
    if(event==='hurt'&&g.relics.has('ancient'))table.ancient.hurt(g,g.relicState.get('ancient'));
    return;
  }
  for(const id of g.relics)table[id][event]?.(g,g.relicState.get(id),value);
}
