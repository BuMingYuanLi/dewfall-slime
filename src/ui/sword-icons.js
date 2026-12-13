// 魔王兔的剑术纹章。透明底、深色外沿、亮色切面，适配选牌和微缩技能槽。
const ink='#271c3b',milk='#fffde0',sun='url(#gold)',tint='url(#enamel)';
const path=(d,f=tint,s=ink,w=4)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const facet=(d,f=milk)=>path(d,f,'none',0);
const line=(d,s=milk,w=3)=>path(d,'none',s,w);
const group=(x,y,a,k,d)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')">'+d+'</g>';
const spark=(x,y,k=1)=>group(x,y,0,k,path('M0 -14 3 -4 13 0 3 4 0 14 -3 4 -13 0 -3 -4Z',sun,ink,2.6)+facet('M0 -8 2 0 0 5 -2 0Z'));
const stone=(x,y,k=1)=>group(x,y,0,k,path('M0 -11 9 -1 0 11 -9 -1Z')+
  facet('M0 -9 -6 -1 0 1 4 -2Z')+facet('M0 1 6 -1 0 8Z','#38245e'));
const blade=(x,y,a,k)=>group(x,y,a,k,
  path('M-5 16 -5 34 0 39 5 34 5 16Z','#be4344')+
  line('M-4 25 4 29 M-4 31 2 34',sun,2.4)+
  path('M-8 18 -8 -25 0 -45 8 -25 8 18Z')+
  facet('M0 -39 0 12 -6 15 -6 -24Z')+
  facet('M1 -19 5 9 1 15Z','#372043')+
  path('M-20 10 -7 14 0 10 7 14 20 10 15 21 5 20 0 24 -5 20 -15 21Z',sun,ink,3.2)+
  stone(0,17,.62));
const feather=(x,y,a,k)=>group(x,y,a,k,
  path('M-11 29 Q-26 -12 23 -39 L21 -19 13 -10 19 -11 13 4 3 10 9 10 Q6 23 -11 29Z')+
  line('M-12 30 Q-8 5 15 -23',milk,4)+facet('M-9 13 -13 -7 -4 4Z')+
  facet('M-7 20 4 9 7 11Z',sun));
const crescent=(x,y,a,k)=>group(x,y,a,k,
  path('M-36 -28 Q14 -30 39 26 Q27 -40 -36 -28Z')+
  facet('M-21 -29 Q14 -34 31 4 Q17 -24 -21 -29Z'));
const crown=()=>path('M14 38 33 47 47 21 63 47 82 38 74 70 Q48 78 22 70Z',sun)+
  path('M21 65 Q47 71 75 65 L74 74 Q48 80 22 74Z',sun,ink,3)+stone(47,52,1.16)+
  facet('M25 47 31 57 34 50 28 51Z');
