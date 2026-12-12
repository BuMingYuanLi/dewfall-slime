import {blockedBy,moveBody} from './barriers.js';
import {burst,dist} from './combat-core.js';
import {zone} from './encounters.js';

// 水道固定在世界坐标上。以中心线划分，负坐标和画面箭头使用同一套边界。
const lane=176;
const direction=y=>Math.floor(y/lane+.5)%2===0?1:-1;
const flow=y=>direction(y)*106;

// 所有临时数据跟随 event。在决斗清场、星门和王宫切换时一并释放。
export function travel(g,dt,vx,vy){
  const p=g.player,e=g.event;
  if(e.active){
    const kind=g.stage.event.kind;
    if(kind==='tide'&&!p.dash)vx+=flow(p.y)*e.intensity;
    if(kind==='glide'){
      if(p.dash){e.vx=0;e.vy=0;}
      else{
        const k=1-Math.exp(-dt*4.2);
        e.vx=(e.vx||0)*(1-k)+vx*1.32*k;
        e.vy=(e.vy||0)*(1-k)+vy*1.32*k;
        vx=e.vx;vy=e.vy;
        if(Math.hypot(vx,vy)>8)p.moving=true;
      }
    }
  }
  moveBody(p,vx*dt,vy*dt,g.world.barriers,13);
}

export function leaveFrost(g){
  if(!g.event.active||g.stage.event.kind!=='glide')return;
  (g.event.patches??=[]).push({x:g.player.x,y:g.player.y,until:g.clock+2.6});
}

// 优先选择一条无墙阻隔的径向路径。狭窄房间内逐步缩短半径。
function scatter(g){
  const p=g.player,flowers=[];
  for(let i=0;i<3;i++){
    let found;
    for(const radius of [213,154,95,52]){
      for(let j=0;j<16;j++){
        const a=g.event.angle+i*2*Math.PI/3+Math.ceil(j/2)*(j%2?1:-1)*Math.PI/8;
        const spot={x:p.x+radius*Math.cos(a),y:p.y+radius*Math.sin(a)};
        if(blockedBy(p,spot,g.world.barriers,13)||flowers.some(o=>dist(spot,o)<49))continue;
        found=spot;break;
      }
      if(found)break;
    }
    flowers.push(found||{x:p.x,y:p.y});
  }
  return flowers;
}

export function stepFrontier(g,dt){
  const e=g.event,p=g.player;
  switch(g.stage.event.kind){
    case 'tide':
      for(const mob of g.targets){
        if(!mob.dead&&!mob.float&&!mob.boss)
          moveBody(mob,flow(mob.y)*e.intensity*dt,0,g.world.barriers,mob.size*.18);
      }
      break;
    case 'glide':
      if(!e.patches?.length)break;
      e.patches=e.patches.filter(o=>o.until>g.clock);
      for(const mob of g.targets){
        if(mob.dead||mob.boss||!e.patches.some(o=>dist(mob,o)<92))continue;
        mob.slow=Math.max(mob.slow||0,.5);
        mob.slowPower=Math.max(mob.slowPower||0,.6);
      }
      break;
    case 'vent':
      if(g.clock>=(e.impact||0)&&e.end-g.clock>1.3){
        e.impact=g.clock+2.25;
        zone(g,p.x,p.y,104,1.25,'#ff9553','meteor',15);
        g.zones.at(-1).vent=true;
      }
      break;
    case 'bloom':
      e.flowers??=scatter(g);
      for(let i=e.flowers.length-1;i>=0;i--){
        const o=e.flowers[i];
        if(dist(o,p)>39||blockedBy(p,o,g.world.barriers))continue;
        e.flowers.splice(i,1);
        p.hp=Math.min(p.maxHp,p.hp+4);g.xp+=3;
        g.hooks.sound('xp',o);burst(g,o.x,o.y,58,'#ffb0da',.55,'fxLeaves');
        if(!e.flowers.length){
          p.dashWait=0;p.tailwind=Math.max(p.tailwind||0,8);
          g.hooks.notice('春蕊集齐','闪避已就绪，获得 8 秒疾风。');
        }
      }
  }
}

