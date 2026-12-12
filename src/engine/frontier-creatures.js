// 第五至八章。坐标单位为模型宽度的 1%，关节由动作时钟直接驱动。
// 所有附件跟随骨段末端，不修改战斗碰撞或世界坐标。
export function frontierCreature(m,id,a,p){
  if(id.startsWith('forge'))return forge(m,id,a,p);
  const {time,stride,swing,breath,wind,hit,air,rage,hurt}=a;
  const {base,light,dark,accent,gold,eye}=p;
  const lean=hit*6-wind*4-hurt*3,load=breath-5*wind+3*hit-2*a.recover;
  const spread=hit*5-wind*4+rage*2,beat=Math.sin(time*4.6);
  const pair=[-1,1],tau=2*Math.PI;
  const orb=(...args)=>m.orb(...args),rod=(...args)=>m.bone(...args);
  const bead=(at,r,col)=>orb(at,[r,r,r],col,6,4);
  function limb(root,joint,end,r,col,band=dark){
    rod(root,joint,r,r*.76,col);
    bead(joint,r*.98,band);
    rod(joint,end,r*.9,r*.61,col);
  }
  function eyes(y,z,dx,r,col=eye){
    for(const s of pair){
      m.eye([s*dx,y,z],r,col);
      const arch=1-.36*wind-.23*rage+.46*hurt;
      rod([s*(dx-r),y+arch*r,z+r*.6],[s*(dx+r),y+(1.35+hit*.39)*r,z+r*.39],.72,1.31,dark,5);
    }
  }
  // 中脊与两片斜面组成厚叶、鳐翼、冰晶等，叶尖可在三个方向独立摆动。
  function leaf(root,tip,width,col,lit,depth=3){
    const [x,y,z]=root,dx=tip[0]-x,dy=tip[1]-y,dz=tip[2]-z;
    const k=width/Math.max(1,Math.hypot(dx,dy)),cx=x+dx*.43,cy=y+dy*.43,cz=z+dz*.43;
    const l=[cx-dy*k,cy+dx*k,cz],r=[cx+dy*k,cy-dx*k,cz],ridge=[cx,cy,cz+depth];
    m.face([root,l,ridge],col);m.face([l,tip,ridge],lit);
    m.face([ridge,tip,r],col);m.face([r,root,ridge],lit);
  }
  function skirt(y,count,len,dx,col){
    for(let i=0;i<count;i++){
      const t=tau*i/count,c=Math.cos(t),s=Math.sin(t),wave=Math.sin(time*3+t);
      const root=[c*13,y,s*11+lean],joint=[c*(dx-6)+wave*3,y-len*.56,s*(dx-8)];
      const end=[c*(dx+spread)+s*6,Math.max(4,y-len+Math.abs(wave)*4+air*8),s*dx-c*7];
      limb(root,joint,end,4.8,col,base);
      rod(end,[end[0]+c*4,end[1]+5+wave*2,end[2]+s*3],3,.45,accent);
    }
  }
  function feet(y,dx,r,col){
    for(const s of pair){
      const step=s*stride,ankle=[s*(dx+2+air*4),r*.7+Math.max(0,step)*7+air*7,step*10+3];
      limb([s*(dx-2),y,0],[s*(dx+5),y*.61+step*4,6+s*swing*4],ankle,r,col,dark);
      orb(ankle,[r*1.1,r*.73,r*1.36],col);
    }
  }
  function crown(y,z,r,col,n=5){
    for(let i=0;i<n;i++){
      const t=i/(n-1)*2-1;
      leaf([t*r,y,z],[t*r*1.4,y+15+rage*3-6*Math.abs(t),z-2],3.9,col,light);
    }
    rod([-r,y,z],[r,y,z],2,2,gold);
    bead([0,y+1,z+2],3.4,accent);
  }

  if(id==='reefClaw'){
    const y=33+load+Math.abs(stride)*2,red='#ba474a',shell='#ff785e';
    orb([0,y,lean],[28,19,20],red,10,6);
    orb([0,y+5,lean-1],[25,16,18],shell);
    orb([0,y-7,lean+12],[18,10,10],'#ffcca1');
    for(const s of pair){
      for(let i=0;i<3;i++){
        const z=(i-1)*14,step=s*stride*(i===1?-1:1);
        limb([s*17,y-6,z*.74],[s*(32+4*i),y-4+step*5,z],
          [s*(39+i*3),3+Math.max(0,step)*8+air*9,z+step*9],4.7,red,shell);
        rod([s*(6+i*6),y+17-i,lean-5],[s*(7+i*8),y+23-i,lean-8],3,.1,'#fff3d0');
      }
      const top=[s*12,y+24+breath,lean+11];
      rod([s*8,y+9,lean+9],top,4,3.1,red);m.eye(top,5.1,eye);
      const x=36+spread*.7,h=y+8+wind*16-hit*7+s*swing*3,z=lean+22+hit*12;
      limb([s*20,y-4,8],[s*32,y-6+s*stride*5,14],[s*x,h,z],6.6,red,shell);
      orb([s*x,h,z],[11,12,10],shell);
      const gap=4+wind*6-hit*3+breath;
      for(const k of pair){
        const root=[s*(x+k*6),h+5,z],mid=[s*(x+k*(gap+4)),h+16,z+4];
        rod(root,mid,6,4.6,k>0?red:shell);
        rod(mid,[s*(x+k*gap-3),h+25+3*k,z+8],4.8,.4,'#ffeecc');
      }
    }
  }else if(id==='reefRay'){
    const y=51+load,flap=11*Math.sin(time*4.1)+wind*10-hit*7+3*swing;
    const blue='#236691',aqua='#5ff0e2';
    orb([0,y,lean],[20,16,27],blue);
    orb([0,y-7,lean+7],[17,11,21],'#c5fff1');
    for(const s of pair){
      const root=[s*7,y+5,lean+17],rear=[s*6,y,lean-23];
      const mid=[s*30,y+flap*.38+17,6],bottom=[s*30,y+flap*.25-18,-20];
      const tip=[s*53,y+flap+26+stride*s*5,-14+hit*13-8*a.walk],spine=[s*19,y+10+flap*.18,-4];
      m.face([root,mid,spine],aqua);m.face([root,spine,rear],blue);
      m.face([rear,spine,bottom],'#274973');m.face([spine,mid,bottom],base);
      const lobe=[s*45,y-6+flap*.61,0];
      m.face([mid,tip,lobe],'#299bb0');m.face([mid,lobe,bottom],'#4ad1c1');
      rod(mid,tip,1.8,.1,aqua);rod(tip,lobe,1.5,.9,aqua);
      leaf(bottom,[s*35,y-36+s*beat*4,-10],4,blue,aqua);
      orb([s*33,y+flap*.32+7,7],[4.6,5.7,2.3],blue);
      bead([s*33,y+flap*.32+7,9],2.9,aqua);
      for(let i=0;i<3;i++)bead([s*(19+i*5),y+8-i+flap*.21,5-i*2],1.6,'#d8ffff');
      limb([s*9,y,lean+19],[s*16,y+4,lean+28],[s*14,y+13+beat*3,lean+32],3.3,aqua,blue);
    }
    for(const s of pair){
      for(let j=0;j<3;j++){
        const x=s*(7+j*2);
        rod([x,y-6,lean+17-j*3],[x+s*3,y-4,lean+18-j*3],.83,.7,blue,5);
      }
      rod([s*5,y+8,lean+23],[s*12,y+9+wind*4,lean+18],1.2,1.8,blue,5);
    }
    eyes(y+5,lean+23,8,4.1);
    let joint=[0,y,lean-18];
    for(let i=1;i<=6;i++){
      const tip=[i*2.5*Math.sin(time*3-i*.6),y+6*i-i*i*1.97,-19-i*4];
      rod(joint,tip,4-i*.6,3.5-i*.55,blue);joint=tip;
    }
    bead(joint,2.1,aqua);
  }else if(id==='reefOracle'||id==='reefQueen'){
    const queen=id==='reefQueen',y=46+load,pearl='#fff1d0',scale=queen?'#209585':'#3564a0';
    skirt(y-5,queen?8:6,36,30,scale);
    rod([0,y-13,0],[0,y+12,lean],16,11,scale,9);
    orb([0,y+23,lean],[16,16,14],queen?'#8ce8d8':'#7caedf');
    orb([0,y+21,lean+10],[13,10,7],dark);eyes(y+22,lean+16,6,3.1,pearl);
    if(queen)crown(y+34,lean+7,13,gold);
    else{
      for(let j=0;j<4;j++)orb([j*2,y+33+j*5,lean],[17-j*3,6-j*.6,14-j*2],j%2?light:scale);
      bead([0,y+33,lean+15],4,pearl);
    }
    for(const s of pair){
      for(let j=0;j<(queen?5:3);j++){
        leaf([s*9,y+10,lean-7],[s*(24+j*5+spread),y+43-j*9+beat*2,-11+j],6.8,scale,j%2?pearl:accent);
      }
      const x=s*(30+spread),h=y+3+wind*12-hit*9+s*swing*4,z=lean+14+hit*8;
      limb([s*11,y+8,lean],[s*21,y-3+wind*5,7],[x,h,z],4.9,scale,gold);
      bead([x,h,z],4.8,light);
      if(s===1){
        const tx=x+5,ty=h+25;
        rod([x-6,h-31,z-4],[tx,ty,z+3],1.5,2,gold);
        if(queen){
          for(const k of [-1,0,1]){
            rod([tx,ty,z+3],[tx+k*7,ty+5,z+3],1.9,1.4,gold);
            rod([tx+k*7,ty+5,z+3],[tx+k*7,ty+17-Math.abs(k)*3,z+5],2.4,.1,pearl);
          }
        }else{
          orb([tx,ty+3,z+3],[7,8,7],accent);bead([tx,ty+4,z+9],3.7,pearl);
        }
      }else bead([x,h+9+2*beat,z],6+wind*2,pearl);
    }
    bead([0,y+4,lean+15],5,gold);bead([0,y+4,lean+19],3,accent);
  }else if(id==='reefSpire'){
    const y=33+load;
    skirt(y,7,29,29,'#227d8e');
    orb([0,y,lean],[21,17,18],base);eyes(y+2,lean+16,8,4.8);
    for(let i=0;i<3;i++){
      const j=[0,y+12+i*12,lean];
      rod(j,[0,j[1]+11,lean],19-i*3,15-i*3,i%2?light:'#327585',9);
      orb(j,[20-i*3,3,20-i*3],gold);
    }
    bead([0,y+54,lean],9,'#ffe892');
    for(const s of pair){
      const x=s*(37+spread),h=y+27+9*wind-8*hit+s*beat*3+s*swing*6;
      limb([s*15,y,lean],[s*30,y+9,3],[x,h,8],5.4,'#df7664',gold);
      rod([x,h-8,8],[x+s*10,h+1,5],2.4,1.7,'#fc9171');
      rod([x+s*10,h+1,5],[x+s*10,h+9,7],2,1.4,'#ffbc8e');
      bead([x,h+4,8],7+wind*1.5,accent);bead([x,h+4,14],3.8,'#fffad1');
    }
  }else if(id==='frostGiant'||id==='groveOak'){
    const wood=id==='groveOak',bark=wood?'#79503f':'#467cc4',face=wood?'#a0744b':'#9ceaff';
    const y=40+load,k=lean+1;
    feet(y,15,10,bark);
    rod([0,y-8,k],[0,y+24,k],16,25,bark,8);
    orb([0,y+17,k],[23,14,16],base);
    for(let j=0;j<3;j++)rod([0,y-6+j*6,k],[0,y-4+j*6,k],19+j,18+j,wood?dark:light,8);
    orb([0,y+32,k],[13,13,13],face);
    orb([0,y+31,k+8],[13,8,7],dark);eyes(y+32,k+14,5,3.3);
    leaf([0,y,k+24],[0,y+24,k+24],8,accent,light,5);
    for(const s of pair){
      const lift=wind*16-hit*10+s*stride*4;
      const shoulder=[s*21,y+21,k],elbow=[s*(33+spread),y+9+lift*.63,k+4];
      const fist=[s*(34+wind*5),y-5+lift,k+14+hit*15+s*swing*5];
      limb(shoulder,elbow,fist,10,bark,dark);
      orb(shoulder,[14,13,13],face,7,4);
      orb(fist,[12,13,13],bark,7,4);
      for(let j=-1;j<=1;j++){
        const root=[s*(22+j*6),y+28,k];
        if(wood){
          const fork=[s*(25+j*10),y+40-3*j,0];
          rod(root,fork,4,2,bark);
          rod(fork,[fork[0]+s*7,fork[1]+9,3],2.4,.8,bark);
          leaf(fork,[fork[0]-s*7,fork[1]+11,4+beat],4,base,accent);
          leaf(fork,[fork[0]+s*10,fork[1]+5,7],4,light,base);
        }else{
          rod(root,[s*(28+j*10),y+53-7*j*j+wind*3,k-2],5.6,.1,j===0?light:accent,5);
        }
        rod([fist[0]+j*6,fist[1]+4,fist[2]+7],[fist[0]+j*6,fist[1]-6,fist[2]+11],4,3,face,6);
      }
      if(wood){
        let node=elbow;
        for(let i=0;i<3;i++){
          const tip=[s*(44+3*Math.sin(time*3-i)),elbow[1]-10*(i+1),elbow[2]+i*2];
          rod(node,tip,1.9,1.3,base);node=tip;
        }
        bead(node,3,accent);
      }
    }
  }else if(id==='frostWolf'||id==='frostKing'||id==='groveStag'){
    // 四足交替支撑，后腿逆折。狼压低颈部扑击，狮王怒吼，角兽蓄力低头。
    const wolf=id==='frostWolf',stag=id==='groveStag',lion=!wolf&&!stag;
    const coat=stag?'#9c6041':wolf?'#5370af':'#80bcdb',fur=stag?'#f8d88c':wolf?'#b1d7ff':'#defaff';
    const y=(stag?46:40)+load+Math.abs(stride)*2;
    orb([0,y,-5],[lion?23:18,16,31],coat);
    orb([0,y+3,14],[lion?24:18,18,18],fur);
    for(const s of pair)for(const f of pair){
      const phase=s*f*stride,paw=[s*(f>0?15:12),5+Math.max(0,phase)*9+air*10,f*19+phase*10+f*hit*8];
      const knee=[s*16,y*.57+phase*5+air*7,f*23+phase*4];
      limb([s*12,y,f*16],knee,paw,stag?5:8,coat,fur);
      orb(paw,stag?[5,5,5]:[8,5,10],stag?dark:fur,7,4);
      if(!stag&&f>0)for(const d of [-1,0,1]){
        rod([paw[0]+d*4,paw[1],paw[2]+4],[paw[0]+d*4,paw[1]-2,paw[2]+13],2.3,.1,light,5);
      }
    }
    let prev=[0,y,-30];
    for(let j=1;j<=(stag?2:5);j++){
      const t=j/5,tip=[(24+7*Math.sin(time*3-t*3))*t,y+6*j-14*t*t,-30-j*3];
      rod(prev,tip,8-t*4,6-t*4,j>3?fur:coat);prev=tip;
    }
    orb(prev,[6,7,8],lion?accent:fur);
    const h=y+(stag?20:13)+breath*2+(lion?wind*5:-wind*6)-hit*5,z=22+lean;
    rod([0,y+7,10],[0,h,z],15,12,coat);
    if(!stag){
      const n=lion?13:8;
      for(let i=0;i<n;i++){
        const t=i*tau/n+tau*.25,c=Math.cos(t),v=Math.sin(t);
        const r=(lion?38:34)+wind*4+rage*2;
        const root=[14*c,h+v*11,z-7];
        const tip=[c*r,h+v*r*(lion?.79:.69),z-12+3*beat+v*5];
        if(wolf)leaf(root,tip,7,accent,fur);
        else rod(root,tip,9,.34,i%2?accent:light,5);
      }
    }
    orb([0,h,z],[stag?13:17,15,16],coat);
    for(const s of pair){
      const ear=[s*11,h+7,z+2];
      leaf(ear,[s*(stag?31:18),h+(stag?13:26)+s*stride*3,z-1],6,coat,fur);
      if(stag){
        const fork=[s*23,h+23,z-4],tip=[s*34,h+36-wind*5,z+3];
        limb([s*8,h+10,z],fork,tip,3.7,gold,fur);
        rod(fork,[s*20,h+36,z-2],2.3,.1,fur);
        rod([s*28,h+29,z],[s*44,h+26,z+5],2.4,.3,gold);
        leaf(tip,[s*47,h+37,z+4],5,base,accent);bead([s*39,h+26,z+6],3.5,'#ff92bf');
      }
      rod([s*3,h+5,z+15],[s*14,h+9,z+9],1.2,3,fur);
    }
    eyes(h+2,z+13,7,3.5);
    orb([0,h-10-4*hit,z+16],[9,4,9],dark);
    orb([0,h-4,z+15],[9,6,wolf?12:9],fur);
    orb([0,h-1,z+(wolf?25:23)],[4,2.7,3],dark);
    if(lion){
      crown(h+14,z+5,11,gold);
      for(const s of pair)rod([s*6,h-5,z+21],[s*7,h-16,z+23],2.4,.1,light);
    }
  }else if(id==='frostMoth'||id==='groveWing'){
    const moth=id==='frostMoth',flap=Math.sin(time*(moth?4.3:6.2)),y=47+load;
    const silk=moth?'#c1a8ff':'#ed7aae',rim=moth?'#6854a0':'#852e61';
    const fan=flap*15-13*wind+11*hit+7*stride;
    for(const s of pair){
      for(const h of pair){
        const top=h>0,reach=(top?46:38)+fan*.25;
        const r=[s*6,y+6*h,1],k=[s*25,y+21*h,fan*.63],tip=[s*reach,y+(top?42:-31)+4*beat+4*s*swing,fan-10*a.walk];
        const outer=[s*(reach+3),y+11*h,fan*.73],mid=[s*29,y+13*h,fan*.7+4];
        m.face([r,k,mid],silk);m.face([r,mid,outer],base);
        m.face([mid,k,tip],light);m.face([mid,tip,outer],silk);
        rod(k,tip,1.7,1,rim,5);rod(outer,tip,2,1,rim,5);
        rod(r,mid,1.7,.8,rim,5);
        orb(mid,[7,8,2.2],rim,7,4);
        orb([mid[0],mid[1],mid[2]+2],[4,5,1.5],accent,7,4);
        if(moth)leaf(mid,[mid[0]+s*3,mid[1]+h*7,mid[2]+3],2,light,light);
        else for(let j=0;j<3;j++)bead([s*(35+j*3),mid[1]+h*(j*3+3),mid[2]+1],1.7,gold);
      }
      const tip=[s*16,y+38+beat*3,lean+4];
      limb([s*4,y+21,lean],[s*8,y+33,lean],tip,1.5,rim,silk);
      bead(tip,3,accent);
      for(let i=0;i<2;i++){
        const k=[s*(15+i*4),y-4-i*9+6*wind,11];
        limb([s*5,y-i*8,4],k,[s*(13+i*5),k[1]-12+hit*8,19+hit*5],2,rim,accent);
      }
    }
    for(let j=0;j<4;j++)orb([0,y-8-j*7,lean+Math.sin(time*3-j)*2],[9-j,8,9-j],j%2?silk:rim,7,4);
    orb([0,y+3,lean],[13,14,13],moth?light:gold);
    orb([0,y+16,lean+1],[14,12,13],silk);
    eyes(y+17,lean+11,7,4.5);
  }else if(id==='frostEye'){
    const y=52+load,angle=time*.72+wind*.72+hit*1.47;
    const orbAt=i=>[Math.cos(angle+i*tau/6)*34,y+Math.sin(angle+i*tau/6)*34,-5];
    orb([0,y,lean],[23,23,18],dark);
    orb([0,y,lean+10],[19,19,12],base);
    m.eye([stride*3,y+beat,lean+20],12+wind,eye);
    for(const s of pair)rod([0,y+10-wind*4,lean+29],[s*17,y+15+hit*2,lean+16],2,3,base,5);
    for(let j=0;j<6;j++){
      const root=orbAt(j),k=orbAt(j+1),tip=[root[0]*1.4,y+(root[1]-y)*1.4,wind*14+3*beat];
      rod(root,k,2.1,2.1,light,5);rod(root,tip,6,.2,accent,5);
      bead(root,4,gold);
      const u=angle+j*tau/6;
      leaf(root,[root[0]-Math.sin(u)*12,y+(root[1]-y)*1.08+Math.cos(u)*12,1],3.2,light,accent);
      bead([root[0],root[1],root[2]+3.3],2.3,accent);
      const inside=[root[0]*.55,y+(root[1]-y)*.55,lean];
      rod(inside,root,5,2.6,base);
    }
    for(const s of pair){
      const k=[s*(29+spread),y-9,11],end=[s*38,y-23+12*wind,lean+17];
      limb([s*18,y,lean],k,end,4.3,base,light);
      leaf(end,[s*47,end[1]-11,lean+22],4.6,accent,light);
    }
  }else if(id==='groveCap'){
    const y=39+load,pink='#ec6998',cream='#ffe6b2';
    feet(y-6,12,7,base);
    rod([0,y-17,0],[0,y+22,lean],19,12,cream,9);
    orb([0,y+2,lean],[18,17,16],cream);
    eyes(y+4,lean+14,7,4.3);
    const h=y+21-wind*2+hit*2;
    orb([0,h,lean],[37,8,31],cream,12,4);
    orb([0,h+5,lean],[35,17,30],pink,12,6);
    for(let j=0;j<9;j++){
      const t=tau*j/9,c=Math.cos(t),s=Math.sin(t);
      orb([c*27,h+15,lean+s*22],[4,3,4],light,6,3);
      leaf([c*5,h+18,lean+s*5],[c*25,h+24+6*wind+s*beat*3,lean+s*21],6,pink,accent);
    }
    bead([0,h+24,lean],8,gold);
    for(const s of pair){
      const joint=[s*26,y-7+s*stride*5,6];
      const hand=[s*(39+spread),y+10*wind+s*swing*7,13+lean+hit*8];
      limb([s*14,y-3,lean],joint,hand,5.7,base,light);
      bead(hand,7,cream);
      orb([hand[0],hand[1]+4,hand[2]],[10,6,9],pink);
      bead([hand[0],hand[1]+9,hand[2]],2.8,gold);
    }
  }else if(id==='groveHeart'){
    const y=51+load,petal='#e36ba7',peach='#ffd3ae';
    skirt(y-9,6,37,24,'#397353');
    orb([0,y-7,lean],[19,18,14],base);
    const t0=breath*.16+wind*.34-hit*.49;
    for(let j=0;j<12;j++){
      const t=tau*j/12+t0,s=Math.sin(t),c=Math.cos(t),r=(j%2?35:43)+spread;
      const tip=[r*c,y+6+r*s,lean-11+Math.sin(t*3+time*3)*5+wind*13];
      const root=[10*c,y+6+10*s,lean-8];
      leaf(root,tip,10,j%2?accent:petal,j%2?peach:light,7);
      if(j%2===0){
        const stamen=[c*r*.82,y+6+s*r*.82,tip[2]+7];
        rod(root,stamen,1.3,.65,gold,5);bead(stamen,2.7,peach);
      }
    }
    orb([0,y+7,lean],[18,18,17],gold);
    orb([0,y+6,lean+6],[16,16,14],dark);
    eyes(y+7,lean+18,6,3.6,light);
    bead([0,y+17,lean+16],4,accent);
    for(const s of pair){
      const elbow=[s*(32+spread),y-18+s*swing*3,4];
      const tip=[s*(41+4*beat),y-12+wind*16-hit*12,lean+19+hit*14];
      limb([s*14,y-7,lean+2],elbow,tip,5,base,gold);
      for(let j=-1;j<=1;j++)leaf(tip,[tip[0]+j*8,tip[1]+13+3*beat,tip[2]+3],4,petal,peach);
      bead(tip,5.5,accent);
    }
  }
}

