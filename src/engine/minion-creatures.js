// 小怪的关节在局部空间求解。角色朝 +Z，身体略偏 +X，镜头、转向与整体离地由外层处理。
const sides=[-1,1];
const ivory='#fff5cc',leafGreen='#64bc58',blossom='#fa86b0',ice='#dcfaff',sea='#56e8d6';
const offset=([x,y,z],i,j,k)=>[x+i,y+j,z+k];
const cap=(m,v,w,r,h,d,color)=>m.orb(offset(v,0,w,0),[r,h,d],color,7,4);

// 叶片、羽翼和晶面有独立的脊线，即使转向时也有厚度。
function facet(m,root,end,rx,ry,rz,base,shine){
  const mid=root.map((n,i)=>n*.57+end[i]*.43);
  const left=offset(mid,rx,ry,rz),right=offset(mid,-rx,-ry,-rz);
  const ridge=offset(mid,0,Math.abs(rz)*.45,Math.max(2,Math.hypot(rx,ry)*.56));
  const back=offset(mid,0,-Math.abs(rz)*.4,-2);
  for(const q of [root,end]){
    m.face([q,left,ridge],shine);
    m.face([q,ridge,right],base);
    m.face([q,right,back],base);
    m.face([q,back,left],base);
  }
}

function gaze(m,center,spacing,r,p,a){
  for(const s of sides){
    const eye=offset(center,s*spacing,0,0);
    if(a.hurt>.55)m.bone(offset(eye,-r,0,0),offset(eye,r,1,0),1.8,1.8,p.dark,4);
    else m.eye(eye,r,p.eye);
  }
}

function feet(m,p,a,body,spacing,r){
  for(const s of sides){
    const swing=s*a.stride*a.walk;
    const hip=offset(body,s*spacing,-8,0);
    const toe=[s*spacing,r*.58+Math.max(0,swing)*8,3+10*s*a.swing*a.walk];
    m.bone(hip,toe,r*.78,r*.52,p.dark,5);
    m.orb(toe,[r,r*.58,r*1.26],p.base,6,3);
  }
}

function sprout(m,a,p,flower){
  const h=33+2*a.breath-6*a.wind+4*a.hit-3*a.hurt;
  const belly=[a.stride*3,h,7*a.hit-4*a.wind];
  feet(m,p,a,belly,12,10);
  cap(m,belly,0,24,25,21,flower?'#f5efa0':ivory);
  gaze(m,offset(belly,3,4,19),8,5.2,p,a);
  const crown=offset(belly,-2*a.stride,21+3*a.breath,2*a.hurt);
  if(flower){
    // 花萼开合，蓄力时向中央收拢，扑咬后重新展开。
    cap(m,crown,8,29,23,24,p.base);
    for(let k=0;k<6;k++){
      const t=k*Math.PI/3+.18,w=38+3*a.breath-9*a.wind+6*a.hit;
      const root=offset(crown,8*Math.cos(t),-1,8*Math.sin(t));
      const tip=offset(crown,w*Math.cos(t),26+12*a.wind-8*a.hit,w*Math.sin(t));
      facet(m,root,tip,-14*Math.sin(t),0,13*Math.cos(t),blossom,'#ffd1cf');
    }
    cap(m,crown,28,13,10,13,p.gold);
  }else{
    const rim=offset(crown,0,-2,0);
    m.bone(rim,offset(crown,0,8,0),44,42,'#c43f34',10);
    cap(m,crown,8,42,25,36,'#ef5645');
    m.bone(offset(rim,0,-2,0),rim,41,44,'#ffe2a2',10);
    for(const s of sides){
      m.orb(offset(crown,s*22,18,25),[7,5,5],ivory,5,3);
    }
    m.orb(offset(crown,-1,23,27),[9,6,5],ivory,5,3);
  }
  for(const s of sides){
    const arm=offset(belly,18*s,-2,1);
    facet(m,arm,offset(arm,17*s,3+a.swing*s*8+10*a.wind,8+16*a.hit),0,8,0,leafGreen,p.light);
  }
}

