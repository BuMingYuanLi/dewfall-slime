import {frontierBosses,frontierMobs,colors} from './frontier-enemies.js';

export const enemies = {
  moonJelly:{name:'浮游月灵',art:'moonJelly',hp:39,speed:62,size:48,damage:12,xp:3,float:true},
  moonEye:{name:'巡轨星眼',art:'moonEye',hp:26,speed:49,size:40,damage:10,xp:4,float:true},
  moonRock:{name:'月壤傀儡',art:'moonRock',hp:87,speed:34,size:63,damage:18,xp:7},
  amethyst:{name:'晶脉巨像',art:'amethyst',hp:475,speed:37,size:126,damage:25,pattern:'slam'},
  orbit:{name:'轨道炮手',art:'orbit',hp:410,speed:43,size:113,damage:20,pattern:'fan'},
  luna:{name:'蓝月蛾后',art:'luna',hp:366,speed:56,size:119,damage:19,pattern:'nova',float:true},
  eclipse:{name:'蚀夜狼',art:'eclipse',hp:442,speed:55,size:123,damage:23,pattern:'charge'},
  selene:{name:'月海执政官',art:'selene',hp:970,speed:45,size:149,damage:29,pattern:'cycle'},
  mushroom:{ name:'绯伞菇', art:'mushroom', hp:28, speed:59, size:49, damage:10, xp:3 },
  wisp:{ name:'暮光幽灵', art:'wisp', hp:20, speed:84, size:41, damage:9, xp:4, float:true },
  golem:{ name:'苔背石像', art:'golem', hp:68, speed:39, size:62, damage:16, xp:7 },
  scarlet:{ name:'绯伞王', art:'scarlet', hp:320, speed:40, size:104, damage:20, pattern:'nova' },
  hollow:{ name:'空心古卫', art:'hollow', hp:375, speed:32, size:116, damage:24, pattern:'slam' },
  dusk:{ name:'暮翅领主', art:'dusk', hp:285, speed:50, size:112, damage:18, pattern:'fan', float:true },
  bramble:{ name:'荆苔兽', art:'bramble', hp:340, speed:46, size:112, damage:22, pattern:'charge' },
  ancient:{ name:'长夜树心', art:'ancient', hp:770, speed:36, size:146, damage:28, pattern:'cycle' },
  scorpion:{ name:'铜尾沙蝎', art:'scorpion', hp:30, speed:70, size:47, damage:10, xp:3 },
  mirage:{ name:'蜃雾妖', art:'mirage', hp:23, speed:80, size:42, damage:9, xp:4, float:true },
  sandstone:{ name:'风蚀傀儡', art:'sandstoneGuard', hp:72, speed:38, size:62, damage:16, xp:7 },
  duneScorpion:{ name:'铜钳蝎王', art:'duneScorpion', hp:325, speed:48, size:110, damage:21, pattern:'charge' },
  sunWarden:{ name:'黄沙守卫', art:'sunWarden', hp:391, speed:34, size:119, damage:24, pattern:'slam' },
  mirageKing:{ name:'蜃海之翼', art:'mirageKing', hp:295, speed:53, size:118, damage:18, pattern:'fan', float:true },
  sandOracle:{ name:'铜砂祭司', art:'sandOracle', hp:340, speed:42, size:104, damage:21, pattern:'nova' },
  sphinx:{ name:'日蚀狮身像', art:'sphinx', hp:805, speed:39, size:149, damage:29, pattern:'cycle' },
  drone:{ name:'巡逻哨机', art:'drone', hp:29, speed:67, size:48, damage:10, xp:3 },
  static:{ name:'残响信号', art:'staticRelay', hp:22, speed:82, size:43, damage:9, xp:4 },
  wreck:{ name:'工务机骸', art:'sweeper', hp:73, speed:40, size:64, damage:16, xp:7 },
  overseer:{ name:'监察飞眼', art:'overseer', hp:323, speed:51, size:112, damage:18, pattern:'fan', float:true },
  streetCrusher:{ name:'街垒清除者', art:'streetCrusher', hp:392, speed:33, size:119, damage:24, pattern:'slam' },
  runner:{ name:'巡缉履带机', art:'runner', hp:350, speed:48, size:112, damage:22, pattern:'charge' },
  coil:{ name:'失控电塔', art:'coil', hp:335, speed:39, size:106, damage:20, pattern:'nova' },
  sentinel:{ name:'零号城市中枢', art:'sentinel', hp:830, speed:38, size:146, damage:29, pattern:'cycle' }
};

