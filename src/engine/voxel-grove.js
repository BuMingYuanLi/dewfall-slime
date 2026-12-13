// 森林、花境和冰原首领。单位为体素，原点在脚底，关节局部的 +Z 朝镜头。
const sides=[-1,1];
const snow='#f0feff',frost='#8beaff',blue='#3998da',ice='#3656a7',night='#17284f';
const bark='#905237',heartwood='#542f2d',honey='#ffc356',lime='#a4df54',leaf='#4fa855',pine='#185a54';
const gold='#ffdc7c',pearl='#fff5ca',pink='#ff82ac',rose='#d74179',berry='#842856',mint='#68ffe2';
const black='#201934',ink='#17132b';

export function groveModel(v,id,p){
  const {walk,load,hit,breath,stun,t}=p;
  const c=p.angry?'#ff553e':load>.78?pearl:mint;
  const blink=stun>.4||t%4.4>4.28;
  const b=(...args)=>v.box(...args);
  const j=(...args)=>v.joint(...args);
  // 三段交叠的倒角体，避免两侧、顶面的棱线都落在同一平面。
  function mass(x,y,z,w,h,d,color){
    const a=Math.min(2,w*.2,h*.2,d*.2);
    b(x,y,z,w,h-a*1.7,d-a*2,color);
    b(x,y,z,w-a*1.7,h,d-a*1.4,color);
    b(x,y,z,w-a*1.4,h-a*1.9,d,color);
  }
  function gem(x,y,z,r,body,shine=pearl){
    b(x,y,z,r,r*1.8,r*.7,body);
    b(x,y,z,r*1.55,r,r*.75,body);
    b(x-r*.12,y+r*.2,z+r*.42,r*.52,r*.82,r*.22,shine);
  }
  function flower(x,y,z,k,petal=pink,core=honey){
    b(x,y,z,k*2.8,k,k,petal);b(x,y,z,k,k*2.8,k,petal);
    b(x,y,z+k*.56,k*1.2,k*1.2,k*.68,core);
  }
  function eyes(y,z,spread,glow,mean=false){
    for(const s of sides){
      j(s*spread,y,z,0,0,mean?s*.24:0,()=>{
        b(0,0,0,3.2,blink?.8:3.55,1,ink);
        if(blink)return;
        b(0,-.07,.58,2.38,2.47,.49,glow);
        b(-.5,.53,.9,.82,.85,.32,snow);
        if(mean)b(-s*.15,1.38,.55,3.9,1.05,.64,black);
      });
    }
  }
  function shard(x,y,z,h,w,color,edge,angle=0){
    j(x,y,z,0,0,angle,()=>{
      b(0,h*.29,0,w,h*.58,w,color);
      b(0,h*.69,0,w*.68,h*.32,w*.68,color);
      b(0,h*.91,0,w*.4,h*.18,w*.4,edge);
      b(-w*.19,h*.32,w*.5,w*.24,h*.43,w*.13,edge);
    });
  }
  function feet(distance,height,color,shoe,claw){
    for(const s of sides){
      j(s*distance,height,0,s*walk*.37,0,0,()=>{
        b(0,-height*.4,0,4,height*.8,4,color);
        mass(0,2-height,.8,6.1,4.1,7,shoe);
        for(let k=-1;k<=1;k++)b(k*1.62,1.36-height,4,1.35,1.9,1.95,claw);
      });
    }
  }

  // 绯伞王用红白斑盖和卷边菌褶，花冠伞王顶着开放的花萼。
  function cap(grove){
    const top=grove?pink:'#eb4142',rim=grove?rose:'#ae2034',stem=grove?'#ffe3cf':'#ffdfa4';
    feet(3.6,5,heartwood,grove?berry:'#8a3833',stem);
    j(0,4+breath*.35-load*1.45+hit*1.1,0,-.13*load+.14*hit,0,.058*walk,()=>{
      mass(0,6,0,15,13,11,stem);mass(0,2,0,16,5,12,grove?pine:rim);
      b(0,3,5.6,10,1.4,1.2,gold);gem(0,3.15,6.4,1.5,grove?pink:c);
      eyes(8,5.5,3.45,grove?rose:amber());
      b(0,6.75,5.6,1.7,.55,.8,heartwood);
      if(grove){
        for(let i=-2;i<=2;i++)b(i*2.26,4.8,6.05,2.2,2.12-.36*Math.abs(i),1.5,leaf);
        flower(0,4.35,6.57,1.36);
      }else for(const s of sides){
        b(s*3.6,4.02,5.74,2.6,1.25,1,top);
        b(s*4.4,2.58,5.83,1.68,1.2,.85,pearl);
      }
      for(const s of sides){
        b(s*5.5,6.95,5.2,2.1,.8,1.15,pink);
        j(s*6,5,0,-.32*hit,0,s*(.15+load*.83+hit*.37+breath*.12),()=>{
          b(s*2,-1.1,0,4,4,4,stem);mass(s*4,-1.4,1,4.8,4.4,5,rim);
          b(s*4,-.6,3.2,2.4,1,1,top);
          for(const n of sides)b(s*4+n,-2.5,3.2,1.3,1.65,1,stem);
        });
      }
      j(0,11.8,0,.08*breath-.22*hit,walk*.13,-walk*.065,()=>{
        mass(0,.55,0,26,4,17,'#eba472');
        for(let i=-5;i<=5;i++)b(i*2.09,-.1,6.35-Math.abs(i)*.51,1.12,2.6,3.6,pearl);
        mass(0,2.8,0,29,5,19,rim);mass(0,5.45,0,25,6.6,16.8,top);
        mass(0,8.1,-.5,18,6,13.2,top);
        for(const s of sides){
          b(s*11,3.6,6.9,4,2.25,2,top);
          if(grove)flower(s*4,3.15,9,.96,rose);
          else b(s*4.55,4,9.19,2,1.65,.64,pearl);
          if(grove){
            flower(s*7.8,7,7.8,2.35,'#ffced8');
            flower(s*12,4.1,6.6,1.35,pearl);
            j(s*4,9,0,0,0,-s*.92,()=>mass(0,2.4,0,4.2,7.9,5,leaf));
          }else{
            mass(s*8,6.25,8,4.3,3.6,2,pearl);
            mass(s*4.8,10.5,2,4,2.6,4.5,pearl);
            b(s*12.6,4.1,5.9,2.8,2.3,2.2,pearl);
          }
        }
        mass(0,7,7.3,5.7,4.25,3,pearl);
        if(grove)flower(0,11.6,1.6,2.4,rose);
        else{
          b(0,11.35,-.5,8,2.5,5,honey);
          for(let n=-1;n<=1;n++)b(n*3,13,-.4,2,n===0?4:2.5,2.8,gold);
        }
        gem(0,7.1,9,1.75,grove?pine:rim,c);
      });
    });
  }
  function amber(){return p.angry?'#ff4d31':'#ffb139';}

  // 空心树卫挥动中空的原木臂。盘根古卫额外缠着开花藤蔓，巨像则有脊晶和冰拳。
  function colossus(kind){
    const cold=kind===2,roots=kind===1;
    const dark=cold?night:heartwood,mid=cold?ice:bark,shell=cold?blue:roots?pine:'#ad673e';
    const shine=cold?snow:roots?lime:'#efa962',aura=p.angry?'#ff673d':cold?frost:roots?mint:gold;
    feet(5,7,dark,mid,shine);
    j(0,7+breath*.4-1.25*load-hit*.52,0,hit*.15,walk*.1,.042*walk,()=>{
      mass(0,5,0,15.5,13,11,dark);mass(0,7,0,17,9.2,12,mid);
      for(const s of sides){
        for(let i=0;i<3;i++)b(s*(4.65+i*.65),2.2+2.65*i,5.6,4.5,2.1,2.6,shell);
        b(s*4.5,10.5,5.2,4.9,1.2,2.5,shine);
        if(roots){
          b(s*3.15,1.8,6.32,2.35,3.62,2.51,leaf);
          b(s*5,3.91,6.65,2,2.17,1.45,lime);
          flower(s*6.5,5.45,6.6,1.74);
        }
        if(cold){
          b(s*5.25,7.2,6.51,5.32,3.92,1.94,ice);
          b(s*4.5,7.9,7.41,4.75,1.14,1.64,frost);
        }
      }
      mass(0,6,6.9,7.8,8.3,2.7,dark);gem(0,6.1,8.25,3.22,shell,aura);
      j(0,11.2,0,-.12*load+.15*hit,.11*Math.sin(t*1.4),0,()=>{
        mass(0,3.4,.7,12.5,10,10.5,shell);
        b(0,3.9,5.8,10,4.1,1,dark);eyes(3.85,6.3,2.8,aura,true);
        b(0,6.7,5.7,10.5,1.75,2,shine);b(0,1.1,5.9,3.45,2.35,1.7,mid);
        if(cold)shard(0,6,1,7.65,4,frost,snow);
        else mass(0,8.3,0,12,3.7,9,leaf);
        for(const s of sides){
          if(cold)shard(4*s,6,-.5,5.5,3.2,blue,frost,-s*.39);
          else{
            b(5*s,9,-1.35,2.25,5.75,2.3,dark);
            b(6.3*s,11,-1.35,4.3,2,2,mid);
            b(8*s,12,-1.35,1.65,3.5,1.7,mid);
            mass(6*s,9,1.4,5,3,4,lime);
            if(roots){
              flower(4.4*s,9.35,4,1.6);
              mass(6*s,7.2,3,4.55,4,3.6,pine);
              b(6*s,3.59,3.5,2.63,4.4,3.15,leaf);
              b(6*s,1,3.55,1.6,1.5,2.4,lime);
            }
          }
        }
      });
      for(const s of sides){
        j(s*8.8,8,0,-1.94*load-.48*hit+s*walk*.28,0,s*(.16+.18*load-.09*hit),()=>{
          mass(s*1.7,0,0,8.1,7.8,9,shell);
          b(s*2,1,4.45,5,1.2,1.15,shine);
          if(cold){
            shard(s*2,2,-1,7,3.4,frost,snow,-s*.28);
            shard(s*3,1,.58,4.5,2.6,blue,snow,-s*.44);
          }
          else {
            mass(s*2.2,3,0,8,3.5,7,roots?leaf:pine);
            if(roots){
              mass(s,5.37,.5,6,4.4,5,leaf);
              flower(s*1.65,4.2,3.75,1.93);
            }
          }
          b(s*2,-3.45,0,4.3,5.5,5.5,dark);
          j(s*2,-5.3,0,-.28-.55*load+.16*hit,0,0,()=>{
            mass(0,-2.9,0,7.8,9.3,8,mid);
            b(0,-.25,0,8.1,2,8.1,shell);
            for(let n=-1;n<=1;n++){
              b(n*2,-4.9,3.95,1.85,4,2.15,shell);
              b(n*2,-5.7,5,1.4,1.3,.65,shine);
            }
            gem(0,-1.4,4.65,1.5,dark,aura);
            if(!cold&&!roots)for(const i of sides)b(2.6*i,-1.4,4.2,1.13,1.15,1.2,honey);
            if(roots){
              b(s*3.9,-2.5,0,1.4,5,3,leaf);
              flower(s*2,-3,5.1,1.25);
            }
          });
        });
      }
    });
  }

  // 蝶翅在胸部和翅尖分别折转。上翅的斑纹、后翅的长尾与触角随种类变化。
  function wing(kind){
    const moth=kind===2,crystal=kind===3,garden=kind===1;
    const [border,wing,band,eye,fur]=[
      ['#291943','#7646aa','#c46cf1','#ffb254','#713361'],
      [berry,rose,pink,'#ffe783','#5e4679'],
      [ice,frost,snow,'#739aff','#c3eaff'],
      ['#242359','#4540a4','#688eff',mint,'#5163b3']
    ][kind];
    const fire=p.angry?'#ff6944':eye;
    const flap=Math.sin(t*(moth?5:6.6))*(1-stun)*.47;
    j(0,15+breath*.65-hit*.7,0,.15*hit,.08*walk,walk*.04,()=>{
      for(const s of sides){
        j(s*2,0,-2,0,s*(.27+flap+load*.5-hit*.71),s*(.045*breath+load*.11-hit*.1),()=>{
          // 花境为圆瓣，雪蛾为短翅，极夜晶蝶为有棱有角的多层晶片。
          const lift=crystal?1.5:moth?-1.5:0;
          const length=garden?12:moth?13:14;
          for(let n=0;n<5;n++){
            const top=(garden?[5.2,9.8,11.9,10.68,7.45]:crystal?[4,6,8.5,12.4,13]:moth?[8,11.25,12.5,13.5,10]:[5,8,10,12,12.3])[n]+lift;
            const base=[-1,-1,0,1.4,3.7][n];
            const h=top-base,mid=(base+top)/2,x=s*(1.48+n*(length/5));
            b(x,mid,0,length/5+.2,h,2.7,border);
            b(x,mid,.98,length/5+.25,h-1.85,1.46,wing);
            b(x,base+1.3+n*.39,1.85,length/5,1.22,.65,band);
            if(n>1)b(x,top-1.4,1.75,1.42,1.42,.72,moth?border:pearl);
          }
          if(crystal){
            shard(s*9,6.5,-.1,8,2.7,band,frost,-s*.4);
            gem(8*s,6,1.9,3.6,border,fire);
            gem(8*s,6,2.65,2,fire,snow);
          }else if(garden)flower(s*8.6,6.6,2.3,2.8,'#ffd6c7',berry);
          else{
            mass(s*8.7,6,2,6.2,6.5,2,border);
            gem(s*8.7,6,3,2.7,eye,moth?ice:pearl);
            if(moth){
              mass(s*4.4,10.6,0,4.21,4,3.1,band);
              mass(s*8.15,11.05,0,4.32,3.33,3,band);
            }else{
              b(s*12.45,11.65,0,2.45,4.1,2.25,border);
              b(s*12.45,14,0,1.42,1.5,1.32,eye);
            }
          }
          j(s*2,-.6,-.7,flap*.53,flap*.28*s,-.13*s*breath,()=>{
            mass(s*5,-2,0,10.8,7.5,3.5,border);
            mass(s*6,-4,0,8,7.6,3,border);
            mass(s*5.5,-3,1.3,8.2,6.8,2.55,wing);
            b(s*7.7,-4.3,2.6,1.45,3.5,.9,band);
            gem(s*4.7,-3.18,2.73,1.96,border,eye);
            if(crystal||!moth){
              b(s*7,-8.25,0,2.15,4.4,2.3,border);
              b(s*8,-10.75,0,1.5,2.9,1.8,band);
              if(garden){
                flower(s*8,-11.5,.65,1.3,pink);
                mass(s*9.48,-2.83,.13,3.63,4.82,2.33,pink);
              }
              if(crystal)gem(s*8.3,-11.7,.7,1.75,band,eye);
            }else mass(s*4.8,-6,.45,5,3,2.5,snow);
          });
        });
      }
      j(0,-2,-.3,-.16+.33*hit,.11*breath,.13*walk,()=>{
        mass(0,-3,0,5.2,9,5.6,border);
        b(0,-3,1.6,5.1,1,2.2,band);
        mass(0,-6.7,.1,3.5,5.4,4,fur);
        gem(0,-9.4,.55,1.8,eye,pearl);
      });
      mass(0,0,.4,7.8,8.4,6.2,fur);
      mass(0,2,1.65,10.8,moth?5.3:3.8,7.65,moth?snow:band);
      gem(0,-.15,5,1.9,border,fire);
      j(0,5,1,-load*.12+.2*hit,breath*.15,0,()=>{
        mass(0,1,1.5,9.2,7.5,7.4,border);
        eyes(.93,5.16,2.2,fire,crystal);
        for(const s of sides){
          j(2.2*s,3.4,1,0,0,-s*(.49+.11*breath),()=>{
            b(0,2,0,1.12,5.3,1.12,fur);
            if(moth)for(let k=1;k<=3;k++)b(s*.8,1.3*k,0,2.6,.69,1.33,band);
            gem(s*.37,4.95,0,1.23,band,fire);
          });
        }
        if(garden)flower(0,4.5,4.2,1.9,pink);
        if(crystal)gem(0,3.4,5,1.5,band,mint);
      });
      for(const s of sides)j(s*3,0,2,-.42-.64*load-.72*hit,0,s*(.35+load),()=>{
        b(0,-2,.4,1.85,5,2,border);
        mass(0,-4.6,1,2.75,2.8,3,fur);
        b(0,-5.8,2,1.22,1.7,1.55,band);
      });
    });
  }

  function beast(kind){
    const stag=kind===1,wolf=kind===2,lion=kind===3,cold=wolf||lion;
    const [shade,hide,ruff,light,iris]=[
      [heartwood,'#854932',pine,lime,honey],
      ['#564033','#a06a45','#2c8867','#b6f060',mint],
      [night,ice,'#527aca','#b7edfc',frost],
      ['#2c3971','#698cce',blue,snow,'#39fffc']
    ][kind];
    // 四条腿交错落地，猛扑时前掌伸出并带动肩甲。
    for(const s of sides)for(const depth of sides){
      const front=depth===1;
      j(s*(front?5.4:4.7),9,depth*4.1,s*depth*walk*.52-(front?.58*hit:0),0,0,()=>{
        mass(0,-2,0,5.8,6,6.3,hide);
        b(0,-5.4,0,3.8,4.4,4.4,shade);
        b(0,-5.8,0,4.25,1.3,4.8,ruff);
        mass(0,-7.4,.65,5.5,3.2,5,shade);
        if(front)for(let i=-1;i<=1;i++)b(i*1.43,-7.9,3,1.1,1.63,1.5,light);
      });
    }
    j(0,10+breath*.4-load*2+hit*.8,0,.09*load-.09*hit,walk*.1,.055*walk,()=>{
      mass(0,1,-1,15,11,15,hide);
      mass(0,2.4,-.6,16,8,13,ruff);
      j(0,2.5,-6,-.36,0,-.28+.5*Math.sin(t*2.83),()=>{
        b(0,3.1,0,2.5,7.2,2.5,shade);
        mass(0,6.6,0,wolf?6:4,6,5.1,ruff);
        mass(0,9.2,.2,3.1,3.7,3.8,light);
      });
      for(const s of sides){
        if(cold)for(let n=0;n<3;n++)shard(s*(5.4+n*.45),3,1.5-3.4*n,4.3+n*1.76,3.2,blue,light,-s*.49);
        else{
          mass(s*6.4,5,-2.3,5,6,7,pine);
          shard(s*6.7,6,-3.7,5,2.4,leaf,lime,-s*.53);
        }
      }
      j(0,5,3,hit*.22-load*.17,.17*Math.sin(t*1.83),.04*breath,()=>{
        if(lion){
          for(let n=0;n<12;n++)j(0,0,-1.42,0,0,n*Math.PI/6,()=>{
            const k=n%2;
            mass(0,7.89,0,6.7,7.65,7,k?ice:blue);
            shard(0,7.1,2.6,5.35+k,3.72,frost,snow);
          });
          for(const s of sides)mass(s*6,6,1,4.7,5,3,light);
        }else if(wolf){
          for(const s of sides){
            shard(5*s,3.5,0,9,4.9,night,light,-s*.22);
            b(5.8*s,7.32,1.8,2.35,4.15,1.4,blue);
            for(let k=0;k<3;k++)j(s*(5.3+k*.88),2.5-k*3.1,1.35,0,0,s*.31,()=>{
              mass(s*1.65,0,0,7,4.4,5,light);
              b(s*4,0,0,4.5,1.95,3,ruff);
            });
          }
        }else{
          for(const s of sides){
            mass(s*6.7,3,.85,6,4,3.4,hide);
            b(s*7,3,2.45,3.8,1.45,.7,light);
            j(s*4,4,0,0,0,-s*(.29+.15*load),()=>{
              const horn=stag?gold:'#edb979';
              b(0,4,0,2.35,9,2.55,horn);
              b(s*2.95,6.6,0,6.8,2,2.1,horn);
              b(s*5.9,8.3,0,1.8,5.3,1.9,horn);
              b(-s*1,9.33,0,1.9,3.65,1.88,pearl);
              if(stag){
                b(s*3,8.3,0,1.55,4.4,1.72,horn);
                mass(s*5.9,10.8,0,5.6,3.2,3.3,leaf);
                flower(s*4.6,10.68,1.8,1.34,pink);
              }else mass(0,5.33,.72,6.3,3.6,3.6,leaf);
            });
            if(!stag){
              mass(s*7.3,-2,-.5,5.7,8.5,5.7,ruff);
              for(let k=0;k<3;k++)shard(s*(6.7+k*.6),-5+k*2,1.4,4.2,2.35,leaf,lime,-s*1.27);
            }
          }
        }
        mass(0,0,1,14.3,12.6,10,shade);mass(0,.1,1.9,13,11.6,9.1,hide);
        eyes(.12,6.2,3.4,p.angry?'#ff693a':iris,true);
        const muzzle=stag?4.47:wolf?6:7.83;
        mass(0,-3.45,6.16,muzzle,4,4.63,stag?pearl:light);
        b(0,-2.93,8.31,stag?2.3:3.39,1.58,1.78,ink);
        b(0,-4.04,8.51,.81,1.46,.76,shade);
        j(0,-4.84,4.75,hit*.68+load*.17,0,0,()=>{
          b(0,-.25,1.55,muzzle*.8,2.22,4.2,shade);
          b(0,.45,2.26,muzzle*.55,1.5,3,berry);
        });
        for(const s of sides){
          if(!stag)b((wolf?2.3:3)*s,-5.1,7.85,1.25,lion?4:3,1.6,pearl);
          if(stag){
            mass(4.5*s,-2.89,4.54,4,3,3,pearl);
            b(4.75*s,-2.21,6.23,1.79,1.1,.68,pink);
          }
          if(wolf){
            b(5*s,-1.59,6.31,2.34,1.86,1.29,frost);
            b(3.5*s,-2.6,6.57,1.89,1.68,1.49,light);
          }
          b(2.3*s,3.25,6.13,3.35,1.25,1.52,ruff);
        }
        if(cold)gem(0,3.5,6,1.8,ice,c);
        else flower(0,4.8,5.6,1.7,stag?pink:lime);
        if(lion){
          b(0,7.25,3.2,11.5,2,4.2,honey);
          for(let n=-1;n<=1;n++)shard(n*4,7.8,3.2,n===0?5.5:4.1,2.9,gold,pearl,-n*.22);
          gem(0,8,5.7,1.57,blue,snow);
        }
      });
    });
  }

  // 树心以盘根为足，肩枝托起两侧树冠。万花灵心把核心包在会开合的花瓣里。
  function ancestor(garden){
    const log=garden?'#874258':'#85523e',shade=garden?'#51324c':'#492c38';
    const dark=garden?berry:pine,middle=garden?rose:'#2b935f',top=garden?pink:leaf;
    const light=garden?'#ffc1ce':'#b0ed74',glow=garden?gold:mint;
    for(let k=-2;k<=2;k++){
      const x=k*3.2,dz=6-Math.abs(k)*2;
      j(x,7,dz-2.5,walk*.1*k,0,k*.22,()=>{
        b(0,-2.65,0,4.8,5.5,4.5,shade);
        b(.65*k,-4.6,1.3,4.37,3.75,4,log);
        b(1.12*k,-5.98,2.8,4.4,2.5,4.8,shade);
        b(1.12*k,-5.6,4.85,2.84,1.3,1.3,top);
      });
    }
    j(0,7+breath*.47-.55*load,0,hit*.12,walk*.08,0,()=>{
      mass(0,5,0,15.7,15,10.4,shade);
      for(let n=-2;n<=2;n++){
        const a=Math.abs(n);
        b(n*2.9,5,3.3-a*.47,2.6,15-a,4.6,log);
        b(n*2.9,2,5.55-a*.47,1,4.5,1,shade);
      }
      for(const s of sides){
        j(s*6.5,9,0,-load*.59-.75*hit,0,s*(.22+load*.47-hit*.47),()=>{
          b(s*3,0,-.8,7,4,4.75,log);
          b(s*5,2,-1.5,3.2,6.4,3.7,shade);
          b(s*6.2,4,-2,5.1,2.7,3,log);
          mass(s*6.9,5.1,-2.3,8.8,5.8,7.7,dark);
          mass(s*6.2,7.25,-2.5,8.1,4,7.6,top);
          b(s*7.42,8.77,-.58,4.85,2.4,4.1,light);
          b(s*7.42,3.3,1.46,1,4.6,1,middle);
          gem(s*7.42,.42,1.46,1.66,shade,glow);
          j(s*5.5,-1,0,-.3-.92*load,.14*s*breath,.13*s*breath,()=>{
            mass(0,-2.7,.55,6.4,6.7,5.7,shade);
            b(0,-3.3,3,6,4,2.9,log);
            for(let i=-1;i<=1;i++){
              b(i*1.9,-6.2,2,1.72,4,3,log);
              b(i*1.9,-7.4,3.5,1.52,2.6,1.7,light);
            }
            if(garden)flower(0,-2.5,4.75,1.74,pink);
            else gem(0,-2.54,4.5,1.97,pine,c);
          });
        });
      }
      j(0,10,1,-load*.13+hit*.16,.105*Math.sin(t*1.45),.035*breath,()=>{
        mass(0,.4,0,16,9.5,10,log);
        mass(0,.1,3.24,13.2,6.7,5.65,shade);
        eyes(.3,5.94,3.3,p.angry?'#ff7844':glow,true);
        for(const s of sides){
          b(s*6.1,-1.7,5.5,1.2,5.3,1.95,gold);
          b(s*5.4,-4,5.5,1.4,2,1.6,top);
        }
        mass(0,5,0,24,6.8,14,dark);
        for(const s of sides){
          if(garden){
            mass(s*11.7,6.58,.72,4.5,4.7,6.84,pink);
            flower(s*10,3.73,6.46,1.35,rose,pearl);
          }else{
            b(s*10.56,6.81,1.31,2.34,7.72,3.51,shade);
            b(s*12.83,8.39,1.32,6.57,2.43,3.27,bark);
            b(s*15.06,10.14,1.39,1.97,4.13,2.42,shade);
            mass(s*13.9,12.14,1.43,5.86,3,5.23,leaf);
            gem(s*14.2,8.35,3.5,1.28,pine,glow);
          }
        }
        for(let n=-1;n<=1;n++){
          mass(n*7.2,7-Math.abs(n),.25,11.6,6.2,14,middle);
          mass(n*7.2,9.7-Math.abs(n)*2.35,.48,10.7,5.46,11.5,top);
          mass(n*7.2-1.31,12-Math.abs(n)*2.35,1.23,6.8,2.8,7,light);
          if(garden)flower(n*7.17,7.91-Math.abs(n),6.61,2.52,'#ffe6d5',honey);
          else gem(n*7.1,6.73-Math.abs(n),6.61,1.8,pine,glow);
        }
      });
      // 胸腔核心的亮部随蓄势升起，冲击时两侧木甲向外展开。
      j(0,3.35,6.25,0,0,breath*.053,()=>{
        for(let n=0;n<6;n++){
          j(0,0,0,0,0,n*Math.PI/3,()=>{
            b(0,3.67+.91*load,.2,3.15,3.64,2.22,garden?rose:dark);
            b(0,4.55+load,.74,2.77,1.88,1.85,garden?pink:gold);
          });
        }
        gem(0,0,1.2,3.8,shade);
        gem(0,0,2.7+load*.65,2.85,p.angry?'#ff493c':glow,pearl);
      });
    });
  }

  switch(id){
    case 'scarlet':return cap(false);
    case 'groveCap':return cap(true);
    case 'hollow':return colossus(0);
    case 'groveOak':return colossus(1);
    case 'frostGiant':return colossus(2);
    case 'dusk':return wing(0);
    case 'groveWing':return wing(1);
    case 'frostMoth':return wing(2);
    case 'frostEye':return wing(3);
    case 'bramble':return beast(0);
    case 'groveStag':return beast(1);
    case 'frostWolf':return beast(2);
    case 'frostKing':return beast(3);
    case 'ancient':return ancestor(false);
    case 'groveHeart':return ancestor(true);
    default:return false;
  }
}
