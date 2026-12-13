// 轨迹只接管我方技能产生的连线。轮廓、主色和切面色都按施法来源区分。
const inks={
  spark:['bolt','#b477ef','#ffe8a8'], storm:['bolt','#47bfed','#e6a4ff'],
  relay:['bolt','#9f78fd','#ffe689'],
  prism:['gem','#da80e2','#ffe2ee'],winter:['gem','#739ae9','#b6ffff'],
  shard:['gem','#39cfc3','#edffbd'],hail:['gem','#5cc2ee','#b3ffed'],
  thorn:['briar','#77b458','#ffe09b'],rose:['briar','#dc568c','#ffd7c2'],
  silk:['braid','#889fe2','#bdffff'],cocoon:['braid','#57cdbd','#f6eeff'],
  chime:['echo','#46cfbd','#fff6b9'],tuning:['echo','#faa342','#fff9bb'],
  echo:['echo','#9e83e2','#8cfff3'],
  owl:['star','#ad85ea','#fff1c0'],stars:['star','#e6aa59','#d6c5ff'],
  sprite:['star','#56d7a8','#ffef97'],
  finch:['wing','#f2af41','#fff6c7'],reaper:['wing','#bd6eac','#ffe388'],
  moth:['wing','#dda555','#fff3a6'],flock:['wing','#f38440','#feee98'],
  drake:['wing','#de73a5','#fff3c2'],faerie:['wing','#fa778f','#ffd8f2']
};
const unit=x=>Math.max(0,Math.min(1,x));

// 每个字形占一段。保留凿口、尖角与空隙，避免多条连锁交叠成连续亮带。
function shape(c,kind,x,y,w,h){
  switch(kind){
    case 'bolt':
      c.moveTo(x,y+h*.35);
      c.lineTo(x+w*.52,y-h*1.12);c.lineTo(x+w*.48,y-h*.23);
      c.lineTo(x+w,y-h*.4);c.lineTo(x+w*.35,y+h*1.06);
      c.lineTo(x+w*.43,y+h*.11);
      break;
    case 'gem':
      c.moveTo(x,y);c.lineTo(x+w*.29,y-h*.82);c.lineTo(x+w*.62,y-h*.69);
      c.lineTo(x+w,y);c.lineTo(x+w*.42,y+h*.81);c.lineTo(x+w*.21,y+h*.54);
      break;
    case 'briar':
      c.moveTo(x,y);
      c.quadraticCurveTo(x+w*.27,y+h*.48,x+w*.44,y-h*.1);
      c.lineTo(x+w*.36,y-h*1.36);c.lineTo(x+w*.68,y-h*.42);
      c.lineTo(x+w,y-h*.57);
      c.quadraticCurveTo(x+w*.46,y+h*.94,x,y);
      break;
    case 'braid':
      c.moveTo(x,y);
      c.quadraticCurveTo(x+w*.41,y-h*1.86,x+w,y);
      c.quadraticCurveTo(x+w*.57,y-h*.65,x+w*.36,y+h*.36);
      c.lineTo(x+w*.18,y+h*.72);
      break;
    case 'echo':
      c.moveTo(x+w*.07,y-h*1.12);
      c.quadraticCurveTo(x+w*1.69,y-h*.33,x+w*.22,y+h*1.18);
      c.lineTo(x,y+h*.65);
      c.quadraticCurveTo(x+w*.69,y,x,y-h*.74);
      break;
    case 'star':
      c.moveTo(x,y);c.lineTo(x+w*.39,y-h*.25);c.lineTo(x+w*.55,y-h*1.12);
      c.lineTo(x+w*.68,y-h*.24);c.lineTo(x+w,y);c.lineTo(x+w*.68,y+h*.22);
      c.lineTo(x+w*.49,y+h);c.lineTo(x+w*.4,y+h*.24);
      break;
    case 'wing':
      c.moveTo(x,y-h*.73);
      c.quadraticCurveTo(x+w*.31,y-h*1.15,x+w,y+h*.23);
      c.quadraticCurveTo(x+w*.27,y+h*.93,x+w*.04,y+h*.41);
      c.lineTo(x+w*.33,y+h*.16);c.lineTo(x+w*.09,y-h*.05);
      c.lineTo(x+w*.39,y-h*.11);
  }
  c.closePath();
}