// 更换画稿时可单独锁定原有尺寸、悬浮与战斗类型，避免改变碰撞和出招间隔。
for(const [id,{model,body,name,hp,speed,damage,palette}] of Object.entries(frontierBosses)){
  enemies[id]={...(body||enemies[model]),art:model,name,hp,speed,damage,tint:colors[palette]};
}
for(const [id,{model,name,hp,speed,damage}] of Object.entries(frontierMobs)){
  enemies[id]={...enemies[model],model,name,hp,speed,damage};
}

// 先合并借用外形的单位，再做统一调整，避免继承时二次放大。
for(const enemy of Object.values(enemies)){
  enemy.hp=Math.round(enemy.hp*(enemy.pattern?1.03:1.04));
  enemy.speed=Math.ceil(enemy.speed*1.025);
  enemy.damage=+(enemy.damage*1.04).toFixed(2);
}

export const biomes = {
  reef:{name:'潮汐礁湾',base:'#104653',density:[3,6],props:['coral','coral','fern','stone','fern']},
  tidepool:{name:'珊瑚浅滩',base:'#2d746e',density:[2,4],props:['coral','stone','fern','fern']},
  frost:{name:'霜镜冰原',base:'#315172',density:[2,4],props:['iceShard','iceShard','moonStone','crystal']},
  rime:{name:'雾凇冰脊',base:'#567d98',density:[2,4],props:['iceShard','iceShard','crystal','stone']},
  forge:{name:'熔心锻场',base:'#48262a',density:[2,4],props:['kiln','kiln','rubble','barricade']},
  slag:{name:'炉渣矿坡',base:'#38202a',density:[2,4],props:['rubble','rubble','kiln','stone']},
  grove:{name:'回春花谷',base:'#304e3b',density:[3,6],props:['lotus','lotus','pine','mushrooms','fern']},
  moon:{name:'静海盆地',base:'#32374b',density:[2,4],props:['lander','crystal','moonStone','moonStone']},
  forest:{ name:'回声森林', base:'#182d24', shades:['#1f3527','#22382a','#263b2a','#172c23'], density:[3,6], props:['pine','fern','fern','stone','mushrooms','mushrooms'] },
  marsh:{ name:'雾沼边缘', base:'#162d30', shades:['#1b3534','#213e3e','#1c353c','#162b31'], density:[2,5], props:['stone','fern','fern','pine'] },
  ember:{ name:'余烬林隙', base:'#322c26', shades:['#392c25','#3d3228','#352e26','#282923'], density:[2,5], props:['mushrooms','stone','pine','mushrooms'] },
  desert:{ name:'赤沙荒原', base:'#6b4c31', shades:['#9b7044','#805632','#745134','#6f4e32'], density:[3,6], ground:'sand', props:['sandstone','cactus','cactus','sandstone'] },
  oasis:{ name:'枯泉谷', base:'#575138', shades:['#736140','#776747','#666446','#4d4e33'], density:[3,6], ground:'sand', props:['cactus','stone','fern','sandstone'] },
  city:{ name:'沉寂之城', base:'#34373b', shades:['#484d4c','#3d4147','#3b3d3e','#2f383e'], ground:'street',
    structures:['tower','apartment','spire','monolith','crown'], props:['rubble','shelter','barricade'] },
  ruins:{ name:'断墙街区', base:'#42413e', shades:['#4d4f4a','#52544a','#474447','#4b4941'], ground:'street',
    structures:['tower','apartment','monolith'], props:['rubble','stone','barricade'] }
};

