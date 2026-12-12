export const schools = {
  shot: ['射击','➶','#7beaff'], area: ['范围','◎','#9fe386'],
  chain: ['连锁','ϟ','#e3b2ff'], trap: ['放置','✦','#ffc382'],
  summon: ['召唤','❋','#ffe49b'], fusion: ['融合','✴','#faedb1']
};

export const actives = {
  bolt: { name:'露珠飞弹', school:'shot', text:'自动向最近的敌人发射水弹。', damage:18, cooldown:.66, ultimate:'潮汐穿星', evolved:'多枚穿透水弹，并提高伤害。' },
  ring: { name:'苔光脉冲', school:'area', text:'以自身为中心释放伤害波。', damage:31, cooldown:2.15, ultimate:'林海回响', evolved:'覆盖更大范围并提高伤害。' },
  spark: { name:'萤电回路', school:'chain', text:'电弧在相邻敌人之间跳跃。', damage:18, cooldown:1.49, ultimate:'奔雷织网', evolved:'电弧可以跳跃更多次。' },
  mine: { name:'孢子地雷', school:'trap', text:'沿移动路径留下感应地雷。', damage:34, cooldown:2.15, ultimate:'菌群殉爆', evolved:'扩大每次爆炸的半径。' },
  sprite: { name:'灯芽伙伴', school:'summon', text:'灯芽环绕角色，击中目标时溅射周围敌人。', damage:17, cooldown:.84, ultimate:'双生灯灵', evolved:'额外召唤一只灯灵并提高伤害。' },
  needle: { name:'穿叶弩', school:'shot', text:'向敌群连射两发高速穿透弩针。', damage:18, cooldown:1.10, ultimate:'千叶贯星', evolved:'多射一发，弩针飞得更远并穿透更多敌人。' },
  frost: { name:'霜纹铃', school:'area', text:'在前方敌群中引爆寒霜，使范围内敌人减速。', damage:28, cooldown:2.25, ultimate:'静冬钟鸣', evolved:'扩大冻结范围并延长减速时间。' },
  prism: { name:'棱镜引雷', school:'chain', text:'引导电弧跳跃，在最后一个落点引发爆炸。', damage:19, cooldown:1.90, ultimate:'七棱雷心', evolved:'提高跳跃次数并扩大末端爆炸。' },
  bloom: { name:'赤蕨炮台', school:'trap', text:'放置短时炮台，自动向近处敌人开火。', damage:12, cooldown:4.15, ultimate:'焰蕨堡垒', evolved:'炮台存续更久，每轮最多攻击 3 个不同目标，同一敌人只中一发。' },
  moth: { name:'琥珀巡翼', school:'summon', text:'飞蛾绕身飞行，放出俯冲幻影溅射敌群。', damage:23, cooldown:1.55, ultimate:'双翼琥珀', evolved:'额外召唤一只飞蛾并扩大溅射。' },
  chill: { name:'寒霜环域', school:'area', text:'常驻在史莱姆周围，周期伤害并减速圈内敌人。', damage:9, cooldown:.72, ultimate:'永久冻土', evolved:'冰环更宽，使圈内的敌人减速得更久。' },
  repeater: { name:'苔籽连铳', school:'shot', text:'向正前方的目标打一束散开的苔籽弹。', damage:13, cooldown:1.02, ultimate:'苍苔弹潮', evolved:'额外再发两枚穿透苔籽，并大幅提高穿透次数。' },
  chime: { name:'回音音叉', school:'chain', text:'向离角色较远的敌人延伸电弧，能跨较大间距跳跃。', damage:16, cooldown:1.54, ultimate:'回音共振', evolved:'增加一条起始电弧，每路能跳过更多敌人。' },
  beacon: { name:'萤苔灯台', school:'trap', text:'原地放下灯台，周期伤害并减速灯光范围内的敌人。', damage:10, cooldown:4.45, ultimate:'长明苔庭', evolved:'灯台亮得更久，照射范围更大。' },
  crescent:{name:'月牙回镖',school:'shot',text:'月镖穿过敌群后飞回，回程可再次命中。',damage:17,cooldown:1.22,ultimate:'双月逐影',evolved:'多投一枚月镖，回程伤害增加 50%。'},
  vortex:{name:'卷叶风眼',school:'area',text:'在敌人脚下卷起旋风，将周围小怪拉向中心。',damage:25,cooldown:2.1,ultimate:'森风大涡',evolved:'扩大风眼，牵引更强并减速敌人。'},
  thorn:{name:'荆棘花索',school:'chain',text:'藤蔓串起敌人，标记 3 秒。后续伤害提高 20%。',damage:16,cooldown:1.48,ultimate:'蔷薇血契',evolved:'标记持续 5 秒，后续伤害提高 35%，多跳两次。'},
  spring:{name:'涌泉石',school:'trap',text:'在目标脚下留下泉眼，反复喷涌，消失时强力喷发。',damage:14,cooldown:3.8,ultimate:'深海沸泉',evolved:'扩大喷涌半径，终场喷发造成三倍伤害。'},
  fox:{name:'余焰灵狐',school:'summon',text:'灵狐投出狐火，点燃目标，持续灼烧 3 秒。',damage:16,cooldown:1.35,ultimate:'绯尾流火',evolved:'多一只灵狐，狐火灼烧时波及附近敌人。'},
  owl:{name:'星瞳夜枭',school:'summon',text:'锁定首领或高生命敌人，同一目标每 3 击落下一颗陨星。',damage:13,cooldown:1.10,ultimate:'极夜星巡',evolved:'多一只夜枭，每 2 击落下一颗陨星。'},
  starbow:{name:'星芒长弓',school:'shot',text:'射出高速星箭，贯穿一列目标。',damage:23,cooldown:1.02,ultimate:'破晓齐射',evolved:'额外射出两箭，穿透次数增加。'},
  comet:{name:'熔火彗星',school:'area',text:'近处敌人脚下爆发陨火。',damage:39,cooldown:2.35,ultimate:'双星坠落',evolved:'再轰击另一个目标。'},
  tuning:{name:'雷鸣音叉',school:'chain',text:'连锁雷鸣后，终点折返一道雷击。',damage:15,cooldown:1.64,ultimate:'余音奔雷',evolved:'终点释放范围雷暴。'},
  obelisk:{name:'月光尖塔',school:'trap',text:'在目标处竖起尖塔，周期放出月光脉冲。',damage:17,cooldown:4.1,ultimate:'月海潮生',evolved:'延长持续时间，扩大照射范围。'},
  drake:{name:'绯樱幼龙',school:'summon',text:'幼龙环绕飞行，俯冲激起花瓣。',damage:28,cooldown:1.83,ultimate:'花雨龙群',evolved:'增加一只幼龙和俯冲半径。'},
  petal:{name:'落樱刃',school:'area',text:'以自身为中心掀起两层花刃，近处敌人承受双击。',damage:16,cooldown:1.65,ultimate:'千瓣',evolved:'扩大内圈的双击区域。'},
  shard:{name:'晶簇弹',school:'shot',text:'首枚命中的晶弹向附近两个不同敌人迸出碎片。',damage:21,cooldown:.96,ultimate:'碎镜万华',evolved:'碎片增至四枚，射程更远，威力提升。'},
  gong:{name:'返潮鼓',school:'area',text:'震击身边敌人，0.45 秒后在原地响起回声。',damage:20,cooldown:1.84,ultimate:'潮音不息',evolved:'回声半径扩大，伤害从首击的 65% 提升至 130%。'},
  silk:{name:'霜蚕丝',school:'chain',text:'霜丝连缀敌人，减速 25%，持续 1.6 秒。',damage:16,cooldown:1.4,ultimate:'冰绡千结',evolved:'多跳两次，减速增强至 40%，持续 3 秒。'},
  snare:{name:'雪莲机关',school:'trap',text:'在目标脚下种下雪莲，周期伤害周围敌人。对减速目标增伤 50%。',damage:15,cooldown:3.7,ultimate:'凝露成霜',evolved:'盛开时附加减速，对减速目标改为双倍伤害。'},
  finch:{name:'金翅山雀',school:'summon',text:'优先啄击生命比例最低的敌人，对半血以下目标增伤 50%，击败后羽爆波及周围敌人。',damage:16,cooldown:1.08,ultimate:'拾金雀群',evolved:'多一只山雀，半血以下增伤提升至 100%。'},
  scythe:{name:'暮光弯刀',school:'area',text:'横扫身边敌人，对生命高于 75% 的目标造成双倍伤害。',damage:22,cooldown:1.57,ultimate:'长夜初临',evolved:'扩大刀光，双倍伤害门槛降至 50%。'},
  hail:{name:'碎晶回潮',school:'fusion',branches:['shot','area'],text:'首枚命中的晶弹分裂为四枚碎片，并在落点留下强力回声。',damage:43,cooldown:.98},
  cocoon:{name:'千丝冰茧',school:'fusion',branches:['chain','trap'],text:'以霜丝缠住敌群，在首个目标处种下对减速目标伤害翻倍的雪莲。',damage:40,cooldown:2.55},
  reaper:{name:'归夜金翎',school:'fusion',branches:['area','summon'],text:'刀光先横扫高血量敌人，雀群追击残血目标，击败时引发羽爆。',damage:42,cooldown:1.12},
  supernova:{name:'燃星贯日',school:'fusion',branches:['shot','area'],text:'贯穿星箭命中后引发陨火。',damage:41,cooldown:1.19},
  relay:{name:'天雷信塔',school:'fusion',branches:['trap','chain'],text:'月塔每次脉冲都会向周围传导连锁雷鸣。',damage:37,cooldown:3.65},
  faerie:{name:'花神龙舞',school:'fusion',branches:['summon','area'],text:'龙群俯冲的同时在身旁绽放花刃。',damage:63,cooldown:1.18},
  // 融合的伤害是成品数值，等级仅用于分支的弹数、跳数、召唤数等。
  storm: { name:'雷潮星雨', school:'fusion', branches:['shot','chain'], text:'穿透水弹与连锁电弧同时释放。', damage:48, cooldown:.85 },
  grove: { name:'万芽花冠', school:'fusion', branches:['area','trap'], text:'爆发苔光脉冲，并在身边布置孢子地雷。', damage:148, cooldown:1.45 },
  winter: { name:'霜棱天幕', school:'fusion', branches:['area','chain'], text:'连锁落点各引发小片霜爆，末端范围更大。', damage:74, cooldown:1.47 },
  flock: { name:'炽翼花阵', school:'fusion', branches:['trap','summon'], text:'炮台每轮最多向 3 个不同目标分射火弹，飞蛾环绕角色并俯冲溅射。', damage:40, cooldown:2.84 },
  echo:{name:'弦月回响',school:'fusion',branches:['shot','chain'],text:'掷出四枚回旋月镖，每枚首次回击时引发连锁雷鸣。',damage:39,cooldown:1.13},
  cyclone:{name:'万叶风暴',school:'fusion',branches:['area','shot'],text:'风眼聚拢敌人，七枚穿透苔籽向中心汇射。',damage:54,cooldown:1.25},
  rose:{name:'蔷薇穿心',school:'fusion',branches:['chain','shot'],text:'藤蔓标记敌群使其易伤 35%，再连发五支穿透花箭。',damage:40,cooldown:1.15},
  glacier:{name:'冰川之心',school:'fusion',branches:['area','trap'],text:'保留随身寒霜环，额外在敌群中生成减速冰泉。',damage:31,cooldown:.48},
  sun:{name:'昼焰神龛',school:'fusion',branches:['trap','summon'],text:'灵狐散播溅射狐火，灯台减速敌群，对燃烧目标造成双倍伤害。',damage:29,cooldown:1.12},
  stars:{name:'群星守夜',school:'fusion',branches:['summon'],text:'灯灵与星枭交替环绕，集火强敌。每两击引发大范围流星雨。',damage:42,cooldown:.92}
};

