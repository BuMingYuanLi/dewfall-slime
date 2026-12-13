import {battleKey,shortcutBlocked} from './input.js';
import {BREAK_AT,STAGGER} from '../engine/poise.js';
import {whirlPercent} from '../data/whirl.js';
import {awakenSword,SWORD_COOLDOWN,SWORD_DURATION} from '../engine/citrus.js';
import {damageClass,defenseOf} from '../engine/defenses.js';
import {dollPortrait} from '../engine/bunny-doll.js';
import {artUrl} from '../data/art.js';

export const portrait=(hero,id)=>id==='yuzu'?dollPortrait():artUrl(hero.art);
export const typeLabel=(id,g)=>({physical:'物理',magic:'法术',true:'真伤'})[damageClass(id,g)];
export function resistance(id,enemy){
  const {armor,resist,state}=defenseOf(id,enemy);
  return (state?state+' · ':'')+'物抗 '+Math.round(armor*100)+'%　法抗 '+Math.round(resist*100)+'%';
}
export function showGuard(node,boss){
  const current=defenseOf(boss.type,boss);
  const meter=node.parentElement?.querySelector('#poise-meter'),s=boss.poise;
  const broken=s?.left>0;
  if(meter){
    const ratio=broken?s.left/STAGGER:(s?.value||0)/BREAK_AT;
    const mark=Math.round(ratio*1000);
    if(mark!==meter.mark){
      meter.mark=mark;
      meter.style.setProperty('--poise',String(mark/1000));
    }
  }
  if(node.profile===current&&node.broken===broken)return;
  node.broken=broken;
  meter?.classList.toggle('staggered',broken);
  node.profile=current;
  node.dataset.phase=current.state;
  node.textContent=resistance(boss.type,boss)+(broken?'　易伤 10%':'　韧性减伤 20%');
}
export function giftList(hero,pause=false,level=1){
  const skill=hero.signature;
  const bonus=!skill?'':pause?'<span><b>专属 · '+skill.name+'</b>　Lv.'+level+
    '　常态 '+whirlPercent(level,false)+'%　王权 '+whirlPercent(level,true)+'%</span>'+
    '<span>'+skill.text+' 王权击杀掉落的经验球会自动飞回。战斗爽 · 升级自动选取增伤最高的战斗牌。</span>':
    '<span><b>✦ '+skill.name+'</b>　常态 10–35% · 王权 45–70%</span>';
  const gifts=hero.talents.map((v,i)=>'<span><b>'+(i?'Ⅱ ':'Ⅰ ')+(v?.name||'未配置')+'</b>'+(v?'　'+v.summary:'')+'</span>').join('');
  return pause?'<details class="pause-recipes"><summary>角色天赋 · '+hero.name+'</summary><p class="hero-gifts">'+gifts+bonus+'</p></details>':
    '<span class="hero-gifts">'+(hero.talents.some(Boolean)?gifts+bonus:'天赋　Ⅰ 空缺　Ⅱ 空缺')+'</span>';
}

// 单独的触点负责王权。另一只手正在拖动摇杆时，也要响应非主指针。
export function crownSkill(button,active,sound){
  const name=button.querySelector('b'),label=button.querySelector('small');
  const note=button.ownerDocument?.getElementById('royal-note');
  function update(g){
    if(note){
      const q=g.royalNotes;
      if(q?.length&&!(g.noteUntil>g.time)){
        const item=q.shift();
        note.textContent='Lv.'+item.level+'  ✦ '+item.name+' '+item.rank+'级';
        g.noteUntil=g.time+(q.length ? .92 : 1.85);
      }
      note.hidden=!(g.noteUntil>g.time);
      if(!note.hidden)note.style.opacity=Math.min(1,(g.noteUntil-g.time)*5);
    }
    button.hidden=g.setup.hero!=='yuzu';
    if(button.hidden)return;
    const left=Math.max(0,(g.player.trueUntil||0)-g.time);
    const wait=Math.max(0,(g.player.swordReady||0)-g.time);
    const state=left?'on':wait?'wait':'ready';
    if(button.dataset.state!==state){
      button.dataset.state=state;
      button.setAttribute('aria-disabled',String(!!left||wait>0));
      name.textContent=left?'真伤':wait?'冷却':'王权';
    }
    label.textContent=left||wait?Math.ceil(left||wait)+'s':SWORD_DURATION+'s';
    const ratio=left?left/SWORD_DURATION:1-wait/SWORD_COOLDOWN;
    button.style.setProperty('--charge',Math.round(ratio*100)+'%');
    button.classList.toggle('stolen',g.player.drainUntil>g.time);
  }
  function use(){
    const g=active();
    if(!g||!awakenSword(g))return;
    g.crownReveal=performance.now();
    sound.play('hero');update(g);
  }
  button.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    e.preventDefault();use();
  });
  button.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)use();});
  window.addEventListener('keydown',e=>{
    if(battleKey(e)!=='KeyE'||e.repeat||shortcutBlocked(e))return;
    if(active()?.setup.hero==='yuzu'){e.preventDefault();use();}
  });
  return update;
}