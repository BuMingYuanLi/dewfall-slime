import {hit} from './combat-core.js';

// 剑术版遗物与普通版只共用计时、视线、治疗等基础规则，事件表与状态分开选择。
export function swordEntries({heal,around,mark,sweep,cycle,every,gift}){
  function ready(g,seconds){
    const p=g.player,skill=g.active.get('citrus');
    p.swordWait=Math.max(0,(p.swordWait||0)-seconds);
    if(skill)skill.wait=Math.max(0,(skill.wait||0)-seconds);
  }
  function crown(g,seconds){
    const p=g.player;
    if(p.swordReady>g.time)p.swordReady=Math.max(g.time,p.swordReady-seconds);
  }
  function cut(g,r,amount,filter=null){
    const p=g.player;
    let count=0;
    for(const e of around(g,r)){
      if(filter&&!filter(e))continue;
      hit(g,e,amount,p,'citrus');
      count++;
    }
    if(count&&g.fx.length<110)g.fx.push({kind:'sword',weaponId:filter?'bladeRain':'bladeRing',
      x:p.x,y:p.y,r,angle:Math.atan2(p.dy||0,p.dx||0),life:.36,max:.36});
    return count;
  }
  // 同一剑式只在触刃后结算一次，后摇、溅射和额外剑风不推进计数。
  function swing(n,fn,kind){
    const next=every(n,fn);
    return (g,s)=>{
      const p=g.player;
      if(!p.swordPose||!p.swordSpent){s.seen=false;return;}
      if(s.seen)return;
      s.seen=true;
      if(kind===undefined||kind===p.swordPose.kind)next(g,s,p.swordPose);
    };
  }
  function awaken(fn){
    return (g,s)=>{
      const active=g.player.trueUntil>g.time;
      if(active&&!s.active)fn(g);
      s.active=active;
    };
  }
  return {
    palace:gift('御前剑玺','开启王权时恢复 15 点生命，斜月剑舞立即就绪。',{
      tick:awaken(g=>{heal(g,15);ready(g,Infinity);})
    }),
    // 回声森林
    scarlet:gift('绯伞剑穗','每击败 6 只小怪，回复 5 点生命，剑舞冷却推进 0.4 秒。',{
      kill:every(6,g=>{heal(g,5);ready(g,.4);})
    }),
    hollow:gift('年轮护手','生命上限与当前生命增加 20 点。每次升级再回复 3 点。',{
      gain:g=>{g.player.maxHp+=20;heal(g,20);},level:g=>heal(g,3)
    }),
    dusk:gift('暮蝶拨刃','闪避时斩落 150 内的敌弹。斩落至少一枚时立即刷新剑舞。',{
      dash:g=>{if(sweep(g,150))ready(g,Infinity);}
    }),
    bramble:gift('荆棘返刃','受伤且存活后，向周围 155 内的敌人回斩 58 点伤害。',{
      hurt:(g,s)=>{s.retort=true;},tick:(g,s)=>{if(s.retort){s.retort=false;cut(g,155,58);}}
    }),
    ancient:gift('不折剑心','首次受到致命伤时恢复至 40% 生命，获得 2 秒无敌，立即刷新王权冷却。',{
      hurt:(g,s)=>{
        if(g.player.hp>0||s.used)return;
        s.used=true;g.player.hp=g.player.maxHp*.4;g.player.invuln=Math.max(g.player.invuln||0,2);
        crown(g,Infinity);g.hooks?.notice?.('不折剑心','剑心已消耗，王权冷却已重置。');
      }
    }),
    // 赤沙荒原
    duneScorpion:gift('铜蝎突刺','闪避时向前刺击，造成 175 内前方敌人 42 点伤害。',{
      dash:g=>{const p=g.player;cut(g,175,42,e=>(e.x-p.x)*p.dx+(e.y-p.y)*p.dy>=0);}
    }),
    sunWarden:gift('日轮剑盘','每 5 秒回旋斩击 190 内的敌人，造成 62 点伤害。落空则推进王权冷却 1 秒。',{
      tick:cycle(5,g=>{if(!cut(g,190,62))crown(g,1);})
    }),
    mirageKing:gift('蜃影步谱','每第二次闪避无敌时间至少为 0.7 秒。',{
      dash:every(2,g=>{g.player.invuln=Math.max(g.player.invuln||0,.7);})
    }),
    sandOracle:gift('流沙剑刻','剑舞每出 4 剑，王权冷却推进 0.8 秒。',{tick:swing(4,g=>crown(g,.8))}),
    sphinx:gift('狮王剑章','对首领的伤害加成提高 20 个百分点。开启王权时刷新闪避。',{
      gain:g=>{g.buffs.bane+=.2;},tick:awaken(g=>{g.player.dashWait=0;})
    }),
    // 沉寂之城
    overseer:gift('识隙剑瞳','剑舞竖劈后，标记 185 内的敌人 2 秒，使其受到的武器伤害提高 22%。',{
      tick:swing(1,g=>{for(const e of around(g,185))mark(g,e,2,.22);},3)
    }),
    streetCrusher:gift('破阵重锷','每击败 5 只小怪，下一剑额外横扫 180 内的敌人，造成 86 点伤害。只存一次。',{
      kill:every(5,(g,s)=>{s.loaded=true;}),
      tick:swing(1,(g,s)=>{if(s.loaded){s.loaded=false;cut(g,180,86);}})
    }),
    runner:gift('追锋剑靴','移速加成提高 10 个百分点，剑舞每出 3 剑推进闪避冷却 0.3 秒。',{
      gain:g=>{g.buffs.pace+=.1;},tick:swing(3,g=>{g.player.dashWait=Math.max(0,g.player.dashWait-.3);})
    }),
    coil:gift('环刃护身','每 4 秒斩落 180 内的敌弹。每斩落一枚恢复 3 点生命，最多 12 点。',{
      tick:cycle(4,g=>heal(g,Math.min(12,3*sweep(g,180))))
    }),
    sentinel:gift('零式剑诀','每 2.5 秒立即刷新剑术栏剩余冷却最长的一招。',{
      tick:cycle(2.5,g=>{
        let top=null,longest=g.player.swordWait||0;
        for(const [id,skill] of g.active)if(id!=='citrus'&&skill.wait>longest){top=skill;longest=skill.wait;}
        if(top)top.wait=0;else ready(g,Infinity);
      })
    }),
    // 月球
    amethyst:gift('晶脊剑格','受伤减免提高 6 个百分点。受击后立即刷新剑舞。',{
      gain:g=>{g.buffs.armor-=.06;},hurt:g=>ready(g,Infinity)
    }),
    orbit:gift('环月飞刃','每 3 秒向 120 至 290 之间的敌人挥出剑风，造成 38 点伤害。',{
      tick:cycle(3,g=>cut(g,290,38,e=>Math.hypot(e.x-g.player.x,e.y-g.player.y)>=120))
    }),
    luna:gift('月蛾轻鞘','每第三次闪避回复 6 点生命，王权冷却推进 1 秒。',{
      dash:every(3,g=>{heal(g,6);crown(g,1);})
    }),
    eclipse:gift('食月斩诀','每 3 秒追斩 178 内生命低于四成的敌人，造成 74 点伤害。',{
      tick:cycle(3,g=>cut(g,178,74,e=>e.hp<e.maxHp*.4))
    }),
    selene:gift('弦月双锋','剑舞每出 3 剑，额外扫斩 210 内的敌人，造成 55 点伤害。',{
      tick:swing(3,g=>cut(g,210,55))
    }),
    // 潮汐礁湾
    reefClaw:gift('双钳交斩','每第二次闪避时交叉斩击 155 内的敌人，造成 68 点伤害。',{
      dash:every(2,g=>cut(g,155,68))
    }),
    reefRay:gift('逐浪剑步','每击败 4 只小怪刷新剑舞，获得 2 秒疾风，移速提升且闪避冷却减半。',{
      kill:every(4,g=>{ready(g,Infinity);g.player.tailwind=Math.max(g.player.tailwind||0,2);})
    }),
    reefOracle:gift('回澜守势','受伤后无敌时间延长 0.24 秒，闪避冷却推进 0.4 秒。',{
      hurt:g=>{g.player.invuln+=.24;g.player.dashWait=Math.max(0,g.player.dashWait-.4);}
    }),
    reefSpire:gift('挑空剑尖','每 3.5 秒上挑 240 内的飞行敌人与首领，造成 65 点伤害。',{
      tick:cycle(3.5,g=>cut(g,240,65,e=>e.float||e.boss))
    }),
    reefQueen:gift('潮后剑幕','每第三次闪避斩落 230 内敌弹，并对范围内的敌人造成 98 点伤害。',{
      dash:every(3,g=>{sweep(g,230);cut(g,230,98);})
    }),
    // 霜镜冰原
    frostGiant:gift('冰岭重鞘','生命上限与当前生命增加 18 点。静止时每 3 秒回复 4 点生命。',{
      gain:g=>{g.player.maxHp+=18;heal(g,18);},tick:cycle(3,g=>{if(!g.player.moving)heal(g,4);})
    }),
    frostWolf:gift('雪狼连步','每击败 7 只小怪刷新闪避，并推进王权冷却 1.5 秒。',{
      kill:every(7,g=>{g.player.dashWait=0;crown(g,1.5);})
    }),
    frostMoth:gift('白绒剑缨','剑舞每出 4 剑，斩落 145 内的敌弹。若成功则回复 6 点生命。',{
      tick:swing(4,g=>{if(sweep(g,145))heal(g,6);})
    }),
    frostEye:gift('极夜剑镜','剑舞横扫时向周围 165 内的敌人追加一击，造成 34 点伤害。',{
      tick:swing(1,g=>cut(g,165,34),2)
    }),
    frostKing:gift('霜王拔剑式','开启王权时拔剑横扫，斩落 290 内敌弹并造成 185 点伤害。',{
      tick:awaken(g=>{sweep(g,290);cut(g,290,185);})
    }),
    // 熔心锻场
    forgeHammer:gift('锻锤剑脊','剑舞竖劈后向 160 内的敌人追加重斩，造成 75 点伤害。',{
      tick:swing(1,g=>cut(g,160,75),3)
    }),
    forgeCart:gift('赤钢磨刃','剑术冷却速度提高 7 个百分点。每次升级刷新剑舞。',{
      gain:g=>{g.buffs.tempo+=.07;},level:g=>ready(g,Infinity)
    }),
    forgeCoil:gift('叠刃剑匣','每 3 秒斩击 175 内的敌人。基础伤害 26，每装备一门剑术再加 10。',{
      tick:cycle(3,g=>cut(g,175,26+10*g.active.size))
    }),
    forgeWarden:gift('百炼剑印','升级时恢复 9 点生命，所有主动剑术立即就绪。',{
      level:g=>{ready(g,Infinity);for(const skill of g.active.values())skill.wait=0;}
    }),
    forgeCore:gift('熔心不屈','受伤存活且生命不足四成时，恢复 25 点生命，刷新闪避。冷却 18 秒。',{
      hurt:(g,s)=>{
        if(g.player.hp>=g.player.maxHp*.4||s.next>g.time)return;
        s.next=g.time+18;heal(g,25);g.player.dashWait=0;
      }
    }),
    // 回春花谷
    groveCap:gift('花萼剑托','升级所需经验降低 8 个百分点。每次升级推进王权冷却 1 秒。',{
      gain:g=>{g.buffs.wisdom-=.08;},level:g=>crown(g,1)
    }),
    groveStag:gift('翠角踏剑','闪避时每有一个敌人在 170 内回复 2 点生命，最多回复 6 点。',{
      dash:g=>heal(g,Math.min(6,2*around(g,170).length))
    }),
    groveWing:gift('蝶翼剑饰','每次触发地形机关时恢复 6 点生命，刷新剑舞并推进王权冷却 2 秒。',{
      gain:(g,s)=>{s.fields=g.terrainUses||0;},
      tick:(g,s)=>{
        if(!(g.terrainUses>s.fields))return;
        s.fields=g.terrainUses;heal(g,6);ready(g,Infinity);crown(g,2);
      }
    }),
    groveOak:gift('扎根剑架','连续静止每满 2 秒，回复 4 点生命并斩击 170 内的敌人，造成 54 点伤害。',{
      tick:(g,s,dt)=>{
        if(g.player.moving){s.rest=0;return;}
        s.rest=(s.rest||0)+dt;
        if(s.rest>=2){s.rest-=2;heal(g,4);cut(g,170,54);}
      }
    }),
    groveHeart:gift('万花归剑','每 8 秒回复 12 点生命并斩击 220 内的敌人。原本满血时伤害从 90 提至 145。',{
      tick:cycle(8,g=>{const full=g.player.hp>=g.player.maxHp;heal(g,12);cut(g,220,full?145:90);})
    })
  };
}
