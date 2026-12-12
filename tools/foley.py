"""生成单声道短音采样库及索引。所有波形、包络和噪声在本地合成。"""
from score import dest,noise,rng,tau,write,np,sr
import json
clips={}
def tone(a,b,d,v=1,start=0,style='pure',attack=.005,decay=3):
    t=np.arange(round(sr*d))/sr
    f=a*(b/a)**(t/d)
    phase=np.cumsum(f)*tau/sr
    s=np.sin
    y=s(phase)
    if style=='air': y=noise(t,a,b)*.45
    elif style=='metal':y+=.48*s(2.73*phase)+.24*s(4.19*phase)
    elif style=='buzz':y+=.55*s(phase*2)+.37*s(phase*3)+.26*s(phase*5)
    elif style=='arc':y=s(phase+2*s(phase*1.44))*(.75+.25*s(93*t))
    env=np.minimum(1,t/attack)*np.exp(-decay*t/d)*np.minimum(1,(d-t)*65)
    return np.pad(y*v*env,(round(start*sr),0))
def air(lo,hi,d,v=.6,start=0,attack=.008,decay=3):
    return tone(lo,hi,d,v,start,'air',attack,decay)
def add(name,*parts):
    y=np.zeros(max(map(len,parts)))
    for p in parts:y[:len(p)]+=p
    clips[name]=y
def notes(name,keys,spacing=.09,d=.68):
    parts=[]
    for i,k in enumerate(keys):
        f=440*2**((k-69)/12)
        parts.extend([tone(f,f,d,1,spacing*i,'metal',.008,5),tone(f/2,f/2,d,.6,spacing*i+.008)])
    add(name,*parts)
for name,keys in dict(click=[74,81],back=[71,64],select=[74,78,81],level=[69,74,78,81],prize=[74,78,81,86,90],ward=[86,81,90],fusion=[62,69,74,78,81,86,93],win=[62,66,69,74,78,81,78,86],lose=[69,66,64,59,62],xp=[86],relic=[78,81,88],newMap=[62,69,76],pause=[74,69],resume=[69,74]).items():
    notes(name,keys,.19 if name in ('win','lose') else .045 if len(keys)<4 else .084,1.25 if len(keys)>3 else .35)
