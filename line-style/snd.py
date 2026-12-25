# One string plays the whole film. The harmony hangs, unresolved, until the gap is closed.
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
SR=48000;D=41;N=D*SR;rng=np.random.default_rng(3);tt=lambda d:np.arange(int(d*SR))/SR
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

def pizz(m,d=.7):
    # plucked string (Karplus-Strong)
    f=hz(m);n=int(SR/f);n0=int(d*SR);y=np.zeros(n0+n);y[:n]=lp(rng.uniform(-1,1,n),3800)
    for i in range(n,n0+n,n):
        k=min(n,n0+n-i);p=y[i-n:i];y[i:i+k]=(.5*(p+np.roll(p,1))*.985)[:k]
    x=y[n:];return x/np.abs(x).max()*np.exp(-tt(len(x)/SR)[:len(x)]*2.2)
def cello(pts,d):
    # a bowed note that slides through pitches: the line itself
    t=tt(d);p=np.interp(t,[a for a,_ in pts],[m for _,m in pts]);f=hz(p)*(1+.005*np.sin(2*np.pi*5.3*t)*np.minimum(1,t));ph=2*np.pi*np.cumsum(f)/SR
    x=sum(np.sin(k*ph+k)/k**1.25*(1+.3*(k%2)) for k in range(1,12));return lp(x,2600)*np.minimum(1,t/.12)*np.minimum(1,(d-t)/.18)
