// 轮廓、包边和毛簇在关节的局部位置生成，与骨架使用同一个时钟。
const sides=[-1,1];
const plus=([x,y,z],a,b,c)=>[x+a,y+b,z+c];
const between=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);
export function fronds(m){
  // 一尖两肩的折面。背面也收拢到独立的脊，避免侧视时变成纸片。
  return function leaf(root,tip,w,col,lit,d=3){
    const x=tip[0]-root[0],y=tip[1]-root[1],l=Math.hypot(x,y)||1;
    const a=between(root,tip,.34),b=between(root,tip,.65),spine=plus(a,0,0,d);
    const edge=(v,k)=>plus(v,-y*w*k/l,x*w*k/l,0);
    const rim=[root,edge(a,1),edge(b,.74),tip,edge(b,-.74),edge(a,-1)];
    const back=plus(a,0,0,-d*.65);
    for(let i=0;i<6;i++){
      const u=rim[i],v=rim[(i+1)%6];
      m.face([u,v,spine],i>2?col:lit);
      m.face([v,u,back],col);
    }
  };
}
export function sockets(m,a,p,y,z,dx,r,col=p.eye){
  for(const s of sides){
    const x=s*dx,angry=.65-.3*a.wind-.23*a.rage+.4*a.hurt;
    m.orb([x,y+.12*r,z-.44*r],[1.35*r,1.45*r,.93*r],p.dark,8,4);
    m.eye([x,y,z+.16*r],r,col);
    const inner=[x-s*r*.84,y+angry*r,z+.82*r],bend=[x+s*r*.31,y+1.22*r,z+.64*r];
    m.bone(inner,bend,.95,1.33,p.dark,5);
    m.bone(bend,[x+s*r*1.53,y+(1.38+a.hit*.36)*r,z],1.35,.43,p.dark,5);
  }
}

// 深礁潮狮。鬃毛呈扇形展开，前鳍撑地，长尾在后方卷起。
export function tideLion(m,a,p){
  const {time,stride,swing,walk,hit,wind,breath,rage,hurt}=a;
  const y=27+breath*2-wind*4+hit*3-2*hurt,h=y+27+3*breath+6*wind-5*hit;
  const z=11+hit*10-wind*4,fur='#2b889b',chin='#d7ffe5',coral='#e75c60',sun='#ffc687';
  const leaf=fronds(m),rod=(...v)=>m.bone(...v),orb=(...v)=>m.orb(...v);
  orb([0,y-5,-8],[24,18,30],fur,10,6);
  rod([0,y-2,1],[0,h,z],20,15,p.base,9);
  orb([0,y+1,8],[18,21,16],p.light);
  let tail=[0,y-7,-25];
  for(let j=1;j<=5;j++){
    const next=[-j*8,y-9+j*j*1.47+5*Math.sin(time*3-j*.35),-23-j];
    rod(tail,next,12-j*1.52,10-j*1.55,fur);tail=next;
  }
  for(const s of sides)leaf(tail,plus(tail,s*11-3,12+s*4,4),5,p.base,p.light);
  for(let i=0;i<15;i++){
    const t=i*2*Math.PI/15,dx=Math.cos(t),dy=Math.sin(t),r=36+5*wind+rage*3+(i%2)*5;
    const base=[10*dx,h+10*dy,z-7],tip=[r*dx,h+.9*r*dy,z-10+3*Math.cos(3*time+t)];
    leaf(base,tip,8.6,i%2?'#24728c':fur,i%2?'#3dcab7':p.light,7);
    if(i%2)leaf(between(base,tip,.53),plus(tip,dx*3,dy*3,3),2.4,coral,sun);
  }
  orb([0,h,z],[20,18,17],fur,10,6);
  for(const s of sides){
    const elbow=[s*24,y-8+walk*stride*s*6,6],paw=[s*(29+4*hit),6+walk*Math.max(0,s*stride)*8+a.air*7,20+7*s*swing*walk+9*hit];
    rod([s*12,y+6,0],elbow,9,7,p.base);rod(elbow,paw,7,8,fur);
    orb(paw,[11,6,11],fur,8,4);
    for(const j of [-1,0,1])leaf(plus(paw,j*4,2,3),plus(paw,s*6+7*j,-4,16-j*j*3),3.9,fur,p.light);
    // 珊瑚分叉随头部俯仰，轮廓与霜镜冰原的晶冠分开。
    const fork=[s*21,h+22,z-1],end=plus(fork,s*3,14+rage*4,-4);
    rod([s*12,h+10,z-1],fork,4,3.1,coral);
    rod(fork,end,3.2,1.8,coral);rod(fork,plus(fork,s*10,7,0),2.7,1.8,coral);
    rod(plus(fork,2*s,7,-2),plus(fork,-6*s,14,1),2.1,.94,sun,5);
    orb(end,[2.3,3,2.3],sun,6,3);
    leaf([s*12,h+4,z+7],[s*28,h+14,z+4],6,p.dark,p.light);
    leaf([s*9,h-2,z+11],[s*23,h-8,z+12],4.2,fur,p.light);
    orb([s*5,h-6,z+16],[7.3,6.3,7.7],chin);
    for(let j=0;j<3;j++)rod([s*9,h-6-j*2,z+20],[s*(26-j),h-3-j*6,z+19],.94,.22,sun,4);
  }
  sockets(m,a,p,h+3,z+15,8,3.9);
  orb([0,h-11-4*hit,z+15],[8,4,7],p.dark);
  orb([0,h-3,z+22],[5.6,3.2,3.2],p.dark);
  leaf([0,h+9,z+17],[0,h+23,z+9],4,coral,sun);
}

