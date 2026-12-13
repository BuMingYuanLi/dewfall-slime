import { makeChunk } from './terrain.js';
import { paintGround,prepareGround,GROUND_W,GROUND_H } from './ground.js';

self.onmessage = async ({data}) => {
  const { seed, stage, cells } = data;
  const chunks=cells.map(([x,y])=>makeChunk(seed,x,y,stage));
  const transfer=[];
  if(typeof OffscreenCanvas!=='undefined'){
    await prepareGround(stage);
    for(const chunk of chunks){
      try {
        const canvas=paintGround(new OffscreenCanvas(GROUND_W,GROUND_H),chunk);
        chunk.texture=canvas.transferToImageBitmap();
        transfer.push(chunk.texture);
      }catch{
        break;
      }
    }
  }
  self.postMessage(chunks,transfer);
};
