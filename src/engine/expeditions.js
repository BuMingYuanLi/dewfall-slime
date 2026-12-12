import {retireElites} from './wave-elites.js';
import {enemyPower} from './sword-arts.js';
import {collectRoyalDew} from './royal-dew.js';
import {resetFields} from './fields.js';
import {stages} from '../data/stages.js';
import {World} from './world.js';
import {shuffled} from './progression.js';
import {zone} from './encounters.js';
import {burst} from './combat-core.js';

export const throneName='蚀星宫主';
export const palaceRadius=620;

// 只有无尽模式能产生传送选项。挑战模式将全部概率分配给本地事件。
export function encounter(g,room){
  const roll=room.encounter;
  if(roll===undefined)return 'relic';
  if(g.endless&&roll<.12)return 'palace';
  if(g.endless&&roll<.40)return 'travel';
  const t=g.endless?(roll-.40)/.6:roll;
  return ['spring','relic','wind','cache'][Math.floor(t*4)];
}
export function visit(g,chunk){
  const room=chunk.room,key='room'+chunk.key;
  if(!room||g.world.opened.has(key))return;
  const kind=encounter(g,room);
  const portal=kind==='travel'||kind==='palace';
  if(Math.hypot(g.player.x-room.x,g.player.y-room.y)>=32){
    if(g.skipRoom===key)g.skipRoom=null;
    return;
  }
  if(portal){
    if(g.skipRoom===key||g.portal)return;
    if(g.incoming||g.prize||g.targets.some(e=>e.boss&&!e.dead)){
      g.skipRoom=key;g.hooks.notice('传送门暂时关闭','击败首领并领取宝箱后再来。');return;
    }
    const ids=Object.keys(stages).filter(id=>stages[id]!==g.stage);
    g.portal={kind,key,to:ids[Math.floor(room.destination*ids.length)],x:room.x,y:room.y};
    g.modal.push('portal');
    return;
  }
  g.world.opened.add(key);g.hooks.sound('relic');
  const p=g.player;
  if(kind==='relic')g.modal.push('relic');
  if(kind==='spring'){
    p.hp=Math.min(p.maxHp,p.hp+p.maxHp*.35);p.invuln=Math.max(p.invuln,5);
    g.hooks.notice('月露泉','恢复 35% 生命，获得 5 秒无敌。');
  }
  if(kind==='wind'){
    p.tailwind=30;p.dashWait=0;
    g.hooks.notice('风精灵的祝福','30 秒内移速提高 25%，闪避冷却缩短一半。');
  }
  if(kind==='cache'){
    g.rerolls+=2;g.triggerItem('magnet');
    g.hooks.notice('旅人储藏室','获得两次换牌机会，吸引地图上的经验。');
  }
  burst(g,p.x,p.y,88,'#76fff2',.68,'fxWater');
}

function arrive(g,x,y){
  retireElites(g);
  if(g.royalDew?.length)collectRoyalDew(g);
  g.player.whirlReturn=null;g.player.whirlArcs=null;
  resetFields(g);
  for(const key of ['targets','shots','traps','sentries','dives','fx','zones','specials'])g[key]=[];
  for(const s of g.active.values())delete s.prey;
  g.bondBloom=null;g.spawnWait=2;g.skipRoom=null;g.incoming=null;
  Object.assign(g.player,{x,y,dash:0,invuln:2});
  Object.assign(g.camera,{x,y});
  g.bio=g.stage.regions[0];
  g.event={next:g.clock+g.stage.event.first[0],end:0,active:false,warned:false,intensity:0};
  g.hooks.sound('newMap');
  burst(g,x,y,144,'#87fffc',.9,'fxWater');
}