// 雪绒蛾、极夜晶蝶、流芳蝶。翼面沿展向逐排折叠，翅脉、眼斑与尾突共用翼面采样。
export function winged(m,id,a,p,y,lean){
  const {time,wind,hit,swing,breath,stride,rage}=a;
  const snow=id==='frostMoth',ice=id==='frostEye',bloom=!snow&&!ice;
  const rim=snow?'#74478e':ice?'#31307c':'#692956';
  const silk=snow?'#cfadfa':ice?'#6d7def':'#ee699b';
  const edge=snow?'#eee4ff':ice?'#74f6ff':'#ffcf80';
  const flap=Math.sin(time*(snow?4.2:ice?5.4:6.2))+stride*.27,turn=flap*.50-.52*wind+.37*hit;
  const leaf=fronds(m),rod=(...v)=>m.bone(...v),orb=(...v)=>m.orb(...v);
  for(const s of sides){
    for(const j of sides){
      const upper=j>0,length=(upper?49:39)+(ice?4:0);
      const breadth=(upper?19:15)+(snow?2:0);
      const at=(t,k,depth=0)=>{
        const width=breadth*(snow?Math.sqrt(Math.max(0,1-(2*t-1)**2)):Math.min(t*2.15,(1-t)*(ice?2.1:2.55)));
        const arc=k*width;
        return [s*(6+length*t*Math.cos(turn)-arc*.36),
          y+j*(4+t*(upper?28:21)+arc+(upper?1:-1)*s*swing*3*t+flap*t*3),
          lean-5+length*t*Math.sin(turn)+Math.sin(t*Math.PI)*6-arc*.21+depth];
      };
      // 相邻两片首尾相接，以深色收边。每片带一条不对称的亮纹。
      const rows=[0,.19,.38,.55,.72,.88,1],cols=[-1,-.83,-.28,.18,.76,1];
      let prev;
      for(let i=0;i<rows.length;i++){
        const row=cols.map((k,u)=>at(rows[i],k,u===3?2:0));
        if(i)for(let u=0;u<cols.length-1;u++){
          const c=u===0||u===4||i===6?rim:u===1&&i>2?edge:u===3&&i>3?p.light:i===2||u===2?silk:p.accent;
          m.face([prev[u],prev[u+1],row[u+1],row[u]],c);
        }
        prev=row;
      }
      for(const k of [-.72,.69]){
        rod(at(.07,0,1),at(.46,k*.65,2.2),1.24,.84,rim,5);
        rod(at(.46,k*.65,2.2),at(.86,k,1),.87,.32,rim,5);
      }
      const spot=at(.66,0,2.6);
      if(ice){
        leaf(at(.42,0,3),at(.92,.12,3),upper?9:6,rim,silk,2);
        leaf(at(.51,0,5),at(.84,.08,5),4.4,p.light,edge,2.4);
        for(const k of [-1,1])leaf(at(.45,k*.75),at(.72,k*1.42),4,p.base,edge);
        leaf(at(.78,.22),plus(at(1,0),s*7,j*9,1),4.2,silk,edge);
      }else{
        orb(spot,[upper?6.3:5.4,upper?7:5,2.4],rim,8,4);
        orb(plus(spot,0,0,2.1),[3.7,4,1.35],bloom?edge:p.light,7,3);
        if(bloom)orb(plus(spot,s,1,3),[2,2.6,1],rim,6,3);
        if(!upper&&bloom){
          const tip=plus(at(.79,.24),s*(7+4*flap),-18+4*wind,7);
          leaf(at(.58,.24),tip,5,rim,silk);leaf(tip,plus(tip,s*6,-5,1),2.8,silk,edge);
        }
        for(let k=0;k<3;k++){
          const v=at(.39+k*.17,.79,2);
          if(snow)leaf(v,plus(v,s*3,7*j,2),3,silk,edge);
          else orb(v,[1.86,2.12,1.35],edge,5,3);
        }
      }
    }
    const root=[s*4,y+21,lean],k=[s*9,y+32+breath,lean+1],tip=[s*(17+2*flap),y+39+breath*2,lean+6];
    rod(root,k,1.55,1.3,rim);rod(k,tip,1.3,.94,rim);
    if(snow)for(let i=0;i<4;i++){
      const v=between(k,tip,i*.24);
      leaf(v,plus(v,-s*1.5,5,1),1.4,silk,edge);
    }
    if(ice)leaf(k,plus(tip,s*4,5,1),3,p.accent,p.light);
    else orb(tip,[3,3.5,2.8],edge,6,4);
    for(let i=0;i<2;i++){
      const elbow=[s*(15+i*4),y-4-i*9+6*wind,11];
      const hand=[s*(13+i*5),elbow[1]-12+hit*8,19+hit*5];
      rod([s*5,y-i*8,4],elbow,2.85,2,rim);rod(elbow,hand,2,1.2,silk);
      leaf(hand,plus(hand,s*3,-4,5),2.2,silk,edge);
    }
  }
  for(let j=0;j<4;j++)orb([0,y-8-j*7,lean+Math.sin(time*3-j)*2],[9-j,8,9-j],j%2?silk:rim,7,4);
  orb([0,y+2,lean],[13,14,13],snow?p.light:silk);
  for(let i=-3;i<=3;i++){
    const root=[i*3.7,y+7,lean+10-Math.abs(i)*2];
    leaf(root,plus(root,i*2,-(snow?14:10)+Math.abs(i),5),snow?5.1:3.8,snow?'#b4d6f6':rim,edge);
  }
  orb([0,y+17,lean+1],[14,12,13],snow?silk:rim);
  sockets(m,a,p,y+18,lean+12,6.6,4.48);
  if(ice)leaf([0,y+20,lean+14],[0,y+39+4*rage,lean+7],5,p.accent,p.light);
  else if(bloom)for(let i=-1;i<=1;i++)leaf([0,y+24,lean+10],[i*10,y+36-i*i*5,lean+8],4,silk,edge);
}
