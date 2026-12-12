"""离线生成七首原创循环曲。依赖 numpy、scipy、ffmpeg，游戏运行时不需要 Python。"""
from pathlib import Path
import subprocess
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io.wavfile import write
from functools import lru_cache

dest=Path(__file__).resolve().parents[1]/'assets/audio'
dest.mkdir(exist_ok=True,parents=True)
rng=np.random.default_rng(147)
sr=32000
tau=np.pi*2
def noise(t,lo,hi):
    x=sosfilt(butter(2,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    return x/(x.std()+1e-6)

@lru_cache(maxsize=320)
def voice(kind,key,d):
    t=np.arange(int(sr*d))/sr
    p=t*tau*440*2**((key-69)/12)
    end=np.minimum(1,(d-t)/min(.25,d*.3))
    env=lambda a:np.minimum(1,t/a)*end
    s=np.sin
    if kind=='pad':
        return env(.6)*(.43*s(p*.997)+.44*s(p*1.003)+.22*s(p*2)+.11*s(p*3.006))*(.83-.13*np.cos(t*4))
    if kind=='bass':
        return env(.018)*(.76*s(p)+.32*s(2*p)+.18*s(3*p)*np.exp(-4*t))*np.exp(-1.1*t)
    if kind=='reed':
        q=p+.22*s(31*t)*np.minimum(1,t*2)+.38*np.exp(-23*t)
        return env(.07)*(s(q)+.22*s(q*2)+.12*s(q*3)+.04*noise(t,1200,3900))*(.85+.08*s(t*24))
    if kind=='kick':
        return env(.003)*(s(320*t-12*np.exp(-43*t))+.16*noise(t,120,570))*np.exp(-9*t)
    if kind=='rim':
        return env(.002)*(.55*s(p)+.4*s(p*1.52)+.42*noise(t,640,5500))*np.exp(-19*t)
    if kind=='hat':
        return env(.001)*noise(t,4600,10500)*np.exp(-38*t)
    if kind=='bell':
        return env(.006)*(s(p)+(.26*s(2.01*p)+.23*s(3.98*p)+.16*s(5.41*p))*np.exp(-4*t))*np.exp(-2.4*t)
    if kind=='lute':
        return env(.003)*(s(p)+.56*s(2.002*p)+.36*s(3*p)+.25*s(p*4.01)+.12*noise(t,780,4800)*np.exp(-80*t))*np.exp(-4.6*t)
    return env(.008)*(s(p)+.34*s(p*2.001)+.16*s(p*3.01)*np.exp(-5*t))*np.exp(-3.2*t)

# 根音、调式、和声行进、两句主题。负号为延音或留白。
songs={
'camp':(78,50,[0,2,4,6,7,9,11],[0,4,5,2,3,0,1,4],[[9,11,14,-1,13,11,9,-1],[7,-1,9,11,8,-1,6,-1],[4,7,9,-1,11,9,7,4],[8,-1,6,-1,7,-1,-1,-1]]),
'forest':(102,50,[0,2,4,5,7,9,11],[0,3,5,4,0,2,3,4],[[7,9,11,9,-1,7,4,5],[7,-1,5,4,2,-1,4,-1],[9,11,12,14,11,-1,9,7],[8,-1,11,10,8,6,4,-1]]),
'desert':(96,50,[0,1,4,5,7,8,10],[0,1,0,6,3,1,6,0],[[7,8,9,-1,11,10,9,8],[9,-1,8,7,4,-1,5,4],[10,11,12,-1,11,9,8,-1],[6,8,7,-1,4,1,0,-1]]),
'city':(112,45,[0,2,3,5,7,9,10],[0,0,3,6,5,3,2,4],[[11,-1,9,8,7,-1,4,6],[7,7,-1,8,9,-1,6,-1],[12,-1,11,9,11,7,-1,5],[4,-1,6,8,7,-1,-1,-1]]),
'moon':(72,48,[0,2,3,5,7,8,10],[5,6,0,2,3,5,0,4],[[11,-1,14,-1,16,-1,15,14],[13,-1,11,9,8,-1,-1,-1],[10,-1,12,-1,11,9,7,-1],[8,-1,7,4,6,-1,-1,-1]]),
'boss':(126,43,[0,2,3,5,7,8,11],[0,0,5,4,0,3,5,4],[[7,7,11,-1,10,9,8,6],[7,-1,4,5,6,4,3,-1],[12,11,-1,10,9,-1,8,7],[6,4,6,8,11,-1,-1,-1]]),
'rage':(148,43,[0,1,3,5,7,8,11],[0,1,0,4,5,3,1,4],[[7,11,7,12,11,9,8,7],[8,7,6,-1,4,6,7,8],[12,14,12,11,10,9,8,-1],[6,8,11,8,6,4,1,-1]])}

def render(name,params):
    bpm,root,scale,changes,phrases=params
    beat=60/bpm
    n=round(sr*beat*96)
    mix=np.zeros((n,2))
    note=lambda k:root+scale[k%7]+12*(k//7)
    def put(pos,kind,k,d,vol,pan=0):
        a=int(sr*(beat*pos+rng.uniform(-.009,.009)))%n
        y=voice(kind,note(k),round(d*beat,3))[:,None]*vol*np.sqrt([1-pan,1+pan])
        cut=min(len(y),n-a)
        mix[a:a+cut]+=y[:cut]
        if cut<len(y): mix[:len(y)-cut]+=y[cut:]
    urgent=name in ['boss','rage']
    calm=name in ['camp','moon']
    for bar in range(24):
        section=bar//8
        r=changes[bar%8]
        pos=bar*4
        for i,k in enumerate([r,r+2,r+4,r+8]):
            put(pos,'pad',k if k<10 else k-7,4.35,.115 if i<3 else .05,[-.55,.45,.15,-.25][i])
        for j in ([0,1.5,2,3,3.5] if urgent else [0,2.5] if not calm else [0]):
            put(pos+j,'bass',r-7+(4 if j in [1.5,2.5,3.5] else 0),.64 if urgent else 2.15,.33)
        pattern=[[0,4,7,9,11,9,7,4],[0,2,4,7,9,4,7,2],[7,4,9,4,11,7,9,4]][section]
        for i,k in enumerate(pattern):
            if (i+bar)%8==7 and not urgent: continue
            if name=='moon' and i%3==1:continue
            put(pos+i*.5,'lute' if name in ['desert','boss','rage'] else 'bell' if name=='moon' else 'harp',r+k- (7 if urgent else 0),1.65,.16 if i%2==0 else .108,.42*(-1)**i)
        if bar%2==0:
            line=phrases[(bar//2+section)%4]
            for i,k in enumerate(line):
                if k<0:continue
                long=i==7 or line[i+1]<0
                kind='bell' if name in ['camp','city','moon'] and section!=1 else 'reed'
                put(pos+i+(.5 if i==1 and section==1 else 0),kind,k,1.95 if long else .95,.245 if kind=='bell' else .175,-.14)
                if section==2:put(pos+i+.5,'harp',k-7,1.5,.12,.54)
        if not calm or (name=='camp' and section==1):
            for j in ([0,1.5,2,2.75,3.5] if urgent else [0,2.5]):
                put(pos+j,'kick',0,1,.44 if urgent else .26)
            for j in ([1,3] if name!='desert' else [.75,1.5,3,3.25]):
                put(pos+j,'rim',4,.65,.14 if not calm else .055,.18)
            for j in range(16 if name=='rage' else 8):
                put(pos+j*(.25 if name=='rage' else .5),'hat',0,.32,.033 if j%2 else .015,-.29)
        if bar%4==3:put(pos+3.5,'bell',r+11,2,.108,.6)
    # 让最后一个音符及混响尾音跨过循环点。
    for ch in range(2):
        t=np.arange(sr*2)/sr
        ir=noise(t,250,5500)*np.exp(-3*t)*(t>.023)
        wet=fftconvolve(mix[:,ch],ir/np.linalg.norm(ir))
        mix[:,ch]+=.29*(wet[:n]+np.pad(wet[n:],(0,2*n-len(wet))))
    mix=np.tanh(mix*.155/np.sqrt(np.mean(mix**2)))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-b:a','112k',str(dest/(name+'.mp3'))],input=mix.astype('f4').tobytes(),check=True)
    print(name,round(n/sr,1),flush=True)
if __name__=='__main__':
    for name,params in songs.items():render(name,params)