function spirit(m,id,a,p){
  const frost=id==='frostWisp',sand=id==='mirage',fairy=id==='groveFae';
  const wave=3*a.breath+a.swing*3,cast=10*a.hit-6*a.wind-3*a.hurt;
  const head=[a.stride*3,53+wave-3*a.wind,cast];
  const torso=offset(head,-3,-24,-7);
  m.bone(torso,head,21,26,p.base,8);
  cap(m,head,0,27,26,25,p.base);
  gaze(m,offset(head,4,4,22),10,5.8,p,a);
  for(const s of sides){
    const root=offset(torso,s*10,1,5);
    const end=offset(root,s*9+wave*1.7,-21+s*wave,-14-a.walk*11);
    m.bone(root,end,12,2,p.base,5);
    const shoulder=offset(head,s*19,-10,0);
    const hand=offset(shoulder,s*(13-6*a.hit),-12+13*a.wind+a.swing*s*7,8+22*a.hit);
    m.bone(shoulder,hand,8,4,p.light,5);
    if(fairy){
      const flap=15*a.breath+11*a.stride-10*a.wind;
      facet(m,shoulder,offset(shoulder,s*(30+wave),34,-10+flap),-s*11,10,0,blossom,'#ffe5e9');
      facet(m,shoulder,offset(shoulder,28*s,-19,-16-flap),5*s,9,0,leafGreen,p.light);
    }else if(frost){
      facet(m,shoulder,offset(shoulder,29*s,17+wave+9*a.hit,-6),0,8,3,p.accent,ice);
      facet(m,offset(head,13*s,14,0),offset(head,24*s,40-5*a.wind,-4),8,0,0,p.light,ice);
    }else if(!sand){
      facet(m,offset(head,17*s,8,1),offset(head,s*32,28+wave,-6),6,0,2,p.accent,p.light);
    }
  }
  if(sand){
    // 沙巾的两段尾布具有不同的摆幅。
    cap(m,head,14,30,15,26,'#285aa0');
    m.bone(offset(head,0,8,0),offset(head,0,13,0),29,28,p.gold,9);
    const knot=offset(head,-20,10,-6),fold=offset(knot,-20,-5+wave,-10);
    m.bone(knot,fold,9,8,p.accent,5);
    facet(m,fold,offset(fold,-7+wave,-29,-12),8,0,0,'#246eaf',p.light);
    m.orb(offset(head,3,12,28),[6,9,4],p.accent,5,3);
  }else if(fairy){
    for(const s of sides)facet(m,offset(head,0,21,0),offset(head,18*s,34+wave,3),0,7,0,leafGreen,p.light);
    cap(m,head,27,8,7,8,blossom);
  }else if(!frost){
    facet(m,offset(head,-7,15,0),offset(head,-16+wave,37,-15),12,0,0,p.base,p.light);
  }
}

