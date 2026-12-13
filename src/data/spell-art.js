import {frontierBosses} from './frontier-enemies.js';
import {recipes} from './skills.js';

// 图案、色调、运动轨迹。融合直接从配方取两层，保证合成与视觉同步。
const base={
  shard:['gem','#85ffec','splinter'],gong:['wave','#66cbff','ripple'],
  silk:['ice','#adbeff','thread'],snare:['petals','#99f4ee','lotus'],
  finch:['wing','#ffe08e','flit'],scythe:['moon','#f6a5e4','sweep'],
  bolt:['wave','#54dfff','splash'], ring:['leaf','#b3ee67','bloom'],
  spark:['bolt','#cb85ff','fork'], mine:['spore','#ffb146','rise'],
  sprite:['spirit','#65ffcb','float'], needle:['leaf','#abf558','needle'],
  frost:['ice','#80daff','spike'], prism:['gem','#ffa7fe','facet'],
  bloom:['flame','#ffbf56','bud'], moth:['wing','#ffe58e','flutter'],
  chill:['ice','#ccfaff','orbit'], repeater:['spirit','#59e998','volley'],
  chime:['sound','#6ffff5','echo'], beacon:['dawn','#ffdc5d','sun'],
  crescent:['moon','#c0caff','sickle'], vortex:['leaf','#6cffbe','inward'],
  thorn:['vine','#ff7094','coil'], spring:['spring','#74dcff','jet'],
  fox:['flame','#ff8940','flare'], owl:['galaxy','#c3a3ff','star'],
  starbow:['comet','#ffe87e','arrow'], comet:['flame','#ffab49','fall'],
  tuning:['bolt','#ffd177','chord'], obelisk:['moon','#bb8fff','column'],
  drake:['dragon','#ff95cd','dive'], petal:['petals','#ff81c4','dance']
};
export const spells=Object.fromEntries(Object.entries(base).map(([id,part])=>[id,[part]]));
for(const {from,to} of recipes)spells[to]=from.map(id=>base[id]);

// 首领本体图案与觉醒纹样。危险边缘的颜色独立于主题，避免与友方混淆。
export const crests={
 scarlet:['spore','gate'],hollow:['crack','leaf'],dusk:['wing','galaxy'],bramble:['briar','claw'],ancient:['vine','eclipse'],
 duneScorpion:['claw','sand'],sunWarden:['sand','dawn'],mirageKing:['gem','eclipse'],sandOracle:['flame','gate'],sphinx:['dawn','wing'],
 overseer:['beam','gear'],streetCrusher:['gear','crack'],runner:['fire','gear'],coil:['bolt','beam'],sentinel:['gear','gate'],
 amethyst:['gem','ice'],orbit:['moon','beam'],luna:['ice','wing'],eclipse:['claw','eclipse'],selene:['galaxy','moon']
};
for(const [id,{crest}] of Object.entries(frontierBosses))crests[id]=crest;
export const textures=[...new Set([...Object.values(base).map(v=>v[0]),...Object.values(crests).flat()])];

