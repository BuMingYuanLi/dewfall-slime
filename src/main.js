import {fieldStatus} from './engine/fields.js';
import {fieldTypes} from './data/fields.js';
import {frontierLabel} from './engine/frontiers.js';
import {warmBoss} from './engine/boss-frames.js';
import {landscapeSkins} from './data/scenery.js';
import {resolvePortal,throneName} from './engine/expeditions.js';
import {wreckPools} from './data/wrecks.js';
import {intel} from './engine/encounters.js';
let endless=false;
import {recordSurvival,records} from './ui/records.js';
import { prepareGround } from './engine/ground.js';
import { paths, buyTalent, talentIcon } from './data/talents.js';
import { Run } from './engine/run.js';
import { Renderer, preload } from './engine/render.js';
import { readSave, writeSave, partnerOf } from './engine/progression.js';
import { stages, upgrades, biomes, enemies } from './data/stages.js';
import { actives, passives, schools, recipes, ACTIVE_SLOTS, PASSIVE_SLOTS, MAX_LEVEL } from './data/skills.js';
import { awakenedArt, url, artUrl, weaponIcon, passiveIcon, weaponModels, effectsArt } from './data/art.js';
import { heroes, DEFAULT_HERO } from './data/heroes.js';
import { rankNotes } from './data/weapon-ranks.js';
import { Input } from './ui/input.js';
import { Sound } from './ui/sound.js';
import { damageReport } from './ui/damage-report.js';

const get=id=>document.getElementById(id);
const overlay=get('overlay'), dialogBody=get('dialog-body'), home=get('home'), field=get('playfield');
const sound=new Sound();
const save=readSave();
let setupDraft={hero:DEFAULT_HERO,weapon:heroes[DEFAULT_HERO].weapon},setupStage='';
let game, renderer, raf=0, previous=0, dialogType='', options=[], chestTimer=0, noticeTimer=0, slotKey='';
const rotate=get('rotate-screen'), coarse=matchMedia('(pointer: coarse)');
const input=new Input(get('joystick'),get('touch-dash'),()=>game?.status==='running'&&!overlay.open&&!rotate.open);
const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
const action=(name,text,style='primary')=>'<button class="'+style+'" data-action="'+name+'">'+text+'</button>';
const timeText=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0');

function modal(type,title,content,dismiss=true){
  clearTimeout(chestTimer);
  dialogType=type;
  overlay.dataset.type=type;
  dialogBody.innerHTML='<section class="modal"><div class="modal-head"><img alt="" src="'+talentIcon(({stages:'map',guide:'book',upgrade:'sprout',setup:'feather',result:'seed',choice:'fate',chest:'harvest'})[type]||'lamp')+'"><h2 id="dialog-title">'+title+'</h2>'+
    (dismiss?'<button class="icon-button" data-action="close" aria-label="关闭">'+icon('close')+'</button>':'')+
    '</div>'+content+'</section>';
  // 异步加载可能在竖屏时打开菜单，保证旋转提示仍在最上层。
  if(type==='pause')soundUi();
  if(!overlay.open){
    const blocked=rotate.open;
    if(blocked)rotate.close();
    overlay.showModal();
    if(blocked)rotate.showModal();
  }
  dialogBody.querySelector(type==='choice'?'[data-option]':'button:not(:disabled)')?.focus({preventScroll:true});
  if(type!=='upgrade'||!overlay.querySelector('.learned'))overlay.scrollTop=0;
}
function closeModal(){
  clearTimeout(chestTimer);
  dialogType='';
  if(overlay.open)overlay.close();
}
function saveUi(){
  get('seeds').textContent=save.seeds;
  writeSave(save);
}
function selectStages(){
  modal('stages',endless?'无尽模式 · 选择地图':'选择关卡','<div class="stage-select">'+Object.entries(stages).map(([id,s])=>
    '<button class="stage-card" data-stage="'+id+'" style="--chapter-cover:url(&quot;'+url('cover/'+s.cover)+'&quot;)"><small>'+s.chapter+' · '+s.english+'</small><strong>'+s.name+'</strong><span>'+s.subtitle+'</span>'+icon('arrow')+'</button>').join('')+'</div>');
}

function starterDescription(id){
  const pair=partnerOf(id);
  return actives[id].text+(pair?'　搭配'+actives[pair.id].name+'可融合为'+actives[pair.to].name+'。':'');
}

