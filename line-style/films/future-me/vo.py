import numpy as np,subprocess,json
from scipy.io import wavfile
SR=48000
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/v1.mp3','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=1.5,equalizer=f=3500:t=q:w=1.2:g=1.5','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
if __name__=='__main__':
    e=lambda a,b:' '.join(f'{1000*np.sqrt((v[int(x*SR):int((x+.1)*SR)]**2).mean()):.0f}' for x in np.arange(a,b,.1))
    for c in(14.6,19.55,50.95,52.12):print(c,e(c-.5,c+.6))
D=59;o=np.zeros(D*SR)
for a,b,s in((0,14.6,.35),(14.6,19.55,.9),(19.55,50.95,1.25),(50.95,52.12,1.65),(52.12,99,3.25)):
    x=v[int(a*SR):int(b*SR)].copy();n=240;x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);i=int((a+s)*SR);x=x[:len(o)-i];o[i:i+len(x)]+=x
wavfile.write('audio/vo.wav',SR,o.astype(np.float32))
