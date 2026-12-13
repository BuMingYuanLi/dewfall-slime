// 正交正立面：世界坐标的底边和地基同高，镜头移动不改变楼体角度。
// 利用真实剪影生成向后投射的阴影，不再用菱形底板。
const masks=new WeakMap();
export function buildingGround(view,block,height){
  const c=view.ctx,left=view.x(block.left),right=view.x(block.right),y=view.y(block.bottom);
  const depth=Math.min(height*.14,view.y(block.bottom)-view.y(block.top));
  const fade=c.createLinearGradient(0,y-depth,0,y+4);
  fade.addColorStop(0,'#020c1600');fade.addColorStop(.9,'#020914ce');fade.addColorStop(1,'#02091400');
  c.fillStyle=fade;c.fillRect(left,y-depth,right-left,depth+4);
}
export function anchorBuilding(view,image,x,y,width,height){
  if(!image.complete||!image.naturalWidth)return;
  let mask=masks.get(image);
  if(!mask){
    mask=document.createElement('canvas');mask.width=192;mask.height=384;
    const g=mask.getContext('2d');g.drawImage(image,0,0,192,384);
    g.globalCompositeOperation='source-in';
    const ink=g.createLinearGradient(0,0,0,384);
    ink.addColorStop(0,'#0410211f');ink.addColorStop(1,'#020b17b5');
    g.fillStyle=ink;g.fillRect(0,0,192,384);masks.set(image,mask);
  }
  const c=view.ctx;
  c.save();c.translate(x,y+view.zoom);c.transform(1,0,-.18,.22,0,0);
  c.drawImage(mask,-width/2,-height,width,height);
  c.restore();
}
export function interior(view,chunk,game,layers){
  const {x,y,type,layout=1}=chunk.room,c=view.ctx,z=view.zoom*layout;
  const px=view.x(x),py=view.y(y),p=game.player;
  const inside=Math.abs(p.x-x)<149*layout&&p.y>y-108*layout&&p.y<y+124*layout;
  const distance=Math.max(Math.abs(p.x-x)-140*layout,Math.abs(p.y-y)-115*layout);
  const opacity=inside?.07:Math.min(1,.07+Math.max(0,distance)/65);
  const sand=type==='pyramid'||type.startsWith('lodgeDesert');
  const trim=type.startsWith('lodgeReef')?['#62948c','#133c47']:type.startsWith('lodgeFrost')?['#9ebdd3','#2a4260']:type.startsWith('lodgeForge')?['#bc7353','#432733']:null;
  const stone=trim?trim[0]:sand?'#ac7844':type.startsWith('lodgeMoon')?'#746888':type.startsWith('lodgeCity')?'#596879':'#586251';
  c.save();c.translate(px,py);c.scale(z,z*.71);
  const shade=c.createRadialGradient(0,54,22,0,54,174);
  shade.addColorStop(0,'#080911cb');shade.addColorStop(1,'#08091100');
  c.fillStyle=shade;c.fillRect(-180,-120,360,340);
  c.globalAlpha=Math.min(1,(1-opacity)/.93);
  c.fillStyle=trim?trim[1]:sand?'#503829':type.startsWith('lodgeMoon')?'#28213c':'#203834';c.fillRect(-145,-104,290,216);
  c.strokeStyle=stone;c.lineWidth=2;
  for(let row=0;row<5;row++)for(let col=0;col<7;col++){
    c.strokeRect(col*36-126,-86+row*36,35,35);
  }
  for(const dx of [-108,108])for(const dy of [-63,61]){
    c.fillStyle='#101819';c.fillRect(dx-13,dy-12,26,28);
    c.fillStyle=stone;c.fillRect(dx-12,dy-21,24,26);
    c.strokeStyle='#ffe6ad66';c.strokeRect(dx-9,dy-18,18,19);
  }
  c.fillStyle='#111c29';c.beginPath();c.arc(0,0,51,0,Math.PI*2);c.fill();c.stroke();
  for(const wall of chunk.barriers){
    const w=(wall.right-wall.left)/layout,h=(wall.bottom-wall.top)/layout;
    const wx=(wall.left-x)/layout,wy=(wall.top-y)/layout;
    c.fillStyle='#141923';c.fillRect(wx,wy,w,h);
    c.fillStyle=stone;c.fillRect(wx,wy-13,w,h);
    c.strokeStyle='#ffdf9988';c.strokeRect(wx,wy-13,w,h);
  }
  c.strokeStyle='#dab97b';c.lineWidth=2;c.beginPath();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,r=i%2?26:49;
    c.lineTo(r*Math.cos(a),r*Math.sin(a));
  }
  c.closePath();c.stroke();c.restore();
  const used=game.world.opened.has('room'+chunk.key);
  // 旅舍在触发前只显示相同的金色封印。渲染层不读取事件种类或传送目标。
  if(!used&&inside){
    if(chunk.room.encounter===undefined)view.sprite('relicBox',px,py+9*z,48);
    else{
      const t=view.motion.matches?0:game.time;
      c.save();c.translate(px,py-12*z);c.scale(z,z);
      const halo=c.createRadialGradient(0,0,0,0,0,38);
      halo.addColorStop(0,'#ffde84aa');halo.addColorStop(1,'#ffae3700');
      c.fillStyle=halo;c.fillRect(-38,-38,76,76);
      c.rotate(Math.PI/4);c.strokeStyle='#ffdf94';c.lineWidth=1.8;
      c.strokeRect(-13,-13,26,26);c.fillStyle='#fff4c2';c.fillRect(-6,-6,12,12);
      for(let i=0;i<4;i++){
        c.rotate(Math.PI/2);
        c.fillRect(21+3*Math.sin(t*3),-2,4,4);
      }
      c.restore();
    }
  }
  layers.push({y:y+114*layout,paint:()=>view.sprite(type,px,view.y(y+110*layout),321*layout,{alpha:opacity})});
}
