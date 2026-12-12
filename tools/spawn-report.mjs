// 运行 node tools/spawn-report.mjs，统计实际生成结果，包含混合地貌、排斥与秘室替换。
import {makeChunk} from '../src/engine/terrain.js';
import {stages} from '../src/data/stages.js';
import {encounter} from '../src/engine/expeditions.js';
import {vehicles,wildObstacles} from '../src/data/wrecks.js';
import {houseStyles,treeStyles} from '../src/data/scenery.js';
import assert from 'node:assert/strict';
const all={},totals={};
for(const [id,stage] of Object.entries(stages)){
  const counts=all[id]={};
  const add=k=>{counts[k]=(counts[k]||0)+1;totals[k]=(totals[k]||0)+1;};
  for(let i=0;i<10;i++)for(let y=-50;y<50;y++)for(let x=1;x<=100;x++){
    const c=makeChunk(728381+i*390571,x,y,stage);
    const high=c.props.filter(p=>p.rise>1);
    add('区块');
    if(c.feature){add('互动地形');add('地形·'+c.feature.kind);}
    if(c.room||high.length)add('旅舍、秘室或高楼');
    if(c.room){
      add('全部可进入建筑');
      if(c.room.encounter===undefined)add(c.room.type);
      else{
        assert(houseStyles[c.biome].includes(c.room.type));
        add('旅舍');add(c.room.type);
        for(const endless of [false,true])add((endless?'无尽·':'挑战·')+encounter({endless},c.room));
      }
    }
    if(high.length){add('高楼');add(high.length===1?'单栋':'多栋');for(const p of high)add(p.type);}
    if(c.item){add('普通补给箱');add(c.item.drop);}
    if(c.props.some(p=>vehicles[p.type]))add('报废车');
    if(c.props.some(p=>wildObstacles[p.type]))add('大型地貌');
    const trees=c.props.filter(p=>p.type==='pine');
    if(trees.length)add('森林树木');
    for(const p of trees){assert(treeStyles.includes(p.skin));add(p.skin);}
  }
}
all['八图等权']=totals;
for(const style of [...new Set(Object.values(houseStyles).flat()),...treeStyles])assert(totals[style]>0);
const names={
  pine:'松树',willow:'垂柳',maple:'枫树',oak:'橡树',jacaranda:'蓝花楹',bomb:'炸弹箱',magnet:'磁铁箱',
  lodgeReefKelp:'海藻屋',lodgeReefNautilus:'鹦鹉螺屋',lodgeReefShell:'贝壳屋',
  lodgeFrostSpire:'冰尖塔',lodgeFrostGable:'雪檐小屋',lodgeFrostDome:'圆顶雪屋',
  lodgeForgeHearth:'炉火工坊',lodgeForgeCupola:'圆顶锻坊',lodgeForgeAnvil:'铁砧工坊',
  temple:'遗迹',pyramid:'金字塔',lodgeForest:'苔顶木屋',lodgeForestOak:'树洞屋',lodgeForestCap:'蘑菇屋',
  lodgeDesert:'穹顶驿站',lodgeDesertTent:'商队帐篷',lodgeDesertGate:'圣甲虫石殿',
  lodgeCity:'旧商铺',lodgeCityDepot:'红砖车库',lodgeCityBank:'旧银行',
  lodgeMoon:'观测站',lodgeMoonBase:'科研舱',lodgeMoonSpire:'晶簇尖殿',
  tower:'高楼·tower',apartment:'高楼·apartment',monolith:'高楼·monolith',spire:'高楼·spire',crown:'高楼·crown'
};
const events={roots:'缚足藤',mirage:'蜃影沙盘',relay:'电磁闸',gravity:'引力井',
  current:'跃潮带',mirror:'霜镜',bellows:'地火风箱',nectar:'蜜露泉',relic:'技能秘藏',spring:'月露泉',cache:'旅人储藏室',wind:'风精灵',travel:'异域星门',palace:'星宫试炼'};
const labels=['类别','森林','沙漠','城市','月球','礁湾','冰原','锻场','花谷','八图等权'];
const percent=(a,b)=>((a||0)*100/b).toFixed(3)+'%';
console.log(labels.join(','));
for(const k of Object.keys(totals)){
  const key=names[k]||k.replace(/·(\w+)$/,(_,id)=>'·'+events[id]);
  console.log([key,...Object.values(all).map(row=>k==='区块'?row[k]:percent(row[k],row['区块']))].join(','));
}
