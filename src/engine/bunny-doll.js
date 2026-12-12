// 整备页和 HUD 保留独立半身像。战场只使用 chibi-swordswoman.js 的小人。
import {shape as s,ink,sky,gold,ivory,plate} from './figure-ink.js';
import {head,pony} from './royal-face.js';
export {drawDoll} from './chibi-swordswoman.js';
const ocean='#2044a3',navy='#142344',blue='#3885dd',edge='#597598';
function jacket(c){
  // 蓝里翻领长外套、斜背带、银扣及短褶裙。
  s(c,'M-12 -24 Q-23 -21 -20 -11 L-16 1 L-23 17 L-11 18 L-14 23 L-1 20 L5 23 L12 17 L20 17 L15 5 L13 -15 L8 -23Z',navy,ink,2);
  s(c,'M-11 0 L14 -3 L24 16 L14 17 L11 22 L3 20 L-6 22 L-13 19 L-19 20Z','#26366c',ink,1.6);
  s(c,'M-13 17 L-7 4 L-9 19 L-3 16 L0 4 L1 17 L7 18 L5 3 L12 15 L11 19 L17 15 L10 1 L20 12 L19 8 L16 -3 L-9 -1Z','#0d1432',null);
  s(c,'M-16 16 L-9 19 L0 17 L7 19 L12 16 L21 14',null,blue,1.45);
  s(c,'M-8 -22 L-8 -30 L6 -28 L8 -15 L2 -9Z','#e8b196',ink,1.35);
  s(c,'M-16 -18 L-9 -19 L5 -10 L12 -16 L14 7 L-4 10 L-19 14 L-14 2Z','#111c36',ink,1.8);
  s(c,'M-17 -12 L-6 -10 L2 -3 L-5 8 L-17 13 L-10 1Z','#233e60',null);
  s(c,'M-20 -10 L-24 -21 L-14 -27 L-7 -23 L7 -15 L13 -21 L16 -17 L8 -8 L3 -6 L-13 -16Z','#1f4b78',ink,1.7);
  s(c,'M-24 -21 Q-12 -25 5 -11 L13 -18',null,sky,2.4);
  s(c,'M-11 -18 L6 0 L19 12 M5 -8 L9 4',null,gold,1.07);
  s(c,'M-15 4 L15 -3 L16 2 L-15 9Z','#131729',ink,1.1);
  s(c,'M4 0 L10 -2 L12 3 L6 5Z','#364c63',ivory,1.46);
  s(c,'M-1 -12 L5 -15 L9 -10 L5 -4Z','#18bfce',gold,1);
  s(c,'M-13 6 L-4 4 L-2 9 L-12 12Z',edge,ink,1.3);
  s(c,'M-22 12 L-11 9 L-12 14 L-20 16Z',ocean,sky,1);
}
let portrait;
export function dollPortrait(){
  if(portrait)return portrait;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=320;
  const c=canvas.getContext('2d');c.lineCap=c.lineJoin='round';
  c.scale(3.75,3.75);c.translate(42,49);
  pony(c,0,0,.26,.1);
  c.save();c.translate(0,40);jacket(c);c.restore();
  head(c,0,0,-.064,.045,false);
  portrait=canvas.toDataURL('image/png');return portrait;
}
