# Gun Range sound build: cuts, layers and levels recorded sounds from the Game Assets library into sfx/r3/*.mp3
# python tools/audio/build_sfx.py   (about 20 s). Nothing here is synthesised: every layer is a recording.
import os,glob,subprocess,numpy as np,functools
from concurrent.futures import ThreadPoolExecutor
A='C:/Users/jayda/Downloads/Game Assets/Audio/'; SR=48000
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sfx','r3'); os.makedirs(OUT,exist_ok=True)
SRC=dict(de='*/*Desert Eagle*/*4m Left*',defar='*/*Desert Eagle*/*65m*',mag='*/*Desert Eagle*/*Magazine*',glock='*/*Indoor Gun*/Glock*',mp5='*/*Indoor Gun*/MP5*',ak='*/*Indoor Gun*/AK5*',moss='*/*Indoor Gun*/Mossberg*',
 sg='*/*SPAS-12*/*3m Behind*',sgfar='*/*SPAS-12*/*20m*',pump='*/*SPAS-12*/*Pump Action Fast*',shells='*/*Lynx*/*Shell*',lynxfar='*/*Lynx*/*65m*',svdfar='*/*Dragunov*/*30m*',svdmag='*/*Dragunov*/*Magazine*',
 iron='*/*Metal Hit*/Iron*',oil='*/*Metal Hit*/Oil*',toolbox='*/*Metal Hit*/Toolbox*',ring='*/*Torturing*/METLImpt*',scrap='*/*Torturing*/METLCrsh*',bell='*/*Sound Effects Coll*/BELL*',
 glass='*/*- Glass/GLASBrk*',glass2='*/*Foley Ess*/*Glass 114*',shards='*/*Tripod/*glass_falling*',card='*/*Cardboard*/*Impact*',crumple='*/*Cardboard*/*Crumple*',wood='*/*Historical*/WEAPBlnt*',rock='*/*Foley Ess*/*Rock Dropping*',
 bimp='*/Freesound CC0/bullet-impacts*',tiles='*/*Game Night*/*Tiles*',bar='*/*Stone Impact/*steel_bar*',lever='*/*Lever Switch/*switch_014*',lever2='*/*Lever Switch/*small_003*',air='*/*Steampunk Gad*/AIR*',whoosh='*/*Distinct Whooshes/*Airy*',
 gears='*/*Steampunk Gad*/MECHGear*',creak='*/*Squeaky*/DOORGate_W*',road='*/*UK Motorway/*Night07*',noon='*/*Forest Amb*/*Spring Noon Deciduous*',ric22='*/Freesound CC0/22-ric*')
