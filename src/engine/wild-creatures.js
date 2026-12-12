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
  function feet(h,width,r,col){
    for(const s of S){
      const foot=[s*(width+4*air),r*.65+Math.max(0,s*stride)*9+air*9,3+stride*s*11];
      arm([s*(width-2),h,0],[s*(width+3),h*.52+4*s*swing,8+s*stride*6],foot,r,col,base);
      orb(foot,[r*1.22,r*.71,r*1.43],col,7,4);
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
    const y=38+lift,h=y+23,cap='#d73a4d',root='#bb8050';
    feet(y-4,12,7,root);
    orb([0,y,push],[19,22,17],cream);
    face(y+3,push+15);
    orb([0,h-4,push],[35,8,31],'#eeb88d',12);
    orb([0,h+1,push],[37,19,32],cap,12,6);
    for(let j=0;j<11;j++){
      const u=tau*j/11;
      orb([29*Math.cos(u),h+11,push+24*Math.sin(u)],[4.6,3.8,4.6],cream,6,3);
    }
    crown(h+18,push+4,12);
    for(const s of S){
      const end=[s*(37+hit*5),y-4+wind*22-hit*7+s*swing*4,13+push];
      arm([s*15,y+1,push],[s*28,y-8+s*stride*4,6],end,5.6,root,cream);
      gem(end,8,cream);
      orb([end[0],end[1]+5,end[2]],[12,7,11],cap);
      for(let j=-1;j<=1;j++)gem([end[0]+j*5,end[1]+8,end[2]+7],1.9,cream);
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
    orb([0,y+29,push+11],[14,11,9],dark,7,4);face(y+30,push+19,6,3.6,cream);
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
        facet(root,bend,tip,upper?14:10,silk,trim);
        if(dusk||moth){
          m.face([root,bend,wing],base);m.face([bend,tip,wing],silk);
          rod(root,wing,2.1,.7,dark);rod(wing,tip,1.5,.5,trim);
          disk(...bend,upper?8:5,2,dark);
          disk(bend[0],bend[1],bend[2]+2,upper?5:3,2,accent);
          if(moth)gem([bend[0]+s*2,bend[1]+2,bend[2]+4],3.4,trim);
          else cone([bend[0],bend[1],bend[2]+4],[bend[0]+s*8,bend[1]+7*k,bend[2]+5],2.7,trim);
        }else{
          for(let j=0;j<3;j++)
            cone([s*(11+j*6),y+8*k,push-7],[s*(38+j*5),y+(7+j*7)*k,flap-7],5,j%2?base:trim,4);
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
    face(y+17,push+15,6,4.4);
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
        orb(paw,[9,6,12],fur,7,4);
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
    face(h+3,z+15,8,4.3);
    orb([0,h-11-hit*4,z+16],[10,4,10],dark);
    orb([0,h-5,z+16],[11,7,11],boar?'#b9785c':cream);
    orb([0,h-3,z+26],[boar?8:5,boar?5:3,3],boar?'#de8c7e':ink);
    for(const s of S){
      if(boar){
        gem([s*3,h-3,z+29],1.6,ink);
        cone([s*10,h-10,z+17],[s*17,h+4,z+22],4.1,cream);
      }else cone([s*7,h-7,z+22],[s*8,h-15,z+24],2.6,cream);
    }
    if(lion)crown(h+17,z+9,16);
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
      const b=i/6,u=b*(2+wind*.55+hit*.6);
      const q=[8*Math.sin(t*2-b)+b*(8+hit*10),y+7+Math.sin(u)*48+b*9,-23+42*(1-Math.cos(u))];
      rod(prev,q,8-i*.43,7-i*.4,i%2?dark:bronze);gem(q,8-i*.45,chitin);prev=q;
    }
    cone(prev,[prev[0]-7,prev[1]-22,prev[2]+8],6,dark);
    orb([0,y+5,19],[18,12,13],dark);face(y+9,30,8,4.5);
    for(const s of S){
      const x=s*(34+wind*6-hit*8),h=y+5+12*wind-hit*8+s*swing*4,z=27+push;
      arm([s*14,y,8],[s*28,y-1+s*stride*5,12],[x,h,z],7,bronze,gold);
      orb([x,h,z],[11,10,12],bronze);
      for(const k of S){
        const gap=6+wind*5-hit*4;
        const bend=[x+k*(gap+4),h+6,z+12];
        rod([x+k*6,h,z],bend,6,4.3,chitin);
        cone(bend,[x+k*gap,h+7,z+25],4,dark);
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
      }else rod([c*7,y,s*7],end,5,9,j%2?cloth:base,5);
    }
    rod([0,y-13,0],[0,y+12,push],16,11,cloth,9);
    orb([0,y+20,push],[17,18,16],trim);
    orb([0,y+19,push+9],[14,12,12],dark);
    face(y+21,push+19,6,3.7);
    crown(y+34,push+7,14);
    gem([0,y+2,push+14],7,gold);gem([0,y+2,push+19],4.6,accent);
    for(const s of S){
      const elbow=[s*(29+flare),y-8+s*swing*5,4],hand=[s*(37+hit*5),y+3+wind*14-hit*9,18+push];
      arm([s*12,y+8,push],elbow,hand,7,cloth,gold);gem(hand,7,trim);
      if(tree){
        const fork=[s*29,y+31,-5];
        arm([s*8,y+8,-6],fork,[s*38,y+46,-3],6,cloth,base);
        for(let j=0;j<3;j++){
          const end=[s*(22+11*j),y+45-4*j+breath,-1];
          rod(fork,end,3,1.7,cloth);
          orb(end,[8,7,8],j%2?trim:base,7,4);
        }
        for(const j of [-1,0,1])cone(hand,[hand[0]+j*6,hand[1]+9,hand[2]+9+8*hit],3.2,trim);
      }else if(moon){
        const start=[s*15,y+11,-4],edge=[s*40,y+22+flare,-5];
        arm(start,edge,[s*19,y+47,-2],4,gold,trim);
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
    }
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
  function lens(x,h,d,r){
    rod([x,h,d-4],[x,h,d],r*1.55,r*1.53,rubber,10);
    rod([x,h,d],[x,h,d+2],r*1.36,r*1.31,accent,10);
    m.eye([x,h,d+2],r,eye);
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
      for(let j=0;j<8;j++){
        const a=j*tau/8,b=(j+1)*tau/8;
        rod([x+15*Math.cos(a),u+6,15*Math.sin(a)],[x+15*Math.cos(b),u+6,15*Math.sin(b)],1.6,1.6,steel,5);
      }
      orb([s*11,h-17,z+3],[5,8,6],steel);
      rod([s*11,h-22,z+3],[s*9,h-29-s*swing*3,z+5],3.8,.16,accent);
      const joint=[s*23,h-7,0],end=[s*(31+hit*7),h-16+wind*10,9+z];
      rod([s*10,h-2,z],joint,4,5,rubber);rod(joint,end,5,4,steel);
      turret(...end,6);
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
      const end=[s*(29+wind*7),y+18+s*swing*3,6+z-hit*8];
      rod([s*12,y+1,0],end,7,6,dark);
      orb(end,[11,10,12],steel);turret(...end,7);
      turret(s*14,27,23+z,4);
    }
    rod([0,21,0],[0,y+20,z],26,19,base,7);
    rod([0,y+18,z],[0,y+23,z],20,19,steel,7);
    lens(0,y+6,z+19,7);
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
    lens(0,y+5,23,9);return;
  }
  const crusher=id==='streetCrusher';
  for(const s of S){
    const knee=[s*19,y*.61,9+s*stride*6],ankle=[s*18,7+air*8+Math.max(0,s*stride)*7,s*stride*11];
    rod([s*12,y,0],knee,9,8,dark);rod(knee,ankle,8,9,steel);
    orb(knee,[9,9,9],base);box(...ankle,11,6,13,rubber);
    box(ankle[0],ankle[1],ankle[2]+12,8,2,2,gold);
  }
  rod([0,y-12,0],[0,y+23,z],19,28,base,8);
  box(0,y+12,z+15,20,9,7,dark);box(0,y+1,z+19,15,2,4,accent);
  orb([0,y+32,z],[17,14,15],steel);lens(0,y+31,z+14,7.5);
  for(const s of S){
    const root=[s*23,y+22,z],joint=[s*35,y+9+15*wind+s*swing*7,8+z];
    orb(root,[13,11,14],steel);rod(root,joint,8,7,rubber);
    orb(joint,[9,9,9],base);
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
