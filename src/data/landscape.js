// 装饰物宽度以世界单位计，独立于障碍物的尺寸与碰撞。
export const details={moonFlower:32,chip:34,geode:30,daisy:32,bluecaps:30,poppies:31,straw:38,agave:41,flint:33,scrap:36,cone:37,weed:36};
export const surfaces={
 moon:{file:'painted-moon',decor:['geode','chip','geode','moonFlower'],tint:'#282151',opacity:.49},
 forest:{file:'painted-forest',decor:['daisy','daisy','bluecaps','poppies'],tint:'#19655f',opacity:.16},
 marsh:{decor:['bluecaps','bluecaps','daisy','weed'],tint:'#14343b',opacity:.36},
 ember:{decor:['poppies','flint','straw'],tint:'#39282a',opacity:.38},
 desert:{file:'painted-desert',decor:['straw','flint','flint','agave'],tint:'#663b32',opacity:.29},
 oasis:{decor:['agave','daisy','straw','agave'],tint:'#424a30',opacity:.51},
 city:{decor:['scrap','cone','weed','weed'],tint:'#152f49',opacity:.52},
 ruins:{decor:['scrap','weed','flint','scrap'],tint:'#323534',opacity:.61}
};