function selectLoadout(stageId){
  if(!stages[stageId])return;
  setupStage=stageId;
  const hero=heroes[setupDraft.hero];
  const cards=Object.entries(heroes).map(([id,entry])=>'<button class="hero-card" data-hero="'+id+
    '" aria-pressed="'+(id===setupDraft.hero)+'" style="--hero-color:'+entry.color+
    '"><img src="'+artUrl(entry.art)+'" alt=""><strong>'+entry.name+'</strong><small>'+entry.nameTrait+'</small></button>').join('');
  const weapons=Object.keys(schools).filter(key=>key!=='fusion').map(key=>
    '<optgroup label="'+schools[key][0]+'">'+Object.entries(actives).filter(([,entry])=>entry.school===key).map(([id,entry])=>
      '<option value="'+id+'" '+(id===setupDraft.weapon?'selected':'')+'>'+entry.name+' · '+schools[key][0]+'</option>').join('')+'</optgroup>').join('');
  modal('setup','出发前整备','<p>'+(endless?'无尽模式':stages[stageId].chapter)+' · '+stages[stageId].name+'</p>'+
    '<div class="hero-roster" aria-label="选择史莱姆">'+cards+'</div>'+
    '<p class="starter-passive"><img src="'+artUrl(hero.art)+'" alt=""><span><strong>角色特性 · '+
    hero.nameTrait+'</strong><br>'+hero.trait+'<br><small>随角色生效，不占被动槽。</small></span></p>'+
    '<label class="starter-weapon"><img id="starter-icon" src="'+weaponIcon(setupDraft.weapon)+'" alt="">'+
    '<span>初始武器<select id="starter-choice">'+weapons+'</select><small id="starter-description">'+
    starterDescription(setupDraft.weapon)+'</small></span></label>'+
    '<div class="modal-actions">'+action('backMaps','返回地图','secondary')+action('launch',endless?'开始生存':'进入关卡')+'</div>');
}
function metaDialog(path='battle',bought=''){
  const tabs=Object.entries(paths).map(([id,name])=>'<button data-path="'+id+'" aria-pressed="'+(path===id)+'">'+name+'</button>').join('');
  const rows=Object.entries(upgrades).filter(([,u])=>u.path===path).map(([id,u])=>{
    const rank=save.skills[id]||0,cost=u.cost*(rank+1),full=rank>=u.max;
    const value=n=>(n&&u.step>0?'+':'')+Math.round(n*u.step*100)/100+u.unit;
    const gems=Array.from({length:u.max},(_,i)=>'<i class="'+(i<rank?'lit':'')+'"></i>').join('');
    return '<article class="talent '+(bought===id?'learned':'')+'"><img src="'+talentIcon(id)+'" alt=""><div><strong>'+u.name+'</strong>'+
      '<div class="ranks">'+gems+'<small>'+rank+' / '+u.max+'</small></div></div>'+
      '<div class="effect">'+u.stat+'　<b>'+value(rank)+'</b>'+(full?'':' → <em>'+value(rank+1)+'</em>')+'</div>'+
      '<button class="secondary" data-buy="'+id+'" aria-label="'+u.name+(full?'已满级':'升级需要'+cost+'林种')+'" '+(full||save.seeds<cost?'disabled':'')+'>'+
      (full?'已满级':'<img src="'+talentIcon('seed')+'" alt="">'+cost+' 林种　升级')+'</button></article>';
  }).join('');
  modal('upgrade','永久升级','<div class="talent-bar"><span>所有角色共享，下一局生效</span><strong><img src="'+talentIcon('seed')+'" alt="">'+save.seeds+' 林种</strong></div>'+
    '<div class="book-tabs paths">'+tabs+'</div><div class="talent-grid">'+rows+'</div>'+
    '<div class="learn-msg" role="status">'+(bought?upgrades[bought].name+' 已升至 '+save.skills[bought]+' 级':'击败敌人和首领可获得林种，冒险结束时结算。')+'</div>');
  const focus=bought?dialogBody.querySelector('[data-buy="'+bought+'"]:enabled'):null;
  (focus||dialogBody.querySelector('[data-path="'+path+'"]')).focus({preventScroll:true});
}
function guide(){
  modal('guide','冒险图鉴','<h3>移动与战斗</h3><p>使用 WASD、方向键或触屏摇杆移动，按空格或闪避键加速避开攻击。法术自动施放。收集经验结晶，在三项随机强化中选择一项。</p>'+
    '<p>每张卡下方可单独重抽，每局共享两次基础机会，命运书签可增加次数。升级时更容易遇到已有武器的融合搭档。暂停后可查看当前配方进度。</p>'+
    '<p>连锁第一跳找不到邻近敌人时，伤害会部分回流到首个目标。同一轮齐射对同一敌人的后续弹体伤害降低，回镖返程重新计算。</p>'+
    '<h3>地形互动</h3><p>踏入亮起的地标，跃潮带需顺箭头移动。暗下后需等待恢复并重新进入。进入首领单挑或王宫时清除地标效果。</p>'+
    Object.values(fieldTypes).map(d=>'<p><strong style="color:'+d.color+'">'+d.name+'</strong>　'+d.text+' 每处间隔 '+d.recharge+' 秒。</p>').join('')+
    '<h3>地图事件</h3>'+Object.values(stages).map(s=>'<p><strong>'+s.name+' · '+s.event.name+'</strong>　'+s.event.description+'</p>').join('')+
    '<h3>旅舍与星门</h3><p>旅舍外观与奖励无关。从下方进入，走到中央揭晓随机事件。挑战模式只会遇到本地事件。无尽模式还可跨图或进入蚀星王宫，首领警报、战斗与领奖期间星门关闭。露滴身边出现三颗水珠时，下次闪避触发浪返。</p>'+
    '<h3>武器</h3><p>射击升级增加弹数和穿透，范围升级扩大半径并加快施放，连锁升级增加起始路数和每路跳跃，召唤升级增加绕身伙伴，放置升级延长存在时间、扩大射程并加快布设。</p>'+
    '<div class="book-tabs">'+Object.entries(schools).map(([id,s])=>'<button data-school="'+id+'" aria-pressed="'+(id==='shot')+'">'+s[0]+'</button>').join('')+'</div>'+
    '<div class="armory">'+Object.entries(actives).map(([id,d])=>{
      const school=schools[d.school];
      const info=d.school==='fusion'?recipes.find(r=>r.to===id).from.map(a=>actives[a].name).join(' ＋ '):'终极 · '+d.ultimate+'　'+d.evolved;
      return '<div data-branch="'+d.school+'" '+(d.school==='shot'?'':'hidden')+' class="armory-entry"><img src="'+weaponIcon(id)+'" alt=""><span><strong>'+d.name+'</strong><small>'+school[0]+' · '+d.text+'</small><small class="book-detail">'+info+'</small></span></div>';
    }).join('')+'</div>'+
    '<h3>被动技能</h3><p>每局最多装备 '+PASSIVE_SLOTS+' 项被动，每项最高 '+MAX_LEVEL+' 级。格子满后，升级只会出现已装备的被动。</p>'+
    '<div class="armory">'+Object.entries(passives).map(([id,p])=>'<div class="armory-entry"><img src="'+passiveIcon(id)+
      '" alt=""><span><strong>'+p.name+'</strong><small>'+(p.universal?'通用 · ':'')+p.text+'</small></span></div>').join('')+'</div>'+
    '<h3>终极与融合</h3><p>法术达到五级后，后续升级有机会出现终极状态。配方中的两门法术都达到五级后，有机会将它们融合为一个终极法术，占用一个装备槽。</p><ul>'+
    recipes.map(r=>'<li>'+r.from.map(id=>actives[id].name).join(' ＋ ')+' → '+actives[r.to].name+'</li>').join('')+
    '</ul><h3>战场与宝箱</h3><p>森林雾沼降低步行速度。沙尘暴会减速并沿箭头推动角色，闪避可挣脱。月球陨雨要躲开星标。遗迹和金字塔可从下方进入，触碰紫箱直接选技能。高楼、车辆、岩石等障碍物会挡住移动和飞弹。撞开或用飞弹打破普通宝箱，可获得全图炸弹或全图磁铁。拾取首领宝箱后，横向滚轴自动抽取一项未满级的已有技能并升一级。</p>');
}