b=60/112
# --- intro: bare plucks, a held question
for a,m in((.3,50),(1.95,57),(3.35,60),(4.75,56)):put(now,a,pizz(m,1.4),.5)
put(now,5.2,cello([(0,56),(5.5,56.4)],5.6),.045);put(now,6.85,pizz(68,1.2),.4)
for i in range(6):put(now,7.9+i*.5,pizz(56,.4),.22+.02*i)
# --- the story: a sneaky walking bass, always coming to rest on E7, never on A
T0=12.62;WB=[45,48,52,51, 50,53,57,56, 45,52,48,47, 52,56,59,62]
k=0
while T0+k*b<24.6:
    t=T0+k*b;put(now,t,pizz(WB[k%16]-0,.6),.52);ch=[(57,60,64),(57,62,65),(57,60,64),(56,59,62)][(k//4)%4]
    if k%2:
        for m in ch:put(now,t,pizz(m+12,.3),.13,(m-60)/14)
    put(now,t+b*.62,hat(),.05,.3)
    if k%2:put(now,t,clap(),.045,-.2)
    if k%4==0:put(now,t,kick(),.30)
    k+=1
# tail of the walk while the camera rides the cord
for i,m in enumerate((52,55,56,58,59,62,64,68)):put(now,27.45+i*.3,pizz(m,.5),.34+.01*i)
put(now,30.25,pizz(45,1.6),.6);put(now,30.25,pizz(69,1),.25)
for i in range(6):
    t=31.35+i*b;put(now,t,pizz([45,52,48,52,50,56][i],.6),.45)
put(now,33.6,cello([(0,56),(2.6,56)],2.7),.06);put(now,33.6,cello([(0,62),(2.6,62)],2.7),.035)
for i in range(4):put(now,34.95+i*.35,pizz(68,.35),.16+.05*i)
# --- the gap closes: at last, home
for m in(33,45,52,57,61,64,69):put(now,36.62,pizz(m,3.2),.32,(m-55)/40)
for m in(57,61,64,69):put(now,36.7,pad(m,4.2)*np.minimum(1,tt(4.2)/.3),.03,(m-62)/14);put(now,36.7,ep(m,3.8),.13,(m-62)/14)
for i,m in enumerate((69,73,76,81,85,88)):put(now,37.0+i*.12,bell(m,1.6),.09,(-1)**i*.4)
put(now,38.12,pizz(57,1.4),.4);put(now,38.5,pizz(69,2),.45);put(now,38.5,kick(),.4)
t=np.arange(len(now))/SR
ir=rng.normal(size=(int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR*4.2)[:,None]
def rev(x,a):y=np.stack([fftconvolve(lp(x[:,c],5000),ir[:,c])[:len(x)] for c in(0,1)],1);return x+y/np.abs(y).max()*np.abs(x).max()*a
def wh(d,a,c,up=1):u=tt(d)/d;x=rng.normal(size=len(u));return(bp(x,a,a*3)*(1-u if up else u)+bp(x,c/3,c)*(u if up else 1-u))*np.sin(np.pi*u)**1.6
def pop(m=72):t=tt(.16);f=hz(m)*(1+.5*np.exp(-t*60));return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*30)
def thud():t=tt(.4);return np.sin(2*np.pi*(52*t+60/25*(1-np.exp(-25*t))))*np.exp(-t*11)
S=lambda a,x,g,p=0:put(fx,a,nz(x),g,p)

mu=rev(now,.16)
# --- effects
def slide(a,c,ms,g=.05):d=c-a;S(a,cello([(d*i/(len(ms)-1),m) for i,m in enumerate(ms)],d),g)
S(0,wh(.6,300,3000),.07)
def twang(a,m=45,g=.2):x=tt(.9);S(a,np.sin(2*np.pi*hz(m)*x*(1+.012*np.sin(2*np.pi*9*x)))*np.exp(-x*5)+.5*np.sin(4*np.pi*hz(m)*x)*np.exp(-x*7),g)
twang(1.95);twang(3.35,48,.26)
for a in(6.85,7.47,35.1,35.72):S(a,pop(80),.10)
S(11.0,wh(1.5,180,4200),.26);slide(11.0,13.4,(56,57,69,64),.06)
for a in(12.7,13.55,14.5,14.95,16.1,16.72,21.35,23.8):S(a,thud(),.16);S(a+.02,wh(.12,900,3500,0),.07)
S(14.1,wh(.9,260,3800),.17);slide(14.1,15.05,(64,76,72),.05)
for i,a in enumerate((14.95,15.02,15.12)):S(a,bell(88+i*3,.5),.05,.3)
S(15.8,wh(1,220,3600),.18);slide(15.8,16.75,(72,60,57),.05)
x=tt(2.2);en=np.interp(x,[0,.3,.6,1.6,2.2],[34,34,62,88,60]);eng=np.tanh(3*np.sin(2*np.pi*np.cumsum(en)/SR)+rng.normal(size=len(x))*.15)*(.6+.4*np.sign(np.sin(2*np.pi*np.cumsum(en/2)/SR)));S(16.45,lp(eng,520)*np.minimum(1,x/.1)*np.minimum(1,(2.2-x)/.5),.12)
slide(17.6,19.05,(57,72,60,45),.055)
sp=rng.normal(size=int(1.6*SR));q=tt(1.6);S(19.0,(bp(sp,300,2600)*np.exp(-q*4)+bp(sp,2500,9000)*np.exp(-q*6)*.6)*np.minimum(1,q/.01),.34);S(19.0,thud(),.35)
for i in range(16):S(19.5+i*.21+rng.uniform(0,.1),pop(62+rng.integers(0,20)),.035,rng.uniform(-.7,.7))
w=tt(2.2);wf=np.interp(w,[0,.7,1.4,2.2],[150,240,190,120]);S(20.8,np.sin(2*np.pi*np.cumsum(wf*(1+.01*np.sin(2*np.pi*4*w)))/SR)*np.sin(np.pi*w/2.2)**1.3,.12)
S(22.4,wh(1.0,150,1800),.2)
def ringer(a,g=.17):
    x=tt(.95);h=(np.sin(2*np.pi*20*x)>-.2)*1.;h=lp(h,120);S(a,(np.sin(2*np.pi*1320*x)+.8*np.sin(2*np.pi*1660*x)+.35*np.sin(2*np.pi*3950*x))*h*np.minimum(1,(.95-x)/.12),g)
ringer(24.75,.11);ringer(26.15,.2)
S(27.2,wh(1.4,180,3200),.2)
for i in range(18):S(27.6+i*.115,pizz(64+(i*5)%12+i//3,.25),.05,.6-i*.07)
S(31.2,wh(1.5,150,3000),.2);S(33.9,wh(1.1,200,3600,0),.18)
S(36.35,wh(.25,700,6000),.13);S(36.6,thud(),.4);S(36.62,pop(57),.22);twang(36.62,57,.24)
S(36.95,wh(1.2,160,5200),.22);S(38.02,thud(),.22)
fx=rev(fx,.12)
sr,vo=wavfile.read('audio/vo.wav');vo=np.pad(vo.astype(float),(0,4*SR));vo*=.118/np.sqrt((vo[np.abs(vo)>.02]**2).mean());en=np.sqrt(np.maximum(0,sosfiltfilt(butter(1,3,fs=SR,output='sos'),vo**2)));du=1-.48*np.clip(en/.05,0,1)
mu*=.062/np.sqrt((mu[:N]**2).mean());fx*=.8;fade=np.clip((D-t)/.6,0,1)
for name,g in(('mix',1),('novoice',0)):
    y=(mu*((du if g else np.ones(len(du)))[:,None])+fx+g*vo[:,None])*fade[:,None];y=np.tanh(y[:N]*1.55)/1.55;y*=.86/np.abs(y).max();wavfile.write(f'audio/{name}.wav',SR,(y*32767).astype(np.int16))
lv=lambda x,a,c:round(float(20*np.log10(np.sqrt((x[int(a*SR):int(c*SR)]**2).mean())+1e-9)),1);bd=(mu*du[:,None]+fx).mean(1)
bdg=[(a,c,lv(vo,a,c),lv(bd,a,c)) for a,c in((0,5),(6,10),(12.6,16),(17,20),(21,24.5),(27.3,29),(31.4,35),(38.1,39.2))];print(bdg)
