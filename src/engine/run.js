import {beginRoyalDraft,applyRoyalDraft} from './royal-draft.js';
import {reinforceWave,stepTwins,releaseTwin} from './wave-elites.js';
import {bossHp,bossPower} from './threat.js';
import {newWhirl} from './whirl-chance.js';
import {dropRoyalDew,stepRoyalDew} from './royal-dew.js';
import {enemyPower} from './sword-arts.js';
import {leaders} from './build-advice.js';
import {startSignature,stepSignature} from './boss-specials.js';
import {grantRelic,triggerRelics,bossRelics,swordRelics} from './boss-relics.js';
import {beginDuel,endDuel,stepDuel} from './duel.js';
import {visit,palaceStep,returnFromPalace} from './expeditions.js';
import {stepBounce} from './slime-motion.js';
import {intel,hazards,zone} from './encounters.js';
import { bonuses } from '../data/talents.js';
import { enemies, biomes } from '../data/stages.js';
import { shuffled, upgradesFor, levelPool, rollLevelOptions } from './progression.js';
import { World } from './world.js';
import { SIZE, cell, key } from './terrain.js';
import { blendAt } from './regions.js';
import { dist, hit, burst, stepSkills } from './combat.js';
import {resetFields,stepFields} from './fields.js';
import {travel,leaveFrost,stepFrontier} from './frontiers.js';
import { blockedBy, standOutside } from './barriers.js';
import {newPoise,stepPoise} from './poise.js';
import { startAttack,stepAttack,closeDistance } from './boss-combat.js';
import { monsterTypes } from '../data/monsters.js';
import { stepMonster, walkEnemy } from './monsters.js';
import { heroes, DEFAULT_HERO } from '../data/heroes.js';
import { actives } from '../data/skills.js';
import { DamageLog } from './damage.js';

const randomBetween=([from,to])=>from+Math.random()*(to-from);

const endlessDelay=round=>Math.max(48,76-round*3);
const recoverySeconds=24;

export class Run {
  constructor(stage,meta,hooks,setup){
    this.stage=stage;
    this.endless=!!setup?.endless;this.round=0;this.zones=[];this.incoming=null;
    this.nextBoss=stage.bossTimes[0];
    this.meta={...meta};this.buffs=bonuses(meta);
    this.hooks=hooks;
    this.world=new World(Math.floor(Math.random()*2147483647),stage,setup?.arena);
    this.terrainEnabled=setup?.terrain!==false;this.terrainUses=0;
    resetFields(this);
    this.bosses=[...shuffled(stage.bosses),stage.finalBoss];
    this.bossIndex=0;this.bossCleared=0;this.relics=new Set();this.prize=null;
    const heroId=Object.hasOwn(heroes,setup?.hero)?setup.hero:DEFAULT_HERO;
    const hero=heroes[heroId];
    const start=heroId==='yuzu'?'citrus':actives[setup?.weapon]?.school&&actives[setup.weapon].school!=='fusion'?setup.weapon:hero.weapon;
    this.setup={hero:heroId,weapon:start,endless:this.endless};
    this.active=new Map([[start,{level:1,wait:.1}]]);
    this.damageLog=new DamageLog(start);
    this.passive=new Map();
    this.rerolls=2+this.buffs.fate;
    this.traitCount=0;
    this.player={x:0,y:0,doll:heroId==='yuzu',art:hero.art,maxHp:(heroId==='ruby'?100:125)+this.buffs.vitality,invuln:0,dash:0,dashWait:0,dx:0,dy:1,flip:false,attack:0,hurt:0};
    this.player.hp=this.player.maxHp;
    if(hero.signature)this.player.whirl=newWhirl(this.world.seed);
    this.targets=[];this.shots=[];this.traps=[];this.sentries=[];this.dives=[];this.fx=[];this.specials=[];this.modal=[];
    this.time=0;this.clock=0;this.spawnWait=.55;this.level=1;this.xp=0;this.kills=0;this.seeds=0;
    this.status='running';this.phase=stage.phases[0];this.bio=stage.regions[0];
    this.camera={x:0,y:0};
    this.event={next:randomBetween(stage.event.first),end:0,active:false,warned:false,intensity:0};
  }

