import {estimateDraft} from './dps-preview.js';
self.onmessage=({data:{id,snapshot,options}})=>{
  self.postMessage({id,deltas:estimateDraft(snapshot,options)});
};
