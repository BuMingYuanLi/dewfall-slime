// 人形剑士，头部坐标以眉心为原点。
import {shape as s,oval as o,plate,ink,sky,gold,ivory} from './figure-ink.js';
const hair='#623739',warm='#a96650',light='#e49b72',deep='#301e32';
function ear(c){
  s(c,'M-3 4 C-6 -5 -6 -18 2 -38 Q9 -26 7 -16 L9 -19 Q8 -6 3 4 L0 8Z',deep,ink,1.45);
  s(c,'M-3 0 Q-3 -18 2 -35 Q4 -19 2 -10 L6 -15 L3 -2Z',warm,null);
  s(c,'M-1 -1 Q-3 -14 2 -28 L1 -18 L3 -21 Q4 -9 1 -2Z','#c4787c',null);
  s(c,'M-4 -5 Q-5 -18 2 -36',null,'#eab28d',1.12);
  s(c,'M-4 2 L-5 -1 L5 -3 L4 0Z',gold,ink,.8);
}
function tail(c){
  s(c,'M0 1 Q-20 -10 -32 18 C-40 40 -44 56 -64 65 Q-43 61 -34 39 Q-42 68 -68 75 Q-32 71 -22 34 Q-24 51 -37 60 Q-20 55 -14 26 Q-11 11 3 8Z',deep,ink,1.5);
  s(c,'M-1 2 Q-18 -6 -31 20 Q-36 46 -49 55 C-31 44 -32 25 -19 16 Q-28 31 -31 49 Q-21 37 -16 21 Q-11 9 0 7Z',hair,null);
  s(c,'M-4 3 Q-21 0 -29 22 Q-20 10 -15 10 L-20 16Z',warm,null);
  s(c,'M-8 3 Q-23 5 -32 24 M-26 30 Q-30 56 -54 69',null,'#facaa2',.88);
  s(c,'M-15 15 Q-19 38 -30 50 M-27 11 Q-33 16 -38 40',null,'#be7771',1.22);
  s(c,'M-7 9 L-10 2 L-4 -2 L2 2 L0 9Z',ink,ink,1);
  s(c,'M-10 2 L-6 9 L-4 8 L-8 1Z',gold,null);
  o(c,-4,4,2.4,2.7,sky,ink,1);
}
export function pony(c,x,y,wind,t){
  c.save();c.translate(x-10,y-12);c.rotate(.03+wind+.039*Math.sin(t*4));
  plate(c,'high-pony',-71,-8,80,87,tail);c.restore();
  c.save();c.translate(x+14,y-6);c.scale(-.61,.66);c.rotate(-.95-wind*.38);
  plate(c,'high-pony',-71,-8,80,87,tail);c.restore();
}
function eye(c,x,y,size,blink){
  c.save();c.translate(x,y);c.scale(size,Math.abs(size));
  if(blink){s(c,'M-5 1 Q-1 4 4 0',null,ink,1.55);c.restore();return;}
  s(c,'M-4 -2 Q-2 -3 3 -2 Q5 6 -1 6 Q-5 5 -4 -2Z','#fffef3',null);
  o(c,.64,1.75,3.36,4.35,'#123953','#211832',.85);
  s(c,'M-2 2 Q1 5 3 1 Q3 6 0 5 Q-2 5 -2 2Z','#47dce9',null);
  o(c,.8,1.05,1.39,2.8,'#08142b');
  o(c,1.91,-.67,1.18,1.23,'#ffffff');o(c,-.65,3.76,.67,.71,'#eeffff');
  s(c,'M-7 -5 L-4 -4 Q0 -5 4 -2 L4 -.58 C1 -2 -2 -3 -4 0 L-5 2 L-5 -1 L-7 -2 L-5 -2Z','#23142a',null);
  c.restore();
}
function face(c,blink){
  s(c,'M-17 -3 C-18 -25 13 -24 18 -8 L18 6 L19 10 L16 11 L13 16 L6 20 Q-3 18 -9 11 L-14 11Z','#f4c7ab',ink,1.5);
  s(c,'M-9 -3 Q2 -8 15 -5 L17 7 L15 12 L6 18 Q-5 14 -7 7Z','#ffe5c6',null);
  s(c,'M-2 8 L-5 10 M1 8 L-1 10 M13 8 L12 9',null,'#e99c96',.77);
  s(c,'M2 12 Q5 11 7 12 M10 7 L9 7',null,'#925450',.86);
  s(c,'M-8 -6 L1 -4 M11 -4 L16 -6',null,deep,1.25);
  eye(c,-2,1.2,1.12,blink);eye(c,12.6,.97,.79,blink);
  // 两边刻意留出不同长度的鬓发，露出眉眼和下颌。
  s(c,'M-18 5 L-22 9 L-20 -4 L-23 -2 C-22 -14 -12 -24 1 -22 Q20 -22 21 -4 L24 5 L17 -1 L16 -6 Q13 -8 11 -12 Q12 -3 6 3 L6 -4 L-2 0 L3 -10 Q-2 -5 -10 -1 L-12 8 Q-12 19 -3 28 Q-16 22 -17 10 L-19 14Z',hair,deep,1.45);
  s(c,'M-22 -6 Q-15 -23 2 -21 Q18 -20 20 -7 Q14 -19 9 -14 Q9 -10 7 -6 Q5 -16 -4 -10 Q-15 -7 -16 4 L-17 -1 L-20 4Z','#87504a',null);
  s(c,'M-18 -8 Q-12 -20 -1 -20 L-7 -16 L-3 -16 L-14 -8 L-12 -13Z',warm,null);
  s(c,'M-16 -11 L-11 -15 L-12 -12 L-7 -15 L-11 -10Z M-1 -14 L6 -17 L3 -13 L4 -15Z M11 -16 Q16 -16 18 -10Z',light,null);
  s(c,'M-18 0 Q-13 -10 1 -17 M-11 0 Q-6 -2 1 -11 M-14 6 Q-15 15 -9 20 M4 -5 Q8 -10 8 -16 M16 -9 L20 -3',null,'#c98160',.87);
  s(c,'M-18 -13 Q-9 -23 2 -22 M7 -21 Q17 -19 20 -10',null,'#ffe0ad',1.15);
  s(c,'M-14 1 L-11 6 L-13 11 L-16 6Z',gold,deep,.9);o(c,-13.4,6,1.28,1.48,sky);
}
export function head(c,x,y,tilt,lag,blink){
  c.save();c.translate(x,y);c.rotate(tilt);
  for(const side of [-1,1]){
    c.save();c.translate(side*10,-15);c.rotate(side*(side===1?.51:.26)-lag);
    plate(c,'ears',-9,-41,21,52,ear);c.restore();
  }
  plate(c,blink?'blink':'face',-25,-26,53,58,p=>face(p,blink));c.restore();
}
