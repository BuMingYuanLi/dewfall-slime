// 海潮、霜镜、熔炉与花林。落点取自各段起手；后续真身位移与地面预警共用目标。
const both=[-1,1],pi=Math.PI;
export const frontierCounters={
  reefClaw:['沉锚裂潮','横移躲落钳，绕到蟹背，最后避开补砸','slam',s=>{
    const p=s.lead(.54);
    s.jump(p,.57,1.11,s.rage?150:137);
    for(const i of [-1,0,1])s.lane(p,s.at(510,i*350,p),s.rage?69:62,2.08);
    s.delay(1.95,q=>s.disc(q,s.rage?154:139,3.04));
  }],
  reefRay:['鳐翼分流','横移让开冲刺，再回到尾流中间沿水路跑','charge',s=>{
    s.rush(s.at(232,0),1.01,1.53,s.rage?90:81);
    for(const i of both)s.lane(s.at(-530,i*178),s.at(530,i*178),s.rage?111:99,2.18);
    s.delay(2.01,()=>{
      const q=s.orbit(.77);
      s.lane(s.at(0,-500,q),s.at(0,500,q),s.rage?100:90,3.08);
    });
  }],
  reefOracle:['卦心逆兆','先停在卦心，水线出现后沿正前方或侧面跑出','nova',s=>{
    const p=s.player;
    s.ring(p,365,s.rage?82:96,1.05);
    for(const i of both)s.lane(s.at(-360,-360*i),s.at(360,360*i),s.rage?70:60,2.05);
    s.disc(p,s.rage?232:214,2.96);
  }],
  reefSpire:['三礁折光','先横移，再前后走，最后沿斜光的垂线闪避','sweep',s=>{
    const beam=(p,x,y,t)=>s.lane(s.at(-x,-y,p),s.at(x,y,p),s.rage?102:91,t);
    beam(s.lead(.54),650,0,1.05);
    s.delay(.96,q=>beam(q,0,650,1.98));
    s.delay(1.91,q=>beam(q,490,490*s.side,2.96));
  }],
  reefQueen:['覆海王冠','绕到女王背后，拉开距离避开王座下的涌潮','fan',s=>{
    const b=s.boss;
    for(const i of [-2,-1,0,1,2])s.lane(b,s.at(540,i*315,b),s.rage?75:63,1.09);
    s.disc(b,s.rage?221:209,2.21);
    s.delay(1.94,q=>s.disc(q,s.rage?152:139,3.01));
  }],

  frostGiant:['冰锤逐裂','离开巨人脚下，裂冰追来时向两侧闪开','slam',s=>{
    s.disc(s.boss,s.rage?215:189,1.09);
    s.delay(.83,q=>{
      const p=s.lead(.52);
      s.disc(q,s.rage?146:131,1.87);
      for(let i=0;i<4;i++)s.disc(s.at(i*103,0,p),s.rage?119:106,2.17+i*.27);
    });
  }],
  frostWolf:['雪狼封途','侧闪躲开扑咬，第二次冲刺后远离第一道爪痕','charge',s=>{
    const p=s.lead(.56);
    s.rush(p,1.01,1.37,s.rage?87:78);
    s.delay(1.42,q=>s.rush(q,2.39,2.72,s.rage?93:83));
    s.lane(s.boss,p,s.rage?136:119,3.27);
  }],
  frostMoth:['寒蕊迟绽','穿过两瓣间的缺口，冰粉散落时绕开花心','nova',s=>{
    const p=s.lead(.49),gap=s.side>0?0:4;
    for(let i=0;i<8;i++)if(i!==gap)s.disc(s.radial(p,154,i*pi/4),s.rage?82:73,1.16);
    s.disc(p,s.rage?178:163,2.02);
    s.disc(s.radial(p,233,gap*pi/4),117,3.09);
  }],
  frostEye:['极光扫雪','迎着光幕闪过去，再沿光幕方向跑开','sweep',s=>{
    const p=s.lead(.44);
    for(let i=0;i<5;i++){
      const y=(i-1)*113*s.side;
      s.lane(s.at(-580,y,p),s.at(580,y,p),s.rage?78:68,1.02+i*.31);
    }
    s.delay(1.92,q=>s.lane(s.at(0,-560,q),s.at(0,560,q),s.rage?108:96,3.01));
  }],
  frostKing:['霜境敕令','贴着冰原分界换边，最后离开脚下的冰印','slam',s=>{
    const p=s.lead(.46);
    for(const i of both){
      const y=i*s.side*211;
      s.lane(s.at(-640,y,p),s.at(640,y,p),s.rage?239:225,i===1?1.08:2.08);
    }
    s.delay(1.99,q=>s.disc(q,s.rage?157:141,3.16));
  }],

  forgeHammer:['飞砧铆压','侧闪落锤，离开两次锤击之间的直线','slam',s=>{
    const a=s.lead(.48);
    s.jump(a,.56,1.08,s.rage?154:138);
    s.delay(1.2,()=>{
      const b=s.lead(.52);
      s.lane(a,b,s.rage?87:76,2.24);
      s.jump(b,2.28,2.84,s.rage?155:141);
    });
  }],
  forgeCart:['回钩急刹','横闪车头，回车时避开甩出的熔渣','charge',s=>{
    s.rush(s.at(230,0,s.lead(.5)),1.02,1.49,s.rage?93:85);
    s.delay(1.57,()=>s.rush(s.orbit(.7),2.57,2.97,s.rage?93:85));
    s.delay(2.27,()=>s.disc(s.orbit(.73),s.rage?90:83,3.31));
  }],
  forgeCoil:['匝间放电','侧移后切回中线，再前后躲开横电','sweep',s=>{
    const w=s.rage?99:89;
    s.lane(s.at(-520,0),s.at(520,0),w,1.04);
    for(const d of both)s.lane(s.at(-520,d*211),s.at(520,d*211),w,1.86);
    s.delay(1.77,()=>{
      const p=s.lead(.42);
      s.lane(s.at(0,-520,p),s.at(0,520,p),w,2.86);
    });
  }],
  forgeWarden:['棘轮碾压','远离轮轴，跟在刚压过的辐条后面移动','sweep',s=>{
    const c=s.orbit(.56);
    for(let i=0;i<5;i++){
      const a=s.side*i*pi/5;
      s.lane(s.radial(c,490,a),s.radial(c,490,a+pi),s.rage?63:57,1.03+i*.45);
    }
  }],
  forgeCore:['炉膛泄压','往冷侧退，穿过中线，留在两股蒸汽之间','nova',s=>{
    const vent=(y,w,t)=>s.lane(s.at(-560,y),s.at(560,y),w,t);
    vent(165*s.side,198,1.07);vent(-165*s.side,198,1.99);
    for(const d of both)vent(235*d,s.rage?159:144,2.96);
  }],

  groveCap:['追迹孢雨','点名会截在前方，看到落点就变向','nova',s=>{
    const r=s.rage?100:87;
    s.disc(s.orbit(.73),r,1.02);
    for(let i=1;i<=4;i++)s.delay(.49*i,()=>s.disc(i%2?s.lead(.32):s.orbit(.67),r,1.02+.49*i));
  }],
  groveStag:['伏角突围','贴近鹿身躲过蹄震，鹿角抬起后横向闪避','charge',s=>{
    s.ring(s.boss,355,s.rage?94:108,1.08);
    s.delay(1.16,()=>{
      const p=s.lead(.56);
      s.rush(s.at(160,0,p),2.18,2.69,s.rage?98:86);
    });
  }],
  groveWing:['蝶粉旋流','向外撤出蝶粉绕行的圆周，再侧移避开落粉','fan',s=>{
    const a=Math.atan2(s.player.y-s.boss.y,s.player.x-s.boss.x);
    for(let i=0;i<6;i++)s.disc(s.radial(s.boss,132,a+s.side*i*.61),s.rage?112:99,1.02+.29*i);
    s.delay(1.91,()=>s.disc(s.lead(.5),s.rage?141:125,2.95));
  }],
  groveOak:['林墙倒伏','迎着倒木穿过第一排，继续往已经倒下的方向走','sweep',s=>{
    for(let i=0;i<5;i++){
      const x=64-139*i;
      s.lane(s.at(x,-530),s.at(x,530),s.rage?98:86,1.06+.45*i);
    }
  }],
  groveHeart:['毒藤斜织','斜跨第一道藤蔓，转向避开第二道，钻进网格空隙','sweep',s=>{
    const weave=(p,d,w,t)=>s.lane(s.at(-380,-380*d,p),s.at(380,380*d,p),w,t);
    weave(s.lead(.42),s.side,92,1.04);
    s.delay(.78,()=>weave(s.lead(.45),-s.side,92,1.84));
    s.delay(1.84,()=>{
      const p=s.lead(.46);
      for(const d of both)weave(p,d,s.rage?80:68,2.97);
    });
  }]
};
