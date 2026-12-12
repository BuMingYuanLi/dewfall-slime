// 大型障碍共享候选位置和间距。每项为显示宽度、碰撞深度与宽度之比。
export const vehicles={
  wreckRed:[112,.29],wreckPickup:[134,.28],wreckTaxi:[124,.29],wreckVan:[135,.33],
  wreckRover:[120,.34],wreckBuggy:[111,.33]
};
export const wildObstacles={
  fallenLog:[120,.31],mangroveRoot:[120,.31],charredLog:[120,.31],sunRuin:[131,.31],
  reefArch:[121,.32],glacierBlock:[120,.34],slagHeap:[135,.31],flowerBough:[120,.31]
};
export const largeObstacles={...vehicles,...wildObstacles};
const urban=['wreckRed','wreckPickup','wreckTaxi','wreckVan'];
const reef=['reefArch'],frost=['glacierBlock'],forge=['slagHeap'];
export const obstaclePools={
  city:urban,ruins:urban,moon:['wreckRover','wreckBuggy'],
  forest:['fallenLog'],marsh:['mangroveRoot'],ember:['charredLog'],
  desert:['sunRuin'],oasis:['sunRuin'],grove:['flowerBough'],
  reef,tidepool:reef,frost,rime:frost,forge,slag:forge
};
// 预载器只需要车辆图片，其余障碍由低模投影器生成。
export const wreckPools=Object.fromEntries(Object.entries(obstaclePools)
  .map(([id,pool])=>[id,pool.filter(type=>vehicles[type])]));
export const wreckChance={urban:.24,wild:.035};
export const wreckSpacing=540;