function optionInfo(option){
  if(option.kind==='passive'){
    const p=passives[option.id];
    return {name:p.name,icon:p.icon,image:passiveIcon(option.id),accent:'#d9e8b2',desc:p.text,tier:'被动 · Lv. '+option.level};
  }
  const a=actives[option.id],school=schools[a.school];
  const name=option.kind==='ultimate'?a.ultimate:a.name;
  const desc=option.kind==='ultimate'?a.evolved:option.kind==='active'&&option.level>1?
    rankNotes(option.id,option.level).join(' · '):a.text;
  const tier=option.kind==='fusion'?'融合 · 终极':option.kind==='ultimate'?'终极进化':school[0]+' · Lv. '+option.level;
  return {name,icon:school[1],image:weaponIcon(option.id),accent:school[2],desc,tier};
}

const skillIcon=v=>v.image?'<img src="'+v.image+'" alt="">':v.icon;
function routeHint(o){
  if(o.kind==='passive')return '';
  if(o.kind==='fusion')return '<small class="route ready">'+o.from.map(id=>actives[id].name).join(' ＋ ')+' · 腾出一格</small>';
  const pair=partnerOf(o.id);
  if(!pair)return '';
  const other=game.active.get(pair.id);
  const ready=other?.level===MAX_LEVEL&&o.level===MAX_LEVEL;
  const detail=ready?'双满级':other?'搭档 Lv.'+other.level:'搭档';
  return '<small class="route'+(other?' ready':'')+'"><img src="'+weaponIcon(pair.id)+'" alt="">'+
    '<span>'+detail+' · '+actives[pair.id].name+'<br> → '+actives[pair.to].name+'</span></small>';
}
function choices(chest,pool,changed){
  options=pool;
  input.clear();
  sound.sync(game);
  sound.play(changed!==undefined?'reroll':chest?'box':'level');
  if(chest){
    const run=game;
    if(!options.length){
      modal('chest','首领宝箱','<div class="rewards"><p role="status">已掌握的主动和被动技能均已满级。</p></div>',false);
      afterChestDelay(run,1050,()=>applyChoice());
      return;
    }
    // 先从合格技能中等概率抽一次，滚轴重复图标只用于呈现。
    const index=Math.floor(Math.random()*options.length),winner=options[index];
    const items=options.map(optionInfo);
    const cells=Array.from({length:33},(_,i)=>{
      const item=items[(index+i-26+32*items.length)%items.length];
      return '<span style="--accent:'+item.accent+'">'+skillIcon(item)+'</span>';
    });
    modal('chest','首领宝箱','<div class="rewards"><div class="slot-window" aria-hidden="true">'+
      '<div id="reel">'+cells.join('')+'</div><i></i></div><p id="prize-result" role="status">正在抽取强化…</p></div>',false);
    afterChestDelay(run,110,()=>spin(run,winner));
    return;
  }
  modal('choice',game.relic?'秘藏 · 选择一项技能':'选择一项强化','<div class="draft-head"><span>等级 '+game.level+' · 武器 '+game.active.size+'/'+ACTIVE_SLOTS+
    ' · 被动 '+game.passive.size+'/'+PASSIVE_SLOTS+'</span><span>剩余重抽 '+game.rerolls+' 次</span></div><div class="choices">'+options.map((o,i)=>{
    const v=optionInfo(o);
    return '<div class="draft-slot'+(changed===i?' replaced':'')+'"><button class="option" data-option="'+i+'" style="--accent:'+v.accent+'"><span class="glyph">'+skillIcon(v)+'</span><strong>'+v.name+'</strong><span class="tier">'+v.tier+'</span><span class="option-desc">'+v.desc+'</span>'+routeHint(o)+'</button>'+
      '<button class="redraw" data-action="reroll" data-index="'+i+'" aria-label="重抽'+v.name+'" '+(game.canReroll?'':'disabled')+'>↻ 重抽</button></div>';
  }).join('')+'</div>',false);
}