  get threshold(){return Math.ceil((9+this.level*4)*(1-(this.passive.get('study')||0)*.04)*(1+this.buffs.wisdom));}

  spawn(type,x,y,boss=false){
    const def=enemies[type];
    const hp=boss?bossHp(type,this.bossIndex,this.round,!!this.world.duelWalls):
      Math.round(def.hp*this.phase.hp*(1+this.round*.44));
    const enemy={...def,type,x,y,hp,maxHp:hp,boss,hurt:0,age:0,gait:0,turn:0,poseSeed:Math.random()*7,
      attackWait:(boss?2.2:.36)+Math.random()*.8,action:null,monsterAction:null,tactic:0,flip:false,
      drawSize:boss?def.size*(type===this.stage.finalBoss?2.32:2.12):def.size};
    if(boss){
      enemy.poise=newPoise();
      if(this.bossIndex>0&&this.world.duelWalls){
        enemy.pressure=Math.min(5,this.bossIndex);
        enemy.speed*=1.08+.022*enemy.pressure;
      }
    }
    if(boss)enemy.damage=bossPower(this.stage,type,this.round);
    else if(this.round)enemy.damage*=1+this.round*.12;
    standOutside(enemy,this.world.barriers,def.size*.18);
    this.targets.push(enemy);
    return enemy;
  }

  kill(target){
    if(target.isElite)releaseTwin(this,target);
    this.kills++;
    for(const gift of heroes[this.setup.hero].talents)gift?.onKill?.(this);
    this.hooks.sound(target.boss?'clear':'pop',target);
    burst(this,target.x,target.y,target.size*.68,target.boss?'#ffe5a1':'#7ccda1',.65,target.boss?'fxDust':'fxLeaves');
    const fade=target.boss?.62:target.float?.50:.42;
    this.fx.push({kind:'corpse',target:{...target,maneuver:null,action:null,monsterAction:null},x:target.x,y:target.y,life:fade,max:fade});
    if(this.rush&&target===this.rush.boss){
      this.rush.won=true;
      return;
    }
    if(target.guardian){this.palace.won=true;this.latestRelic=grantRelic(this,'palace');return;}
    if(target.boss){
      endDuel(this);
      this.seeds+=12;
      this.bossCleared++;
      if(this.setup.hero==='blossom')this.player.hp=Math.min(this.player.maxHp,this.player.hp+20);
      this.prize={bossId:target.type,x:target.x,y:target.y,kind:'chest',expires:this.clock+12,final:target.type===this.stage.finalBoss};
      this.world.addPickup(this.prize);
      this.hooks.notice('击败 '+target.name+' · '+((this.setup.hero==='yuzu'?swordRelics:bossRelics)[target.type]?.name||'首领宝箱'),this.endless?'遗物与随机强化，12 秒后自动领取。':'靠近金箱，领取专属遗物和随机强化。');
      return;
    }
    if(!dropRoyalDew(this,target)){
      if(this.magnetTime>0)this.xp+=target.xp;
      else this.world.addPickup({x:target.x,y:target.y,kind:'xp',value:target.xp});
    }
    if(this.kills%9===0) this.seeds++;
    triggerRelics(this,'kill',target);
    // 角色特性只改变本局状态。林种奖励由通用击杀规则、首领与通关结算决定。
    if(this.setup.hero==='moss'&&++this.traitCount%12===0){
      const p=this.player,heal=Math.min(4,p.maxHp-p.hp);
      if(heal>0&&p.hp>0){
        p.hp+=heal;
        this.fx.push({kind:'number',x:p.x,y:p.y-30,text:'+'+Math.round(heal),color:'#adff90',life:.72,max:.72});
      }
    }
  }

