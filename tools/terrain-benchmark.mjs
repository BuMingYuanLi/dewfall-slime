// Node.js 24：node tools/terrain-benchmark.mjs > terrain.csv
// 挑战模式、露滴、露珠飞弹、无营地升级。每行是同图、同种子和相同输入下的一组累计值。
// 默认在第二波与首领预警前各取样一次。--first-boss 则跑到首领击败、阵亡或 180 秒。
import assert from 'node:assert/strict';
import {awakenSword} from '../src/engine/citrus.js';
import {Run} from '../src/engine/run.js';
import {random} from '../src/engine/terrain.js';
import {blockedBy} from '../src/engine/barriers.js';
import {stages} from '../src/data/stages.js';

// --roster=reef 等用于同章交叉对照，固定开局，轮流强制四位阶段首领先出场。
const roster=process.argv.find(v=>v.startsWith('--roster='))?.slice(9);
// --crown 采用魔王兔专属池，开局与冷却完成后见到敌人就开启王权。
const crown=process.argv.includes('--crown');
const firstBoss=!!roster||process.argv.includes('--first-boss');
const checkpoints=firstBoss?[180]:[39,78];
const fps=30,view={width:1120,height:630};
const seeds=Array.from({length:24},(_,i)=>728381+i*390571);
const noop=()=>{};
const hooks={sound:noop,notice:noop,choice:noop,finish:noop,cast:noop};

// 不让提前升级消耗的抽卡随机数影响下一波刷怪或天气。
function withRandom(rng,run){
  const previous=Math.random;
  Math.random=rng;
  try{return run();}finally{Math.random=previous;}
}
class Trial extends Run {
  constructor(stage,seed,terrain){
    super(stage,{},hooks,crown?{hero:'yuzu',terrain}:{hero:'blue',weapon:'bolt',terrain});
    this.waves=random(seed^0x13c71);
    this.weather=random(seed^0xa23d3);
    this.rewards=random(seed^0x54c59);
    this.taken=0;
  }
  stepDirector(dt,r){withRandom(this.waves,()=>super.stepDirector(dt,r));}
  stepEvent(dt){withRandom(this.weather,()=>super.stepEvent(dt));}
  offer(){if(this.modal.length)withRandom(this.rewards,()=>super.offer());}

  // 记录经验正向变动，避免升级扣费、研习降费和一次升多级造成漏计。
  get xp(){return this.balance;}
  set xp(value){
    this.earned=(this.earned??0)+Math.max(0,value-(this.balance??0));
    this.balance=value;
  }
  hurt(amount){
    const before=this.player.hp;
    super.hurt(amount);
    this.taken+=before-this.player.hp;
  }
}