export function frontierLabel(g){
  const e=g.event;
  switch(g.stage.event.kind){
    case 'bloom':return ' '+(3-(e.flowers?.length??3))+'/3';
    case 'tide':return direction(g.player.y)>0?' →':' ←';
    case 'sand':return ' '+'→↘↓↙←↖↑↗'[Math.round((e.angle||0)*4/Math.PI)%8];
    default:return '';
  }
}

// 贴地绘制，避开怪物、角色和技能预警层。
export function drawFrontier(v,g,above=false){
  const e=g.event;
  if(!e.active||above!==(g.stage.event.kind==='bloom'))return;
  const c=v.ctx,z=v.zoom,t=v.motion.matches?0:g.time;
  c.save();
  switch(g.stage.event.kind){
    case 'tide':{
      const offset=v.size.height/2;
      const lo=Math.floor((v.camera.y-offset)/lane),hi=Math.ceil((v.camera.y+offset)/lane);
      c.lineWidth=2*z;c.lineJoin='round';
      for(let i=lo;i<=hi;i++){
        const y=v.y(i*lane),d=direction(i*lane),h=lane*z*.71;
        c.globalAlpha=.12*e.intensity;c.fillStyle=d>0?'#49eada':'#588eff';
        c.fillRect(0,y-h/2,v.w,h);
        c.globalAlpha=.48*e.intensity;c.strokeStyle='#9afff7';
        const phase=(d*t*80-v.camera.x)%150;
        c.beginPath();
        for(let x=(phase-150)*z;x<v.w+20;x+=150*z){
          for(const n of [0,9]){
            const a=x+n*d*z;
            c.moveTo(a,y-7*z);c.lineTo(a+7*d*z,y);c.lineTo(a,y+7*z);
          }
        }
        c.stroke();
      }
      break;
    }
    case 'glide':
      c.fillStyle='#a2faff17';c.fillRect(0,0,v.w,v.h);
      for(const o of e.patches||[]){
        c.save();c.translate(v.x(o.x),v.y(o.y));c.scale(z,z*.71);
        c.globalAlpha=Math.min(1,(o.until-g.clock)*2);
        c.fillStyle='#65d5ff59';c.strokeStyle='#baf9ff';c.lineWidth=2;
        c.beginPath();c.arc(0,0,92,0,Math.PI*2);c.fill();c.stroke();
        for(let i=0;i<6;i++){
          c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,72);
          c.moveTo(-13,57);c.lineTo(0,43);c.lineTo(13,57);c.stroke();
        }
        c.restore();
      }
      break;
    case 'bloom':
      for(const o of e.flowers||[]){
        c.save();c.translate(v.x(o.x),v.y(o.y));c.scale(z,z);
        c.strokeStyle='#ffeda2';c.lineWidth=2;
        c.beginPath();c.ellipse(0,0,38,25,0,0,2*Math.PI);c.stroke();
        c.translate(0,-16+3*Math.cos(t*3));c.rotate(t*.3);
        const petal=c.createRadialGradient(0,0,4,0,0,25);
        petal.addColorStop(0,'#ef6084');petal.addColorStop(.7,'#ffa7c7');petal.addColorStop(1,'#fff6c2');
        c.fillStyle=petal;c.strokeStyle='#fff3fb';
        for(let i=0;i<5;i++){
          c.rotate(Math.PI*.4);c.beginPath();c.ellipse(0,-12,7,12,0,0,Math.PI*2);c.fill();c.stroke();
        }
        c.fillStyle='#ffe680';c.beginPath();c.arc(0,0,8,0,Math.PI*2);c.fill();c.restore();
      }
      break;
  }
  c.restore();
}
