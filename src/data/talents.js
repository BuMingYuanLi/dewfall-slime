import {url} from './art.js';
// 存档键与图标同名，面板和战斗共用同一份成长数值。
export const paths={battle:'战斗',life:'生存',journey:'探索'};
const item=(path,name,stat,step,cost,unit='%',max=5)=>({path,name,stat,step,cost,unit,max});
export const upgrades={
 power:item('battle','蓄能之核','武器伤害',8,25),
 tempo:item('battle','时砂回响','武器冷却速度',3,28),
 bane:item('battle','破冠之焰','对首领的武器伤害',4,22),
 dash:item('battle','疾风回转','闪避冷却',-.08,16,' 秒'),
 vitality:item('life','露滴护体','生命上限',15,20,''),
 pace:item('life','滑行练习','移动速度',6,20),
 armor:item('life','翡翠甲壳','受到的伤害',-3,25),
 heal:item('life','新芽甘露','升级时额外回复生命',3,14,''),
 magnet:item('journey','引露磁石','经验拾取半径',12,12),
 wisdom:item('journey','星辉结晶','升级所需经验',-3,24),
 harvest:item('journey','丰收祝福','结算林种',8,18),
 fate:item('journey','命运书签','每局换牌次数',1,35,' 次',3)
};
export function bonuses(skills){
 return Object.fromEntries(Object.entries(upgrades).map(([id,u])=>[id,(skills[id]||0)*u.step/(u.unit==='%'?100:1)]));
}
export function buyTalent(save,id){
 if(!Object.hasOwn(upgrades,id))return false;
 const u=upgrades[id],rank=save.skills[id]||0,cost=u.cost*(rank+1);
 if(rank>=u.max||save.seeds<cost)return false;
 save.seeds-=cost;save.skills[id]=rank+1;
 return true;
}
export const talentIcon=id=>url('ui/talents/'+id+'.png');
