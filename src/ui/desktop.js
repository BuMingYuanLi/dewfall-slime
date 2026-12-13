// 让游戏键盘区成为一个真实的焦点目标，避开对非表单区域生效的网页快捷键。
// 只显示本帧的操控方向，不读取或存储用户输入的文字。
export function desktopControls(arena,keys,active,input){
  let mouse=null,aim=null,last='',lastState='';
  const desktop=()=>!document.documentElement.classList.contains('touch-layout');
  const available=()=>desktop()&&active();
  function display(value,state){
    if(last!==value)keys.value=last=value;
    if(lastState!==state)keys.dataset.state=lastState=state;
  }
  function reset(){
    mouse=aim=null;
    display(document.activeElement===keys?'WASD':'点此聚焦','idle');
  }
  function focus(){
    if(!active())return;
    if(desktop()&&keys.getClientRects().length)keys.focus({preventScroll:true});
    else arena.focus({preventScroll:true});
  }
  keys.addEventListener('focus',()=>display('WASD','idle'));
  keys.addEventListener('blur',reset);
  keys.addEventListener('mousedown',e=>{e.preventDefault();focus();});
  keys.addEventListener('click',focus);
  window.addEventListener('focus',()=>{if(available())focus();});
  arena.addEventListener('mousedown',e=>{
    if(!available()||e.button!==0&&e.button!==2)return;
    e.preventDefault();
    focus();
    const point={x:e.clientX,y:e.clientY};
    if(e.button===0)mouse=point;
    else{aim=point;input.dash=true;}
  });
  arena.addEventListener('contextmenu',e=>{if(available())e.preventDefault();});
  window.addEventListener('mousemove',e=>{
    if(!mouse)return;
    if(!(e.buttons&1)||!available()){mouse=null;return;}
    mouse.x=e.clientX;mouse.y=e.clientY;
  });
  window.addEventListener('mouseup',e=>{if(e.button===0)mouse=null;},true);
  document.addEventListener('mouseleave',()=>{mouse=null;});
  // 鼠标方向按当前镜头投影还原。首领房镜头可能偏离玩家，场景纵轴也有压缩。
  function step(game,renderer,dt){
    const cmd=input.read(),p=game.player;
    const px=p.x,py=p.y,view=renderer.size;
    const keyboard=cmd.x!==0||cmd.y!==0;
    const pointer=aim||mouse;
    aim=null;
    if(pointer&&!keyboard&&desktop()&&renderer.camera){
      const dx=(pointer.x-renderer.x(px))*view.width/renderer.w;
      const dy=(pointer.y-renderer.y(py))*view.height/renderer.h;
      const length=Math.hypot(dx,dy);
      if(length>12){
        const scale=cmd.dash?1:Math.min(1,(length-12)/34);
        cmd.x=dx/length*scale;cmd.y=dy/length*scale;
      }
    }
    game.step(dt,cmd,view);
    if(!available())return;
    if(!cmd.x&&!cmd.y){
      display(document.activeElement===keys?'WASD':'点此聚焦','idle');
      return;
    }
    const angle=Math.round(Math.atan2(cmd.y,cmd.x)*4/Math.PI);
    const index=(angle+8)%8;
    const label=keyboard?['D','SD','S','SA','A','WA','W','WD'][index]:'鼠标';
    const moved=Math.abs(p.x-px)+Math.abs(p.y-py)>.001;
    display(label+' '+'→↘↓↙←↖↑↗'[index],moved?'moving':'blocked');
  }
  return {reset,focus,step};
}
