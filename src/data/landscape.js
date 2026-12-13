// 装饰物宽度以世界单位计，独立于障碍物的尺寸与碰撞。
export const details={moonFlower:32,chip:34,geode:30,daisy:32,bluecaps:30,poppies:31,straw:38,agave:41,flint:33,scrap:36,cone:37,weed:36};
export const surfaces={
 reef:{file:'painted-desert',decor:['chip','agave','geode','moonFlower'],tint:'#006176',opacity:.73},
 tidepool:{theme:'reef',file:'painted-desert',decor:['agave','chip','moonFlower','agave'],tint:'#208c87',opacity:.64},
 frost:{file:'painted-moon',decor:['geode','chip','moonFlower','moonFlower'],tint:'#689ec1',opacity:.54},
 rime:{theme:'frost',file:'painted-moon',decor:['chip','geode','chip','moonFlower'],tint:'#a5d8e7',opacity:.58},
 forge:{file:'ruins',decor:['scrap','scrap','flint','chip'],tint:'#672923',opacity:.52},
 slag:{theme:'forge',file:'ruins',decor:['flint','scrap','flint','chip'],tint:'#491f30',opacity:.67},
 grove:{file:'painted-forest',decor:['daisy','poppies','moonFlower','poppies'],tint:'#526d41',opacity:.35},
 moon:{file:'painted-moon',decor:['geode','chip','geode','moonFlower'],tint:'#282151',opacity:.49},
 forest:{file:'painted-forest',decor:['daisy','daisy','bluecaps','poppies'],tint:'#19655f',opacity:.16},
 marsh:{decor:['bluecaps','bluecaps','daisy','weed'],tint:'#14343b',opacity:.36},
 ember:{decor:['poppies','flint','straw'],tint:'#39282a',opacity:.38},
 desert:{file:'painted-desert',decor:['straw','flint','flint','agave'],tint:'#663b32',opacity:.29},
 oasis:{decor:['agave','daisy','straw','agave'],tint:'#424a30',opacity:.51},
 city:{decor:['scrap','cone','weed','weed'],tint:'#152f49',opacity:.52},
 ruins:{decor:['scrap','weed','flint','scrap'],tint:'#323534',opacity:.61}
};
