const drops=Array.from({length:162},(_,i)=>({
  x:(i*.618033)%1,y:(i*.381966+.17)%1,speed:(i*.137)%1,grain:(i*.417)%1
}));

export function paintWeather(ctx,width,height,time,kind,intensity,reducedMotion,angle=0){
  if(intensity<=0||kind==='patrol'||kind==='meteor')return;
  const rain=kind==='rain';
  const near=Math.min(width,height);
  const shade=ctx.createRadialGradient(width/2,height/2,near*(rain?.20:.14),
    width/2,height/2,Math.hypot(width,height)*(rain?.58:.50));
  shade.addColorStop(0,rain?'#162d490b':'#9d642023');
  shade.addColorStop(.49,rain?'#253d5774':'#af762d91');
  shade.addColorStop(1,rain?'#101c2bdf':'#8c531def');
  ctx.save();
  ctx.globalAlpha=intensity;
  ctx.fillStyle=shade;ctx.fillRect(0,0,width,height);
  if(reducedMotion){ctx.restore();return;}
  if(rain){
    const rainHaze=ctx.createLinearGradient(0,0,width*.85,height*.95);
    rainHaze.addColorStop(0,'#65849e61');rainHaze.addColorStop(.34,'#49677d12');
    rainHaze.addColorStop(.69,'#32485b0b');rainHaze.addColorStop(1,'#5c7d9959');
    ctx.globalAlpha=intensity*(.7+Math.sin(time*1.4)*.14);
    ctx.fillStyle=rainHaze;ctx.fillRect(0,0,width,height);
    ctx.strokeStyle='#a9d7f49c';
    ctx.lineWidth=1.15;
    ctx.beginPath();
    for(const d of drops.slice(0,width<550?83:146)){
      const worldHeight=height+75;
      const y=(d.y*worldHeight+time*(530+d.speed*610))%worldHeight-50;
      const x=((d.x*width+time*(225+d.speed*118))%(width+65))-24;
      const size=18+d.speed*33;
      ctx.moveTo(x,y);ctx.lineTo(x+size*.37,y+size);
    }
    ctx.stroke();
    ctx.strokeStyle='#9ec2d26f';
    for(const drop of drops.slice(0,width<550?9:18)){
      const ripple=(time*(.6+drop.speed)+drop.grain)%1;
      const hops=Math.floor(time*(.6+drop.speed)+drop.grain);
      const x=((drop.x+hops*.31)%1)*width,y=((drop.y+hops*.17)%1)*height;
      ctx.globalAlpha=intensity*(1-ripple)*.58;
      ctx.beginPath();ctx.ellipse(x,y,2+ripple*13,1+ripple*3.5,0,0,Math.PI*2);ctx.stroke();
    }
  }else{
    const size=Math.hypot(width,height);
    ctx.translate(width/2,height/2);ctx.rotate(Math.atan2(Math.sin(angle)*.71,Math.cos(angle)));
    ctx.translate(-size/2,-size/2);width=height=size;
    const stride=width+150;
    const wind=ctx.createLinearGradient(0,0,0,height);
    wind.addColorStop(0,'#eec5838f');wind.addColorStop(.45,'#eec58303');wind.addColorStop(.75,'#f5c88155');wind.addColorStop(1,'#ba814579');
    ctx.globalAlpha=intensity*(.47+Math.sin(time*1.6)*.19);
    ctx.fillStyle=wind;ctx.fillRect(0,0,width,height);
    ctx.globalAlpha=intensity*.55;
    ctx.fillStyle='#ffe0a2';
    for(const d of drops.slice(0,width<550?79:drops.length)){
      const x=(d.x*stride+time*(160+d.speed*605))%stride-120;
      const y=(d.y*height+time*(19+d.grain*24)+Math.sin(time*2+d.y*20)*23)%(height+24);
      ctx.fillRect(x,y,4+d.speed*19,1+d.grain*1.7);
    }
  }
  ctx.restore();
}