// Guard each automatic step against stale callbacks after a restart or another dialog.
function afterChestDelay(run,delay,onCurrent){
  clearTimeout(chestTimer);
  chestTimer=setTimeout(()=>{
    if(game===run&&dialogType==='chest'&&overlay.open)onCurrent();
  },delay);
}
function spin(run,winner){
  const reel=get('reel');
  reel.classList.add('rolling');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)sound.play('reel');
  afterChestDelay(run,matchMedia('(prefers-reduced-motion: reduce)').matches?70:2290,()=>{
    reel.classList.add('landed');
    const v=optionInfo(winner);
    get('prize-result').textContent='获得 '+v.name+' · 等级 '+winner.level;
    sound.play('prize');
    afterChestDelay(run,1100,()=>applyChoice(winner));
  });
}

function applyChoice(option){
  closeModal();
  if(option&&!game.rewardMode)sound.play(['ultimate','fusion'].includes(option.kind)?'fusion':'select');
  game?.choose(option);
  sound.sync(game);
  if(!overlay.open)requestFrame();
}
function notice(title,text){
  const panel=get('notice');
  clearTimeout(noticeTimer);
  panel.querySelector('strong').textContent=title;
  panel.querySelector('small').textContent=text;
  panel.hidden=false;
  noticeTimer=setTimeout(()=>{panel.hidden=true;},3000);
}
function result(won,run,seeds){
  sound.sync(run);sound.play(won?'win':'lose');
  input.clear();
  save.seeds+=seeds;saveUi();
  const chapterIds=Object.keys(stages);
  const next=chapterIds[chapterIds.indexOf(run.stageId)+1];
  modal('result',run.endless?'无尽生存 · '+run.stage.name:won?run.stage.name+' · 通关':'史莱姆回到了营地','<p>'+(
    run.endless?recordSurvival(run):won?'已击败本章全部首领。':'林种已经带回营地，可用来强化下一次冒险。')+
    '</p><div class="results"><div><b>'+timeText(run.clock)+'</b><span>探索时长</span></div><div><b>'+run.kills+'</b><span>击败敌人</span></div><div><b>+'+seeds+'</b><span>获得林种'+(run.seedBonus?'（含丰收 +'+run.seedBonus+'）':'')+'</span></div></div>'+damageReport(run)+'<div class="modal-actions">'+
    action('leave','回到营地','secondary')+action('retry','重新挑战',won&&next?'secondary':'primary')+
    (won&&next?'<button class="primary" data-stage="'+next+'">进入下一章</button>':'')+'</div>',false);
}