  hurt(amount,kind='physical'){
    const p=this.player;
    if(this.rush?.won || p.invuln>0 || this.status!=='running') return;
    if(this.passive.has('ward')&&!(p.wardWait>0)){
      this.hooks.sound('ward');p.wardWait=18-this.passive.get('ward')*2;
      p.invuln=.72;
      burst(this,p.x,p.y,59,'#ffe895',.44,'fxSigil');
      return;
    }
    // 护符与无敌先判定，只有实际承伤才会消耗晶壳。
    if(p.shell){
      p.shell=false;amount*=.5;
      burst(this,p.x,p.y,53,'#ffb09c',.4,'fxPrism');
    }
    p.lastDamageClass=kind;
    p.hp=Math.max(0,p.hp-amount*(1-(this.passive.get('bark')||0)*.06-(this.passive.get('swordGuard')||0)*.05)*(1+this.buffs.armor));
    p.invuln=.72+(this.passive.get('reserve')||0)*.085;p.hurt=.27;
    burst(this,p.x,p.y,35,'#fc9c88',.27,'fxEmber');
    if(this.setup.hero==='lilac'){
      burst(this,p.x,p.y,124,'#e0b3ff',.67,'fxStormRibbon');
      for(const e of this.targets){
        if(e.dead||dist(e,p)>124||blockedBy(p,e,this.world.barriers))continue;
        e.slow=Math.max(e.slow||0,2);e.slowPower=Math.max(e.slowPower||0,.35);
      }
    }
    triggerRelics(this,'hurt');
    this.hooks.sound('hurt');
    if(p.hp<=0) this.finish(false);
  }

  finish(won){
    if(this.status==='finished') return;
    this.status='finished';this.won=won;
    const base=this.seeds+(won?30:0);
    this.seedBonus=Math.floor(base*this.buffs.harvest);
    this.hooks.finish(won,this,base+this.seedBonus);
  }

  offer(){
    if(this.status!=='running'||!applyRoyalDraft(this)||!this.modal.length)return;
    const entry=this.modal.shift(),kind=entry.kind||entry;
    if(kind==='win'){this.finish(true);return;}
    if(kind==='portal'){
      this.status='portal';this.hooks.portal?.(this.portal);return;
    }
    this.relic=kind==='relic';
    const chest=kind==='chest';
    const pool=chest?upgradesFor(this.active,this.passive,true):levelPool(this.active,this.passive,this.setup.hero);
    if(!pool.length && !chest){
      this.player.hp=Math.min(this.player.maxHp,this.player.hp+20);
      this.offer();
      return;
    }
    const cards=chest?shuffled(pool):rollLevelOptions(pool,Math.random,this.active,leaders(this));
    // 以升级瞬间为准，队列在王权结束后仍逐张完成。其他奖励不走自动选择。
    const royal=entry.royal??(this.player.trueUntil>this.time);
    if(kind==='level'&&this.setup.hero==='yuzu'&&royal&&beginRoyalDraft(this,cards,entry.level||this.level)){
      this.canReroll=false;
      if(this.royalPick.card)this.offer();
      return;
    }
    this.status='choice';
    this.rewardMode=chest;
    this.cards=cards;
    this.canReroll=!chest&&pool.length>this.cards.length&&this.rerolls>0;
    this.hooks.choice(chest,this.cards);
  }

  reroll(index){
    if(this.status!=='choice'||this.rewardMode||!this.canReroll||!Number.isInteger(index)||!this.cards[index])return;
    const pool=levelPool(this.active,this.passive,this.setup.hero);
    const unseen=pool.filter(o=>!this.cards.some(c=>c.kind===o.kind&&c.id===o.id));
    if(!unseen.length)return;
    this.rerolls--;
    // 只替换指定卡槽，其余选择和顺序保持不变。
    const [next]=rollLevelOptions(unseen,Math.random,this.active,leaders(this));
    this.cards=this.cards.map((card,i)=>i===index?next:card);
    this.canReroll=this.rerolls>0&&pool.length>this.cards.length;
    this.hooks.choice(false,this.cards,index);
  }