const waves=[
  { at:0, interval:1.30, counts:[1,2], weights:[9,1,0], hp:1, speed:1, cap:28 },
  { at:40, interval:1.13, counts:[1,3], weights:[6,3,1], hp:1.18, speed:1.04, cap:37 },
  { at:87, interval:1.01, counts:[2,3], weights:[4,4,2], hp:1.40, speed:1.08, cap:48 },
  { at:137, interval:.90, counts:[2,4], weights:[4,3,3], hp:1.70, speed:1.12, cap:57 },
  { at:190, interval:.81, counts:[2,4], weights:[3,4,3], hp:2.02, speed:1.16, cap:66 }
];
const phases=names=>waves.map((wave,i)=>({...wave,name:names[i]}));
// 首领警报最早时刻（秒），拾取上一只的宝箱后还要留出休整时间。
const bossTimes=[80,150,225,305,390];

export const stages = {
  forest:{
    chapter:'第一章', name:'回声森林', english:'ECHO WOODS', cover:'atlas-forest.webp',
    subtitle:'雾沼拖慢脚步，深林中藏有失落遗迹。',
    regions:['forest','marsh','ember'], foreign:[], bosses:['scarlet','hollow','dusk','bramble'], finalBoss:'ancient',
    mobs:['mushroom','wisp','golem'],
    phases:phases(['林缘','菌径','暮雾','古木环','树心之夜']), bossTimes,
    event:{ kind:'rain', name:'林间暴雨', warning:'雷声从远处传来。', description:'雨幕遮住外围视野，留意近处来袭的怪物。', first:[11,20], duration:[13,19], repeat:[38,63] }
  },
  desert:{
    chapter:'第二章', name:'赤沙荒原', english:'RUST DUNES', cover:'atlas-desert.webp',
    subtitle:'风暴会把你吹偏，寻找埋入沙海的金字塔。',
    regions:['desert','oasis'], foreign:[], bosses:['duneScorpion','sunWarden','mirageKing','sandOracle'], finalBoss:'sphinx',
    mobs:['scorpion','mirage','sandstone'],
    phases:phases(['沙脊','风蚀谷','流沙径','沉砂祭坛','日蚀']), bossTimes,
    event:{ kind:'sand', name:'沙尘暴', warning:'地平线卷起了黄沙。', description:'逆风移动抵消偏移，闪避可短暂摆脱风力。', first:[12,21], duration:[14,19], repeat:[39,59] }
  },
  city:{
    chapter:'第三章', name:'沉寂之城', english:'THE SILENT CITY', cover:'atlas-city.webp',
    subtitle:'废弃高楼挡住去路，沿街道与楼间巷道绕行。',
    regions:['city','ruins'], foreign:[], bosses:['overseer','streetCrusher','runner','coil'], finalBoss:'sentinel',
    mobs:['drone','static','wreck'],
    phases:phases(['外环街','立交下层','失电街区','市政广场','中枢区']), bossTimes,
    event:{ kind:'patrol', name:'巡逻警报', warning:'旧路灯发出断续的红光。', description:'一队巡逻哨机正在街口集结。', first:[14,24], duration:[8,12], repeat:[45,62] }
  },
  moon:{
    chapter:'第四章',name:'月球',english:'MARE LUNAE',cover:'atlas-moon.webp',
    subtitle:'月海晶簇之间，陨石雨会追踪你的足迹。',
    regions:['moon'],foreign:[],bosses:['amethyst','orbit','luna','eclipse'],finalBoss:'selene',
    mobs:['moonRock','moonEye','moonJelly'],
    // 着陆区重甲傀儡占三成，第二波四成；进入首领战后恢复常规波次。
    phases:phases(['着陆点','静海盆地','月背','晶脉裂谷','月神殿']).map((v,i)=>i<2?{...v,weights:i?[4,3,3]:[3,2,5]}:v),bossTimes,
    event:{kind:'meteor',name:'月海陨雨',warning:'陨石即将坠落。',description:'观察落点，离开紫色星标。',first:[20,32],duration:[10,14],repeat:[48,72]}
  },
  reef:{
    chapter:'第五章',name:'潮汐礁湾',english:'TIDE REACH',cover:'atlas-reef.svg',music:'moon',
    subtitle:'涨潮时相邻水道流向相反，借潮甩开追兵。',
    regions:['reef','tidepool'],foreign:[],bosses:['reefClaw','reefRay','reefOracle','reefSpire'],finalBoss:'reefQueen',
    mobs:['reefCrab','reefJelly','reefGuard'],
    phases:phases(['浅礁','落帆港','珊瑚长堤','漩流眼','海底王庭']),bossTimes,
    event:{kind:'tide',name:'双向潮',warning:'水位上涨，留意水道箭头。',description:'潮流会带动你和地面敌人。换道即可反向，闪避可脱离水流。',first:[12,18],duration:[16,20],repeat:[32,44]}
  },
  frost:{
    chapter:'第六章',name:'霜镜冰原',english:'MIRROR ICE',cover:'atlas-frost.svg',music:'moon',
    subtitle:'冰面加速但难刹车，闪避急转并留下减速冰痕。',
    regions:['frost','rime'],foreign:[],bosses:['frostGiant','frostWolf','frostMoth','frostEye'],finalBoss:'frostKing',
    mobs:['frostHound','frostWisp','frostRock'],
    phases:phases(['白桦隘口','镜湖','浮冰群','极光冰脊','长冬王座']),bossTimes,
    event:{kind:'glide',name:'镜湖封冻',warning:'霜雾凝成了光滑的冰面。',description:'滑行速度提高 32%。闪避可急转，起点的冰痕使敌人减速 60%。',first:[14,20],duration:[15,19],repeat:[34,48]}
  },
  forge:{
    chapter:'第七章',name:'熔心锻场',english:'EMBER FORGE',cover:'atlas-forge.svg',music:'city',
    subtitle:'将敌人引入炉口，趁喷发前冲出火圈。',
    regions:['forge','slag'],foreign:[],bosses:['forgeHammer','forgeCart','forgeCoil','forgeWarden'],finalBoss:'forgeCore',
    mobs:['forgeDrone','forgeSpark','forgeGolem'],
    phases:phases(['运矿道','风箱间','浇铸台','焦铁长桥','炉心']),bossTimes,
    event:{kind:'vent',name:'地炉喷发',warning:'脚下的地炉即将泄压。',description:'火圈收拢时喷发，造成 15 点伤害，圈内小怪损失 65% 最大生命。',first:[16,22],duration:[14,18],repeat:[36,50]}
  },
  grove:{
    chapter:'第八章',name:'回春花谷',english:'BLOOM VALE',cover:'atlas-grove.svg',music:'forest',
    subtitle:'循着花光收集三朵春蕊，回复生命并获得疾风。',
    regions:['grove','forest','marsh'],foreign:[],bosses:['groveCap','groveStag','groveWing','groveOak'],finalBoss:'groveHeart',
    mobs:['groveBud','groveFae','groveBark'],
    phases:phases(['芽圃','蔷薇篱','蝶径','繁花阶','春之源']),bossTimes,
    event:{kind:'bloom',name:'春蕊盛放',warning:'三朵春蕊即将在身旁绽放。',description:'每朵回复 4 点生命并给予 3 点经验。集齐三朵刷新闪避，获得 8 秒疾风。',first:[14,19],duration:[12,15],repeat:[43,55]}
  }
};

export { upgrades } from './talents.js';