function hud(){
  sound.sync(game);
  const p=game.player;
  get('level').textContent='Lv. '+game.level;
  get('health-text').textContent=Math.ceil(p.hp)+' / '+p.maxHp;
  get('health-fill').style.width=Math.max(0,p.hp/p.maxHp)*100+'%';
  get('hud').classList.toggle('low-life',p.hp/p.maxHp<=.25);
  get('xp-fill').style.width=game.xp/game.threshold*100+'%';
  get('phase').textContent=game.palace?'蚀星王宫':game.bio==='marsh'?'雾沼 · '+(game.setup.hero==='gale'?'免疫':'减速'):game.endless?'无尽 · 第 '+(game.round+1)+' 轮':game.phase.name;
  const alert=get('incoming'),inc=game.incoming;
  alert.hidden=!inc;
  if(inc){
    const info=inc.age>=1.75,stamp=inc.id+info+!!game.palace;
    if(alert.dataset.stamp!==stamp){
      alert.dataset.stamp=stamp;warmBoss(enemies[inc.id].art);
      const def=enemies[inc.id],m=intel(inc.id);
      alert.style.setProperty('--accent',m.color);
      alert.innerHTML=info?'<img src="'+artUrl(def.art)+'" alt=""><div><b>'+(game.palace?throneName:def.name)+'</b><small>'+m.first+'　◆　半血 · '+m.second+'</small></div>':'<b>⚠　首领即将入场　⚠</b>';
    }
  }
  get('time').textContent=timeText(game.clock);
  const hint=get('field-hint'),label=fieldStatus(game);
  hint.hidden=!label;
  if(label){
    hint.textContent=label;
    hint.style.color=fieldTypes[game.fieldHint.kind].color;
  }
  const condition=get('condition');
  condition.hidden=!game.event.active;
  if(!condition.hidden)condition.textContent=game.stage.event.name+frontierLabel(game)+' · '+Math.ceil(game.event.end-game.clock)+' 秒';
  get('boss-count').textContent='首领 '+game.bossCleared+(game.endless?'':' / '+game.bosses.length);
  get('kill-count').textContent='击败 '+game.kills;
  get('touch-dash').classList.toggle('cooldown',p.dashWait>0);
  const cooldown=p.dashWait>0?Math.max(.1,p.dashWait).toFixed(1)+'s':'闪避';
  get('dash-text').textContent=cooldown;
  get('touch-dash').querySelector('small').textContent=cooldown;
  get('playfield').style.setProperty('--ready',(1-(p.dashWait||0)/(p.dashDuration||1))*100+'%');
  const boss=game.targets.find(e=>e.boss&&!e.dead);
  const next=get('next-alert'),remaining=Math.ceil(game.nextBoss-game.clock);
  next.hidden=!!(boss||inc);
  next.classList.toggle('soon',remaining<=10&&!game.prize);
  if(!next.hidden)next.textContent=game.prize?'拾取首领宝箱':Number.isFinite(remaining)?'首领预警倒计时  '+timeText(Math.max(0,remaining)):'挑战完成';
  get('boss-bar').hidden=!boss;
  if(boss){
    get('boss-name').textContent=boss.name+(boss.enraged?' · Ⅱ ':' · Ⅰ ')+(boss.action?.label||(boss.enraged?intel(boss.type).second:intel(boss.type).first));
    const ratio=Math.max(0,boss.hp/boss.maxHp)*100;
    get('boss-fill').style.width=ratio+'%';
    get('boss-percent').textContent=Math.ceil(ratio)+'%';
    get('boss-bar').classList.toggle('awakened',!!boss.enraged);
  }
  const equipped=[...game.active],passiveGear=[...game.passive];
  const newSlots=equipped.map(([id,s])=>id+':'+s.level+':'+s.ultimate).join(',')+'|'+passiveGear.join(',');
  if(newSlots===slotKey)return;
  slotKey=newSlots;
  get('skill-slots').innerHTML=Array.from({length:ACTIVE_SLOTS},(_,i)=>{
    const entry=equipped[i];
    if(!entry)return '<span class="slot" aria-label="空装备槽">·</span>';
    const [id,s]=entry,def=actives[id],school=schools[def.school];
    return '<span class="slot" title="'+def.name+'" aria-label="'+def.name+'" data-tier="'+(s.ultimate?'✦':s.level)+'" style="--accent:'+school[2]+'"><img src="'+weaponIcon(id)+'" alt=""></span>';
  }).join('');
  get('passive-count').textContent='被动 '+passiveGear.length+'/'+PASSIVE_SLOTS;
  get('passive-slots').innerHTML=Array.from({length:PASSIVE_SLOTS},(_,i)=>{
    const entry=passiveGear[i];
    if(!entry)return '<span class="passive-slot" aria-label="空被动槽">·</span>';
    const [id,level]=entry,label=passives[id].name+' · Lv. '+level;
    return '<span class="passive-slot" data-tier="'+level+'" title="'+label+'" aria-label="'+label+'"><img src="'+passiveIcon(id)+'" alt=""></span>';
  }).join('');
}
function loop(now){
  raf=0;
  if(!game||!renderer)return;
  if(rotate.open){pause();return;}
  const dt=previous?Math.min(.039,(now-previous)/1000):0;
  previous=now;
  if(game.status==='running'&&!overlay.open)game.step(dt,input.read(),renderer.size);
  renderer.draw(game);
  if(now-(game.lastHud||0)>80||game.status!=='running'){hud();game.lastHud=now;}
  if(game.status==='running'&&!overlay.open)requestFrame();
}
function requestFrame(){
  if(!raf)raf=requestAnimationFrame(loop);
}
function resetField(){
  game?.palace?.world.dispose();
  game?.world.dispose();
  game=null;renderer=null;
  cancelAnimationFrame(raf);raf=0;previous=0;
  input.clear();
  get('notice').hidden=true;
}
async function start(stageId,setup=setupDraft){
  const stage=stages[stageId];
  if(!stage || dialogType==='loading')return;
  resetField();slotKey='';
  modal('loading','正在进入'+stage.name,'<p role="status">正在准备角色、地形与战斗素材…</p>',false);
  const startingBiome=biomes[stage.regions[0]];
  const unique=items=>[...new Set(items)];
  const landscape=biome=>[...biome.props,...(biome.structures||[])];
  const mobArts=ids=>ids.map(id=>enemies[id].art);
  const near=unique([heroes[setup.hero].art,'chest','gem',weaponModels[setup.weapon],'waterBolt','fxWater','fxSigil',...landscape(startingBiome),...mobArts(stage.mobs)]);
  await Promise.all([prepareGround(stage),Promise.race([preload(near),new Promise(resolve=>setTimeout(resolve,1600))])]);
  void preload(unique(['floor_'+stageId,'rail_'+stageId,'temple','pyramid','relicBox','forestBox','desertBox','moonBox','cityBox','bomb','magnet','needleShot',...effectsArt,...Object.values(weaponModels),...stage.regions.flatMap(id=>[...landscape(biomes[id]),...wreckPools[id],...landscapeSkins(id)]),
    ...mobArts([...stage.bosses,stage.finalBoss]).map(awakenedArt),...mobArts([...stage.bosses,stage.finalBoss])]));
  field.hidden=false;home.hidden=true;
  game=new Run(stage,save.skills,{notice,portal:portalDialog,choice:choices,finish:result,sound:(...args)=>sound.at(game,...args),cast:(id,angle)=>sound.cast(id,angle)},setup);
  game.startStageId=game.stageId=stageId;
  get('hud-portrait').src=artUrl(game.player.art);
  renderer=new Renderer(get('arena'));renderer.resize();
  closeModal();hud();requestFrame();
  sound.play('newMap');
  notice(stage.name,stage.music?stage.subtitle:'移动并闪避，武器会自动攻击。');
}
function leave(){
  resetField();sound.sync(null);closeModal();field.hidden=true;home.hidden=false;
  document.querySelector('.hero .primary').focus({preventScroll:true});
}
function pause(){
  if(!game||game.status!=='running')return;
  game.status='paused';sound.sync(game);sound.play('pause');input.clear();
  const routes=recipes.filter(r=>game.active.has(r.to)||r.from.some(id=>game.active.has(id))).map(r=>{
    const made=game.active.has(r.to);
    const parts=r.from.map(id=>actives[id].name+(made?'':game.active.has(id)?' Lv.'+game.active.get(id).level:'（未获得）'));
    const ready=r.from.every(id=>game.active.get(id)?.level===MAX_LEVEL);
    return '<div class="recipe-track"><img src="'+weaponIcon(r.to)+'" alt=""><span><strong>'+actives[r.to].name+'</strong>'+
      (made?' · 已融合':ready?' · 可抽取':'')+'<br>'+parts.join(' ＋ ')+'</span></div>';
  }).join('');
  modal('pause','冒险暂停',damageReport(game)+'<details class="pause-recipes"><summary>融合进度</summary>'+routes+'<p>双武器达到五级后，升级时有机会融合。</p></details><details class="pause-recipes"><summary>声音设置</summary>'+mixer()+'</details><div class="modal-actions">'+action('confirm-leave','结束冒险','secondary')+action('resume','继续冒险')+'</div>');
}
function resume(){
  if(!game||game.status!=='paused')return;
  previous=0;game.status='running';sound.sync(game);sound.play('resume');closeModal();requestFrame();
}

