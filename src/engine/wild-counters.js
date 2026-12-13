// 首领交替使用的第二套动作。点名和移动落点都在预警前锁定。
const both=[-1,1],pi=Math.PI;
export const wildCounters={
  // 林缘
  scarlet:['爆荚回芽','先离开孢荚，回到炸开的空地，再避开新芽','nova',s=>{
    const p=s.lead(.35);
    s.disc(p,148,1.05);
    for(let i=0;i<4;i++)s.disc(s.radial(p,188,i*pi/2),121,2.04);
    s.disc(p,143,3.02);
  }],
  hollow:['倒木断枝','横移躲开倒木，再沿树干方向躲开横枝','slam',s=>{
    const p=s.lead(.42);
    s.lane(s.at(-440,0,p),s.at(440,0,p),98,1.06);
    s.delay(1.16,q=>s.lane(s.at(0,-410,q),s.at(0,410,q),105,2.23));
  }],
  dusk:['扑灯振翅','先贴近暗翼，换边躲开第二拍，再远离蛾身','sweep',s=>{
    const b=s.boss;
    s.disc(s.at(0,145*s.side,b),210,1.05);
    s.disc(s.at(0,-145*s.side,b),210,2.07);
    s.disc(b,164,3.04);
  }],
  bramble:['蹄震分岔','避开前蹄，从两道裂缝之间穿过，再避开后蹄','fan',s=>{
    const p=s.lead(.48);
    s.disc(p,146,1.04);
    for(const d of both)s.lane(p,s.at(365,d*265,p),73,2.03);
    s.delay(1.87,q=>s.disc(q,146,2.98));
  }],
  ancient:['枝冠坠落','侧闪躲开落枝，树冠砸下前钻回树干旁','slam',s=>{
    const b=s.boss;
    s.lane(s.at(-260,0,b),s.at(345,0,b),98,1.07);
    for(let i=0;i<6;i++)s.disc(s.radial(b,246,i*pi/3),146,2.35);
  }],
  // 沙海
  duneScorpion:['钻沙突猎','躲开破沙落点，等蝎身转向后再侧闪','charge',s=>{
    const p=s.lead(.45);
    s.jump(p,.48,1.08,148);
    s.delay(1.32,q=>{
      const a=Math.atan2(q.y-p.y,q.x-p.x);
      s.rush(s.radial(q,135,a),2.39,2.91,82);
    });
  }],
  sunWarden:['日晷追刻','看清光针转向，跟进刚刚熄灭的区域','sweep',s=>{
    const b=s.boss,p=s.lead(.38),a=Math.atan2(p.y-b.y,p.x-b.x);
    for(let i=0;i<3;i++){
      const t=a+i*s.side*pi/3;
      s.lane(s.radial(b,510,t),s.radial(b,510,t+pi),66,1.05+i*.96);
    }
  }],
  mirageKing:['碎镜连光','躲开本影和镜影，离开两面镜子之间的连线','nova',s=>{
    const b=s.boss,p=s.lead(.43),q={x:2*b.x-p.x,y:2*b.y-p.y};
    s.disc(p,132,1.06);s.disc(q,132,1.63);
    s.lane(p,q,96,2.72);
  }],
  sandOracle:['昨日之咒','两次落沙的脚印会一起爆发，别走回头路','nova',s=>{
    const p=s.orbit(.70);
    s.disc(p,126,1.03);
    s.delay(.98,q=>{
      s.disc(q,143,2.01);
      s.disc(p,159,3.04);s.disc(q,159,3.04);
    });
  }],
  sphinx:['狮爪开道','绕到狮身后方，再横移躲开转身重爪','fan',s=>{
    const b=s.boss,p=s.lead(.32),a=Math.atan2(p.y-b.y,p.x-b.x);
    for(const d of [-1,0,1])s.lane(b,s.radial(b,390,a+d*.92),60,1.08);
    s.delay(1.36,q=>s.lane(b,s.radial(b,450,Math.atan2(q.y-b.y,q.x-b.x)),106,2.49));
  }],
  // 城区
  overseer:['越线缉捕','跨过封锁线，禁区会沿你原先的去路延伸','fan',s=>{
    const p=s.player;
    s.lane(s.at(0,-360),s.at(0,360),73,1);
    s.delay(.63,()=>s.disc(s.orbit(.77),103,1.68));
    s.delay(1.4,()=>s.lane(p,s.orbit(.72),68,2.54));
  }],
  streetCrusher:['沉降路面','沿街道撤出坑心，回身躲开路肩塌陷','slam',s=>{
    const p=s.lead(.33);
    s.jump(p,.53,1.23,141);
    for(const k of both)s.lane(s.at(-216,k*161,p),s.at(216,k*161,p),94,2.39);
    s.lane(s.at(-260,0,p),s.at(260,0,p),68,3.46);
  }],
  runner:['发夹弯','躲开车头，过弯后变向让开刹车点和回程车道','charge',s=>{
    const k=s.side;
    s.rush(s.at(164,89*k),1,1.54,57);
    s.rush(s.at(150,-115*k),2.07,2.39,66);
    // 折弯完成才读取侧移速度。回程先标出刹车点，车身随后抵达。
    s.delay(2.44,()=>{
      const p=s.orbit(.77);
      s.disc(p,96,3.41);
      s.rush(p,3.56,3.95,64);
    });
  }],
  coil:['线圈过载','守住中缝躲开电圈，过载前沿纵向撤出','nova',s=>{
    const p=s.lead(.48);
    for(const k of both){
      const pole=s.at(0,k*128,p);
      s.ring(pole,240,166,1.09);
      s.disc(pole,149,2.26);
    }
    s.lane(s.at(0,-435,p),s.at(0,435,p),69,2.87);
  }],
  sentinel:['巡防剪刀口','躲开斜向封锁，等第二次定位后切回已扫过的路','sweep',s=>{
    for(const k of both)s.lane(s.at(-252,k*297),s.at(205,-k*90),57,1.04);
    s.delay(1.09,live=>{
      const p=s.lead(.42);
      s.lane(s.at(-345,0,p),s.at(345,0,p),88,2.16);
      s.ring(live,257,104,3.22);
    });
  }],
  // 月境
  amethyst:['棱镜三折','沿晶面走出三角，碎裂时避开脚下的晶刺','slam',s=>{
    const p=s.lead(.42),v=[0,1,2].map(i=>s.radial(p,141,2*pi*i/3));
    for(let i=0;i<3;i++)s.lane(v[i],v[(i+1)%3],73,1+i*.44);
    s.delay(1.91,()=>s.disc(s.orbit(.63),110,2.91));
  }],
  orbit:['引力甩尾','躲开掠地卫星，沿切线冲出它的尾迹','charge',s=>{
    const k=s.side,p=s.at(0,k*120);
    s.rush(p,1,1.53,73);
    for(let i=0;i<5;i++)s.disc(s.radial(s.player,120,k*(pi/2-i*.76)),88,1.79+i*.27);
    s.delay(2.11,()=>s.lane(p,s.orbit(.79),74,3.21));
  }],
  luna:['双弦拨月','先跨过弦线，第二根弦会对准你的去路','sweep',s=>{
    const p=s.lead(.28);
    s.lane(s.at(-325,-172,p),s.at(325,172,p),81,1.12);
    s.delay(.96,()=>{
      const q=s.lead(.51);
      s.lane(s.at(-325,172,q),s.at(325,-172,q),86,1.99);
      s.disc(q,151,3.02);
    });
  }],
  eclipse:['逐星噬影','冲向狼王身后，抬爪时避开脚下的影子','charge',s=>{
    const p=s.lead(.49);
    s.lane(s.at(-70,0,s.boss),s.at(88,0,p),76,1.02);
    s.jump(p,1.12,1.82,128);
    s.delay(1.94,()=>{
      s.disc(s.orbit(.64),122,2.97);
      s.ring(p,290,221,2.97);
    });
  }],
  selene:['月海留痕','躲开倾斜的月瀑，两次落月之间穿回月影','nova',s=>{
    const p=s.lead(.4);
    s.lane(s.at(-295,-188,p),s.at(295,188,p),96,1.09);
    s.disc(p,162,1.86);
    s.ring(p,351,158,3.06);
    s.delay(2.85,q=>s.lane(s.at(0,-380,q),s.at(0,380,q),76,3.93));
  }]
};