  choose(option){
    if(this.status!=='choice') return;
    if(option&&!upgradesFor(this.active,this.passive,this.rewardMode).some(eligible=>
      eligible.kind===option.kind&&eligible.id===option.id&&eligible.level===option.level))return;
    this.applyUpgrade(option);
    this.cards=null;this.canReroll=false;
    this.status='running';
    this.offer();
  }

  applyUpgrade(option){
    if(option?.kind==='fusion'){
      for(const id of option.from){
        this.damageLog.retire(id,this.time);
        this.active.delete(id);
      }
      this.sentries=this.sentries.filter(sentry=>!option.from.includes(sentry.id));
      this.active.set(option.id,{level:option.level,wait:0,ultimate:true});
    }
    if(option?.kind==='active') this.active.set(option.id,{level:option.level,wait:0,ultimate:false});
    if(option?.kind==='active'||option?.kind==='fusion')this.damageLog.equip(option.id,this.time);
    if(option?.kind==='ultimate') this.active.get(option.id).ultimate=true;
    if(option?.kind==='passive'){
      this.passive.set(option.id,option.level);
      if(option.id==='heart'){this.player.maxHp+=22;this.player.hp+=22;}
    }
  }

  pressDash(input){
    const p=this.player;
    if(p.dashWait>0) return;
    leaveFrost(this);
    // 轻推后松手也按上次朝向完整闪避，避免模拟摇杆的幅度缩短闪避距离。
    const axis=input.x||input.y?input:{x:p.dx,y:p.dy};
    const len=Math.hypot(axis.x,axis.y)||1;
    p.dx=axis.x/len;p.dy=axis.y/len;
    p.dash=.21;p.dashWait=p.dashDuration=(1.9+this.buffs.dash-(this.passive.get('quickstep')||0)*.13)*(p.tailwind?.5:1);p.invuln=Math.max(p.invuln,.25);
    if(this.passive.has('rush')||this.passive.has('swordFlow'))p.rush=1.5;
    if(this.setup.hero==='pearl')p.surge=1;
    if(this.setup.hero==='zest')p.fizz=.9;
    burst(this,p.x,p.y,41,'#81dafe',.33);
    if(this.setup.hero==='blue'&&++this.traitCount%3===0){
      this.fx.push({kind:'tide',x:p.x,y:p.y,angle:Math.atan2(p.dy,p.dx),r:105,life:.60,max:.60});
      for(const e of this.targets)if(!e.dead&&dist(e,p)<105&&!blockedBy(p,e,this.world.barriers))hit(this,e,24,p,'trait');
    }
    triggerRelics(this,'dash');
    this.hooks.sound('dash');
  }

  stepPlayer(dt,input){
    const p=this.player;
    for(const timer of ['invuln','dash','dashWait','attack','hurt','wardWait','rush','tailwind']) p[timer]=Math.max(0,(p[timer]||0)-dt);
    if(input.dash) this.pressDash(input);
    p.moving=!!(input.x||input.y||p.dash);
    if(!p.dash && p.moving){p.dx=input.x;p.dy=input.y;}
    if(Math.abs(p.dx)>.1) p.flip=p.dx<0;
    const wind=this.stage.event.kind==='sand'&&this.setup.hero!=='gale'&&!p.dash?this.event.intensity:0;
    const slow=this.bio==='marsh'&&this.setup.hero!=='gale'&&!p.dash?.67:1;
    const drift=wind*86,angle=this.event.angle||0;
    const speed=(p.tailwind?1.25:1)*slow*(1-wind*.26)*(1+this.buffs.pace+(this.passive.get('haste')||0)*.08)*(p.dash?560:218);
    const px=p.x,py=p.y;
    travel(this,dt,(p.dash?p.dx:input.x)*speed+drift*Math.cos(angle),(p.dash?p.dy:input.y)*speed+drift*Math.sin(angle));
    if(this.setup.hero==='quartz'&&!p.shell){
      p.crystalCharge=p.moving||p.x!==px||p.y!==py?0:(p.crystalCharge||0)+dt;
      if(p.crystalCharge>=1.5){
        p.crystalCharge=0;p.shell=true;
        burst(this,p.x,p.y,36,'#ffb09c',.33,'fxSigil');
      }
    }
    stepBounce(this,dt,Math.hypot(p.x-px,p.y-py));
    const follow=1-Math.exp(-dt*9);
    this.camera.x+=(p.x-this.camera.x)*follow;
    this.camera.y+=(p.y-this.camera.y)*follow;
  }