function patrol(g,seed){
  let target,nearest=900;
  for(const {feature:f} of g.world.active){
    if(!f)continue;
    const d=Math.hypot(f.x,f.y);
    if(d<nearest&&!blockedBy(g.player,f,g.world.barriers,13)){
      target=f;nearest=d;
    }
  }
  // 仅按出生点地形规划一次，两组都向同一目标走。后续交替绕左右两圈。
  const heading=target?Math.atan2(target.y,target.x):random(seed^0xdc48)()*2*Math.PI;
  const turn=seed%2?1:-1;
  // 每八个种子更换步速，覆盖持续奔跑、常速绕圈和小范围拉扯。
  const pace=[1,.74,.46][Math.floor(seeds.indexOf(seed)/8)];
  const inputs=Array.from({length:checkpoints.at(-1)*fps},(_,frame)=>{
    const t=frame/fps,phase=Math.max(0,t-5)%20;
    const angle=heading+turn*Math.min(phase,20-phase)*Math.PI/5;
    return {x:Math.cos(angle)*pace,y:Math.sin(angle)*pace,dash:t>=5&&frame%(4*fps)===0};
  });
  return {world:g.world.seed,first:g.bosses[0],target:target?.kind??'无',inputs};
}
function score(o){
  // 只用实际抽到的牌，优先融合、觉醒和拓展武器槽，同分按牌面顺序。
  if(o.kind==='fusion')return 6;
  if(o.kind==='ultimate')return 5;
  if(o.kind==='active')return o.level===1?4:o.id===(crown?'citrus':'bolt')?3:2;
  return 1;
}
function simulate(stage,seed,terrain,plan,forced,circle=false){
  return withRandom(random(seed),()=>{
    const g=new Trial(stage,seed,terrain);
    try{
      g.world.stream(0,0,view.width,view.height);
      plan??=patrol(g,seed);
      assert.equal(g.world.seed,plan.world);
      assert.equal(g.bosses[0],plan.first);
      if(forced)g.bosses[0]=forced;
      const rows=[];
      for(let i=0;i<plan.inputs.length;i++){
        if(g.status==='running'&&!g.bossCleared){
          const input=plan.inputs[i];
          if(crown&&g.targets.length)awakenSword(g);
          // 只在出场后改变走位，保留原来的闪避节奏。围绕首领保持约 160 距离，未读取招式预警。
          const target=circle&&g.targets.find(e=>e.boss&&!e.dead);
          if(target){
            const dx=target.x-g.player.x,dy=target.y-g.player.y;
            const offset=Math.atan((Math.hypot(dx,dy)-160)/70);
            const angle=Math.atan2(dy,dx)+(seed%2?1:-1)*(Math.PI/2-offset);
            g.step(1/fps,{x:Math.cos(angle)*.85,y:Math.sin(angle)*.85,dash:input.dash},view);
          }else g.step(1/fps,input,view);
          while(g.status==='choice'){
            const best=g.cards.reduce((a,b)=>score(b)>score(a)?b:a);
            const cards=g.cards;
            g.choose(best);
            assert(g.cards!==cards,'自动升级未完成');
          }
          assert(g.status==='running'||g.status==='finished');
        }
        if(!checkpoints.includes((i+1)/fps))continue;
        const uses=g.terrainUses??0;
        if(!terrain)assert.equal(uses,0,'关闭地形后仍有触发');
        const row=[g.earned,g.level,g.kills,g.player.hp,g.taken,g.time,Number(g.player.hp>0),uses];
        if(firstBoss)row.push(g.bossIndex,g.bossCleared);
        assert(row.every(Number.isFinite));
        rows.push(row);
      }
      return {plan,rows};
    }finally{g.world.dispose();}
  });
}

function compareRoster(id){
  const stage=stages[id];
  assert(stage?.bosses,'请用 --roster=地图编号，例如 --roster=reef');
  console.log('地图,随机种子,世界种子,首领编号,走位,出场,击败,存活,结束秒,剩余生命,等级');
  for(const seed of seeds){
    let plan;
    for(const forced of stage.bosses){
      for(const circle of [false,true]){
        const result=simulate(stage,seed,true,plan,forced,circle);
        plan=result.plan;
        const [,level,,hp,,time,alive,,spawned,won]=result.rows[0];
        console.log([stage.name,seed,plan.world,forced,circle?'绕首领':'原路线',spawned,won,alive,time.toFixed(2),hp.toFixed(2),level].join(','));
      }
    }
  }
}

function compareTerrain(){
  const metrics=['累计经验','等级','击杀','剩余生命','累计实伤','存活秒','存活标记','地形触发'];
  if(firstBoss){
    metrics[5]='结束秒';
    metrics.push('首领出场','击败首领');
  }
  console.log(['地图','随机种子','世界种子','开局目标',firstBoss?'限时秒':'时点秒',...metrics.flatMap(k=>['关'+k,'开'+k]),...(firstBoss?['首领编号']:[])].join(','));
  let triggers=0;
  // --moon-reference 仅复测月球原版前 40 秒的怪物构成，其余条件与正常对照完全一致。
  const reference=process.argv.includes('--moon-reference');
  const maps=reference?[structuredClone(stages.moon)]:Object.values(stages);
  if(reference)maps[0].phases[0].weights=[9,1,0];
  for(const stage of maps){
    assert(stage.bossTimes[0]>78,'对照取样应在首领预警前完成');
    for(const seed of seeds){
      const {rows:on,plan}=simulate(stage,seed,true);
      const {rows:off}=simulate(stage,seed,false,plan);
      for(const [i,row] of on.entries()){
        const pair=row.flatMap((v,j)=>[off[i][j],v]).map(n=>Number(n.toFixed(2)));
        console.log([stage.name,seed,plan.world,plan.target,checkpoints[i],...pair,...(firstBoss?[plan.first]:[])].join(','));
      }
      triggers+=on.at(-1)[7];
    }
  }
  assert(triggers>0,'启用地形的全部样本均未触发，请检查开关、采样路线或地形生成。');
}

if(roster)compareRoster(roster);
else compareTerrain();
