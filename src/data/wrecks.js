// 全部横向侧视。显示宽度和碰撞深度分别以世界单位和车宽比例计。
export const vehicles={
  wreckRed:[112,.29],wreckPickup:[134,.28],wreckTaxi:[124,.29],wreckVan:[135,.33],
  wreckIvy:[120,.31],wreckJeep:[131,.31],wreckRover:[120,.34],wreckBuggy:[111,.33]
};
const urban=['wreckRed','wreckPickup','wreckTaxi','wreckVan'];
export const wreckPools={
  reef:['wreckJeep','wreckBuggy'],frost:['wreckRover'],forge:['wreckPickup','wreckVan'],grove:['wreckIvy'],
  city:urban,ruins:urban,
  forest:['wreckIvy'],marsh:['wreckIvy'],ember:['wreckIvy'],
  desert:['wreckJeep'],oasis:['wreckJeep'],moon:['wreckRover','wreckBuggy']
};
export const wreckChance={urban:.24,wild:.035};
export const wreckSpacing=540;
