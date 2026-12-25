# The signature sound: muffled "now", wide open whenever the ring shows the future. Two notes = you, Future You.
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
SR=48000;D=52;N=D*SR;rng=np.random.default_rng(3);tt=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x);lp=lambda x,f,o=2:sosfilt(butter(o,f,fs=SR,output='sos'),x);hz=lambda m:440*2**((m-69)/12);nz=lambda x:x/np.abs(x).max()
now=np.zeros((N+4*SR,2));fut=np.zeros_like(now);fx=np.zeros_like(now)
def put(b,t,x,g,p=0):
    if t<0:x=x[int(-t*SR):];t=0
    i=int(t*SR);x=x[:max(0,len(b)-i)];b[i:i+len(x),0]+=x*g*np.sqrt(1-p);b[i:i+len(x),1]+=x*g*np.sqrt(1+p)
def ep(m,d=2.6):t=tt(d);f=hz(m);return(np.sin(2*np.pi*f*t+1.4*np.exp(-t*5)*np.sin(2*np.pi*f*t))+.12*np.sin(2*np.pi*f*7*t)*np.exp(-t*18))*np.exp(-t*1.5)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.1)
def pad(m,d):t=tt(d);f=hz(m);x=sum(np.sin(2*np.pi*f*q*t+p)/(k+1) for k in range(4) for q,p in(((k+1)*1.003,k),((k+1)*.997,k*2)));return x*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5)
def plk(m,d=.9):t=tt(d);f=hz(m);return(np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)*np.exp(-t*9)+.2*np.sin(6*np.pi*f*t)*np.exp(-t*16))*np.exp(-t*6)*np.minimum(1,t/.002)
def bas(m,d=.6):t=tt(d);f=hz(m);return np.tanh(1.8*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)))*np.exp(-t*2.6)*np.minimum(1,t/.005)*np.minimum(1,(d-t)/.04)
def kick():t=tt(.34);return np.sin(2*np.pi*(47*t+85/30*(1-np.exp(-30*t))))*np.exp(-t*10)
def clap():t=tt(.22);n=rng.normal(size=len(t));return bp(n,900,4200)*(np.exp(-t*26)+.7*(t<.012)+.6*((t>.018)&(t<.03)))
def hat(o=0):t=tt(.18 if o else .06);return bp(rng.normal(size=len(t)),6500,15000)*np.exp(-t*(20 if o else 70))
def bell(m,d=2.2):t=tt(d);f=hz(m);return(np.sin(2*np.pi*f*t)+.45*np.sin(2*np.pi*2.0*f*t)*np.exp(-t*4)+.18*np.sin(2*np.pi*5.4*f*t)*np.exp(-t*12))*np.exp(-t*2.6)*np.minimum(1,t/.003)
b=60/104;bar=4*b;T0=46.5;k0=int(np.ceil(T0/bar));s0=T0-k0*bar  # a bar line lands on the sunrise reaching the edges
CH=[(43,[59,62,66,69]),(45,[61,64,69,71]),(42,[57,61,64,69]),(47,[59,62,66,69])]  # G A F#m Bm
ME=[74,None,78,None,81,78,None,76,74,None,76,None,78,None,74,None]
for k in range(k0+4):
    t=s0+k*bar;ro,ch=CH[(k-k0)%4]
    if k>=k0+2:ro,ch=(38,[62,66,69,76])
    if t>50.6:break
    for m in ch:put(now,t,ep(m),.12,(m-65)/12);put(now,t,pad(m,bar+.4),.018)
    if k<k0+2:
        for m in ch[1:3]:put(now,t+2.5*b,ep(m,1.6),.07,-.2)
    for i in range(8):
        q=t+i*b/2
        if q>50.3:break
        put(fut,q,plk(ch[[0,2,1,3,2,1,3,2][i]]+12),.12,.5 if i%2 else -.5);put(fut,q,hat(i==5),.045 if i%2 else .025,.3)
        if i in(0,3,6):put(fut,q,bas(ro-12 if ro>45 else ro),.30);
        if i in(0,4,5):put(fut,q,kick(),.42)
        if i in(2,6):put(fut,q,clap(),.13)
        if i in(0,4):put(now,q,lp(kick(),160),.20)
        n=ME[(i+(k%2)*8)]
        if n:put(fut,q,bell(n,.9),.055,.2)
    for m in ch:put(fut,t,pad(m+12,bar+.3),.012,(m-65)/10)
opn=np.array([[13.5,14.75],[16.62,17.95],[19.75,20.7],[23.25,26.6],[29.1,33.1],[34.35,39.5],[45.9,99]]);t=np.arange(len(now))/SR;o=np.zeros(len(now))
for a,c in opn:o=np.maximum(o,np.clip((t-a)/.4,0,1)*np.clip((c-t)/.35,0,1))
quiet=np.clip((t-39.6)/.5,0,1)*np.clip((45.9-t)/.3,0,1)
for c in(0,1):
    raw=now[:,c]+fut[:,c];m=lp(now[:,c]*1.15+fut[:,c]*.34,620,2);now[:,c]=(m*(1-o)+raw*o)*(1-.45*quiet)
