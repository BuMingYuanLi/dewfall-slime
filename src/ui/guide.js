import {whirlTalent} from '../data/whirl.js';
import {swordArts,swordTraits,swordPairs} from '../data/swords.js';
import {fieldTypes} from '../data/fields.js';
import {stages,enemies} from '../data/stages.js';
import {actives,passives,schools,recipes,PASSIVE_SLOTS,MAX_LEVEL} from '../data/skills.js';
import {weaponIcon,passiveIcon} from '../data/art.js';
import {bondGuide} from './bonds.js';
import {resistance,typeLabel} from './crown.js';

function damageGuide(){
  const tables=Object.values(stages).map(s=>'<details><summary>'+s.name+' · 双防</summary><table class="guard-table">'+
    [...s.mobs,...s.bosses,s.finalBoss].map(type=>'<tr><td>'+enemies[type].name+'</td><td>'+resistance(type)+'</td></tr>').join('')+'</table></details>').join('');
  return '<h3>攻击属性</h3><p>物理攻击受物抗减免，法术攻击受法抗减免。石甲怕法术，施法者怕物理。首领蓄力时强项抗性提高，收招时短暂露出破绽。血条下显示实时值，表内列出常态值。融合沿用第一件材料的属性。全图炸弹为物理，遗物与其他角色特性为法术。敌人的近战、冲撞通常为物理，弹幕和脉冲为法术。</p>'+
    '<h3>战斗爽</h3><p>王权期间升级会自动拿走预演增伤最高的战斗牌。左上角只显示等级和获得的技能，战斗继续。没有正增伤时也会选一张战斗牌。全是非战斗牌时手动选择。宝箱与秘藏规则不变。</p>'+
    '<h3>首领连战</h3><p>章节通关后自动邀请。无尽模式中，装满五项主动、五项被动并全部升到五级，就能从暂停菜单进入。八章共 40 战，最后挑战蚀星宫主。每战恢复生命和冷却，上一位首领的赠礼只持续一战。可重试本室，放弃则结束本局，打完 41 战才可返回。</p><h3>精英来袭</h3><p>第 25 秒起，最多同时在场两只。金冠两格甲、双倍经验，生命是下一位首领的三分之一。赤冠四格甲、四倍经验，生命是下一位首领的一半。单次命中最多破一格，连招可以连续破甲。精英射手会散射，重型怪会在地面留下余震。</p><p>护阵者还有护甲时，绿圈内普通怪受到的物理和法术伤害减少 35%。先打破它的金甲。决斗狂每次挨打后重抽两项抗性，标记中的物和法为当前减免百分比。</p><p>双生契合体共用一条血，打散后分成两只，各有半个首领的生命。铁魄物抗 90%、法抗 0，灵魄正好相反。击败一只会断契，另一只的双抗清零。王权真伤无视双抗。</p><h3>首领闪避</h3><p>每位首领轮换两套专属招式。部分落点会预判移动方向，预警出现后不再跟随。边缘亮起时准备闪避，留意后续重新点名的区域。</p>'+
    '<h3>韧性与失衡</h3><p>首领常驻 20% 全伤减免，包含真伤。命中积累破韧，重击比速射单段积累更多。条满打断当前招式，失衡 3 秒，无法移动或出招。期间保留常态双抗，减伤解除，额外受到 10% 伤害。已射出的飞弹仍需躲避。失衡结束后重新积累。第三战起及半血后的首领复起会优先发动专属招式，注意新的预警。</p>'+
    '<p>彩蛋角色魔王兔自带物理剑术「斜月剑舞」，交替斜斩并穿插横扫、竖劈。靠近敌人自动起手。点击王权或按 E，15 秒内所有攻击造成 1.5 倍真伤。暴击和羁绊加成先结算，再乘 1.5，无视物防和法抗。王权基础冷却 45 秒，从开启时起算。天赋「击杀回能」每击杀一敌减 1 秒，冷却完成后不储存。天赋「狂刃」在王权期间加快挥剑，普攻与七门剑术冷却减半，王权时破韧量增加 20%，不额外放大真伤。不影响王权、闪避和羁绊的独立冷却。绯红色的「真」表示穿防命中。</p>'+tables;
}
export function showGuide(modal){
  modal('guide','冒险图鉴','<h3>移动与战斗</h3><p>使用 WASD、方向键或触屏摇杆移动，按空格或闪避键加速避开攻击。法术自动施放。收集经验结晶，在三项随机强化中选择一项。</p>'+
    '<p>每张卡下方可单独重抽，每局共享两次基础机会，命运书签可增加次数。升级时更容易遇到已有武器的融合搭档。暂停后可查看当前配方进度。</p>'+
    '<p>连锁第一跳找不到邻近敌人时，伤害会部分回流到首个目标。同一轮齐射对同一敌人的后续弹体伤害降低，回镖返程重新计算。</p>'+
    '<h3>地形互动</h3><p>踏入亮起的地标，跃潮带需顺箭头移动。暗下后需等待恢复并重新进入。进入首领单挑或王宫时清除地标效果。</p>'+
    Object.values(fieldTypes).map(d=>'<p><strong style="color:'+d.color+'">'+d.name+'</strong>　'+d.text+' 每处间隔 '+d.recharge+' 秒。</p>').join('')+
    '<h3>地图事件</h3>'+Object.values(stages).map(s=>'<p><strong>'+s.name+' · '+s.event.name+'</strong>　'+s.event.description+'</p>').join('')+
    '<h3>旅舍与星门</h3><p>旅舍外观与奖励无关。从下方进入，走到中央揭晓随机事件。挑战模式只会遇到本地事件。无尽模式还可跨图或进入蚀星王宫，首领警报、战斗与领奖期间星门关闭。露滴身边出现三颗水珠时，下次闪避触发浪返。</p>'+
    damageGuide()+'<details><summary>魔王兔专属剑术与心法</summary>'+swordGuide()+'</details><h3>武器</h3><p>射击升级增加弹数和穿透，范围升级扩大半径并加快施放，连锁升级增加起始路数和每路跳跃，召唤升级增加绕身伙伴，放置升级延长存在时间、扩大射程并加快布设。</p>'+
    '<div class="book-tabs">'+Object.entries(schools).map(([id,s])=>'<button data-school="'+id+'" aria-pressed="'+(id==='shot')+'">'+s[0]+'</button>').join('')+'</div>'+
    '<div class="armory">'+Object.entries(actives).map(([id,d])=>{
      const school=schools[d.school];
      const info=d.school==='fusion'?recipes.find(r=>r.to===id).from.map(a=>actives[a].name).join(' ＋ '):'终极 · '+d.ultimate+'　'+d.evolved;
      return '<div data-branch="'+d.school+'" '+(d.school==='shot'?'':'hidden')+' class="armory-entry"><img src="'+weaponIcon(id)+'" alt=""><span><strong>'+d.name+'</strong><small>'+school[0]+' · '+typeLabel(id)+' · '+d.text+'</small><small class="book-detail">'+info+'</small></span></div>';
    }).join('')+'</div>'+
    '<h3>被动技能</h3><p>每局最多装备 '+PASSIVE_SLOTS+' 项被动，每项最高 '+MAX_LEVEL+' 级。格子满后，升级只会出现已装备的被动。</p>'+
    '<div class="armory">'+Object.entries(passives).map(([id,p])=>'<div class="armory-entry"><img src="'+passiveIcon(id)+
      '" alt=""><span><strong>'+p.name+'</strong><small>'+(p.universal?'通用 · ':'')+p.text+'</small></span></div>').join('')+'</div>'+
    bondGuide()+'<h3>终极与融合</h3><p>法术达到五级后，后续升级有机会出现终极状态。配方中的两门法术都达到五级后，有机会将它们融合为一个终极法术，占用一个装备槽。</p><ul>'+
    recipes.map(r=>'<li>'+r.from.map(id=>actives[id].name).join(' ＋ ')+' → '+actives[r.to].name+'</li>').join('')+
    '</ul><h3>战场与宝箱</h3><p>森林雾沼降低步行速度。沙尘暴会减速并沿箭头推动角色，闪避可挣脱。月球陨雨要躲开星标。遗迹和金字塔可从下方进入，触碰紫箱直接选技能。高楼、车辆、岩石等障碍物会挡住移动和飞弹。撞开或用飞弹打破普通宝箱，可获得全图炸弹或全图磁铁。首领宝箱必得对应的专属遗物，另随机强化一项未满级技能。遗物不占格、仅本局生效，重复时回复 18 点生命并增加 1 次重抽。</p>');
}


export function swordGuide(){
  const list=(items,passive)=>Object.entries(items).map(([id,s])=>'<div class="armory-entry"><img alt="" src="'+(passive?passiveIcon(id):weaponIcon(id))+'"><span><strong>'+s.name+(passive?'':' · '+typeLabel(id))+'</strong><small>'+s.text+'</small></span></div>').join('');
  return '<h3>专属天赋 · '+whirlTalent.name+'</h3><p>'+whirlTalent.text+'</p>'+
    '<p>随角色等级成长。1 至 11 级每级提升 2.5 个百分点，常态从 10% 升至 35%，王权从 45% 升至 70%。概率按可判定的普攻计算。两段各结算一次命中，依次造成标准斜斩伤害的 75%、95%。王权期间击杀的小怪会掉落自动飞回的经验球。</p>'+
    '<p>剑术和心法各有五格，每项最高五级。封锋和夺势取较强的减攻效果。</p><div class="armory">'+list(swordArts,false)+list(swordTraits,true)+'</div>'+
    swordPairs.map(b=>'<p>'+b.name+' · '+swordArts[b.a].name+' ＋ '+swordArts[b.b].name+'<br>'+b.text+'</p>').join('');
}
