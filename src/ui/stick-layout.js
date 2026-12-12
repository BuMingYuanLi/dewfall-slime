// 编辑时保持原战斗暂停。透明对话框接收指针，下面的摇杆只做预览。
const key='dewfall.touch.stick.v1';
const defaults={x:19,y:31};
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export function stickLayout(overlay,field,modal,restore){
  let saved=defaults,current=defaults,drag=null;
  const pad=field.querySelector('#joystick');
  const editing=()=>overlay.open&&overlay.dataset.type==='stick';
  function set(pos){
    current={x:clamp(pos.x,6,30),y:clamp(pos.y,17,46)};
    field.style.setProperty('--move-x',current.x+'vw');
    field.style.setProperty('--move-y',current.y+'dvh');
    const out=editing()&&overlay.querySelector('output');
    if(out)out.textContent='距左 '+Math.round(current.x)+'%　距底 '+Math.round(current.y)+'%';
  }
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(Number.isFinite(data?.x)&&Number.isFinite(data?.y))saved=data;
  }catch{}
  set(saved);
  function open(){
    if(overlay.dataset.type!=='pause')return;
    modal('stick','调整移动摇杆',
      '<div class="move-panel"><p>拖动左侧摇杆，或轻点左半屏选位置</p><output></output>'+
      '<div><button class="secondary" data-action="reset-stick">恢复推荐</button>'+
      '<button class="secondary" data-action="close">取消</button>'+
      '<button class="primary" data-action="save-stick">保存</button></div></div>',false);
    set(saved);
  }
  function finish(commit){
    if(!editing())return;
    drag=null;
    if(commit){
      const b=pad.getBoundingClientRect();
      saved={x:(b.left+b.width/2)*100/innerWidth,y:(innerHeight-b.top-b.height/2)*100/innerHeight};
      if(current.x===defaults.x&&current.y===defaults.y)saved=defaults;
      try{localStorage.setItem(key,JSON.stringify(saved));}catch{}
    }
    set(saved);
    restore();
  }
  function update(e){
    if(!drag||drag.id!==e.pointerId||!editing())return;
    set({x:100*(e.clientX-drag.dx)/innerWidth,y:100*(1-(e.clientY-drag.dy)/innerHeight)});
  }
  // 拖动后 Android 有时会抑制下一次合成 click。仅当手指在同一个按钮上抬起时确认。
  overlay.addEventListener('touchend',e=>{
    if(!editing()||e.touches.length||e.changedTouches.length!==1)return;
    const button=e.target.closest('button[data-action]'),t=e.changedTouches[0];
    if(!button||!e.cancelable)return;
    e.preventDefault();
    if(button.contains(document.elementFromPoint(t.clientX,t.clientY)))button.click();
  },{passive:false});
  overlay.addEventListener('pointerdown',e=>{
    if(!editing()||drag||e.button!==0||e.target.closest('button')||e.clientX>innerWidth*.43)return;
    e.preventDefault();
    const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
    const on=Math.hypot(dx,dy)<r.width*.57;
    drag={id:e.pointerId,dx:on?dx:0,dy:on?dy:0};
    try{overlay.setPointerCapture(e.pointerId);}catch{}
    update(e);
  });
  overlay.addEventListener('pointermove',update);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])overlay.addEventListener(type,e=>{
    if(drag?.id===e.pointerId){if(type==='pointerup')update(e);drag=null;}
  });
  for(const event of ['resize','blur'])window.addEventListener(event,()=>{drag=null;});
  return {button:'<button class="secondary stick-settings" data-action="move-stick">调整摇杆</button>',
    open,save:()=>finish(true),cancel:()=>finish(false),reset:()=>set(defaults)};
}
