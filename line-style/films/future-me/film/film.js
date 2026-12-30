const DUR=58.2,W=1920,H=1080,X=document.getElementById('c').getContext('2d'),mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const PAPER='#f5ecdb',INK='#1d1b3b',RED='#ff4a2e',YEL='#ffc02e',PNK='#ff9fb8',BLU='#2e86e6',SEA='#93d3ee';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),L=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>cl((t-a)/(b-a)),io=x=>x<.5?16*x**5:1-(-2*x+2)**5/2,cu=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,out=x=>1-(1-x)**4,back=x=>{const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const {pts,reg}=build(),N=pts.length,R={};reg.forEach(r=>R[r.n]=r.a);
// the missing piece
const G=18,LOOP=pts.concat(Array.from({length:G},(_,i)=>[-2960,620-170*(i+1)/(G+1)]));
const kf=(K,t,e)=>{if(t<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i],k=e(P(t,a[0],b[0]));return a.slice(1).map((v,j)=>j==2?Math.exp(L(Math.log(v),Math.log(b[j+1]),k)):L(v,b[j+1],k))}return K[K.length-1].slice(1)};
const Q=Math.PI/2;
// camera: time, x, y, zoom, rotation
const CAM=[[0,-2960,560,3.3,Q],[5.4,-2960,540,3.5,Q],[7,-2960,535,4.4,Q],[8.5,-2960,535,4.6,Q],[10.5,-1880,-120,1.02,0],[13.1,-1870,-125,1.05,0],[14.4,-620,-110,1.12,0],[19.9,-600,-105,1.18,0],[21.5,330,-310,.92,0],[26.1,335,-312,.94,0],[27.3,1480,-310,.92,0],[30.6,1490,-312,.94,0],[31.7,2500,-310,.92,0],[35.8,2500,-312,.94,0],[37.2,-20,330,.285,0],[41.2,-20,330,.29,0],[42.5,1040,960,.92,0],[46.1,1035,960,.94,0],[47.15,-1650,900,.72,.12],[48.1,-2960,535,3.5,Q],[54.3,-2960,535,4.6,Q],[55.05,-200,60,.35,0],[55.68,2224,60,.165,0],[60,2224,60,.166,0]];
// how far the ink has run: time, index
const HD=[[8.55,1],[9.2,70],[11.0,R.bubble[1]-70],[13.3,R.bubble[1]-12],[13.7,R.tangle[0]+20],[15.75,R.tangle[1]-14],[19.8,R.tangle[1]-10],[21.75,R.steth[1]-40],[26.2,R.steth[1]-14],[27.35,R.mic[1]-24],[30.65,R.mic[1]-12],[31.85,R.phones[1]-70],[35.9,R.phones[1]-20],[41.5,R.phones[1]+4],[42.1,R.two[0]+8],[43.55,R.one[1]],[46.1,R.one[1]+20],[47.75,N-20],[48,N]];
const head=t=>{if(t<8.55)return 0;for(let i=1;i<HD.length;i++)if(t<=HD[i][0]){const a=HD[i-1],b=HD[i];return L(a[1],b[1],P(t,a[0],b[0]))}return N};
// inks with a printed grain
const INKS={};const ink=c=>INKS[c]||(INKS[c]=(()=>{const n=mk(420,420),g=n.getContext('2d');g.fillStyle=c;g.fillRect(0,0,420,420);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;g.globalCompositeOperation='destination-out';for(let i=0;i<5200;i++){g.globalAlpha=.25+r()*.6;const q=.4+r()*1.5;g.fillRect(r()*420,r()*420,q,q)}return X.createPattern(n,'repeat')})());
let GR;
const poly=(a,b,ex=[])=>{const p=new Path2D();for(let i=a;i<b;i+=2)p.lineTo(...pts[i]);ex.forEach(q=>p.lineTo(...q));p.closePath();return p};
const near=(a,x,y)=>{let b=a[0],m=1e9;for(let i=a[0];i<a[1];i++){const d=Math.hypot(pts[i][0]-x,pts[i][1]-y);if(d<m){m=d;b=i}}return b};
const rr=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p},disc=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,7);return p};
const mk0=R.mic,BL={bubble:poly(near(R.bubble,-1880-215,20),near([R.bubble[0]+200,R.bubble[1]],-1880-90,20)),mic:poly(near(mk0,1480-84,-280),near([mk0[0]+90,mk0[1]],1480+84,-280)),chest:disc(698,-100,106),cupL:rr(2150,-215,180,290,75),cupR:rr(2670,-215,180,290,75),n:rr(300,540,1500,850,60)};
const spot=(p,c,t,a,cx,cy,dx=16,dy=14,o=1,op='multiply')=>{const k=P(t,a,a+.42);if(k<=0||o<=0)return;const s=L(.55,1,back(k))*o;X.save();X.globalCompositeOperation=op;X.translate(cx+dx,cy+dy);X.scale(s,s);X.translate(-cx,-cy);X.fillStyle=ink(c);X.fill(p);X.restore()};
const bump=(t,a)=>1+.16*Math.sin(P(t,a,a+.45)*Math.PI);
const D1=disc(400,-250,455),D2=disc(1480,-330,400),D3=disc(2500,-260,470),D0=disc(-760,-140,400);
const wob=(i,s,a)=>[a*(Math.sin(i*.053+s*1.9)+Math.sin(i*.021+s*3.1)),a*(Math.cos(i*.047+s*2.3)+Math.sin(i*.027+s*4.7))];
const pluck=(t,a,d=.9)=>t<a||t>a+d?0:Math.sin((t-a)*58)*Math.exp(-(t-a)*5.2);
const inR=(i,r)=>i>=r[0]&&i<r[1];
// every point of the line, alive
const TS=[-1090,180],TE=[-430,180];
function pos(i,t,m){let[x,y]=LOOP[i];const s=Math.floor(t*8);let[a,b]=wob(i,s,1.5*(1-m)*cl(Math.min(i,N-i)/70));
 if((t<9.4||(t>47&&t<55))&&(i<72||i>N-92)){const u=y-535,v=(pluck(t,1.9)*.8+pluck(t,5.45)*1.1+pluck(t,54.2)*1.3)*15;x+=v*Math.cos(cl(u/210,-1,1)*Q);const e=Math.exp(-((Math.abs(u)-85)**2)/900);if(t>48&&t<53.6)x+=e*Math.sin(t*7+(u>0?0:2.2))*4*P(t,48,48.6)*(1-P(t,53.2,53.5))}
 else if(inR(i,R.bubble)){const g=P(t,11.1,11.2)*(1-P(t,12.7,13));if(y<30){x+=Math.sin(t*31)*4*g;y+=Math.cos(t*27)*5*g}}
 else if(inR(i,R.tangle)){const q=(i-R.tangle[0])/(R.tangle[1]-R.tangle[0]),pl=P(t,18.45,18.6)*(1-P(t,19.6,19.8)),k=cu(P(t,19.85+(1-q)*.55,20.3+(1-q)*.75)),calm=1-.75*P(t,16.4,17.6),e=Math.min(1,q*14,(1-q)*14);
  const sw=1+.05*Math.sin(t*9)*calm+.04*pl*Math.sin(t*40);x=-760+(x+760)*L(1,sw,e)+Math.sin(t*23+i*.02)*6*calm*e;y=-120+(y+120)*L(1,2-sw,e)+Math.cos(t*19+i*.017)*6*calm*e;x=L(x,L(TS[0],TE[0],q),k);y=L(y,L(TS[1],TE[1],q)-Math.sin(q*40+t*20)*60*Math.sin(k*Math.PI)*e,k)}
 else if(inR(i,R.steth)){const dx=x-698,dy=y+100,d=Math.hypot(dx,dy);if(d<112){const h=(t*1.7)%1,p=1+.10*(Math.exp(-((h-.1)**2)/.003)+.6*Math.exp(-((h-.32)**2)/.003));x=698+dx*p;y=-100+dy*p}}
 else if(inR(i,R.mic)&&y<100){const g=P(t,28.3,28.5)*(1-P(t,30.4,30.7)),k=(100-y)/700;x+=Math.sin(t*5.5)*34*k*g}
 else if(inR(i,R.phones)&&y<150){const g=P(t,32,32.4);y+=-Math.abs(Math.sin((t-32)*Math.PI/(60/112)))*16*g;x+=Math.sin((t-32)*Math.PI/(60/112))*8*g}
 else if(inR(i,R.back)&&i<N-60){const q=(i-R.back[0])/(N-60-R.back[0]);y+=Math.sin(t*3-q*14)*14*Math.sin(q*Math.PI)}
 x+=a;y+=b;
 if(m>0){const q=(i+G/2)/(LOOP.length),A=Math.PI+q*2*Math.PI,k=io(cl(m*1.25-.25*Math.abs(q*2-1)));x=L(x,-200+Math.cos(A)*1000,k);y=L(y,60+Math.sin(A)*1000,k)}
 return[x,y]}
