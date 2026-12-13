import {snapshotOf,bestCard} from '../engine/draft-state.js';
export {snapshotOf,bestCard};
let worker,serial=0,pending=null;
function display(id,deltas){
  if(pending?.id!==id)return;
  const {g,options,body}=pending;
  pending=null;
  if(g.status!=='choice'||!body.closest('dialog[open][data-type="choice"]'))return;
  const best=bestCard(g,options,deltas);
  const button=body.querySelector('[data-option="'+best+'"]');
  if(!button)return;
  const tag=document.createElement('span');
  tag.className='best-damage';tag.textContent='★ 伤害提升最高';
  button.appendChild(tag);
}
function fallback(){
  worker?.terminate();worker=null;
  const job=pending;
  if(!job)return;
  import('../engine/dps-preview.js').then(({estimateDraft})=>{
    if(pending===job)display(job.id,estimateDraft(job.snapshot,job.options));
  }).catch(()=>{if(pending===job)pending=null;});
}
export function cancelDraft(){pending=null;}
export function rateDraft(g,options,body){
  const id=++serial,snapshot=snapshotOf(g);
  pending={id,g,options,body,snapshot};
  try{
    if(!worker){
      worker=new Worker(new URL('../engine/draft-worker.js',import.meta.url),{type:'module'});
      worker.onmessage=({data})=>display(data.id,data.deltas);
      worker.onerror=()=>fallback();
    }
    worker.postMessage({id,snapshot,options});
  }catch{fallback();}
}

// 自动选牌单独使用一个工作线程。手动面板的打开、关闭和重抽不会丢掉正在计算的升级。
let royalWorker,watchdog;
export function stopRoyalDraft(){
  clearTimeout(watchdog);
  royalWorker?.terminate();royalWorker=null;
}
export function requestRoyalDraft(snapshot,options,complete){
  const id=++serial;
  let done=false;
  const finish=deltas=>{
    if(done)return;
    done=true;clearTimeout(watchdog);
    if(!deltas)stopRoyalDraft();
    complete(deltas);
  };
  try{
    royalWorker??=new Worker(new URL('../engine/draft-worker.js',import.meta.url),{type:'module'});
    royalWorker.onmessage=({data})=>{if(data.id===id)finish(data.deltas);};
    royalWorker.onerror=royalWorker.onmessageerror=()=>finish(null);
    watchdog=setTimeout(()=>finish(null),2200);
    royalWorker.postMessage({id,snapshot,options});
  }catch{finish(null);}
}