function dismiss(){
  if(dialogType==='portal'){takePortal(false);return;}
  if(dialogType==='setup'){selectStages();return;}
  if(dialogType==='pause')resume();
  else if(dialogType==='quit'){game.status='running';pause();}
  else if(['stages','guide','upgrade','records','mixer'].includes(dialogType))closeModal();
}

function mixer(){
  return '<div class="mix-panel">'+Object.entries({music:'背景音乐',effects:'游戏音效',ambient:'环境声'}).map(([key,label])=>
    '<label><span>'+label+'</span><input type="range" min="0" max="100" data-mix="'+key+'" value="'+sound.levels[key]+'"><output>'+sound.levels[key]+'%</output></label>'
  ).join('')+'<button class="secondary" data-action="sound" data-mute></button></div>';
}
function soundUi(){
  for(const button of document.querySelectorAll('.sound-toggle')){
    button.innerHTML=icon(sound.enabled?'sound':'mute');
    button.setAttribute('aria-label',sound.enabled?'关闭声音':'开启声音');
  }
  const mute=dialogBody.querySelector('[data-mute]');
  if(mute)mute.textContent=sound.enabled?'全部静音':'开启声音';
}
soundUi();
dialogBody.addEventListener('input',event=>{
  const slider=event.target,key=slider.dataset.mix;
  if(!key)return;
  sound.levels[key]=slider.valueAsNumber;
  slider.nextElementSibling.textContent=slider.value+'%';
  sound.save();
});
function portalDialog(gate){
  input.clear();
  const hall=gate.kind==='palace',target=hall?'蚀星王宫':stages[gate.to].name;
  const note=hall?'迎战双阶段的蚀星宫主。获胜后返回此地并选择两次强化，战败将结束本局。':
    '前往'+target+'，保留等级、装备和首领进度。离开后无法原路返回，本局仍计入起始地图的生存榜。';
  modal('portal',hall?'星宫试炼 · 极难':'异域星门','<p>'+note+'</p><div class="modal-actions">'+
    action('stay','暂不进入','secondary')+action('travel','进入'+target)+'</div>',false);
}
async function takePortal(enter){
  const run=game;
  if(!run?.portal||dialogType!=='portal')return;
  if(enter){
    const gate=run.portal,stage=stages[gate.to];
    modal('loading','星门开启','<p>正在穿过星门…</p>',false);
    if(gate.kind==='palace')await preload(['palaceFloor','selene',awakenedArt('selene'),'moonEye']);
    else await Promise.all([prepareGround(stage),preload([...stage.mobs,...stage.bosses,stage.finalBoss].map(k=>enemies[k].art)
      .concat('floor_'+gate.to,'rail_'+gate.to,[...stage.bosses,stage.finalBoss].map(awakenedArt),stage.regions.flatMap(k=>[...biomes[k].props,...(biomes[k].structures||[]),...wreckPools[k],...landscapeSkins(k)])))]);
    if(run!==game)return;
  }
  closeModal();input.clear();previous=0;
  resolvePortal(run,enter);hud();requestFrame();
}

