import {blockedBy} from './barriers.js';
import {frontierBosses} from '../data/frontier-enemies.js';
// 标记以施法时的世界位置为准。警告和命中读取同一组坐标。
import {hit} from './combat-core.js';
const TAU=2*Math.PI;
// 每一行分别指定形态名、配色、碎片、两套招式、召唤物、背饰宽度与挂点高度。
const profiles={
  scarlet:['菌群呼唤','绯翼孢潮','#ff6380','leaf','summon nova','spiral summon leap','mushroom',1.53,.84],
  hollow:['磐岩飞坠','崩山连震','#97e657','mine','leap quake','doubleLeap quake rush','golem',1.47,.81],
  dusk:['鳞粉旋舞','蝶梦追光','#da8bff','wing','spiral fan','laser spiral summon','wisp',1.64,.58],
  bramble:['荆棘奔袭','折返兽径','#efb64c','thorn','rush fan','trample leap rush','mushroom',1.23,.81],
  ancient:['树心唤灵','暮林贯光','#cf78ff','grove','summon quake spiral','twin summon doubleLeap spiral','golem',1.46,.9],
  duneScorpion:['尾刺突击','毒螯追猎','#ff7543','thorn','rush fan','summon trample spiral','scorpion',1.45,.77],
  sunWarden:['碎金震荡','烈阳扫射','#ffd052','sun','quake leap','laser doubleLeap nova','sandstone',1.65,.79],
  mirageKing:['蜃光折射','幻影突袭','#bc8fff','prism','laser fan','trample summon twin','mirage',1.48,.66],
  sandOracle:['祭火召仪','焚沙螺旋','#ff8926','fox','summon fan','spiral laser summon','mirage',1.8,.72],
  sphinx:['日蚀之眼','鹰翼交辉','#ffe390','sun','laser summon quake','twin trample spiral summon','sandstone',1.72,.74],
  overseer:['巡航扫描','交叉封锁','#ff7055','storm','laser fan','twin summon spiral','drone',1.5,.54],
  streetCrusher:['摆锤横扫','锁链重落','#ffb47a','mine','flail leap','doubleLeap flail rush','wreck',1.27,.72],
  runner:['履带碾压','超载追击','#ffb65f','fern','rush fan','trample laser rush','drone',1.49,.71],
  coil:['磁暴环流','反相放电','#54ffff','spark','spiral laser','twin spiral summon','static',1.98,.69],
  sentinel:['中枢火控','歼灭指令','#ff466e','storm','fan laser summon','twin trample summon quake','drone',1.65,.74],
  amethyst:['晶岩飞砸','晶群共鸣','#be7aff','winter','leap quake','summon doubleLeap quake','moonRock',1.33,.78],
  orbit:['轨道齐射','双轨切割','#86deff','meteor','fan laser','twin fan trample','moonEye',1.38,.78],
  luna:['寒月星旋','蝶影繁生','#73b5ff','frost','spiral summon','summon twin spiral','moonJelly',1.77,.61],
  eclipse:['蚀夜扑击','血月追魂','#ff4366','crescent','leap rush','trample doubleLeap summon','moonRock',1.21,.76],
  selene:['星海降临','月相轮转','#ffe594','meteor','summon spiral laser','twin doubleLeap summon spiral','moonEye',1.97,.72]
};
// 挂点跟随原图，招式、形态名和危险色由新关卡定义。
for(const [id,{model,first,second,color,base,awakened,minion}] of Object.entries(frontierBosses)){
  const {style,span,mount}=intel(model);
  profiles[id]=[first,second,color,style,base,awakened,minion,span,mount];
}
export function intel(id){
  const [first,second,color,style,base,awakened,minion,span,mount]=profiles[id];
  return {first,second,color,style,base,awakened,minion,span,mount};
}
export function nextMode(e){
  const m=intel(e.type),deck=(e.enraged?m.awakened:m.base).split(' ');
  return deck[e.tactic++%deck.length];
}
export function zone(g,x,y,r,wait,color,style,damage,owner=null){
  g.zones.push({x,y,r,wait,max:wait,color,style,damage,owner});
}
export function hazards(g,dt){
  g.zones=g.zones.filter(z=>{
    if(z.owner?.dead)return false;
    z.wait-=dt;
    if(z.wait>0)return true;
    g.hooks?.sound?.('boom',z,1.28);
    g.fx.push({kind:'signature',style:z.style,x:z.x,y:z.y,angle:0,r:z.r,life:.45,max:.45});
    // 炉火不触发武器被动，也不计入武器秒伤。
    if(z.vent)for(const mob of g.targets){
      if(!mob.boss&&!mob.dead&&Math.hypot(mob.x-z.x,mob.y-z.y)<z.r)hit(g,mob,mob.maxHp*(mob.isElite?.15:.65),z,null);
    }
    if(Math.hypot(z.x-g.player.x,z.y-g.player.y)<z.r&&
       (!z.aftershock||!blockedBy(z,g.player,g.world.barriers)))g.hurt(z.damage,z.physical?'physical':'magic');
    return false;
  });
}
export function drawZones(view,g){
  const c=view.ctx;
  for(const z of g.zones){
    if(!view.visible(z.x,z.y,z.r))continue;
    const t=Math.min(1,1-z.wait/z.max),r=z.r*view.zoom;
    c.save();c.translate(view.x(z.x),view.y(z.y));c.scale(1,.71);
    c.fillStyle=z.color+'35';c.strokeStyle=z.color;c.lineWidth=1.8;
    c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.stroke();
    c.lineWidth=3;c.strokeStyle='#fff5ca';c.beginPath();c.arc(0,0,r*(1-t),0,TAU);c.stroke();
    // 月球环境陨石保留独立的落点提示。
    const emblem={n:5,shape:'helix'};
    const count=emblem.n+2,step=TAU/count;
    c.rotate(t*(emblem.shape==='helix'?4:1.6));c.fillStyle=z.color;
    c.beginPath();
    for(let i=0;i<count;i++){
      const a=i*step;
      const reach=r*(emblem.shape==='trail'?.48:.61);
      c.lineTo(Math.cos(a)*reach,Math.sin(a)*reach);
      c.lineTo(Math.cos(a+step/2)*r*.21,Math.sin(a+step/2)*r*.21);
    }
    c.closePath();c.strokeStyle=z.color;c.globalAlpha=.65;c.lineWidth=1.6;c.stroke();c.globalAlpha=1;
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(-5,r);c.lineTo(0,r-10);c.lineTo(5,r);c.fill();}
    c.restore();
  }
}