now*=(np.clip(t/1.2,0,1))[:,None]
ir=rng.normal(size=(int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR*4.2)[:,None]
def rev(x,a):y=np.stack([fftconvolve(lp(x[:,c],5000),ir[:,c])[:len(x)] for c in(0,1)],1);return x+y/np.abs(y).max()*np.abs(x).max()*a
mu=rev(now,.22)
# --- effects
def wh(d,a,c,up=1):u=tt(d)/d;x=rng.normal(size=len(u));return(bp(x,a,a*3)*(1-u if up else u)+bp(x,c/3,c)*(u if up else 1-u))*np.sin(np.pi*u)**1.6
def pop(m=72):t=tt(.16);f=hz(m)*(1+.5*np.exp(-t*60));return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*30)
def thud():t=tt(.4);return np.sin(2*np.pi*(52*t+60/25*(1-np.exp(-25*t))))*np.exp(-t*11)
S=lambda a,x,g,p=0:put(fx,a,nz(x),g,p)
def duo(a,g=.16,sh=0):S(a,bell(62+sh),g,-.35);S(a+.16,bell(69+sh),g*1.15,.35)  # THE two notes
def openr(a):S(a-.05,wh(.6,250,5200),.20);duo(a+.42,.17)
def close(a):S(a,wh(.5,200,3200,0),.13)
def tick(a,g=.06,p=0):S(a,pop(84),g,p)
duo(.3,.2);S(.1,wh(.9,120,1200),.12);[S(x,pop(m),.10,-.3) for x,m in((2.0,67),(2.5,69),(9.95,71))];S(2.42,thud(),.10,-.3);S(8.62,pop(74),.08,.3)
for a in(5.0,8.05,12.4,15.6,18.7,22.0,28.55,33.25,39.75,41.75,47.6,50.3):tick(a+.05,.05,-.2 if 11<a<26 else 0)
for a in(11.05,14.55,17.75,20.5,26.35):S(a,wh(.75,180,2600),.15)
for a in(13.5,16.62,19.75,23.25,34.35):openr(a)
close(26.3)
for i in range(6):S(20.78+i*.17,pop(76+(i%2)*5),.09,-.4 if i<3 else .4)
S(21.55,lp(rng.normal(size=int(1.7*SR)),90)*np.minimum(1,tt(1.7)*8)*np.minimum(1,(1.7-tt(1.7))*4),.13)
sc=[62,66,69,71,74,76,78,81]
for i in range(48):S(28.3+i*.034,bell(sc[(i*3)%8]+12,.5),.030+.0003*i,rng.uniform(-.8,.8))
duo(29.35,.2);S(33.0,wh(.6,250,3600,0),.18);S(34.15,pop(62),.10)
for a in(36.62,37.92):S(a,wh(.24,700,5200),.13);S(a+.12,pop(69),.14);S(a+.16,bell(74,.8),.08)
t1=tt(.09)
for a in(35.2,35.75,36.3):S(a,np.sin(2*np.pi*988*t1)*np.minimum(1,t1/.004)*np.minimum(1,(.09-t1)/.01),.05,.3)
duo(39.5,.13);S(42.9,wh(.7,200,2200),.12);S(43.5,bell(62,3),.10)
for i,a in enumerate((45.15,45.55,45.85)):S(a,pop(62+i*2),.12,-.3+i*.15)
S(46.05,thud(),.42);S(46.05,bell(62,3),.24,-.3);S(46.25,bell(69,3),.27,.3);S(46.1,wh(1.0,200,6500),.3);S(46.25,pad(50,3.4)*np.exp(-tt(3.4)*.8),.13)
S(50.0,bell(62,2),.10,-.3);S(50.16,bell(69,1.8),.13,.3)
fx=rev(fx,.12)
sr,vo=wavfile.read('audio/vo.wav');vo=np.pad(vo.astype(float),(0,4*SR));vo*=.118/np.sqrt((vo[np.abs(vo)>.02]**2).mean());en=np.sqrt(np.maximum(0,sosfiltfilt(butter(1,3,fs=SR,output='sos'),vo**2)));du=1-.48*np.clip(en/.05,0,1)
mu*=.070/np.sqrt((mu[:N]**2).mean());fx*=.8;fade=np.clip((D-t)/.6,0,1)
for name,g in(('mix',1),('novoice',0)):
    y=(mu*((du if g else np.ones(len(du)))[:,None])+fx+g*vo[:,None])*fade[:,None];y=np.tanh(y[:N]*1.55)/1.55;y*=.86/np.abs(y).max();wavfile.write(f'audio/{name}.wav',SR,(y*32767).astype(np.int16))
lv=lambda x,a,c:round(float(20*np.log10(np.sqrt((x[int(a*SR):int(c*SR)]**2).mean())+1e-9)),1);bd=(mu*du[:,None]+fx).mean(1)
print([(a,c,lv(vo,a,c),lv(bd,a,c)) for a,c in((0,4),(4,8),(11.5,13.2),(13.6,14.6),(23.4,26.2),(35,39),(41,45.5),(46.5,49))])
