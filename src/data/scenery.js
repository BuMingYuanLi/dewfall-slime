// 旅舍按区块的实际地貌选外观，不按奖励类型选。各池内等概率。
const forest=['lodgeForest','lodgeForestCap','lodgeForestOak'];
const desert=['lodgeDesert','lodgeDesertTent','lodgeDesertGate'];
const city=['lodgeCity','lodgeCityBank','lodgeCityDepot'];
const moon=['lodgeMoon','lodgeMoonBase','lodgeMoonSpire'];
export const houseStyles={reef:desert,frost:moon,forge:city,grove:forest,forest,marsh:forest,ember:forest,desert,oasis:desert,city,ruins:city,moon};
export const treeStyles=['pine','oak','willow','maple','jacaranda'];
export const landscapeSkins=id=>houseStyles[id].concat(houseStyles[id]===forest?treeStyles:[]);

