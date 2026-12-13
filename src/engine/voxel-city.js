// 城邦、熔炉与月海。每段关节使用本地体素坐标，正面朝 +Z。
const metro=['#101e34','#203954','#32627a','#5e9bb4','#beecf2','#ffad46','#20dbc9','#99fff2','#f5ffff'];
const forge=['#251729','#52303a','#8c4037','#cb6840','#f9bb6a','#e5a248','#ff5025','#ffa52c','#fff8b7'];
const moon=['#171436','#33265a','#5a458a','#8b76c4','#d5d0ff','#f8cd81','#42bef8','#98e8ff','#ffffff'];
const royal=['#1e0b21','#42152b','#80233e','#bd4053','#ffc59a','#ffbd58','#ff3150','#ffc66b','#fff9ba'];
const sides=[-1,1],pi=Math.PI;
export function cityModel(v,id,p){
  const smelt=id.startsWith('forge'),palace=id==='palace';
  const lunar=['amethyst','orbit','luna','eclipse','selene'].includes(id);
  const [ink,dark,base,mid,rim,gold,flare,light,white]=palace?royal:lunar?moon:smelt?forge:metro;
  const {t,load:L,hit:H,stun:S,walk:W,breath:B}=p;
  const glow=p.angry&&!smelt?'#ff5363':flare;
  const hot=S>.5?mid:H>.25?white:L>.4?light:glow;
  const b=(...args)=>v.box(...args),j=(...args)=>v.joint(...args);
  // 阶梯斜边、镜筒及晶体。后排体块也有厚度，转动时能看见包边。
  function block(x,y,z,w,h,d,c,k=1){
    b(x,y,z,w,h-2*k,d,c);
    b(x,y,z,w-2*k,h,d,c);
  }
  function eye(x,y,z,n=1){
    block(x,y,z,9*n,9*n,2*n,ink,2*n);
    block(x,y,z+1*n,7*n,7*n,2*n,gold,1*n);
    block(x,y,z+2*n,6*n,6*n,2*n,dark,1*n);
    const dx=.55*Math.sin(t*1.6)*(1-S)*n;
    block(x+dx,y+n*(B*.3-S),z+3*n,4.5*n,4.5*n,1.5*n,hot,1*n);
    b(x+dx,y+n*(B*.3-S),z+3.8*n,1.6*n,(3-S*2)*n,n,light);
    b(x+dx-.7*n,y+n*(1-S),z+4*n,n,n,n,white);
  }
  function gem(x,y,z,h,c=hot){
    b(x,y,z,h*.42,h*.65,h*.4,c);
    b(x,y,z,h*.22,h,h*.23,c);
    b(x-h*.1,y+h*.11,z+h*.2,h*.13,h*.4,h*.09,white);
    b(x+h*.18,y-h*.13,z+h*.16,h*.1,h*.34,h*.1,mid);
  }
  function vent(x,y,z,n){
    for(let i=0;i<n;i++)b(x+(i-(n-1)*.5)*1.5,y,z,1,2,1,ink);
  }
  function jet(x,y,z,n){
    block(x,y,z,6,5,5,base);
    b(x,y+1,z+2.5,4,1,1,gold);
    b(x,y-2,z,7,1,6,dark);
    const flame=(2.8+.6*Math.sin(t*15+n)+2*H)*(1-.7*S);
    b(x,y-2.5-flame/2,z,4,flame,3,glow);
    b(x,y-3-flame/2,z+.5,2,flame,3,light);
  }

  if(id==='overseer'){
    // 监察飞眼的四瓣翼架围绕浮动镜筒闭合。
    j(0,15+B*.5,0,.13*L-.22*H,.14*Math.sin(t),.14*W,()=>{
      block(0,0,0,15,14,10,dark,3);
      b(0,1,-1,17,7,7,base);
      b(0,6,0,9,3,7,mid);b(0,7,1,7,2,5,rim);
      b(0,-6,0,8,2,5,mid);b(0,-8,0,5,2,4,ink);
      b(0,-8,2,3,1,1,glow);
      for(const s of sides){
        b(s*6,1,4,2,7,3,mid);b(s*6,2,6,2,3,1,rim);
        b(s*3,8,-1,1,4,1,ink);b(s*3,10,-1,2,2,2,hot);
        j(7*s,0,0,0,s*.16,s*(.13*B-.45*L+.72*H-.32*S),()=>{
          b(3*s,0,0,7,4,4,dark);
          b(5*s,1,0,4,5,5,mid);
          jet(s*6,-2,0,s);
          for(const q of sides){
            j(s*4,q*2,0,q*.18,0,s*q*(.42-.35*L+.2*H),()=>{
              b(s*2,q*3,0,5,8,4,base);
              b(s*2,q*4,2,4,6,2,mid);
              b(0,q*7,0,5,3,4,rim);
              b(-s,q*9,0,3,2,3,gold);
              b(s*2,q*3,3,2,3,1,ink);b(s*2,q*3,3.5,1,2,1,hot);
              b(s*4,q*5,0,1,3,2,dark);
            });
          }
        });
      }
      for(let i=0;i<12;i++){
        const a=i*pi/6+t*.55;
        j(6.8*Math.cos(a),6.8*Math.sin(a),5.2,0,0,a,()=>{
          b(0,0,0,1.5,2,2,dark);
          b(.2,0,1,1,1,1,i%3?mid:light);
        });
      }
      eye(0,0,4,1.4);
      for(const s of sides)j(s*3,5-L,8,0,0,s*(.12+.31*L),()=>b(0,0,0,6,2,2,base));
    });
    return;
  }

  if(id==='streetCrusher'||id==='forgeHammer'){
    // 双臂分开蓄力，前臂绕肘部压下，冲击后机械指节松开。
    for(const s of sides){
      const step=W*s;
      j(s*5,10,0,-.25*step,0,0,()=>{
        b(0,-4,0,5,9,6,ink);b(0,-5,1,6,4,6,base);
        b(0,-5,4,4,2,2,mid);
        const foot=-8+Math.max(0,step)*2;
        block(0,foot,1,8,4,10,dark);b(0,foot+.4,5,6,2,2,mid);
        b(0,foot,6,4,1,1,gold);
      });
    }
    j(0,14+B*.4+L-2*H-2*S,0,-.18*L+.18*H,0,.04*W,()=>{
      block(0,0,0,17,13,11,base,2);
      b(0,-5,1,13,3,11,ink);b(0,-5,6,6,3,2,mid);
      block(0,1,5,12,7,3,dark);
      for(let k=-2;k<=2;k++){
        b(k*2,1,7,1,4,1,smelt?glow:mid);
        if(smelt)b(k*2,0,7.4,1,2,1,light);
      }
      block(0,8,1,10,7,7,ink);
      b(0,10,2,11,2,7,mid);b(0,11,1,8,2,6,rim);
      b(0,6,5,5,2,2,base);
      for(const s of sides){
        b(s*6,6,-4,4,11,4,dark);b(s*6,10,-4,5,2,5,mid);
        b(s*6,11,-4,3,1,3,smelt?glow:ink);
        if(smelt)gem(s*6,12+Math.sin(t*9+s),-4,4);
        b(s*2,8,5,3,1.5,1,hot);b(s*3,8,5.5,1,1,1,white);
        b(s*5,8,2,2,4,4,base);
        b(s*5,8,4,1,2,1,gold);
        for(let i=0;i<3;i++){
          b(s*(2+i*1.6),-3,6,1,1,1,gold);
          b(s*7,i*2,5,2,1,2,mid);
        }
        j(s*9,4,0,.12-.23*H,0,s*(.15+.12*W*s+.83*L-.2*H),()=>{
          block(s*2,0,0,8,8,9,dark);
          b(s*2,3,0,7,2,9,mid);b(s*2,4,0,5,1,7,rim);
          b(s*3,0,5,4,2,1,gold);
          b(s*2,-5,0,4,7,4,ink);b(s*2,-4,2,2,4,2,rim);
          j(s*2,-6,0,-.7-1.12*L+.59*H,0,0,()=>{
            b(0,-3,0,6,6,6,mid);b(0,-2,0,7,2,7,dark);
            if(smelt){
              b(0,-5,0,4,6,4,gold);
              block(0,-7,0,9,7,8,ink);
              b(0,-8,0,10,3,9,base);b(0,-9,0,10,1,9,glow);
              b(0,-10,0,9,1,8,rim);
              for(let i=-1;i<=1;i++)b(i*2.7,-10.6,0,1,1,7,ink);
              gem(0,-6,4,4);
            }else{
              block(0,-7,0,8,8,8,base);
              b(0,-6,0,9,2,9,gold);
              for(let i=-1;i<=1;i++){
                b(i*2.5,-9,3,2,4,3,dark);
                b(i*2.5,-8,4,2,2,2,mid);
                b(i*2.5,-5,4,1,2,1,ink);
              }
              b(-s*4,-8,1,2,3,4,dark);
              for(let i=-1;i<=1;i++)b(i*2.5,-11,-1,2,1,4,mid);
            }
          });
        });
      }
    });
    return;
  }

  if(id==='runner'||id==='forgeCart'){
    // 链轨与轮毂的运动独立于上层车舱。
    for(const s of sides){
      j(s*9,5,0,0,s*.08,0,()=>{
        block(0,0,0,7,9,17,ink);
        b(0,3,0,7,3,15,base);
        for(let i=-3;i<=3;i++){
          const f=(i+3+(t*4*(W?1:.2))%1)*2.25-7.8;
          b(0,4.4,f,7,1,1.45,mid);
          b(0,-4.4,-f,7,1,1.45,dark);
        }
        for(const n of [-1,0,1]){
          b(3.4*s,0,n*5,1,5,4,base);
          b(4*s,0,n*5,1,3,3,gold);
          b(4.6*s,.8*Math.sin(t*4+n),n*5+.8*Math.cos(t*4+n),1,1,1,ink);
          b(0,n*2,8.5,6,1,1.5,mid);
        }
      });
    }
    j(0,10+.25*B-1.5*L,0,.08*W-.17*L+.15*H,0,0,()=>{
      block(0,0,0,19,10,13,dark,2);
      b(0,1,6,16,5,2,base);vent(0,0,7.4,6);
      for(const s of sides){
        b(s*6,1,7,3,3,2,hot);b(s*6,1,8,2,1,1,white);
        j(s*6,-3,8,0,-s*.22,0,()=>{
          b(0,0,0,13,5,2,mid);b(0,1,1,12,2,1,ink);
          for(let i=-1;i<=1;i++)b(i*4,1,1.6,2,2,1,gold);
          if(smelt)for(let i=-1;i<=1;i++)b(i*4,-2,0,2,4,2,rim);
        });
        b(s*8,7,-4,3,11,3,ink);b(s*8,12,-4,4,2,4,base);
        b(s*8,13,-4,3,1,3,glow);
      }
      if(smelt){
        b(0,7,0,16,7,10,base);b(0,10,0,19,2,12,gold);
        b(0,11,0,16,1,10,ink);
        for(let i=-2;i<=2;i++){
          b(i*3,7,5,1,5,1,mid);
          j(i*3,12,i%2*2,0,0,-.18*i,()=>gem(0,0,0,9-Math.abs(i)+Math.sin(t*4+i),i%2?light:glow));
        }
      }else{
        block(0,7,-1,14,10,10,base,2);
        block(0,8,4,12,6,3,ink);
        b(0,8,6,10,2,1,glow);
        b(Math.sin(t*5)*4,8,6.5,2,2,1,white);
        b(0,12,0,13,2,7,rim);
        for(const s of sides){
          b(4*s,14,0,5,2,4,dark);
          b(4*s,15,0,4,2,3,Math.sin(t*11)*s>0?white:s>0?'#ff696d':flare);
        }
      }
    });
    return;
  }

  if(id==='coil'||id==='forgeCoil'){
    // 线圈依次通电，回路爪展开，磁核脱离主体悬浮。
    block(0,4,0,18,8,12,dark,2);
    b(0,2,0,20,2,13,base);b(0,7,0,16,2,11,mid);
    vent(0,5,6,6);
    b(0,15,0,6,16,6,ink);
    for(let i=0;i<4;i++){
      const a=i*1.2-t*6, lit=Math.cos(a)>.15||L>.5;
      j(0,9+i*3+L*Math.cos(a)*.45,0,0,.14*Math.sin(a),0,()=>{
        b(0,0,0,12,1.7,9,base);
        b(0,.45,0,10,1,10,lit?hot:gold);
        b(0,1.6,0,7,1,7,lit?light:mid);
        for(const side of sides){
          b(side*5.7,0,0,1,2,5,dark);
          b(side*5.7,.5,2,1,1,3,gold);
          b(side*3,0,5,1,1,1,lit?white:rim);
        }
      });
    }
    for(const s of sides){
      j(s*7,5,0,0,0,s*(.32+.18*B+.34*H-.25*L+.2*S),()=>{
        b(s*2,1,0,6,5,8,base);
        b(s*3,6,0,5,11,6,ink);
        b(s*3,6,3,3,7,1,mid);
        if(smelt)for(let i=0;i<3;i++){
          b(s*6,5+i*3,0,4,2,4,mid);
          b(s*7,6+i*3,0,2,2,3,gold);
        }
        b(s*3,7,4,1,5,1,hot);
        b(s*3,11,0,6,3,7,base);
        if(smelt){
          b(3*s,13,0,5,2,6,gold);
          b(2*s,15,0,4,2,5,gold);
          b(s,17,0,3,3,4,light);
          b(0,18,0,2,2,3,white);
        }else{
          block(s*3,14,0,7,6,6,mid);
          b(s*3,14,3,4,3,1,dark);b(s*3,14,4,2,2,1,light);
          b(s*3,17,0,2,3,2,gold);
        }
      });
    }
    const top=24+B*.6+2*L-S*3;
    j(0,top,0,0,t*.9,pi*.25,()=>{
      block(0,0,0,7,7,6,glow);
      b(0,0,0,5,5,7,light);b(0,0,0,2,2,8,white);
    });
    for(let i=0;i<6;i++){
      const a=i*pi/3+t*1.8;
      b(8*Math.cos(a),top+Math.sin(a)*1.6,6*Math.sin(a),2,2,2,i%2?gold:light);
    }
    for(const side of sides){
      b(side*7,3,2,4,6,7,base);
      b(side*7,5,5,4,1,2,gold);
      b(side*7,3,5,3,2,2,ink);b(side*7,3,6,1,2,1,hot);
      for(let k=0;k<3;k++)b(side*(4+k*1.4),1,5,1,2,2,mid);
    }
    eye(0,11,4,.85);
    return;
  }

  if(id==='forgeWarden'){
    // 督工以长钳、金属围裙和护目面甲区别于双锤铸铁巨人。
    for(const side of sides){
      const step=W*side;
      j(side*4,10,0,.3*step,0,.1*side,()=>{
        b(0,-4,0,5,9,6,dark);
        b(0,-5,0,6,4,7,base);b(0,-6,0,6,1,7,gold);
        block(0,-8+Math.max(0,step)*2,1,7,4,9,ink);
        b(0,-7+Math.max(0,step)*2,5,5,2,2,mid);
      });
    }
    j(0,14+.5*B+L-H-S,0,-.12*L+.18*H,.12*W,0,()=>{
      block(0,0,0,14,15,10,base,2);
      b(0,-2,5,12,10,2,dark);
      b(0,-6,5,10,4,2,dark);b(0,-8,5,9,2,2,gold);
      b(0,-2,6,12,2,1,ink);b(0,-2,7,4,3,1,gold);
      b(0,-2,8,2,1,1,light);gem(0,2,6,5);
      block(0,8,0,11,11,9,ink,2);block(0,8,4,10,9,4,mid);
      b(0,9,6,9,3,2,ink);b(0,9,7,7,1,1,hot);
      b(0,12,1,12,2,9,gold);b(0,13,0,8,2,6,mid);
      vent(0,6,6,4);
      for(const s of sides){
        b(s*5,9,0,3,5,5,gold);
        b(s*5,0,6,1,9,1,mid);
        for(let i=0;i<3;i++)b(s*4,-6+i*4,6,1,1,1,rim);
        b(s*6,6,-4,3,10,4,ink);b(s*6,11,-4,4,2,5,mid);
        gem(s*6,13+.5*Math.sin(6*t+s),-4,4);
        j(s*7,4,0,-.24,0,s*(.26+.56*L-.2*H+.16*W*s),()=>{
          block(s*2,-1,0,8,8,7,dark);b(s*2,2,0,9,2,8,mid);
          b(s*2,3,0,6,1,6,rim);b(s*2,0,4,5,1,1,gold);
          b(s*2,-5,0,5,8,5,ink);b(s*2,-5,2,3,4,2,base);
          j(s*2,-7,0,-.5-.87*L+.22*H,0,0,()=>{
            b(0,-1,0,6,4,6,mid);b(0,-3,0,6,1,6,gold);
            for(const q of sides)j(q*2,-3,0,0,0,q*(.17+.32*L-.27*H),()=>{
              b(0,-2,0,2,5,4,ink);b(0,-2,2,2,4,1,glow);
              b(-q,-5,0,3,2,3,mid);b(-q*2,-5,0,1,1,3,rim);
            });
            b(0,-1,3,3,3,1,ink);b(0,-1,4,2,2,1,light);
          });
        });
      }
    });
    return;
  }

  if(id==='sentinel'||id==='forgeCore'){
    // 中枢有四条跗足和侧悬浮翼，熔炉由铰链炉门及排焰管围拢。
    for(const s of sides)for(const d of sides){
      j(6*s,10,d*4,0,-s*d*.3,s*(.17*W*d*s+.21*H),()=>{
        b(s*3,0,0,8,5,5,dark);
        block(s*6,-1,0,6,7,7,mid);
        b(s*6,-1,3,3,3,2,gold);
        b(s*7,-5,0,4,7,4,ink);
        b(s*8,-7,0,5,4,5,base);
        b(s*8,-9,0,6,2,6,dark);
        b(s*8,-8,3,3,1,1,hot);
        b(s*6,0,3,5,1,2,dark);
        b(s*6,-1,4,1,1,1,light);
        b(s*7,-5,2,2,4,1,mid);
        b(s*8,-6,0,6,1,6,gold);
      });
    }
    j(0,15+B*.55-L*2+H,0,.11*H,0,.04*W,()=>{
      block(0,0,0,20,19,13,ink,4);
      block(0,0,-1,22,15,14,base,3);
      for(const s of sides){
        b(s*7,0,5,6,12,4,dark);
        b(s*8,0,7,2,8,2,mid);
        b(s*8,0,8,1,5,1,glow);
        b(s*5,-7,3,5,4,7,base);
        b(s*5,-6,7,3,1,1,gold);
        b(s*8,6,4,5,4,4,base);b(s*8,7,5,5,1,4,rim);
        for(let k=0;k<3;k++)b(s*8,4-k*3,8,3,1,1,gold);
      }
      if(smelt){
        for(const s of sides){
          j(s*8,4,-4,0,0,-s*(.4+.28*L),()=>{
            b(0,3,0,7,11,6,dark);b(0,8,0,8,2,7,gold);
            b(0,9,0,6,1,6,glow);
            for(let i=0;i<3;i++)b(0,3+i*1.6,3,6,1,2,mid);
            gem(0,10+B*.6,0,4,light);
          });
        }
        for(let i=-1;i<=1;i++){
          const h=11-2*Math.abs(i);
          b(i*6,7,-2,5,h,6,dark);
          b(i*6,6+h/2,-2,6,2,7,mid);
          b(i*6,6.8+h/2,-2,4,1,5,glow);
          gem(i*6,8+h/2,-2,3+Math.sin(t*11+i)+L*2);
        }
        block(0,0,6,13,13,4,gold,3);
        block(0,0,7,11,11,4,glow,2);
        gem(0,0,9,9,light);
        for(const s of sides)j(6*s,0,9,0,s*(.4+L*.15+H*.95+.15*B),0,()=>{
          b(-s*1.5,0,0,3,11,2,dark);
          b(-s*2,0,1,1,9,1,mid);
          for(const k of [-1,0,1])b(-s*3,k*4,0,4,1,2,ink);
        });
      }else{
        eye(0,0,5,1.43);
        for(const s of sides)j(s*7,5,-2,0,s*.16,s*(-.5+.47*L-.32*H),()=>{
          b(s*4,0,0,8,5,5,dark);
          b(s*6,2,0,5,11,6,mid);
          b(s*6,7,0,3,6,3,base);
          b(s*6,9,0,2,4,2,hot);
          b(s*6,3,3,4,4,2,dark);b(s*6,3,4,2,2,1,light);
          b(s*8,-4,0,3,7,3,base);b(s*8,-7,0,2,3,2,gold);
        });
        b(0,8,0,13,4,8,mid);b(0,10,0,8,2,6,rim);
        vent(0,8,5,5);
      }
    });
    return;
  }

  if(id==='amethyst'){
    // 晶簇从深色陨石肩甲中生长，双拳离体。
    for(const s of sides){
      j(s*4,10,0,.35*s*W,0,.1*s,()=>{
        b(0,-3,0,5,8,5,dark);block(0,-6,1,7,6,8,base);
        b(0,-9,1,7,2,9,ink);b(0,-6,5,4,2,1,mid);
      });
    }
    j(0,14+B*.6+L-H*2,0,-L*.11+.21*H,0,.04*W,()=>{
      block(0,0,0,15,15,10,dark,3);block(0,1,3,13,10,7,base,2);
      block(0,6,1,9,9,8,ink,2);b(0,8,3,10,3,6,mid);
      b(0,6,6.2,8,3,2,ink);b(0,6,7,7,1.5,1,hot);b(0,6,7.6,2,2,1,white);
      gem(0,-1,7,8,light);gem(0,11,0,9,'#ca76ff');
      for(const s of sides){
        for(let k=0;k<3;k++){
          b(s*(3+k),-5+2*k,5,3,2,3,k%2?base:mid);
          b(s*(3+k),-5+2*k,6.5,1,1,1,rim);
          b(s*4,5-k,5,k+1,1,2,dark);
        }
        j(8*s,4,0,0,.15*s,s*(.16-.28*L),()=>{
          block(2*s,0,0,8,9,9,base,2);b(2*s,1,4,5,3,2,mid);
          for(let i=0;i<3;i++)j(i*2.5*s,4,0,0,0,-s*(.2+i*.24),()=>{
            gem(0,1,0,10-i*2,i===1?'#b074ed':'#e6a5ff');
          });
          j(s*2,-3+B-.65*H,0,-.16-1.37*L+.25*H,0,s*.13,()=>{
            b(0,-2,0,4,2,4,glow);block(0,-6,0,8,8,8,dark);
            b(0,-5,0,9,2,9,mid);
            b(0,-10,0,6,1,6,base);b(0,-10.5,0,4,1,4,glow);b(0,-11,0,2,1,2,light);
            for(let i=-1;i<=1;i++){
              b(i*2.6,-8,3,2.3,4,4,base);
              b(i*2.6,-7,5,2,2,1,'#c785ff');
            }
            gem(3*s,-4,0,6,'#ad67ff');
          });
        });
      }
    });
    return;
  }

  if(id==='orbit'){
    // 双侧星轨与漂浮舱体反向回旋。
    j(0,16+B,0,-.12*L+.18*H,.16*Math.sin(t),.07*W,()=>{
      block(0,0,0,15,17,13,base,4);block(0,0,3,13,15,10,dark,3);
      block(0,0,0,17,11,10,mid,2);
      eye(0,1,5,1.25);b(0,-6,3,8,2,7,rim);
      jet(0,-8,0,2);
      for(const s of sides){
        b(s*4,7,-1,3,5,4,dark);b(s*4,10,-1,2,4,3,rim);
        gem(s*4,12,-1,3);
        j(s*7,-2,0,-.15*L+.26*H,0,s*(.22*H-.13*L),()=>{
          b(3*s,0,0,6,5,5,ink);
          block(s*5,0,-1,8,10,10,mid,2);
          b(s*5,0,3,7,7,5,base);
          b(s*5,0,5-H*2,6,6,6,dark);
          block(s*5,0,7-H*2,7,7,2,gold);
          block(s*5,0,8-H*2,5,5,2,ink);
          b(s*5,0,9-H*2,3,3,1,hot);
          b(s*5,0,10-H*2,1+L,1+L,1,white);
          for(let i=-1;i<=1;i++)b(s*5+i*1.5,5,0,1,1,4,dark);
        });
      }
    });
    for(let i=0;i<24;i++){
      const a=i*pi/12+t*.6;
      const x=16*Math.cos(a),y=17+7*Math.cos(a)+6*Math.sin(a),z=9*Math.sin(a);
      if(i%6===0)gem(x,y,z,4+2*L,light);
      else b(x,y,z,1.4,1.4,1.4,i%2?gold:light);
    }
    return;
  }

  if(id==='luna'){
    // 双片主翼有独立转轴与后缘长尾，翼眼跟随外翼转动。
    const flap=Math.sin(t*4.8)*(1-S)*.3-.5*L+.65*H;
    const frost='#83bcff',blue='#5268dc',navy='#223374';
    for(const s of sides){
      j(s*2,15,-2,.18,-s*(.42+flap),-s*(.09*B-.1*L+.16*S),()=>{
        // 下翼与拖尾。
        for(let k=0;k<4;k++){
          const x=s*(k*2.5+3),y=-4-Math.sin(k)*2;
          b(x,y,-.8,3,9-Math.abs(k-1)*2,2,dark);
          b(x,y,.3,2.6,7-Math.abs(k-1)*2,1,k===0?mid:blue);
        }
        j(7*s,-8,0,.32*B,0,-s*(.19+.25*B),()=>{
          b(0,-2,0,3,6,2,base);b(s,-4,0,2,4,2,mid);
          b(2*s,-6,0,2,3,2,light);
        });
        gem(6*s,-5,1.3,5,gold);
        // 斑纹按翅脉逐层收窄。
        for(let k=0;k<6;k++){
          const x=s*(2+k*2.5),y=3+k*1.3,h=[7,11,14,13,10,6][k];
          b(x,y,0,3,h,2,navy);
          b(x,y,1,2.7,h-2,1,k<2?base:blue);
          b(x,y+h/2-1,1.6,2.5,1.4,1,frost);
          if(k<5)b(x,y-h/2+2,1.5,2,1,1,white);
        }
        block(9*s,6,2,7,7,1,ink);block(9*s,6,2.6,5,5,1,gold);
        block(9*s,6,3.2,4,4,1,blue);gem(s*9,6,4,3,light);
        b(s*13,11,2,1,1,1,white);
      });
    }
    j(0,13+B*.9,1,.12*L-.2*H,0,.08*W,()=>{
      for(let i=0;i<4;i++){
        b(0,-i*2,-i,7-i,3,6-i,base);
        b(0,-i*2,-i+2.7,6-i,1,1,i%2?mid:light);
      }
      block(0,4,0,9,9,8,rim,2);block(0,5,3,8,7,5,ink);
      b(0,8,1,8,3,6,frost);
      for(const s of sides){
        b(s*2,5,5.5,2,3,1,hot);b(s*2,6,6,1,1,1,white);
        b(s*4,1,2,3,4,5,white);b(s*2,1,4,3,4,3,rim);
        j(s*2,8,0,0,0,-s*(.34+.14*B),()=>{
          b(0,3,0,1,7,1,base);b(s,5,0,2,3,2,gold);gem(s,7,0,3);
        });
        j(s*3,0,1,-.35-.9*L,0,s*(.3+.2*H),()=>{
          b(0,-2,0,2,5,2,base);b(0,-4,0,2,2,2,light);
        });
      }
      gem(0,1,6,5,gold);
    });
    return;
  }

  if(id==='eclipse'){
    // 狼的后爪错步推进，蓄力时胸廓压低，尾部逐节抬起。
    const fur='#22264f',silver='#c4d6ff',stripe='#4c5da7';
    for(const s of sides)for(const q of sides){
      const step=W*s*q;
      j(s*(q>0?4:5),9,q*5,.49*step+q*.15*L,0,s*(.08+.16*H),()=>{
        block(0,-1,0,5,7,6,base);
        b(0,-4,-q,4,5,4,ink);
        b(0,-5,-q,4.5,2,4.5,stripe);
        const foot=-7+Math.max(0,step)*2;
        block(0,foot,1,5,4,6,fur);
        for(let i=-1;i<=1;i++)b(i*1.5,foot-.8,4,1,1.5,2,silver);
      });
    }
    j(0,12+.55*B-1.5*L+1.8*H-S,0,-.18*H+.13*L,.16*Math.sin(t*.91),.08*W,()=>{
      block(0,0,-1,13,11,16,fur,3);block(0,1,4,15,13,9,base,3);
      b(0,0,7,6,10,5,silver);b(0,-4,8,4,5,3,rim);
      j(-4,1,-7,0,.16*W,.81+.18*B,()=>{
        b(0,3,0,6,7,6,ink);b(0,6,0,5,5,5,base);
        j(0,6,0,0,0,-.8+.22*B-.5*L,()=>{
          block(0,4,0,7,10,6,stripe);b(0,7,0,6,4,6,'#83abff');
          b(1,9,0,4,3,4,light);b(2,11,0,2,3,2,white);
        });
      });
      for(const s of sides)for(let i=0;i<3;i++){
        j(s*(5+i),2-i*2.7,6-i*.6,0,0,s*.65,()=>{
          b(0,0,0,5,7,5,stripe);
          b(0,-2,2,4,6,3,mid);
          b(0,-5,2,2,2,2,light);
        });
      }
      j(0,6,6,.15*L-.15*H,.14*Math.sin(t*2),.06*W,()=>{
        block(0,0,0,13,11,9,fur,2);
        block(0,2,-1,11,9,9,stripe,2);
        for(const s of sides){
          j(s*4,4,0,-.14,0,-s*(.26+.52*L+.07*B),()=>{
            b(0,2,0,5,6,4,fur);b(0,5,0,3,4,3,fur);
            b(0,3,2,2,5,1,mid);b(0,6,0,1,3,2,rim);
          });
          b(s*4,-2,3,5,3,4,silver);
          b(s*6,-1,2,3,4,3,stripe);
          j(s*3,.5,4,0,0,s*.32,()=>{
            b(0,0,0,5,3,2,ink);b(0,0,1,4,1.6,1,hot);b(-s,0,1.5,1,2,1,white);
            b(0,1.8,0,6,1,2,mid);
          });
        }
        b(0,-2,5,6,3,5,rim);b(0,-1,7,4,2,2,ink);
        b(0,-3,6,5,1,3,ink);
        for(const s of sides)b(s*2,-3.5,7,1,2,1,white);
        j(0,-4,4,.05+.48*H+.14*B,0,0,()=>{
          b(0,0,2,5,2,4,fur);b(0,.6,2,4,1,4,'#ae5271');
        });
        gem(0,3,4,5);
      });
    });
    return;
  }

  if(id==='selene'||palace){
    // 月海执政官的半月王座与宫主的赤金日轮共用人偶骨架。
    const pearl=palace?'#ffda81':'#ebedff',silk=palace?'#821032':'#4843a0';
    const angle=t*.15;
    for(let k=0;k<24;k++){
      const a=k*pi/12+(palace?angle:0),x=12*Math.cos(a),y=16+11*Math.sin(a);
      if(!palace&&Math.sin(a)>.6)continue;
      j(x,y,-6,0,0,a,()=>{
        b(0,0,0,palace?2:3,3.6,2,palace?gold:rim);
        b(.6,0,1,1,2.5,1,palace?light:glow);
        if(palace&&k%3===0){
          b(2,0,0,4,2,2,mid);b(4,0,0,2,1,1,gold);
        }
      });
    }
    if(!palace){
      for(const s of sides){
        b(9*s,24,-6,3,3,2,light);b(8*s,26,-6,2,3,2,white);
        gem(7*s,27,-5,3);
      }
    }
    j(0,13+B*.55+L*.5-H-S,0,.12*H,0,.045*W,()=>{
      block(0,0,0,9,11,6,dark);
      b(0,0,3,6,7,2,silk);b(0,-2,1,10,2,7,gold);
      for(const s of sides){
        j(s*3,-2,-1,0,s*.14,s*(.26+.1*B+.35*H),()=>{
          b(0,-4,0,6,10,7,base);
          b(0,-7,0,7,5,8,silk);b(0,-9,0,7,1,8,gold);
          b(-s,-5,4,1,6,1,rim);gem(0,-7,4,3);
        });
      }
      b(0,-6,4,4,8,2,ink);b(0,-5,5,1,7,1,gold);gem(0,-9,5,4);
      for(const s of sides){
        j(s*4,3,0,-.25-.25*L,0,s*(.53+.12*B+.98*L+.41*H-.4*S),()=>{
          block(0,-2,0,6,8,6,base);b(0,1,0,7,2,7,gold);
          b(0,2,0,5,2,5,rim);gem(0,0,4,4);
          j(0,-5,0,-.45-.47*H,0,-s*(.19-.48*B),()=>{
            b(0,-2,0,5,6,5,silk);b(0,-4,0,6,2,6,gold);
            b(0,-6,0,3,3,4,dark);b(0,-6,2,2,2,1,light);
            gem(0,-9,0,4+L*2,hot);
          });
        });
        j(s*3,6,-3,.05,0,s*(.19+.09*B+.14*L),()=>{
          b(0,-3,0,5,15,5,silk);b(0,-9,0,4,6,4,mid);
          b(0,-12,0,3,2,3,gold);gem(0,-14,0,4);
        });
      }
      gem(0,1,5,6,light);
      j(0,7,1,.1*L-.09*H,.14*Math.sin(t),0,()=>{
        block(0,0,0,11,10,8,base,2);
        block(0,0,3,9,8,4,ink);
        b(0,-3,4,5,2,2,dark);b(0,-4,4,3,1,2,gold);
        b(0,4,0,10,3,8,rim);b(0,3,4,10,2,3,gold);
        for(const s of sides){
          j(s*2,0,5,0,0,s*.15,()=>{
            b(0,0,0,3,1.5,1,hot);b(0,0,.6,1,1.5,1,white);
          });
          b(s*5,0,3,2,6,3,mid);
          b(s*6,1,2,1,7,3,gold);
          j(s*4,4,2,0,0,-s*(palace?.65:.27),()=>{
            b(0,2,0,3,6,3,base);b(0,4,0,2,4,3,gold);
            b(0,6,0,1,2,1,white);
          });
          if(palace){
            b(s*3,-2,5,2,2,1,gold);
            b(s*3,-3,5,1,3,1,gold);
          }
        }
        b(0,6,1,3,5,4,gold);
        gem(0,5,4,palace?8:6,glow);
      });
    });
    return;
  }
}
