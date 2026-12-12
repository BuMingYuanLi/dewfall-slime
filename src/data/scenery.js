// 旅舍按区块的实际地貌选外观，不按奖励类型选。各池内等概率。
const forest=['lodgeForest','lodgeForestCap','lodgeForestOak'];
const desert=['lodgeDesert','lodgeDesertTent','lodgeDesertGate'];
const city=['lodgeCity','lodgeCityBank','lodgeCityDepot'];
const moon=['lodgeMoon','lodgeMoonBase','lodgeMoonSpire'];
const reef=['lodgeReefShell','lodgeReefNautilus','lodgeReefKelp'];
const frost=['lodgeFrostSpire','lodgeFrostDome','lodgeFrostGable'];
const forge=['lodgeForgeHearth','lodgeForgeCupola','lodgeForgeAnvil'];
export const houseStyles={reef,tidepool:reef,frost,rime:frost,forge,slag:forge,grove:forest,forest,marsh:forest,ember:forest,desert,oasis:desert,city,ruins:city,moon};
export const treeStyles=['pine','oak','willow','maple','jacaranda'];
export const landscapeSkins=id=>houseStyles[id].concat(houseStyles[id]===forest?treeStyles:[]);

