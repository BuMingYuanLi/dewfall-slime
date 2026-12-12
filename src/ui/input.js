// 按触点编号分配摇杆和闪避。安卓上第二根手指通常不是主指针。
function capture(node,id){
  node.classList.add('is-pressed');
  // 部分 WebView 切换触点时可能拒绝捕获，窗口仍会接收后续事件。
  try{node.setPointerCapture(id);}catch{}
}
function release(node,id){
  node.classList.remove('is-pressed');
  if(id===null)return;
  try{if(node.hasPointerCapture(id))node.releasePointerCapture(id);}catch{}
}
const sizeOf=rect=>Math.min(rect.width,rect.height);
const accepts=e=>e.pointerType==='touch'||e.button===0;

export class Input {
  constructor(stick,dash,active){
    this.keys=new Set();
    this.stick=stick;this.button=dash;
    this.x=0;this.y=0;this.dash=false;
    this.pointer=null;this.dashPointer=null;this.dashTap=false;
    const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
    addEventListener('keydown',event=>{
      if(!active()||!movement.includes(event.code))return;
      event.preventDefault();
      this.keys.add(event.code);
      if(event.code==='Space'&&!event.repeat)this.dash=true;
    });
    addEventListener('keyup',event=>this.keys.delete(event.code));
    for(const type of ['blur','pagehide'])addEventListener(type,()=>this.clear());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.clear();});

    const update=e=>{
      const {cx,cy,radius,dead}=this.pad;
      const dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy);
      // 中心静区消除抖动，越过静区后平滑起步，小幅偏移也能慢走。
      const u=Math.max(0,Math.min(1,(d-dead)/(radius-dead)));
      const scale=u*(1.35-.35*u)/(d||1);
      this.x=dx*scale;this.y=dy*scale;
      stick.style.setProperty('--jx',this.x*radius+'px');
      stick.style.setProperty('--jy',this.y*radius+'px');
    };
    const begin=(e,extra=false)=>{
      if(!active()||!accepts(e)||this.pointer!==null||e.pointerId===this.dashPointer)return;
      const rect=stick.getBoundingClientRect(),size=sizeOf(rect);
      if(size<12)return;
      const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
      if(extra&&Math.hypot(e.clientX-cx,e.clientY-cy)>size/2+Math.min(28,size*.2))return;
      e.preventDefault();
      this.pointer=e.pointerId;
      this.pad={cx,cy,radius:size*.29,dead:Math.min(5,size*.032)};
      capture(stick,this.pointer);
      update(e);
    };
    stick.addEventListener('pointerdown',e=>begin(e));
    // 允许拇指从圆盘边缘外起滑。只扩展到战场画布，避开暂停、音量等按钮。
    const field=stick.closest('#playfield');
    field?.addEventListener('pointerdown',e=>{
      if(e.pointerType==='touch'&&(e.target===field||e.target.id==='arena'))begin(e,true);
    });
    dash.addEventListener('pointerdown',e=>{
      if(!active()||!accepts(e)||this.dashPointer!==null||e.pointerId===this.pointer)return;
      e.preventDefault();
      this.dashPointer=e.pointerId;
      this.dashTap=true;
      capture(dash,this.dashPointer);
    });
    dash.addEventListener('click',e=>{
      if(!e.detail&&!e.pointerType&&active())this.dash=true;
    });
    addEventListener('pointermove',e=>{
      if(e.pointerId!==this.pointer)return;
      if(!active()||(e.pointerType==='mouse'&&e.buttons===0)){this.resetStick();return;}
      update(e);
    },true);
    const end=e=>{
      const lost=e.type==='lostpointercapture';
      // WebView 从画布或按钮子元素转交隐式捕获时，不要误清刚建立的操作。
      if(e.pointerId===this.pointer&&(!lost||e.target===stick))this.resetStick();
      if(e.pointerId===this.dashPointer&&(!lost||e.target===dash)){
        if(e.type!=='pointerup')this.dashTap=false;
        this.resetDash();
      }
    };
    for(const name of ['pointerup','pointercancel','lostpointercapture'])addEventListener(name,end,true);
  }
  resetStick(){
    const id=this.pointer;
    this.pointer=null;this.pad=null;this.x=0;this.y=0;
    release(this.stick,id);
    this.stick.style.removeProperty('--jx');this.stick.style.removeProperty('--jy');
  }
  resetDash(){
    const id=this.dashPointer;
    this.dashPointer=null;
    release(this.button,id);
  }
  clear(){
    this.keys.clear();this.resetStick();this.resetDash();
    this.dash=false;this.dashTap=false;
  }
  read(){
    const key=(...codes)=>Number(codes.some(code=>this.keys.has(code)));
    const x=this.x+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft');
    const y=this.y+key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
    const dash=this.dash||this.dashTap;
    this.dash=false;this.dashTap=false;
    // 闪避只取方向，不让轻推时的步行速度缩短闪避距离。
    const length=Math.hypot(x,y);
    const norm=dash&&length>0?length:Math.max(1,length);
    return {x:x/norm,y:y/norm,dash};
  }
}