// 岩偶先抬肩屈肘，再下压前臂，扑地后使拳头短暂回弹。
function giant(m,id,a,p){
  const sand=id==='sandstone',moon=id==='moonRock',rock=id==='frostRock';
  const reef=id==='reefGuard',grove=id==='groveBark',forge=id==='forgeGolem';
  const y=42+2*a.breath+4*a.wind-7*a.hit-3*a.hurt;
  const body=[2*a.stride,y,5*a.hit-4*a.wind];
  const face=offset(body,2,12-6*a.hit,4);
  feet(m,p,a,body,14,12);
  const waist=offset(body,0,-25,0),neck=offset(body,0,8,0);
  if(moon){
    cap(m,body,-5,34,25,27,p.dark);
    m.bone(waist,neck,28,23,p.base,6);
  }else m.bone(waist,neck,rock?31:grove?14:24,reef?35:grove?20:29,p.dark,7);
  cap(m,face,-4,grove?23:reef?33:30,moon?23:28,23,p.base);
  gaze(m,offset(face,2,3,21),10,5.7,p,a);
  for(const s of sides){
    const sway=s*a.stride*9;
    const shoulder=offset(body,s*21,6,0);
    const elbow=offset(shoulder,s*(11+4*a.wind),-8+21*a.wind-4*a.hit,sway);
    const hand=offset(elbow,s*(4-4*a.hit),-9+20*a.wind+4*a.recover,
      9+sway*.42+20*a.hit-4*a.wind);
    m.bone(shoulder,elbow,9,8,p.dark,5);
    m.bone(elbow,hand,8,11,forge?p.accent:p.base,5);
    if(forge){
      m.bone(offset(hand,0,-10,0),offset(hand,0,12,0),13,14,p.dark,6);
      m.bone(offset(hand,0,-1,0),offset(hand,0,4,0),14,14,p.gold,6);
    }else if(rock){
      m.bone(offset(hand,0,-13,1),offset(hand,0,12,0),9,15,p.base,5);
      facet(m,offset(hand,0,-9,7),offset(hand,s*6,16,10),5,0,1,p.light,ice);
    }else if(grove){
      m.bone(offset(hand,0,-11,0),offset(hand,0,9,0),12,9,'#835239',5);
      facet(m,hand,offset(hand,s*14,10,0),0,6,2,leafGreen,p.light);
    }else m.orb(hand,reef?[14,10,17]:[13,13,12],p.base,6,3);

    const crown=offset(face,s*14,13,-3);
    if(rock||moon){
      facet(m,crown,offset(crown,s*(rock?12:6),rock?30:16,-5),10,0,1,p.accent,rock?ice:p.light);
      if(rock)facet(m,elbow,offset(elbow,s*17,26-10*a.hit,-5),10,0,1,p.base,ice);
      else facet(m,shoulder,offset(shoulder,s*19,10+6*a.breath,0),0,7,3,p.base,p.light);
    }else if(reef||grove){
      const joint=offset(crown,s*12,10,-4);
      const branch=offset(joint,s*2,18+a.breath*2,2);
      const bark=reef?'#f47264':'#80462b';
      m.bone(crown,joint,6,5,bark,5);
      m.bone(joint,branch,5,2,bark,5);
      m.bone(joint,offset(joint,s*13,9,1),4,2,bark,4);
      if(grove){
        facet(m,joint,offset(joint,16*s,14,-2),0,7,0,leafGreen,p.light);
        facet(m,branch,offset(branch,s*12,6,-3),0,7,2,blossom,ivory);
      }else facet(m,branch,offset(branch,4,8,-2),5,0,0,'#f6ab7f',ivory);
    }else if(sand){
      m.bone(offset(crown,s*12,-32,1),offset(crown,s*10,4,1),8,10,'#2d5b91',5);
    }else if(forge){
      m.bone(crown,offset(crown,s*5,24,0),8,7,p.dark,6);
      m.bone(offset(crown,s*5,21,0),offset(crown,s*5,25,0),8,8,p.accent,6);
    }else{
      facet(m,crown,offset(crown,s*20,10+a.breath*3,3),0,9,2,leafGreen,p.light);
    }
  }
  if(sand){
    cap(m,face,19,30,12,24,'#224674');
    m.bone(offset(face,0,10,0),offset(face,0,15,0),30,29,p.gold,9);
    facet(m,offset(face,3,9,28),offset(face,3,33,22),7,0,0,p.accent,sea);
  }else if(reef||grove){
    for(const s of sides)facet(m,offset(body,0,-15,21),offset(body,s*26,1,13),0,7,2,
      reef?sea:leafGreen,reef?ice:p.light);
  }else if(id==='golem'){
    cap(m,face,17,25,10,21,leafGreen);
    facet(m,offset(face,0,16,0),offset(face,8,38+a.breath*3,0),7,0,0,leafGreen,p.light);
  }else if(moon||rock){
    facet(m,offset(face,0,7,22),offset(face,0,22,17),6,0,0,p.accent,p.light);
  }else if(forge){
    m.bone(offset(face,0,-12,18),offset(face,0,-12,25),10,8,p.gold,6);
  }
}

function shell(m,id,a,p){
  const crab=id==='reefCrab',frost=id==='frostHound';
  const body=[0,27+2*a.breath-3*a.wind-3*a.hurt,0];
  cap(m,body,0,crab?31:23,17,crab?19:27,p.base);
  // 左右步足以对角顺序交换支点，钳口和腕关节分别活动。
  for(const s of sides){
    for(const k of [-1,1]){
      const t=s*k*a.stride;
      const base=offset(body,s*14,-5,k*10);
      const knee=offset(base,s*16,4+4*t,k*4);
      const tip=[s*(41+5*t),2+Math.max(0,8*t),k*20+a.swing*s*k*8];
      m.bone(base,knee,6,4,p.dark,4);m.bone(knee,tip,5,1,p.base,4);
    }
    const elbow=offset(body,s*27,s*a.stride*4,10);
    const hand=offset(elbow,s*(8-11*a.hit),3+10*a.wind,12+13*a.hit);
    m.bone(offset(body,s*13,0,3),elbow,7,6,p.dark,5);
    m.bone(elbow,hand,5,8,p.base,5);
    const span=9+5*a.wind-6*a.hit;
    for(const k of [-1,1]){
      const end=offset(hand,s*(span*k-4),crab?16:9,crab?13:22);
      m.bone(hand,end,crab?10:8,1,k<0?p.light:p.accent,5);
    }
    if(crab){
      const stalk=offset(body,s*13,21+2*s*a.breath,7);
      m.bone(offset(body,s*10,8,2),stalk,4,3,p.dark,5);
      m.eye(stalk,5,p.eye);
      facet(m,offset(body,s*20,8,-7),offset(body,s*36,27,-15),0,7,0,sea,p.light);
    }
  }
  if(crab){
    facet(m,offset(body,0,10,-10),offset(body,0,50+a.breath*3,-16),8,0,0,'#fa766a','#ffbf90');
    return;
  }
  gaze(m,offset(body,2,5,24),8,4.8,p,a);
  // 尾节绕根、肘、刺座依次前倾，而非整体平移。
  const tail=offset(body,0,0,-18);
  const first=offset(tail,6,25,-8-5*a.wind);
  const second=offset(first,6+4*a.breath,21-10*a.hit,15-11*a.wind+12*a.hit);
  const claw=offset(second,-4,3+8*a.wind-17*a.hit,20+10*a.hit);
  const point=offset(claw,-6,-16-5*a.hit,7+9*a.hit);
  m.bone(tail,first,10,9,p.dark,6);m.bone(first,second,9,8,p.base,6);
  m.bone(second,claw,9,7,p.base,6);m.bone(claw,point,8,0,frost?ice:p.accent,6);
  if(frost){
    for(const s of sides)facet(m,first,offset(first,s*16,17,-5),4,-5,0,p.light,ice);
  }
}

