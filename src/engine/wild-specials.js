// 每段编排只使用发招时的相对坐标，追踪招式在锁定后重新给足预警时间。
const pair=[-1,1],pi=Math.PI;
export const wildSpecials={
  scarlet:['伞下孢潮','先靠近菌伞，再避开伞心和远处孢子','nova',s=>{
    s.ring(s.boss,376,134,1.32);
    s.disc(s.boss,146,2.51);
    if(Math.hypot(s.player.x-s.boss.x,s.player.y-s.boss.y)>376)s.disc(s.player,87,1.32);
    if(s.rage)for(const k of pair)s.disc(s.at(0,k*210,s.boss),56,2.51);
  }],
  hollow:['树根合掌','两侧树根先合，沿中间跑出拳心','slam',s=>{
    for(const k of pair){
      s.lane(s.at(-228,k*173),s.at(178,k*90),46,1.04);
      s.lane(s.at(-175,k*104),s.at(145,k*43),36,1.53);
    }
    s.disc(s.player,s.rage?121:97,2.05);
  }],
  dusk:['蛾影换位','领主越身后会折返，横向避开影迹','fan',s=>{
    const dst=s.at(92,142*s.side);
    s.jump(dst,.48,1.26,74);
    s.lane(s.boss,dst,35,1.71);
    // 折返延长线经过锁定点，贴住落点时则原地扑击。
    s.delay(1.27,p=>{
      const dx=p.x-dst.x,dy=p.y-dst.y,len=Math.hypot(dx,dy);
      if(len<12)s.disc(p,76,2.42);
      else s.lane(dst,{x:p.x+104*dx/len,y:p.y+104*dy/len},s.rage?52:40,2.42);
    });
  }],
  bramble:['犄角犁沟','侧闪后，等荆棘翻土再穿回','charge',s=>{
    const to=s.at(147,0);
    s.rush(to,.93,1.54,44);
    const d=Math.hypot(s.player.x-s.boss.x,s.player.y-s.boss.y);
    // 冲锋在场边会提前停下，翻土从原先瞄准处向后回卷。
    for(let i=0;i<5;i++)s.disc(s.at(d*(i+1)/5,0,s.boss),s.rage?69:57,2.37-i*.145);
  }],
  ancient:['年轮逆生','跨过内收年轮，最后避开树心与根脉','nova',s=>{
    for(let i=0;i<3;i++)s.ring(s.boss,518-i*134,452-i*134,1.12+i*.67);
    s.disc(s.boss,150,3.27);
    // 年轮向心，主根反向向外钻。狂暴后再从新脚印横生一条侧根。
    s.lane(s.at(-32,0,s.boss),s.at(154,0),35,3.27);
    if(s.rage)s.delay(1.45,p=>s.lane(s.at(0,-238,p),s.at(0,238,p),39,2.63));
  }],
  duneScorpion:['双钳藏尾','穿过钳间的窄口，尾刺会重新瞄准','slam',s=>{
    for(const k of pair)s.lane(s.at(-86,k*178),s.at(74,k*62),42,1.16);
    s.delay(.87,p=>s.disc(p,s.rage?91:76,1.86));
    s.delay(1.4,p=>s.disc(p,59,2.32));
  }],
  sunWarden:['落日移影','沿石柱间的阴影斜走','slam',s=>{
    // 中排缺口也会侧移，不能一直留在起点。
    const shifts=[0,112,-64];
    for(let i=0;i<3;i++)for(const k of pair){
      const start=s.at((i-1)*104,shifts[i]*s.side);
      s.lane(s.at(0,k*91,start),s.at(0,k*405,start),53,1.1+i*.58);
    }
    if(s.rage)s.lane(s.at(-175,0),s.at(175,0),41,3.32);
  }],
  mirageKing:['蜃翼三叠','两只幻翼先俯冲，真身落在侧后方','fan',s=>{
    for(const k of pair)s.lane(s.at(-261,k*163),s.at(164,-k*98),31,1.08+(k+1)*.22);
    s.jump(s.at(11,154*s.side),1.41,2.21,s.rage?122:94);
  }],
  sandOracle:['流沙沙漏','站在沙漏两侧，等沙流倒转再换位','nova',s=>{
    for(const k of pair)s.lane(s.at(-152,k*125),s.at(152,-k*125),27,1.2);
    for(const k of pair)s.disc(s.at(0,k*147),92,2.34);
    s.ring(s.player,255,174,3.25);
    if(s.rage)s.lane(s.at(-165,0),s.at(165,0),33,3.25);
  }],
  sphinx:['日轮扑食','躲过狮扑回到内圈，横移躲开收爪','charge',s=>{
    s.jump(s.player,.49,1.26,93);
    s.ring(s.player,401,133,2.46);
    if(!s.rage)s.rush(s.boss,3.22,3.81,49);
    else{
      // 二阶段不再退回原位，而是看准内圈中的玩家再扑。
      s.delay(2.22,p=>s.rush(p,3.22,3.81,49));
      s.disc(s.player,114,4.2);
    }
  }],
  overseer:['封区点名','移动甩掉标记，不要踩回旧位置','fan',s=>{
    for(let i=0;i<(s.rage?6:4);i++)s.delay(i*.42,p=>s.disc(p,66,1+i*.42));
  }],
  streetCrusher:['错位冲压','绕过交替压板，接缝最后闭合','slam',s=>{
    for(let i=0;i<4;i++){
      const r=(i-1.5)*106,k=(i%2?1:-1)*s.side;
      s.lane(s.at(-220*k,r),s.at(22*k,r),51,1.2);
      s.lane(s.at(220*k,r),s.at(20*k,r),51,2.22);
    }
    for(const r of (s.rage?[-106,0,106]:[0]))s.lane(s.at(-220,r),s.at(220,r),32,3.31);
  }],
  runner:['直角漂移','盯住拐点，避开第二段横冲','charge',s=>{
    const corner=s.at(41,0),end=s.at(41,299*s.side);
    s.rush(corner,.94,1.46,40);
    s.rush(end,1.93,2.35,43);
    if(s.rage)s.rush(s.boss,3.19,3.84,39);
  }],
  coil:['反相磁极','在两枚磁极间换边，远离最后的交界线','nova',s=>{
    for(const k of pair){
      const core=s.at(0,133*k*s.side);
      s.disc(core,154,1.05+(k+1)*.45);
      s.ring(core,213,162,1.94+(k+1)*.45);
    }
    s.lane(s.at(-330,0),s.at(330,0),47,3.59);
    if(s.rage)s.lane(s.at(0,-260),s.at(0,260),31,3.59);
  }],
  sentinel:['路网熔断','穿过路网躲开落点，提防斜向裂缝','slam',s=>{
    for(const d of [-185,0,185]){
      s.lane(s.at(-334,d),s.at(334,d),31,1.12);
      s.lane(s.at(d,-334),s.at(d,334),31,1.98);
    }
    s.delay(1.84,p=>{
      s.jump(p,2.26,3.12,116);
      if(s.rage)for(const k of pair)s.lane(s.at(-303,k*303,p),s.at(303,-k*303,p),39,4.18);
    });
  }],
  amethyst:['晶簇断层','晶脊向两翼裂开，第一轮后回到中央','slam',s=>{
    s.lane(s.at(-252,0),s.at(252,0),47,1.17);
    for(let i=1;i<=3;i++)for(const k of pair)s.lane(s.at(-205,i*94*k),s.at(205,i*94*k),45,1.17+i*.34);
    if(s.rage)s.delay(2.12,p=>s.lane(s.at(0,-258,p),s.at(0,258,p),43,3.32));
  }],
  orbit:['卫星回旋','切入空心轨道，卫星坠落前撤出','fan',s=>{
    for(let i=0;i<8;i++){
      const a=i*.61*s.side;
      s.disc(s.radial(s.player,163,a),73,.94+i*.28);
      if(s.rage)s.disc(s.radial(s.player,163,a+pi),59,.94+i*.28);
    }
    s.disc(s.player,123,3.84);
  }],
  luna:['月蚀留白','紧跟月影，逐次站进空白圆心','nova',s=>{
    s.ring(s.player,412,84,1.21);
    const left=s.at(0,132*s.side),right=s.at(0,-132*s.side);
    const dist=q=>Math.hypot(q.x-s.center.x,q.y-s.center.y);
    const nearEdge=Math.abs(s.player.x-s.center.x)>405||Math.abs(s.player.y-s.center.y)>325;
    const next=nearEdge?s.radial(s.player,132,Math.atan2(s.center.y-s.player.y,s.center.x-s.player.x))
      :dist(left)<dist(right)?left:right;
    s.disc(s.player,71,2.68);s.ring(next,428,91,2.68);
    if(s.rage){s.disc(next,71,4.12);s.ring(s.player,412,84,4.12);}
  }],
  eclipse:['掠月追猎','先躲侧扑，再避开从背后回冲的狼王','charge',s=>{
    const flank=s.at(0,137*s.side);
    s.jump(flank,.36,1.14,75);
    s.delay(1.05,p=>s.rush(p,2.03,2.51,43));
    if(s.rage)s.delay(2.47,p=>s.jump(p,3.46,4.1,88));
    s.disc(flank,98,2.58);
  }],
  selene:['朔望潮序','穿过空心月环，躲开三次月陨与最后的回潮','nova',s=>{
    s.ring(s.player,360,119,1.09);
    for(let i=0;i<3;i++)s.delay(.72+i*.43,p=>s.disc(p,69,1.67+i*.43));
    const tide=p=>{
      s.ring(p,349,193,3.54);
      s.jump(p,2.7,3.54,95);
    };
    // 狂暴后朔望中心跟随第三次月陨的逃跑路线，只重锁一次。
    if(s.rage)s.delay(2.22,tide);
    else tide(s.player);
  }]
};
