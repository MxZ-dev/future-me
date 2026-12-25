import numpy as np,subprocess,json
from scipy.io import wavfile
SR=48000
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/v1.mp3','-af','highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=1.5,equalizer=f=3500:t=q:w=1.2:g=1.5','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
D=52;o=np.zeros(D*SR)
for a,b,s in((0,39.9,.25),(39.9,45.4,.65),(45.4,99,1.55)):
    x=v[int(a*SR):int(b*SR)].copy();n=240;x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);i=int((a+s)*SR);o[i:i+len(x)]+=x[:len(o)-i]
wavfile.write('audio/vo.wav',SR,o.astype(np.float32));h=SR//60;e=np.array([np.sqrt((o[i:i+h*4]**2).mean()) for i in range(0,len(o)-h*4,h)]);e=np.clip(e/np.percentile(e,97),0,1)
open('film/env.js','w').write('window.ENV='+json.dumps([round(float(x),2) for x in e]))
