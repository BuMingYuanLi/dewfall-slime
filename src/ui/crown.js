import {awakenSword,SWORD_COOLDOWN,SWORD_DURATION} from '../engine/citrus.js';
import {damageClass,defenseOf} from '../engine/defenses.js';
import {dollPortrait} from '../engine/bunny-doll.js';
import {artUrl} from '../data/art.js';

export const portrait=(hero,id)=>id==='yuzu'?dollPortrait():artUrl(hero.art);
export const typeLabel=(id,g)=>({physical:'物理',magic:'法术',true:'真伤'})[damageClass(id,g)];
export function resistance(id){
  const {armor,resist}=defenseOf(id);
  return '物防 '+Math.round(armor*100)+'%　法抗 '+Math.round(resist*100)+'%';
}

// 单独的触点负责王权。另一只手正在拖动摇杆时，也要响应非主指针。
export function crownSkill(button,active,sound){
  const name=button.querySelector('b'),label=button.querySelector('small');
  function update(g){
    button.hidden=g.setup.hero!=='yuzu';
    if(button.hidden)return;
    const left=Math.max(0,(g.player.trueUntil||0)-g.time);
    const wait=Math.max(0,(g.player.swordReady||0)-g.time);
    const state=left?'on':wait?'wait':'ready';
    if(button.dataset.state!==state){
      button.dataset.state=state;
      button.setAttribute('aria-disabled',String(wait>0));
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
    if(e.code!=='KeyE'||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    if(active()?.setup.hero==='yuzu'){e.preventDefault();use();}
  });
  return update;
}