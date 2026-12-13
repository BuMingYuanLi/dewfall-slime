import {fronds,sockets,tideLion,winged} from './frontier-ornaments.js';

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
  const off=([x,y,z],i,j,k)=>[x+i,y+j,z+k];
  function limb(root,joint,end,r,col,band=dark){
    rod(root,joint,r,r*.76,col);
    bead(joint,r*.98,band);
    rod(joint,end,r*.9,r*.61,col);
  }
  const eyes=(...v)=>sockets(m,a,p,...v),leaf=fronds(m);
  function skirt(y,count,len,dx,col){
    for(let i=0;i<count;i++){
      const t=tau*i/count,c=Math.cos(t),s=Math.sin(t),wave=Math.sin(time*3+t);
      const root=[c*13,y,s*11+lean],joint=[c*(dx-6)+wave*3,y-len*.56,s*(dx-8)];
      const end=[c*(dx+spread)+s*6,Math.max(4,y-len+Math.abs(wave)*4+air*8),s*dx-c*7];
      limb(root,joint,end,4.8,col,base);
      const hook=[end[0]+c*4,end[1]+5+wave*2,end[2]+s*3];
      rod(end,hook,3,.45,accent);
      if(s>0)for(const t of [.28,.64]){
        const v=joint.map((x,j)=>x+(end[j]-x)*t);
        orb(off(v,0,0,2.7),[1.6,2,1.3],light,5,3);
      }
    }
  }
  function feet(y,dx,r,col){
    for(const s of pair){
      const step=s*stride,ankle=[s*(dx+2+air*4),r*.7+Math.max(0,step)*7+air*7,step*10+3];
      limb([s*(dx-2),y,0],[s*(dx+5),y*.61+step*4,6+s*swing*4],ankle,r,col,dark);
      orb(ankle,[r*1.1,r*.73,r*1.36],col);
      if(r>=9)for(const j of [-1,0,1]){
        const toe=off(ankle,j*5.6,-2,7);
        rod(toe,off(toe,j*2,-3,8),4.24,id==='groveOak'?2.9:1.1,id==='groveOak'?'#bd8653':light,5);
      }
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
        const knee=[s*(30+5*i),y-3+step*5,z],toe=[s*(36+i*4),1+Math.max(0,step)*8+air*9,z+step*9];
        const heel=off(toe,s*4,8,-3);
        limb([s*17,y-6,z*.74],knee,heel,4.7,red,shell);
        rod(heel,toe,3.2,.48,'#6d3045',5);
        rod([s*(6+i*6),y+17-i,lean-5],[s*(7+i*8),y+23-i,lean-8],3,.1,'#fff3d0');
      }
      const top=[s*12,y+24+breath,lean+11];
      rod([s*8,y+9,lean+9],top,4,3.1,red);
      orb(off(top,0,-.6,-1.3),[6.6,7,5],dark);
      m.eye(off(top,0,0,1),5.1,eye);
      leaf(off(top,-s*5,3,3),off(top,s*9,8,0),2.6,red,shell);
      for(let j=0;j<3;j++){
        const u=[s*1.2,y-11+j*5,lean+21.5];
        rod(u,off(u,s*(12+j),1,-2.5),.88,1.1,'#b4574a',5);
      }
      const jaw=[s*9,y+6,lean+18];
      rod(jaw,off(jaw,-s*2,-4,4),3,1.9,red);
      rod(off(jaw,-s*2,-4,4),off(jaw,-s*7,-2,5),2.1,.22,'#ffecb8',5);
      leaf([s*10,y+11,lean+12],[s*28,y+14,lean+8],4.3,red,shell);
      const x=36+spread*.7,h=y+8+wind*16-hit*7+s*swing*3,z=lean+22+hit*12;
      limb([s*20,y-4,8],[s*32,y-6+s*stride*5,14],[s*x,h,z],6.6,red,shell);
      orb([s*x,h,z],[11,12,10],shell);
      const gap=4+wind*6-hit*2.4+breath;
      for(const j of [-1,0,1])leaf([s*x+j*3,h-9,z+6],[s*x+j*7,h+5,z+10],2.5,red,'#ffac72');
      for(const k of pair){
        const root=[s*(x+k*6),h+5,z],mid=[s*(x+k*(gap+4)),h+16,z+4];
        rod(root,mid,6,4.6,k>0?red:shell);
        rod(mid,[s*(x+k*gap-3),h+25+3*k,z+8],4.8,.4,'#ffeecc');
        rod(off(mid,0,-2,1),off(mid,-s*k*(5+wind*2),1,2),2.55,.21,'#ffcf92',5);
      }
    }
  }else if(id==='reefRay'){
    const y=51+load,flap=11*Math.sin(time*4.1)+wind*10-hit*7+3*swing;
    const blue='#236691',aqua='#5ff0e2';
    orb([0,y,lean],[20,16,27],blue);
    orb([0,y-7,lean+7],[17,11,21],'#c5fff1');
    orb([0,y-4,lean+26],[9,2.9,2.6],dark,8,4);
    for(const s of pair){
      leaf([0,y+9,lean+19],[s*7,y+19,lean-2],3.3,base,aqua);
      rod([s*8,y-4,lean+27],[s*13,y-2,lean+21],1.4,.84,blue,5);
    }
    for(const s of pair){
      const root=[s*7,y+5,lean+17],rear=[s*6,y,lean-23];
      const mid=[s*30,y+flap*.38+17,6],bottom=[s*30,y+flap*.25-18,-20];
      const tip=[s*53,y+flap+26+stride*s*5,-14+hit*13-8*a.walk],spine=[s*19,y+10+flap*.18,-4];
      m.face([root,mid,spine],aqua);m.face([root,spine,rear],blue);
      m.face([rear,spine,bottom],'#274973');m.face([spine,mid,bottom],base);
      const lobe=[s*45,y-6+flap*.61,0];
      m.face([mid,tip,lobe],'#299bb0');m.face([mid,lobe,bottom],'#4ad1c1');
      rod(root,mid,2.5,2.2,'#168098');
      rod(mid,tip,2.2,.5,aqua);rod(tip,lobe,1.5,.9,aqua);
      const fan=[s*26,y-4+flap*.25,6];
      m.face([root,spine,fan],'#2e8faa');m.face([spine,bottom,fan],base);
      m.face([bottom,lobe,fan],'#2183a6');m.face([lobe,mid,fan],blue);
      m.face([fan,mid,root],'#49b8bd');
      rod(bottom,lobe,1.9,1.3,aqua);
      for(let j=0;j<3;j++){
        const end=[s*(39+4*j),y+flap*(.6+.1*j)+3+6*j,-3+hit*5];
        rod([s*22,y+4+flap*.16,10],end,1.42,.63,'#91ffe7',5);
      }
      leaf(bottom,[s*35,y-36+s*beat*4,-10],4,blue,aqua);
      orb([s*31,y+flap*.37+7,7],[5.3,6.2,2.5],blue);
      bead([s*31,y+flap*.37+7,9],3.2,aqua);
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
    for(const s of pair)leaf(off(joint,0,5,0),off(joint,s*7,-8,3),3.4,blue,aqua);
  }else if(id==='reefOracle'||id==='reefQueen'){
    const queen=id==='reefQueen',y=46+load,pearl='#fff1d0',scale=queen?'#209585':'#3564a0';
    skirt(y-5,queen?8:6,36,30,scale);
    rod([0,y-13,0],[0,y+12,lean],16,11,scale,9);
    orb([0,y+23,lean],[16,16,14],queen?'#8ce8d8':'#7caedf');
    orb([0,y+21,lean+10],[13,10,7],dark);eyes(y+22,lean+16,6,3.1,pearl);
    if(queen){
      crown(y+34,lean+7,13,gold);
      for(const s of pair){
        const ear=[s*14,y+24,lean+6];
        leaf(ear,off(ear,s*13,16,-4),4.4,scale,light);
        rod(ear,off(ear,s*3,-13,6),1.6,1,gold,5);
        orb(off(ear,s*3,-14,6),[2.7,3.8,2.8],pearl,6,4);
        // 尾鳍裙摆在触手上展开。
        for(let j=0;j<3;j++){
          const r=[s*4,y+9,lean+12-j*2],end=[s*(11+8*j+spread*.32),y-20+5*j+beat*3,lean+15-j*4];
          leaf(r,end,7,scale,j===2?gold:'#3cc4ab',4);
        }
      }
      leaf([0,y+35,lean+13],[0,y+54+2*rage,lean+5],4.8,accent,pearl);
    }
    else{
      for(let j=0;j<4;j++)orb([j*2,y+33+j*5,lean],[17-j*3,6-j*.6,14-j*2],j%2?light:scale);
      // 海螺旋纹沿着帽檐盘上顶端。
      for(let i=0;i<15;i++){
        const q=i*.51,r=7.7-i*.38;
        const u=t=>[r*Math.cos(t),y+38+r*Math.sin(t),lean+14-Math.sin(t)*1.9];
        rod(u(q),u(q+.55),1.52,1.45,i<8?gold:pearl,5);
      }
      for(const s of pair)leaf([s*9,y+7,lean+5],[s*21,y-17,lean+9],7,base,light);
      for(let j=-1;j<=1;j++)leaf([j*5,y,lean+13],[j*8,y-19+4*Math.abs(j),lean+16],4,scale,'#7ba8ff');
    }
    if(!queen){
      const apex=[0,y+34,lean-6];
      for(const s of pair){
        const edge=[s*22,y+12+2*beat,lean+3];
        const lip=[s*15,y+31,lean+11];
        const end=[s*25,y+1+4*beat,lean-8];
        m.face([apex,lip,edge],scale);
        m.face([apex,edge,end],base);
        rod(lip,edge,1.95,1.38,pearl,6);
        rod(edge,end,1.4,.9,gold,5);
      }
    }
    for(const s of pair){
      for(let j=0;j<(queen?5:1);j++){
        leaf([s*9,y+10,lean-7],[s*(24+j*5+spread),y+43-j*9+beat*2,-11+j],6.8,scale,j%2?pearl:accent);
      }
      const x=s*(30+spread),h=y+3+wind*12-hit*9+s*swing*4,z=lean+14+hit*8;
      limb([s*11,y+8,lean],[s*21,y-3+wind*5,7],[x,h,z],4.9,scale,gold);
      bead([x,h,z],4.8,light);
      for(const k of [-1,1])rod([x+k*2,h,z+2],[x+k*3,h+5,z+4],1.7,1.2,pearl,5);
      rod([s*10,y+13,lean+8],[0,y+4,lean+15],1.62,1.2,gold,5);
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
          for(const k of pair)leaf([tx,ty-4,z+6],[tx+k*11,ty+12,z+5],3.3,gold,pearl);
        }
      }else if(queen){
        bead([x,h+10+2*beat,z],7+wind*2,pearl);
      }else{
        const center=[x,h+6,z+3];
        for(let j=-2;j<=2;j++)leaf(center,off(center,j*6,13-j*j*1.8,2),4.1,scale,light);
        bead(center,4.3,pearl);
      }
    }
    bead([0,y+4,lean+15],5,gold);bead([0,y+4,lean+19],3,accent);
  }else if(id==='reefSpire'){
    tideLion(m,a,p);
  }else if(id==='frostGiant'||id==='groveOak'){
    const wood=id==='groveOak',bark=wood?'#79503f':'#467cc4',face=wood?'#a0744b':'#9ceaff';
    const y=40+load,k=lean+1;
    feet(y,15,10,bark);
    rod([0,y-8,k],[0,y+24,k],16,25,bark,8);
    orb([0,y+17,k],[23,14,16],base);
    for(let j=0;j<3;j++)rod([0,y-6+j*6,k],[0,y-4+j*6,k],19+j,18+j,wood?dark:light,8);
    orb([0,y+32,k],[13,13,13],face);
    orb([0,y+31,k+8],[13,8,7],dark);eyes(y+32,k+14,5,3.3);
    const frost='#5297ce',moss='#48723a';
    for(const s of pair){
      const root=[s*2,y+13,k+20];
      leaf(root,[s*23,y+22,k+12],6,wood?moss:frost,wood?base:light,5);
      leaf([s*5,y+9,k+20],[s*19,y+16,k+17],4,wood?'#af713b':bark,wood?gold:accent,4);
      const knee=[s*20,y*.61+s*stride*4,6+s*swing*4];
      leaf(off(knee,-s*2,-7,6),off(knee,s*3,9,7),6,wood?moss:frost,wood?base:light);
      if(wood){
        for(const j of [0,1,2]){
          const v=[s*(3+j*4),y+26,k+13-j*1.2];
          leaf(v,off(v,s*(3+beat),-13+2*j,8),4.5,moss,j===2?light:base);
        }
        leaf([s*14,y+30,k+8],[s*27,y+34,k+9],5,moss,base);
      }else{
        leaf([s*8,y+37,k+8],[s*16,y+50+wind*3,k+1],5,frost,light);
        rod([s*10,y+24,k+10],[s*6,y+17,k+17],2.4,.18,light,5);
      }
    }
    leaf([0,y-4,k+21],[0,y+16,k+23],7,dark,wood?'#5b3936':frost,5);
    leaf([0,y,k+24],[0,y+13,k+26],4.6,accent,light,4);
    leaf([0,y+34,k+14],[0,y+48,k+11],5,wood?moss:frost,wood?base:light);
    for(const s of pair){
      const lift=wind*16-hit*10+s*stride*4;
      const shoulder=[s*21,y+21,k],elbow=[s*(33+spread),y+9+lift*.63,k+4];
      const fist=[s*(34+wind*5),y-5+lift,k+14+hit*15+s*swing*5];
      limb(shoulder,elbow,fist,10,bark,dark);
      orb(shoulder,[14,13,13],face,7,4);
      orb(fist,[12,13,13],bark,7,4);
      const thumb=off(fist,-s*10,3,7);
      rod(thumb,off(thumb,0,-8,4),4.8,3.4,face,6);
      const cuff=off(fist,0,8,-2);
      rod(cuff,off(cuff,0,4,-1),12.6,11,wood?moss:frost);
      for(const j of [-1,1])leaf(off(shoulder,s*j*5,7,9),off(shoulder,s*(j*7+3),-4,14),5.5,wood?moss:frost,wood?base:light);
      for(let j=-1;j<=1;j++){
        const root=[s*(22+j*6),y+28,k];
        if(wood){
          const fork=[s*(25+j*10),y+40-3*j,0];
          rod(root,fork,4,2,bark);
          rod(fork,[fork[0]+s*7,fork[1]+9,3],2.4,.8,bark);
          leaf(fork,[fork[0]-s*7,fork[1]+11,4+beat],4,base,accent);
          leaf(fork,[fork[0]+s*13,fork[1]+5,7],6,light,base);
          leaf(fork,[fork[0]+s*9,fork[1]-7,6],5,moss,base);
          if(j===1)bead([fork[0]+s*5,fork[1]+1,7],3.2,accent);
        }else{
          rod(root,[s*(28+j*10),y+53-7*j*j+wind*3,k-2],5.6,.1,j===0?light:accent,5);
        }
        const nail=off(fist,j*6,-5+j*j,11);
        rod(off(fist,j*6,4,7),nail,4.1,3.56,face,6);
        rod(nail,off(nail,0,-5,-2),3.38,2.17,wood?'#bd8653':light,5);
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
      const hip=[s*12,y,f*16],heel=off(paw,0,stag?8:6,f>0?-2:-6);
      if(f<0)knee[2]+=9;
      limb(hip,knee,heel,stag?5:8,coat,fur);
      rod(heel,paw,stag?3.3:5.7,stag?4.6:6.5,coat);
      if(stag){
        for(const j of pair)rod(off(paw,j*2,2,0),off(paw,j*2.6,-4,2),2.65,3.03,dark,6);
        rod(off(heel,0,-3,-.4),off(heel,0,-1,-1),4.21,4.07,gold,6);
      }else{
        orb(paw,[8,5,10],fur,7,4);
        if(f>0)leaf(off(knee,0,-7,4),off(knee,s*3,8,6),5,coat,fur);
      }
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
        if(wolf){
          const swept=[c*(r-1),h+v*18-6,z-11+v*6];
          leaf(root,swept,7,coat,'#90b9e6',5);
          if(c*c>.2)leaf(off(root,0,0,3),off(swept,-c*3,-8,4),5,accent,fur);
        }else{
          leaf(root,tip,9,i%2?accent:'#5c88c5',light,8);
          const crest=[c*(r*.78),h+v*r*.61-2,z+4+3*beat];
          leaf(off(root,0,0,5),crest,6.2,'#86e0ee',i%2?fur:gold,5);
        }
      }
    }
    orb([0,h,z],[stag?13:17,15,16],coat);
    for(const s of pair){
      const ear=[s*11,h+7,z+2];
      const earTip=[s*(stag?31:lion?23:19),h+(stag?13:lion?17:27)+s*stride*3,z+1];
      leaf(ear,earTip,6,coat,fur);
      leaf(off(ear,0,0,3),off(earTip,-s*2,-3,4),3.2,dark,stag?'#e7a07c':'#6585c6');
      if(!stag){
        for(let j=0;j<2;j++){
          const base=[s*11,h+4-5*j,z+9];
          leaf(base,off(base,s*(12-j),-3-j*5,-1),4.6,coat,fur,4.3);
        }
      }
      if(stag){
        const fork=[s*23,h+23,z-4],tip=[s*34,h+36-wind*5,z+3];
        const bud=[s*15,h+41,z+4];
        rod(fork,bud,2.8,1.27,gold);
        leaf(bud,off(bud,-s*10,3,1),4,base,light);
        leaf(fork,off(fork,s*10,1,4),3,base,light);
        for(let j=0;j<3;j++){
          const v=[s*(4+j*4),h-9-j*2,z-1];
          leaf(v,off(v,s*4,-21+4*j,9),5,coat,fur,5);
          bead([s*(9+j*2),y+12-j*4,26-j*2],1.81,fur);
        }
        limb([s*8,h+10,z],fork,tip,3.7,gold,fur);
        rod(fork,[s*20,h+36,z-2],2.3,.1,fur);
        rod([s*28,h+29,z],[s*44,h+26,z+5],2.4,.3,gold);
        leaf(tip,[s*47,h+37,z+4],5,base,accent);bead([s*39,h+26,z+6],3.5,'#ff92bf');
      }
      rod([s*3,h+5,z+15],[s*14,h+9,z+9],1.2,3,fur);
    }
    eyes(h+2,z+13,7,3.5);
    if(stag){
      leaf([0,h+5,z+16],[0,h+20,z+11],4,base,light);
      leaf([0,h-11,z+8],[0,h-27,z+6],5,fur,gold);
    }else if(wolf){
      for(const s of pair){
        rod([s*6,h-6,z+22],[s*5,h-11-4*hit,z+23],1.7,.12,light,5);
        leaf([s*2,h+6,z+16],[s*8,h+16,z+7],3.1,coat,fur);
      }
    }else{
      for(const s of pair)orb([s*5,h-4,z+19],[5.3,5,4.9],fur,7,4);
    }
    orb([0,h-10-4*hit,z+16],[9,4,9],dark);
    orb([0,h-4,z+15],[9,6,wolf?12:9],fur);
    orb([0,h-1,z+(wolf?25:23)],[4,2.7,3],dark);
    if(lion){
      crown(h+14,z+5,11,gold);
      for(const s of pair)rod([s*6,h-5,z+21],[s*7,h-16,z+23],2.4,.1,light);
    }
  }else if(id==='frostMoth'||id==='frostEye'||id==='groveWing'){
    winged(m,id,a,p,47+load,lean);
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
    for(let j=0;j<18;j++){
      const t=j*tau/18,c=Math.cos(t),v=Math.sin(t);
      const l=[c*20,h-6,lean+v*16],r=[c*36,h,lean+v*30];
      rod(l,r,1.1,2,j%2?'#f3ad82':cream,5);
      if(j%2)leaf([c*19,h+12,lean+v*17],[c*39,h+4+beat,lean+v*32],5,'#bf3d6f',pink,4);
    }
    for(const s of pair){
      const v=[s*5,y-7,lean+14];
      leaf(v,off(v,s*17,4,1),5,'#318155',base);
      leaf(v,off(v,s*6,-11,2),5,base,light);
      orb([s*11,y+1,lean+11],[3.2,1.8,2.2],'#f59382',6,3);
    }
    bead([0,y-8,lean+17],3,gold);
    for(const s of pair){
      const joint=[s*26,y-7+s*stride*5,6];
      const hand=[s*(39+spread),y+10*wind+s*swing*7,13+lean+hit*8];
      limb([s*14,y-3,lean],joint,hand,5.7,base,light);
      bead(hand,7,cream);
      orb([hand[0],hand[1]+4,hand[2]],[10,6,9],pink);
      for(const k of [-1,0,1])rod(off(hand,k*4,2,6),off(hand,k*3,-4,7),2.23,1.47,cream,5);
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
      leaf(root,tip,12.5,j%2?accent:petal,j%2?peach:'#ff966f',7);
      const tip2=[r*.73*c-s*6,y+6+r*.73*s+c*6,lean+6+5*Math.sin(t+time*2)];
      leaf(off(root,0,0,8),tip2,7.3,'#a63776',j%2?peach:petal,6);
      if(j%2===0){
        const stamen=[c*r*.82,y+6+s*r*.82,tip[2]+7];
        rod(root,stamen,1.3,.65,gold,5);bead(stamen,2.7,peach);
      }
    }
    orb([0,y+7,lean],[18,18,17],gold);
    orb([0,y+6,lean+6],[16,16,14],dark);
    eyes(y+7,lean+18,6,3.6,light);
    bead([0,y+17,lean+16],4,accent);
    for(let j=-2;j<=2;j++){
      const v=[j*4.7,y-3,lean+15-1.9*Math.abs(j)];
      leaf(v,off(v,j*3,-16+4*Math.abs(j)+beat,4),4.82,'#2e7350',light);
    }
    for(const s of pair){
      const elbow=[s*(32+spread),y-18+s*swing*3,4];
      const tip=[s*(41+4*beat),y-12+wind*16-hit*12,lean+19+hit*14];
      limb([s*14,y-7,lean+2],elbow,tip,5,base,gold);
      leaf(elbow,off(elbow,s*12,7+beat,2),5,base,light);
      for(let j=-1;j<=1;j++){
        const petalTip=off(tip,j*10,14+3*beat-j*j*4,3);
        leaf(tip,petalTip,5,petal,peach);
        rod(tip,off(petalTip,-j*2,-3,1),1.05,.84,gold,5);
      }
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
  const leaf=fronds(m),iron='#555068',heat='#ff932f',pale='#fff1ab';
  const bracket=(s,x,h,z)=>{
    const v=[x,h,z],k=[x+s*8,h+6,z+6];
    b(v,k,3.6,2.7,iron,6);
    b(k,[x+s*7,h+12+4*wind,z+11],2.8,1.7,G,6);
  };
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
    b([f[0],f[1]-3,f[2]+4],[f[0],f[1]+2,f[2]+4],10,9,iron,8);
    for(const j of [-1,1])pin(f[0]+j*4,f[1],f[2]+10,1.4,L);
  };
  const mask=(x,h,z,r)=>{
    o([x,h,z],[r,r*.93,r*.77],D);
    for(const s of S){
      const lx=x+s*r*.418;
      b([lx,h,z+r*.5],[lx,h,z+r*.79],r*.433,r*.38,B,8);
      m.eye([lx,h,z+r*.84],r*.304,E);
      b([x,h+4-wind*2,z+r*.95],[x+s*r,h+9+hit*3,z+r*.56],1.6,2.68,G,5);
      b([x+s*4,h-7,z+r*.69],[x+s*r,h-3,z+r*.27],1.2,2.1,iron,5);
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
      const ax=s*36;
      b([ax,11,z-20],[ax,11,z+20],2.8,2.8,iron,5);
      b([s*28,14,z+27],[s*18,16+wind*3,z+41],4.3,3.1,iron);
      for(let j=0;j<3;j++){
        const x=s*(5+j*10);
        b([x,13,z+36],[x,5,z+47-j*2],4.9,2.4,j%2?G:B,5);
      }
      b([s*10,27,z+24],[s*28,y+15,z+21],1.9,2.7,iron,5);
      b([s*21,22,18+z],[s*42,14+wind*8,39+z],7,3,L,5);
    }
    b([0,12,z],[0,25,z],35,39,D,6);
    b([-29,14,z+35],[29,14,z+35],4.4,4.4,iron,6);
    b([-27,16,z+37],[27,16,z+37],1.95,1.95,G,5);
    b([0,23,z],[0,y+14,z],29,39,B,6);
    b([0,y+12,z],[0,y+16,z],40,41,G,6);
    for(let j=0;j<6;j++){
      const x=20*Math.cos(j),h=y+15+j%3*4,v=z+15*Math.sin(j);
      b([x,h-6,v],[x*1.14,h+9,v+3],12,7,j%2?heat:B,5);
      leaf([x,h+4,v+5],[x*1.12,h+14+4*Math.sin(t*4+j),v+3],5,A,pale);
    }
    b([0,y+15,z],[0,y+33+4*wind,z+3],15,7,iron,5);
    for(const s of S)leaf([s*6,y+18,z+8],[s*3,y+35,z+7],4,A,pale);
    for(const s of S)valve(s*21,29,z+23,7);
    mask(0,36,z+36,14);return;
  }
  if(id==='forgeCoil'){
    b([0,0,0],[0,12,0],26,21,D,8);tube(0,0,9,88,8);
    b([0,5,0],[0,8,0],25,24,G,8);
    for(let j=0;j<5;j++){
      const h=14+j*13;
      b([0,h,0],[0,h+7,0],11-j*.64,11-j*.64,j%2?heat:iron,8);
    }
    b([0,88,0],[0,96+3*rage,0],5.6,2.2,L);
    o([0,94+3*rage,0],[4,4,4],pale);
    for(let j=0;j<3;j++){
      const h=y-12+j*21,r=30-j*3+8*hit-5*wind;
      const pt=i=>{const u=i*T/10+t*(j%2?1:-1);return [r*Math.cos(u),h+6*Math.sin(u+j+t),r*Math.sin(u)];};
      for(let i=0;i<10;i++)b(pt(i),pt(i+1),4,4,i%5?G:A,6);
      for(const i of [0,5])o(pt(i),[6,6,6],L);
    }
    for(const s of S){
      const k=[s*(39+6*hit),57+8*s*a.swing,0];
      b([s*20,8,0],k,5,3,B);b(k,[k[0]+s*5,78+8*rage,1],6,.1,G);
      const fork=[s*35,78+8*rage,1];
      b(k,fork,4.1,1.9,iron,6);
      b(fork,[s*30,84+6*rage,1],2,.35,L,6);
      let u=[s*30,84+6*rage,1];
      for(let j=1;j<=5;j++){
        const v=[s*30*(1-j*.2),84+2*j+Math.sin(t*12+j*2.9)*(2+wind*4)*(j===5?0:1)+rage*(6-.6*j),1];
        b(u,v,1.4+wind,.92,'#90f6ff',4);u=v;
      }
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
      const tx=s*35,tz=14+12*hit;
      b([tx,10,tz],[tx,16,tz],12.6,11,iron);
      for(const j of [-1,0,1]){
        const end=[tx+j*6,4,tz+12];
        b([tx+j*5,13,tz+5],end,3.9,2.91,j?B:G,5);
      }
      b([s*22,y+29,0],[s*29,y+20,18],8,5,iron);
      b([s*29,y+20,18],[s*19,y+11,23],5,4,G);
      for(let j=0;j<3;j++){
        const h=y+j*5-5;
        b([s*18,h,24],[s*27,h+2,15],1.83,1.56,L,5);
      }
    }
    b([0,13,0],[0,y+35,0],29,33,B,10);
    for(const h of [17,y+25,y+35])b([0,h,0],[0,h+4,0],34,34,D,10);
    pin(0,y,24,21,D);pin(0,y,28,17,G);pin(0,y,32,14,A);
    pin(0,y-2,33,9,heat);pin(0,y-4,33.6,5,pale);
    for(let i=0;i<8;i++){
      const q=T*(i+.5)/8;
      pin(18.4*Math.cos(q),y+18.4*Math.sin(q),29,1.65,L);
    }
    for(let j=-1;j<=1;j++)leaf([j*7,y+34,0],[j*13,y+58+wind*7+Math.sin(t*4+j)*6,1],8,A,heat,7);
    for(let i=-2;i<=2;i++)b([6*i,y-13,37],[6*i,y+13+7*wind,37],1.8,1.8,D,5);
    mask(0,y+29,34,14);return;
  }
  const hammer=id==='forgeHammer';
  for(const s of S)foot(s,15,0,y);
  b([0,y-9,0],[0,y+24,0],17,hammer?28:23,B,8);
  b([0,y-6,0],[0,y,0],21,21,D,8);valve(0,y+9,24,8);
  mask(0,y+31,11,15);
  if(hammer){
    tube(0,-4,y+34,y+47,10);
    b([0,y+37,9],[0,y+42,9],18,16,iron,8);
    for(const s of S)b([s*8,y+38,21],[s*13,y+38,18],1.65,1.65,G,5);
  }else{
    b([0,y+37,10],[0,y+44,10],16,11,iron,8);
    b([0,y+35,10],[0,y+38,10],20,18,G,8);
    for(let j=-1;j<=1;j++)leaf([j*5,y+42,8],[j*11,y+60+Math.cos(t*3+j)*4,6],6,A,heat);
    for(const s of S){
      b([s*10,y+14,0],[s*22,y+32,0],9,12,D);
      leaf([s*15,y+26,0],[s*34,y+45+wind*5,-4],8,B,G,6);
      leaf([s*6,y,16],[s*18,y-17,8],7,iron,L);
    }
  }
  for(const s of S){
    const shoulder=[s*23,y+21,0],k=[s*33,y+9+11*wind,5+s*a.swing*6],hand=[s*33,y+6+17*wind-9*hit,20+18*hit-s*a.swing*6];
    b(shoulder,k,7,6,D);b(k,hand,6,8,B);o(shoulder,[11,10,10],L);pin(...hand,6,G);
    valve(s*23,y+21,8,6);
    const [x,h,z]=hand;
    o(hand,[8,7,7],iron);
    for(const j of [-1,0,1])b([x+j*4,h-5,z+3],[x+j*4,h+2,z+6],2.2,2.5,L,5);
    if(s<0){
      for(const j of S)bracket(j,x+j*2,h,z+2);
      if(!hammer){
        pin(x-2,h,z+6,12,D);pin(x-2,h,z+8,10,G);pin(x-2,h,z+10,8,iron);
        leaf([x-2,h-6,z+15],[x-2,h+7,z+15],4,A,pale);
      }
    }else if(hammer){
      const v=[x+7+3*a.swing,h+22+8*wind-17*hit,z+8+hit*11];
      b([x-4,h-13,z-3],v,2.86,3.36,G);
      const pt=j=>[v[0]+j,v[1]-j*(.25+.25*hit),v[2]];
      b(pt(-11),pt(11),10,10,D,8);
      for(const j of S){
        b(pt(j*7),pt(j*10),10.4,10.4,G,8);
        b(pt(j*10),pt(j*14),11,9,iron,8);
      }
      pin(v[0],v[1],v[2]+8,4.1,heat);
    }else{
      b([x,h-24,z],[x,h+30,z],3,3,D);b([x,h+20,z],[x,h+32,z],8,6,G);
      for(const j of S)b([x+j*4,h+28,z],[x+j*10,h+46,z],4,1,L);
      leaf([x,h+31,z],[x,h+50+3*wind,z],5,A,pale,4);
    }
  }
}
