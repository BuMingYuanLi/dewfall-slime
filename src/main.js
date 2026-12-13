import {usingVoxels,switchModels} from './engine/voxel-core.js';
import {rushUI} from './ui/gauntlet.js';
import {showGuide,swordGuide} from './ui/guide.js';
import {showReveal,hideReveal} from './ui/reveal.js';
import {prepareSwordFX} from './engine/sword-prewarm.js';
import {portrait,crownSkill,typeLabel,resistance,showGuard,giftList} from './ui/crown.js';
import {requestRoyalDraft,stopRoyalDraft,rateDraft,cancelDraft} from './ui/draft-preview.js';
import {stickLayout} from './ui/stick-layout.js';
import {routeHint,bondPanel,bondPartner,recommendation,topNote,bondFlare} from './ui/bonds.js';
import {relicCard,relicPanel} from './ui/relics.js';
import {fieldStatus} from './engine/fields.js';
import {fieldTypes} from './data/fields.js';
import {frontierLabel} from './engine/frontiers.js';
import {creaturePortrait} from './engine/creature-models.js';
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
import {bySkill as actives,byTrait as passives,swordArts,swordText} from './data/swords.js';
import { actives as normalArts, schools, recipes, ACTIVE_SLOTS, PASSIVE_SLOTS, MAX_LEVEL } from './data/skills.js';
import { url, weaponIcon, passiveIcon, weaponModels, effectsArt } from './data/art.js';
import { heroes, DEFAULT_HERO } from './data/heroes.js';
import { rankNotes } from './data/weapon-ranks.js';
import { desktopControls } from './ui/desktop.js';
import { Input, battleKey } from './ui/input.js';
import { Sound } from './ui/sound.js';
import { damageReport } from './ui/damage-report.js';

const get=id=>document.getElementById(id);
const overlay=get('overlay'), dialogBody=get('dialog-body'), home=get('home'), field=get('playfield');
const sound=new Sound();
const updateCrown=crownSkill(get('crown-skill'),()=>game?.status==='running'&&!overlay.open&&!rotate.open?game:null,sound);
const save=readSave();
let setupDraft={hero:DEFAULT_HERO,weapon:heroes[DEFAULT_HERO].weapon},setupStage='';
let game, renderer, raf=0, previous=0, dialogType='', options=[], chestTimer=0, noticeTimer=0, slotKey='';
const rotate=get('rotate-screen'), coarse=matchMedia('(pointer: coarse)');
const battleActive=()=>game?.status==='running'&&!overlay.open&&!rotate.open;
addEventListener('keydown',skipReveal,true);
const input=new Input(get('joystick'),get('touch-dash'),battleActive);
const desktop=desktopControls(get('arena'),get('battle-keys'),battleActive,input);
input.resetDesktop=desktop.reset;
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
  cancelDraft();
  clearTimeout(chestTimer);
  dialogType='';
  if(overlay.open)overlay.close();
  // 选牌、传送等会在关闭窗口后同步恢复战斗状态。
  queueMicrotask(desktop.focus);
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
  if(id==='citrus')return '近身自动斩击，专属剑术池。点王权或按 E 开启。';
  const pair=partnerOf(id);
  return typeLabel(id)+' · '+actives[id].text+bondPartner(id)+(pair?'　搭配'+actives[pair.id].name+'可融合为'+actives[pair.to].name+'。':'');
}

