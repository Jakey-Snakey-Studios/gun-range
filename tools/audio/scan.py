# Lists the loud events in a recording: time, peak, ring length. python scan.py <file> [min gap s] [threshold dB below max]
import sys,subprocess,numpy as np
def load(f,sr=48000):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(sr),'-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2)
def events(a,sr=48000,gap=.25,thr=18):
    m=np.abs(a).max(1); h=sr//500; n=len(m)//h; e=m[:n*h].reshape(n,h).max(1); mx=e.max(); T=mx*10**(-thr/20); out=[];i=0
    while i<n:
        if e[i]>=T:
            j=i; pk=e[i:i+25].max(); k=i+5
            while k<n and e[k:k+15].max()>pk*10**(-40/20): k+=1
            out.append((i*h/sr,20*np.log10(pk+1e-9),(k-i)*h/sr)); i+=int(gap*500)
        else: i+=1
    return out
if __name__=='__main__':
    for f in sys.argv[1:]:
        a=load(f); ev=events(a); print(f.replace('\\','/').split('/')[-1][:90],'| %.1fs peak %.1f floor %.1f'%(len(a)/48000,20*np.log10(np.abs(a).max()+1e-9),20*np.log10(np.percentile(np.abs(a),20)+1e-9)))
        print('   ',' '.join('%.2f(%.0f,%.2f)'%x for x in ev[:14]),'...' if len(ev)>14 else '')
