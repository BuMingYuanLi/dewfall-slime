import {drawEliteLinks} from './elite-art.js';
import {paintRoyalDew} from './royal-dew.js';
import {drawDoll} from './bunny-doll.js';
import {bondArt} from './bond-art.js';
import {drawSignatures} from './signature-art.js';
import {drawCreature} from './creature-models.js';
import {obstacle} from './low-poly.js';
import {drawFields} from './field-art.js';
import {drawFrontier} from './frontiers.js';
import {bakedPose} from './boss-frames.js';
import {duelFloor,rails} from './duel.js';
import {projectile,density,stamp} from './spell-paint.js';
import {muzzle} from './ink-kick.js';
import {bounce,closedEyes} from './slime-motion.js';
import {atmosphere,light} from './atmosphere.js';
import {mantle,telegraph} from './boss-visuals.js';
import {drawZones} from './encounters.js';
import { art, artUrl, url, animations, propSizes, weaponModels, weaponMounts } from '../data/art.js';
import { biomes } from '../data/stages.js';
import { SIZE } from './terrain.js';
import { paintGround,GROUND_W,GROUND_H } from './ground.js';
import { auraRadius, familiarCount, familiarDisplay, orbits } from './weapons.js';
import { actives } from '../data/skills.js';
import { paintWeather } from './weather.js';
import { bossMoves } from '../data/boss-actions.js';
import { bossPose, monsterPose } from './boss-rig.js';
import { monsterTypes } from '../data/monsters.js';
import { monsterMotion } from './monster-motion.js';
import { decal, paintFloor, paintEffects, warning, monsterWarning } from './effects.js';
import { buildingGround, interior, anchorBuilding } from './building-projection.js';

const Y=.71, TAU=Math.PI*2;
const images=new Map();
function load(path){
  if(!images.has(path)){
    const img=new Image();
    img.src=path;
    images.set(path,img);
  }
  return images.get(path);
}
export function preload(ids){
  return Promise.allSettled(ids.filter(id=>art[id]).map(id=>load(artUrl(id)).decode()));
}
const asset=id=>load(artUrl(id));

