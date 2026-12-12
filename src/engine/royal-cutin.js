// 王权出刀特写。所有运动以调用端提供的动画进度为准，不接触游戏时钟。
const black='#190e1a',hair='#52212a',hot='#ff2142',pale='#fff6c0',gold='#ffb238';
const unit=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-(1-unit(x))**3;
const smooth=x=>{const u=unit(x);return u*u*(3-2*u);};
const paths=new Map();
function art(c,d,color,rim,width=2){
  let p=paths.get(d);
  if(!p){
    p=typeof Path2D==='function'?new Path2D(d):d.match(/[MLCQZ][^MLCQZ]*/g).map(part=>[
      {M:'moveTo',L:'lineTo',C:'bezierCurveTo',Q:'quadraticCurveTo',Z:'closePath'}[part[0]],
      part.slice(1).trim().split(/\s+/).filter(Boolean).map(Number)]);
    paths.set(d,p);
  }
  if(Array.isArray(p)){
    c.beginPath();for(const [f,v] of p)c[f](...v);p=null;
  }
  if(color){c.fillStyle=color;if(p)c.fill(p);else c.fill();}
  if(rim){c.lineWidth=width;c.strokeStyle=rim;if(p)c.stroke(p);else c.stroke();}
}
function line(c,color,w,x,y,...rest){
  c.beginPath();c.moveTo(x,y);
  for(let i=0;i<rest.length;i+=2)c.lineTo(rest[i],rest[i+1]);
  c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function oval(c,x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
}
function gleam(c,x,y,r,color){
  c.save();c.translate(x,y);c.scale(r,r);
  art(c,'M-2 0 L-.2 -.17 L0 -1.3 L.16 -.15 L2 0 L.2 .14 L0 1.3 L-.18 .16Z',color);
  c.restore();
}
function wash(c,top,bottom,a,b,d){
  const g=c.createLinearGradient(0,top,0,bottom);
  g.addColorStop(0,a);g.addColorStop(.54,b);g.addColorStop(1,d);return g;
}

// 眼眶坐标从内眼角指向外眼角。上睑单独压下，虹膜始终保持完整圆弧。
function eye(c,s,u,open,fire){
  c.save();c.translate(s===1?93:-89,-7+s*1.6);c.scale(s*(s===1?1:.97),1);
  const a=23-open*43,b=21-open*46;
  art(c,'M-69 12 Q-49 -21 2 -35 Q49 -48 72 -32 L46 1 L7 25 L-32 29Z','#e89083');
  art(c,'M-59 22 Q-16 42 39 25 L56 15 L36 34 L-10 38Z','#f3a486');
  for(let k=0;k<6;k++)line(c,'#c26962',1.37,23+k*5,31-k*1.8,19+k*5,39-k*2);
  function lid(){
    c.beginPath();c.moveTo(-62,14);
    c.bezierCurveTo(-26,30-open*41,19,b-7,59,1-open*22);
  }
  c.save();lid();c.quadraticCurveTo(46,20,16,24);
  c.quadraticCurveTo(-15,31,-62,14);c.closePath();c.clip();
  c.fillStyle=wash(c,-23,25,'#856382','#f2dbda','#fff9e9');c.fillRect(-65,-40,129,85);
  c.save();c.translate(-11+s*(1-ease((u-.1)/.22))*13,1+(1-open)*10);
  oval(c,0,0,31.5,33.5,'#2b101e');
  oval(c,0,0,28.8,31, wash(c,-22,24,'#3c1125','#d33b10','#ffca22'));
  art(c,'M-26 -3 Q-19 12 -8 13 L-11 3 L1 12 L16 6 L11 14 Q24 8 27 -5 Q26 25 0 30 Q-25 24 -26 -3Z','#ff9e12');
  art(c,'M-21 8 L-12 16 L-15 9 L-4 15 L1 10 L5 16 L18 9 L17 15 L23 10 Q19 25 0 25 Q-12 25 -21 8Z','#ffed66');
  for(let i=-3;i<=3;i++){
    const k=i*.4;
    line(c,'#d96916',1.25,Math.sin(k)*21,Math.cos(k)*21,Math.sin(k)*27,Math.cos(k)*27);
  }
  const pupil=1-.23*fire;
  oval(c,0,-1,13*pupil,19*pupil,'#44111b');oval(c,0,-2,8*pupil,16*pupil,'#180f1a');
  art(c,'M-3 14 L0 8 L2 13 L7 14 L1 17 L0 23 L-2 16 L-6 16Z','#ff7220');
  oval(c,-14*s,-6,6.1,5.2,'#fffcea');oval(c,13*s,7,2.9,2.75,pale);
  gleam(c,17*s,1,3+fire*4,pale);
  c.restore();
  lid();c.strokeStyle='#5218356e';c.lineWidth=13;c.stroke();c.restore();
  lid();c.lineTo(73,-11-open*23);c.lineTo(54,-8-open*21);c.lineTo(62,-20-open*18);
  c.quadraticCurveTo(48,-10-open*24,31,b-8);
  c.quadraticCurveTo(-9,a-7,-62,14);c.closePath();c.fillStyle=black;c.fill();
  art(c,'M-56 16 L-34 22 M19 24 Q42 20 51 7 L59 6 M45 14 L54 12',null,'#511f2c',2.2);
  c.save();c.translate(0,3*open);
  art(c,'M-70 -7 Q-27 -58 57 -60 Q12 -58 -29 -27 Q-52 -6 -70 -7Z','#521926',black,1.7);
  art(c,'M-65 -4 Q-56 -11 -52 -17 M-46 -11 Q-25 -27 4 -32',null,'#a95654',1.7);
  c.restore();
  if(open>.5){
    const blink=Math.sin(Math.PI*unit((u-.19)/.44));
    c.save();c.globalAlpha*=.73*blink;
    gleam(c,-5,4,7,pale);
    line(c,'#ffdb68',1.5,20,3,69,-2,41,2);c.restore();
  }
  c.restore();
}
function locks(c,s,t,motion){
  c.save();c.scale(s,1);
  c.rotate(.032*motion*s);
  // 颊边碎发和远侧随风抛起的发束分层。
  art(c,'M151 -205 Q238 -146 250 -60 C271 40 391 -32 522 -124 Q433 -18 333 37 Q404 23 485 -9 C409 43 331 101 239 72 Q266 113 330 154 Q197 141 162 -18Z','#351522',black,4);
  art(c,'M209 -95 C248 14 313 17 457 -75 Q300 56 248 20 Q271 60 377 35 Q279 99 202 -10Z','#77302a');
  art(c,'M236 -16 Q278 57 396 -9 L322 25 L344 22 Q274 62 236 -16Z','#b35232');
  art(c,'M239 -116 Q282 52 497 -121 M288 51 Q354 69 485 -9',null,'#e04a35',3);
  c.save();c.rotate(-.085*motion);
  art(c,'M190 -82 Q240 20 289 74 Q332 123 475 109 Q414 123 306 110 Q348 160 422 189 C296 165 250 119 208 34Z',hair,black,3);
  art(c,'M241 33 Q276 116 412 114 Q331 119 297 105 L313 122 Q266 95 241 33Z','#c3492d');
  art(c,'M251 50 Q319 128 487 71 M248 91 Q324 157 408 156',null,'#fc6c3a',2);
  c.restore();
  c.save();c.translate(159,-120);c.rotate(s*.06+Math.sin(t*7)*.05);
  art(c,'M-30 40 L-39 -43 L-7 -143 Q35 -110 48 -53 L23 29Z','#391421',black,5);
  art(c,'M-18 21 L-16 -92 Q23 -78 23 -22 L12 -6 L16 -26 L1 17Z','#bd463f');
  art(c,'M-29 4 L-4 -14 L32 -8 L34 7 L-24 22Z','#28152b',gold,2.3);
  c.restore();c.restore();
}
function bangs(c,t,sway){
  for(const s of [-1,1]){
    c.save();c.scale(s,1);c.rotate(sway*.028*s);
    art(c,'M107 -185 Q139 -77 166 -48 L149 -58 Q195 45 163 121 Q199 81 197 13 Q214 66 289 109 Q226 52 229 -44 L250 -12 L213 -139 L166 -192Z',hair,black,3);
    art(c,'M200 -106 Q174 -52 191 -18 L181 -25 Q198 26 178 95 Q212 19 200 -106Z','#97402d');
    art(c,'M165 -134 L166 -81 L154 -100 Q168 -46 187 -40 L182 -63 L195 -58 L198 -92Z','#bd5b34');
    art(c,'M209 -65 Q208 33 255 81 M179 -48 Q199 5 176 82',null,'#f4803d',2.15);
    if(s>0){
      art(c,'M203 -97 Q214 9 257 70 M248 40 Q300 113 400 100',null,'#71deff',1.82);
      art(c,'M197 -63 L209 -22 L210 -33 L222 -19 L207 -30Z','#caf4fa');
    }
    c.save();c.translate(169,-111);c.rotate(.29+sway*.06);
    art(c,'M-34 -89 Q-38 -20 -15 9 L4 23 Q25 5 33 -80Z','#241223',black,4);
    art(c,'M-15 -82 L-9 -13 L4 8 L17 -69Z','#a24549');
    art(c,'M-19 -6 Q1 -12 23 -24 L24 -10 L-9 9Z',black,gold,2.4);
    oval(c,-1,-2,6,6,gold);oval(c,-1,-2,3.6,3.6,hot);
    c.restore();
    c.save();c.rotate(.025*Math.sin(t*10+s));
    art(c,'M104 -158 Q140 -98 107 -38 Q173 -107 169 -162Z','#65212a',black,2);
    art(c,'M134 -112 Q151 -101 120 -57 L140 -97Z','#f78538');
    art(c,'M81 -177 Q127 -72 81 -17 M151 -121 Q126 -82 158 -17 Q172 20 135 64',null,'#3c1824',2.7);
    c.restore();c.restore();
  }
  c.save();c.rotate(sway*.05);
  art(c,'M-161 -193 L-145 -82 L-133 -115 Q-132 -76 -72 -33 Q-96 -66 -89 -120 Q-74 -56 -45 -46 L-55 -72 Q-22 -50 -25 -8 Q4 -49 -5 -91 Q21 -60 1 3 Q71 -66 69 -127 Q92 -94 76 -50 Q134 -102 130 -190Z',hair,black,3.65);
  art(c,'M-94 -167 L-73 -97 L-72 -118 Q-46 -85 -37 -91 Q-8 -56 -22 -21 Q-4 -55 -16 -94 L-12 -84 L-34 -171Z','#863629');
  art(c,'M-23 -170 C40 -109 26 -58 9 -8 Q53 -73 45 -111 L51 -91 L59 -144Z','#a2452d');
  art(c,'M-86 -109 L-70 -85 L-72 -97 L-52 -82 L-67 -107Z M-35 -123 L-13 -97 L-18 -114Z M7 -104 L32 -83 L30 -103 L42 -98 L35 -121Z','#cb6636');
  art(c,'M-68 -161 Q-43 -104 -4 -93 M-9 -157 Q53 -57 4 -12 M84 -145 Q99 -111 81 -72',null,'#f28a41',1.95);
  c.restore();
  art(c,'M-118 -149 Q-103 -38 -33 -27 M49 -158 Q73 -82 20 -22',null,black,2.2);
}
function heroine(c,u,sway){
  const open=.055+.945*ease((u-.115)/.18)-.13*smooth((u-.58)/.21);
  const energy=Math.sin(Math.PI*unit((u-.16)/.73));
  for(const s of [-1,1])locks(c,s,u,sway);
  art(c,'M-170 15 Q-202 92 -307 167 L-308 238 L347 227 Q238 119 146 3Z','#161326',hot,4);
  art(c,'M-185 -175 C-218 45 -163 118 -4 180 Q177 132 191 -38 L170 -194Z',wash(c,-94,147,'#b95655','#ffcb99','#ee6a5a'),black,4);
  art(c,'M-161 -62 L-53 -92 L-68 -65 L-28 -36 L-16 -64 L-11 -5 L62 -70 L63 -54 L112 -85 L162 -48 L148 70 L91 108 L53 94 L-23 130 L-140 64Z','#ffddaf');
  art(c,'M-167 -32 L-117 -68 L-51 -75 L-64 -48 L-96 -64 L-173 -3Z M4 -21 L48 -72 L50 -48 L110 -79 L186 -45 L134 -35 L72 -37 L34 -8Z','#d47666');
  art(c,'M-17 13 L-5 -9 L16 4 L18 25 L29 49 L6 62 L16 50 L7 39 L4 18Z','#df836a');
  art(c,'M-3 18 L-3 53 L11 45Z','#fff5ca');
  art(c,'M10 49 L17 51 L12 55 M-10 59 L-2 60',null,'#91373b',1.8);
  art(c,'M-32 95 Q3 83 42 95 L20 101 L-14 100Z','#933341');
  for(const s of [-1,1])eye(c,s,u,open,energy);
  bangs(c,u,sway);
}

// 黑刃剖面保留成片暗部，裂隙沿同一组折点逐段变亮。
function blade(c,u,width){
  const pull=ease((u-.045)/.32),release=smooth((u-.73)/.24);
  c.save();c.translate(122*(1-pull)-160*release,117-25*pull-69*release);
  c.rotate(-.115+.053*pull+.145*release);
  c.fillStyle='#100d1c';c.fillRect(-width,-38,width*2,102);
  c.fillStyle='#381329';c.fillRect(-width,-33,width*2,21);
  c.fillStyle='#68192c';c.fillRect(-width,27,width*2,19);
  c.fillStyle='#ff2743';c.fillRect(-width,-39,width*2,4);
  line(c,pale,2,-width,-37,width,-37);
  let x=-184;
  for(let j=0;x<width;j++){
    const sx=.65+.68*(.5+.5*Math.sin(j*7.89));
    const sy=.7+.3*Math.cos(j*4.29);
    const pulse=.5+.5*Math.sin(u*23+j*7.73);
    c.save();c.translate(x,0);c.scale(sx,(j%2?-1:1)*sy);x+=87*sx;
    art(c,'M0 0 L20 -20 L34 -15 L56 -26 L45 -17 L78 3 L87 0 L78 13 L49 -2 L29 1 L36 -6 L22 -10Z','#6e0c28');
    art(c,'M0 0 L25 -15 L37 -11 L54 -14 L74 6 L87 0 L74 10 L47 -8 L36 -6 L24 -11Z',hot);
    line(c,'#ff3041',2,37,-10,49,-22,55,-22,64,-34);
    line(c,'#da2640',2,74,8,57,18,62,21,51,35);
    c.globalAlpha*=.4+.6*pulse;
    line(c,'#ffb046',1.5+pulse*1.8,0,0,24,-13,35,-9,52,-12,74,8,87,0);
    line(c,'#fffbc3',1.6,47,-11,53,-12,60,-5);
    if(j%3!==0){
      line(c,hot,2.7,25,-11,14,5,23,8,3,22,5,35);
      line(c,pale,1.2,25,-11,14,5,23,8);
    }
    c.restore();
  }
  line(c,'#7feaff',2.4,259,-35,425,-35,466,-36);
  gleam(c,355+118*pull,-36,5+Math.sin(u*8)*2,'#cefaff');
  // 剑格与举剑的黑色手套。指尖一片片压住剑柄，未遮到眼睛。
  c.save();c.translate(-225,0);
  art(c,'M-89 -58 L2 -40 L31 -75 L30 -40 L53 -57 L45 -6 L69 14 L37 17 L34 63 L8 35 L-110 31Z','#14111e','#f14240',3.6);
  art(c,'M14 -25 L39 -40 L26 -9 L48 7 L20 3 L24 35 L5 11Z','#9c1c35');
  art(c,'M8 -4 L19 -21 L29 -3 L19 15Z','#ff4435',gold,2.7);
  gleam(c,19,-3,7,pale);
  art(c,'M-151 82 L-146 4 L-78 -23 L-18 -17 L-48 53 L-81 95Z','#160c1a','#c83044',4);
  for(let j=0;j<4;j++){
    c.save();c.translate(-122+j*29,-13-j*4+6*(1-pull));c.rotate(-.27+.085*j);
    art(c,'M-16 43 L-19 -4 L-8 -32 L14 -52 L8 -28 L17 -7 L12 31 L-3 49Z','#17111f','#06040e',3.3);
    art(c,'M-15 4 L-7 -29 L10 -45 L0 -25 L11 -3 L-4 -12Z','#53273d');
    art(c,'M-14 11 L-1 1 L10 9 L8 20 L1 12Z','#852037');
    art(c,'M11 -46 L4 -28 L13 -11 L10 -2 M-14 9 L-3 3 L7 7',null,'#ff5440',2.3);
    c.restore();
  }
  art(c,'M-80 67 L-72 34 L-35 12 L1 16 L-21 33 L-36 61Z','#211320','#070511',4);
  art(c,'M-63 35 L-31 16 L-4 17 L-26 22 L-37 37Z','#a42d3f');
  c.restore();c.restore();
}

function border(c,span,h,offset){
  c.beginPath();
  const n=37;
  for(const side of [-1,1])for(let j=0;j<=n;j++){
    const x=side*(span-2*span*j/n);
    const ragged=(j*19%13)-5+(j%8===3?17:0);
    const y=side*(h+ragged)-x*.039;
    if(side===-1&&!j)c.moveTo(x,y);else c.lineTo(x,y);
    if(j%6===2)c.lineTo(x+side*offset,y-10*side);
  }
  c.closePath();
}
function cinders(c,span,t,front){
  const n=front?31:59;
  c.save();
  for(let i=0;i<n;i++){
    const f=(i*.618+(front?.35:.9)*t)%1;
    const x=(f*2-1)*span,y=((i*127+700-t*89)%338)-169-x*.083;
    if(front&&Math.abs(x)<176&&Math.abs(y)<44)continue;
    const len=(front?14:60)*(1+i%5*.43);
    c.fillStyle=i%3?'#ff3041':front?'#ffba4d':'#46091d';
    c.beginPath();c.moveTo(x,y);c.lineTo(x-len,y+len*.21);
    c.lineTo(x-6,y+4+i%4);c.fill();
    if(front&&i%3===0)gleam(c,x,y,2+i%6,'#ffdd88');
  }
  c.restore();
}

// w、h 是逻辑像素。保留调用端的像素密度和画布状态，首尾不覆盖战场。
export function drawCutIn(c,w,h,u){
  if(!(u>0&&u<1&&w>0&&h>0))return;
  const t=unit(u),enter=ease(t/.19),exit=smooth((t-.79)/.21);
  const fade=smooth(t/.10)*(1-smooth((t-.84)/.16));
  const scale=Math.min(w/722,h/466),span=w/(2*scale)+3;
  c.save();c.globalAlpha*=fade;
  c.fillStyle='#12051d85';c.fillRect(0,0,w,h);
  c.translate(w*.5,h*.5);c.scale(scale,scale);
  c.lineJoin='round';c.lineCap='round';
  const height=143*(.4+.6*enter-.32*exit);
  c.beginPath();c.rect(-span+2*span*exit,-230,span*2*(enter-exit),460);c.clip();
  border(c,span,height+8,29);c.fillStyle='#e41236';c.fill();
  c.strokeStyle='#31081a';c.lineWidth=4;c.stroke();
  border(c,span,height,46);c.clip();
  c.fillStyle=wash(c,-150,160,'#100815','#aa0b24','#180717');
  c.fillRect(-span,-230,span*2,460);
  cinders(c,span,t,false);
  const thrust=ease((t-.13)/.28),sway=Math.sin(9*t)*.52+Math.sin(16*t)*.32;
  c.save();c.translate(-96*(1-enter)+12*thrust-23*exit,12*(1-enter)-3*thrust);
  const zoom=.94+.075*thrust+.044*t;
  c.scale(zoom,zoom);c.rotate(-.037+.02*thrust);
  heroine(c,t,sway);c.restore();
  blade(c,t,span+250);
  cinders(c,span,t,true);
  if(t>.73){
    const y=130-310*smooth((t-.73)/.27);
    line(c,'#fc133d',16,-span,y+66,span,y-73);
    line(c,'#ffde87',3,-span,y+56,span,y-80);
  }
  c.restore();
}