// 水母的伞缘收缩与触须摆动错相，浅礁品种侧鳍宽，月海品种有月牙冠。
function jelly(m,id,a,p){
  const reef=id==='reefJelly',wave=a.breath*3;
  const body=[a.stride*3,57+wave-5*a.hurt,6*a.hit-4*a.wind];
  const r=32-wave+5*a.wind-3*a.hit;
  cap(m,body,4,r,27+wave,r*.88,p.base);
  m.bone(offset(body,0,-7,0),body,r+4,r,p.light,9);
  gaze(m,offset(body,3,8,r*.83),10,5,p,a);
  for(let i=-2;i<=2;i++){
    const root=offset(body,i*11,-4,i%2?10:-5);
    const phase=Math.sin(a.time*3+i*1.43),h=reef?20:17;
    const bend=offset(root,i*2+phase*6,-h,3*a.walk+6*a.hit);
    const tip=offset(bend,phase*4+wave,-h+Math.abs(i)*3-2*a.wind,-9*a.walk+7*a.hit);
    m.bone(root,bend,4,3,p.accent,4);m.bone(bend,tip,3,1,p.light,4);
    if(!reef&&i%2===0)m.orb(tip,[3,4,3],p.gold,4,3);
  }
  for(const s of sides){
    if(reef){
      facet(m,offset(body,s*21,-1,0),offset(body,s*48,15+wave+10*a.wind,-5),0,10,2,sea,ice);
    }else{
      facet(m,offset(body,s*8,18,-5),offset(body,s*25,32+wave,0),0,7,1,p.accent,p.light);
    }
  }
}

function flyer(m,id,a,p){
  const moon=id==='moonEye',forge=id==='forgeDrone';
  const body=[3*a.stride,37+3*a.breath-4*a.hurt,-6*a.wind+6*a.hit];
  cap(m,body,0,moon?30:24,moon?28:25,24,p.base);
  const lens=offset(body,2,4,23+4*a.wind);
  m.bone(offset(body,2,1,13),lens,17,15,p.dark,8);
  m.eye(lens,11+2*a.wind,p.eye);
  for(const s of sides){
    const side=offset(body,s*17,0,-2);
    if(moon){
      const joint=offset(side,s*15,3+6*s*a.swing,0);
      m.bone(side,joint,6,6,p.dark,5);
      // 双侧稳定翼靠近发射姿态时向前折。
      m.bone(joint,offset(joint,s*11,-21,6+15*a.wind),6,2,p.light,5);
      facet(m,joint,offset(joint,s*10,23+3*a.breath,-10+17*a.wind),7,0,2,p.base,p.accent);
    }else{
      const hub=offset(side,s*17,10+4*s*a.stride,-5+10*a.wind);
      m.bone(side,hub,5,4,p.dark,5);
      m.bone(offset(hub,0,-8,0),offset(hub,0,5,0),forge?12:8,forge?11:6,p.base,6);
      if(forge){
        m.bone(offset(hub,0,-8,0),offset(hub,0,-19-4*a.breath-5*a.hit,0),7,0,p.accent,6);
        facet(m,hub,offset(hub,s*14,13+7*a.wind,-4),0,7,2,p.dark,p.gold);
      }else{
        const angle=a.time*13*s;
        const arm=offset(hub,0,6,0),dx=Math.cos(angle)*18,dz=Math.sin(angle)*18;
        m.bone(offset(arm,-dx,0,-dz),offset(arm,dx,0,dz),3,3,p.light,4);
      }
    }
  }
  if(!moon){
    const keel=offset(body,0,-19,-1);
    m.bone(keel,offset(keel,0,-12,0),10,6,p.dark,6);
    m.bone(offset(keel,0,-12,0),offset(keel,0,-17-2*a.breath,0),6,2,forge?p.gold:p.accent,5);
  }
  const mast=offset(body,0,moon?24:17,-2);
  const antenna=offset(mast,4*a.stride,moon?19:18,4*a.hit);
  m.bone(mast,antenna,3,2,p.dark,4);
  m.orb(antenna,[5,5,5],p.accent,5,3);
}