export function drawLink(view,fx,asset,x,y,t){
  if(fx.kind!=='line'||fx.hostile||fx.elite||fx.bossType||!Object.hasOwn(inks,fx.weaponId))return false;
  const [kind,tone,light]=inks[fx.weaponId],c=view.ctx,z=view.zoom;
  const dx=view.x(fx.toX)-x,dy=view.y(fx.toY)-y,length=Math.hypot(dx,dy);
  if(length<2||t>=1)return true;
  const calm=view.motion?.matches,quality=view.fxDensity??1;
  const sparse=quality<.65||calm,detail=quality>=.82&&!calm;
  const hop=fx.hop||0,lag=Math.min(5,hop)*.035;
  // 连锁依次起笔，前段先收，最后一段停一拍。少动画模式固定在完整轮廓。
  const phase=calm?.42:unit((t-lag)/(1-lag));
  if(!calm&&t<lag)return true;
  const scale=Math.max(.55,z),count=Math.max(1,Math.min(sparse?4:9,Math.round(length/((sparse?46:29)*scale))));
  const head=Math.min(count,1+Math.floor(count*phase*3.7));
  const tail=Math.min(head-1,Math.floor(count*unit((phase-.51)*2.15)));
  const stride=length/count,spacing=Math.min(stride*.16,3.8*scale);
  const w=stride-spacing,side=hop%2?-1:1;
  const height=Math.min(w*.42,(sparse?4.8:7.2)*scale)*(kind==='echo'?1.24:1);
  const bow=Math.min(length*.14,(kind==='wing'||kind==='star'?24:kind==='briar'?15:7)*scale);
  const punch=calm?1:1+.33*unit(1-Math.abs(phase-.27)*6);
  c.save();c.translate(x,y-12*z);c.rotate(Math.atan2(dy,dx));
  c.lineJoin='round';
  c.globalAlpha=unit((.27+.73*quality)*unit((1-(calm?t:phase))*3.1));
  // 所有段合用一次描边和填充，拥挤时仅画主轮廓，不做逐段变换。
  for(let layer=0;layer<(sparse?1:2);layer++){
    c.beginPath();
    for(let i=tail;i<head;i++){
      const sign=i%2?-side:side,u=(i+.5)/count;
      const arc=4*u*(1-u);
      const px=stride*i+spacing*.5;
      const py=arc*bow*(kind==='bolt'||kind==='gem'?sign*.68:side);
      const h=height*sign*(i===head-1?punch:i%3===1?.75:.94);
      if(!layer)shape(c,kind,px,py,w,h);
      else{
        // 切面跟随每段朝向；声波留下开口，冰晶和电花保留锐角。
        c.moveTo(px+w*.21,py-h*.08);
        c.lineTo(px+w*.49,py-h*(kind==='echo'?.63:.49));
        c.lineTo(px+w*.61,py-h*.13);
        c.closePath();
      }
    }
    if(!layer){
      c.strokeStyle='#21192d';c.lineWidth=Math.max(1.85,scale*(sparse?3:3.9));c.stroke();
      c.fillStyle=tone;
    }else c.fillStyle=light;
    c.fill();
  }
  // 末端的两片碎墨沿法线弹出。只给前几跳加重音，远端留给命中特效。
  if(detail&&hop<3&&length>32*scale&&phase<.64){
    const fly=unit(phase/.64),px=stride*(head-.42);
    c.beginPath();
    for(let k=-1;k<=1;k+=2){
      const h=k*height*(1.26+fly*1.77);
      c.moveTo(px,h);c.lineTo(px-6*scale,h*1.34);c.lineTo(px-2*scale,h*1.51);
      c.closePath();
    }
    c.globalAlpha*=1-fly;c.lineWidth=scale*2.3;c.stroke();c.fillStyle=light;c.fill();
  }
  c.restore();
  return true;
}
