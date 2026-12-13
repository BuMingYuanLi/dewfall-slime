// model 指向已有敌人的原画和动作模板。新首领的两套招式都要有对应的五帧动作。
// 同章使用一套主色和一套点缀色。背饰、入场头像与小怪也使用相同的色调。
export const colors={
  tide:'sepia(.85) hue-rotate(136deg) saturate(1.95)',
  deep:'sepia(.83) hue-rotate(163deg) saturate(1.95)',
  ice:'sepia(.8) hue-rotate(148deg) saturate(1.64) brightness(1.08)',
  polar:'sepia(.83) hue-rotate(179deg) saturate(1.8) brightness(1.08)',
  copper:'sepia(.77) hue-rotate(342deg) saturate(2.15)',
  ember:'sepia(.74) hue-rotate(325deg) saturate(2.28)',
  petal:'sepia(.8) hue-rotate(274deg) saturate(1.94)',
  sprout:'sepia(.8) hue-rotate(59deg) saturate(1.78)'
};

export const frontierBosses={
  // 潮汐礁湾
  reefClaw:{
    model:'duneScorpion',name:'赤潮巨螯',hp:366,speed:49,damage:21,palette:'tide',
    first:'浪尖飞刺',second:'急潮破阵',color:'#42e7d6',crest:['claw','wave'],
    base:'fan rush',awakened:'trample spiral fan',minion:'reefCrab'
  },
  reefRay:{
    model:'mirageKing',name:'逐浪飞鳐',hp:345,speed:55,damage:19,palette:'deep',
    first:'飞沫成群',second:'海镜交锋',color:'#74e6ff',crest:['wing','spring'],
    base:'fan summon',awakened:'twin trample laser',minion:'reefJelly'
  },
  reefOracle:{
    model:'sandOracle',name:'听潮祭司',hp:382,speed:43,damage:22,palette:'tide',
    first:'引潮月弧',second:'回流水阵',color:'#77b9ff',crest:['spring','moon'],
    base:'laser summon',awakened:'fan spiral laser',minion:'reefCrab'
  },
  reefSpire:{
    model:'sphinx',body:{size:113,pattern:'fan'},tracks:{fan:'laser'},name:'深礁潮狮',hp:425,speed:40,damage:22,palette:'tide',
    first:'破浪逐潮',second:'双潮合流',color:'#70efe5',crest:['spring','wave'],
    base:'laser trample',awakened:'twin fan laser',minion:'reefGuard'
  },
  reefQueen:{
    model:'selene',name:'沧海潮后',hp:940,speed:43,damage:29,palette:'deep',
    first:'潮起深渊',second:'满月回澜',color:'#66f8eb',crest:['wave','eclipse'],
    base:'spiral doubleLeap summon',awakened:'laser twin summon doubleLeap',minion:'reefJelly'
  },

  // 霜镜冰原
  frostGiant:{
    model:'amethyst',name:'冰脊巨像',hp:466,speed:36,damage:24,palette:'ice',
    first:'冻土裂隙',second:'冰山崩落',color:'#8be3ff',crest:['crack','ice'],
    base:'quake summon',awakened:'doubleLeap leap quake',minion:'frostRock'
  },
  frostWolf:{
    model:'eclipse',name:'霜鬃狼王',hp:429,speed:55,damage:23,palette:'polar',
    first:'踏雪寻踪',second:'逐影扑杀',color:'#a4cfff',crest:['claw','ice'],
    base:'rush summon',awakened:'leap trample doubleLeap',minion:'frostHound'
  },
  frostMoth:{
    model:'luna',name:'雪绒蛾后',hp:369,speed:53,damage:20,palette:'ice',
    first:'白霜结茧',second:'冰翼折光',color:'#d4b8ff',crest:['wing','gem'],
    base:'summon spiral',awakened:'twin spiral summon',minion:'frostWisp'
  },
  frostEye:{
    model:'dusk',body:{size:112,pattern:'fan',float:true},tracks:{twin:'laser'},name:'极夜晶蝶',hp:370,speed:50,damage:21,palette:'polar',
    first:'雪涡振翅',second:'极光散射',color:'#7cf4ff',crest:['ice','gem'],
    base:'spiral laser',awakened:'fan twin summon',minion:'frostWisp'
  },
  frostKing:{
    model:'sphinx',name:'永冻狮王',hp:967,speed:42,damage:29,palette:'ice',
    first:'冰河断层',second:'极夜雪崩',color:'#99ddff',crest:['ice','dawn'],
    base:'quake laser summon',awakened:'trample twin quake spiral',minion:'frostRock'
  },

  // 熔心锻场
  forgeHammer:{
    model:'streetCrusher',name:'铸铁重锤',hp:453,speed:35,damage:25,palette:'copper',
    first:'落锤冲压',second:'链火回旋',color:'#ffad6e',crest:['gear','flame'],
    base:'leap rush',awakened:'flail doubleLeap rush',minion:'forgeGolem'
  },
  forgeCart:{
    model:'runner',name:'赤钢矿车',hp:405,speed:51,damage:22,palette:'ember',
    first:'熔轨穿行',second:'脱轨暴走',color:'#ff8d70',crest:['fire','crack'],
    base:'laser rush',awakened:'fan trample laser',minion:'forgeDrone'
  },
  forgeCoil:{
    model:'coil',name:'赤弧线圈',hp:397,speed:40,damage:21,palette:'ember',
    first:'电炉聚能',second:'弧光过载',color:'#ffcd65',crest:['bolt','fire'],
    base:'summon laser',awakened:'spiral twin laser',minion:'forgeSpark'
  },
  forgeWarden:{
    model:'sunWarden',name:'守炉督工',hp:458,speed:37,damage:24,palette:'copper',
    first:'炉渣迸裂',second:'焚铁连锻',color:'#ff9754',crest:['dawn','flame'],
    base:'nova quake',awakened:'leap laser doubleLeap',minion:'forgeGolem'
  },
  forgeCore:{
    model:'sentinel',name:'熔心巨炉',hp:993,speed:40,damage:30,palette:'ember',
    first:'熔流切割',second:'红莲超压',color:'#ff7565',crest:['flame','beam'],
    base:'laser quake fan',awakened:'trample twin summon fan',minion:'forgeSpark'
  },

  // 回春花谷
  groveCap:{
    model:'scarlet',name:'花冠伞王',hp:380,speed:44,damage:21,palette:'petal',
    first:'花粉飞散',second:'千蕊绽放',color:'#ffa5cc',crest:['spore','petals'],
    base:'nova leap',awakened:'summon spiral nova',minion:'groveBud'
  },
  groveStag:{
    model:'bramble',name:'翠枝角兽',hp:419,speed:50,damage:23,palette:'sprout',
    first:'跃涧扬花',second:'穿林追猎',color:'#d8eb68',crest:['briar','leaf'],
    base:'leap fan',awakened:'rush trample leap',minion:'groveBud'
  },
  groveWing:{
    model:'dusk',name:'流芳蝶主',hp:355,speed:57,damage:19,palette:'petal',
    first:'落英旋舞',second:'引蝶寻香',color:'#ff8fd0',crest:['petals','wing'],
    base:'fan spiral',awakened:'summon laser fan',minion:'groveFae'
  },
  groveOak:{
    model:'hollow',name:'盘根古卫',hp:482,speed:36,damage:25,palette:'sprout',
    first:'根脉破土',second:'千枝垂落',color:'#9bee89',crest:['vine','crack'],
    base:'quake rush',awakened:'leap doubleLeap quake',minion:'groveBark'
  },
  groveHeart:{
    model:'ancient',name:'万花灵心',hp:1010,speed:41,damage:30,palette:'petal',
    first:'繁花轮舞',second:'春回万木',color:'#ffafcf',crest:['petals','vine'],
    base:'spiral quake summon',awakened:'doubleLeap twin spiral quake',minion:'groveFae'
  }
};

