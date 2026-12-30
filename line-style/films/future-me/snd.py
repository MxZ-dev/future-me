# One string plays the whole film. The harmony hangs, unresolved, until the gap is closed.
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
SR=48000;D=59;N=D*SR;rng=np.random.default_rng(3);tt=lambda d:np.arange(int(d*SR))/SR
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
# --- intro: one bowed note that runs out
put(now,0,cello([(0,50),(2.6,57),(5.4,57)],5.45),.10)
for a,m in((.3,50),(1.9,57),(2.85,62)):put(now,a,pizz(m,1.3),.42)
put(now,5.45,pizz(56,1.6),.5);put(now,7.2,pizz(68,1.2),.38)
# --- the question: sneaking about in A minor
WB=[45,48,52,51,50,53,57,56]
for k in range(9):
    t=8.6+k*b;put(now,t,pizz(WB[k%8],.6),.46)
    if k%2:
        for m in(57,60,64):put(now,t,pizz(m+12,.3),.10,(m-60)/14)
# --- the tangle: every note at once
for i in range(40):put(now,13.75+i*.05,pizz(int(rng.integers(52,82)),.3),.10+.004*i,rng.uniform(-.7,.7))
put(now,15.5,pizz(40,.4),.2)
for i,a in enumerate((17.25,17.8,18.45,18.95)):put(now,a,pizz((56,59,62,64)[i],.7),.30)
put(now,18.3,cello([(0,56),(1.55,62)],1.6),.05)
# --- each career adds an instrument
CH=[((45),(57,60,64)),((41),(57,60,65)),((48),(55,60,64)),((43),(55,59,62))]
T0=21.6;k=0
while T0+k*b<41.6:
    t=T0+k*b;ro,ch=CH[(k//4)%4];q=k%4;pause=35.9<t<38.0
    if not pause:
        put(now,t,pizz(ro if q!=2 else ro+7,.6),.50)
        if q in(1,3):
            for m in ch:put(now,t,pizz(m+12,.35),.11,(m-60)/14)
        if q in(0,2):put(now,t,kick(),.26)
    if t>27.0 and not pause:   # the microphone brings the ticking clock
        for h in range(4):put(now,t+h*b/4,hat(),.05 if h%2 else .03,.35)
        put(now,t+b/2,pizz(ch[k%3]+24,.18),.07,.4)
    if t>31.7 and not pause:   # the headphones bring everything
        if q in(1,3):put(now,t,clap(),.13)
        if q==0:
            for m in ch:put(now,t,ep(m,2.0),.075,(m-60)/12);put(now,t,pad(m+12,4*b),.012)
        for h in(0,1):
            n=[69,72,76,74,72,76,79,76][(k*2+h)%8];put(now,t+h*b/2,bell(n,.7),.055,.25)
    k+=1
put(now,35.95,pizz(45,1.4),.5);put(now,37.95,pizz(51,1),.45)
# --- writing 192, up and up
for i,m in enumerate((57,60,62,64,67,69,72,74,76,79,81,84)):put(now,41.65+i*.16,pizz(m,.4),.24+.008*i,-.4+.07*i)
for m in(45,57,60,64,67):put(now,43.55,pizz(m,1.8),.26,(m-57)/20)
for m in(41,53,57,60,64):put(now,45.38,pizz(m,1.6),.24,(m-55)/20)
# --- the gap: hanging on the last chord before home
put(now,47.9,cello([(0,52),(5.6,52)],5.65),.05);put(now,47.9,cello([(0,56),(2.8,56),(3.2,59),(5.6,59)],5.65),.045);put(now,50.8,cello([(0,62),(2.7,62)],2.75),.04)
for i,a in enumerate((48.05,48.7,50.8,51.55,52.9,53.25)):put(now,a,pizz((64,68,64,71,68,71)[i],.8),.24)
# --- home, and it is a major chord now
for m in(33,45,52,57,61,64,69):put(now,54.2,pizz(m,3.4),.32,(m-55)/40)
for m in(57,61,64,69):put(now,54.25,pad(m,3.9)*np.minimum(1,tt(3.9)/.3),.03,(m-62)/14);put(now,54.25,ep(m,3.6),.13,(m-62)/14)
for i,m in enumerate((69,73,76,81,85,88)):put(now,54.5+i*.11,bell(m,1.6),.08,(-1)**i*.4)
put(now,55.35,pizz(62,1.4),.42,-.3);put(now,55.55,pizz(69,2.2),.48,.3);put(now,55.55,kick(),.4)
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
def twang(a,m=45,g=.2):x=tt(.9);S(a,np.sin(2*np.pi*hz(m)*x*(1+.012*np.sin(2*np.pi*9*x)))*np.exp(-x*5)+.5*np.sin(4*np.pi*hz(m)*x)*np.exp(-x*7),g)
twang(1.9,50,.12);twang(5.45,45,.26);S(5.42,thud(),.24)
for a in(7.2,7.8):S(a,pop(80),.09)
S(8.05,bell(76,.3),.05);S(8.05,wh(.45,500,2400),.10);S(8.52,pop(66),.18)
S(8.7,wh(1.5,180,4000),.2);slide(9.0,11.0,(57,64,69,60),.04)
for a in(11.1,21.6,21.8,27.2,27.35,31.65,31.85,43.1):S(a,thud(),.17);S(a+.02,wh(.12,900,3500,0),.07)
x=tt(2.0);sc=bp(rng.normal(size=len(x)),1800,6000)*(.4+.6*np.abs(np.sin(2*np.pi*7*x)))*np.minimum(1,x/.2)*np.minimum(1,(2-x)/.1);S(13.6,sc,.085)
for i in range(4):S(16.12+i*.09,pop(84+(i%2)*4),.05,-.2+.12*i)
S(18.45,cello([(0,45),(1.35,57)],1.4),.05);S(19.85,wh(1.2,300,6500),.3);slide(19.85,21.4,(45,69,81),.07);S(19.85,pop(60),.25)
hb=lambda a:(S(a,thud(),.17),S(a+.13,thud(),.11))
for i in range(int(4.3*1.7)):hb(22.0+i/1.7)
S(26.15,wh(1.0,240,3800),.2);slide(26.3,27.3,(64,76,72),.045);S(30.65,wh(1.0,240,3800),.2);slide(30.75,31.8,(67,79,76),.045)
for i in range(3):S(29.55+i*.19,bell(81,.25),.05,.3)
S(35.85,wh(1.4,160,3000),.22);S(37.95,thud(),.2)
for i,a in enumerate((40.2,40.5,40.8)):S(a,pop(66+i*4),.2,-.3+.3*i)
S(41.2,wh(1.2,200,3600),.2);S(45.38,bell(84,1),.06)
S(46.1,wh(1.9,180,3600),.22);slide(46.1,48.0,(69,76,64,52),.04)
S(53.5,cello([(0,56),(.68,69)],.7),.09);S(53.5,wh(.7,300,6000),.18);S(54.18,thud(),.4);twang(54.2,57,.24)
S(54.4,wh(1.2,160,5200),.24);S(55.35,thud(),.25);S(55.2,pop(62),.2,-.3);S(55.4,pop(69),.2,.2);S(57.0,pop(76),.05)
fx=rev(fx,.12)
sr,vo=wavfile.read('audio/vo.wav');vo=np.pad(vo.astype(float),(0,4*SR));vo*=.118/np.sqrt((vo[np.abs(vo)>.02]**2).mean());g0=np.ones(len(vo));g0[int(15.55*SR):int(16.25*SR)]=1.35;vo*=g0;en=np.sqrt(np.maximum(0,sosfiltfilt(butter(1,3,fs=SR,output='sos'),vo**2)));du=1-.48*np.clip(en/.05,0,1)
mu*=.062/np.sqrt((mu[:N]**2).mean());fx*=.8;fade=np.clip((D-t)/.6,0,1)
for name,g in(('mix',1),('novoice',0)):
    y=(mu*((du if g else np.ones(len(du)))[:,None])+fx+g*vo[:,None])*fade[:,None];y=np.tanh(y[:N]*1.55)/1.55;y*=.86/np.abs(y).max();wavfile.write(f'audio/{name}.wav',SR,(y*32767).astype(np.int16))
lv=lambda x,a,c:round(float(20*np.log10(np.sqrt((x[int(a*SR):int(c*SR)]**2).mean())+1e-9)),1);bd=(mu*du[:,None]+fx).mean(1)
bdg=[(a,c,lv(vo,a,c),lv(bd,a,c)) for a,c in((0,5),(8.6,12.6),(16,19),(22,26),(28,30),(32,35.4),(38,41),(48,52),(55.5,56.4))];print(bdg)
