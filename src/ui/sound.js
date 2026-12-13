import {voices} from './voices.js';

// 剑术音色与通用武器分开，沿用已预载的短音和同时发声上限。
const swordVoices={
  royalWhirl:['wing',1.28,'ice'],whirlReturn:['rush',.91,'wing'],
  citrus:['rush',1.18,'leaf'],bladeWave:['rush',1.29,'ice'],bladeRing:['leaf',.86,'rush'],
  bladeRain:['ice',1.4,'ward'],bladeBreak:['rush',.7,'pulse'],bladeWeak:['ward',.89,'ice'],
  bladeDrain:['pulse',.88,'leaf'],bladeEcho:['rush',1.49,'wing']
};
const root=new URL('../../assets/audio/',import.meta.url);
const STORE='dew.audio.v2';
const defaults={music:55,effects:72,ambient:40};
const loud={hit:.105,pop:.13,crit:.19,hop:.056,mud:.093,xp:.096,enemyShot:.14,click:.21,
  reel:.18,alert:.47,windup:.38,laser:.33,boom:.51,boss:.62,rage:.58,hurt:.49,clear:.58,
  thunder:.57,siren:.25,meteor:.28,win:.48,lose:.44,bird:.073};
const clamp=x=>Math.min(1,Math.max(-1,x));
const fade=(node,v,t,d=.045)=>node.gain.setTargetAtTime(v,t,d);
async function file(name){
  const response=await fetch(new URL(name,root));
  if(!response.ok)throw Error(name+' '+response.status);
  return response;
}