  stepDirector(dt,spawnRadius){
    const p=this.player;
    this.phase=this.stage.phases.findLast(phase=>this.clock>=phase.at) || this.stage.phases[0];
    // 用战斗时钟控制入场，停表期间不会跳过情报。
    if(!this.incoming&&this.bossIndex<5&&this.clock>=this.nextBoss&&!this.prize&&!this.targets.some(e=>e.boss&&!e.dead)){
      this.incoming={id:this.bosses[this.bossIndex],age:0};
      this.hooks.sound('alert');
    }
    if(this.incoming&&(this.incoming.age+=dt)>=4.6){
      const id=this.incoming.id;this.incoming=null;this.bossIndex++;
      this.nextBoss=this.stage.bossTimes[this.bossIndex]??Infinity;
      if(this.endless)this.nextBoss=this.clock+endlessDelay(this.round);
      beginDuel(this);
      const a=(Math.random()<.5?0:Math.PI)+(Math.random()-.5)*.65;
      const boss=this.spawn(id,p.x+Math.cos(a)*320,p.y+Math.sin(a)*320,true);
      boss.arrival=1.05;
      boss.attackWait=.10;
      burst(this,boss.x,boss.y,boss.drawSize*.78,'#ffca81',1.2,'fxDust',a);
      burst(this,boss.x,boss.y,boss.drawSize*.73,'#ffca81',.85,'fxImpact');
      this.hooks.sound('boss');
    }
    if(this.incoming||this.world.duelWalls)return;
    this.spawnWait-=dt;
    if(this.spawnWait>0) return;
    this.spawnWait=this.phase.interval/Math.min(1.9,1+this.round*.12);
    const [min,max]=this.phase.counts;
    const count=Math.min(min+Math.floor(Math.random()*(max-min+1)),this.phase.cap-this.targets.length);
    const weights=this.phase.weights;
    for(let i=0;i<count;i++){
      const a=Math.random()*Math.PI*2, r=spawnRadius*(.84+Math.random()*.22);
      const draw=Math.random()*(weights[0]+weights[1]+weights[2]);
      const mob=this.spawn(this.stage.mobs[draw<weights[0]?0:draw<weights[0]+weights[1]?1:2],
        p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);
      reinforceWave(this,mob);
    }
  }

