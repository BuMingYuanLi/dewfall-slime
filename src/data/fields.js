// 地貌决定功能。持续时间和再触发间隔均以秒计，后者从进场开始。
export const fieldTypes={
  roots:{name:'缚足藤',color:'#93ed90',duration:4,recharge:21,hint:'引地面敌人踩藤',text:'踏入后藤蔓活跃 4 秒，缠住随后进入的地面小怪。每只只定身一次，仍能出招。'},
  mirage:{name:'蜃影沙盘',color:'#ffdc88',duration:3.2,recharge:23,hint:'留影诱敌，侧身绕开',text:'留下 3.2 秒蜃影，引开附近尚未出手的小怪。蜃影不能挡伤害，别站在它身旁。'},
  relay:{name:'电磁闸',color:'#79edff',duration:4,recharge:24,hint:'借闸拦截敌弹',text:'闸门通电 4 秒，拦下穿过地标的小怪飞弹。近战攻击仍会命中。'},
  gravity:{name:'引力井',color:'#d1a7ff',duration:2.4,recharge:22,hint:'聚怪后离开井心',text:'将周围的小怪向井心牵引 2.4 秒。把范围法术留在这里，及时脱身。'},
  current:{name:'跃潮带',color:'#69ffdf',duration:.32,recharge:12,hint:'顺箭头借力滑行',text:'顺箭头移动时短距离加速。可反向刹车或闪避脱离，不能穿墙，也不会获得无敌。'},
  mirror:{name:'霜镜',color:'#b6edff',duration:1.35,recharge:25,hint:'碎镜清弹，打断近敌',text:'踏碎霜镜，消除周围小怪飞弹，打断并冻结附近小怪 1.35 秒。'},
  bellows:{name:'地火风箱',color:'#ffb46c',duration:4,recharge:25,hint:'武器冷却加快 15%',text:'接下来 4 秒武器冷却速度提高 15%，再次触发只刷新时间。'},
  nectar:{name:'蜜露泉',color:'#ffdc82',duration:4,recharge:30,hint:'扩大拾取',text:'恢复 3 点生命，4 秒内经验吸取半径增加 110。墙后的经验仍需绕路拾取。'}
};

export const byLand={
  forest:'roots',marsh:'roots',ember:'roots',desert:'mirage',oasis:'nectar',city:'relay',
  ruins:'relay',moon:'gravity',reef:'current',tidepool:'current',frost:'mirror',rime:'mirror',
  forge:'bellows',slag:'bellows',grove:'nectar'
};
