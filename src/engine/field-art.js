const TAU=2*Math.PI;
const tiles=new Map();

// 每种地标只绘制一次静态切面。以 64 为交互半径，投影与碰撞均按实际半径缩放。
function path(c,pts){
  c.beginPath();
  c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
}
function fill(c,color,...pts){
  path(c,pts);c.closePath();c.fillStyle=color;c.fill();
}
function line(c,color,width,...pts){
  path(c,pts);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function arc(c,color,width,r,start,end){
  c.beginPath();c.arc(0,0,r,start,end);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function plate(c,pts,top,edge,thickness){
  c.save();c.translate(0,thickness);fill(c,edge,...pts);c.restore();
  fill(c,top,...pts);
}
// 棱角形石块、叶片或晶片，脊线偏向左上方光源。
function facet(c,x,y,angle,w,h,top,side){
  c.save();c.translate(x,y);c.rotate(angle);
  fill(c,side,-w,0,-w*.43,-h,w*.69,-h*.68,w,h*.24,w*.22,h,-w*.67,h*.64);
  fill(c,top,-w,0,-w*.43,-h,w*.69,-h*.68,w*.36,h*.08,-w*.67,h*.64);
  c.restore();
}

function roots(c){
  plate(c,[-51,-6,-33,-42,7,-49,35,-31,48,-4,23,37,-13,48,-42,31],'#34482d','#1e2726',5);
  // 三条缠绕的主根和向外分叉的嫩梢。
  for(let i=0;i<3;i++){
    c.rotate(TAU/3);
    fill(c,'#523525',-9,7,-33,-13,-29,-40,-13,-59,-18,-29,-13,-18,11,-9,27,9,37,29,11,12);
    fill(c,'#ae7244',-8,1,-27,-14,-27,-34,-14,-58,-20,-27,-15,-14,10,-7,24,9);
    line(c,'#edb963',2,-26,-31,-23,-15,-9,-8);
    line(c,'#946341',5,-23,-17,-37,-16,-49,-24);
    facet(c,-44,-20,-.96,7,13,'#9ec957','#427745');
    facet(c,-22,-42,.45,5,12,'#c1e872','#5c923f');
    fill(c,'#84bd57',-5,-4,7,-18,20,-21,9,-13,4,1);
  }
  facet(c,0,-2,.3,10,13,'#d6ec7a','#76933d');
}

function mirage(c){
  const rim=[-57,7,-36,-35,-4,-51,38,-34,58,4,33,40,-11,51,-46,33];
  plate(c,rim,'#d18c4a','#804638',6);
  fill(c,'#ffda8c',-54,5,-32,-33,-3,-46,34,-31,53,4,26,26,-32,24);
  fill(c,'#edb35f',-53,5,-10,-16,6,-35,17,-9,48,1,31,32,-11,44,-40,29);
  fill(c,'#b8683e',-52,6,-19,13,-3,11,33,-6,54,5,31,7,-6,23,-36,23);
  line(c,'#ffedac',3,-50,0,-25,7,-3,7,31,-8,48,-4);
  line(c,'#ffdb81',3,-32,26,-11,31,15,24,36,16);
  line(c,'#fff3c7',2,-34,-14,-18,-21,-12,-31);
  // 虚影向两侧错位，中心保留与玩家相似的果冻轮廓。
  const echo=[-20,7,-17,-9,-8,-21,6,-22,16,-14,21,7,14,14,-10,15];
  for(const dx of [-12,12]){
    c.save();c.translate(dx,-5);fill(c,'#fff0cd66',...echo);c.restore();
  }
  fill(c,'#57babece',...echo);
  line(c,'#e6ffff',3,-20,6,-17,-9,-8,-21,6,-22,16,-14,21,7);
  for(const x of [-7,7])line(c,'#184357',4,x,-5,x,1);
  line(c,'#fffcea',3,-10,-13,-4,-17);
}

function relay(c){
  const base=[-52,-22,-33,-36,30,-36,52,-21,52,21,33,36,-32,36,-52,22];
  plate(c,base,'#52667b','#18273a',7);
  fill(c,'#1a3148',-39,-21,39,-21,39,21,-39,21);
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    line(c,'#a3bcc7',3,6,-33,29,-33,45,-21);
    line(c,'#243348',5,6,30,29,30,46,18);
    plate(c,[27,-28,39,-28,48,-19,48,17,40,24,27,24],'#819da8','#162330',5);
    for(const y of [-18,-7,4,15]){
      line(c,'#324051',9,28,y,46,y);
      line(c,'#45ccf1',5,28,y-1,46,y-1);
      line(c,'#c4feff',2,30,y-2,35,y-2);
    }
    c.restore();
  }
  fill(c,'#5498be',-22,-17,0,-26,22,-17,18,7,0,27,-18,7);
  fill(c,'#24446b',-17,-14,0,-21,17,-14,14,5,0,21,-14,5);
  fill(c,'#abfaff',4,-18,-11,2,-1,2,-5,15,11,-5,2,-5);
}

function gravity(c){
  // 暗核向下凹陷，旋臂从入口外缘逐步收窄。
  for(let i=0;i<3;i++){
    c.rotate(TAU/3);
    fill(c,'#342059',-6,9,-34,9,-54,-15,-49,-36,-25,-55,6,-60,-23,-40,-25,-26,-11,-16,11,-11);
    fill(c,'#7153ab',-17,2,-43,-13,-45,-31,-26,-50,5,-60,-22,-43,-33,-24,-8,-11);
    fill(c,'#c9a2ff',-42,-24,-28,-47,4,-60,-21,-45);
    facet(c,-45,12,.42,5,8,'#d59cff','#7953ba');
  }
  arc(c,'#231743',15,22,0,TAU);
  arc(c,'#9455ed',6,24,0,TAU);
  arc(c,'#c496ff',3,22,.1,2.68);
  c.beginPath();c.arc(0,0,20,0,TAU);c.fillStyle='#100d28';c.fill();
  arc(c,'#633f94',3,14,3.9,7.2);
}

function current(c){
  // 局部 +X 是冲刺方向。整块潮带在地面空间转向，再压缩纵轴。
  plate(c,[-55,0,-36,-28,-43,-38,-8,-33,6,-46,41,-28,60,0,36,25,9,44,-16,32,-44,34,-36,19],
    '#157596','#133d5c',4);
  for(const s of [-1,1]){
    c.save();c.scale(1,s);
    fill(c,'#1eabc1',-45,13,-22,18,-6,15,9,28,22,25,39,20,13,41,-14,29,-42,32,-33,23);
    line(c,'#6ae5ef',3,-47,26,-22,21,8,35,26,30,42,15);
    fill(c,'#d3fffa',-42,31,-24,24,-12,28,-24,28);
    line(c,'#81ffec',3,-51,11,-39,9,-29,12);
    c.restore();
  }
  for(const x of [-22,5,31]){
    fill(c,'#12476c',x-10,-23,x+15,2,x-10,27,x-15,21,x+1,3,x-15,-15);
    fill(c,x===31?'#fffad0':'#a5fff9',x-10,-26,x+14,-1,x-10,23,x-15,16,x,-1,x-16,-18);
  }
}

function mirror(c){
  plate(c,[-54,-6,-21,-48,28,-46,53,-14,48,23,16,50,-31,38],'#324678','#1f2949',6);
  // 各片间留暗缝，亮面沿同一方向反光。
  fill(c,'#6eb6de',-51,-6,-20,-45,-5,-14,-13,3,-45,17);
  fill(c,'#cff7ff',-16,-44,25,-42,12,-19,-3,-16);
  fill(c,'#698acb',29,-42,50,-12,40,8,15,-17);
  fill(c,'#99e4fe',-11,6,-3,-12,11,-15,37,11,9,25);
  fill(c,'#66bbed',-44,21,-15,8,8,29,14,45,-28,34);
  fill(c,'#b2d7ff',17,43,12,28,43,10,44,20);
  fill(c,'#ffffffb0',-34,-8,-13,-29,-11,-23,-30,2,-41,7);
  fill(c,'#f2ffff',-5,7,11,-9,18,-2,7,11);
  line(c,'#ebffff',3,-50,-7,-20,-46,25,-44,44,-20);
  facet(c,-40,24,.58,5,11,'#eaffff','#7dbadf');
  facet(c,44,-22,-.33,6,14,'#eaffff','#7dbadf');
}

function bellows(c){
  const rim=[];
  for(let i=0;i<10;i++){
    const a=TAU*i/10;
    for(const [d,r] of [[-.3,45],[-.17,58],[.13,58],[.25,45]]){
      rim.push(r*Math.cos(a+d),r*Math.sin(a+d));
    }
  }
  plate(c,rim,'#9b6853','#392431',6);
  arc(c,'#392736',11,40,0,TAU);
  arc(c,'#eb8750',4,43,3.34,5.98);
  arc(c,'#562e30',30,16,0,TAU);
  for(let i=0;i<5;i++){
    c.rotate(TAU/5);
    line(c,'#5a3b3a',5,0,-48,0,-53);
    arc(c,'#f98c36',5,32,.12,1.03);
  }
  fill(c,'#ff6b2c',-3,-29,13,-13,12,-4,21,-11,22,7,12,23,-7,27,-23,12,-19,-12,-12,-3,-4,-12);
  fill(c,'#ffda67',-2,-13,9,0,13,11,4,24,-6,22,-14,10,-11,0,-8,7);
  fill(c,'#fff3a0',2,0,8,13,0,22,-6,16);
}

function nectar(c){
  for(let i=0;i<7;i++){
    c.rotate(TAU/7);
    fill(c,'#24564b',0,-6,-22,-29,-17,-46,0,-60,16,-49,21,-35,9,-10);
    fill(c,i%2?'#6fb45f':'#4fa979',-5,-18,-18,-31,-15,-45,-1,-58,5,-30);
    line(c,'#afd974',2,0,-23,0,-49);
  }
  for(let i=0;i<5;i++){
    c.rotate(TAU/5);
    facet(c,0,-27,.11,13,18,'#ffbdba','#ca6998');
  }
  arc(c,'#85414d',14,18,0,TAU);
  arc(c,'#ffae46',4,22,0,TAU);
  fill(c,'#ffb321',0,-36,17,-7,18,7,11,18,-4,21,-16,12,-18,-2);
  fill(c,'#ffec6e',0,-36,4,-7,-3,10,-14,7,-15,-2);
  line(c,'#fffbd6',4,-11,-2,-6,-13);
}

// 每个交互面用四段细弧标明真实边界。冷却时改为暗边和逐渐续满的刻度。
const styles={
  roots:[roots,'#beef87'],mirage:[mirage,'#ffe4a1'],relay:[relay,'#78eaff'],gravity:[gravity,'#d4aeff'],
  current:[current,'#76ffe7'],mirror:[mirror,'#cbfaff'],bellows:[bellows,'#ffbe66'],nectar:[nectar,'#ffdf77']
};
function paint(c,kind,draw){
  if(typeof document==='undefined'){draw(c);return;}
  if(!tiles.has(kind)){
    const tile=document.createElement('canvas');
    tile.width=tile.height=208;
    const brush=tile.getContext('2d');
    brush.translate(104,104);brush.scale(1.5,1.5);
    brush.lineCap=brush.lineJoin='round';
    draw(brush);
    tiles.set(kind,tile);
  }
  const half=104/1.5;
  c.drawImage(tiles.get(kind),-half,-half,2*half,2*half);
}

function highlight(c,kind,t,color){
  if(kind==='gravity'){
    c.rotate(-t*.74);
    for(let i=0;i<3;i++){
      c.rotate(TAU/3);
      arc(c,'#e7d3ff',2,27,.13,.77);
    }
  }else if(kind==='current'){
    const x=((t*27)%26)-11;
    for(const side of [-1,1])line(c,'#edffff',2,x-21,side*34,x-11,side*35,x,side*39);
  }else if(kind==='relay'){
    const y=4*Math.sin(t*4);
    for(const s of [-1,1])line(c,'#b8ffff',2,33*s,0,26*s,y,23*s,-5,17*s,y);
  }else if(kind==='bellows'){
    c.rotate(t*.48);
    for(let i=0;i<4;i++){
      c.rotate(TAU/4);
      arc(c,'#ffe884',3,39,.1,.77);
    }
  }else{
    const x=Math.cos(t*.78)*27,y=-26+Math.sin(t*1.56)*6;
    fill(c,color,x,y-9,x+2,y-2,x+7,y,x+2,y+2,x,y+9,x-2,y+2,x-7,y,x-2,y-2);
  }
}

export function drawFields(view,g,chunks){
  if(g.terrainEnabled===false||g.palace||g.world.duelWalls)return;
  const c=view.ctx;
  for(const chunk of chunks){
    const f=chunk.feature;
    if(!f||!Object.hasOwn(styles,f.kind)||!view.visible(f.x,f.y,f.r*view.zoom+6))continue;
    const [draw,color]=styles[f.kind],state=g.fields?.get(chunk.key);
    const active=state?.until>g.clock,cooling=!active&&state?.ready>g.clock;
    const scale=f.r*view.zoom/64,still=view.motion.matches;
    const t=still?0:g.clock+Math.abs(f.angle||0);
    c.save();
    c.translate(view.x(f.x),view.y(f.y));c.scale(scale,scale*.71);
    c.lineJoin=c.lineCap='round';
    c.beginPath();c.arc(0,0,64,0,TAU);
    c.fillStyle=active?color+'52':'#0c14244d';c.fill();
    c.globalAlpha=cooling?.42:active?1:.91;
    c.save();
    if(f.kind==='current')c.rotate(f.angle||0);
    paint(c,f.kind,draw);
    if(!cooling&&!still)highlight(c,f.kind,t,color);
    c.restore();
    c.globalAlpha=1;
    arc(c,'#0d18269c',4,64,0,TAU);
    if(cooling){
      const fraction=Math.max(0,(g.clock-state.until)/Math.max(.001,state.ready-state.until));
      arc(c,'#a8bdcaad',2.5,64,-TAU/4,TAU*(fraction-.25));
    }else{
      c.globalAlpha=active?1:.78;
      for(let i=0;i<4;i++){
        const a=i*TAU/4;
        arc(c,color,active?3.5:2,64,a+.085,a+TAU/4-.085);
      }
      if(active){
        c.globalAlpha=still?.76:.72+.21*Math.sin(3*t);
        arc(c,'#fffbd6',2,60,0,TAU);
      }
    }
    c.restore();
  }
}
