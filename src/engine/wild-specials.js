// 每段编排只使用发招时的相对坐标，追踪招式在锁定后重新给足预警时间。
const pair=[-1,1],pi=Math.PI;
export const wildSpecials={
  scarlet:['伞下孢潮','先贴近菌伞，再向外撤','nova',s=>{
    s.ring(s.boss,376,134,1.32);
    s.disc(s.boss,146,2.51);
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
    s.delay(1.27,p=>s.lane(dst,s.at(124,0,p),s.rage?52:40,2.42));
  }],
  bramble:['犄角犁沟','侧闪后，等荆棘翻土再穿回','charge',s=>{
    const to=s.at(147,0);
    s.rush(to,.93,1.54,44);
    const d=Math.hypot(to.x-s.boss.x,to.y-s.boss.y);
    for(let i=0;i<5;i++)s.disc(s.at(d*(i+.5)/5,0,s.boss),s.rage?69:57,2.37-i*.145);
  }],
  ancient:['年轮逆生','避开三圈依次内收的树根，最后远离树心','nova',s=>{
    for(let i=0;i<3;i++)s.ring(s.boss,518-i*134,452-i*134,1.12+i*.67);
    s.disc(s.boss,150,3.27);
    if(s.rage)s.delay(1.45,p=>s.disc(p,66,2.63));
  }],
  duneScorpion:['双钳藏尾','穿过钳间的窄口，尾刺会重新瞄准','slam',s=>{
    for(const k of pair)s.lane(s.at(-86,k*178),s.at(74,k*62),42,1.16);
    s.delay(.87,p=>s.disc(p,s.rage?91:76,1.86));
    s.delay(1.4,p=>s.disc(p,59,2.32));
  }],
  sunWarden:['落日移影','沿石柱间的阴影斜走','slam',s=>{
    for(let i=0;i<3;i++)for(const k of pair){
      const start=s.at((i-1)*125,(i-1)*s.side*101);
      s.lane(s.at(0,k*91,start),s.at(0,k*405,start),53,1.1+i*.58);
    }
  }],
  mirageKing:['蜃翼三叠','两只幻翼先俯冲，真身落在侧后方','fan',s=>{
    for(const k of pair)s.lane(s.at(-261,k*163),s.at(164,-k*98),31,1.08+(k+1)*.22);
    s.jump(s.at(11,154*s.side),1.41,2.21,s.rage?122:94);
  }],
  sandOracle:['流沙沙漏','站在沙漏两侧，等沙流倒转再换位','nova',s=>{
    for(const k of pair)s.lane(s.at(-152,k*125),s.at(152,-k*125),27,1.2);
    for(const k of pair)s.disc(s.at(0,k*147),92,2.34);
    s.ring(s.player,255,174,3.25);
  }],
  sphinx:['日轮扑食','躲过狮扑后进入日轮内圈，收爪时离开','charge',s=>{
    s.jump(s.player,.49,1.26,93);
    s.ring(s.player,401,133,2.46);
    s.rush(s.boss,3.22,3.81,49);
  }],
  overseer:['封区点名','移动甩掉标记，不要踩回旧位置','fan',s=>{
    for(let i=0;i<(s.rage?6:4);i++)s.delay(i*.42,p=>s.disc(p,66,1+i*.42));
  }],
  streetCrusher:['错位冲压','从先合拢的一侧绕过两排压板','slam',s=>{
    for(let i=0;i<4;i++){
      const r=(i-1.5)*106,k=(i%2?1:-1)*s.side;
      s.lane(s.at(-220*k,r),s.at(22*k,r),51,1.2);
      s.lane(s.at(220*k,r),s.at(20*k,r),51,2.22);
    }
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
  }],
  sentinel:['路网熔断','在街区网格间移动，最后避开中心','slam',s=>{
    for(const d of [-185,0,185]){
      s.lane(s.at(-334,d),s.at(334,d),31,1.12);
      s.lane(s.at(d,-334),s.at(d,334),31,1.98);
    }
    s.delay(1.84,p=>s.jump(p,2.26,3.12,116));
  }],
  amethyst:['晶簇断层','晶脊向两翼裂开，第一轮后回到中央','slam',s=>{
    s.lane(s.at(-252,0),s.at(252,0),47,1.17);
    for(let i=1;i<=3;i++)for(const k of pair)s.lane(s.at(-205,i*94*k),s.at(205,i*94*k),45,1.17+i*.34);
  }],
  orbit:['卫星回旋','沿圆弧切入空心轨道','fan',s=>{
    for(let i=0;i<8;i++){
      const a=i*.61*s.side;
      s.disc(s.radial(s.player,163,a),73,.94+i*.28);
      if(s.rage)s.disc(s.radial(s.player,163,a+pi),59,.94+i*.28);
    }
  }],
  luna:['月蚀留白','紧跟月影，连续两次站进空白圆心','nova',s=>{
    s.ring(s.player,412,84,1.21);
    const next=s.at(0,132*s.side);
    s.disc(s.player,71,2.68);s.ring(next,428,91,2.68);
  }],
  eclipse:['掠月追猎','先躲侧扑，再避开从背后回冲的狼王','charge',s=>{
    const flank=s.at(0,137*s.side);
    s.jump(flank,.36,1.14,75);
    s.delay(1.05,p=>s.rush(s.at(0,-134*s.side,p),2.03,2.51,43));
    s.disc(flank,98,2.58);
  }],
  selene:['朔望潮序','穿过空心月环，躲开三次月陨与最后的回潮','nova',s=>{
    s.ring(s.player,360,119,1.09);
    for(let i=0;i<3;i++)s.delay(.72+i*.43,p=>s.disc(p,69,1.67+i*.43));
    s.ring(s.player,349,193,3.54);
    s.jump(s.player,2.7,3.54,95);
  }]
};
