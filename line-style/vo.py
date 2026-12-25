import numpy as np,subprocess,json
from scipy.io import wavfile
SR=48000
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/v1.mp3','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=1.5,equalizer=f=3500:t=q:w=1.2:g=1.5','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
if __name__=='__main__':
    e=[float(np.sqrt((v[int(a*SR):int((a+.1)*SR)]**2).mean())) for a in np.arange(0,35.5,.1)];q=lambda a,b:' '.join(f'{x*1000:.0f}' for x in e[int(a*10):int(b*10)])
    print('24.6',q(24.6,27));print('27.2',q(27.2,29.6));print('32',q(32,35.4))
D=41;o=np.zeros(D*SR)
for a,b,s in((0,25.7,.35),(25.7,28.0,1.35),(28.0,29.0,2.05),(29.0,32.78,2.35),(32.78,99,3.45)):
    x=v[int(a*SR):int(b*SR)].copy();n=240;x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);i=int((a+s)*SR);x=x[:len(o)-i];o[i:i+len(x)]+=x
wavfile.write('audio/vo.wav',SR,o.astype(np.float32))
