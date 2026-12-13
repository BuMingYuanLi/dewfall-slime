export const bossMoves = {
  nova:{ windup:.82, strike:.075, recover:.50, radius:78 },
  slam:{ windup:.94, strike:.10, recover:.60, radius:122 },
  fan:{ windup:.74, strike:.075, recover:.46, radius:315, spread:.60 },
  charge:{ windup:.88, strike:.082, recover:.68, speed:370, dash:.52, radius:29 }
};

// Normalized points on the original illustrations, ordered left limb, right limb, then head.
// The final value is the direction the original, unflipped sprite is facing.
export const bossAnatomy = {
  amethyst:[[.17,.13],[.86,.78],[.49,.21],1],
  orbit:[[.1,.66],[.9,.66],[.5,.14],1],
  luna:[[.16,.16],[.84,.16],[.5,.27],1],
  eclipse:[[.45,.86],[.9,.72],[.13,.4],-1],
  selene:[[.1,.49],[.9,.49],[.5,.19],1],
  scarlet: [[.17,.67],[.84,.68],[.64,.31],1],
  hollow: [[.15,.67],[.67,.80],[.37,.34],1],
  dusk: [[.16,.25],[.84,.20],[.55,.56],1],
  bramble: [[.23,.82],[.77,.78],[.30,.49],-1],
  ancient: [[.18,.73],[.81,.73],[.52,.33],1],
  duneScorpion: [[.17,.71],[.58,.86],[.52,.57],1,[.45,.12]],
  sunWarden: [[.14,.70],[.86,.70],[.59,.21],1],
  mirageKing: [[.20,.16],[.60,.33],[.12,.41],-1,[.78,.72]],
  sandOracle: [[.18,.30],[.76,.51],[.50,.19],-1],
  sphinx: [[.24,.78],[.72,.79],[.42,.31],-1],
  overseer: [[.10,.21],[.89,.28],[.63,.46],1],
  streetCrusher: [[.18,.56],[.88,.62],[.57,.25],1],
  runner: [[.17,.75],[.78,.74],[.67,.35],1],
  coil: [[.23,.37],[.78,.38],[.51,.19],1],
  sentinel: [[.15,.63],[.86,.66],[.53,.28],1]
};

// 前四项保留旧版支点数据，末两项控制左右肢体的发力幅度。分段坐标见 boss-parts.js。
export const joints={
  scarlet:[.29,.48,.74,.48,1,.84],
  hollow:[.25,.40,.76,.36,.83,1.1],
  dusk:[.55,.49,.65,.46,1,1],
  bramble:[.28,.47,.69,.45,1,.88],
  ancient:[.37,.43,.63,.43,1,1],
  duneScorpion:[.38,.57,.76,.62,.76,1],
  sunWarden:[.32,.33,.76,.31,1.12,.76],
  mirageKing:[.28,.47,.31,.50,.78,1],
  sandOracle:[.35,.43,.58,.37,1.16,.62],
  sphinx:[.34,.49,.64,.51,.69,.58],
  overseer:[.38,.24,.66,.24,.62,.62],
  streetCrusher:[.34,.27,.75,.32,1.14,.7],
  runner:[.35,.45,.64,.47,.17,.12],
  coil:[.47,.41,.52,.41,.57,.57],
  sentinel:[.27,.29,.76,.33,.82,1.04]
};
