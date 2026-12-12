import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {voices} from '../src/ui/voices.js';
import {actives} from '../src/data/skills.js';
import {attacks} from '../src/engine/boss-combat.js';
const read=file=>readFileSync(new URL('../assets/audio/'+file,import.meta.url));
const index=JSON.parse(read('clips.json'));
const bank=read('foley.wav');
assert.equal(bank.toString('ascii',0,4),'RIFF');
const hz=bank.readUInt32LE(24);
assert.equal(bank.readUInt16LE(22),1);
assert.equal(bank.readUInt16LE(34),16);
let end=0;
for(const [name,[start,length]] of Object.entries(index)){
  assert(start>=end&&length>0,name);
  end=start+length;
  const a=44+2*Math.round(start*hz),b=44+2*Math.round(end*hz);
  assert(b<=bank.length,name);
  let peak=0;
  for(let i=a;i<b;i+=2)peak=Math.max(peak,Math.abs(bank.readInt16LE(i)));
  assert(peak>1000&&peak<32767,name);
}
assert.deepEqual(Object.keys(voices).sort(),Object.keys(actives).sort());
for(const [name,rate,layer] of Object.values(voices))assert(index[name]&&rate>0&&(!layer||index[layer]),name);
for(const name of ['forest','desert','city','moon','rain','sand'])assert(index['env_'+name]);
for(const name of ['camp','forest','desert','city','moon','boss','rage'])assert(read(name+'.mp3').length>100000);
for(const name of Object.keys(attacks))assert(index[name]||['twin','trample','doubleLeap','nova','fan','spiral'].includes(name),name);
console.log('Audio bank, peaks, loops, weapons and boss cues passed.');