@functools.lru_cache(None)
def src(k):
    f=glob.glob(A+SRC[k]); assert f,k
    b=subprocess.run(['ffmpeg','-v','error','-i',f[0],'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).astype(np.float64)
def filt(a,hp=0,lp=0):
    if not hp and not lp: return a
    n=len(a)+4800; F=np.fft.rfft(a,n,axis=0); f=np.fft.rfftfreq(n,1/SR); g=np.ones_like(f)
    if hp: g*=1/np.sqrt(1+(hp/np.maximum(f,1e-3))**4)
    if lp: g*=1/np.sqrt(1+(f/lp)**4)
    return np.fft.irfft(F*g[:,None],n,axis=0)[:len(a)]
def L(k,t,d,rate=1,db=0,hp=0,lp=0,at=0,fin=.001,fout=.25,snap=True):
    """one layer: d seconds of source k from t. snap moves the cut to 1.5 ms before the real attack"""
    a=src(k); i=int(t*SR)
    if snap:
        w=np.abs(a[max(0,i-480):i+int(.12*SR)]).max(1); q=np.argmax(w>w.max()*.12); i=max(0,max(0,i-480)+q-72)
    n=int(d*rate*SR); x=a[i:i+n]
    if rate!=1: p=np.arange(0,len(x)-1,rate); x=np.stack([np.interp(p,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
    x=filt(x,hp,lp).copy(); f=min(len(x),int(fout*SR)); x[-f:]*=(np.cos(np.linspace(0,np.pi,f))[:,None]+1)/2; f=max(1,int(fin*SR)); x[:f]*=np.linspace(0,1,f)[:,None]
    x*=10**(db/20)/max(1e-9,np.abs(x).max()); return np.concatenate([np.zeros((int(at*SR),2)),x])
def mix(*ls,drive=0,peak=-1.5,mono=False):
    n=max(map(len,ls)); o=np.zeros((n,2))
    for l in ls: o[:len(l)]+=l
    o/=np.abs(o).max()
    if drive: o=np.tanh(o*drive)/np.tanh(drive)
    if mono: o[:]=o.mean(1,keepdims=True)
    return o/np.abs(o).max()*10**(peak/20)
def loop(k,t,d,x=2.0,**f):
    a=src(k)[int(t*SR):int((t+d+x)*SR)]; a=filt(a,**f)[:]; n=int(d*SR); m=min(int(x*SR),len(a)-n); w=np.linspace(0,np.pi/2,m)[:,None]; o=a[:n].copy(); o[:m]=a[:m]*np.sin(w)+a[n:n+m]*np.cos(w); return o/np.abs(o).max()*.5
S={}
for i,t in enumerate([.01,10.01,20.01,30.01,40.01,50.01]): S[f'shot{i+1}']=lambda t=t:mix(L('de',t,1.0,1.07,hp=38,fout=.6),drive=2.0)
for i,t in enumerate([.21,20.21,40.21,60.21]): S[f'shotfar{i+1}']=lambda t=t:mix(L('defar',t+.045,2.8,1.03,hp=90,fin=.012,fout=1.4,snap=False),peak=-3)
for i,t in enumerate([.01,3.41,6.81,10.21,13.61,17.01]): S[f'indoor{i+1}']=lambda t=t:mix(L('glock',t,1.0,hp=45,fout=.5),drive=1.7)
S['hall']=lambda:mix(L('mp5',9.235,2.4,hp=60,fin=.01,fout=1.3,snap=False),peak=-3)
for i,t in enumerate([.14,16.66,25.11,42.71,51.08]): S[f'sg{i+1}']=lambda t=t:mix(L('sg',t,1.2,hp=32,fout=.8),drive=2.2)
for i,t in enumerate([.18,15.74,39.94]): S[f'sgfar{i+1}']=lambda t=t:mix(L('sgfar',t+.03,2.8,hp=80,fin=.01,fout=1.4,snap=False),peak=-3)
for i,(t,d) in enumerate([(.26,.68),(2.16,.52),(4.16,.62),(6.08,.68)]): S[f'pump{i+1}']=lambda t=t,d=d:mix(L('pump',t-.02,d+.12,hp=90,fout=.08,snap=False),drive=1.4,mono=True)
for i,(t,r) in enumerate([(9.49,1.75),(14.68,1.65),(17.69,1.8),(25.42,1.7),(2.49,1.9),(21.42,1.6)]): S[f'brass{i+1}']=lambda t=t,r=r:mix(L('shells',t,.36,r,hp=700,fout=.12),mono=True)
for i,t in enumerate([2.84,6.80,16.98]): S[f'magout{i+1}']=lambda t=t:mix(L('mag',t,.26,hp=120,fout=.08),drive=1.3,mono=True)
for i,t in enumerate([4.95,14.44,24.19]): S[f'magin{i+1}']=lambda t=t:mix(L('mag',t,.24,hp=90,fout=.08),drive=1.5,mono=True)
for i,t in enumerate([.91,4.09,7.30,9.92]): S[f'shellin{i+1}']=lambda t=t:mix(L('svdmag',t,.16,1.1,hp=140,fout=.06),mono=True)
IR=[1.81,0.0,5.36,7.02,10.34]
for i,t in enumerate(IR): S[f'plate{i+1}']=lambda t=t,i=i:mix(L('iron',t,.5,1.0+.03*i,db=0,hp=180),L('ring',.07,.62,1.22+.05*i,db=-5,hp=500,fout=.4),drive=1.5,mono=True)
for i,t in enumerate(IR[:4]): S[f'gong{i+1}']=lambda t=t,i=i:mix(L('iron',t,.5,.8,db=-2,hp=120),L('ring',.07,1.3,.62+.03*i,db=-1,hp=200,fout=.8),L('bell',.06,2.4,.27+.02*i,db=-7,hp=250,fout=1.6),drive=1.3,mono=True)
for i,t in enumerate([3.59,8.70,12.03]): S[f'steel{i+1}']=lambda t=t:mix(L('iron',t,.35,1.1,hp=250),L('oil',4.58,.2,1.9,db=-9,hp=300),mono=True)
for i,(r,q) in enumerate([(1,.9),(1.12,1.05),(.92,1.2),(1.22,.95)]): S[f'glass{i+1}']=lambda r=r,q=q:mix(L('glass',.10,1.0,r,hp=350,fout=.4),L('glass2',0,.6,q,db=-8,at=.02),L('shards',0,1.3,q*1.15,db=-9,hp=900,at=.05,fout=.8),drive=1.3,mono=True)
TB=[.10,1.89,5.33,10.61,12.38]
for i,t in enumerate(TB): S[f'can{i+1}']=lambda t=t,i=i:mix(L('oil',[4.58,0,9.10,13.24,19.77][i],.3,2.3+.12*i,db=0,hp=350,fout=.15),L('toolbox',t,.35,1.9+.08*i,db=-5,hp=600,fout=.2),L('scrap',.03,.3,1.7,db=-10,hp=900),drive=1.4,mono=True)
for i,t in enumerate([3.62,7.24,14.13]): S[f'candrop{i+1}']=lambda t=t,i=i:mix(L('toolbox',t,.4,2.3+.15*i,hp=700,fout=.2),mono=True)
for i,t in enumerate([.08,.83,1.08,1.83]): S[f'paper{i+1}']=lambda t=t,i=i:mix(L('card',.02,.12,1.9+.15*i,hp=420,fout=.06),L('crumple',t,.09,1.3,db=-5,hp=1200,fout=.05),mono=True)
for i,t in enumerate([.66,2.58,3.47,5.06]): S[f'wood{i+1}']=lambda t=t,i=i:mix(L('wood',t,.22,1.05+.08*i,hp=110,fout=.1),mono=True)
for i,r in enumerate([.7,.8,.92,.62]): S[f'dirt{i+1}']=lambda r=r,i=i:mix(L('rock',0,.16,r,lp=3200,fout=.05),L('card',.02,.2,r*.9,db=-3,lp=1100,fout=.12),L('crumple',.33+.25*i,.2,.9,db=-13,hp=900,lp=5000,at=.02,fout=.15),mono=True)
for i,r in enumerate([1.35,1.5,1.65,1.25]): S[f'clay{i+1}']=lambda r=r,i=i:mix(L('tiles',.20,.6,r,hp=500,fout=.3),L('bar',0,.3,r*1.1,db=-4,hp=1300,fout=.2),L('glass2',0,.4,.8,db=-13,at=.015),drive=1.4,mono=True)
S['trap1']=lambda:mix(L('lever',.25,.5,1.1,hp=90,fout=.2),L('whoosh',1.0,.7,2.2,db=-6,hp=300,at=.03,fin=.05,fout=.4,snap=False),mono=True)
S['trap2']=lambda:mix(L('lever',.50,.5,1.2,hp=90,fout=.2),L('whoosh',1.4,.7,2.5,db=-6,hp=300,at=.03,fin=.05,fout=.4,snap=False),mono=True)
for i,t in enumerate([.03,2.40,7.25]): S[f'turn{i+1}']=lambda t=t:mix(L('air',t,.2,1.0,hp=300,fout=.12),L('lever2',0,.3,1.15,db=-1,hp=150,at=.05,fout=.12),mono=True)
S['carrier']=lambda:loop('gears',.6,1.6,.3,hp=150)
for i,t in enumerate([10.13,11.60]): S[f'creak{i+1}']=lambda t=t:mix(L('creak',t,.45,1.1,hp=400,fout=.2),mono=True)
for i,(k,t,r,lp) in enumerate([('defar',10.21,1,1700),('svdfar',5.34,1,1500),('lynxfar',9.19,1,900),('sgfar',7.92,.95,1300)]): S[f'lane{i+1}']=lambda k=k,t=t,r=r,lp=lp:mix(L(k,t,2.8,r,hp=70,lp=lp,fin=.004,fout=1.5),peak=-3)
for i,(k,t,r,lp) in enumerate([('moss',3.73,1,900),('glock',20.41,.96,700),('moss',7.43,1.12,800)]): S[f'booth{i+1}']=lambda k=k,t=t,r=r,lp=lp:mix(L(k,t,1.6,r,hp=60,lp=lp,fin=.004,fout=.9),peak=-3)
S['ir_out']=lambda:mix(L('defar',30.21+.05,2.2,hp=160,fin=.008,fout=1.4,snap=False),peak=-1)
S['ir_in']=lambda:mix(L('mp5',9.235,1.8,hp=180,fin=.004,fout=1.1,snap=False),peak=-1)
S['amb_field']=lambda:loop('noon',20,48,3,hp=60)
S['amb_hall']=lambda:loop('road',10,16,3,hp=45,lp=420)
def out(n):
    a=S[n](); mono=np.array_equal(a[:,0],a[:,1]); q=['-b:a','96k'] if n.startswith('amb') else ['-q:a','3']
    p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-',*(['-ac','1'] if mono else []),'-c:a','libmp3lame',*q,os.path.join(OUT,n+'.mp3')],input=a.astype(np.float32).tobytes(),capture_output=True); assert not p.returncode,p.stderr
    m=np.abs(a).max(1); r=20*np.log10(np.sqrt((a[:int(.2*SR)]**2).mean())+1e-9); on=np.argmax(m>m.max()*.3)/48
    return n,len(a)/SR,on,r
if __name__=='__main__':
    for k in SRC: src(k)
    with ThreadPoolExecutor(6) as ex: R=list(ex.map(out,S))
    for n,d,o,r in R: print('%-10s %5.2fs attack %4.0f ms  rms %5.1f'%(n,d,o,r))
    sz=sum(os.path.getsize(os.path.join(OUT,n+'.mp3')) for n in S); print(len(S),'files',round(sz/1e6,2),'MB')
    open(os.path.join(OUT,'..','..','next','src','sfx-list.js'),'w',newline='\n').write('/* written by tools/audio/build_sfx.py */\nexport const R3 = '+__import__('json').dumps(list(S))+';\n')