// 锻场统一铸件。矿车、线圈和炉体各有独立的运动轴。
function forge(m,id,a,p){
  const {base:B,dark:D,light:L,accent:A,gold:G,eye:E}=p,S=[-1,1],T=2*Math.PI;
  const b=(x,y,r,s,c,n=7)=>m.bone(x,y,r,s,c,n),o=(v,r,c)=>m.orb(v,r,c,7,4);
  const pin=(x,y,z,r,c)=>b([x,y,z],[x,y,z+4],r,r*.92,c,8);
  const tube=(x,z,y,h,r)=>{
    b([x,y,z],[x,h,z],r,r*.82,D,8);
    for(const t of [h-7,h-2])b([x,t,z],[x,t+2,z],r,r,G,8);
    b([x,h,z],[x,h+1,z],r*.65,r*.63,A);
  };
  const hit=a.hit,wind=a.wind,rage=a.rage,t=a.time;
  const y=36+1.3*a.breath+2*Math.abs(a.stride)-6*wind+4*hit-3*a.hurt-2*a.recover;
  const valve=(x,h,z,r)=>{
    pin(x,h,z,r,G);pin(x,h,z+3,r*.73,D);pin(x,h,z+5,r*.31,A);
    for(let i=0;i<6;i++){
      const angle=i*T/6+.3*wind-.4*hit;
      const dx=r*Math.cos(angle),dy=r*Math.sin(angle);
      b([x+dx*.64,h+dy*.64,z+5],[x+dx,h+dy,z+5],.94,.94,G,4);
    }
  };
  const foot=(s,x,z,h)=>{
    const k=[s*x,h*.53,z+4+6*s*a.stride],f=[s*x,6+Math.max(0,s*a.swing)*5*a.walk,z+10*s*a.stride];
    b([s*10,h,z],k,7,6,D);b(k,f,6,8,B);o(f,[10,6,12],D);pin(k[0],k[1],k[2]+3,5,G);
  };
  const mask=(x,h,z,r)=>{
    o([x,h,z],[r,r*.93,r*.77],D);
    for(const s of S){
      m.eye([x+s*r*.41,h,z+r*.78],r*.304,E);
      b([x,h+5-wind*2,z+r*.8],[x+s*r,h+9+hit*3,z+r*.56],1.1,2.1,G,4);
    }
    b([x,h-2,z+r*.73],[x,h-r,z+r*.67],r*.26,1,B,4);
  };
  if(id==='forgeCart'){
    const z=hit*9-wind*5;
    for(const s of S){
      for(const j of [-1,0,1]){
        const x=31*s,q=20*j+z;
        b([s*24,11,q],[s*38,11,q],11,11,D,10);
        b([s*38,11,q],[s*41,11,q],7,6,G,8);
        const u=t*(1+6*a.walk)+j;
        b([x+s*11,11,q],[x+s*11,11+6*Math.sin(u),q+6*Math.cos(u)],2,2,D,5);
      }
      tube(s*23,-19+z,30,74+s*4,6);
      b([s*21,22,18+z],[s*42,14+wind*8,39+z],7,3,L,5);
    }
    b([0,12,z],[0,25,z],35,39,D,6);
    b([0,23,z],[0,y+14,z],29,39,B,6);
    b([0,y+12,z],[0,y+16,z],40,41,G,6);
    for(let j=0;j<6;j++)o([20*Math.cos(j),y+15+j%3*4,z+15*Math.sin(j)],[11,10,10],j%2?A:L);
    for(const s of S)valve(s*21,29,z+23,7);
    mask(0,36,z+36,14);return;
  }
  if(id==='forgeCoil'){
    b([0,0,0],[0,12,0],26,21,D,8);tube(0,0,9,88,8);
    for(let j=0;j<3;j++){
      const h=y-12+j*21,r=30-j*3+8*hit-5*wind;
      const pt=i=>{const u=i*T/10+t*(j%2?1:-1);return [r*Math.cos(u),h+6*Math.sin(u+j+t),r*Math.sin(u)];};
      for(let i=0;i<10;i++)b(pt(i),pt(i+1),4,4,i%5?G:A,6);
      for(const i of [0,5])o(pt(i),[6,6,6],L);
    }
    for(const s of S){
      const k=[s*(39+6*hit),57+8*s*a.swing,0];
      b([s*20,8,0],k,5,3,B);b(k,[k[0]+s*5,78+8*rage,1],6,.1,G);
    }
    for(const s of S)valve(s*(39+6*hit),57+8*s*a.swing,0,6);
    b([0,y+11,7],[0,y+11,41],7,10,B);mask(0,y+11,42,14);return;
  }
  if(id==='forgeCore'){
    for(const s of S){
      foot(s,26,0,y);
      tube(s*23,-11,y,87+6*s+4*rage,9);
      const k=[s*(41+4*hit),y+9+8*wind,1];
      b([s*20,y+24,0],k,10,8,B);b(k,[s*35,12,14+12*hit],7,11,D);
      valve(k[0],k[1],7,7);
    }
    b([0,13,0],[0,y+35,0],29,33,B,10);
    for(const h of [17,y+25,y+35])b([0,h,0],[0,h+4,0],34,34,D,10);
    pin(0,y,24,21,D);pin(0,y,28,17,G);pin(0,y,32,14,A);
    for(let i=-2;i<=2;i++)b([6*i,y-13,37],[6*i,y+13+7*wind,37],1.8,1.8,D,5);
    mask(0,y+29,34,14);return;
  }
  const hammer=id==='forgeHammer';
  for(const s of S)foot(s,15,0,y);
  b([0,y-9,0],[0,y+24,0],17,hammer?28:23,B,8);
  b([0,y-6,0],[0,y,0],21,21,D,8);valve(0,y+9,24,8);
  mask(0,y+31,11,15);tube(0,-4,y+34,y+47,10);
  for(const s of S){
    const shoulder=[s*23,y+21,0],k=[s*33,y+9+11*wind,5+s*a.swing*6],hand=[s*33,y+6+17*wind-9*hit,20+18*hit-s*a.swing*6];
    b(shoulder,k,7,6,D);b(k,hand,6,8,B);o(shoulder,[11,10,10],L);pin(...hand,6,G);
    valve(s*23,y+21,8,6);
    const [x,h,z]=hand;
    if(s<0){
      for(const j of S)b([x,h,z],[x+j*(7-4*hit),h+8,z+16],3,1,G,5);
    }else if(hammer){
      let prev=hand;
      for(let i=1;i<=5;i++){
        const next=[x+(5+7*hit)*Math.sin(i*.61+t*1.8)-hit*5,Math.max(18,h-i*(4-6*wind)+2*Math.sin(i+t)),z+i*(2+hit)];
        b(prev,next,2.5,2.5,i%2?G:D,5);prev=next;
      }
      o(prev,[12,12,12],D);
      for(const j of S)for(let w=0;w<3;w++)b(prev,prev.map((v,i)=>v+(i===w?j*17:0)),5,.3,G,5);
    }else{
      b([x,h-24,z],[x,h+30,z],3,3,D);b([x,h+20,z],[x,h+32,z],8,6,G);
      for(const j of S)b([x+j*4,h+28,z],[x+j*10,h+46,z],4,1,L);
    }
  }
}