  stepEnemies(dt){
    if(this.splitPending)stepTwins(this,dt);
    const p=this.player;
    // 只观察已走过的路。闪避、跨区和传送不贡献速度，不读取玩家按键。
    const dxSample=p.x-(p.seenX??p.x),dySample=p.y-(p.seenY??p.y);
    const moved=Math.hypot(dxSample,dySample);
    const factor=!dt||p.dash||moved>dt*360?0:Math.min(1/dt,220/(moved||1));
    const blend=factor?Math.min(1,dt*9):1;
    p.vxSample=(p.vxSample||0)*(1-blend)+dxSample*factor*blend;
    p.vySample=(p.vySample||0)*(1-blend)+dySample*factor*blend;
    p.seenX=p.x;p.seenY=p.y;
    const barriers=this.world.barriers;
    this.minionShots=this.shots.reduce((sum,shot)=>sum+Number(!!shot.minion),0);
    for(const e of this.targets){
      if(e.dead) continue;
      const dx=p.x-e.x,dy=p.y-e.y,gap=Math.hypot(dx,dy)||1;
      e.age+=dt;e.hurt=Math.max(0,e.hurt-dt);e.turn=Math.max(0,e.turn-dt);
      e.slow=Math.max(0,(e.slow||0)-dt);
      if(!e.slow)e.slowPower=0;
      const speed=e.speed*(e.boss?(e.enraged?1.24:1):this.phase.speed)*(1-(e.slowPower||0)*(e.boss?.55:1));
      const radius=e.size*.18;
      if(!e.boss){
        if(gap>1800){
          e.dead=true;
          if(e.variant==='iron'||e.variant==='spirit')releaseTwin(this,e);
          if(this.warden===e)this.warden=null;
        }
        else if(monsterTypes[e.type])stepMonster(this,e,dt,barriers,radius,speed,gap);
        continue;
      }
      if(stepPoise(e,dt)){
        // 完整保留三秒反击窗口。复起后先放有预警的本体招式，再按原有招式表轮转。
        if(!e.poise.left&&e.pressure){
          e.attackWait=.12;
          if(e.enraged||e.pressure>=3||e.specialCount===1)e.nextSignature=0;
        }
        continue;
      }
      if(e.arrival>0){
        e.arrival=Math.max(0,e.arrival-dt);
        continue;
      }
      if(!e.enraged&&e.hp<=e.maxHp*.5){
        // 保留正在进行的落地或冲刺，避免转阶段时瞬移、取消已读出的预警。
        this.hooks.sound('rage');e.enraged=true;e.awakenedAt=e.age;e.tactic=0;e.nextSignature=0;
        e.phasePending=!!this.world.duelWalls&&!e.guardian;
        if(!e.action&&!e.maneuver)e.attackWait=Math.min(e.attackWait,.14);
        const spec=intel(e.type);
        this.hooks.notice(e.name+' · 二阶段',spec.second);
        burst(this,e.x,e.y,e.size,spec.color,.55,'fxImpact');
      }
      if(e.maneuver){stepSignature(this,e,dt);continue;}
      if(e.action){
        stepAttack(this,e,dt);
      }else{
        if(Math.abs(dx)>5&&e.flip!==(dx<0)){e.turn=.22;e.flip=dx<0;}
        const arena=!!this.world.duelWalls&&!e.guardian;
        if(arena&&gap<268&&e.attackWait>.04){
          // 近身时绕侧面寻找下次进攻位置，离得过近的远程首领会退一步。
          const cross=(dx*p.vySample-dy*p.vxSample)/gap;
          const side=Math.abs(cross)>55?Math.sign(cross):e.tactic%2?1:-1,back=gap<130&&['fan','nova'].includes(e.pattern)?-.58:.3;
          walkEnemy(e,{x:e.x+dx*back-side*dy,y:e.y+dy*back+side*dx},barriers,radius,speed,dt);
        }else if(gap>16)walkEnemy(e,p,barriers,radius,speed*(arena&&gap>326?1.72:1),dt);
        else e.moving=false;
        if((e.attackWait-=dt)<=0&&(gap<450||arena)&&!blockedBy(e,p,barriers)){
          if((e.phasePending||e.tactic>=(e.nextSignature??0))&&startSignature(this,e))continue;
          if(arena&&gap>=450)closeDistance(this,e);
          else startAttack(this,e);
        }
      }
      if(!e.lift&&dist(e,p)<e.size*.23+12&&!blockedBy(e,p,barriers)) this.hurt(enemyPower(this,e));
    }
  }