export const passives = {
  focus: { name:'澄澈核心', icon:'◈', text:'每级提高 15% 射击、连锁和放置伤害。', schools:['shot','chain','trap'], damage:.15 },
  soil: { name:'沃土印记', icon:'❖', text:'每级提高 15% 范围、放置和召唤伤害。', schools:['area','trap','summon'], damage:.15 },
  nectar: { name:'灯花蜜', icon:'✿', text:'每级提高 16% 射击、范围和召唤伤害。', schools:['shot','area','summon'], damage:.16 },
  haste: { name:'疾风膜', icon:'»', text:'每级提高 8% 移动速度，缩短 6% 攻击间隔。' },
  reach: { name:'月露触须', icon:'⊙', text:'每级扩大 28% 经验拾取半径。' },
  heart: { name:'生命之露', icon:'♥', text:'每级增加 22 点生命上限，并回复 22 点生命。' },
  bark: { name:'暮皮护层', icon:'▣', text:'每级降低 6% 所受伤害。' },
  still: { name:'凝冰拓片', icon:'❄', text:'每级扩大 8% 所有爆发和溅射的半径，并使寒霜减速延长 0.25 秒。' },
  emberRune: { name:'蕨芯余火', icon:'✶', text:'每级延长 20% 所有放置物的存续时间。',schools:['trap'] },
  tailwind: { name:'逐光羽', icon:'➵', text:'每级增加 10% 的连锁跳跃距离和召唤索敌距离。二级和四级各为射击增加一次穿透。' },
  edge:{name:'共鸣齿轮',icon:'✦',text:'每级提高所有武器伤害 9%，包括融合武器。',damage:.09,universal:true},
  quickstep:{name:'弹跳轻靴',icon:'»',text:'每级缩短 0.13 秒闪避冷却。',universal:true},
  study:{name:'萤火手记',icon:'◈',text:'每级降低 4% 的升级经验需求。',universal:true},
  mend:{name:'回春露瓶',icon:'✿',text:'每级每秒回复 0.55 点生命。',universal:true},
  reserve:{name:'余光护符',icon:'◉',text:'每级延长 0.085 秒受伤后的无敌时间。',universal:true},
  shatter:{name:'碎冰纹章',icon:'❄',text:'对减速中的敌人，每级额外造成 16% 伤害。',universal:true},
  crit:{name:'耀星石',icon:'✧',text:'每级增加 7% 暴击率，暴击造成双倍伤害。',universal:true},
  hunt:{name:'暮猎之爪',icon:'✶',text:'敌人生命低于 40% 时，每级额外造成 24% 伤害。',universal:true},
  rush:{name:'踏风疾行',icon:'»',text:'闪避后 1.5 秒内，每级加快 18% 武器冷却。',universal:true},
  ward:{name:'蜂蜡护盾',icon:'◇',text:'挡下一次伤害后，18 秒重新充能。每级缩短 2 秒。',universal:true},
  cadence:{name:'五瓣共鸣',icon:'✿',text:'对同一目标每命中 5 次，额外造成每级 16 点伤害。',universal:true}
};

export const recipes = [
  {from:['shard','gong'],to:'hail'},
  {from:['silk','snare'],to:'cocoon'},
  {from:['scythe','finch'],to:'reaper'},
  {from:['starbow','comet'],to:'supernova'},
  {from:['tuning','obelisk'],to:'relay'},
  {from:['drake','petal'],to:'faerie'},
  { from:['bolt','spark'], to:'storm' },
  { from:['ring','mine'], to:'grove' },
  { from:['frost','prism'], to:'winter' },
  { from:['bloom','moth'], to:'flock' },
  { from:['crescent','chime'], to:'echo' },
  { from:['vortex','repeater'], to:'cyclone' },
  { from:['thorn','needle'], to:'rose' },
  { from:['spring','chill'], to:'glacier' },
  { from:['fox','beacon'], to:'sun' },
  { from:['owl','sprite'], to:'stars' }
];

export const MAX_LEVEL = 5;
export const ACTIVE_SLOTS = 5;
export const PASSIVE_SLOTS = 5;