function pulse(m,id,a,p){
  const forge=id==='forgeSpark';
  const body=[0,38+3*a.breath-4*a.hurt-6*a.hit,0];
  const r=25+5*a.wind;
  cap(m,body,0,r,24,r,p.base);
  gaze(m,offset(body,2,0,r-2),9,5,p,a);
  for(const s of sides){
    const lower=offset(body,s*12,-13,1);
    const foot=[s*23,5+Math.max(0,a.stride*s)*7,4+a.swing*s*8];
    m.bone(lower,foot,6,4,p.dark,5);
    m.orb(foot,[8,5,9],p.base,5,3);
    const shoulder=offset(body,s*19,1,-4);
    const coil=offset(shoulder,s*(14+9*a.hit),8+7*a.wind+4*s*a.swing,2);
    m.bone(shoulder,coil,7,8,p.dark,5);
    m.bone(offset(coil,0,-10,0),offset(coil,0,9,0),6,7,p.accent,6);
    if(forge){
      facet(m,coil,offset(coil,s*8,21+3*a.breath+5*a.wind,-4),7,0,0,p.accent,p.gold);
    }else{
      const spark=offset(coil,s*4,22+5*a.wind,0);
      m.bone(coil,spark,4,2,p.light,4);
      m.orb(spark,[6,6,6],p.gold,5,3);
    }
  }
  const crown=offset(body,0,21,0);
  if(forge)facet(m,crown,offset(crown,6*a.breath,28+10*a.wind,-2),11,0,0,'#fb6130','#ffce64');
  else m.bone(crown,offset(crown,0,9,0),10,7,p.accent,6);
}

function crawler(m,a,p){
  const body=[a.stride*2,33+a.breath-3*a.hurt,-4*a.wind+6*a.hit];
  m.bone(offset(body,0,-17,0),offset(body,0,19,0),32,24,p.base,6);
  gaze(m,offset(body,2,7,22),10,5,p,a);
  for(const s of sides){
    m.bone([s*20,14,0],[s*36,14,0],15,14,p.dark,8);
    m.bone([s*34,14,0],[s*38,14,0],9,8,p.light,6);
    const piston=offset(body,s*21,-5,12);
    const end=offset(piston,s*8,15*a.wind-7*a.hit-6,15+13*a.hit);
    m.bone(piston,end,6,4,p.light,5);
    const link=offset(body,s*18,10,-5);
    m.bone(link,offset(link,s*3,32+3*s*a.stride,0),6,5,p.dark,6);
  }
  const y=22+15*a.wind-10*a.hit,z=27+13*a.hit;
  m.bone([-41,y,z],[41,y,z],12,12,p.light,4);
  for(let i=-2;i<=2;i++){
    const dx=i*16;
    m.bone([dx,y+5,z+9],[dx+3,y-7,z+10],3,3,p.gold,4);
  }
}

export function minionCreature(m,id,a,p){
  switch(id){
    case 'mushroom':case 'groveBud':return sprout(m,a,p,id==='groveBud');
    case 'wisp':case 'mirage':case 'frostWisp':case 'groveFae':return spirit(m,id,a,p);
    case 'golem':case 'sandstone':case 'moonRock':case 'reefGuard':
    case 'frostRock':case 'groveBark':case 'forgeGolem':return giant(m,id,a,p);
    case 'scorpion':case 'reefCrab':case 'frostHound':return shell(m,id,a,p);
    case 'moonJelly':case 'reefJelly':return jelly(m,id,a,p);
    case 'drone':case 'moonEye':case 'forgeDrone':return flyer(m,id,a,p);
    case 'static':case 'forgeSpark':return pulse(m,id,a,p);
    case 'wreck':return crawler(m,a,p);
  }
}
