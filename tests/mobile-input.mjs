import assert from 'node:assert/strict';
import {Input} from '../src/ui/input.js';

// 每个测试脚本单独启动 Node 进程。窗口捕获阶段先于控件和战场的冒泡阶段。
class Control {
  constructor(id){
    this.id=id;this.listeners={};this.captured=new Set();this.classList=new Set();
    this.classList.remove=this.classList.delete;
    this.style=new Map();this.style.setProperty=this.style.set;this.style.removeProperty=this.style.delete;
  }
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
  send(e){for(const fn of this.listeners[e.type]||[])fn(e);}
  closest(){return field;}
  getBoundingClientRect(){return {left:50,top:150,width:100,height:100};}
  setPointerCapture(id){this.captured.add(id);}
  hasPointerCapture(id){return this.captured.has(id);}
  releasePointerCapture(id){this.captured.delete(id);}
}
const win=new Control('window'),field=new Control('playfield'),arena=new Control('arena');
const stick=new Control('joystick'),dash=new Control('touch-dash');
globalThis.addEventListener=win.addEventListener.bind(win);
globalThis.document=new Control('document');
let active=true;
const input=new Input(stick,dash,()=>active);
function fire(target,type,pointerId=1,clientX=100,clientY=200,extra={}){
  const e={target,type,pointerId,clientX,clientY,pointerType:'touch',button:0,
    preventDefault(){this.prevented=true;},stopImmediatePropagation(){this.stopped=true;},...extra};
  win.send(e);
  if(target!==win)target.send(e);
  if(type==='pointerdown'&&target!==field)field.send(e);
  return e;
}
const still=()=>assert.deepEqual(input.read(),{x:0,y:0,dash:false});
const near=(a,b)=>assert(Math.abs(a-b)<1e-7);
fire(stick,'pointerdown',1,102);still();
fire(arena,'pointermove',1,108);
const light=input.read().x;
assert(light>0&&light<.5);
fire(dash,'pointerdown',2,510,200,{isPrimary:false});
assert(dash.classList.has('is-pressed')&&stick.classList.has('is-pressed'));
assert.deepEqual(input.read(),{x:1,y:0,dash:true});
near(input.read().x,light);
fire(dash,'click',2,510,200,{detail:1});assert(!input.read().dash);
fire(stick,'pointerdown',3,55);fire(stick,'pointermove',3,70);fire(stick,'pointerup',3);
near(input.read().x,light);
fire(dash,'pointercancel',2);
assert(!dash.classList.has('is-pressed'));assert(stick.captured.has(1));
fire(arena,'pointermove',1,700,800);
const diagonal=input.read();
near(diagonal.x,Math.SQRT1_2);near(Math.hypot(diagonal.x,diagonal.y),1);
fire(stick,'pointerup',1);still();
assert(!stick.style.size&&!stick.captured.size);

fire(dash,'pointerdown',4);
fire(arena,'pointerdown',5,165,200,{isPrimary:false});
fire(arena,'lostpointercapture',5);
assert.deepEqual(input.read(),{x:1,y:0,dash:true});
fire(stick,'lostpointercapture',5);still();
assert(dash.captured.has(4));
fire(dash,'pointerup',4);still();
fire(arena,'pointerdown',6,185);still();
fire(new Control('pause'),'pointerdown',7,160);still();
fire(arena,'pointerdown',8,160,200,{pointerType:'mouse'});still();

// 两帧间的短触只触发一次，系统取消的未消费操作不能在复焦后补发。
fire(dash,'pointerdown',9);fire(dash,'pointerup',9);
assert(input.read().dash);still();
fire(dash,'pointerdown',10);fire(dash,'pointercancel',10);still();
fire(dash,'click',0,0,0,{pointerType:'',detail:0});assert(input.read().dash);
for(const type of ['blur','pagehide','visibilitychange']){
  fire(stick,'pointerdown',11,133);fire(dash,'pointerdown',12);
  document.hidden=true;fire(type==='visibilitychange'?document:win,type);document.hidden=false;
  assert(!dash.captured.size&&!stick.captured.size);
  fire(arena,'pointermove',11,50);still();
}
stick.setPointerCapture=()=>{throw Error('捕获已撤销');};
fire(stick,'pointerdown',13,100,140);assert.equal(input.read().y,-1);
fire(arena,'pointercancel',13);still();
active=false;
fire(stick,'pointerdown',14,146);fire(dash,'pointerdown',15);still();
active=true;
fire(win,'keydown',0,0,0,{code:'KeyD'});
fire(win,'keydown',0,0,0,{code:'ArrowUp'});
fire(win,'keydown',0,0,0,{code:'Space'});
const key=input.read();near(key.x,Math.SQRT1_2);near(key.y,-Math.SQRT1_2);assert(key.dash);
fire(win,'keydown',0,0,0,{code:'Space',repeat:true});assert(!input.read().dash);
input.clear();still();
// 物理键、中文输入法、无 code 的内嵌浏览器、旧版键值与两帧之间的短按。
const press=(extra,type='keydown')=>fire(win,type,0,0,0,extra);
for(const [event,x,y] of [
  [{code:'KeyW',key:'Process',isComposing:true,keyCode:229},0,-1],
  [{key:'A',code:'Unidentified'},-1,0],[{key:'s'},0,1],[{keyCode:68},1,0],
  [{key:'ArrowLeft'},-1,0],[{which:38},0,-1]
]){
  const down=press(event);assert(down.prevented&&down.stopped);
  for(let n=0;n<2;n++)assert.deepEqual(input.read(),{x,y,dash:false});
  press(event,'keyup');still();
  press(event);press(event,'keyup');
  assert.deepEqual(input.read(),{x,y,dash:false});still();
}
press({key:'W'});press({key:'d'});
const upRight=input.read();near(upRight.x,Math.SQRT1_2);near(upRight.y,-Math.SQRT1_2);
press({key:'w'},'keyup');assert.equal(input.read().x,1);
fire(win,'blur');still();
press({key:'a'});fire(win,'pagehide');still();
for(const extra of [{altKey:true},{metaKey:true},{ctrlKey:true},{target:{tagName:'INPUT'}},{target:{isContentEditable:true}}]){
  assert(!press({key:'s',...extra}).prevented);still();
}
const keyboardTarget={tagName:'INPUT',id:'battle-keys'};
assert(press({key:'d',target:keyboardTarget}).stopped);
assert.equal(input.read().x,1);
press({key:'d',target:keyboardTarget},'keyup');still();
active=false;
assert(!press({code:'KeyD'}).prevented);active=true;still();
press({key:' '});assert(input.read().dash);still();
console.log('安卓双指、轻推、边缘起滑、取消、失焦与键盘输入通过。');
