export class Input {
  constructor(stick,dash,active){
    this.keys=new Set();
    this.stick=stick;
    this.x=0;this.y=0;this.dash=false;
    this.pointer=null;
    const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
    addEventListener('keydown',event=>{
      if(!active()||!movement.includes(event.code)) return;
      event.preventDefault();
      this.keys.add(event.code);
      if(event.code==='Space'&&!event.repeat)this.dash=true;
    });
    addEventListener('keyup',event=>this.keys.delete(event.code));
    addEventListener('blur',()=>this.clear());
    const update=event=>{
      const rect=stick.getBoundingClientRect();
      const dx=event.clientX-rect.left-rect.width/2,dy=event.clientY-rect.top-rect.height/2;
      const radius=rect.width*.29;
      const length=Math.hypot(dx,dy);
      const scale=1/Math.max(radius,length);
      const magnitude=length<5?0:1;
      this.x=dx*scale*magnitude;this.y=dy*scale*magnitude;
      stick.style.setProperty('--jx',this.x*radius+'px');
      stick.style.setProperty('--jy',this.y*radius+'px');
    };
    stick.addEventListener('pointerdown',event=>{
      if(this.pointer!==null || !active()) return;
      this.pointer=event.pointerId;
      stick.setPointerCapture(event.pointerId);
      update(event);
    });
    stick.addEventListener('pointermove',event=>{if(event.pointerId===this.pointer)update(event);});
    for(const name of ['pointerup','pointercancel','lostpointercapture']) stick.addEventListener(name,event=>{
      if(event.pointerId===this.pointer)this.resetStick();
    });
    dash.addEventListener('pointerdown',event=>{
      if(!active())return;
      event.preventDefault();
      this.dash=true;
    });
    dash.addEventListener('click',event=>{if(!event.detail&&active())this.dash=true;});
  }
  resetStick(){
    this.pointer=null;this.x=0;this.y=0;
    this.stick.style.removeProperty('--jx');this.stick.style.removeProperty('--jy');
  }
  clear(){this.keys.clear();this.resetStick();this.dash=false;}
  read(){
    const key=(...codes)=>Number(codes.some(code=>this.keys.has(code)));
    const x=this.x+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft');
    const y=this.y+key('KeyS','ArrowDown')-key('KeyW','ArrowUp');
    const norm=Math.max(1,Math.hypot(x,y));
    const dash=this.dash;this.dash=false;
    return {x:x/norm,y:y/norm,dash};
  }
}