function selectLoadout(stageId){
  if(!stages[stageId])return;
  setupStage=stageId;
  const hero=heroes[setupDraft.hero];
  const cards=Object.entries(heroes).map(([id,entry])=>'<button class="hero-card" data-hero="'+id+
    '" aria-pressed="'+(id===setupDraft.hero)+'" style="--hero-color:'+entry.color+
    '"><img src="'+portrait(entry,id)+'" alt=""><strong>'+entry.name+'</strong><small>'+entry.nameTrait+'</small></button>').join('');
  const royal=setupDraft.hero==='yuzu';
  const weapons=royal?'<option value="citrus">斜月剑舞 · 物理</option>':Object.keys(schools).filter(key=>key!=='fusion').map(key=>
    '<optgroup label="'+schools[key][0]+'">'+Object.entries(normalArts).filter(([,entry])=>entry.school===key).map(([id,entry])=>
      '<option value="'+id+'" '+(id===setupDraft.weapon?'selected':'')+'>'+entry.name+' · '+schools[key][0]+'</option>').join('')+'</optgroup>').join('');
  modal('setup','出发前整备','<p>'+(endless?'无尽模式':stages[stageId].chapter)+' · '+stages[stageId].name+'</p>'+
    '<div class="hero-roster" aria-label="选择角色">'+cards+'</div>'+
    '<p class="starter-passive"><img src="'+portrait(hero,setupDraft.hero)+'" alt=""><span><strong>角色特性 · '+
    (royal?'王权':hero.nameTrait)+'</strong><br>'+hero.trait+giftList(hero)+'</span></p>'+
    '<label class="starter-weapon"><img id="starter-icon" src="'+weaponIcon(setupDraft.weapon)+'" alt="">'+
    '<span>'+(royal?'专属剑术':'初始武器')+'<select id="starter-choice"'+(royal?' disabled':'')+'>'+weapons+'</select><small id="starter-description">'+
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
function guide(){showGuide(modal);}

function optionInfo(option){
  if(option.kind==='passive'){
    const p=passives[option.id];
    return {name:p.name,icon:p.icon,image:passiveIcon(option.id),accent:'#d9e8b2',desc:p.text,tier:(option.id.startsWith('sword')?'心法':'被动')+' · Lv. '+option.level};
  }
  if(swordArts[option.id])return {name:actives[option.id].name,image:weaponIcon(option.id),accent:'#ffc578',
    desc:swordText(option.id,option.level),tier:'剑术 · Lv. '+option.level+' · '+typeLabel(option.id)};
  const a=actives[option.id],school=schools[a.school];
  const name=option.kind==='ultimate'?a.ultimate:a.name;
  const desc=option.kind==='ultimate'?a.evolved:option.kind==='active'&&option.level>1?
    rankNotes(option.id,option.level).join(' · '):a.text;
  const tier=option.kind==='fusion'?'融合 · 终极':option.kind==='ultimate'?'终极进化':school[0]+' · Lv. '+option.level;
  return {name,icon:school[1],image:weaponIcon(option.id),accent:school[2],desc,tier:tier+' · '+typeLabel(option.id)};
}

const skillIcon=v=>v.image?'<img src="'+v.image+'" alt="">':v.icon;
function choices(chest,pool,changed){
  cancelDraft();
  options=pool;
  input.clear();
  sound.sync(game);
  sound.play(changed!==undefined?'reroll':chest?'box':'level');
  if(chest){
    const run=game;
    if(!options.length){
      modal('chest','首领宝箱','<div class="rewards">'+relicCard(run.latestRelic)+'<p role="status">已掌握的主动和被动技能均已满级。</p></div>',false);
      afterChestDelay(run,2900,()=>applyChoice());
      return;
    }
    // 先从合格技能中等概率抽一次，滚轴重复图标只用于呈现。
    const index=Math.floor(Math.random()*options.length),winner=options[index];
    const items=options.map(optionInfo);
    const cells=Array.from({length:33},(_,i)=>{
      const item=items[(index+i-26+32*items.length)%items.length];
      return '<span style="--accent:'+item.accent+'">'+skillIcon(item)+'</span>';
    });
    modal('chest','首领宝箱','<div class="rewards">'+relicCard(run.latestRelic)+'<div class="slot-window" aria-hidden="true">'+
      '<div id="reel">'+cells.join('')+'</div><i></i></div><p id="prize-result" role="status">正在抽取强化…</p></div>',false);
    afterChestDelay(run,110,()=>spin(run,winner));
    return;
  }
  modal('choice',game.relic?'秘藏 · 选择一项技能':'选择一项强化','<div class="draft-head"><span>等级 '+game.level+' · 武器 '+game.active.size+'/'+ACTIVE_SLOTS+
    ' · 被动 '+game.passive.size+'/'+PASSIVE_SLOTS+'</span>'+topNote(game)+'<span>剩余重抽 '+game.rerolls+' 次</span></div><div class="choices">'+options.map((o,i)=>{
    const v=optionInfo(o);
    return '<div class="draft-slot'+(changed===i?' replaced':'')+'"><button class="option" data-option="'+i+'" style="--accent:'+v.accent+'"><span class="glyph">'+skillIcon(v)+'</span><strong>'+v.name+'</strong><span class="tier">'+v.tier+'</span>'+recommendation(o,game)+'<span class="option-desc">'+v.desc+'</span>'+routeHint(o,game)+'</button>'+
      '<button class="redraw" data-action="reroll" data-index="'+i+'" aria-label="重抽'+v.name+'" '+(game.canReroll?'':'disabled')+'>↻ 重抽</button></div>';
  }).join('')+'</div>',false);
  rateDraft(game,options,dialogBody);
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
    afterChestDelay(run,1900,()=>applyChoice(winner));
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
  if(run.settled)return;
  run.settled={won,seeds};
  sound.sync(run);sound.play(won?'win':'lose');
  input.clear();
  save.seeds+=seeds;saveUi();
  if(won&&!run.endless)rush.intro();
  else showResult(run);
}
function showResult(run){
  const {won,seeds}=run.settled;
  const chapterIds=Object.keys(stages);
  const next=chapterIds[chapterIds.indexOf(run.stageId)+1];
  modal('result',run.endless?'无尽生存 · '+run.stage.name:won?run.stage.name+' · 通关':heroes[run.setup.hero].name+'回到了营地','<p>'+(
    run.endless?recordSurvival(run):won?'已击败本章全部首领。':'林种已经带回营地，可用来强化下一次冒险。')+
    '</p><div class="results"><div><b>'+timeText(run.clock)+'</b><span>探索时长</span></div><div><b>'+run.kills+'</b><span>击败敌人</span></div><div><b>+'+seeds+'</b><span>获得林种'+(run.seedBonus?'（含丰收 +'+run.seedBonus+'）':'')+'</span></div></div>'+(won?rush.panel(run):'')+bondPanel(run)+relicPanel(run)+damageReport(run)+'<div class="modal-actions">'+
    action('leave','回到营地','secondary')+action('retry','重新挑战',won&&next?'secondary':'primary')+
    (won&&next?'<button class="primary" data-stage="'+next+'">进入下一章</button>':'')+'</div>',false);
}

function hud(){
  updateCrown(game);
  sound.sync(game);
  const p=game.player;
  get('level').textContent='Lv. '+game.level;
  get('health-text').textContent=Math.ceil(p.hp)+' / '+p.maxHp;
  get('health-fill').style.width=Math.max(0,p.hp/p.maxHp)*100+'%';
  get('hud').classList.toggle('low-life',p.hp/p.maxHp<=.25);
  get('xp-fill').style.width=game.xp/game.threshold*100+'%';
  get('phase').textContent=game.rush?'连战':game.palace?'蚀星王宫':game.bio==='marsh'?'雾沼 · '+(game.setup.hero==='gale'?'免疫':'减速'):game.endless?'无尽 · 第 '+(game.round+1)+' 轮':game.phase.name;
  const alert=get('incoming'),inc=game.incoming;
  alert.hidden=!inc;
  if(inc){
    const info=inc.age>=1.75,stamp=inc.id+info+!!game.palace;
    if(alert.dataset.stamp!==stamp){
      alert.dataset.stamp=stamp;
      const def=enemies[inc.id],m=intel(inc.id);
      alert.style.setProperty('--accent',m.color);
      alert.innerHTML=info?'<img src="'+creaturePortrait(inc.id)+'" alt=""><div><b>'+(game.palace?throneName:def.name)+'</b><small>'+m.first+'　◆　半血 · '+m.second+'<br>'+resistance(inc.id)+'</small></div>':'<b>⚠　首领即将入场　⚠</b>';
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
  get('boss-count').textContent=game.rush?(game.rush.index+1)+' / '+game.rush.total:'首领 '+game.bossCleared+(game.endless?'':' / '+game.bosses.length);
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
    if(game.rush)get('kill-count').textContent=(game.rush.index+1)+' / '+game.rush.total;
    else if(document.documentElement.classList.contains('touch-layout'))get('kill-count').textContent=timeText(game.clock);
    get('boss-name').textContent=boss.name+(boss.enraged?' · Ⅱ ':' · Ⅰ ')+(boss.poise?.left>0?'失衡 '+(Math.ceil(boss.poise.left*10)/10).toFixed(1)+'s':boss.maneuver?.label||boss.action?.label||(boss.enraged?intel(boss.type).second:intel(boss.type).first));
    const ratio=Math.max(0,boss.hp/boss.maxHp)*100;
    get('boss-fill').style.width=ratio+'%';
    get('boss-percent').textContent=Math.ceil(ratio)+'%';
    showGuard(get('boss-guard'),boss);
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
    return '<span class="slot" data-skill="'+id+'" title="'+def.name+'" aria-label="'+def.name+'" data-tier="'+(s.ultimate?'✦':s.level)+'" style="--accent:'+school[2]+'"><img src="'+weaponIcon(id)+'" alt=""></span>';
  }).join('');
  get('passive-count').textContent='被动 '+passiveGear.length+'/'+PASSIVE_SLOTS;
  get('passive-slots').innerHTML=Array.from({length:PASSIVE_SLOTS},(_,i)=>{
    const entry=passiveGear[i];
    if(!entry)return '<span class="passive-slot" aria-label="空被动槽">·</span>';
    const [id,level]=entry,label=passives[id].name+' · Lv. '+level;
    return '<span class="passive-slot" data-tier="'+level+'" title="'+label+'" aria-label="'+label+'"><img src="'+passiveIcon(id)+'" alt=""></span>';
  }).join('');
}
// 特写只冻结模拟，绝不从 15 秒真伤窗口或首领预警倒计时中扣除。
function skipReveal(){hideReveal();if(game)game.crownReveal=null;}
addEventListener('pointerdown',skipReveal,true);
function loop(now){
  raf=0;
  if(!game||!renderer)return;
  if(rotate.open){pause();return;}
  const dt=previous?Math.min(.039,(now-previous)/1000):0;
  previous=now;
  const reveal=game.crownReveal==null||renderer.motion.matches?1:Math.max(0,(now-game.crownReveal)/820);
  if(reveal>=1){
    game.crownReveal=null;
    if(dt>0&&battleActive())desktop.step(game,renderer,dt);
    hideReveal();
    renderer.draw(game);
  }else showReveal(renderer,reveal);
  if(now-(game.lastHud||0)>80||game.status!=='running'){hud();game.lastHud=now;}
  if(game.status==='running'&&!overlay.open)requestFrame();
}
function requestFrame(){
  if(!raf)raf=requestAnimationFrame(loop);
}
function resetField(){
  stopRoyalDraft();hideReveal(true);
  game?.palace?.world?.dispose();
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
  const near=unique([heroes[setup.hero].art,'chest','gem',...(setup.hero==='yuzu'?[]:[weaponModels[setup.weapon]]),'waterBolt','fxWater','fxSigil',...landscape(startingBiome)]);
  await Promise.all([prepareGround(stage),setup.hero==='yuzu'&&prepareSwordFX(),Promise.race([preload(near),new Promise(resolve=>setTimeout(resolve,1600))])]);
  void preload(unique(['floor_'+stageId,'rail_'+stageId,'temple','pyramid','relicBox','forestBox','desertBox','moonBox','cityBox','reefBox','frostBox','forgeBox','groveBox','bomb','magnet','needleShot',...effectsArt,...(setup.hero==='yuzu'?[]:Object.values(weaponModels)),...stage.regions.flatMap(id=>[...landscape(biomes[id]),...wreckPools[id],...landscapeSkins(id)])]));
  field.hidden=false;home.hidden=true;
  game=new Run(stage,save.skills,{notice,royalDraft:requestRoyalDraft,bond:link=>bondFlare(game,link),portal:portalDialog,choice:choices,finish:result,sound:(...args)=>sound.at(game,...args),cast:(id,angle)=>sound.cast(id,angle)},setup);
  game.startStageId=game.stageId=stageId;
  get('hud-portrait').src=portrait(heroes[setup.hero],setup.hero);
  renderer=new Renderer(get('arena'));renderer.resize();
  closeModal();hud();requestFrame();
  sound.play('newMap');
  const keys='WASD / 方向键移动 · 空格闪避'+(setup.hero==='yuzu'?' · E 王权':'');
  const tip=document.documentElement.classList.contains('touch-layout')?'移动并闪避，武器会自动攻击。':keys;
  notice(stage.name,stage.music?stage.subtitle:tip);
}
function leave(){
  resetField();sound.sync(null);closeModal();field.hidden=true;home.hidden=false;
  document.querySelector('.hero .primary').focus({preventScroll:true});
}
function pause(){
  skipReveal();
  if(!game||game.status!=='running')return;
  game.status='paused';sound.sync(game);sound.play('pause');input.clear();
  pausedPanel();
}
const stickUI=stickLayout(overlay,field,modal,pausedPanel);
function modelLabel(){return '战斗模型 · '+(usingVoxels()?'体素':'经典')+'（点击切换）';}
function pausedPanel(){
  const routes=recipes.filter(r=>game.active.has(r.to)||r.from.some(id=>game.active.has(id))).map(r=>{
    const made=game.active.has(r.to);
    const parts=r.from.map(id=>actives[id].name+(made?'':game.active.has(id)?' Lv.'+game.active.get(id).level:'（未获得）'));
    const ready=r.from.every(id=>game.active.get(id)?.level===MAX_LEVEL);
    return '<div class="recipe-track"><img src="'+weaponIcon(r.to)+'" alt=""><span><strong>'+actives[r.to].name+'</strong>'+
      (made?' · 已融合':ready?' · 可抽取':'')+'<br>'+parts.join(' ＋ ')+'</span></div>';
  }).join('');
  const target=game.targets.find(e=>e.boss&&!e.dead);
  modal('pause','冒险暂停',action('model-style',modelLabel(),'secondary')+rush.panel(game)+(target?'<p>'+target.name+'　'+resistance(target.type,target)+'</p>':'')+giftList(heroes[game.setup.hero],true,game.level)+bondPanel(game)+relicPanel(game)+damageReport(game)+(game.setup.hero==='yuzu'?'<details class="pause-recipes"><summary>剑术与心法</summary>'+swordGuide()+'</details>':'<details class="pause-recipes"><summary>融合进度</summary>'+routes+'<p>双武器达到五级后，升级时有机会融合。</p></details>')+'<details class="pause-recipes"><summary>声音设置</summary>'+mixer()+'</details><div class="modal-actions">'+action('confirm-leave',game.rush?'放弃连战':'结束冒险','secondary')+stickUI.button+action('resume','继续冒险')+'</div>');
}
function resume(){
  if(!game||game.status!=='paused')return;
  previous=0;game.status='running';sound.sync(game);sound.play('resume');closeModal();requestFrame();
}

function dismiss(){
  if(dialogType==='rush-intro'){rush.back();return;}
  if(dialogType==='stick'){stickUI.cancel();return;}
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
    if(gate.kind==='palace')await preload(['palaceFloor']);
    else await Promise.all([prepareGround(stage),preload(['floor_'+gate.to,'rail_'+gate.to,gate.to+'Box',
      ...stage.regions.flatMap(k=>[...biomes[k].props,...(biomes[k].structures||[]),...wreckPools[k],...landscapeSkins(k)])])]);
    if(run!==game)return;
  }
  closeModal();input.clear();previous=0;
  resolvePortal(run,enter);hud();requestFrame();
}

const rush=rushUI({
  current:()=>game,modal,action,leave,play:cue=>sound.play(cue),
  showSource:()=>game.endless?pausedPanel():showResult(game),
  swap(run,startFight){
    cancelAnimationFrame(raf);raf=0;previous=0;slotKey='';
    closeModal();input.clear();hideReveal(true);
    get('notice').hidden=true;
    game=run;
    renderer.draw(game);hud();
    if(startFight){
      if(rotate.open||document.hidden)pause();
      else requestFrame();
    }
  }
});
const actions={
  ...rush.actions,
  'model-style':()=>{
    if(dialogType!=='pause'||game?.status!=='paused')return;
    switchModels();
    dialogBody.querySelector('[data-action="model-style"]').textContent=modelLabel();
    renderer.draw(game);
  },
  'move-stick':stickUI.open,'save-stick':stickUI.save,'reset-stick':stickUI.reset,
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
  'confirm-leave':()=>game.rush?modal('quit','放弃首领连战？','<p>这会结束本局，无法回到入场前的进度。</p><div class="modal-actions">'+action('close','继续挑战','primary')+action('settle','确认放弃','secondary')+'</div>'):modal('quit','结束本次冒险？','<p>已捡到的林种会计入营地，本局技能和进度将结算。</p><div class="modal-actions">'+action('close','返回','secondary')+action('settle','结算冒险')+'</div>'),
  settle:()=>game.rush?rush.abandon():game.finish(false),
  sound:()=>{
    sound.toggle();
    soundUi();
    if(battleActive())desktop.focus();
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
  if(data.stage){if(dialogType==='result')leave();selectLoadout(data.stage);}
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
  if(battleKey(event)==='Escape'&&!overlay.open&&game?.status==='running'){event.preventDefault();pause();}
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
