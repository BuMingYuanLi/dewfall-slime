import {drawDoll} from './bunny-doll.js';
import {drawCutIn} from './royal-cutin.js';
import {paintSwordArt} from './sword-artwork.js';
import {drawContact} from './sword-contact.js';

// 执行真实绘制路径，不使用游戏的角色、事件列表或主画布。
const arts=[
  ['bladeWave',495,495/840,0,0],['bladeRing',200,.4,0,0],
  ['bladeRain',93,.62,155,22],['bladeBreak',183,.36,0,0],
  ['bladeWeak',82,.36,-131,10],['bladeDrain',42,.35,-92,-82],
  ['bladeEcho',46,.32,134,-97]
];
function* samples(view){
  const {ctx:c,hero:p,w,h}=view;
  const x=view.x(0),y=view.y(0);
  yield ()=>drawDoll(view,p,x,y,view.battleTime);
  yield ()=>drawCutIn(c,w,h,.63);
  for(const royal of [true,false]){
    const damageClass=royal?'true':'physical';
    p.trueUntil=royal?17:0;
    for(let i=0;i<4;i++){
      yield ()=>{
        view.battleTime=2.15+i*.1;
        p.whirlArcs=[{start:view.battleTime-.12,life:i%2?.33:.29,angle:-.13,royal,index:i%2,r:royal?182:140}];
        p.swordStep=i+1;
        p.swordPose={kind:i,angle:-.23,start:view.battleTime-.15,reach:120};
        drawDoll(view,p,x,y,view.battleTime);
        if(i===1)drawContact(view,{cutKind:'royalWhirl',angle:0,damageClass},x-40,y,.21);
        drawContact(view,{cutKind:i,angle:-.23,heavy:i===3,damageClass},x+60,y,.16);
      };
    }
    p.swordPose=null;
    for(const [weaponId,r,max,dx,dy] of arts){
      yield ()=>{
        const phase=weaponId==='bladeRain'?.52:.29;
        const fx={kind:'sword',weaponId,x:dx,y:dy,fromX:0,fromY:0,angle:-.23,
          r,max,life:max*(1-phase),start:2,bond:!royal};
        view.battleTime=2+max*phase;
        const tx=view.x(dx),ty=view.y(dy);
        paintSwordArt(view,fx,tx,ty,phase);
        drawContact(view,{cutKind:weaponId,angle:fx.angle,heavy:royal,damageClass},tx,ty,.18);
      };
    }
  }
}

async function warm(){
  const canvas=document.createElement('canvas');
  const w=canvas.width=640,h=canvas.height=320;
  const ctx=canvas.getContext?.('2d');
  if(!ctx)return;
  const hero={x:0,y:0,dx:1,dy:0,doll:true,flip:false,moving:false,swordStep:0,
    hp:100,maxHp:125,hurt:0,dash:0,trueUntil:0};
  const view={ctx,canvas,hero,w,h,zoom:1,dpr:1,motion:{matches:false},fxDensity:1,
    battleTime:2,x:x=>288+x,y:y=>204+y*.71};
  // 短任务允许浏览器穿插输入和首屏绘制，避免依赖后台暂停的 rAF。
  let budget=0,count=0;
  try{
    for(const draw of samples(view)){
      if(count>=4||performance.now()>=budget){
        await new Promise(resolve=>setTimeout(resolve,0));
        budget=performance.now()+2;
        count=0;
      }
      ctx.clearRect(0,0,w,h);
      draw();
      count++;
    }
  }finally{
    canvas.width=canvas.height=0;
  }
}

let task;
export function prepareSwordFX(){
  if(typeof document==='undefined'||!document?.createElement)return Promise.resolve();
  return task??=warm();
}
