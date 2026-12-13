import {whirlTalent} from './whirl.js';
import {giftsFor} from './hero-gifts.js';
export const heroes={
  blue:{name:'露滴',art:'slime',color:'#8bdcff',nameTrait:'浪返',trait:'每第三次闪避掀起一道水浪，对周围敌人造成 24 点伤害。',weapon:'bolt'},
  ruby:{name:'绯焰',art:'slimeRuby',color:'#ff967e',nameTrait:'背水战意',trait:'生命上限减少 25，损失生命的比例越高，武器增伤越高，最高 75%。',weapon:'comet'},
  gale:{name:'疾羽',art:'slimeGale',color:'#74ffe7',nameTrait:'逆风滑行',trait:'免疫泥沼和风暴推力，移动施法快 24%，静止时慢 20%。',weapon:'starbow'},
  moon:{name:'弦月',art:'slimeMoon',color:'#b6a5ff',nameTrait:'孤星契约',trait:'仅持一件武器时伤害翻倍，每多一件减少 30 个百分点，最低 80%。',weapon:'obelisk'},
  blossom:{name:'花酪',art:'slimeBloom',color:'#ffb4d7',nameTrait:'共生花园',trait:'召唤和放置伤害提高 40%，其他武器伤害降低 15%。每击败一个首领恢复 20 点生命。',weapon:'drake'},
  moss:{name:'苔芽',art:'slimeMoss',color:'#b4e492',nameTrait:'苔芽再生',trait:'每击败 12 个普通敌人，恢复 4 点生命，不超过生命上限。',weapon:'ring'},
  amber:{name:'琥灯',art:'slimeAmber',color:'#ffc975',nameTrait:'宝匣共鸣',trait:'全图磁铁多持续 2 秒。全图炸弹多削去首领 10% 最大生命。',weapon:'moth'},
  lilac:{name:'暮绒',art:'slimeLilac',color:'#ddbeff',nameTrait:'暮雾回身',trait:'受伤时释出雾团，让附近敌人减速 35%，持续 2 秒。',weapon:'prism'},
  ice:{name:'霜泡',art:'slimeIce',color:'#bff4ee',nameTrait:'霜裂',trait:'每位首领首次受到你的伤害时，受到基础值为 45 的法术伤害。',weapon:'frost'},
  pearl:{name:'珠汐',art:'slimePearl',color:'#92fff0',nameTrait:'拾潮',trait:'闪避后的 1 秒内，经验吸取半径增加 168，不会隔墙吸取。',weapon:'gong'},
  quartz:{name:'晶栗',art:'slimeQuartz',color:'#ffb09c',nameTrait:'晶壳',trait:'静止 1.5 秒凝成晶壳，下一次受伤减半。移动时保留已凝成的晶壳。',weapon:'snare'},
  zest:{name:'闪柠',art:'slimeZest',color:'#e1ff73',nameTrait:'蓄电',trait:'每次闪避后，武器冷却速度提高 40%，持续 0.9 秒。再次闪避刷新时间。',weapon:'scythe'},
  ink:{name:'墨团',art:'slimeInk',color:'#acbaff',nameTrait:'远墨',trait:'武器命中时，若目标与你相距至少 180，伤害提高 25%，飘字变为淡紫色。',weapon:'shard'},
  yuzu:{signature:whirlTalent,name:'魔王兔',art:'slime',color:'#ffcf76',nameTrait:'斜月剑舞',trait:'王权持续 15 秒，1.5 倍真伤，冷却 45 秒。王权中自动选牌。',weapon:'citrus'}
};
for(const [id,h] of Object.entries(heroes))h.talents=giftsFor(id);
export const DEFAULT_HERO='blue';
