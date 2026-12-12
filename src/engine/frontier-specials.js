// 第五至八章首领的独立招式。所有时间都是相对起手的秒数。
// 追踪只在 delay 指定的时刻重新取点，之后预警与命中始终共用同一落点。
const PI=Math.PI;
const both=[-1,1];
const distance=(u,v)=>Math.hypot(v.x-u.x,v.y-u.y);
const opposite=(u,c)=>({x:2*c.x-u.x,y:2*c.y-u.y});
const bearing=(u,v)=>Math.atan2(v.y-u.y,v.x-u.x);

export const frontierSpecials={
  // 潮汐礁湾
  reefClaw:['巨螯合潮','先走两钳之间，再横移避开水刺','slam',s=>{
    // 两侧斜钳逐步收拢，最后只攻击先前留出的中缝。
    for(const d of both){
      s.lane(s.at(-260,d*246),s.at(200,d*98),33,1);
      s.lane(s.at(-220,d*129),s.at(170,d*43),29,1.79);
    }
    s.lane(s.at(-300,0),s.at(320,0),s.rage?51:39,2.92);
  }],
  reefRay:['破浪回翔','横移避开落点，别回到飞鳐的航迹','charge',s=>{
    const end=s.at(46,0);
    s.jump(end,.95,1.49,98);
    // 先掠过玩家，滞留的水流随后沿原来路线逆冲。
    s.lane(end,s.at(-98,0,s.boss),34,2.48);
    if(s.rage)s.ring(end,221,136,3.47);
  }],
  reefOracle:['潮痕占卜','留下三处足迹，向连线外侧转弯','nova',s=>{
    const marks=[s.player];
    s.disc(s.player,56,1);
    for(const t of [.72,1.44])s.delay(t,live=>{
      marks.push({...live});
      s.disc(live,56,t+1);
      if(marks.length===3){
        // 停在原地时只引爆一处，避免生成退化的线段。
        let joined=false;
        for(let i=1;i<3;i++){
          if(distance(marks[i-1],marks[i])<12)continue;
          s.lane(marks[i-1],marks[i],s.rage?36:27,3.56);
          joined=true;
        }
        if(!joined)s.disc(live,84,3.56);
        else if(s.rage&&distance(marks[0],live)>12)s.lane(live,marks[0],28,3.56);
      }
    });
  }],
  reefSpire:['潮门交错','对准潮墙缺口，逐次换边','fan',s=>{
    // 两道短墙的缺口从一边切到另一边；沿前后方向离开整排也能闪避。
    const gap=s.rage?92:108;
    for(const [f,r,t] of [[0,116,1.12],[62,-62,2.35],[-28,60,3.58]]){
      const x=r*s.side;
      s.lane(s.at(f,-490),s.at(f,x-gap),43,t);
      s.lane(s.at(f,x+gap),s.at(f,490),43,t);
    }
  }],
  reefQueen:['月汐涨落','先守内湾，退过潮线，跟随新月湾回游','nova',s=>{
    // 狂暴后涨潮向场内推移，原本的湾心露出礁石，留下月牙形浅滩。
    const o=s.player;
    s.ring(o,305,121,1.02);
    s.disc(o,132,2.28);
    if(s.rage){
      const bay=s.radial(o,114,bearing(o,s.center));
      s.ring(bay,365,136,3.65);
      s.disc(o,76,3.65);
    }else s.ring(o,305,136,3.65);
  }],

  // 霜镜冰原
  frostGiant:['冰脊推山','冰柱逐排逼近，从两边绕开','slam',s=>{
    for(let i=0;i<3;i++){
      const f=(i-1)*124;
      for(const k of [-1,0,1])s.disc(s.at(f,k*115),54,1+i*.69);
    }
    if(s.rage)s.lane(s.at(210,-190),s.at(210,190),32,3.41);
  }],
  frostWolf:['踏雪逐影','躲开第一扑，等狼再次锁定再折返','charge',s=>{
    s.jump(s.player,.96,1.46,96);
    s.delay(1.58,live=>{
      s.jump(live,2.55,3.04,s.rage?112:97);
    });
  }],
  frostMoth:['双生霜影','避开真影和对面的倒影，绕过连线','fan',s=>{
    const image=opposite(s.player,s.center);
    s.disc(s.player,81,1.02);
    if(distance(image,s.player)>30)s.disc(image,81,1.02);
    s.delay(1.16,live=>{
      const mirror=opposite(live,s.center);
      if(distance(live,mirror)>42)s.lane(live,mirror,37,2.2);
      else s.disc(s.center,82,2.2);
      s.disc(mirror,s.rage?107:88,3.32);
    });
  }],
  frostEye:['六棱冰牢','从缺边穿出，离开中央冰面','nova',s=>{
    const angle=bearing(s.boss,s.player)+s.side*PI/2;
    const vertex=i=>s.radial(s.player,117,angle+(i-.5)*PI/3);
    // 顶点 0 和 1 之间没有冰墙，开口与冰面的爆发同时可见。
    for(let i=1;i<6;i++)s.lane(vertex(i),vertex(i+1),14,1.23);
    s.disc(s.player,104,1.55);
    if(s.rage)s.disc(vertex(0),57,2.68);
  }],
  frostKing:['极昼轮转','跟随十字空隙，留意反转和中心冰爆','fan',s=>{
    // 第三拍向外冻结，最后一拍反转；每拍都有四个可通行象限。
    const start=bearing(s.center,s.player);
    for(let i=0;i<(s.rage?4:3);i++){
      for(let k=0;k<2;k++){
        const a=start+s.side*(i===3?1:i)*PI/6+k*PI/2;
        s.lane(s.radial(s.center,752,a),s.radial(s.center,752,a+PI),28,1.02+i*.98);
      }
    }
    if(s.rage)s.disc(s.center,132,2.98);
  }],

  // 熔心锻场
  forgeHammer:['落锤回震','避开落锤，震波外扩时切回锤心','slam',s=>{
    const anvil=s.player;
    s.jump(anvil,.93,1.4,86);
    s.ring(anvil,177,90,2.39);
    s.ring(anvil,266,181,3.36);
    if(s.rage)s.ring(anvil,348,270,4.26);
  }],
  forgeCart:['三轨换辙','先离中轨，再穿回已熄灭的轨道','charge',s=>{
    // 驶入时先亮中轨，再亮两边；返回时切到玩家新位置的平行轨。
    const rail=(r,t)=>s.lane(s.at(-470,r),s.at(470,r),51,t);
    rail(0,1.05);
    rail(-119,2.09);rail(119,2.09);
    s.delay(2.25,live=>s.lane(s.at(425,0,live),s.at(-425,0,live),s.rage?63:48,3.33));
  }],
  forgeCoil:['磁极接力','远离两极，第一次放电后换到斜角','fan',s=>{
    const left=s.at(0,-162),right=s.at(0,162);
    s.disc(left,66,1.03);s.disc(right,66,1.03);
    s.lane(left,right,27,1.71);
    // 极点迁移后，第二根电弧从垂直方向接通。
    const near=s.at(-162,0),far=s.at(162,0);
    s.disc(near,66,2.35);s.disc(far,66,2.35);
    s.lane(near,far,27,3.13);
    if(s.rage)s.ring(s.player,212,128,4.15);
  }],
  forgeWarden:['开模浇铸','绕开方框，离开框内的熔液','slam',s=>{
    const a=s.at(-137,-137),b=s.at(137,-137),c=s.at(137,137),d=s.at(-137,137);
    s.lane(a,b,21,1);s.lane(c,d,21,1);
    s.lane(b,c,21,1.72);s.lane(d,a,21,1.72);
    // 熔液沿三道相邻流槽填满方框，框外安全。
    for(const f of [-91,0,91])s.lane(s.at(f,-124),s.at(f,124),45.5,2.84);
    if(s.rage)s.disc(s.player,74,3.91);
  }],
  forgeCore:['四炉倒灌','先往斜角撤离，提防炉心与斜向溢流','nova',s=>{
    const o=s.center,a=bearing(o,s.player);
    // 对侧炉门交替开启，两次向心导流后才点燃炉心。
    for(let i=0;i<4;i++){
      const dir=a+i*PI/2,gate=s.radial(o,365,dir),t=1+(i%2)*.79;
      s.disc(gate,78,t);
      // 炉外也有进流，贴墙时仍要离开流槽。
      s.lane(s.radial(o,752,dir),s.radial(o,45,dir),37,t+.68);
    }
    s.disc(o,s.rage?204:168,3.54);
    if(s.rage)for(const side of both){
      const dir=a+side*PI/4;
      s.lane(s.radial(o,752,dir),s.radial(o,752,dir+PI),38,3.54);
    }
  }],

  // 回春花谷
  groveCap:['孢囊分裂','孢子向两侧分裂，沿正前方脱离','nova',s=>{
    s.disc(s.player,86,1.04);
    for(const d of both){
      s.disc(s.at(0,d*113),68,1.9);
      for(const k of both)s.disc(s.at(94*k,178*d),s.rage?74:57,2.86);
    }
  }],
  groveStag:['鹿角分枝','穿过主枝，避开随后分叉的鹿角','charge',s=>{
    const joint=s.at(10,0);
    s.lane(s.at(-315,0),joint,39,1.12);
    for(const d of both){
      const fork=s.at(155,114*d);
      s.lane(joint,fork,27,1.94);
      s.lane(fork,s.at(281,101*d),21,2.75);
      s.lane(fork,s.at(215,240*d),21,2.75);
    }
    if(s.rage)s.jump(joint,3.09,3.76,87);
  }],
  groveWing:['双蝶穿花','沿两翼之间的空隙走，交汇前退开','fan',s=>{
    // 两只蝶在同一条花径两侧相向绕转，最后只留下一个交点。
    const start=bearing(s.boss,s.player);
    for(let i=0;i<4;i++){
      const d=202-39*i;
      for(const side of both){
        const a=start+s.side*i*PI/5+(side===1?0:PI);
        s.disc(s.radial(s.player,d,a),s.rage?57:49,1+i*.64);
      }
    }
    s.disc(s.player,79,3.88);
  }],
  groveOak:['交错年轮','先贴近第一棵树，再走进第二个树心','slam',s=>{
    // 相邻树心的安全区部分相交，既可交接也可走到两棵树之外。
    const one=s.at(0,-70*s.side),two=s.at(0,70*s.side);
    s.ring(one,249,94,1.06);
    s.ring(two,249,94,2.21);
    s.disc(one,78,2.96);
    if(s.rage)s.disc(two,78,4);
  }],
  groveHeart:['万蕊归心','先站花心，跟随外圈缺瓣穿出','nova',s=>{
    // 靠墙时朝场内开花。狂暴后的外圈转过半瓣，沿着弧形缺口穿出。
    const root=s.player,turn=s.rage?s.side*PI/7:0;
    const nearEdge=Math.abs(root.x-s.center.x)>344||Math.abs(root.y-s.center.y)>264;
    const angle=nearEdge?bearing(root,s.center)-turn:bearing(s.boss,root)+s.side*PI/3;
    for(let k=1;k<7;k++){
      const a=angle+k*2*PI/7;
      s.disc(s.radial(root,106,a),46,1.16);
      s.disc(s.radial(root,187,a+turn),s.rage?75:63,2.48);
    }
    s.disc(root,126,2.71);
    if(s.rage)s.ring(root,181,111,3.95);
  }]
};