function stroke(a,b,t,m,c,w){if(b-a<1)return;X.beginPath();for(let i=a;i<b;i++){const p=pos(i,t,m);i==a?X.moveTo(...p):X.lineTo(...p)}const f=b%1;if(f>0&&Math.ceil(b)<LOOP.length){}X.strokeStyle=c;X.lineWidth=w;X.lineCap=X.lineJoin='round';X.stroke()}
// words: text, x, y, size, colour, align, [word times], leave. 's' = fixed to the screen
const WY=-728,T=[
['s','This line is your life.',960,310,140,INK,'center',[.45,.78,1.25,1.5,1.82],2.7],
['s','So far.',960,310,140,INK,'center',[2.8,3.05],3.85],
['s','And then it just stops.',960,310,140,INK,'center',[3.92,4.18,4.85,5.1,5.38],6.35],
['s','There.',960,310,140,RED,'center',[7.25],8],
['s','And everybody wants to know…',960,985,100,INK,'center',[8.95,9.1,9.4,9.6,9.75],11],
['w','So!',-1880,-120,250,INK,'center',[11.15],11.62],
['w','What do you',-1880,-190,128,INK,'center',[11.75,11.92,12.05],54.55],
['w','want to be?',-1880,-50,128,INK,'center',[12.17,12.36,12.48],54.55],
['w','That.',-400,-90,190,INK,'left',[15.74],16.95],
['w','Don’t panic.',-400,-90,108,INK,'left',[17.2,17.45],18.25],
['w','Find the end',-400,-150,108,INK,'left',[18.4,18.68,18.88],19.98],
['w','and pull.',-400,-30,108,RED,'left',[19.52,19.76],19.98],
['w','Busy night in A&E.',330,WY,120,INK,'center',[23.22,23.55,23.75,23.88],24.75],
['w','You’re in charge.',330,WY,120,INK,'center',[24.85,25.08,25.25],26.3],
['w','Breaking news.',1480,WY,120,INK,'center',[28.35,28.84],29.4],
['w','You’re live.',1480,WY,120,RED,'center',[29.6,29.8],30.75],
['w','A film needs its music.',2500,WY,116,INK,'center',[32.6,32.77,33.12,33.32,33.48],34.6],
['w','Now.',2500,WY,130,RED,'center',[35],35.95],
['w','So which one’s you?',-20,950,380,INK,'center',[35.95,36.76,36.93,37.24],37.85],
['w','Wrong question.',-20,950,380,RED,'center',[37.95,38.2],38.95],
['w','You’re not choosing.',-20,950,380,INK,'center',[39,39.17,39.4],40.1],
['w','You’re trying them on.',-20,950,380,INK,'center',[40.2,40.5,40.84,41.08],41.55],
['w','careers.',1050,1330,150,INK,'center',[43.55],45],
['w','Free.',1050,1330,150,INK,'center',[45.38],46.6],
['s','What about the gap?',960,310,140,INK,'center',[46.5,46.68,46.96,47.08],47.95],
['s','It was never missing.',960,310,140,INK,'center',[48.03,48.2,48.46,48.68],49.5],
['s','It’s just the bit',960,310,140,INK,'center',[49.63,49.88,50.12,50.27],50.72],
['s','you haven’t drawn yet.',960,310,140,INK,'center',[50.8,50.92,51.24,51.56],52.6],
['s','So go on.',960,310,140,RED,'center',[52.9,53,53.24],54.3],
['s','Future Me',795,590,208,INK,'left',[55.56,55.88],99],
['s','Draw yours. It’s free.',803,690,68,INK,'left',[56.35,56.43,56.55,56.63],99],
['s','future-me-xyz.vercel.app',803,768,46,INK,'left',[56.8],99]];
function words(t,mode){for(const[k,s,x,y,z,c,al,ts,lv]of T){if(k!=mode||t<ts[0]||t>lv+.3)continue;X.font=`800 ${z}px BG`;X.letterSpacing=(-.035*z)+'px';X.textBaseline='alphabetic';X.textAlign='left';const w=s.split(' '),sp=z*.23,ws=w.map(q=>X.measureText(q).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(w.length-1);let cx=al=='center'?x-tot/2:x;w.forEach((q,i)=>{const p=P(t,ts[i],ts[i]+.3);if(p>0){const e=back(p),o=P(t,lv+i*.03,lv+.2+i*.03)**2;X.save();X.translate(cx+ws[i]/2,y+(1-out(p))*z*.5-o*z*.6);X.rotate((1-e)*(i%2?.12:-.12));const sc=L(.6,1,e)*(1-o);X.scale(sc,sc);X.globalAlpha=cl(p*4);X.fillStyle=c;X.fillText(q,-ws[i]/2,0);X.restore()}cx+=ws[i]+sp})}}
function frame(t){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.fillStyle=PAPER;X.fillRect(0,0,W,H);
 const[cx,cy,z,r]=kf(CAM,t,cu),m=P(t,54.5,55.4),fo=1-cu(P(t,54.75,55.15)),fm=cu(P(t,55.08,55.68));
 X.translate(W/2+Math.sin(t*.9)*5*(1-fm),H/2+Math.cos(t*.7)*4*(1-fm));X.scale(z,z);X.rotate(r);X.translate(-cx,-cy);
 spot(BL.bubble,YEL,t,11.1,-1880,-180,18,14,fo);
 spot(D0,PNK,t,15.72,-760,-140,0,0,fo*(1-cu(P(t,20,20.7))));
 spot(D1,SEA,t,21.6,400,-250,0,0,fo*bump(t,40.2));spot(BL.chest,RED,t,21.8,698,-100,12,10,fo,'source-over');
 spot(D2,YEL,t,27.2,1480,-330,0,0,fo*bump(t,40.5));{const g=P(t,28.3,28.5)*(1-P(t,30.4,30.7));spot(BL.mic,RED,t,27.35,1480,-450,16+Math.sin(t*5.5)*24*g,12,fo)}
 spot(D3,PNK,t,31.65,2500,-260,0,0,fo*bump(t,40.8));{const g=P(t,32,32.4),b=(t-32)*Math.PI/(60/112),yy=-Math.abs(Math.sin(b))*16*g;spot(BL.cupL,BLU,t,31.8,2240,-70,14+Math.sin(b)*8*g,12+yy,fo,'source-over');spot(BL.cupR,BLU,t,31.88,2760,-70,14+Math.sin(b)*8*g,12+yy,fo,'source-over')}
 spot(BL.n,YEL,t,43.1,1050,965,0,0,fo);
 // live, and music
 X.lineCap='round';if(t>29.55&&t<30.7){X.strokeStyle=RED;X.lineWidth=13;for(const s of[-1,1])for(let j=0;j<3;j++){const f=(t*1.6+j/3)%1;X.globalAlpha=(1-f)*P(t,29.55,29.7);X.beginPath();const c=s>0?0:Math.PI;X.arc(1480,-420,L(240,470,f),c-.42,c+.42);X.stroke()}X.globalAlpha=1}
 if(t>32.2&&t<35.9)for(let j=0;j<6;j++){const f=((t-32.2)*.55+j/6)%1,s=j%2?1:-1;if((t-32.2)*.55+j/6<1)continue;X.save();X.globalAlpha=Math.sin(f*Math.PI)*(1-P(t,35.6,35.9));X.translate(2500+s*(400+f*230+30*Math.sin(f*9)),-60-f*420);X.rotate(.25*Math.sin(f*8+j));X.fillStyle=X.strokeStyle=j%3?INK:RED;X.lineWidth=11;X.beginPath();X.ellipse(0,0,26,19,-.4,0,7);X.fill();X.beginPath();X.moveTo(22,-6);X.lineTo(22,-92);X.quadraticCurveTo(48,-70,56,-44);X.stroke();X.restore()}
 // the logo: the dot is you, the ring is Future You
 if(fm>0){const d=back(P(t,55.2,55.7));X.fillStyle=ink(RED);X.beginPath();X.arc(-200-1480*Math.max(0,d),60,790*Math.min(1,P(t,55.15,55.35)*4),0,7);X.fill()}
 const fd=P(t,55.0,55.35);if(fd>0){X.fillStyle=ink(YEL);X.beginPath();X.arc(-200,60,1000*out(fd),0,7);X.fill()}
 if(t>55.35){const k=back(P(t,55.35,55.7)),bl=t>57&&t<57.14?.12:1;X.fillStyle=INK;X.beginPath();X.ellipse(-200+60*Math.sin(P(t,56.1,56.5)*Math.PI/2),60,395*k,395*k*bl,0,0,7);X.fill()}
 words(t,'w');
 const lw=26*Math.pow(z,-.62)*L(1,1.25,m)*L(1,2.55,fm),hd=head(t);
 const dot=(x,y,k=1)=>{X.fillStyle=RED;X.beginPath();X.arc(x,y,lw*(.8+.12*Math.sin(t*20))*k,0,7);X.fill()};
 // the line so far, up to where it stops
 if(t<12){const a=N-95,q=Math.max(P(t,-1,5.4)*.9,L(.88,1,out(P(t,4.9,5.42)))*(t>4.9)),e=L(N-21,N-1,q);stroke(a,Math.floor(e)+1,t,0,INK,lw);const p=pos(Math.floor(e),t,0);
  if(t<8.05){const n=P(t,7.55,8.05);dot(p[0],p[1]+Math.sin(n*Math.PI)*10)}else if(t<8.55){const k=P(t,8.05,8.55);dot(L(p[0],LOOP[0][0],k)-Math.sin(k*Math.PI)*36,L(p[1],LOOP[0][1],cu(k)))}}
 if(t>=8.55){stroke(0,Math.floor(hd),t,m,INK,lw);if(t<53.6){const p=pos(Math.min(N-1,Math.floor(hd)),t,0),w=t>48?Math.max(0,Math.sin(t*4.2))**3*9:0;dot(p[0],p[1]-w,t>48?1.15:1)}}
 const cg=cu(P(t,53.5,54.18));if(cg>0){stroke(N-1,N-1+Math.max(2,Math.ceil((G+1)*cg)),t,m,RED,lw);if(cg>=1){X.beginPath();X.moveTo(...pos(N+G-1,t,m));X.lineTo(...pos(0,t,m));X.stroke()}
  if(fm>0){X.globalAlpha=P(fm,0,.4);stroke(N-3,N+G,t,m,INK,lw);X.beginPath();X.moveTo(...pos(N+G-1,t,m));X.lineTo(...pos(0,t,m));X.stroke();X.globalAlpha=1}}
 if(t>7.15&&t<8.1)for(let j=0;j<2;j++){const q=((t-7.15)/.62+j*.5)%1;X.globalAlpha=(1-q)*P(8.1-t,0,.2);X.strokeStyle=RED;X.lineWidth=10/z;X.beginPath();X.arc(-2960,535,L(6,38,out(q)),0,7);X.stroke()}X.globalAlpha=1;
 // the tangle has eyes
 const ey=P(t,15.75,15.9)*(1-P(t,19.85,20));if(ey>0){const bl=(Math.abs(t-16.3)<.07||Math.abs(t-17)<.07||Math.abs(t-19)<.07)?.1:1,pn=t<17.3?1:0,lx=t>18.4?16:pn*Math.sin(t*13)*7;for(const s of[-1,1]){X.fillStyle=PAPER;X.beginPath();X.ellipse(-760+s*72,-150,56*ey,62*ey*Math.max(.12,bl),0,0,7);X.fill();X.strokeStyle=INK;X.lineWidth=13;X.stroke();if(bl==1){X.fillStyle=INK;X.beginPath();X.arc(-760+s*72+lx,-146+(t>18.4?16:0),(pn?15:24)*ey,0,7);X.fill()}}}
 X.setTransform(1,0,0,1,0,0);words(t,'s');
 X.globalCompositeOperation='overlay';X.globalAlpha=.16;X.fillStyle=GR;const s=Math.floor(t*12);X.translate(-(s*97)%400,-(s*53)%400);X.fillRect(0,0,W+400,H+400);X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over'}
window.__duration=DUR;window.__events=[];
(async()=>{await document.fonts.load('800 40px BG');const n=mk(512,512),g=n.getContext('2d'),d=g.createImageData(512,512);let s=7;for(let i=0;i<262144;i++){s=(s*16807)%2147483647;const v=128+(s/2147483647-.5)*110;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0);GR=X.createPattern(n,'repeat');frame(0);window.READY=true})();
window.__seek=t=>frame(t);
const ac=mk(W,H),ag=ac.getContext('2d');window.__blur=(t,n)=>{for(let i=0;i<n;i++){frame(Math.min(DUR-.001,t+i/n/120));ag.globalAlpha=1/(i+1);ag.drawImage(X.canvas,0,0)}return ac.toDataURL('image/jpeg',.96)}
