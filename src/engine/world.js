import {clearSite} from './duel.js';
import { SIZE, key, cell, makeChunk } from './terrain.js';

export class World {
  constructor(seed, stage,arena=0) {
    this.seed=seed;this.sites=[];
    this.stage=stage;
    this.chunks=new Map();
    this.pending=new Set();
    this.opened=new Set();
    this.pickups=new Map();
    this.workers=[];
    this.streamKey='';
    this.active=[];
    this.barriers=[];
    this.disposed=false;
    this.nextWorker=0;
    if(arena){
      this.arena=arena;
      for(const side of [-1,1]){
        const lo=Math.min(side*arena,side*(arena+160)),hi=lo+160;
        this.barriers.push({left:lo,right:hi,top:-arena-160,bottom:arena+160},
          {left:-arena-160,right:arena+160,top:lo,bottom:hi});
      }
      return;
    }
    this.put(makeChunk(seed,0,0,stage));
    for (let i=0; i<Math.min(3,Math.max(1,(navigator.hardwareConcurrency || 2)-1)); i++) {
      try {
        const worker=new Worker(new URL('./terrain-worker.js',import.meta.url),{type:'module'});
        worker.onmessage=({data})=>data.forEach(chunk=>this.put(chunk));
        worker.onerror=()=>{
          worker.terminate();
          this.workers=this.workers.filter(entry=>entry!==worker);
          for (const id of this.pending) {
            const [x,y]=id.split(',').map(Number);
            this.put(makeChunk(this.seed,x,y,this.stage));
          }
        };
        this.workers.push(worker);
      } catch { break; }
    }
  }

  put(chunk) {
    this.pending.delete(chunk.key);
    const tooFar=Math.abs(chunk.cx-(this.cx??0))>(this.rx??3)+1||Math.abs(chunk.cy-(this.cy??0))>(this.ry??3)+1;
    if (this.disposed || tooFar) {
      chunk.texture?.close();
      return;
    }
    this.chunks.get(chunk.key)?.texture?.close();
    for(const site of this.sites)clearSite(chunk,site);
    this.chunks.set(chunk.key,chunk);
    this.dirty=true;
  }

  stream(x,y,width,height) {
    if(this.arena)return this.active;
    const cx=cell(x),cy=cell(y);
    this.cx=cx;
    this.cy=cy;
    // The safety ring keeps both visible terrain and nearby collision shapes
    // ready when the camera is widened or the player dashes across a seam.
    const rx=Math.min(7,Math.ceil(width/2/SIZE)+1), ry=Math.min(6,Math.ceil(height/2/SIZE)+1);
    this.rx=rx;this.ry=ry;
    const signature=key(cx,cy)+':'+rx+','+ry;
    if (signature===this.streamKey && !this.dirty) return this.active;
    const firstView=!this.streamKey;
    this.streamKey=signature;
    for (const [id,chunk] of this.chunks) {
      if (Math.abs(chunk.cx-cx)>rx+1 || Math.abs(chunk.cy-cy)>ry+1) {
        chunk.texture?.close();
        this.chunks.delete(id);
      }
    }
    const waiting=[];
    this.active=[];
    for(let j=cy-ry;j<=cy+ry;j++) for(let i=cx-rx;i<=cx+rx;i++) {
      const id=key(i,j);
      // 宽屏出生点可能落在区块角上。首帧确保可见范围就绪，屏幕外仍交给工作线程。
      const visible=firstView&&i*SIZE<x+width/2&&(i+1)*SIZE>x-width/2
        &&j*SIZE<y+height/2&&(j+1)*SIZE>y-height/2;
      if((visible||Math.abs(i-cx)<=1&&Math.abs(j-cy)<=1)&&!this.chunks.has(id))
        this.put(makeChunk(this.seed,i,j,this.stage));
      if(this.chunks.has(id)) this.active.push(this.chunks.get(id));
      else if(!this.pending.has(id)) waiting.push([i,j]);
    }
    const batches=this.workers.map(()=>[]);
    for(const coords of waiting) {
      if(!batches.length) {
        const [i,j]=coords;
        this.put(makeChunk(this.seed,i,j,this.stage));
        this.active.push(this.chunks.get(key(i,j)));
      } else {
        this.pending.add(key(...coords));
        batches[this.nextWorker++%batches.length].push(coords);
      }
    }
    batches.forEach((cells,i)=>{
      if(cells.length) this.workers[i].postMessage({seed:this.seed,stage:this.stage,cells});
    });
    this.barriers=this.duelWalls||this.active.flatMap(chunk=>chunk.barriers);
    this.dirty=false;
    return this.active;
  }

  addPickup(item) {
    const id=key(cell(item.x),cell(item.y));
    if(!this.pickups.has(id)) this.pickups.set(id,[]);
    this.pickups.get(id).push(item);
  }

  nearbyPickups(left,top,right,bottom) {
    const list=[];
    for(let y=cell(top);y<=cell(bottom);y++) for(let x=cell(left);x<=cell(right);x++){
      const id=key(x,y), bucket=this.pickups.get(id);
      if(bucket) list.push([id,bucket]);
    }
    return list;
  }

  dispose() {
    this.disposed=true;
    this.workers.forEach(worker=>worker.terminate());
    for(const chunk of this.chunks.values())chunk.texture?.close();
    this.chunks.clear();
  }
}