export class Renderer {
  constructor(canvas){
    this.canvas=canvas;
    this.ctx=canvas.getContext('2d',{alpha:false});
    this.tiles=new WeakMap();
    this.motion=matchMedia('(prefers-reduced-motion: reduce)');
  }
  resize(){
    const canvas=this.canvas;
    this.w=canvas.clientWidth;this.h=canvas.clientHeight;
    const memory=navigator.deviceMemory||8;
    this.dpr=Math.min(devicePixelRatio||1,memory<5?1.15:1.65,Math.sqrt(2300000/Math.max(1,this.w*this.h)));
    canvas.width=Math.max(1,Math.round(this.w*this.dpr));
    canvas.height=Math.max(1,Math.round(this.h*this.dpr));
    // Camera scale and interface scale are independent. Wide screens show
    // more of the world, while the HTML controls grow with available space.
    this.zoom=Math.max(.71,Math.min(1.12,this.w/1120+.19));
    // 手机横屏保留纵向闪避视野，平板仍使用宽屏镜头。
    if(document.documentElement.classList.contains('touch-layout'))
      this.zoom=Math.min(this.zoom,Math.max(.58,this.h/565));
    this.fieldZoom=this.zoom;
  }
  get size(){return {width:this.w/this.zoom,height:this.h/(this.zoom*Y)};}
  x(x){return (x-this.camera.x)*this.zoom+this.w/2;}
  y(y){return (y-this.camera.y)*this.zoom*Y+this.h/2;}
  visible(x,y,pad=0){
    const a=this.x(x), b=this.y(y);
    return a>=-pad && a<=this.w+pad && b>=-pad && b<=this.h+pad;
  }
  oval(x,y,rx,ry,color,stroke=0){
    const c=this.ctx;
    c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);
    if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke();}
    else {c.fillStyle=color;c.fill();}
  }
  sprite(id,x,y,size,{flip=false,stretchX=1,stretchY=1,tint='',alpha=1,img=null,mesh=null,tilt=0}={}){
    const c=this.ctx,image=img||asset(id);
    // 闭眼帧是缓存的画布，没有图片的 complete 和 naturalWidth 属性。
    const iw=image.naturalWidth??image.width,ih=image.naturalHeight??image.height;
    if(image.complete===false||!iw||!ih)return;
    const w=size*this.zoom*stretchX,h=size*this.zoom*ih/iw*stretchY;
    c.save();c.translate(x,y);
    if(tilt)c.rotate(tilt);
    if(flip)c.scale(-1,1);
    if(tint)c.filter=tint;
    c.globalAlpha=alpha;
    if(mesh){
      const {padX,padY,canvas}=mesh;
      if(mesh.index!==undefined)c.drawImage(canvas,mesh.index*464,0,464,464,-w/2-w*padX,-h-h*padY,w*(1+padX*2),h*(1+padY*2));
      else c.drawImage(canvas,-w/2-w*padX,-h-h*padY,w*(1+padX*2),h*(1+padY*2));
    }else c.drawImage(image,-w/2,-h,w,h);
    c.restore();
  }
  frame(id,state,time){
    const animation=animations[id]?.[state]||animations.default[state];
    if(!animation?.frames?.length) return null;
    const index=Math.floor(Math.max(0,time)*animation.fps);
    const path=animation.frames[animation.loop===false?Math.min(index,animation.frames.length-1):index%animation.frames.length];
    const img=load(url(path));
    return img.complete&&img.naturalWidth?img:null;
  }
  actor(entry,isPlayer,t,defeat=0,articulate=false){
    const x=this.x(entry.x), y=this.y(entry.y), z=this.zoom;
    if(isPlayer&&entry.doll){drawDoll(this,entry,x,y,t,defeat);return;}
    const id=entry.art||'slime';
    const base=isPlayer?(id==='slimeGale'?63:52):entry.drawSize||entry.size;
    if(!isPlayer){
      const width=entry.boss?Math.min(base*(entry.enraged?1.06:1),this.w*.57/z,this.h*.392/z):base;
      if(drawCreature(this,entry,x,y,width,defeat))return;
    }
    const portrait=entry.boss?asset(id):null;
    const ratio=portrait?.naturalHeight/portrait?.naturalWidth||1;
    const size=entry.boss?Math.min(base*(entry.enraged?1.09:1),this.w*.61/z,this.h*.53/z/ratio):base;
    if(!isPlayer&&!entry.boss&&monsterTypes[entry.type]){
      const motion=monsterMotion(entry,defeat,this.motion.matches),profile=monsterTypes[entry.type];
      const frame=this.frame(id,motion.state,motion.frameTime);
      const mesh=articulate&&!defeat&&!frame?monsterPose(entry,asset(id),this.motion.matches):null;
      const shadeScale=Math.max(.58,1-motion.height*.013);
      this.oval(x,y,size*.37*z*shadeScale,size*.10*z*shadeScale,defeat?'#0718115b':'#07181193');
      if(entry.slow>0&&!defeat)this.oval(x,y,size*.35*z,size*.13*z,'#9fdbec77',1.25);
      this.sprite(id,x+motion.recoilX*z,y-(motion.height-motion.recoilY)*z,size,{
        flip:entry.flip!==(profile.anchors[3]===-1),tilt:motion.tilt,
        stretchX:1+motion.squash,stretchY:1-motion.squash,alpha:motion.alpha,
        tint:entry.hurt&&!defeat?'brightness(1.32) saturate(.83)':entry.tint,img:frame,mesh
      });
      return;
    }
    const jelly=isPlayer?bounce(entry,t,this.motion.matches):null;
    if(jelly)this.bounce=jelly;
    const movement=entry.moving&&!entry.action;
    const clock=(isPlayer?t:entry.age)*(movement?11:6);
    const wave=Math.sin(clock);
    const move=entry.action?bossMoves[entry.action.mode]:null;
    const windup=entry.action?.wind??move?.windup;
    const winding=move&&entry.action.time<windup;
    const state=defeat?'defeat':move?(winding?'charge':'attack'):entry.hurt?'hurt':entry.dash?'dash':entry.attack?'attack':movement?'move':'idle';
    // 纵向空间不足时压低跃起弧顶，保留脚底阴影与落点的距离。
    const lift=entry.lift?Math.min(entry.lift,Math.max(53,y/z-size*ratio-32)):0;
    const sway=entry.float?10+wave*5:Math.max(0,wave)*(movement?4:1.4);
    const height=(jelly?.height??(lift+sway))+defeat*18;
    const idleSquash=jelly?.squash??wave*(entry.float?.018:.011);
    const frameTime=move?entry.action.time-(winding?0:windup):defeat?defeat*.37:
      entry.hurt?(isPlayer?.27:.16)-entry.hurt:entry.dash?.21-entry.dash:entry.attack?.17-entry.attack:t;
    const frame=this.frame(id,state,frameTime)||(jelly?.blink?closedEyes(id,asset(id)):null);
    const mesh=!frame&&entry.boss?bakedPose(entry,portrait,defeat,this.motion.matches)||(!defeat?bossPose(entry,portrait,this.motion.matches):null):null;
    const squash=mesh?.body?.squash??idleSquash;
    const arrival=!defeat&&entry.arrival?1-entry.arrival/1.05:1;
    this.oval(x,y,size*.37*z*(jelly?.shadow??1),size*.10*z,'#07181193');
    if(isPlayer){
      light(this.ctx,'#71eaff',x,y-13*z,103*z,80*z,.34);
      this.oval(x,y,26*z,10*z,'#9aeaf79e',1.1*z);
    }
    const foot=y-(height+(1-arrival)*18)*z,tilt=jelly?.tilt??(entry.flip?-1:1)*(mesh?.body?.tilt??0);
    const flip=!entry.boss&&entry.flip;
    const alpha=defeat?1-defeat:.20+.80*arrival;
    // 巨型首领位于玩家前方时退透，让脚下的安全路线可见。
    const overlap=entry.boss&&this.hero&&entry.y>this.hero.y&&foot>this.y(this.hero.y)-42*z&&Math.abs(entry.x-this.hero.x)<size*.56&&
      (entry.y-this.hero.y)*Y<ratio*size+25;
    if(entry.action?.sweep){
      // 光束投影落在地面，胸口的聚能点跟随模型大小、朝向和悬浮动作。
      const center={overseer:.56,runner:.62,coil:.79,orbit:.68,sentinel:.68};
      entry.action.emitter={x:0,y:(foot-y)/z-size*ratio*(center[entry.art]??.55)};
    }
    if(entry.enraged)mantle(this,entry,asset,x,foot,size,size*z*ratio,alpha*(overlap?.54:1),flip,tilt);
    this.sprite(id,x,foot,size,{
      tilt,flip,stretchX:1+squash,
      stretchY:(1-squash)*(1-defeat*.27)*(.67+.33*Math.sqrt(arrival)),
      tint:entry.hurt?'brightness(1.38) saturate(.78)':entry.enraged?((entry.tint||'')+' saturate(1.45) contrast(1.1)').trim():entry.tint,alpha:alpha*(overlap?.81:1),img:frame,mesh
    });
  }
  heldWeapon(player,id,skill,index,time){
    const mount=weaponMounts[index];
    if(!mount)return;
    const [dx,dy,size]=mount, mirror=player.flip?-1:1,z=this.zoom;
    const since=time-(skill.firedAt??-5);
    const kick=this.motion.matches?0:Math.max(0,1-since/.16)**2;
    const angle=since<.25&&Number.isFinite(skill.angle)?skill.angle:(dx*mirror<0?Math.PI:0);
    const facing=Math.cos(angle)<0?-1:1;
    const x=this.x(player.x)+(dx*mirror-Math.cos(angle)*8*kick)*z;
    const y=this.y(player.y)+(-(this.bounce?.height||0)+dy-Math.sin(angle)*5.5*kick+Math.sin(time*7+index*.6)*1.8)*z;
    const image=load(artUrl(weaponModels[id]));
    if(!image.complete||!image.naturalWidth)return;
    const ratio=image.naturalHeight/image.naturalWidth;
    const width=Math.min(size+(id==='storm'?5:0),33/ratio)*z;
    const height=ratio*width;
    const turn=Math.atan2(Math.sin(angle)*Y,Math.abs(Math.cos(angle)));
    const c=this.ctx;
    // Each occupied mount has a flexible grip connected to the slime's body.
    const rootX=this.x(player.x)+dx*mirror*.56*z;
    const rootY=this.y(player.y)+(Math.max(-43,dy*.80)-(this.bounce?.height||0))*z;
    c.save();c.lineCap='round';
    c.beginPath();c.moveTo(rootX,rootY);
    c.quadraticCurveTo((rootX+x)/2,Math.max(rootY,y)+3*z,x,y);
    c.strokeStyle='#075b9bdc';c.lineWidth=4.4*z;c.stroke();
    c.strokeStyle='#6cddf8a6';c.lineWidth=1.45*z;c.stroke();
    c.restore();
    c.save();c.translate(x,y);c.rotate(turn*facing-kick*facing*.16);c.scale(facing,1);
    c.drawImage(image,-width/2,-height/2,width,height);
    // 发射闪光跟随手持层和后坐，不在史莱姆脚底生成。
    muzzle(this,id,since,width,height);
    c.restore();
  }
  pickup(item,time){
    const x=this.x(item.x),y=this.y(item.y);
    if(item.kind==='xp'){
      if(x<0||x>this.w||y<0||y>this.h) return;
      this.sprite('gem',x,y-2,8+Math.min(5,item.value*.5));
      return;
    }
    const chest=item.kind==='chest';
    this.oval(x,y,24*this.zoom,12*this.zoom,chest?'#e4cc6d66':'#b09ad866');
    this.sprite(item.kind,x,y-3+Math.sin(time*5+item.x)*3,chest?44:32);
  }
  indicator(prize){
    const px=this.x(prize.x),py=this.y(prize.y);
    if(px>46&&px<this.w-46&&py>110&&py<this.h-85) return;
    const angle=Math.atan2(py-this.h/2,px-this.w/2);
    const span=Math.min((this.w/2-31)/Math.max(.001,Math.abs(Math.cos(angle))),
      (this.h/2-100)/Math.max(.001,Math.abs(Math.sin(angle))));
    const x=this.w/2+Math.cos(angle)*span,y=this.h/2+Math.sin(angle)*span;
    this.oval(x,y,20,20,'#101a17e8');
    this.oval(x,y,20,20,'#f5d88d',1.5);
    this.sprite('chest',x,y+9,24/this.zoom);
  }
  draw(game){
    if(!this.w||!this.h) return;
    // 试炼场镜头留出宫主的头顶空间，离场还原设备原本的缩放。
    this.zoom=game.palace?Math.min(this.fieldZoom,Math.max(.43,Math.min(this.w/1460,this.h/1030))):this.fieldZoom;
    this.camera=game.camera;this.hero=game.player;
    if(game.duel){
      const f=Math.min(1,game.duel.age/.8)*(1-Math.min(1,(game.duel.exit||0)/.85));
      const target=Math.min(this.zoom,Math.max(.334,Math.min(this.w/1280,this.h/935)));
      this.zoom+=(target-this.zoom)*f;
      const d=game.duel,dx=Math.max(0,610-this.w/(2*this.zoom)),dy=Math.max(0,555-this.h/(2*this.zoom*Y));
      const axis=(k,r)=>game.camera[k]+(d[k]+Math.min(r,Math.max(-r,game.camera[k]-d[k]))-game.camera[k])*f;
      // 靠墙时跟随玩家，在状态栏下留出能看到角色头部的空间。
      const limit=(n,min,max)=>Math.max(min,Math.min(max,n));
      const top=Math.min(90,Math.max(53,this.h*.142))+this.zoom*60,bottom=Math.max(47,this.h*.12);
      const cy=axis('y',dy),py=(game.player.y-cy)*this.zoom*Y+this.h/2;
      this.camera={x:axis('x',dx),y:cy+(py-limit(py,top,this.h-bottom))*f/(this.zoom*Y)};
    }
    const c=this.ctx,z=this.zoom,t=game.time,size=this.size,p=game.player;
    c.setTransform(this.dpr,0,0,this.dpr,0,0);
    c.fillStyle=biomes[game.bio].base;c.fillRect(0,0,this.w,this.h);
    const chunks=game.world.stream(p.x,p.y,size.width,size.height);
    if(game.palace){
      const r=game.world.arena,art=asset('palaceFloor');
      const limit=(v,cap)=>Math.sign(v)*Math.min(Math.abs(v),Math.max(0,cap));
      this.camera={x:limit(game.camera.x,r+135-size.width/2),y:limit(game.camera.y,r+135-size.height/2)};
      const x=this.x(0),y=this.y(0),d=r*2.48*z;
      c.fillStyle='#050817';c.fillRect(0,0,this.w,this.h);
      if(art.naturalWidth)c.drawImage(art,x-d/2,y-d*Y/2,d,d*Y);
      c.strokeStyle='#e7b469ad';c.lineWidth=2;
      c.strokeRect(x-r*z,y-r*z*Y,2*r*z,2*r*z*Y);
    }
    const depth=[];
    for(const chunk of chunks){
      const x=this.x(chunk.cx*SIZE),y=this.y(chunk.cy*SIZE), w=SIZE*z,h=w*Y;
      if(x+w>0&&y+h>0&&x<this.w&&y<this.h){
        if(!chunk.texture&&!this.tiles.has(chunk)){
          const texture=document.createElement('canvas');
          texture.width=GROUND_W;texture.height=GROUND_H;
          this.tiles.set(chunk,paintGround(texture,chunk));
        }
        c.drawImage(chunk.texture||this.tiles.get(chunk),x,y,w+1/this.dpr,h+1/this.dpr);
      }
    }
    // 环境光在地面与碰撞物之间，地面预警始终画在上方。
    const tint={forest:'#76edba',desert:'#ffc465',city:'#65cee8',moon:'#d4adff',reef:'#2efcfa',frost:'#bef9ff',forge:'#ff8050',grove:'#ffbfdb'}[game.stageId]||'#85eadb';
    light(c,tint,this.x(p.x),this.y(p.y),525*z,349*z,.125);
    drawFrontier(this,game);
    drawFields(this,game,chunks);
    // Every tile must be down before shadows that cross a chunk boundary.
    for(const chunk of chunks){
      for(const prop of chunk.props){
        if(game.world.duelWalls&&Math.abs(prop.x-game.duel.x)<560&&Math.abs(prop.y-game.duel.y)<480)continue;
        const width=propSizes[prop.type]*prop.scale;
        const px=this.x(prop.x),py=this.y(prop.y),rise=prop.rise||1;
        if(rise===1&&(px< -width*z||px>this.w+width*z||py< -40))continue;
        if(rise===1&&py>this.h+width*z*2+36)continue;
        const model=obstacle(prop),image=model||asset(prop.skin||prop.type);
        // 固定正立面，按楼型控制层高；让高楼的投影和遮挡使用同一高度。
        const aspect=model?model.height/model.width:image.naturalWidth?image.naturalHeight/image.naturalWidth:2;
        const elevation=model?1:rise>1?Math.min(.98,rise*.665):prop.type==='pine'?(prop.skin==='pine'?1.4:1.1):1;
        const height=width*elevation*aspect;
        const building=rise>1&&prop.block;
        const pad=width*z+(building?height*z*.11:0);
        if(px< -pad||px>this.w+pad||py< -40||py-height*z>this.h+36)continue;
        const tall=prop.type==='pine'||rise>1||height>72;
        const foreground=tall&&prop.y>p.y&&(prop.y-p.y)*Y<height*.94&&Math.abs(prop.x-p.x)<width*.50;
        if(!building){
          light(c,'#040b18',px,py-3*z,width*z*1.56,width*z*.54,.68);
          if(model&&['iceShard','coral','lotus','kiln'].includes(prop.type)){
            const color={iceShard:'#88ffff',coral:'#ff886b',lotus:'#fca0ce',kiln:'#ff600a'}[prop.type];
            light(c,color,px,py-height*z*.41,width*z*1.8,width*z*1.7,.27);
          }
          if(prop.type==='crystal'||prop.type==='mushrooms'){
            light(c,prop.type==='crystal'?'#bc68ff':'#ffb65d',px,py-7*z,width*z*2.25,width*z*1.38,.24);
          }
        }
        if(building){
          buildingGround(this,prop.block,height*z);
          anchorBuilding(this,image,px,py,width*z,height*z);
        }
        else if(prop.block){
          const b=prop.block;
          const x=this.x(prop.x),y=this.y(b.bottom-(b.bottom-b.top)*.25);
          const radius=(b.right-b.left)*z/2;
          this.oval(x,y,radius*1.20,radius*.42,'#10161c52');
          this.oval(x,y-2*z,radius*.96,radius*.32,'#11171b77');
        }
        depth.push({y:prop.y,paint:()=>this.sprite(prop.type,px,py,width,{flip:!model&&!building&&prop.flip,stretchY:elevation,
          alpha:foreground?.40:1,img:image})});
      }
      if(chunk.room&&this.visible(chunk.room.x,chunk.room.y,390))interior(this,chunk,game,depth);
      if(chunk.item && !game.world.opened.has(chunk.key) && this.visible(chunk.item.x,chunk.item.y,40)){
        const box=chunk.item;
        const boxArt=game.stage.regions[0]+'Box';
        light(c,'#ffc454',this.x(box.x),this.y(box.y)-8*z,87*z,49*z,.32);
        this.oval(this.x(box.x),this.y(box.y),19*z,6*z,'#0007');
        depth.push({supply:true,y:box.y,paint:()=>this.sprite(boxArt,this.x(box.x),this.y(box.y),48)});
      }
    }
    if(game.duel){
      // 场外高楼、树冠和投影压在战场底下，避免遮住预警。补给箱仍可拾取。
      const layers=depth.splice(0).sort((a,b)=>a.y-b.y);
      for(const layer of layers)if(layer.supply)depth.push(layer);else layer.paint();
      duelFloor(this,game.duel,asset);
      rails(this,game.duel,asset);
    }
    const left=this.camera.x-size.width/2,top=this.camera.y-size.height/2;
    this.fxDensity=density(game);this.battleTime=game.time;
    paintFloor(this,game,asset);
    const chill=game.active.get('chill')||game.active.get('glacier');
    if(chill){
      const x=this.x(p.x),y=this.y(p.y),r=auraRadius(game,chill)*z;
      this.oval(x,y,r,r*Y,'#48a9d51e');
      this.oval(x,y,r,r*Y,'#b4eaff91',1.7*z);
      this.oval(x,y,r*.90,r*.90*Y,'#6bd4f044',1.1*z);
      if(game.active.has('glacier'))for(let i=0;i<3;i++){
        const a=i*TAU/3-t*.7;
        stamp(c,asset,'spring',x+r*.81*Math.cos(a),y+r*.81*Y*Math.sin(a)-9*z,32*z,39*z,.78);
      }
      for(let i=0;i<7;i++){
        const a=i*TAU/7+t*.42;
        stamp(c,asset,'ice',x+Math.cos(a)*r,y+Math.sin(a)*r*Y-7*z,21*z,22*z,.91);
      }
    }

    for(const [,items] of game.world.nearbyPickups(left-35,top-35,left+size.width+35,top+size.height+35)){
      for(const item of items){
        if(!this.visible(item.x,item.y,item.kind==='xp'?0:32))continue;
        if(item.kind==='xp')this.pickup(item,t);
        else depth.push({y:item.y,paint:()=>this.pickup(item,t)});
      }
    }
    for(const trap of game.traps){
      this.oval(this.x(trap.x),this.y(trap.y),15*z,9*z,'#f9a47166',1.25);
      this.sprite('weaponMine',this.x(trap.x),this.y(trap.y),27);
    }
    for(const sentry of game.sentries){
      if(!this.visible(sentry.x,sentry.y,65))continue;
      const sx=this.x(sentry.x),sy=this.y(sentry.y);
      if(sentry.id==='gong'||sentry.id==='hail'){
        // 回声仍在原地。蓝色细线标出命中半径，避免和橙色危险区混淆。
        const r=sentry.range*(1+(game.passive.get('still')||0)*.08)*z;
        const q=this.motion.matches?1:Math.max(.01,1-sentry.life/.45);
        this.oval(sx,sy,r,r*Y,'#71ddff48',1.4);
        this.oval(sx,sy,r*q,r*q*Y,'#bafaff99',1.6);
        continue;
      }
      this.oval(sx,sy,18*z,7*z,'#190f0d9d');
      depth.push({y:sentry.y,paint:()=>this.sprite(weaponModels[sentry.id==='sun'?'beacon':sentry.id],sx,sy,
        sentry.enhanced?38:34,{flip:Math.cos(sentry.angle)<0,stretchY:1+sentry.pulse*.38,
          alpha:Math.min(1,.4+sentry.life*1.2)})});
    }
    // Near the slime, articulate the closest attack windups. All enemies
    // still play the lightweight gait and attack phases wherever visible.
    drawEliteLinks(this,game);
    const morphs=new Set(game.targets.filter(e=>e.monsterAction&&this.visible(e.x,e.y,35))
      .sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,6));
    for(const e of game.targets){

      if(!this.visible(e.x,e.y,(e.drawSize||e.size)+100))continue;

      depth.push({y:e.y,paint:()=>this.actor(e,false,t,0,morphs.has(e))});
    }
    for(const fx of game.fx) if(fx.kind==='corpse'&&this.visible(fx.x,fx.y,100)){
      depth.push({y:fx.y,paint:()=>this.actor(fx.target,false,t,1-fx.life/fx.max)});
    }
    if(!p.doll&&p.dash>0) for(let i=3;i>0;i--){
      this.sprite(p.art,this.x(p.x-p.dx*i*18),this.y(p.y-p.dy*i*18),48-i*3,{alpha:.31-i*.06,flip:p.flip});
    }
    if(game.setup.hero==='blue'&&game.traitCount%3===2){
      for(let i=0;i<3;i++){
        const a=t*2+i*TAU/3;
        this.oval(this.x(p.x)+Math.cos(a)*28*z,this.y(p.y)+Math.sin(a)*12*z,3*z,4*z,'#91faff');
      }
    }
    // 首领大幅遮挡时把史莱姆和整套手持武器放到前景，保留脚下定位。
    const covered=game.targets.some(e=>e.boss&&e.y>p.y&&(e.y-p.y)*Y<e.drawSize*1.6&&Math.abs(e.x-p.x)<e.drawSize*.86);
    depth.push({y:covered?Infinity:p.y,paint:()=>{
      if(covered){
        this.oval(this.x(p.x),this.y(p.y),31*z,14*z,'#08213ec2');
        this.oval(this.x(p.x),this.y(p.y),31*z,14*z,'#ffe9a5',2*z);
        c.save();c.shadowColor='#ffefac';c.shadowBlur=6;
      }
      this.actor(p,true,t,game.status==='finished'&&p.hp===0?.55:0);
      if(covered)c.restore();
      if(!p.doll&&p.hp>0){
        let index=0;
        for(const [id,skill] of game.active){
          if(actives[id].school==='shot')this.heldWeapon(p,id,skill,index++,t);
        }
      }
    }});
    depth.sort((a,b)=>a.y-b.y).forEach(layer=>layer.paint());
    if(game.royalDew?.length)paintRoyalDew(this,game);
    // 保护脸部，脚底仍显示判定。场景、范围技能已在实体下方绘制。
    c.save();c.beginPath();c.rect(0,0,this.w,this.h);
    c.moveTo(this.x(p.x)+21*z,this.y(p.y)-22*z);
    c.ellipse(this.x(p.x),this.y(p.y)-(p.doll?35:22)*z,21*z,(p.doll?20:17)*z,0,0,TAU);
    c.clip('evenodd');
    if(p.shell){
      const x=this.x(p.x),y=this.y(p.y)-20*z;
      c.save();c.translate(x,y);c.scale(z,z);
      c.beginPath();c.moveTo(0,-30);c.lineTo(29,-14);c.lineTo(29,11);c.lineTo(0,26);
      c.lineTo(-29,11);c.lineTo(-29,-14);c.closePath();
      c.strokeStyle='#ffb89a';c.lineWidth=1.8;c.stroke();c.restore();
    }
    if(p.surge>0||p.fizz>0){
      const x=this.x(p.x),y=this.y(p.y),color=p.surge>0?'#92fff0':'#e1ff73';
      this.oval(x,y,34*z,13*z,color,1.4*z);
      for(let i=0;i<3;i++){
        const a=(this.motion.matches?0:t*7)+i*TAU/3;
        this.oval(x+34*z*Math.cos(a),y+13*z*Math.sin(a),3*z,3*z,color);
      }
    }
    if(game.passive.has('ward')&&!(p.wardWait>0)){
      const x=this.x(p.x),y=this.y(p.y)-20*z;
      this.oval(x,y,31*z,28*z,'#ffe79819');
      this.oval(x,y,31*z,28*z,'#ffe08ea6',1.4*z);
    }
    for(const e of game.targets){
      if((e.weakUntil>t||e.drainUntil>t)&&this.visible(e.x,e.y,55)){
        const x=this.x(e.x),y=this.y(e.y)-z*(e.boss?e.drawSize*.74:e.size*.86);
        c.save();c.translate(x,y);c.scale(Math.max(.8,z),Math.max(.8,z));
        c.beginPath();c.moveTo(-7,-4);c.lineTo(0,1);c.lineTo(7,-4);c.lineTo(7,1);c.lineTo(0,6);c.lineTo(-7,1);c.closePath();
        c.lineWidth=2;c.strokeStyle='#28112d';c.stroke();c.fillStyle=e.drainUntil>t?'#ff7682':'#d7a0ff';c.fill();c.restore();
      }
      if((e.freezeUntil>game.clock||e.rootUntil>game.clock)&&this.visible(e.x,e.y,60)){
        const ice=e.freezeUntil>game.clock;
        this.oval(this.x(e.x),this.y(e.y),e.size*.43*z,e.size*.23*z,ice?'#b6edff':'#93ed90',2*z);
      }
      if((!e.burn&&!(e.markUntil>t))||!this.visible(e.x,e.y,100))continue;
      const x=this.x(e.x),y=this.y(e.y)-z*e.size*.67;
      if(e.burn)decal(c,asset('fxEmber'),x+11*z,y,21*z,17*z,.94,Math.sin(t*10)*.4);
      if(e.markUntil>t)decal(c,asset('weaponThorn'),x-10*z,y,15*z,15*z,.88);
    }
    for(const id of game.active.keys()){
      if(!orbits[id])continue;
      for(let i=0;i<familiarCount(game.active.get(id));i++){
        const entry=familiarDisplay(game,id,i),x=this.x(entry.x),y=this.y(entry.y)-entry.lift*z;
        if(!this.visible(entry.x,entry.y,20))continue;
        this.oval(x,this.y(entry.y),13*z,6*z,'#ffd36f47');
        const model=id==='flock'?'moth':id==='stars'&&i%2?'sprite':id;
        this.sprite(weaponModels[model],x,y+6,model==='sprite'||model==='moth'?26:21,
          {tilt:entry.tilt||0,flip:(model==='fox'||model==='sun')&&entry.x>p.x,stretchX:model==='sprite'?1:.83+Math.abs(Math.sin(t*18+i))*.20});
      }
    }
    for(const shot of game.shots){
      if(shot.hostile||!this.visible(shot.x,shot.y,72))continue;
      const x=this.x(shot.x),y=this.y(shot.y)-8*z;
      c.save();c.globalAlpha=.44+.56*this.fxDensity;
      projectile(this,asset,shot,x,y,Math.atan2(shot.vy*Y,shot.vx),t);
      c.restore();
    }
    // 春蕊在高大树冠之后、敌方预警之前绘制，避免可收集目标被遮住。
    drawFrontier(this,game,true);
    paintEffects(this,game,asset);
    bondArt(this,game);
    atmosphere(this,game);
    paintWeather(c,this.w,this.h,t,game.stage.event.kind,game.event.intensity,this.motion.matches,game.event.angle);
    // 天气、伤害数字、召唤物都不能盖住预警。先铺地面预告，再画射线和敌弹。
    drawZones(this,game);
    drawSignatures(this,game);
    for(const e of game.targets){
      if(e.monsterAction&&this.visible(e.x,e.y,140))monsterWarning(this,e);
      if(!e.boss||!e.action)continue;
      if(!e.action.skill||['fan','nova'].includes(e.action.skill))warning(this,e,asset);
      telegraph(this,e,false,asset);
    }
    for(const e of game.targets)if(e.boss&&e.action)telegraph(this,e,true,asset);
    c.restore();
    for(const shot of game.shots){
      if(!shot.hostile||!this.visible(shot.x,shot.y,72))continue;
      const x=this.x(shot.x),y=this.y(shot.y)-8*z;
      const angle=Math.atan2(shot.vy*Y,shot.vx);
      projectile(this,asset,shot,x,y,angle,t);
    }
    if(game.prize)this.indicator(game.prize);
  }
}