export function resolvePortal(g,enter){
  const gate=g.portal;
  if(!gate||g.status!=='portal')return;
  g.portal=null;g.status='running';
  if(!enter||!g.endless||g.palace||g.incoming||g.prize||g.targets.some(e=>e.boss&&!e.dead)){
    g.skipRoom=gate.key;g.offer();return;
  }
  g.world.opened.add(gate.key);
  if(gate.kind==='palace'){
    // 保留旧世界及其一次性事件。宫殿战不消耗常规首领名额和倒计时。
    g.palace={world:g.world,x:gate.x,y:gate.y+156,remaining:g.nextBoss-g.clock,beat:8};
    g.world=new World(0,g.stage,palaceRadius);
    arrive(g,-175,105);
    g.incoming={id:'selene',age:0};g.hooks.sound('alert');
  }else{
    g.world.dispose();g.stageId=gate.to;g.stage=stages[gate.to];
    g.world=new World(Math.floor(Math.random()*2147483647),g.stage);
    g.phase=g.stage.phases.findLast(v=>g.clock>=v.at);
    g.bosses=[...shuffled(g.stage.bosses),g.stage.finalBoss];
    arrive(g,0,0);
    g.hooks.notice(g.stage.name,'已穿过星门，保留本局成长和首领进度。');
  }
  g.offer();
}

export function spawnGuardian(g){
  const boss=g.spawn('selene',g.player.x<0?205:-205,85,true);
  boss.name=throneName;boss.guardian=true;boss.drawSize=365;
  boss.hp=boss.maxHp=6*Math.round(boss.maxHp/6*(3.2+Math.min(3,g.level*.105))*1.20);
  boss.damage*=1.26;boss.speed*=1.25;boss.arrival=.9;boss.attackWait=.16;
  g.hooks.sound('boss');
  return boss;
}

export function palaceStep(g,dt){
  const hall=g.palace;
  if(g.incoming){
    if((g.incoming.age+=dt)<4.6)return;
    g.incoming=null;
    spawnGuardian(g);
  }
  const boss=g.targets.find(e=>e.guardian&&!e.dead);
  if(!boss||boss.arrival>0||boss.poise?.left>0)return;
  if(!boss.action)boss.attackWait-=dt*.55;
  if((hall.beat-=dt)>0)return;
  hall.beat=boss.enraged?3.15:4.1;
  const p=g.player,a=Math.atan2(p.y-boss.y,p.x-boss.x)+Math.PI/2;
  // 蚀星宫主没有常规围栏，改用王宫自身的落星系统。先压脚下，再用两侧金星夹出空隙。
  hall.orbit=!hall.orbit;
  if(!hall.orbit){
    const clamp=n=>Math.max(68-palaceRadius,Math.min(palaceRadius-68,n));
    const x=clamp(p.x+(p.vxSample||0)*.46),y=clamp(p.y+(p.vySample||0)*.46);
    const power=enemyPower(g,boss)*.88;
    g.hooks.notice('蚀星宫主 · 星冕回落','让开紫星，沿两颗金星间的空隙穿过');
    zone(g,x,y,126,1.08,'#d895ff','meteor',power,boss);
    for(const d of [-1,1]){
      const dx=x+d*141*Math.cos(a),dy=y+d*141*Math.sin(a);
      if(Math.max(Math.abs(dx),Math.abs(dy))<palaceRadius)zone(g,dx,dy,94,2.17,'#ffca7f','meteor',power,boss);
    }
    return;
  }
  // 星落依次引爆，锁定预警时的坐标，让玩家有机会离开。
  const n=boss.enraged?2:1;
  for(let i=-n;i<=n;i++){
    const x=p.x+i*128*Math.cos(a),y=p.y+i*128*Math.sin(a);
    if(Math.max(Math.abs(x),Math.abs(y))<palaceRadius)
      zone(g,x,y,80,1.35+i*.13,'#ffc476','meteor',enemyPower(g,boss)*.88,boss);
  }
}

export function returnFromPalace(g){
  const hall=g.palace;
  g.world.dispose();g.world=hall.world;g.palace=null;
  arrive(g,hall.x,hall.y);
  g.nextBoss=g.clock+Math.max(24,hall.remaining);
  g.modal.push('relic','relic');
  g.hooks.notice('星宫试炼完成 · 蚀星王印',g.latestRelic?.duplicate?'重复补偿，回复 18 点生命并增加 1 次重抽。':'升级时额外获得 1 次重抽，全武器冷却推进 1 秒。');
}
