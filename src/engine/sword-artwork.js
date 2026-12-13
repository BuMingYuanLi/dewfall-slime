import {drawBlades} from './sword-blades.js';
import {drawSigil} from './sword-sigils.js';

// 投影只做一次。剑气前缘、三次落剑和羁绊追斩采用各自的实战时钟。
export function paintSwordArt(view,fx,x,y,t){
  if(!(fx.r>0))return false;
  const c=view.ctx,z=view.zoom,q=view.fxDensity??1;
  const calm=!!view.motion?.matches,detail=!calm&&q>.58;
  const royal=view.hero?.trueUntil>view.battleTime;
  const fade=fx.weaponId==='bladeWave'?1:Math.min(1,Math.max(0,(1-t)*3.5));
  c.save();c.translate(x,y);c.scale(z,z*.71);
  c.globalAlpha*=fade*(calm?.66:.58+.40*q);
  const painted=drawBlades(c,fx,t,calm,detail,royal)||drawSigil(c,fx,t,calm,detail,royal);
  c.restore();return painted;
}