// 移动、蓄力与命中共用原动作骨架，覆盖各地貌敌人的出招距离、速度和节奏。
export const frontierMobs={
  reefCrab:{model:'scorpion',name:'浪甲螯',hp:33,speed:66,damage:11,palette:'tide',move:{range:74,lunge:33,tell:.39}},
  reefJelly:{model:'moonJelly',name:'荧潮水母',hp:27,speed:69,damage:10,palette:'deep',move:{range:170,speed:209,color:'#73e9ff'}},
  reefGuard:{model:'sandstone',name:'珊瑚岩卫',hp:78,speed:37,damage:17,palette:'tide',move:{radius:55,tell:.68}},
  frostHound:{model:'scorpion',name:'冰原猎蝎',hp:34,speed:72,damage:11,palette:'ice',move:{lunge:40,tell:.42,cooldown:1.62}},
  frostWisp:{model:'wisp',name:'雾凇灵',hp:25,speed:80,damage:10,palette:'polar',move:{range:184,speed:231,color:'#aadfff'}},
  frostRock:{model:'moonRock',name:'浮冰岩偶',hp:85,speed:34,damage:18,palette:'ice',move:{radius:58,tell:.7}},
  forgeDrone:{model:'drone',name:'鼓风哨机',hp:32,speed:64,damage:10,palette:'copper',move:{range:163,speed:223,color:'#ffa75b',cooldown:2.55}},
  forgeSpark:{model:'static',name:'电弧火种',hp:26,speed:82,damage:11,palette:'ember',move:{radius:55,tell:.52,cooldown:2.14}},
  forgeGolem:{model:'wreck',name:'熔铁傀儡',hp:84,speed:40,damage:17,palette:'copper',move:{lunge:31,tell:.55,radius:48}},
  groveBud:{model:'mushroom',name:'含苞菇',hp:35,speed:68,damage:11,palette:'petal',move:{range:60,tell:.37,lunge:32}},
  groveFae:{model:'mirage',name:'花雾精',hp:26,speed:84,damage:10,palette:'petal',move:{range:174,speed:216,color:'#ff9fd5',art:'fxWater'}},
  groveBark:{model:'golem',name:'青藤木卫',hp:86,speed:39,damage:18,palette:'sprout',move:{radius:51,tell:.61,lunge:14}}
};
