import {frontierMobs} from './frontier-enemies.js';

const bite={tell:.34,hit:.105,recover:.34,range:54,radius:31,lunge:28,cooldown:1.25};
const slam={tell:.57,hit:.12,recover:.51,range:72,radius:47,lunge:10,cooldown:1.58};
const shot={tell:.56,hit:.090,recover:.32,range:182,radius:6,lunge:0,cooldown:2.42,speed:224};

// Gait is measured from actual distance traveled. Anchors describe the left
// and right limb, head and optional tail of the unmirrored sprite.
export const monsterTypes={
  mushroom:{stride:27,lift:9,sway:.055,squash:.13,hover:0,move:{...bite,mode:'bite'},anchors:[[.18,.38],[.82,.38],[.58,.61],1]},
  wisp:{stride:37,lift:2,sway:.09,squash:.076,hover:11,move:{...shot,mode:'shot',range:156,art:'fxWater',color:'#ccceff'},anchors:[[.16,.61],[.79,.73],[.52,.36],1]},
  golem:{stride:31,lift:3,sway:.07,squash:.036,hover:0,move:{...slam,mode:'slam'},anchors:[[.17,.70],[.82,.75],[.51,.31],1]},
  scorpion:{stride:21,lift:3,sway:.105,squash:.055,hover:0,move:{...bite,mode:'sting',range:80,radius:36,lunge:37,cooldown:1.52},anchors:[[.14,.73],[.88,.64],[.45,.53],-1,[.54,.16]]},
  mirage:{stride:38,lift:4,sway:.115,squash:.072,hover:13,move:{...shot,mode:'shot',range:171,speed:198,color:'#ffe0a4'},anchors:[[.17,.64],[.82,.61],[.51,.35],1]},
  sandstone:{stride:36,lift:2,sway:.076,squash:.04,hover:0,move:{...slam,mode:'slam',tell:.62,radius:53},anchors:[[.19,.68],[.85,.70],[.52,.29],1]},
  drone:{stride:36,lift:2,sway:.054,squash:.018,hover:10,move:{...shot,mode:'shot',range:185,speed:249,color:'#ffb879'},anchors:[[.12,.19],[.88,.19],[.56,.52],1]},
  static:{stride:26,lift:2,sway:.06,squash:.026,hover:5,move:{...slam,mode:'pulse',tell:.47,range:64,radius:58,lunge:0,cooldown:2.28},anchors:[[.21,.68],[.79,.72],[.50,.33],1]},
  wreck:{stride:21,lift:2,sway:.038,squash:.03,hover:0,move:{...slam,mode:'sweep',tell:.48,lunge:27,radius:44,cooldown:1.7},anchors:[[.14,.65],[.83,.65],[.56,.34],1]}
};
monsterTypes.moonJelly={...monsterTypes.wisp,hover:15};
monsterTypes.moonEye={...monsterTypes.drone,hover:9};
monsterTypes.moonRock={...monsterTypes.golem,move:{...slam,mode:'slam',radius:55}};

for(const [id,{model,move}] of Object.entries(frontierMobs)){
  const template=monsterTypes[model];
  monsterTypes[id]={...template,move:{...template.move,...move}};
}
