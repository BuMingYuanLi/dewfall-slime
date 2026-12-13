// 沙海与潮汐礁湾。所有关节在局部坐标中旋转，底面为 y=0，面向 +z。
const amber=['#392042','#754033','#ba632f','#e89637','#ffce64','#fff1af','#139797','#49ebcf','#d6ffed'];
const lapis=['#242041','#323361','#305486','#17769a','#38b2bd','#b8f7ed','#ed9c39','#ffde79','#fffbe1'];
const tide =['#171c4b','#25336f','#28519d','#267ebe','#2cbbce','#b7faef','#37d2cc','#64ffdf','#f3fff2'];
const ruby =['#391d45','#6f2546','#be3241','#ea533e','#ff9460','#ffe0a2','#2693a8','#63f2dc','#edfff7'];
const sides=[-1,1];

export function tideModel(v,id,p){
  const B=(x,y,z,w,h,d,c)=>v.box(x,y,z,w,h,d,c);
  const J=(x,y,z,rx,ry,rz,fn)=>v.joint(x,y,z,rx,ry,rz,fn);
  const {sin,cos,max,abs}=Math;
  const {t,walk,load,hit,stun,breath,angry}=p;
  const wave=sin(t*3.4),ease=1-stun*.85;
  const sea=id.startsWith('reef'),crab=id==='reefClaw',sand=id==='duneScorpion';
  const colors=crab?ruby:sea?tide:id==='sunWarden'||id==='sandOracle'?lapis:amber;
  const [ink,deep,base,mid,edge,light,gem,glow,white]=colors;
  const gold='#f8b647',sun='#ffe991',bronze='#a34e2c',foam='#affff4';
  const aura=angry?'#ff584b':glow;
  // 阶梯体块有收边的顶底和内缩的侧面。
  function mass(x,y,z,w,h,d,c,rim=c){
    const a=Math.min(1.6,w*.16,h*.19,d*.18);
    B(x,y,z,w-2*a,h-2*a,d,c);
    B(x,y,z,w,h-2*a,d-2*a,c);
    B(x,y,z,w-2*a,h,d-2*a,rim);
  }
  function jewel(x,y,z,s,c=aura){
    B(x,y,z,s*1.35,s*.72,.86,c);
    B(x,y,z+.03,s*.68,s*1.42,.88,c);
    B(x-s*.11,y+s*.21,z+.5,s*.37,s*.4,.31,white);
  }
  function eye(x,y,z,s=1){
    B(x,y,z,3.15*s,2.67*s,1.1,ink);
    B(x,y,z+.53,2.45*s,2.08*s,.65,aura);
    B(x,y-.12*s,z+.95,.85*s,1.82*s,.35,deep);
    B(x-.47*s,y+.5*s,z+1.14,.63*s,.62*s,.25,white);
  }
  function coral(x,y,z,side){
    J(x,y,z,0,0,-side*(.26+wave*.06),()=>{
      B(0,1.6,0,1.7,4.5,1.9,'#db4f69');
      B(0,4.2,0,1.4,2,1.6,'#ff9981');
      B(1.5*side,2.2,0,2.2,1.2,1.4,'#f97073');
      B(2.4*side,3.3,0,1.05,1.7,1.16,'#ffbb8b');
      B(-side,3.5,.1,1.22,1.1,1.22,'#ff7e6c');
    });
  }
  function disc(x,y,z,r,c){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      J(x+cos(a)*r,y+sin(a)*r,z,0,0,a,()=>B(0,0,0,1.36,r*.59,1.5,i%3?c:sun));
    }
  }

  // 铜钳蝎王的尾节从背甲后方翻起。赤潮巨螯改为带珊瑚和贝珠的拱壳。
  function carapace(){
    const crouch=load*1.35+stun*1.8;
    const height=(crab?11.7:9.6)-crouch+.38*breath+hit*.65;
    for(const s of sides){
      for(let i=0;i<3;i++){
        const step=walk*s*(i===1?-1:1);
        J(5*s,height-1,-4.6+i*3.3,.18*step,-s*(.54-i*.34),s*(.06+load*.13+step*.07),()=>{
          B(s*2,0,0,5,2.2,2.6,deep);
          mass(s*4,0,0,3.7,3.3,3.4,mid,edge);
          J(s*4.6,-.7,0,0,0,s*(.36+i*.12+.13*step),()=>{
            const h=height-.77+step*.8;
            B(.4*s,-h*.32,0,1.9,h*.68,2.25,base);
            B(.4*s,-h*.67,0,1.6,h*.33,1.94,ink);
            B(.3*s,-h*.86,0,1.15,h*.23,1.42,edge);
          });
        });
      }
    }
    if(sand){
      // 偏向一侧盘起，蓄势后刺尖朝前扣落。
      J(0,height,-4.7,-.22+hit*.32,0,-.18+.09*wave,()=>{
        for(let i=0;i<5;i++){
          const a=i/4;
          const x=a*(6+wave),y=a*(15+2*load),z=-2.7*sin(a*3.14)+a*hit*3;
          J(x,y,z,-.46+a*1.2,0,-.22,()=>{
            mass(0,0,0,5.9-a,4.3,5.1-a,base,mid);
            B(0,.6,2.4-a*.5,2.6,.95,.8,edge);
          });
        }
        J(6+wave,15+2*load,hit*3,.4+hit*.9-load*.32,0,.35,()=>{
          mass(-1.8,1.4,1,6,5.1,5.4,mid,edge);
          B(-4.6,1.25,1.8,2.5,3.1,3.7,deep);
          B(-5.6,.24,2.5,1.86,3.1,2.45,gem);
          B(-6,-1.7,3.1,1.05,1.7,1.12,aura);
          jewel(-1.6,1.35,3.9,1.6);
        });
      });
    }
    J(0,height,0,.05+hit*.13,0,.035*walk,()=>{
      mass(0,0,0,16,9,11,deep,base);
      mass(0,3,-1,17,6.5,10,mid,edge);
      mass(0,0,3,13.7,7,6,base,mid);
      for(const s of sides){
        if(crab){
          mass(s*5,7,-1,6.5,5.2,7.5,base,mid);
          coral(s*5.6,9.91,-1,s);
          J(s*4.1,3,3,.08,0,-s*(.14+.09*wave),()=>{
            B(0,2,0,1.5,5,1.56,deep);
            mass(0,4.6,0,4,4.2,3.4,edge,light);
            eye(0,4.6,1.35,1.13);
          });
        }else{
          eye(s*3.1,1,6);
          J(s*3.4,2.56,6,0,0,s*.28,()=>B(0,0,0,5.2,1.25,1.64,edge));
          B(s*6.9,4,1,2.5,4,2.6,mid);
        }
        J(s*2,-2,6,0,0,s*(-.33+.16*hit),()=>{
          B(0,0,0,2.1,2.3,2.5,ink);B(-.4*s,-1.45,.4,1.3,1.77,1.4,light);
        });
        // 肘部展开，主钳与活动钳错开合拢。
        J(s*5.72,.4,3.7,.12-hit*.2,-s*(.06+hit*.31),s*(.13+.28*load-.29*hit+walk*.09),()=>{
          mass(s*3,0,0,6.4,3.4,4,deep,mid);
          J(s*4.76,0,1,.14+hit*.47,-.14*s,s*(-.18+.29*load+.64*hit),()=>{
            mass(0,0,0,6.1,6.3,6.5,base,edge);
            mass(s*1.1,2.4,0,4.5,6.67,5.3,mid,edge);
            B(1.11*s,6,0,2.25,2.2,3.6,edge);
            B(.65*s,7.42,0,1.36,1.45,2.6,light);
            J(-s*1.82,1.1,.89,0,0,s*(.34+load*.36-hit*.54+.1*wave),()=>{
              B(-s*.9,1.85,0,2.1,4.6,3.95,mid);
              B(-s*.69,4.54,0,1.57,2.32,2.86,light);
            });
            jewel(0,-.1,3.33,1.42);
          });
        });
      }
      if(crab){
        for(let i=-2;i<=2;i++)J(i*1.4,8,-2,0,0,-i*.24,()=>B(0,3.5,0,1.4,8-abs(i),2,gold));
        mass(0,6.6,1.8,4.6,4.3,3.55,foam,white); B(0,6.2,3.86,1.62,1.93,.8,gold);
        for(const s of sides)B(s*4.6,.9,6,2.2,.98,.76,light);
      }else jewel(0,3.88,4.4,2.5);
    });
  }

  // 黄沙守卫，胡狼面盔，双层甲裙和能够独立砸落的重拳。
  function warden(){
    const y=12-2*load-2.6*stun+.3*breath;
    for(const s of sides){
      J(s*3.2,y,0,.25*s*walk,0,.08*s,()=>{
        B(0,-3,0,4,6,4,deep);
        mass(0,-6.4,0,5.3,5.6,5.5,mid,base);
        B(0,-5,2.65,3.6,1.25,1,gold);
        mass(0,-y+2,1,6,4,7,deep,ink);
        for(let j=-1;j<=1;j++)B(j*1.44,-y+2,4.17,1.17,1.55,1.1,edge);
      });
    }
    J(0,y,0,.19*hit-.19*load,0,.04*walk,()=>{
      mass(0,0,0,11,5,7,base,deep);
      mass(0,5,0,13,8,8,deep,mid);
      B(0,0,3.6,10.8,1.66,1.46,bronze);
      for(const s of sides){
        J(s*3.3,-1,4,0,0,s*.16,()=>{
          B(0,-1.5,0,4.2,5.3,1.54,mid);
          B(0,-3.4,.1,4.5,1.3,1.7,gold);
        });
        for(let j=0;j<3;j++){
          B((1.2+j*1.8)*s,5+j*.82,4.1,2.04,2.7,1.3,j===1?gold:bronze);
          B((1.2+j*1.8)*s,6.4+j*.82,4.2,2.04,.65,1.6,sun);
        }
        const lift=load*(s<0?1:.82)+.14*max(0,walk*s);
        J(s*6,7,0,-.38-lift*1.24+hit*.35,0,s*(.44+.25*lift-.44*hit),()=>{
          mass(s,0,0,7.5,5.6,7,bronze,gold);
          B(s,1,3.36,5,1,1,sun);
          B(s,-3.8,0,4.6,4.7,4.3,base);
          J(s,-5,0,-.49+hit*.52,0,-s*.18,()=>{
            mass(0,-1.2,0,7,6.8,7,mid,deep);
            B(0,1,0,6.66,1.3,6.86,gold);
            jewel(0,-1.4,3.8,2,foam);
            for(let i=-1;i<=1;i++)B(i*1.93,-4,.36,1.66,3.44,5.72,bronze);
            B(-s*3,-3.2,1.2,1.8,2.24,4.52,gold);
          });
        });
      }
      B(0,-2.1,4.5,2.4,7,1.96,gold);jewel(0,-.1,5.5,1.93,foam);
      jewel(0,5.65,5.1,2.55,foam);
      J(0,10,0,.1*wave+.36*stun,-.2*walk,0,()=>{
        mass(0,1,0,10.3,7,8,ink,base);
        mass(0,-.23,4,4.54,3.4,5,deep,mid);
        B(0,.21,6.47,3,1.14,1.21,ink);
        B(0,-1.64,5,3.37,.71,3.12,gold);
        for(const s of sides){
          J(s*3.8,3,-1,0,0,-s*(.16+.17*load),()=>{
            B(0,1.3,0,2.9,4.7,3,deep);
            B(0,2.3,1.36,1.3,3,1.15,bronze);
            B(0,4.4,0,1.45,1.83,2,gold);
          });
          J(s*2.7,1.61,4.24,0,0,.23*s,()=>{
            B(0,0,.68,3.14,1.52,.92,angry?'#ff513d':foam);
            B(0,1.06,.38,3.8,.68,1.19,gold);
          });
          B(s*4.85,.5,.4,1.7,4.4,4.9,bronze);
          B(s*5.42,.63,.4,1.2,3.5,3.3,gold);
        }
        B(0,3.2,3.4,3.32,2.1,2.8,bronze);jewel(0,3.36,4.96,1.57,sun);
      });
    });
  }

  // 蜃海之翼和逐浪飞鳐。外翼相位滞后，俯冲时向后收拢。
  function flyer(){
    const flap=sin(t*(angry?6.8:4.8))*ease;
    J(0,sea?14:12.8,0,-.12*load+.24*hit+stun*.35,.08*wave,.07*walk,()=>{
      for(const s of sides){
        J(4*s,2,-.65,0,s*(.13+.46*hit),s*((sea?.02:.11)+.25*flap+.36*load-.38*hit),()=>{
          mass(2.45*s,0,0,7.6,4.5,7.3,base,mid);
          if(sea){
            B(2.63*s,-3.42,-1.9,5.26,7.56,5.37,base);
            B(2.47*s,-7.94,-1.9,4.85,1.71,3.11,mid);
            B(1.9*s,-8.87,-1.9,2.49,1.29,2.27,edge);
            for(let k=0;k<3;k++)B((k+1.46)*s,-2.44+k*.41,.94,.64,2.28-k*.4,.64,aura);
          }
          B(2*s,1.1,3.2,5.3,1.36,1.52,edge);
          if(!sea){
            for(let i=0;i<3;i++)J(i*1.9*s,-1,0,0,0,-s*(.46+i*.15),()=>{
              B(0,-2.7,-.56,1.93,6.63,3.7,bronze);
              B(0,-4.5,.3,1.7,2.82,2.4,edge);
            });
          }
          J(5*s,0,0,0,0,s*(.28*load-.09+.23*sin(t*4.8-.7)*ease),()=>{
            if(sea){
              for(let i=0;i<4;i++){
                const u=i*2+.4;
                B(u*s,.16*i,-1.64,2.23,5.9-1.33*i,10.6-1.94*i,i<2?base:mid);
                const span=(4-i)*1.46;
                B(u*s,-span*.5,-1.74,2.18,span,4.9-i*.83,mid);
                B(u*s,-span,-1.75,2.11,.97,2.38,edge);
                B(u*s,.86+.16*i,3.01-i,2.2,1.8-.29*i,1.34,edge);
                B(u*s,1.46-.05*i,3.95-i,1.18,.66,.79,aura);
              }
            }else{
              for(let i=0;i<5;i++){
                J(s*(i*.68+.26),0,1.69-i*.67,0,0,s*(1.23-i*.55),()=>{
                  B(s*2.65,0,0,8.5-i*.65,2.35,2.24,i%2?mid:edge);
                  B(s*(7.1-i*.44),0,0,1.76,1.53,1.67,i%2?gem:light);
                  B(s*2.56,.21,1.12,3.81,.88,.62,bronze);B(s*(5.57-i*.44),.13,1,1.45,1.96,.84,gem);
                });
              }
            }
          });
          jewel(s*3.9,.33,4,1.38);
        });
      }
      if(sea){
        J(0,0,-4.8,-.34,0,.26*wave,()=>{
          B(0,4.6,0,2.43,9.3,2.5,base);
          J(0,8.7,0,.45,0,.46*sin(t*3.4-.81),()=>{
            B(0,2.43,0,1.39,5,1.51,mid);
            jewel(0,5,.38,2.24);
          });
        });
        mass(0,0,0,13,9,12,mid,base);
        mass(0,-1.7,2,10.6,6.7,9.2,edge,foam);
        B(0,-2.5,6.25,5.6,.9,1.25,deep);
        for(const s of sides){
          eye(s*3.45,1.26,6.12);
          J(s*4.4,-1.68,3.4,.3+.42*load,0,-s*(.24+.14*flap),()=>{
            B(s*.46,-2,1,2.53,5.73,4.7,base);
            B(s*.36,-4.7,2.34,1.88,2.6,3.5,edge);
            B(0,-6,3.2,1.55,1.7,2.1,foam);
          });
          for(let i=0;i<3;i++)B(s*(2+i),-2.4-i*.64,6.63,.77,.65,.47,gem);
        }
        jewel(0,2.97,5.54,2.46);
      }else{
        mass(0,0,0,11,11,9,base,deep);
        for(let i=0;i<3;i++)B(0,-3.5+1.6*i,4,4+i*1.95,1.67,1.55,i===1?mid:edge);
        for(const s of sides){
          J(s*2.89,-4.45,0,-.23-.57*hit,0,-s*.28,()=>{
            B(0,-1.62,0,2.78,4.4,2.83,deep);
            for(let j=-1;j<=1;j++)B(j,-3.64,1,1,2.13,3,light);
          });
          J(s*2,-4,-2,0,0,s*(.14+.12*wave),()=>{
            B(0,-2.4,0,3,7,2.47,gem);B(0,-5.95,0,2.2,1.8,1.82,glow);
          });
        }
        J(0,5,1,.29*hit-.14*load,0,.06*wave,()=>{
          mass(0,1.76,.77,10,8,8.4,deep,mid);
          for(const s of sides){
            eye(s*2.76,1.9,5.12);
            J(s*3,3.2,5.41,0,0,.25*s,()=>B(0,0,0,5.2,1.07,1.54,edge));
            B(4.6*s,2.8,1,1.44,4.7,4.23,edge);
          }
          B(0,.88,6.12,3.35,3,4.32,edge);B(0,-.66,7.41,1.97,2.6,2.43,bronze);
          B(0,6.91,1,3.76,5.1,2.32,mid);B(0,9.91,1,2.3,1.35,1.73,edge);
          jewel(0,4.37,5.13,2.61);
        });
      }
    });
  }

  // 狮身像的两片护颊随头摆动。深礁潮狮有向后生长的珊瑚和分层的背鳍。
  function lion(){
    const height=10.6+.32*breath-1.47*load-1.75*stun;
    const mane=sea?'#24519d':'#205373',stripe=sea?'#74e7e1':'#ffc34b';
    for(const s of sides)for(const f of sides){
      const step=s*f*walk;
      J(s*5.1,height-.5,f*4,.23*step-f*.1*hit,0,.13*s,()=>{
        mass(0,-2,0,5.2,6.3,5,base,mid);
        const lift=(f===1?2.2*load:0)+1.3*max(0,step);
        B(0,-5.7+lift,0,4.53,5,4.3,deep);
        B(0,-6.6+lift,0,4.99,1.74,5.13,stripe);
        mass(0,-height+2.43+lift,.62,6,4.4,6.3,mid,edge);
        for(let i=-1;i<=1;i++)B(i*1.73,-height+1.91+lift,3.56,1.3,1.63,1.93,light);
      });
    }
    J(0,height,0,.05*walk,0,.035*walk,()=>{
      mass(0,1.5,0,14.5,12,14.7,base,mid);
      // 分节尾巴绕至背后，尾端细节由尾根带动。
      J(5,1,-5.7,0,0,-1+.19*wave,()=>{
        B(0,4,0,2.7,8.3,2.7,base);
        J(0,8,0,0,0,1.14+.24*sin(t*3.4-.96),()=>{
          B(0,3,0,1.83,6.4,2,mid);
          mass(0,6.48,0,4.3,5.72,3.67,gem,glow);
        });
      });
      B(0,1.28,6.77,9.4,3.5,2.25,mane);
      B(0,-.28,7.34,7,.97,1.96,stripe);
      jewel(0,.42,8.46,2.62);
      for(const s of sides){
        J(s*6.5,4.1,-2.83,-.21,0,-s*(.26+.42*load-.14*hit+wave*.05),()=>{
          for(let i=0;i<3;i++){
            const h=5.1+i*2.43;
            B(s*i*1.69,h*.5,0,2.8,h,3.31,mane);
            B(s*i*1.69,h,0,2.27,1.32,3.37,stripe);
          }
        });
      }
      J(0,7.83+load*.6-hit*1.5,2.72+hit*.8,.09+hit*.17+.32*stun,-.18*walk,0,()=>{
        mass(0,1.64,-1,17,14,9.7,mane,base);
        mass(0,1,1,13.78,11.5,8.4,sea?edge:mid,sea?glow:edge);
        for(const s of sides){
          if(sea){
            for(let i=0;i<4;i++)J(s*6.6,4-i*2.67,1.73,0,0,-s*(.6+i*.6+.12*wave),()=>{
              B(0,2,0,3.63,5.15,3.5,base);
              B(0,4.7,0,2.1,2.67,2.54,mid);
              B(0,6,0,1.33,1.54,1.83,glow);
            });
            coral(s*5,6.8,-.48,s);
          }else{
            J(s*7.4,.5,.18,0,0,.18*s,()=>{
              B(0,0,0,4,13.4,6.81,mane);
              for(let i=-2;i<=2;i++)B(0,i*2.71,.12,4.29,1.09,7.12,stripe);
              B(0,-6.52,0,4.51,1.12,7.02,bronze);
            });
            B(s*5,7,0,3.25,4.46,4.56,mid);
            B(s*5,7.14,2.2,1.57,2.9,1.15,deep);
          }
          eye(3.7*s,1.7,5.27,1.16);
          J(3.7*s,3.06,5.67,0,0,s*.27,()=>B(0,0,0,5.3,1.51,1.28,sea?mane:deep));
          B(s*2.26,-1.76,5.48,4.77,3.42,3.2,sea?foam:light);
          B(s*3.13,-3.91,6,1.45,sea?3.81:2.64,1.8,white);
        }
        B(0,-.56,6.53,2.87,1.45,2.27,ink);
        B(0,-3.88-hit,4.71,5.77,2,3.9,deep);
        B(0,-4.65-hit,5,4.91,1.43,3.95,sea?edge:light);
        B(0,5.77,4.5,8.79,1.53,1.57,stripe);
        B(0,6.91,3.82,4.85,1.78,2,sea?mane:bronze);
        jewel(0,5.7,5.68,2.45);
      });
    });
  }

  // 铜砂祭司使用太阳轮与头巾，听潮祭司藏在透明感的钟形水母冠下。
  function oracle(){
    const y=14+.55*breath+.91*load-.55*hit-stun*.96;
    J(0,y,0,.14*hit,0,.04*wave,()=>{
      if(sea){
        for(let j=0;j<7;j++){
          const x=(j-3)*1.77;
          const phase=t*3.13+j*.99,reach=1-abs(j-3)*.065;
          J(x,-1,-1+cos(j*2.9),.21*sin(phase),0,.24*cos(phase),()=>{
            B(0,-2.8,0,1.69,6.43,1.81,j%2?gem:base);
            J(0,-5.6,0,.21*sin(phase-.65),0,.56*sin(phase-.89)*ease,()=>{
              B(0,-3*reach,0,1.27,6*reach,1.47,j%2?edge:mid);
              B(0,-6*reach,0,1.62,2,1.69,j%2?light:aura);
            });
          });
        }
      }else{
        mass(0,-9,-.59,14,6.4,9.3,deep,ink);
        mass(0,-6,0,12.79,5.6,9.8,mid,base);
        B(0,-10.1,0,13.8,1.18,9.46,gold);
        B(0,-6,4.9,4.51,12.21,1,base);
        for(let i=0;i<3;i++)jewel(0,-4-i*2.93,5.8,1.77,i%2?foam:gold);
        disc(0,6,-5,8.32,bronze);
      }
      mass(0,-.12,0,10.82,8.58,7.81,base,mid);
      B(0,-2.6,0,10.42,1.44,7.96,sea?edge:gold);
      jewel(0,.26,4.4,2.82,sea?foam:sun);
      for(const s of sides){
        const up=s>0||sea;
        J(4.6*s,1.04,0,.21*wave,0,s*(.47+.15*wave+.66*load+.19*hit),()=>{
          B(s*2.16,-1.84,0,4.82,4.75,5.16,deep);
          B(s*2.16,-3.79,0,4.94,1.15,5.2,sea?edge:gold);
          mass(s*2.16,-5,.28,3.74,3.43,4.13,mid,edge);
        });
        const mx=s*(up?10.28+1.61*hit:12.48),my=up?1.9+wave+2.12*load:0;
        J(mx,my,1.63,0,t*.78,0,()=>{
          if(up){
            const c=sea?foam:sun;
            mass(0,0,0,4.9,4.94,4.98,sea?mid:bronze,sea?edge:gold);
            for(const j of sides){
              B(j*2.37,0,0,.86,1.21,3.84,c);
              B(0,0,j*2.37,3.84,1.21,.86,c);
            }
            B(0,0,0,1.51,6.29,1.49,c);
          }
        });
        if(!up){
          J(mx,0,.12,0,0,.053*wave,()=>{
            B(0,-1,0,1.59,21,1.72,bronze);
            B(0,-10.5,0,2.34,2.13,2.39,gold);
            disc(0,10.19,0,3.62,gold);
            jewel(0,10.14,1.58,2.47,foam);
          });
        }
      }
      J(0,6.83,0,.19*hit+.26*stun,-.18*walk,0,()=>{
        mass(0,.23,.1,12,9.58,8.6,ink,deep);
        for(const s of sides){
          eye(s*2.56,-.13,4.33,1.14);
          B(s*4.81,-.72,3.89,1.38,5.46,2.01,sea?gem:gold);
          B(s*5,-4.16,3.94,1.19,1.86,1.64,sea?light:bronze);
        }
        if(sea){
          mass(0,3.27,0,16.76,5.2,12.83,mid,base);
          mass(0,5.6,0,13,5.23,10.62,edge,gem);
          B(0,8.29,0,7.8,1.66,7.08,light);
          for(const s of sides)for(let i=0;i<4;i++)B(s*(5.09+i*.54),7.2-i*1.3,2,.95,1,1.68,i%2?light:glow);
          for(let i=-3;i<=3;i++){
            const a=i*.377;
            B(8*sin(a),2.36+.38*sin(t*4+a*4),6*cos(a),2.36,1.88,2.74,i%2?aura:light);
            B(5.7*sin(a),5.84,5*cos(a),1.11,1.91,1.49,i%2?light:gem);
          }
          jewel(0,3.14,7.49,2.29,white);
        }else{
          for(let i=0;i<3;i++)J(0,2.61+i*1.63,0,0,0,(i%2?-.13:.16),()=>{
            mass(0,0,0,15.68-i*2.24,3.67,10.14-i*.63,i%2?mid:base,i%2?edge:mid);
          });
          B(0,3.21,5.27,12.36,1.08,1.5,gold);
          B(0,4,5.38,4.66,4,1.48,bronze);
          jewel(0,4.18,6.36,2.91,foam);
          for(let i=-1;i<=1;i++)B(i*1.15,-2.87,4.32,1.16,2.13,1.4,i===0?sun:gold);
        }
      });
    });
  }

  // 沧海潮后，水滴形贝扇、层叠的潮汐裙和漂动的双鬓。
  function queen(){
    const pearl='#fdebea',shell='#ed8ca9',violet='#6543a1';
    const y=12.61+.55*breath+.85*load-.93*stun;
    J(0,y,0,.08*hit,0,.048*wave,()=>{
      // 贝扇的边缘随潮汐起伏，蓄力的贝片由内而外打开。
      for(let j=-4;j<=4;j++){
        const u=abs(j),s=Math.sign(j);
        const h=15.56-u*.89+.62*sin(t*3-u*.57)*ease;
        J(0,0,-4.9,-.166,0,-j*(.285+.047*load-.06*hit)+s*.026*wave,()=>{
          B(0,h*.56,0,3.82,h*.95,2.35,j%2?base:violet);
          B(0,h*.72,.32,2.29,h*.76,2.4,j%2?mid:edge);
          B(0,h+.38,.33,3.46,1.67,2.41,j%2?foam:gold);
          B(0,h+1.84,.33,1.71,1.48,1.58,j%2?pearl:light);
        });
      }
      mass(0,-.1,0,8.7,7.9,7.1,mid,edge);
      mass(0,-5,0,11.27,6.06,8.3,base,mid);
      mass(0,-8.63,0,12.6,5.9,9.3,deep,ink);
      for(let i=-2;i<=2;i++){
        const theta=.16*sin(t*3.4-.67*i);
        J(2.11*i,-2,3.1-abs(i)*.35,0,0,.155*i+theta,()=>{
          const h=8.35-.73*abs(i);
          B(0,-h*.52,0,2.46,h,2.38,i%2?mid:base);
          B(0,-h+.38,.3,2.57,1.3,2.29,i%2?gem:edge);
          B(0,-h-1.15,.43,1.33,1.86,1.21,i%2?foam:gold);
        });
      }
      B(0,-2.13,0,9.37,1.35,7.53,gold);
      B(0,.03,3.7,4.71,4.51,1.53,violet);
      jewel(0,.04,4.65,2.78,light);
      for(const s of sides){
        J(s*4.55,1.37,0,.16*hit,0,s*(.68+load*.51-.42*hit+.09*wave),()=>{
          mass(0,0,0,4.8,4.48,5.12,edge,foam);
          B(0,-3.05,0,3.17,4.31,3.59,base);
          J(0,-4,0,-.4-.7*hit,0,s*(.42-.11*wave),()=>{
            mass(0,-1.55,0,4.32,4.61,4.55,mid,edge);
            B(0,-3.31,0,4.15,1.11,4.32,gold);
            mass(0,-4.89,.32,3.5,3.22,3.65,light,foam);
            for(let j=0;j<2;j++)B(s*(1.97+j),-.24,0,1.23,4.5+j*1.53,1.91,j?gem:base);
          });
        });
        // 一组贝珠沿侧弧上升，预警和挥落不与身体重叠。
        for(let j=0;j<3;j++){
          const a=t*1.34+j*2.09+s;
          const r=1.12+j*.3;
          B(s*(14.16+1.73*cos(a)),1.5+7.52*sin(a)+load*1.6,cos(a)*2,r,r,r,j===2?aura:pearl);
        }
      }
      J(0,7.32,.81,stun*.23+.13*hit,.17*wave,0,()=>{
        mass(0,.17,-1.25,13.4,11.21,8.36,deep,base);
        mass(0,0,1.73,10.86,8.26,6.78,foam,edge);
        for(const s of sides){
          // 鬓角末端沿相位滞后的第二个关节飘动。
          J(s*5.62,.67,2,0,0,-s*(.14+.07*wave),()=>{
            B(0,-1.7,0,2.97,7.24,3.97,base);
            J(0,-5,0,0,0,s*(.46+.26*sin(t*3-.91)),()=>{
              B(0,-2.3,0,2.27,5.51,3.28,mid);
              B(0,-5.43,.47,1.86,2.31,2.63,gem);
              B(0,-7,.46,1.17,1.48,1.56,light);
            });
            B(s*1.67,-3.46,.13,1.84,2.26,2.46,gold);
            B(s*1.67,-5.49,.11,1.31,2.42,1.95,pearl);
          });
          J(s*2.69,.13,5.16,0,0,.09*s,()=>{
            eye(0,0,0,1.15);
            B(-s*.16,.12,.81,1.44,2.28,.7,deep);
            B(-s*.36,.51,1.27,.67,.61,.36,white);
            B(1.65*s,.85,.02,1.05,.68,1.04,ink);
            B(0,-1.69,.12,1.91,.69,.88,shell);
          });
          J(s*2.84,3.81,4.37,0,0,-s*.32,()=>{
            B(0,0,0,6.44,3.11,2.9,base);
            B(s*.94,-1.37,.15,3.75,1.51,2.93,mid);
            B(-s*.26,1.31,.17,6.62,.89,3.26,edge);
          });
          J(s*4.2,4,.31,0,0,-s*.38,()=>{
            B(0,2,0,2.62,5.36,2.55,bronze);
            B(0,3.28,.89,1.68,4.98,1.77,gold);
            B(0,6,.95,1.43,1.83,1.36,sun);
          });
        }
        B(0,-2,5.31,1.53,.52,.54,violet);
        B(0,4.78,4.55,9.28,1.47,2.47,gold);
        B(0,6,3.97,4.93,2.6,2.86,bronze);
        B(0,8.17,3.61,2.49,3.47,2.76,gold);
        B(0,9.68,3.65,1.41,1.77,2,sun);
        jewel(0,5.37,6.14,2.73,angry?'#ff535e':shell);
      });
    });
  }

  switch(id){
    case 'duneScorpion':case 'reefClaw':return carapace();
    case 'sunWarden':return warden();
    case 'mirageKing':case 'reefRay':return flyer();
    case 'sphinx':case 'reefSpire':return lion();
    case 'sandOracle':case 'reefOracle':return oracle();
    case 'reefQueen':return queen();
  }
}

