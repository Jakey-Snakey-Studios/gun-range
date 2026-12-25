# Gun Range sound build: cuts, layers and levels recorded sounds from the Game Assets library into sfx/r3/*.mp3
# python tools/audio/build_sfx.py   (about 20 s). Nothing here is synthesised: every layer is a recording.
import os,glob,subprocess,numpy as np,functools
from concurrent.futures import ThreadPoolExecutor
A='C:/Users/jayda/Downloads/Game Assets/Audio/'; SR=48000
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','sfx','r3'); os.makedirs(OUT,exist_ok=True)
SRC=dict(de='*/*Desert Eagle*/*4m Left*',defar='*/*Desert Eagle*/*65m*',mag='*/*Desert Eagle*/*Magazine*',glock='*/*Indoor Gun*/Glock*',mp5='*/*Indoor Gun*/MP5*',ak='*/*Indoor Gun*/AK5*',moss='*/*Indoor Gun*/Mossberg*',
 sg='*/*SPAS-12*/*3m Behind*',sgfar='*/*SPAS-12*/*20m*',pump='*/*SPAS-12*/*Pump Action Fast*',shells='*/*Lynx*/*Shell*',lynxfar='*/*Lynx*/*65m*',svdfar='*/*Dragunov*/*30m*',svdmag='*/*Dragunov*/*Magazine*',svdd='*/*Dragunov*/*DESIGNED*',lynxn='*/*Lynx*/*4m Left*',
 iron='*/*Metal Hit*/Iron*',oil='*/*Metal Hit*/Oil*',toolbox='*/*Metal Hit*/Toolbox*',ring='*/*Torturing*/METLImpt*',scrap='*/*Torturing*/METLCrsh*',bell='*/*Sound Effects Coll*/BELL*',
 glass='*/*- Glass/GLASBrk*',glass2='*/*Foley Ess*/*Glass 114*',shards='*/*Tripod/*glass_falling*',card='*/*Cardboard*/*Impact*',crumple='*/*Cardboard*/*Crumple*',wood='*/*Historical*/WEAPBlnt*',rock='*/*Foley Ess*/*Rock Dropping*',
 bimp='*/Freesound CC0/bullet-impacts*',tiles='*/*Game Night*/*Tiles*',bar='*/*Stone Impact/*steel_bar*',lever='*/*Lever Switch/*switch_014*',lever2='*/*Lever Switch/*small_003*',air='*/*Steampunk Gad*/AIR*',whoosh='*/*Distinct Whooshes/*Airy*',
 gears='*/*Steampunk Gad*/MECHGear*',creak='*/*Squeaky*/DOORGate_W*',road='*/*UK Motorway/*Night07*',noon='*/*Forest Amb*/*Spring Noon Deciduous*',ric22='*/Freesound CC0/22-ric*',
 pop='*/*Kawaii*/*Syringe*',hpop='*/*Kawaii*/*Hand Pop*',comic='*/*90s*/Comedic*',power='*/*90s*/Short*',sewer='*/*Plastic Tex*/*Sewer*',plas='*/*Qantum*/*Plastic*',bag='*/*Plastic Tex*/*Bag*',coins='*/Freesound CC0/drop-coins*',goofy='*/*Bolt*/*Goofy*',
 hatch='*/*Dinosaurs Vol. 1/*Hatch*',raptor='*/*Dinosaurs Vol. 1/*Raptor*',trex='*/*Dinosaurs Vol. 1/*T Rex*',alarm='*/*Retrof*/*alarm*',ding='*/*User Inter*/*Confirm*',sel='*/*User Inter*/*Select*',boom='*/*/EXPLReal*',airy='*/*Distinct Whoosh*/*Airy*Gust 11*',mine='*/*Warfare 2*/Tank Mine*',watr='*/*/WATRMisc*',st1='*/*Stone Impact/*stone_impact_015*',st2='*/*Stone Impact/*stone_impact_041*',arc='*/*High Volt*/*surge_discharge*002_01*',hum='*/*High Volt*/*hum_low_003*',owls='*/*Forest Amb*/*Tawny*',conif='*/*Forest Amb*/*Coal Tit*',bells='*/*Christmas*/*Bells*',hbeep='*/*Futuristic User*/*beep_038*',mus='Music/Pixabay/331music*')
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
# ---------- the scoped rifle: a real 7.62 rifle close up, a little of a .50 under it, and the same rifle from 30 m for the tail ----------
for i,(t,r) in enumerate([(0,1.0),(9,1.03),(18,.97),(27,1.015)]): S[f'rifle{i+1}']=lambda t=t,r=r:mix(L('svdd',0,1.7,r,hp=34,fout=1.0,snap=False),L('lynxn',t,.5,1.3,db=-6,hp=45,fout=.35),drive=2.0)
for i,t in enumerate([.34,10.34,20.34]): S[f'riflefar{i+1}']=lambda t=t:mix(L('svdfar',t+.03,3.2,hp=75,fin=.01,fout=1.7,snap=False),peak=-3)
for i,t in enumerate([.26,2.16,4.20]): S[f'boltup{i+1}']=lambda t=t:mix(L('lever2',0,.08,1.3,db=-6,hp=500,fout=.05),L('pump',t,.24,1.25,hp=200,at=.07,fout=.1),drive=1.3,mono=True)
for i,t in enumerate([.83,2.55,4.67]): S[f'boltdn{i+1}']=lambda t=t:mix(L('pump',t,.24,1.25,hp=200,fout=.1),L('lever2',0,.08,1.15,db=-5,hp=400,at=.13,fout=.05),drive=1.3,mono=True)
# ---------- the foam blaster stage ----------
for i,(r,t) in enumerate([(1.5,.02),(1.62,2.40),(1.4,4.84),(1.55,7.25),(1.7,9.64)]): S[f'foam{i+1}']=lambda r=r,t=t:mix(L('pop',.03,.16,r,hp=110,fout=.07),L('air',t,.16,1.25,db=-5,hp=700,fout=.12),L('lever2',.08,.12,1.5,db=-7,hp=300,fout=.06),drive=1.6,mono=True)
for i,(t,r) in enumerate([(2.61,1.7),(5.31,1.85),(7.82,1.6),(9.88,1.95)]): S[f'bonk{i+1}']=lambda t=t,r=r:mix(L('sewer',t,.3,r,hp=130,fout=.16),L('plas',.21,.25,1.2,db=-4,hp=300,fout=.15),L('hpop',.05,.15,1.1,db=-5,fout=.08),drive=1.6,mono=True)
for i,(t,r) in enumerate([(12.82,2.2),(15.03,2.4),(2.61,2.6)]): S[f'tap{i+1}']=lambda t=t,r=r:mix(L('sewer',t,.14,r,hp=300,fout=.09),mono=True)
S['ding1']=lambda:mix(L('ding',.01,.7,1.0,hp=200,fout=.5),mono=True)
S['ding2']=lambda:mix(L('sel',.01,.5,1.0,hp=200,fout=.35),mono=True)
for i,(k,t,d,r) in enumerate([('goofy',.99,.45,1.5),('goofy',2.22,.4,1.7),('goofy',3.2,.45,1.35),('hatch',.08,.5,1.25),('hatch',1.12,.4,1.1),('goofy',.18,.5,1.9)]): S[f'yelp{i+1}']=lambda k=k,t=t,d=d,r=r:mix(L(k,t,d,r,hp=180,fout=.15),mono=True)
for i,t in enumerate([.05,2.01,4.01,5.97]): S[f'boing{i+1}']=lambda t=t:mix(L('comic',t,.75,1.15,hp=80,fout=.3),mono=True)
S['popup1']=lambda:mix(L('hpop',.05,.16,.8,fout=.08),L('air',2.4,.2,1.4,db=-9,hp=500,fout=.15),mono=True)
S['popup2']=lambda:mix(L('hpop',.05,.16,.95,fout=.08),L('air',4.84,.2,1.5,db=-9,hp=500,fout=.15),mono=True)
S['coin1']=lambda:mix(L('coins',1.34,.9,1.15,hp=400,fout=.5),L('sel',.01,.4,1.3,db=-6,fout=.3),mono=True)
S['coin2']=lambda:mix(L('coins',1.62,.9,1.3,hp=400,fout=.5),L('sel',.01,.4,1.45,db=-6,fout=.3),mono=True)
S['power1']=lambda:mix(L('power',.31,2.1,1.0,hp=90,fout=.7),drive=1.2)
S['jackpot']=lambda:mix(L('alarm',.24,2.6,1.0,db=-4,hp=200,fout=.8),L('bells',7.38,2.8,1.0,db=-3,hp=300,fout=1.4),L('power',.31,2.1,1.0,db=-1,fout=.7),drive=1.2)
S['giant1']=lambda:mix(L('trex',.30,2.4,1.3,hp=60,fout=.9),drive=1.4)
S['giant2']=lambda:mix(L('raptor',.02,1.5,.95,hp=80,fout=.6),drive=1.3)
S['tick']=lambda:mix(L('hbeep',0,.08,1.0,fout=.03,snap=False),mono=True)
S['melt1']=lambda:mix(L('bag',4.02,.7,1.3,hp=300,fout=.4),L('air',7.25,.8,.8,db=-7,hp=300,fout=.6),mono=True)
S['amb_toy']=lambda:loop('mus',20,47.41,.6)
S['ir_out']=lambda:mix(L('defar',30.21+.05,2.2,hp=160,fin=.008,fout=1.4,snap=False),peak=-1)
S['ir_in']=lambda:mix(L('mp5',9.235,1.8,hp=180,fin=.004,fout=1.1,snap=False),peak=-1)
S['amb_field']=lambda:loop('noon',20,48,3,hp=60)
S['amb_hall']=lambda:loop('road',10,16,3,hp=45,lp=420)
# ---------- the new ranges, and the extra weight in every shot ----------
for i,r in enumerate([.8,.86,.75]): S[f'thump{i+1}']=lambda r=r:mix(L('boom',0,.32,r,hp=35,lp=150,fout=.2),drive=1.6,mono=True)
for i,t in enumerate([4.95,14.44,24.19]): S[f'slide{i+1}']=lambda t=t:mix(L('mag',t,.10,1.5,hp=900,fout=.05),L('lever2',0,.08,1.7,db=-7,hp=1200,at=.026,fout=.04),mono=True)
for i,(k,r) in enumerate([('st1',1.35),('st2',1.25),('st1',1.6),('st2',1.5)]): S[f'stone{i+1}']=lambda k=k,r=r:mix(L(k,0,.45,r,hp=160,fout=.25),L('tiles',.20,.25,1.8,db=-13,hp=1500,at=.02,fout=.15),drive=1.4,mono=True)
for i,r in enumerate([.8,.92,.7]): S[f'snowhit{i+1}']=lambda r=r,i=i:mix(L('card',.02,.18,r*.8,lp=900,fout=.12),L('bag',4.02+.2*i,.22,1.5,db=-6,hp=900,lp=6000,at=.01,fout=.18),mono=True)
S['boom1']=lambda:mix(L('boom',0,2.3,1.0,hp=28,fout=.9),L('mine',.78,6,1.0,db=-5,hp=35,at=.05,fout=3),drive=1.8)
S['boom2']=lambda:mix(L('boom',0,2.3,1.14,hp=28,fout=.9),L('mine',.78,6,1.08,db=-6,hp=35,at=.05,fout=3),drive=1.8)
for i,r in enumerate([1.3,1.5]): S[f'splash{i+1}']=lambda r=r:mix(L('watr',.08,.8,r,hp=160,fout=.4),L('sewer',2.61,.2,1.5,db=-4,hp=130,fout=.12),L('card',.02,.15,.8,db=-5,lp=1500),mono=True)
S['cut1']=lambda:mix(L('lever',.25,.5,.8,hp=60,fout=.3),L('arc',.03,1.3,.9,db=-7,hp=300,at=.04,fout=.9),drive=1.3)
S['relight1']=lambda:mix(L('lever',.5,.5,.9,hp=60,fout=.3),L('arc',.03,.5,1.2,db=-10,hp=300,at=.04,fout=.3),drive=1.3)
for i,r in enumerate([1.25,1.1,1.4]): S[f'squash{i+1}']=lambda r=r:mix(L('sewer',2.61,.25,r*1.05,db=-1,hp=90,fout=.15),L('watr',.1,.4,r*.8,db=-5,hp=140,fout=.25),L('card',.02,.18,r*.62,db=-1,lp=2600),mono=True)
for i,r in enumerate([1.0,1.2]): S[f'whoosh{i+1}']=lambda r=r:mix(L('airy',.42,1.0,r,hp=140,fout=.5),mono=True)
S['thunder1']=lambda:mix(L('mine',.78,6,.52,db=0,hp=28,lp=1100,at=.12,fout=3.5),L('boom',.05,2.2,.5,db=-8,hp=28,lp=500,at=.2,fout=1.2),drive=1.4)
S['bell1']=lambda:mix(L('bell',.0,2.6,1.0,hp=200,fout=1.6),mono=True)
S['amb_desert']=lambda:loop('conif',30,40,3,hp=40,lp=420)
S['amb_quarry']=lambda:loop('noon',62,40,3,hp=60,lp=900)
S['amb_snow']=lambda:loop('conif',4,44,3,hp=70,lp=5000)
S['amb_night']=lambda:loop('owls',4,42,3,hp=60)
S['amb_hum']=lambda:loop('hum',2,20,2,hp=45,lp=1800)
def out(n):
    a=S[n](); mono=np.array_equal(a[:,0],a[:,1]); q=['-b:a','96k'] if n.startswith('amb') else ['-q:a','3']
    p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-',*(['-ac','1'] if mono else []),'-c:a','libmp3lame',*q,os.path.join(OUT,n+'.mp3')],input=a.astype(np.float32).tobytes(),capture_output=True); assert not p.returncode,p.stderr
    m=np.abs(a).max(1); r=20*np.log10(np.sqrt((a[:int(.2*SR)]**2).mean())+1e-9); on=np.argmax(m>m.max()*.3)/48
    return n,len(a)/SR,on,r
if __name__=='__main__':
    import sys; only=sys.argv[1:]   # name starts: build just those files, the list is always written in full
    todo=[n for n in S if not only or n.startswith(tuple(only))]
    if not only:
        for k in SRC: src(k)
    with ThreadPoolExecutor(6) as ex: R=list(ex.map(out,todo))
    for n,d,o,r in R: print('%-10s %5.2fs attack %4.0f ms  rms %5.1f'%(n,d,o,r))
    sz=sum(os.path.getsize(os.path.join(OUT,n+'.mp3')) for n in S); print(len(S),'files',round(sz/1e6,2),'MB')
    open(os.path.join(OUT,'..','..','next','src','sfx-list.js'),'w',newline='\n').write('/* written by tools/audio/build_sfx.py */\nexport const R3 = '+__import__('json').dumps(list(S)+['pin%d'%i for i in range(1,6)])+';\n')