add('hero',tone(270,670,.107),tone(460,880,.145,.8,.08),air(600,2200,.18,.29))
add('dash',air(350,3100,.36,1,0,.074,3),tone(640,105,.32,.3),tone(155,490,.14,.5))
add('hop',tone(167,306,.094),air(420,1800,.091,.63))
add('mud',tone(178,90,.18),tone(320,520,.08,.8,.04),air(160,870,.27))
add('hit',tone(243,76,.11),air(250,3100,.115,1))
add('crit',clips['hit'],tone(1300,950,.2,.74,0,'metal'))
add('pop',tone(430,96,.17),tone(360,690,.1,.46,.065),air(360,1660,.21))
add('hurt',tone(260,64,.33,1,0,'buzz'),air(120,2400,.29,1.5),tone(364,120,.2,.44,.09))
add('box',air(110,1200,.21,1),tone(150,60,.17),tone(1360,800,.3,.6,.076,'metal'))
add('reroll',*[air(800,6700,.127,.7,i*.053) for i in range(3)])
add('reel',*[tone(1100-i*16,540,.043,.54+i*.022,.043*i+.0026*i*i,'metal',.001) for i in range(22)])
add('magnet',*[tone(200+i*110,460+i*120,.24,.8,i*.067) for i in range(10)],air(220,3200,.98,.9,0,.54,1))
add('boom',tone(132,32,.86,1,0,'buzz'),air(53,480,.98,1.8),air(470,4500,.46,.83))
add('bomb',tone(209,980,.51,1,0,'arc',.37,.75),np.pad(clips['boom'],(int(sr*.51),0)))
add('water',tone(362,792,.105),tone(643,242,.155,.68,.042),air(630,3210,.17,.45))
add('bow',air(1600,6100,.18,1),tone(440,115,.22,.65,0,'buzz'),tone(940,430,.16,.46,.037))
add('leaf',air(400,4300,.31,1,0,.052),tone(113,370,.29,.5),air(1400,5000,.17,.57,.11))
add('ice',*[tone(f,f*.964,.45,.56,i*.038,'metal') for i,f in enumerate([1320,1790,2420,1760])],air(1300,6900,.34,.79))
add('pulse',tone(321,71,.54,1,0,'buzz'),tone(612,134,.34,.72,.05),air(210,1520,.55,1))
add('spark',*[tone(1290-i*92,108,.134,.6,i*.044,'arc') for i in range(4)],air(1200,7800,.23,.99))
add('plant',tone(159,75,.131,1,0,'buzz'),tone(833,560,.16,.42,.08,'metal'),air(210,2210,.18))
add('fire',air(97,938,.52,1.4),tone(360,57,.36,.8,0,'arc'),air(1200,4100,.18,.63))
add('wing',*[air(460,2330,.14,.66,.084*i,.035) for i in range(3)],tone(660,1150,.3,.32))
add('bird',tone(1000,640,.13,.67),tone(1300,1480,.24,.52,.075),air(810,1900,.25,.3))
add('growl',tone(140,59,.61,1,0,'arc'),air(65,590,.57,.98))
add('enemyShot',tone(435,142,.27,.7,0,'arc'),air(260,1770,.17))
add('alert',*[tone(147,147,.54,1,i*.62,'buzz',.054,1.8) for i in range(3)],tone(73,61,2,1,0,'buzz'))
add('boss',clips['boom'],tone(109,59,1.6,1,0,'arc',.13,2))
add('rage',tone(77,240,1.04,1,0,'buzz',.16,1),tone(113,38,1.45,1.1,0,'arc'),air(64,3500,1.4,1.8,0,.52,1.5))
add('clear',clips['boom'],clips['prize']*.66)
add('windup',tone(115,641,1,.52,0,'buzz',.28,1),air(210,2550,1,1.25,0,.83,.46))
add('laser',tone(290,108,1.56,.77,0,'arc',.035,.89),air(270,1800,1.56,1,0,.023,.68),tone(112,87,1.56,.45,0,'buzz',.01,1))
add('rush',air(90,1210,.6,1.55,0,.088,2),tone(243,54,.57,.78,0,'buzz'))
add('leap',tone(98,375,.37,.61,0,'buzz'),air(230,1780,.65,1,0,.12))
add('summon',*[tone(f,f*1.04,1,.7,i*.076,'arc',.035,2) for i,f in enumerate([147,220,294,349,440])])
add('flail',*[tone(622,525,.25,.45,.138*i,'metal') for i in range(8)],air(156,980,1.27,1,0,.42,1))
add('quake',clips['boom'],*[air(120,720,.29,1,i*.11) for i in range(6)])
add('thunder',air(41,390,2.8,2),air(45,176,2.45,2,.4,.38),air(260,2200,.55))
add('siren',*[tone(395,680,.62,.42,i*.67,'buzz',.15,1) for i in range(3)])
add('meteor',tone(1420,180,1.12,.4,0,'pure',.49,1),air(560,2130,1.12,.66,0,.91,.3))
# 低噪底循环。将重叠区交叉淡入，避免接缝声。
for name,lo,hi in [('rain',720,9400),('sand',100,1750),('forest',280,3590),('desert',120,1010),('city',55,380),('moon',85,690)]:
    t=np.arange(sr*9)/sr
    bed=noise(t,lo,hi)*(.72+.16*np.sin(t*2.5)+.12*np.cos(t*4.4))
    bed+=noise(t,68,490)*.53
    if name=='rain':
        for i in range(260):
            j=rng.integers(sr*8)
            drop=air(490,4300,.045,rng.uniform(.2,1.25))
            bed[j:j+len(drop)]+=drop
    if name=='moon':bed+=np.sin(t*tau*146.83)*.72+np.sin(t*tau*220)*.45
    if name=='city':bed+=np.sin(t*tau*93)*.35
    if name=='sand':bed+=np.sin(t*tau*360+np.sin(t*3)*18)*.19
    w=np.linspace(0,1,sr)
    bed[:sr]=bed[:sr]*w+bed[-sr:]*(1-w)
    clips['env_'+name]=bed[:-sr]
index={}
frames=[]
offset=0
for key,y in clips.items():
    index[key]=[offset/sr,len(y)/sr]
    frames.extend([y*.89/np.max(abs(y)),np.zeros(128)])
    offset+=len(y)+128
write(dest/'foley.wav',sr,(np.concatenate(frames)*32767).astype('int16'))
(dest/'clips.json').write_text(json.dumps(index,indent=1))
print(len(index),'clips')