export class Sound {
  constructor(){
    this.levels={...defaults};this.enabled=true;
    try{
      const saved=JSON.parse(localStorage.getItem(STORE));
      this.enabled=saved?.enabled!==false;
      for(const k in defaults)if(Number.isFinite(saved?.[k]))this.levels[k]=Math.min(100,Math.max(0,saved[k]));
    }catch{}
    this.last=new Map();this.live=new Set();this.loops={};this.scene='camp';this.track='camp';
    this.nextBird=0;this.mode='home';this.storm=0;this.notes=0;this.pending=[];
    const unlock=()=>this.unlock();
    for(const e of ['pointerdown','touchend','keydown','click'])document.addEventListener(e,unlock,{capture:true,passive:true});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)this.ctx?.suspend().catch(()=>{});
      else if(this.ctx&&this.enabled)this.unlock();
    });
  }
  unlock(){
    if(!this.enabled||document.hidden)return;
    if(!this.ctx){
      try{
        try{this.ctx=new AudioContext({latencyHint:'interactive',sampleRate:32000});}
        catch{this.ctx=new AudioContext();}
        const c=this.ctx;
        const limiter=c.createDynamicsCompressor();
        limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=8;limiter.attack.value=.003;
        limiter.connect(c.destination);
        this.master=c.createGain();this.master.connect(limiter);
        for(const k in defaults){this[k]=c.createGain();this[k].connect(this.master);}
        this.mix();
        this.loadBank().catch(err=>console.warn('短音载入失败',err));
        this.score();
      }catch(err){this.ctx=null;console.warn('音频设备不可用',err);return;}
    }
    if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
  }
  async loadBank(){
    const [index,bank]=await Promise.all([file('clips.json').then(r=>r.json()),
      file('foley.wav').then(r=>r.arrayBuffer()).then(b=>this.ctx.decodeAudioData(b))]);
    this.index=index;this.bank=bank;this.landscape();
    for(const [name,args,time] of this.pending)if(performance.now()-time<650)this.play(name,...args);
    this.pending=[];
  }
  save(){
    try{localStorage.setItem(STORE,JSON.stringify({...this.levels,enabled:this.enabled}));}catch{}
    this.mix();
  }
  toggle(){
    this.enabled=!this.enabled;this.save();
    if(!this.enabled&&this.ctx)setTimeout(()=>{if(!this.enabled)this.ctx.suspend().catch(()=>{});},160);
    if(this.enabled){this.unlock();this.play('click');}
  }
  mix(){
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    fade(this.master,this.enabled?1:0,t,.015);
    const quiet=this.mode==='room'||this.mode==='paused'||this.mode==='choice'||this.mode==='finished';
    fade(this.music,this.levels.music*.008*(quiet?.34:1),t,.15);
    fade(this.ambient,this.levels.ambient*.01*(quiet?.22:1),t,.12);
    fade(this.effects,this.levels.effects*.01,t);
  }
  // 每次只保留当前曲与正在交叉淡出的上一曲，跳过过期下载。
  async score(){
    const name=this.track,ctx=this.ctx;
    if(!ctx)return;
    const ticket=this.ticket=(this.ticket||0)+1;
    if(this.song?.name===name)return;
    try{
      const bytes=await (await file(name+'.mp3')).arrayBuffer();
      if(ticket!==this.ticket)return;
      const data=await ctx.decodeAudioData(bytes);
      if(ticket!==this.ticket)return;
      const t=ctx.currentTime;
      if(this.song){fade(this.song.gain,0,t,.25);this.song.src.stop(t+1.4);}
      const src=ctx.createBufferSource(),gain=ctx.createGain();
      src.buffer=data;src.loop=true;gain.gain.value=0;
      src.connect(gain).connect(this.music);src.start();fade(gain,1,t,.31);
      this.song={name,src,gain};
    }catch(err){console.warn('配乐载入失败',err);}
  }
  landscape(){
    if(!this.bank)return;
    const c=this.ctx,t=c.currentTime;
    for(const [id,target] of Object.entries({land:this.scene==='camp'?'forest':this.scene,weather:this.scene==='forest'?'rain':this.scene==='desert'?'sand':null})){
      let loop=this.loops[id];
      if(loop?.target!==target){
        if(loop){fade(loop.gain,0,t,.24);loop.src.stop(t+1.3);delete this.loops[id];}
        if(!target)continue;
        const [offset,duration]=this.index['env_'+target];
        const src=c.createBufferSource(),gain=c.createGain();
        src.buffer=this.bank;src.loop=true;src.loopStart=offset;src.loopEnd=offset+duration;
        gain.gain.value=0;src.connect(gain).connect(this.ambient);src.start(0,offset);
        loop=this.loops[id]={src,gain,target};
      }
      fade(loop.gain,id==='land'?.21:this.storm*.61,t,.22);
    }
  }
  sync(g){
    const scene=g?.stage?.music||g?.stageId||'camp',mode=g?.status||'home';
    const boss=g?.targets.find(e=>e.boss&&!e.dead);
    const track=mode==='finished'?scene:boss?.enraged?'rage':boss||g?.incoming?'boss':scene;
    const storm=Math.round((g?.event.intensity||0)*10)/10;
    if(mode!==this.mode){this.mode=mode;this.mix();
      if(mode==='room'||mode==='paused'||mode==='finished')for(const voice of this.live)voice.stop();}
    if(track!==this.track){this.track=track;this.score();}
    if(scene!==this.scene||storm!==this.storm){this.scene=scene;this.storm=storm;this.landscape();}
    if(g&&mode==='running'&&this.ctx&&this.enabled){

      // 警报、雨幕与雨后的安静期内都不鸣叫。环境声跟随环境音量。
      if(scene==='forest'){
        const now=this.ctx.currentTime;
        if(g.event.warned||g.event.active||g.event.intensity>0){
          this.nextBird=now+24;
          if(this.chirp){this.chirp.stop();this.chirp=null;}
        }else if(!boss&&!g.incoming&&now>=this.nextBird){
          this.nextBird=now+36+Math.random()*23;
          this.play('bird',-.48,.95,.59);
        }
      }
    }
  }
  at(g,name,source,rate=1){
    if(!this.enabled)return;
    const x=source?source.x-g.player.x:0,y=source?source.y-g.player.y:0;
    const volume=1/(1+(x*x+y*y)/250000);
    this.play(name,clamp(x/480)*.8,rate,volume);
  }
  // 复合音色按武器组织；密集弹幕按采样限频，预警和受伤始终优先。
  cast(id,angle){
    if(!this.enabled)return;
    const v=swordVoices[id]||voices[id];if(!v)return;
    const [name,rate,extra]=v,pan=Math.cos(angle||0)*.29;
    this.play(name,pan,rate,.58);
    if(extra)this.play(extra,pan,rate*1.12,.36);
  }
  play(name,pan=0,rate=1,volume=1){
    if(!this.enabled||!this.ctx||document.hidden)return;
    if(!this.bank){
      if(this.pending.length<8)this.pending.push([name,[pan,rate,volume],performance.now()]);
      return;
    }
    if(!this.index[name])return;
    const c=this.ctx,t=c.currentTime,elapsed=t-(this.last.get(name)??-100);
    if(elapsed<({hit:.092,xp:.087,pop:.14,hop:.25,mud:.32,bird:13,enemyShot:.24,meteor:.4}[name]||.065))return;
    if(this.live.size>=24){
      if(!['windup','boss','alert','hurt','rage','clear','level','win','lose'].includes(name))return;
      this.live.values().next().value.stop();
    }
    this.last.set(name,t);
    const [offset,duration]=this.index[name],src=c.createBufferSource(),gain=c.createGain();
    if(name==='xp'){
      this.notes=elapsed>.85?0:(this.notes+1)%6;
      rate*=2**([-12,-10,-8,-5,-3,0][this.notes]/12);
    }
    if(['hit','pop','hop','water','leaf','bow','enemyShot'].includes(name))rate*=.93+.14*Math.random();
    src.buffer=this.bank;src.playbackRate.value=rate;gain.gain.value=(loud[name]||.32)*volume;
    src.connect(gain);
    const bus=name==='bird'?this.ambient:this.effects;
    if(name==='bird')this.chirp=src;
    if(pan&&c.createStereoPanner){
      const stereo=c.createStereoPanner();stereo.pan.value=clamp(pan);
      gain.connect(stereo).connect(bus);
    }else gain.connect(bus);
    this.live.add(src);src.onended=()=>{this.live.delete(src);if(src===this.chirp)this.chirp=null;};
    src.start(0,offset,duration);
  }
}
