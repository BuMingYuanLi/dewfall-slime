import {Gauntlet,route,canStart,trophy} from '../engine/gauntlet.js';
import {creaturePortrait} from '../engine/creature-models.js';
import {intel} from '../engine/encounters.js';
import {preload} from '../engine/render.js';
import {stages} from '../data/stages.js';
import {url} from '../data/art.js';

const total=route.length;
const count=i=>String(i).padStart(2,'0');
function shrine(entry,content){
  const stage=stages[entry.stageId],palace=entry.id==='palace';
  const accent=palace?'#cb9aff':intel(entry.type).color;
  return '<div class="shrine" style="--hue:'+accent+';--land:url(&quot;'+url('cover/'+stage.cover)+'&quot;)">'+
    '<div class="effigy" aria-hidden="true"><div></div><img alt="" src="'+creaturePortrait(entry.type)+'"></div>'+
    '<div class="shrine-info"><small>✦　'+(palace?'蚀星王宫':stage.name)+'　✦</small><strong>'+entry.name+'</strong>'+content+'</div></div>';
}

export function rushUI({current,modal,action,swap,showSource,leave,play}){
  let tour=null;
  function intro(){
    const g=current();
    if(tour||!canStart(g))return;
    modal('rush-intro','首领连战 · '+total+' 战',shrine(route[0],
      '<p>带上本局装备和遗物，依次挑战八章首领与蚀星宫主。每战满血开场，技能就绪，战败可重试本室。</p>'+
      '<p>全部通过才能'+(g.endless?'返回当前无尽进度':'回到章节结算')+'。中途放弃将结束本局。</p>'+
      '<div class="rush-buttons">'+action('rush-back','暂不挑战','secondary')+action('rush-start','进入连战')+'</div>'),false);
  }
  function back(){
    if(!tour&&canStart(current()))showSource();
  }
  function panel(g){
    if(g.rush)return '<p>首领连战　'+(g.rush.index+1)+' / '+total+'　·　通关后才能返回</p>'+
      (g.rush.gift?'<p>'+g.rush.gift.name+'　'+g.rush.gift.text+'</p>':'');
    if(canStart(g))return '<div class="rush-link">'+action('rush-open','首领连战　·　'+total+' 战')+'</div>';
    return g.endless?'<p>首领连战　·　装满主动与被动技能并全部升至 5 级后解锁</p>':'';
  }
  function room(g){
    if(!tour?.clear(g))return;
    const i=tour.cleared,entry=route[i-1],next=route[i];
    const relic=next&&trophy(tour.source,entry.id);
    modal('rush-room',tour.complete?'全首领制霸　·　'+total+' / '+total:'首领殿堂　·　'+count(i)+' / '+total,shrine(entry,
      '<div class="rush-progress" aria-label="已击败 '+i+' 位首领">'+route.map((_,n)=>'<i'+(n<i?' class="lit"':'')+'></i>').join('')+'</div>'+
      '<p>本战用时 '+g.clock.toFixed(1)+' 秒　·　剩余生命 '+Math.ceil(g.player.hp/g.player.maxHp*100)+'%</p>'+
      (next?'<p><b>'+relic.name+'</b>　下一战生效<br>'+relic.text+'</p>'+
          action('rush-next','下一战　·　'+next.name):
        '<p>八章首领和蚀星宫主已全部击败。</p>'+action('rush-return',tour.source.endless?'返回无尽模式':'回到章节结算'))),false);
    play(next?'prize':'win');
  }
  function lost(won,g){
    if(!tour||tour.current!==g)return;
    modal('rush-failed','连战失利　·　第 '+(tour.cleared+1)+' 战',shrine(route[tour.cleared],
      '<p>已通过 '+tour.cleared+' 战。本室可重新挑战，放弃将结束本局。</p>'+
      '<div class="rush-buttons">'+action('rush-abandon','放弃并结算','secondary')+action('rush-next','再战本室')+'</div>'),false);
    play('lose');
  }
  async function fight(){
    if(!tour||tour.complete||tour.current&&tour.current!==current())return;
    const entry=route[tour.cleared],land=stages[entry.stageId].regions[0];
    const g=tour.fight({room,finish:lost});
    if(!g)return;
    modal('loading','第 '+(tour.cleared+1)+' 战 · '+entry.name,'<p>正在进入首领战场…</p>',false);
    await preload(entry.id==='palace'?['palaceFloor']:['floor_'+land,'rail_'+land]);
    if(tour?.current!==g)return;
    swap(g,true);if(!g.palace)play('boss');
  }
  function start(){
    if(tour||!canStart(current()))return;
    tour=new Gauntlet(current());
    return fight();
  }
  function restore(){
    if(!tour?.complete||tour.current!==current())return;
    const g=tour.release();tour=null;
    swap(g,false);showSource();
  }
  function abandon(){
    if(!tour||tour.complete||tour.current!==current())return;
    const g=tour.source,session=tour;tour=null;
    swap(g,false);session.abandon();
    if(!g.endless)leave();
  }
  return {intro,back,panel,abandon,actions:{'rush-open':intro,'rush-back':back,'rush-start':start,
    'rush-next':fight,'rush-return':restore,'rush-abandon':abandon}};
}
