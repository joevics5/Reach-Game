"""Renders original (CC0, made by this script) noise loops into public/music/ambience/*.ogg. Run: python3 tools/make-ambience.py"""
import numpy as np, subprocess, os
from scipy.signal import butter, sosfilt
SR=32000; N=SR*24; rng=np.random.default_rng(7)
out=os.path.join(os.path.dirname(__file__),'..','public','music','ambience')
def white(n=N): return rng.standard_normal(n)
def bp(x,lo,hi): return sosfilt(butter(2,[lo,hi],'bandpass',fs=SR,output='sos'),x)
def lp(x,f): return sosfilt(butter(2,f,'low',fs=SR,output='sos'),x)
def hp(x,f): return sosfilt(butter(2,f,'high',fs=SR,output='sos'),x)
def pink(n=N):
    f=np.fft.rfftfreq(n);f[0]=1;s=np.fft.irfft(np.fft.rfft(white(n))/np.sqrt(f),n);return s/np.std(s)
def slow(rate,depth,n=N):  # slow random modulation 1-depth..1
    k=lp(white(n),rate);k/=np.max(np.abs(k));return 1-depth*(.5+.5*k)
def loop(x):  # crossfade ends so it loops seamlessly
    f=SR*2;x=x.copy();w=np.linspace(0,1,f);x[:f]=x[:f]*w+x[-f:]*(1-w);return x[:-f]
def save(name,x):
    x=loop(x);x=x/np.max(np.abs(x))*.8;p=os.path.join(out,name+'.wav')
    import wave;a=(x*32767).astype('<i2');w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(a.tobytes());w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',p,'-c:a','libvorbis','-q:a','3',p[:-4]+'.ogg'],check=True);os.remove(p)
t=np.arange(N)/SR
# street: traffic rumble + passing cars + faint hiss
st=lp(pink(),220)*1.2+bp(white(),500,3000)*.05*slow(.3,.6)
for c in rng.uniform(2,N/SR-4,5):
    env=np.exp(-((t-c)/1.6)**2);st+=env*(lp(pink(),500)*1.3+bp(white(),800,2500)*.08)
save('street',st)
save('wind',lp(pink(),700)*slow(.25,.8)*1.0+bp(white(),300,900)*.1*slow(.4,.9))
save('rain',hp(pink(),500)*.5+hp(white(),4000)*.05*slow(.5,.3))
save('water',bp(pink(),300,2500)*slow(1.2,.5)+bp(white(),2000,6000)*.04*slow(3,.8))
# fire: low rumble + crackles
fi=lp(pink(),300)*.5;idx=rng.integers(0,N,int(N/SR*14))
for i in idx:
    L=int(rng.uniform(.002,.02)*SR);e=min(L,N-i);fi[i:i+e]+=rng.standard_normal(e)*np.exp(-np.arange(e)/(L/4))*rng.uniform(.4,2)
save('fire',fi)
save('hum',lp(pink(),180)*.7+(np.sin(2*np.pi*100*t)*.25+np.sin(2*np.pi*50*t)*.2)*slow(.2,.1)+bp(white(),2000,5000)*.015)
# murmur: voice-band noise with syllable-rate modulation, several "talkers"
m=0
for k in range(14):
    sy=lp(np.abs(white()),rng.uniform(3,6))*1.0;sy/=sy.max();m=m+bp(pink(),rng.uniform(150,260),rng.uniform(1800,3200))*sy**2*rng.uniform(.5,1)
save('murmur',m)
save('crowd',bp(pink(),200,3500)*(1+.5*slow(.6,1))*1.0+m*.4)
# crickets: pulsing 4.5 kHz
cr=np.zeros(N)
for f in (4300,4700,5100):
    ph=rng.uniform(0,6);cr+=np.sin(2*np.pi*f*t+ph)*(np.sin(2*np.pi*(rng.uniform(5,8))*t)>0.2)*slow(.15,.7)
save('crickets',cr*.4+lp(pink(),400)*.05)
