# Character of one hit: python feat.py "<glob>@t0-t1" ...  -> centroid, time to -20/-40 dB, strongest partials
import sys,glob,numpy as np
from scan import load
A='C:/Users/jayda/Downloads/Game Assets/Audio/'
for s in sys.argv[1:]:
    g,t=s.rsplit('@',1); t0,t1=map(float,t.split('-')); f=glob.glob(A+g,recursive=True)
    if not f: print('none',g); continue
    a=load(f[0]).mean(1)[int(t0*48e3):int(t1*48e3)]; h=240; n=len(a)//h; e=20*np.log10(np.abs(a[:n*h]).reshape(n,h).max(1)+1e-9); p=e.argmax()
    d=lambda q: next((i*5 for i,v in enumerate(range(p,n-4)) if e[v:v+4].max()<e[p]-q),-1)
    w=a[p*h:p*h+16384]; S=np.abs(np.fft.rfft(w*np.hanning(len(w)))); fr=np.fft.rfftfreq(len(w),1/48e3); c=(S*fr).sum()/S.sum()
    P=[]; q=S.copy()
    for _ in range(5):
        i=q.argmax(); P.append('%d(%.0f)'%(fr[i],20*np.log10(q[i]/S.max()))); q[max(0,i-40):i+40]=0
    print('%-44s pk %4.0f cen %5d  -20dB %4dms -40dB %4dms  %s'%(g.split('/')[-1][:30]+'@'+t,e[p],c,d(20),d(40),' '.join(P)))