  stepEvent(dt){
    const event=this.event, config=this.stage.event;
    if(event.active&&config.kind==='meteor'&&this.clock>=(event.impact||0)){
      this.hooks.sound('meteor');event.impact=this.clock+1.36;
      zone(this,this.player.x,this.player.y,66,1.14,'#cf94ff','meteor',16);
    }
    if(event.active){
      if(this.clock>=event.end){
        this.event={active:false,next:this.clock+randomBetween(config.repeat),warned:false,
          intensity:Math.max(0,event.intensity-dt*.8),angle:event.angle,end:0};
        return;
      }
    }else if(this.clock>=event.next){
      event.active=true;event.angle=Math.random()*Math.PI*2;
      event.end=this.clock+randomBetween(config.duration);
      this.hooks.notice(config.name,config.description);
      if(config.kind==='patrol'){
        const p=this.player;
        for(let i=0;i<5;i++){
          const angle=.6+i*Math.PI*2/5;
          this.spawn(this.stage.mobs[0],p.x+Math.cos(angle)*240,p.y+Math.sin(angle)*240);
        }
      }
    }else if(!event.warned&&this.clock>=event.next-2){
      event.warned=true;
      this.hooks.sound(({rain:'thunder',patrol:'siren',sand:'rush',meteor:'relic',tide:'rush',glide:'relic',vent:'thunder',bloom:'relic'})[config.kind]);
      this.hooks.notice(config.name+'将至',config.warning);
    }
    if(event.active)stepFrontier(this,dt);
    const fade=event.active?dt*.65:-dt*.80;
    event.intensity=Math.min(1,Math.max(0,event.intensity+fade));
  }

  stepWorld(chunks,dt){
    if(this.royalDew?.length)stepRoyalDew(this,dt);
    const p=this.player;
    const cx=cell(p.x),cy=cell(p.y);
    const tile=this.world.chunks.get(key(cx,cy));
    const biome=this.world.duelWalls?this.stage.regions[0]:tile&&(blendAt(tile.region,cx,cy,p.x/SIZE-cx,p.y/SIZE-cy)>.55?tile.region.patch:tile.region.base);
    if(biome && biome!==this.bio){
      this.bio=biome;this.hooks.sound(biome==='marsh'?'mud':'newMap');
      this.hooks.notice(biomes[biome].name,biome==='marsh'?'泥沼使步行速度降低 33%，可闪避穿过。':biome===this.stage.regions[0]?'回到主探索区域。':'穿过一片相邻地貌。');
    }
    for(const chunk of chunks){
      const room=chunk.room;
      if(room&&!this.world.duelWalls)visit(this,chunk);
      if(chunk.item && !this.world.opened.has(chunk.key)){
        const box=chunk.item;
        if(dist(p,box)<35&&!blockedBy(p,box,this.world.barriers) ||
          this.shots.some(shot=>!shot.hostile&&dist(shot,box)<25&&!blockedBy(shot,box,this.world.barriers))){
          this.hooks.sound('box',box);this.world.opened.add(chunk.key);
          this.world.addPickup({x:box.x,y:box.y,kind:box.drop});
          burst(this,box.x,box.y,37,'#ffda8b',.39,'fxEmber');
        }
      }
    }
    if(this.endless&&this.prize&&this.clock>=this.prize.expires){
      const chest=this.prize,id=key(cell(chest.x),cell(chest.y)),items=this.world.pickups.get(id);
      if(items?.includes(chest))items.splice(items.indexOf(chest),1);
      if(!items?.length)this.world.pickups.delete(id);
      this.claimBossChest(chest);
    }
    const radius=84*(1+this.buffs.magnet+(this.passive.get('reach')||0)*.28)+(p.surge>0?168:0)+(this.dewUntil>this.clock?110:0);
    if(p.surge>0)p.surge=Math.max(0,p.surge-dt);
    const moves=[];
    for(const [id,bucket] of this.world.nearbyPickups(p.x-radius,p.y-radius,p.x+radius,p.y+radius)){
      for(let i=bucket.length-1;i>=0;i--){
        const item=bucket[i], gap=dist(p,item);
        if(gap<(item.kind==='xp'?17:34)&&!blockedBy(p,item,this.world.barriers)){
          bucket.splice(i,1);
          if(item.kind==='xp'){this.xp+=item.value;this.hooks.sound('xp',item);}
          else if(item.kind==='chest'){
            this.claimBossChest(item);
          }else this.triggerItem(item.kind);
        }else if(item.kind==='xp' && gap<radius&&!blockedBy(p,item,this.world.barriers)){
          const fraction=Math.min(1,dt*(5+(radius-gap)*.075));
          item.x+=(p.x-item.x)*fraction;
          item.y+=(p.y-item.y)*fraction;
          if(key(cell(item.x),cell(item.y))!==id){
            bucket.splice(i,1);
            moves.push(item);
          }
        }
      }
      if(!bucket.length)this.world.pickups.delete(id);
    }
    moves.forEach(item=>this.world.addPickup(item));
  }

