import {whirlTalent} from '../data/whirl.js';
import {damageClass} from '../engine/defenses.js';
import {bySkill as actives,swordArts} from '../data/swords.js';
import {schools} from '../data/skills.js';
import {weaponIcon} from '../data/art.js';

const integer=new Intl.NumberFormat('zh-CN',{maximumFractionDigits:0});
const rate=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:1,maximumFractionDigits:1});
const amount=n=>n>0&&n<1?'＜1':integer.format(n);

// 暂停与结算复用同一个快照，只在打开面板时排序和格式化。
export function damageReport(run){
  const stats=run.damageLog.snapshot(run.time);
  const rows=stats.rows.map(row=>{
    const sword=!!swordArts[row.id];
    const def=row.id===whirlTalent.id?whirlTalent:actives[row.id],school=schools[def.school],skill=run.active.get(row.id);
    const name=skill?.ultimate&&def.ultimate?def.ultimate:def.name;
    const tag=row.end!==null?'已用于融合':skill?.ultimate&&def.ultimate?def.name:school[0];
    const percent=row.share*100;
    const share=percent>0&&percent<.1?'＜0.1':rate.format(percent);
    return '<tr data-weapon="'+row.id+'" style="--accent:'+school[2]+'"><th scope="row"><div class="dmg-weapon">'+
      '<img src="'+weaponIcon(row.id)+'" alt=""><span><b>'+name+'</b><small>'+(def===whirlTalent?'天赋':sword?'剑术':tag)+' · '+(damageClass(row.id)==='physical'?'物理':'法术')+'</small></span></div></th>'+
      '<td>'+amount(row.damage)+'</td><td>'+rate.format(row.dps)+'</td><td>'+share+'%'+
      '<i class="dmg-track" aria-hidden="true"><i style="width:'+percent+'%"></i></i></td></tr>';
  }).join('');
  const other=[['角色特性与遗物',stats.trait],['全图炸弹',stats.bomb]].filter(([,n])=>n>0)
    .map(([label,n])=>label+' '+amount(n)).join('　·　');
  return '<section class="dmg-report"><header><h3>武器伤害统计</h3><span>按有效伤害排序</span></header>'+
    '<div class="dmg-summary"><span>武器总伤害 <b>'+amount(stats.total)+'</b></span><span>全局武器秒伤 <b>'+rate.format(stats.dps)+'</b></span></div>'+
    '<div class="dmg-rows" role="region" aria-label="武器明细，可滚动" tabindex="0"><table aria-label="武器伤害统计"><thead><tr><th scope="col">武器</th><th scope="col">总伤害</th>'+
    '<th scope="col">秒伤</th><th scope="col">占比</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
    (stats.rows.length>5?'<small class="dmg-count">共 '+stats.rows.length+' 件武器，可滚动查看明细</small>':'')+
    (other?'<p class="dmg-other">其他伤害　'+other+'（单列）</p>':'')+
    '<p class="dmg-note">秒伤按该武器的持有时间计算。占比以全局武器有效伤害为分母，排除溢出、角色特性、遗物和炸弹伤害。</p></section>';
}