const marks={
  royalWhirl:()=>path('M7 47 Q9 7 48 6 Q80 5 90 37 L76 26 76 38 Q42 5 13 57Z')+
    path('M89 49 Q86 90 45 90 Q12 90 7 58 L21 68 21 55 Q50 88 86 38Z','#fa3750')+
    line('M16 30 Q43 2 71 19 M81 65 Q58 91 28 77',milk,3)+blade(48,47,56,.83)+spark(24,47,.73),
  citrus:()=>crescent(47,45,10,1.04)+blade(46,51,43,1.14)+
    path('M8 44 Q27 78 80 46 Q47 86 8 58Z',sun)+facet('M13 53 Q28 69 57 60 Q30 75 13 53Z')+spark(73,72,.77),
  bladeWave:()=>path('M11 9 Q67 18 86 63 L65 51 Q55 74 15 85 Q60 46 11 9Z')+
    facet('M28 19 Q75 48 33 74 Q61 43 28 19Z')+
    path('M9 44 33 38 26 47 37 50 9 59 17 50Z',sun,ink,3)+spark(73,23,.93),
  bladeRing:()=>path('M12 50 Q6 13 48 9 Q81 7 88 37 L72 30 69 43 Q54 11 24 37Z')+
    path('M85 46 Q92 81 49 88 Q16 89 8 59 L25 65 27 53 Q44 84 73 60Z')+
    line('M22 27 Q47 3 75 24 M73 70 Q49 92 23 71',milk,3)+blade(48,48,47,.7),
  bladeRain:()=>blade(20,40,190,.61)+blade(76,40,190,.61)+blade(48,49,190,1.03)+
    spark(25,73,.8)+spark(70,71,.62)+line('M14 86 31 81 M61 82 76 86',sun,4),
  bladeBreak:()=>path('M6 41 34 57 47 32 56 57 86 33 74 60 90 64 64 79 72 90 44 79 23 86 30 72 6 69 19 60Z')+
    facet('M19 56 37 64 51 53 55 65 75 54 62 71 48 67 34 74Z')+blade(46,36,152,.92),
  bladeWeak:()=>blade(47,47,32,1.04)+path('M13 34 35 44 47 56 59 44 82 34 72 58 47 78 23 58Z')+
    facet('M20 44 46 61 72 45 47 70Z')+line('M13 20 32 30 M64 67 82 77',sun,5),
  bladeDrain:()=>path('M40 8 Q14 42 48 39 Q77 35 71 77 Q66 50 42 62 Q10 74 7 43 Q6 22 40 8Z')+
    facet('M21 24 Q11 48 47 46 Q26 58 17 46 Q12 36 21 24Z')+stone(49,51,1.14)+
    path('M70 7 Q67 18 82 31 Q96 53 67 61 Q53 44 60 34Z',sun)+
    facet('M71 22 Q89 42 75 50 Q79 40 71 22Z')+spark(26,76,.9),
  bladeEcho:()=>crescent(46,57,21,.98)+blade(30,43,38,.8)+blade(53,53,38,.96)+spark(75,67,.68),
  swordForce:()=>path('M47 84 13 51 C-6 17 29 4 47 28 C67 5 101 18 82 51Z')+
    facet('M13 34 Q17 14 36 24 Q20 24 16 43Z')+blade(48,47,0,.92)+spark(78,22,.67),
  swordTempo:()=>path('M39 9 76 9 53 41 84 33 23 87 40 51 13 56Z')+
    facet('M45 14 66 14 39 38Z')+line('M7 69 25 67 M9 34 22 32',sun,5)+spark(63,68,.96),
  swordRange:()=>line('M12 52 53 11 M41 85 85 41',ink,10)+line('M12 52 53 11 M41 85 85 41',sun,5)+
    blade(46,50,45,1.32)+spark(77,19,.87),
  swordEdge:()=>path('M47 6 59 30 87 17 74 45 90 61 62 63 60 90 40 72 13 83 23 57 6 41 34 35Z',sun)+
    stone(48,48,2.14)+spark(61,28,.91),
  swordBlood:()=>path('M47 6 Q40 23 22 42 C-8 84 62 107 78 69 Q86 49 65 35Z')+
    facet('M42 25 Q12 57 38 72 Q24 55 42 25Z')+
    path('M52 35 64 35 64 48 77 48 77 60 64 60 64 73 52 73 52 60 39 60 39 48 52 48Z',sun,ink,3),
  swordGuard:()=>path('M48 5 Q67 17 85 17 Q84 68 48 89 Q12 69 11 17 Q30 17 48 5Z',sun)+
    path('M48 16 75 25 Q71 62 48 77 Q23 61 21 25Z')+
    facet('M26 28 47 20 46 69 Q32 55 26 28Z','#abe6ff')+stone(48,45,1.49),
  swordFocus:()=>crown()+path('M16 81 49 43 54 49 81 10 56 59 50 54Z',milk,ink,2.6)+spark(76,18,.8),
  swordFlow:()=>feather(54,46,17,1.18)+feather(31,50,-20,.71)+
    path('M8 75 Q40 78 78 49 Q57 83 17 86Z',sun,ink,3)+spark(69,77,.73)
};
const colors={
  royalWhirl:['#82eeff','#1951f4'],citrus:['#74ffcb','#047483'],bladeWave:['#70fcff','#3567de'],bladeRing:['#89ffca','#037654'],
  bladeRain:['#d8c5ff','#5d50ca'],bladeBreak:['#ff9d57','#d82a36'],bladeWeak:['#df90fb','#712197'],
  bladeDrain:['#ff94aa','#ae164b'],bladeEcho:['#9cbbff','#4343c6'],
  swordForce:['#ffac9c','#d72e48'],swordTempo:['#fff78a','#ff6e2b'],swordRange:['#7cfbe9','#18799a'],
  swordEdge:['#ffadf5','#c22488'],swordBlood:['#ff818d','#af133a'],swordGuard:['#83d6ff','#3e4eac'],
  swordFocus:['#eeabff','#680f8c'],swordFlow:['#a6ffb2','#168567']
};
const cache=new Map();
function gradient(id,bright,deep){
  return '<linearGradient id="'+id+'" x1="25%" y1="0%" x2="67%" y2="100%"><stop stop-color="#ffffff"/><stop offset=".32" stop-color="'+bright+'"/><stop offset=".6" stop-color="'+bright+'"/><stop offset="1" stop-color="'+deep+'"/></linearGradient>';
}

export function swordIcon(id){
  if(!Object.hasOwn(marks,id))return '';
  if(!cache.has(id)){
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="192" height="192"><defs>'+
      gradient('gold','#ffd359','#c24d25')+gradient('enamel',...colors[id])+
      '</defs><g stroke-linejoin="round" stroke-linecap="round">'+marks[id]()+'</g></svg>';
    cache.set(id,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg));
  }
  return cache.get(id);
}