  claimBossChest(item){
    this.latestRelic=grantRelic(this,item.bossId);
    endDuel(this);
    this.prize=null;this.modal.push('chest');
    if(item.final&&this.endless){
      this.round++;this.bossIndex=0;
      this.bosses=[...shuffled(this.stage.bosses),this.stage.finalBoss];
      this.nextBoss=this.clock+endlessDelay(this.round);
    }else if(item.final)this.modal.push('win');
    else this.nextBoss=Math.max(this.nextBoss,this.clock+recoverySeconds);
  }

  triggerItem(kind){
    this.hooks.sound(kind);
    this.specials.push({kind,life:1.05,max:1.05,used:false});
    this.hooks.notice(kind==='bomb'?'全图炸弹':'全图磁铁',kind==='bomb'?'冲击波即将贯穿整片地图。':'散落的经验正向史莱姆汇聚。');
  }

  stepSpecials(dt){
    const p=this.player;
    this.magnetTime=Math.max(0,(this.magnetTime||0)-dt);
    for(const entry of this.specials){
      entry.life-=dt;
      if(entry.life>.54 || entry.used) continue;
      entry.used=true;
      if(entry.kind==='bomb'){
        const fraction=this.setup.hero==='amber'?.38:.28;
        for(const e of this.targets) hit(this,e,e.boss||e.isElite?e.maxHp*fraction:e.hp*1.2,p,'bomb');
      }else{
        this.magnetTime=this.setup.hero==='amber'?4:2;
        let value=0;
        for(const [id,bucket] of this.world.pickups){
          for(let i=bucket.length-1;i>=0;i--) if(bucket[i].kind==='xp'){value+=bucket[i].value;bucket.splice(i,1);}
          if(!bucket.length)this.world.pickups.delete(id);
        }
        this.xp+=value;
        burst(this,p.x,p.y,160,'#cfadff',.55);
      }
    }
    this.specials=this.specials.filter(entry=>entry.life>0);
  }

  step(dt,input,size){
    if(this.status!=='running') return;
    stepDuel(this,dt);
    this.time+=dt;
    this.clock+=dt;
    const p=this.player;
    p.hp=Math.min(p.maxHp,p.hp+(this.passive.get('mend')||0)*.55*dt);
    const chunks=this.world.stream(p.x,p.y,size.width,size.height);
    this.stepPlayer(dt,input);
    if(this.palace)palaceStep(this,dt);
    else this.stepDirector(dt,Math.max(350,Math.min(590,Math.hypot(size.width,size.height)*.39)));
    if(!this.palace&&!this.world.duelWalls)this.stepEvent(dt);
    stepFields(this,chunks,dt,input);
    this.stepEnemies(dt);
    hazards(this,dt);
    if(this.status==='finished') return;
    triggerRelics(this,'tick',dt);
    stepSkills(this,dt);
    if(this.rush){
      this.fx=this.fx.filter(effect=>(effect.life-=dt)>0);
      if(this.rush.won&&this.status==='running'){
        this.status='room';
        this.hooks.room(this);
      }
      return;
    }
    this.stepWorld(chunks,dt);
    this.stepSpecials(dt);
    if(this.palace?.won)returnFromPalace(this);
    this.targets=this.targets.filter(target=>!target.dead);
    this.fx=this.fx.filter(effect=>(effect.life-=dt)>0);
    while(this.xp>=this.threshold){
      this.xp-=this.threshold;this.level++;
      p.hp=Math.min(p.maxHp,p.hp+7+this.buffs.heal);
      triggerRelics(this,'level');
      this.modal.push(this.setup.hero==='yuzu'?
        {kind:'level',level:this.level,royal:this.player.trueUntil>this.time}:'level');
    }
    this.offer();
  }
}
