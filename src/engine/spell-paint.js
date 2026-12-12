export {drawShot as projectile} from './ink-shots.js';
import {drawBurst} from './ink-bursts.js';
import {contact} from './ink-kick.js';
import {actives} from '../data/skills.js';
import {spells,crests} from '../data/spell-art.js';
const TAU=Math.PI*2;

// 不使用加色叠加，避免多层光效堆成白斑。贴图未解码时仍有轨迹和判定线。
export function stamp(c,asset,name,x,y,w,h,opacity,angle=0){
  const img=asset('fxInk_'+name);
  if(!img?.naturalWidth||opacity<=0)return;
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=opacity;
  c.drawImage(img,-w/2,-h/2,w,h);c.restore();
}

export function density(game){
  const load=game.fx.length+game.shots.length*.6+game.dives.length*2;
  return Math.max(.36,1/(1+Math.max(0,load-18)*.025));
}

// 出招只读施放时间，避免用粒子队列重复计时或改变冷却。
// 细弧保留开口，印记绘制在实体和敌方警告下层。
export function casting(view,game,asset){
  const quality=view.fxDensity;
  if(quality<.64||view.motion.matches||!game.active?.size)return;
  const c=view.ctx,z=view.zoom,p=game.player;
  const x=view.x(p.x),y=view.y(p.y);
  for(const [id,skill] of game.active){
    const parts=spells[id],age=game.time-skill.firedAt;
    if(!parts||!(age>=0&&age<.27))continue;
    const u=age/.27,ease=1-(1-u)**3;
    const r=z*(22+24*ease),a=skill.angle??0;
    const {school,branches}=actives[id];
    const directed=school==='shot'||school==='chain'||branches?.includes('shot')||branches?.includes('chain');
    c.save();c.translate(x,y);c.scale(1,.71);c.rotate(a);
    c.globalAlpha=.77*quality*(1-u*u);c.lineCap='round';
    c.lineWidth=Math.max(1,z*(2.5-1.7*u));
    for(let i=0;i<parts.length;i++){
      const [name,color]=parts[i],rad=r+i*6*z;
      c.strokeStyle=color;c.beginPath();
      if(directed){
        // 射击和连锁向本次索敌方向展开双翼。
        for(const side of [-1,1]){
          c.moveTo(-rad*.57,side*rad*.47);
          c.quadraticCurveTo(rad*.55,side*rad*.99,rad*(.78+.45*ease),side*rad*.09);
        }
      }else{
        for(let j=0;j<3;j++){
          const start=j*TAU/3+(i?-1:1)*ease*.96;
          c.moveTo(rad*Math.cos(start),rad*Math.sin(start));
          c.arc(0,0,rad,start,start+1.14);
        }
      }
      c.stroke();
      if(quality>.78){
        const angle=directed?(i?-.32:.32):i*Math.PI+ease;
        stamp(c,asset,name,rad*Math.cos(angle),rad*Math.sin(angle),19*z,24*z,.83,angle);
      }
    }
    c.restore();
  }
}

// 大型技能在地面展开，直接命中在实体前景迸裂。敌方纹章沿用各自的双阶段图案。
export function impact(view,fx,asset,x,y,t){
  if(drawBurst(view,fx,asset,x,y,t)||contact(view,fx,asset,x,y,t))return;
  const c=view.ctx,r=fx.r*view.zoom;
  c.save();c.translate(x,y-(fx.r>50?0:12*view.zoom));
  if(fx.bossType){
    const [primary,second]=crests[fx.bossType];
    const size=r*(1+1.1*t*(2-t));
    if(fx.awakened)stamp(c,asset,second,0,0,size*1.18,size*.86,.77*(1-t),-t);
    stamp(c,asset,primary,0,-size*.16,size,size,.96*(1-t*t),fx.angle);
  }else stamp(c,asset,'comet',0,-r*(1-t),r*2,r*2,1-t);
  c.restore();
}