const actions={
  travel:()=>takePortal(true),stay:()=>takePortal(false),
  mixer:()=>{modal('mixer','声音设置',mixer());soundUi();},
  home:closeModal, close:dismiss, stages:()=>{endless=false;selectStages();},endless:()=>{endless=true;selectStages();},backMaps:selectStages, guide, upgrade:metaDialog, pause, resume, leave,
  retry:()=>start(game.startStageId,game.setup),
  records:(id='forest')=>modal('records','无尽生存用时榜',records(id)),
  reroll:index=>{
    if(dialogType!=='choice')return;
    game.reroll(Number(index));
    const btn=dialogBody.querySelector('[data-index="'+index+'"]');
    (btn?.disabled?dialogBody.querySelector('[data-option="'+index+'"]'):btn)?.focus({preventScroll:true});
  },
  launch:()=>start(setupStage,{...setupDraft,endless}),
  'confirm-leave':()=>modal('quit','结束本次冒险？','<p>已捡到的林种会计入营地，本局技能和进度将结算。</p><div class="modal-actions">'+action('close','返回','secondary')+action('settle','结算冒险')+'</div>'),
  settle:()=>game.finish(false),
  sound:()=>{
    sound.toggle();
    soundUi();
  }
};
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button||button.disabled||button.id==='touch-dash')return;
  const data=button.dataset;
  if(data.hero)sound.play('hero');
  else if(data.stage)sound.play('select');
  else if(data.action==='close'||data.action==='backMaps')sound.play('back');
  else if(!['sound','reroll','pause','resume','settle'].includes(data.action)&&data.option===undefined)sound.play('click');
  if(data.action)actions[data.action]?.(data.index);
  if(data.board&&dialogType==='records')actions.records(data.board);
  if(data.school&&dialogType==='guide'){
    dialogBody.querySelectorAll('[data-school]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));
    dialogBody.querySelectorAll('[data-branch]').forEach(card=>card.hidden=card.dataset.branch!==data.school);
  }
  if(data.stage)selectLoadout(data.stage);
  if(data.hero&&dialogType==='setup'){
    setupDraft={hero:data.hero,weapon:heroes[data.hero].weapon};
    const scroll=overlay.scrollTop;
    selectLoadout(setupStage);
    overlay.scrollTop=scroll;
    dialogBody.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }
  if(data.option!==undefined)applyChoice(options[Number(data.option)]);
  if(data.path&&dialogType==='upgrade')metaDialog(data.path);
  if(data.buy&&dialogType==='upgrade'&&buyTalent(save,data.buy)){
    saveUi();sound.play('level');metaDialog(upgrades[data.buy].path,data.buy);
  }
});
dialogBody.addEventListener('change',event=>{
  if(event.target.dataset.mix==='effects')sound.play('select');
  if(event.target.id!=='starter-choice')return;
  sound.cast(event.target.value,Math.PI/2);
  setupDraft.weapon=event.target.value;
  get('starter-icon').src=weaponIcon(setupDraft.weapon);
  get('starter-description').textContent=starterDescription(setupDraft.weapon);
});
overlay.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
addEventListener('keydown',event=>{
  if(event.code==='Escape'&&!overlay.open&&game?.status==='running'){event.preventDefault();pause();}
});
// 部分桌面驱动也会报告十点触控。混合设备按最近一次真实指针切换。
let lastTouch=false;
addEventListener('pointerdown',event=>{
  const touch=event.pointerType==='touch';
  if(touch!==lastTouch){
    lastTouch=touch;
    if(!coarse.matches)syncViewport();
  }
},true);
function syncViewport(){
  const touch=coarse.matches||navigator.maxTouchPoints>0&&
    (lastTouch||/Android|iPhone|iPad|Macintosh|Mobile/i.test(navigator.userAgent));
  document.documentElement.classList.toggle('touch-layout',touch);
  if(touch&&matchMedia('(orientation: portrait)').matches){
    input.clear();
    pause();
    if(!rotate.open)rotate.showModal();
    return;
  }
  // 横屏后保留暂停页或原先的强化选择，不自动恢复战斗。
  if(rotate.open)rotate.close();
  if(renderer){renderer.resize();requestFrame();}
}
rotate.addEventListener('cancel',event=>event.preventDefault());
coarse.addEventListener('change',()=>{lastTouch=false;syncViewport();});
addEventListener('resize',syncViewport);
addEventListener('pageshow',syncViewport);
syncViewport();
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && game?.status==='running')pause();
});
saveUi();
