// 四章原生首领。前后轴为 z，骨段从根关节向外绘制，脚爪、掌心与手持物共享末端坐标。
export function wildCreature(m,id,a,p){
  const {base,light,dark,accent,gold,eye}=p;
  const {time:t,stride,swing,breath,wind,hit,recover,air,rage,hurt,mode,skill}=a;
  const tau=Math.PI*2,S=[-1,1],cream='#ffeac1',ink='#19172e';
  const push=hit*(mode==='charge'?13:8)-wind*5-3*hurt;
  const lift=breath*1.25-wind*6+hit*4-hurt*3+2*Math.abs(stride)-recover*2;
  const flare=wind*6+rage*3,flutter=Math.sin(t*5);
  const orb=(...v)=>m.orb(...v),rod=(...v)=>m.bone(...v);
  const gem=(v,r,col)=>orb(v,[r,r,r],col,6,4);
  const cone=(v,w,r,col,n=6)=>rod(v,w,r,.1,col,n);
  function arm(start,knee,end,r,col,joint=dark){
    rod(start,knee,r,r*.75,col);
    gem(knee,r,joint);
    rod(knee,end,r*.82,r*.69,col);
  }
  // 锐角眉梢在蓄力时压低，受击时向外扬起。瞳孔和眼白由引擎统一处理。
  function face(y,z,dx=6,r=3.8,c=eye){
    const angry=wind*.7+hit*.5+rage*.28-hurt*.68;
    for(const s of S){
      m.eye([s*dx,y,z],r,c);
      rod([s*(dx-r),y+r*(1-.56*angry),z+r*.66],
          [s*(dx+r*1.22),y+r*(1.32+.46*angry),z+r*.24],.85,1.47,ink,5);
    }
  }
  function facet(start,ridge,end,breadth,col,pale=light){
    const dx=end[0]-start[0],dy=end[1]-start[1],k=breadth/Math.max(.1,Math.hypot(dx,dy));
    const [x,y,z]=ridge,l=[x-k*dy,y+k*dx,z-4],r=[x+k*dy,y-k*dx,z-4];
    m.face([start,l,ridge],col);m.face([l,end,ridge],pale);
    m.face([r,ridge,end],col);m.face([start,ridge,r],pale);
  }
  // 有厚度的折边。脊线沿关节相连，叶片、羽尖、饰甲都跟随骨架。
  function blade(start,end,w,col,edge=gold,curve=0){
    const dx=end[0]-start[0],dy=end[1]-start[1],d=Math.hypot(dx,dy)||1;
    const point=(k,j,z)=>[start[0]+dx*k-dy*j/d,start[1]+dy*k+dx*j/d,start[2]+(end[2]-start[2])*k+z];
    const ridge=point(.47,curve,w*.7);
    for(const side of S){
      const a=point(.2,side*w*.78+curve*.5,0),b=point(.56,side*w+curve,0);
      m.face([start,a,ridge],col);m.face([a,b,ridge],side<0?col:edge);
      m.face([ridge,b,end],side<0?edge:col);
    }
  }
  function feet(h,width,r,col){
    for(const s of S){
      const foot=[s*(width+4*air),r*.65+Math.max(0,s*stride)*9+air*9,3+stride*s*11];
      arm([s*(width-2),h,0],[s*(width+3),h*.52+4*s*swing,8+s*stride*6],foot,r,col,base);
      const [x,v,z]=foot,sun=id==='sunWarden',crystal=id==='amethyst';
      orb(foot,[r*1.32,r*.75,r*1.46],col,8,4);
      const edge=sun?gold:crystal?'#d6a9ff':id==='orbit'?light:'#e3b980';
      for(const k of S)blade([x+k*r*.43,v+r*.55,z+r*.6],[x+k*r*.63,v-r*.28,z+r*1.64],r*.48,col,edge);
      if(id!=='scarlet')blade([x,v+r*2,z+5],[x,v+1,z+r*1.43],r*.73,edge,col);
    }
  }
  function crown(h,z,width,col=gold){
    for(let i=-2;i<=2;i++){
      const x=width*i*.48;
      cone([x,h,z],[x*1.21,h+13-2*Math.abs(i)+rage*2,z-3],3.8,col,5);
    }
    rod([-width,h,z],[width,h,z],2.3,2.3,col);
    gem([0,h,z+2],3.5,accent);
  }
  function disk(x,y,z,r,width,col,n=12){
    rod([x,y,z],[x,y,z+width],r,r,col,n);
  }

  if(id==='scarlet'){
    const y=38+lift,h=y+25,cap='#d73a4d',root='#bb8050';
    feet(y-4,12,7,root);
    orb([0,y,push],[19,22,17],cream);
    face(y+3,push+16,7,4.3);
    for(const s of S){
      // 菌褶围成高领，双叶披肩下面是胸前的红结。
      blade([0,y-10,push+18],[s*21,y-4,push+10],6,base,light,-s*2);
      rod([0,y-3,push+18],[s*4,y-1,push+18],1,.74,ink,5);
      disk(s*12,y-2,push+13,2.8,1.2,'#f29980',7);
      blade([0,y-10,push+19],[s*7,y-18,push+16],3,cap,accent);
    }
    gem([0,y-10,push+19],3.7,gold);
    orb([0,h-4,push],[35,8,31],'#eeb88d',12);
    orb([0,h+1,push],[37,19,32],cap,12,6);
    // 菌盖做出波浪形的翻檐，外缘和底部菌褶共用顶点。
    const rim=(i,r,dy)=>[r*Math.cos(i*tau/24),h+dy-1.3*(i%2),push+r*.86*Math.sin(i*tau/24)];
    for(let j=0;j<24;j++){
      m.face([rim(j,35,6),rim(j+1,35,6),rim(j+1,39,0),rim(j,39,0)],j%2?cap:'#f66054');
      m.face([rim(j,39,0),rim(j+1,39,0),rim(j+1,18,-10),rim(j,18,-10)],j%2?cream:'#e69a67');
      if(j%3===0)orb(rim(j,26,13.5),[5.4,3.5,5.4],cream,7,3);
    }
    crown(h+18,push+4,12);
    for(const s of S){
      const end=[s*(37+hit*5),y-4+wind*22-hit*7+s*swing*4,13+push];
      arm([s*15,y+1,push],[s*28,y-8+s*stride*4,6],end,5.6,root,cream);
      gem(end,8,cream);
      orb([end[0],end[1]+5,end[2]],[12,7,11],cap);
      for(const k of S)blade([end[0]+k*3,end[1]-1,end[2]+5],[end[0]+k*5,end[1]-9,end[2]+7],3,root,cream);
    }
  }else if(id==='hollow'||id==='sunWarden'||id==='amethyst'){
    const tree=id==='hollow',sun=id==='sunWarden',y=40+lift;
    const rock=tree?'#866442':sun?'#c07b40':'#624d99',edge=tree?'#acc754':sun?'#f9c55c':'#ce99ff';
    feet(y,14,10,rock);
    rod([0,y-10,0],[0,y+25,push],17,24,rock,8);
    orb([0,y+17,push],[25,15,18],base,8,4);
    for(const s of S){
      const elbow=[s*(34+hit*6),y+5+wind*15,s*stride*7];
      const fist=[s*(34-hit*6),y-6+s*swing*6+wind*32+air*12-hit*10,16+push+16*hit];
      arm([s*21,y+20,push],elbow,fist,10,rock,dark);
      orb([s*24,y+21,push],[13,13,14],rock,7,4);
      if(tree){
        for(let j=0;j<3;j++)blade([s*(19+j*4),y+31,push+8],[s*(26+j*5),y+13+j*4,push+13],5,base,edge,s*3);
      }else if(sun){
        for(let j=0;j<3;j++)blade([s*18,y+23-j*5,push+12],[s*(45-j*3),y+40-j*9,push+6],6,j%2?'#167f88':edge,cream);
      }else{
        for(let j=0;j<3;j++)facet([s*23,y+13,push+10],[s*(26+j*5),y+24,push+16],[s*(27+j*10),y+42-j*7,push+6],5,base,light);
      }
      orb(fist,[13,14,12],rock,7,4);
      rod([fist[0],fist[1]+6,fist[2]],[fist[0],fist[1]+10,fist[2]],13,12,edge,8);
      for(let j=-1;j<=1;j++){
        rod([fist[0]+j*6,fist[1]+3,fist[2]+8],[fist[0]+j*6,fist[1]-8,fist[2]+11],4,3,base,5);
        const x=s*(24+j*6);
        if(tree)orb([x,y+32+3*j,push],[7,5,7],j?edge:base,6,3);
        if(!tree&&!sun)cone([x,y+25,push-5],[x+s*(9+wind*5),y+50-7*j*j+rage*3,-11],6,edge,5);
      }
    }
    if(tree){
      rod([0,y+13,push],[0,y+46,push],19,15,rock,9);
      orb([0,y+45,push],[16,3,16],'#e3b67e');
      orb([0,y+46,push],[10,2,10],rock);
      for(const s of S){
        const tip=[s*21,y+52+breath,push];
        rod([s*10,y+37,push],tip,4,2,rock);
        facet(tip,[s*27,tip[1]+3,push+3],[s*33,tip[1]+5,push],4,base,edge);
      }
    }else if(sun){
      disk(0,y+34,push-10,20,5,gold);
      for(let j=0;j<11;j++){
        const u=j*tau/11+wind*.5-hit*.7,dx=Math.cos(u),dy=Math.sin(u);
        cone([dx*17,y+34+dy*17,-7],[dx*28,y+34+dy*28,-6],4.7,edge,4);
      }
    }else{
      orb([0,y+31,push],[15,16,15],rock,6,4);
      cone([0,y+36,push],[0,y+56,push-4],10,edge,5);
    }
    orb([0,y+29,push+11],[16,12,10],dark,8,4);
    face(y+30,push+20,6.8,4.25,cream);
    for(const s of S){
      const c=tree?base:sun?'#217983':'#7e64d5';
      blade([s*2,y+35,push+22],[s*20,y+41+(sun?5:0),push+12],4.5,c,edge);
      blade([s*14,y+30,push+16],[s*(sun?13:8),y+(tree?9:14),push+20],4,c,edge);
      blade([s*4,y-3,push+19],[s*22,y+14,push+15],4,rock,edge);
    }
    if(tree)blade([0,y+26,push+23],[0,y+11,push+20],6,rock,'#d5a15d');
    else if(sun)blade([0,y+39,push+19],[0,y+24,push+24],3,gold,cream);
    else blade([0,y+43,push+13],[0,y+33,push+22],5,accent,light);
    disk(0,y+5,15+push,10,3,edge,8);
    disk(0,y+5,18+push,8,2,dark,8);
    gem([0,y+5,20+push],4+wind*2,accent);
  }else if(id==='dusk'||id==='mirageKing'||id==='luna'){
    const moth=id==='luna',dusk=id==='dusk',y=47+lift;
    const silk=moth?'#83c6ff':dusk?'#af5bce':'#ebba64';
    const trim=moth?'#e6efff':dusk?'#ffb9d5':'#a5edea';
    const flap=Math.sin(t*(moth?4.6:dusk?6.4:3.2))*16-17*wind+13*hit;
    for(const s of S){
      for(const k of S){
        const upper=k>0,span=(upper?49:42)+.28*flap;
        const root=[s*6,y+4*k,push-5],tip=[s*span,y+(upper?43:-28)+breath*3,flap];
        const bend=[s*26,y+16*k,flap*.5+3],wing=[s*(span-2),y+8*k,flap*.9];
        if(dusk||moth){
          // 翼缘沿弧形分成四枚瓣；暮翅钩回，蓝月拖长后翅。
          const points=[root,[s*18,y+k*26,flap*.34],[s*36,tip[1]+k*2,flap*.77],tip,
            [s*(span+3),y+k*19,flap*.95],wing,[s*23,y+k*2,flap*.55],root];
          for(let j=0;j<7;j++){
            const l=points[j],r=points[j+1],q=l.map((v,i)=>(v+r[i])*.5);
            q[0]+=s*(j===3||j===4?4:0);q[1]+=k*(j===1||j===2?3:0);q[2]+=1;
            m.face([bend,l,q],j%2?silk:base);m.face([bend,q,r],silk);
            if(j>0&&j<6)blade(l,r,j===3?4:2.6,dark,trim);
          }
          blade(root,[tip[0]-s*4,tip[1]-k*5,tip[2]+3],4,silk,trim,s*k*3);
          disk(...bend,upper?9:6,4,dark);
          disk(bend[0],bend[1],bend[2]+4,upper?6:4,2,accent);
          if(moth)disk(bend[0]+s*2,bend[1]+1,bend[2]+6,upper?4.6:3.2,1,trim,8);
          else blade([bend[0]-s*3,bend[1]-4*k,bend[2]+7],[bend[0]+s*4,bend[1]+5*k,bend[2]+7],3,ink,trim);
          if(dusk&&!upper)blade(wing,[s*(36+flutter*4),y-41,flap+8],6,silk,trim,-s*5);
        }else{
          for(let j=0;j<5;j++){
            const tip=[s*(39+3*j),y+(6+j*(upper?9:6))*k,flap-4*j];
            blade([s*10,y+5*k,push-7],tip,7,j%2?'#1c777d':silk,j%2?trim:cream,s*k*4);
          }
        }
        if(moth&&!upper){
          const end=[s*(26+5*flutter),9+breath*4,11];
          arm(wing,[s*33,y-29,3],end,2.8,silk,trim);gem(end,4.4,trim);
        }
      }
      const antenna=[s*18,y+41+flutter*3,push+4];
      arm([s*6,y+18,push],[s*10,y+32,push],antenna,1.5,gold,trim);
      gem(antenna,3.5,accent);
      const palm=[s*(17+hit*8),y-12+wind*18+s*swing*3,push+15];
      arm([s*6,y+4,push],[s*13,y,8],palm,3.4,base,gold);gem(palm,4,accent);
    }
    for(let j=0;j<5;j++)orb([0,y-5-j*7,push+Math.sin(t*3-j)*3],[11-j,7,10-j],j%2?silk:base,7,4);
    orb([0,y+4,push],[13,14,11],trim);
    orb([0,y+15,push+5],[13,12,12],dark);
    face(y+17,push+16,6,4.5);
    const collar=moth?light:dusk?'#f7c0df':'#25b2b4';
    for(const s of S){
      blade([s*3,y+23,push+14],[s*(moth?17:13),y+(dusk?38:31),push+5],4,silk,trim);
      blade([0,y+2,push+15],[s*17,y+10,push+8],5,collar,cream);
      blade([s*11,y+1,push+8],[s*5,y-22,push+9],4,silk,collar,-s*4);
    }
    blade([0,y+7,push+18],[0,y-9,push+12],4,dark,accent);
    if(!moth&&!dusk)crown(y+26,push+8,10);
  }else if(id==='bramble'||id==='sphinx'||id==='eclipse'){
    const boar=id==='bramble',lion=id==='sphinx',y=(boar?39:43)+lift;
    const fur=boar?'#7d4a35':lion?'#d89f48':'#393766',trim=boar?'#8cb43e':lion?'#216b86':'#9850bf';
    orb([0,y,-6],[22,18,33],fur);
    orb([0,y+4,14],[24,21,20],fur);
    for(const s of S){
      for(const k of S){
        const step=s*k*stride,joint=[s*17,y*.56+step*4,k*25+step*4];
        const paw=[s*(16+air*4),6+Math.max(0,step)*9+air*10,k*20+step*11+hit*k*13];
        arm([s*13,y,k*17],joint,paw,8,fur,trim);
        orb(paw,[10,6.4,13],fur,8,4);
        if(k>0){
          blade([joint[0],joint[1]+6,joint[2]+6],[paw[0],paw[1]+3,paw[2]+10],6,trim,lion?gold:fur);
          blade([joint[0]-s*6,joint[1]+1,joint[2]+4],[joint[0]+s*11,joint[1]+9,joint[2]+1],4,trim,lion?cream:accent);
        }
        if(k>0)for(let j=-1;j<=1;j++)cone([paw[0]+j*4,paw[1],paw[2]+7],[paw[0]+j*4,paw[1]-3,paw[2]+15],2.8,lion?gold:accent);
      }
      for(let j=0;j<(lion?7:5);j++){
        const x=s*(16+j*3),r=[s*13,y+6-j*2,-5];
        if(lion){
          facet(r,[s*34,y+20-j*4,-8],[s*(52-j*2),y+39-j*6+flare+flutter*3,-14],5,j%2?gold:trim,cream);
        }else{
          const h=y+37-j*7+flare;
          cone([s*14,y+13-j*3,7-j*5],[x+s*10,h,4-j*7],7,j%2?base:trim,5);
        }
      }
      if(boar){
        const k=[s*28,y+18,push+23],end=[s*40,y+42+flare,push+14];
        arm([s*10,y+15,push+20],k,end,5,fur,trim);
        cone(k,[s*26,y+39,push+12],3.6,cream);
        facet(end,[s*44,end[1]+3,20],[s*51,end[1]+7,22],4,trim,light);
      }
    }
    const h=y+13+2*breath-7*wind-4*hit,z=22+push;
    orb([0,h,z],[20,19,18],fur);
    for(const s of S){
      if(lion){
        rod([s*10,h+16,z],[s*21,h-14,z+6],8,7,trim);
        for(let j=0;j<4;j++)rod([s*(13+2*j),h+11-j*6,z+8],[s*(14+2*j),h+9-j*6,z+8],7,7,gold);
      }else{
        cone([s*11,h+6,z],[s*19,h+31+flare,z-5],8,fur);
        facet([s*11,h+7,z+7],[s*15,h+17,z+5],[s*18,h+25,z],4,accent,trim);
      }
    }
    for(const s of S){
      // 鬃毛从颧骨分叉，面纹向眉尖延伸。
      for(let j=0;j<3;j++)blade([s*12,h+6-4*j,z+12],
        [s*(27-3*j),h+9-10*j+flare,z+7],5,fur,lion?gold:trim,s*3);
      blade([s*3,h+9,z+18],[s*20,h+18,z+7],4,lion?trim:fur,boar?cream:accent);
      if(boar){
        const fork=[s*28,y+18,push+23];
        cone(fork,[s*46,y+22+flare,push+18],4,cream);
        blade([s*11,h+15,z+10],[s*34,h+32+flare,z+12],6,base,light);
      }else blade([s*19,y+1,26],[s*10,y-15,26],6,trim,lion?gold:light);
    }
    face(h+3,z+16,8,4.7);
    orb([0,h-11-hit*4,z+16],[10,4,10],dark);
    orb([0,h-5,z+16],[11,7,11],boar?'#b9785c':cream);
    orb([0,h-3,z+26],[boar?8:5,boar?5:3,3],boar?'#de8c7e':ink);
    for(const s of S){
      if(boar){
        gem([s*3,h-3,z+29],1.6,ink);
        cone([s*10,h-10,z+17],[s*17,h+4,z+22],4.1,cream);
      }else cone([s*7,h-7,z+22],[s*8,h-15,z+24],2.6,cream);
    }
    if(lion){
      crown(h+17,z+9,16);
      disk(0,h+20,z+14,7,2,trim);
      disk(0,h+20,z+16,4.8,2,gold);
      blade([0,h+19,z+20],[0,h+7,z+19],3,trim,cream);
    }
    if(!lion&&!boar){
      let prev=[0,y,-30];
      for(let j=1;j<=6;j++){
        const q=[j*6*Math.sin(t*2-j*.25),y+6*j,-30-j*3];
        rod(prev,q,8-j*.8,8-j*1.1,j<4?fur:trim);
        prev=q;
      }
      gem(prev,4,accent);
      disk(0,h+14,z+13,6,1,accent);
      disk(2,h+16,z+14,5,1,fur);
    }
  }else if(id==='duneScorpion'){
    const y=27+lift,bronze='#b45c35',chitin='#f3ad57';
    orb([0,y,0],[23,16,27],bronze);
    for(let i=0;i<4;i++){
      orb([0,y+7-i,6-i*10],[22-i*2,11,9],i%2?base:chitin);
      for(const s of S){
        const step=(i%2?1:-1)*stride*s,z=16-i*11;
        arm([s*15,y,z],[s*(30+i*2),y+step*5,z],[s*(40+i*2),3+6*Math.max(0,step),z+step*9],4.4,bronze,gold);
      }
    }
    let prev=[0,y,-20];
    for(let i=0;i<=6;i++){
      const b=i/6,u=b*(2.17+wind*.45+hit*.42);
      const q=[6*Math.sin(t*2-b)+Math.sin(b*Math.PI)*24-b*13,y+7+Math.sin(u)*48+b*9,-23+38*(1-Math.cos(u))];
      rod(prev,q,8-i*.43,7-i*.4,i%2?dark:bronze);gem(q,8-i*.45,chitin);prev=q;
    }
    const sting=[prev[0]-7,prev[1]-18,prev[2]+10];
    cone(prev,sting,6,dark);blade(prev,sting,5,accent,chitin,-6);
    orb([0,y+5,19],[18,12,13],dark);face(y+9,30,8,4.5);
    for(const s of S){
      const x=s*(34+wind*6-hit*8),h=y+5+12*wind-hit*8+s*swing*4,z=27+push;
      arm([s*14,y,8],[s*28,y-1+s*stride*5,12],[x,h,z],7,bronze,gold);
      orb([x,h,z],[11,10,12],bronze);
      blade([x-s*6,h+6,z+9],[x+s*16,h+14,z+6],6,dark,chitin);
      blade([s*3,y+14,31],[s*18,y+24,19],4,bronze,gold);
      cone([s*5,y+1,29],[s*3,y-6,38],3.5,chitin);
      for(const k of S){
        const gap=7+wind*5-hit*5;
        const bend=[x+k*(gap+4),h-1,z+12];
        rod([x+k*6,h,z],bend,6.6,5.5,chitin);
        const tip=[x+k*gap,h-9,z+24];
        cone(bend,tip,5.4,dark);
        blade(bend,tip,4,chitin,bronze,k*3);
        cone(bend,[x+k*(gap-4),h-3,z+15],2.6,cream,5);
      }
    }
  }else if(id==='ancient'||id==='sandOracle'||id==='selene'){
    const tree=id==='ancient',moon=id==='selene',y=49+lift;
    const cloth=tree?'#6b4c41':moon?'#594b9a':'#ae493c',trim=tree?'#a4cd7d':moon?'#bcc9ff':'#f1bd62';
    for(let j=0;j<9;j++){
      const u=tau*j/9,s=Math.sin(u),c=Math.cos(u);
      const end=[c*(30+flare)+s*4*flutter,6+Math.abs(Math.sin(u+t*3))*4+7*air,s*22];
      if(tree){
        const elbow=[c*20,y*.52,s*16];
        arm([c*9,y,s*9],elbow,end,6,cloth,base);
        cone(end,[end[0]*1.25,3,end[2]*1.23],4,trim);
        blade([c*11,y-2,s*12],[c*28,end[1]+3,s*22],5,base,trim,4);
      }else{
        // 每片裙摆由两条褶线围合，窄金边随下摆波动。
        const pleat=(n,k,dy)=>{
          const a=tau*n/9,si=Math.sin(a),co=Math.cos(a);
          const hem=6+Math.abs(Math.sin(a+t*3))*4+7*air;
          return [co*(15+k*(18+flare))+si*4*flutter*k,y-4+(hem-y+4)*k+dy,si*(15+12*k)];
        };
        for(const d of S){
          const far=j+d*.5,side=(k,dy=0)=>pleat(far,k,dy),mid=(k,dy=0)=>pleat(j,k*1.1,dy);
          m.face([mid(0),side(0),side(.85),mid(.85)],d<0?base:cloth);
          m.face([mid(.85),side(.85),side(.91),mid(.91)],trim);
          m.face([mid(.91),side(.91),side(1),mid(1)],dark);
        }
      }
    }
    rod([0,y-13,0],[0,y+12,push],16,11,cloth,9);
    orb([0,y+20,push],[17,18,16],trim);
    orb([0,y+19,push+9],[14,12,12],dark);
    face(y+21,push+20,6.5,4.2);
    if(tree){
      blade([0,y+14,push+20],[0,y+5,push+23],5,trim,base);
      for(const s of S){
        blade([s*2,y+26,push+23],[s*24,y+43+flare,push+10],7,base,trim,s*3);
        blade([s*15,y+31,push+8],[s*24,y+54+flare,push+3],6,cloth,gold);
      }
    }else if(moon){
      blade([0,y+27,push+20],[0,y+48+flare,push+4],6,trim,gold);
      for(const s of S)blade([s*3,y+28,push+20],[s*25,y+38+flare,push+7],5,gold,cream);
    }else{
      disk(0,y+33,push-6,19,5,gold);disk(0,y+33,push-1,16,4,cloth);
      blade([0,y+40,push+8],[0,y+23,push+23],5,'#24bcae',gold);
    }
    gem([0,y+2,push+14],7,gold);gem([0,y+2,push+19],4.6,accent);
    for(const s of S){
      const elbow=[s*(29+flare),y-8+s*swing*5,4],hand=[s*(37+hit*5),y+3+wind*14-hit*9,18+push];
      arm([s*12,y+8,push],elbow,hand,7,cloth,gold);gem(hand,7,trim);
      blade([s*17,y+15,push+8],[s*3,y-4,push+18],6,trim,tree?base:gold);
      blade([s*15,y+22,push+15],[s*10,y+8,push+21],4,cloth,trim);
      if(!tree){
        blade([s*7,y-5,17],[s*11,5+4*s*flutter,30],7,moon?base:'#176d74',trim);
        blade([s*16,y+12,push+9],[s*30,y+1,push+8],7,cloth,gold);
      }
      if(tree){
        const fork=[s*29,y+31,-5];
        arm([s*8,y+8,-6],fork,[s*38,y+46,-3],6,cloth,base);
        for(let j=0;j<3;j++){
          const end=[s*(22+11*j),y+45-4*j+breath,-1];
          rod(fork,end,3,1.7,cloth);
          orb(end,[9,8,9],j%2?trim:base,7,4);
          blade(end,[s*(31+j*10),end[1]+12-6*j+flutter*3,5],6,base,trim,s*3);
          blade(end,[s*(24+j*10),end[1]-16,8],5,base,trim,-s*4);
        }
        for(const j of [-1,0,1])cone(hand,[hand[0]+j*6,hand[1]+9,hand[2]+9+8*hit],3.2,trim);
      }else if(moon){
        // 带有双层轮缘的弦月，收势时月弓向内合拢。
        const arc=(i,outer)=>{
          const u=(i/9-.42)*Math.PI;
          return [s*(15+(outer?32:23)*Math.cos(u)),y+22+(outer?33+flare:27+flare)*Math.sin(u),outer?-5:-1];
        };
        for(let i=0;i<9;i++){
          m.face([arc(i,1),arc(i,0),arc(i+1,0),arc(i+1,1)],i%3===1?cream:gold);
          rod(arc(i,0),arc(i+1,0),1.35,1.35,trim,4);
        }
        for(const k of S)blade([hand[0]+k*4,hand[1],hand[2]+4],[hand[0]+k*11,hand[1]+17,hand[2]],3,base,gold,-k*2);
        gem([hand[0],hand[1]+13+s*flutter*4,hand[2]],7,accent);
      }else{
        const [x,h,z]=hand;
        rod([x,h-28,z],[x,h+12,z],1.8,2.3,gold);
        rod([x,h+10,z],[x,h+16,z],3,8,dark,8);
        for(let j=-1;j<=1;j++)
          cone([x+j*4,h+15,z],[x+j*5+flutter*3,h+33-7*Math.abs(j)+flare,z+3],4,j?accent:cream);
      }
    }
    if(moon)for(let j=0;j<5;j++){
      const u=j*tau/5+t*.86+hit*.7;
      gem([41*Math.cos(u),y+13*Math.sin(2*u),25*Math.sin(u)],3.1,j%2?accent:gold);
    }
  }else if(id==='orbit'){
    // 轨道炮手的双肩炮沿弧形导轨前移，开火后炮管独立退回。
    const y=41+lift,metal='#6174ac',blue='#83d8ff';
    feet(y,15,9,metal);
    orb([0,y+7,push],[23,22,17],metal,9,5);
    orb([0,y+21,push+4],[17,17,15],light);
    orb([0,y+20,push+13],[16,11,10],dark);
    face(y+22,push+21,6,4.1,cream);
    for(const s of S){
      const shoulder=[s*20,y+21,push-3],joint=[s*34,y+30+wind*8,-2+push];
      const front=[s*(36-hit*8),y+37+wind*10-hit*15,19+push-hit*12];
      arm(shoulder,joint,front,7,metal,gold);
      orb(joint,[11,12,16],base);
      disk(...front,11,3,dark,8);
      disk(front[0],front[1],front[2]+3,8,2,blue,8);
      disk(front[0],front[1],front[2]+5,5.7,1,dark,8);
      gem([front[0],front[1],front[2]+6],2+wind*2,accent);
      const hand=[s*28,y-9+s*stride*5,13+push];
      arm([s*14,y+10,0],[s*29,y+6,4],hand,6,base,light);
      orb(hand,[7,9,8],metal);
      const [x,h,z]=hand;
      for(const k of S)blade([x+k*3,h+5,z+6],[x+k*5,h-9,z+8],3,dark,light);
      blade([s*14,y+21,push+13],[s*21,y+42+flare,push+4],5,base,blue);
      blade([s*4,y+26,push+22],[s*17,y+32,push+13],3,gold,cream);
      blade([0,y-4,push+19],[s*21,y+13,push+10],6,metal,blue);
    }
    disk(0,y+1,push+18,7,2,dark,8);
    blade([0,y+8,push+22],[0,y-5,push+22],5,blue,cream);
    const track=i=>{
      const angle=tau*i/18+t*.92+hit*.61;
      return [Math.cos(angle)*43,y+6+16*Math.cos(angle),Math.sin(angle)*28];
    };
    for(let i=0;i<18;i++)rod(track(i),track(i+1),.81,.81,blue,5);
    for(let i=0;i<18;i+=6)gem(track(i),4.4,accent);
  }else if(['overseer','streetCrusher','runner','coil','sentinel'].includes(id))city(m,id,a,p);
}

// 沉寂之城使用冷色金属、分节履带与嵌入式光学组件。
function city(m,id,a,p){
  const {time:t,wind,hit,breath,swing,stride,air,rage}=a;
  const {base,light,dark,eye,accent,gold}=p;
  const S=[-1,1],tau=Math.PI*2,steel='#748da7',rim='#c1e2ed',rubber='#152337';
  const z=hit*10-wind*6,y=41+breath+Math.abs(stride)*3-7*wind+3*hit;
  const rod=(...v)=>m.bone(...v),orb=(v,r,c)=>m.orb(v,r,c,8,4);
  function box(x,h,d,w,b,l,col){
    const corner=i=>[x+(i&1?w:-w),h+(i&2?b:-b),d+(i&4?l:-l)];
    for(const f of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])m.face(f.map(corner),col);
  }
  // 倒角装甲。内面向外鼓出，顶缘和侧缘使用不同的金属。
  function plate(x,h,d,w,b,paint,trim=rim){
    const points=[[0,1],[1,.68],[.89,-.46],[0,-1],[-.89,-.46],[-1,.68]];
    const ring=(k,z)=>points.map(([u,v])=>[x+w*u*k,h+b*v*k,d+z]);
    const outer=ring(1,0),inner=ring(.77,2);
    for(let i=0;i<6;i++){
      const j=(i+1)%6;
      m.face([inner[i],outer[i],outer[j],inner[j]],i===0||i===5?trim:dark);
    }
    m.face(inner,paint);
  }
  function lens(x,h,d,r){
    rod([x,h,d-4],[x,h,d],r*1.55,r*1.53,rubber,10);
    rod([x,h,d],[x,h,d+2],r*1.36,r*1.31,accent,10);
    m.eye([x,h,d+2],r,eye);
    const visor=id==='overseer'?rim:id==='streetCrusher'?gold:steel;
    for(const s of S){
      m.face([[x+s*r*.35,h+r*1.21,d+r*.68],[x+s*r*1.7,h+r*1.5,d],
        [x+s*r*1.42,h-r*.83,d],[x+s*r,h-r*.7,d+r*.42]],visor);
    }
    for(const s of S)rod([x,h+r*(1-.43*wind),d+r*.74],[x+r*s*1.54,h+r*1.57,d+r*.41],1.5,3.2,steel,5);
  }
  function turret(x,h,d,r){
    rod([x,h,d-4],[x,h,d+13],r,r*.93,dark,8);
    rod([x,h,d+10],[x,h,d+16],r*1.1,r*1.1,steel,8);
    rod([x,h,d+15],[x,h,d+17],r*.77,r*.77,rubber,8);
    rod([x,h,d+16],[x,h,d+18],r*.43,r*.46,accent,7);
  }
  if(id==='overseer'){
    const h=y+9;
    orb([0,h,z],[22,20,18],base);lens(0,h,z+16,10);
    for(const s of S){
      const x=s*(35+wind*4),u=h+10+5*s*swing;
      rod([s*12,h,z],[x,u,0],6,4,steel);
      rod([x,u-3,0],[x,u+6,0],11,13,dark,10);
      for(let j=0;j<4;j++){
        const a=j*tau/4+t*5;
        rod([x,u+7,0],[x+13*Math.cos(a),u+7,13*Math.sin(a)],2.1,.8,rim,5);
      }
      orb([x,u+7,0],[4,3,4],accent);
      plate(x,u,11,10,4,steel,accent);
      const tip=[s*28,h+31,z-7];
      m.face([[s*8,h+13,z],[s*18,h+5,z],tip],base);
      rod([s*13,h+9,z],tip,2.2,1.1,rim,5);
      rod([s*5,h-15,z+11],[s*15,h-24,z+12],3,1,steel,5);
      for(let j=0;j<8;j++){
        const a=j*tau/8,b=(j+1)*tau/8;
        rod([x+15*Math.cos(a),u+6,15*Math.sin(a)],[x+15*Math.cos(b),u+6,15*Math.sin(b)],1.6,1.6,steel,5);
      }
      orb([s*11,h-17,z+3],[5,8,6],steel);
      rod([s*11,h-22,z+3],[s*9,h-29-s*swing*3,z+5],3.8,.16,accent);
      const joint=[s*23,h-7,0],end=[s*(31+hit*7),h-16+wind*10,9+z];
      rod([s*10,h-2,z],joint,4,5,rubber);rod(joint,end,5,4,steel);
      turret(...end,6);
      plate(joint[0],joint[1],joint[2]+4,6,7,accent);
      rod([s*5,h+13,z],[s*14,h+27,z-3],1.6,.7,accent);
    }
    return;
  }
  if(id==='runner'){
    for(const s of S){
      const x=s*23;
      box(x,13,0,13,10,31,dark);
      for(let i=0;i<4;i++){
        const u=-24+i*16;
        rod([x,12,u],[x+s*15,12,u],9,9,rubber,9);
        rod([x+s*14,12,u],[x+s*17,12,u],6,5,steel,8);
      }
      // 连续封闭的履带在前后轮之间循环，移动时才推进。
      for(let i=0;i<16;i++){
        const u=tau*i/16+Math.atan2(stride,swing);
        const dx=Math.cos(u),dz=Math.sin(u),d=dx*23+dz*3;
        rod([x-12,12+dz*11,d+8*dx],[x+12,12+dz*11,d+8*dx],2,2,i%4?steel:gold,5);
      }
      box(x,27,0,14,3,32,base);
      plate(x,27,33,15,9,steel,gold);
      for(let i=-1;i<=1;i++){
        const u=x+6*i;
        m.face([[u-3,31,35.3],[u+1,31,35.3],[u+4,25,35.3],[u,25,35.3]],i?rubber:gold);
      }
      m.face([[x-s*10,29,30],[x+s*14,30,30],[x+s*16,45,-18],[x-s*7,45,-18]],steel);
      rod([x+s*12,30,30],[x+s*16,45,-18],1.8,2,gold,5);
      const end=[s*(29+wind*7),y+18+s*swing*3,6+z-hit*8];
      rod([s*12,y+1,0],end,7,6,dark);
      orb(end,[11,10,12],steel);turret(...end,7);
      turret(s*14,27,23+z,4);
    }
    rod([0,21,0],[0,y+20,z],26,19,base,7);
    rod([0,y+18,z],[0,y+23,z],20,19,steel,7);
    lens(0,y+6,z+19,7);
    plate(0,24,27,13,12,dark);
    for(let j=-1;j<=1;j++)box(0,24+4*j,30,8,1,1,steel);
    for(let j=-1;j<=1;j++)box(j*7,y+27,z,2,5,4,accent);
    return;
  }
  if(id==='coil'){
    rod([0,1,0],[0,14,0],31,23,dark,8);
    rod([0,9,0],[0,y+34,0],18,10,steel,8);
    for(let j=0;j<5;j++){
      const h=y+j*9-19;
      rod([0,h,0],[0,h+4,0],23-j,23-j,j%2?accent:dark,9);
    }
    orb([0,y+39,0],[10,10,10],light);
    for(const s of S){
      const q=[s*36,29+s*swing*4,2],high=75+wind*11-hit*10;
      rod([s*15,13,0],q,8,6,base);
      rod(q,[s*35,high,0],6,5,steel);
      for(let j=0;j<6;j++){
        const h=35+j*(high-39)/6;
        rod([s*35,h,0],[s*35,h+3,0],10,10,j%2?light:base,9);
      }
      orb([s*35,high,0],[9,9,9],dark);
      rod([s*35,high,0],[s*21,high+11,0],5,3,steel,6);
      rod([s*21,high+11,0],[s*16,high+9,0],4,4,accent,6);
      plate(s*23,17,11,10,10,base,accent);
      plate(s*35,high,8,7,8,dark,accent);
      orb([s*35,high+2,5],[5,5,5],accent);
    }
    for(const s of S){
      const tip=[s*38,y-10,21+z];
      rod([s*14,25,0],tip,6,4,steel);
      orb(tip,[8,8,8],base);
      diskBand(tip);
    }
    function diskBand(at){
      const [x,h,d]=at;
      rod([x,h,d+6],[x,h,d+9],6,5,rubber,7);
      orb([x,h,d+9],[3,3,2],light);
    }
    plate(0,10,27,17,10,steel,accent);
    plate(0,y+38,9,11,10,accent);
    lens(0,y+5,23,9);return;
  }
  const crusher=id==='streetCrusher';
  for(const s of S){
    const knee=[s*19,y*.61,9+s*stride*6],ankle=[s*18,7+air*8+Math.max(0,s*stride)*7,s*stride*11];
    rod([s*12,y,0],knee,9,8,dark);rod(knee,ankle,8,9,steel);
    orb(knee,[9,9,9],base);box(...ankle,11,6,13,rubber);
    plate(knee[0],knee[1],knee[2]+7,9,9,steel,crusher?gold:accent);
    plate(ankle[0],ankle[1]+3,ankle[2]+13,11,6,base);
    box(ankle[0],ankle[1],ankle[2]+12,8,2,2,gold);
  }
  rod([0,y-12,0],[0,y+23,z],19,28,base,8);
  box(0,y+12,z+15,20,9,7,dark);box(0,y+1,z+19,15,2,4,accent);
  orb([0,y+32,z],[17,14,15],steel);lens(0,y+31,z+14,7.5);
  plate(0,y+11,z+22,21,11,steel);
  plate(0,y+9,z+26,8,7,crusher?dark:accent);
  if(crusher){
    box(0,y+44,z+2,14,3,11,gold);
    box(0,y+41,z+11,17,2,7,steel);
  }else for(const s of S){
    const tip=[s*21,y+54+rage*4,z-4];
    m.face([[0,y+42,z+9],[s*13,y+31,z+8],tip],base);
    rod([s*6,y+41,z+10],tip,3,1,accent,5);
  }
  for(const s of S){
    const root=[s*23,y+22,z],joint=[s*35,y+9+15*wind+s*swing*7,8+z];
    orb(root,[13,11,14],steel);rod(root,joint,8,7,rubber);
    orb(joint,[9,9,9],base);
    plate(joint[0],joint[1],joint[2]+7,8,8,steel,accent);
    plate(s*26,y+22,z+12,14,10,crusher?gold:dark);
    for(let j=0;j<2;j++){
      const x=s*(21+8*j),u=y+23,d=z+14.3;
      m.face([[x-s*4,u+4,d],[x,u+4,d],[x+s*4,u-4,d],[x,u-4,d]],crusher?rubber:accent);
    }
    const ridge=[s*3,y+9,z+26];
    rod(ridge,[s*19,y+17,z+23],2,3,crusher?gold:rim,5);
    if(crusher){
      let prev=joint;
      for(let j=1;j<=5;j++){
        const phase=j*.29+t*2+s*.4;
        const tip=[s*(34+(5+hit*4)*Math.sin(phase)),Math.max(16,joint[1]-j*(6-5*wind)),joint[2]+j*(2.5+hit*3)];
        rod(prev,tip,2.8,2.8,j%2?rim:dark,6);prev=tip;
      }
      orb(prev,[13,13,13],dark);
      for(let j=0;j<7;j++){
        const u=tau*j/7+hit*.9,dx=Math.cos(u),dy=Math.sin(u);
        rod([prev[0]+dx*10,prev[1]+dy*10,prev[2]],[prev[0]+dx*17,prev[1]+dy*17,prev[2]],3,.1,gold,5);
      }
      orb([prev[0],prev[1],prev[2]+11],[5,5,4],gold);
    }else{
      const hand=[s*34,y+3-9*hit,20+z];
      rod(joint,hand,8,11,steel);
      turret(...hand,9);
      box(s*29,y+32,-6,9,12,11,rubber);
      for(let j=0;j<3;j++)turret(s*29,y+24+j*8,-3,3.45);
      rod([s*23,y+39,-6],[s*27,y+51+rage*4,-7],1.8,1,accent);
    }
  }
}
