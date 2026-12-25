const DUR=40,W=1920,H=1080,X=document.getElementById('c').getContext('2d'),mk=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const PAPER='#f5ecdb',INK='#1d1b3b',RED='#ff4a2e',YEL='#ffc02e',PNK='#ff9fb8',BLU='#2e86e6',SEA='#93d3ee';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),L=(a,b,k)=>a+(b-a)*k,P=(t,a,b)=>cl((t-a)/(b-a)),io=x=>x<.5?16*x**5:1-(-2*x+2)**5/2,cu=x=>x<.5?4*x**3:1-(-2*x+2)**3/2,out=x=>1-(1-x)**4,back=x=>{const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const {pts,reg}=build(),N=pts.length,R={};reg.forEach(r=>R[r.n]=r.a);
// the missing piece
const G=18,LOOP=pts.concat(Array.from({length:G},(_,i)=>[-2960,620-170*(i+1)/(G+1)]));
const kf=(K,t,e)=>{if(t<=K[0][0])return K[0].slice(1);for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i],k=e(P(t,a[0],b[0]));return a.slice(1).map((v,j)=>j==2?Math.exp(L(Math.log(v),Math.log(b[j+1]),k)):L(v,b[j+1],k))}return K[K.length-1].slice(1)};
const Q=Math.PI/2;
// camera: time, x, y, zoom, rotation
const CAM=[[0,-2960,535,3.3,Q],[4.9,-2960,535,3.5,Q],[6.9,-2960,535,4.6,Q],[10.9,-2960,535,5,Q],[13.1,-1640,-150,1.02,0],[14.05,-1600,-160,1.04,0],[14.95,-150,-790,1.12,0],[15.75,-120,-790,1.14,0],[16.75,1900,-440,1.1,0],[17.55,1930,-430,1.12,0],[18.5,2330,60,.95,.05],[19.35,1750,760,.8,0],[20.3,600,860,.74,0],[22.2,590,860,.76,0],[23.5,520,880,1.68,0],[27.1,510,880,1.76,0],[28.5,-900,1010,1,0],[29.3,-2150,900,1,0],[30.15,-2240,-70,.9,0],[31.2,-2240,-75,.91,0],[32.7,-200,120,.325,0],[33.65,-200,120,.334,0],[34.55,-2960,535,3.5,Q],[36.9,-2960,535,4.4,Q],[37.85,-200,60,.38,0],[41,-200,60,.385,0]];
// how far the ink has run: time, index
const HD=[[11,70],[13.45,R.cat[1]-8],[14.1,R.cat[1]+30],[15.05,R.key[1]-30],[15.8,R.key[1]+30],[16.8,R.car[1]-70],[17.6,R.car[1]-10],[19.1,R.whale[0]+30],[21.3,R.whale[1]-70],[22.4,R.whale[1]-10],[23.95,R.phone[1]-6],[27.2,R.phone[1]+40],[29.4,N-60],[29.8,N]];
const head=t=>{if(t<11)return 70;for(let i=1;i<HD.length;i++)if(t<=HD[i][0]){const a=HD[i-1],b=HD[i];return L(a[1],b[1],P(t,a[0],b[0]))}return N};
// inks with a printed grain
const INKS={};const ink=c=>INKS[c]||(INKS[c]=(()=>{const n=mk(420,420),g=n.getContext('2d');g.fillStyle=c;g.fillRect(0,0,420,420);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;g.globalCompositeOperation='destination-out';for(let i=0;i<5200;i++){g.globalAlpha=.25+r()*.6;const q=.4+r()*1.5;g.fillRect(r()*420,r()*420,q,q)}return X.createPattern(n,'repeat')})());
let GR;
const poly=(a,b,ex=[])=>{const p=new Path2D();for(let i=a;i<b;i+=2)p.lineTo(...pts[i]);ex.forEach(q=>p.lineTo(...q));p.closePath();return p};
const near=(a,x,y)=>{let b=a[0],m=1e9;for(let i=a[0];i<a[1];i++){const d=Math.hypot(pts[i][0]-x,pts[i][1]-y);if(d<m){m=d;b=i}}return b};
const BL={cat:poly(near(R.cat,-1950-215,-150+60),near(R.cat,-1950+164,-150+290),[[-1840,176],[-2050,172],[-2102,130],[-2150,40]]),key:poly(near(R.key,-150-420,-860),near(R.key,-150-420,-820+62)),car:poly(near(R.car,1900+380,-330+128),near(R.car,1900-424,-330+50),[[1476,-202]]),whale:poly(near(R.whale,500+456*1.7,900-191*1.7),near(R.whale,500+440*1.7,900-30*1.7)),phone:poly(near(R.phone,330+262*.74,880+200*.74),near(R.phone,330-262*.74,880+220*.74),[[138,1066],[524,1066]])};
BL.wheels=new Path2D();for(const x of[-200,210]){BL.wheels.moveTo(1900+x+90,-200);BL.wheels.arc(1900+x,-200,90,0,7)}
const spot=(p,c,t,a,cx,cy,dx=16,dy=14,o=1)=>{const k=P(t,a,a+.42);if(k<=0||o<=0)return;const s=L(.55,1,back(k))*o;X.save();X.globalCompositeOperation='multiply';X.translate(cx+dx,cy+dy);X.scale(s,s);X.translate(-cx,-cy);X.fillStyle=ink(c);X.fill(p);X.restore()};
const disc=(x,y,r)=>{const p=new Path2D();p.arc(x,y,r,0,7);return p};
const MOON=disc(-1760,-330,470),SUN=disc(2060,-560,330),HALO=disc(-60,-830,350);
const wob=(i,s,a)=>[a*(Math.sin(i*.053+s*1.9)+Math.sin(i*.021+s*3.1)),a*(Math.cos(i*.047+s*2.3)+Math.sin(i*.027+s*4.7))];
const pluck=(t,a,d=.9)=>t<a||t>a+d?0:Math.sin((t-a)*58)*Math.exp(-(t-a)*5.2);
const RINGS=[24.75,26.15],ringing=t=>RINGS.some(a=>t>a&&t<a+.95)?1:0;
const inR=(i,r)=>i>=r[0]&&i<r[1];
// every point of the line, alive
function pos(i,t,m){let[x,y]=LOOP[i];const s=Math.floor(t*8);let[a,b]=wob(i,s,1.5*(1-m)*cl(Math.min(i,N-i)/70));
 if(t<11.6||(t>33.9&&t<37)){const u=y-535,v=(pluck(t,1.95)*.9+pluck(t,3.35)*1.3+pluck(t,36.62)*1.2)*15;x+=v*Math.cos(cl(u/210,-1,1)*Q);
  // the loose ends reach for each other
  const e=Math.exp(-((Math.abs(u)-85)**2)/900);if(t>7.4&&t<36.4)x+=e*Math.sin(t*7+(u>0?0:2.2))*5*P(t,7.4,8.2)*(1-P(t,36,36.34))}
 else if(inR(i,R.cat)){const lx=x+1950,ly=y+150;if(lx<-215&&ly<200){const k=cl((200-ly)/180)*cl((-215-lx)/80);x+=Math.sin(t*3.4)*26*k}}
 else if(inR(i,R.car)&&i<R.car[1]-95&&y<-100){const g=P(t,16.35,16.6)*(1-P(t,18.6,19));if(x>1450&&x<2330&&y<-230)y+=Math.sin(t*44)*4*g+Math.sin(t*9)*4*g}
 else if(inR(i,R.whale)){const lx=(x-500)/1.7,ly=(y-900)/1.7;if(ly<-190&&lx>250)y+=Math.sin(t*2.6)*20*cl((-190-ly)/110);if(ly<-240&&lx<0)y+=Math.sin(t*5+lx*.02)*9;if(lx>560&&ly>-150)y+=Math.sin(t*3+x*.012)*12}
 else if(inR(i,R.phone)){const g=ringing(t),ly=(y-880)/.74;if(g){const h=ly<-40?1:.35;x+=Math.sin(t*74)*6*h;y+=Math.cos(t*61)*5*h-(ly<-40?10:0)}}
 else if(inR(i,R.cord)&&i<N-40){const q=(i-R.cord[0])/(N-R.cord[0]);y+=Math.sin(t*3-q*14)*16*Math.sin(q*Math.PI)}
 x+=a;y+=b;
 if(m>0){const q=(i+G/2)/(LOOP.length),A=Math.PI+q*2*Math.PI,k=io(cl(m*1.25-.25*Math.abs(q*2-1)));x=L(x,-200+Math.cos(A)*1000,k);y=L(y,60+Math.sin(A)*1000,k)}
 return[x,y]}
function stroke(a,b,t,m,c,w){if(b-a<1)return;X.beginPath();for(let i=a;i<b;i++){const p=pos(i,t,m);i==a?X.moveTo(...p):X.lineTo(...p)}const f=b%1;if(f>0&&Math.ceil(b)<LOOP.length){}X.strokeStyle=c;X.lineWidth=w;X.lineCap=X.lineJoin='round';X.stroke()}
// words: text, x, y, size, colour, align, [word times], leave. 's' = fixed to the screen
const T=[
['s','See this line?',960,310,140,INK,'center',[.3,.55,.8],1.75],
['s','It’s one piece.',960,310,140,INK,'center',[1.78,2,2.25],3.1],
['s','It never breaks.',960,310,140,INK,'center',[3.12,3.28,3.72],4.7],
['s','But there’s a gap in it.',960,310,140,INK,'center',[4.75,4.95,5.12,5.25,5.4,5.55],6.35],
['s','There.',960,310,140,RED,'center',[6.85],7.95],
['s','It’s already bugging you.',960,310,140,INK,'center',[8.25,8.55,9.02,9.4],10.35],
['s','Don’t look away.',960,310,140,INK,'center',[11.35,11.55,11.7],12.05],
['w','Last night,',-1420,-430,120,INK,'left',[12.75,13.02],14.25],
['w','a cat',-1420,-290,170,INK,'left',[13.65,13.85],14.25],
['w','stole a key.',-150,-1085,130,INK,'center',[14.12,14.42,14.65],15.95],
['w','The key started a car.',1900,-690,118,INK,'center',[15.45,15.6,15.88,16.2,16.45],17.6],
['w','Straight into the sea.',1830,330,110,INK,'center',[17.98,18.45,18.78,18.95],19.45],
['w','There was a whale.',560,1455,140,INK,'center',[20.9,21.1,21.28,21.45],22.05],
['w','And inside…',560,1455,140,INK,'center',[22.28,22.42],23.1],
['w','a phone.',640,892,88,PAPER,'left',[23.75,23.88],24.85],
['w','Ringing.',640,892,88,YEL,'left',[25.15],27.0],
['s','Who calls a whale?',960,250,140,INK,'center',[27.78,28.03,28.35,28.5],29.75],
['w','The cat.',-3130,-190,170,INK,'left',[30.1,30.22],31.35],
['w','One line.',-1230,500,360,INK,'center',[32.85,33.2],33.75],
['s','And the gap?',960,310,140,INK,'center',[34.22,34.34,34.48],36.0],
['s','There.',960,310,140,RED,'center',[36.4],36.95],
['s','Better,',960,528,140,INK,'center',[38.12],99],
['s','right?',960,662,140,INK,'center',[38.5],99]];
function words(t,mode){for(const[k,s,x,y,z,c,al,ts,lv]of T){if(k!=mode||t<ts[0]||t>lv+.3)continue;X.font=`800 ${z}px BG`;X.letterSpacing=(-.035*z)+'px';X.textBaseline='alphabetic';X.textAlign='left';const w=s.split(' '),sp=z*.23,ws=w.map(q=>X.measureText(q).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(w.length-1);let cx=al=='center'?x-tot/2:x;w.forEach((q,i)=>{const p=P(t,ts[i],ts[i]+.3);if(p>0){const e=back(p),o=P(t,lv+i*.03,lv+.2+i*.03)**2;X.save();X.translate(cx+ws[i]/2,y+(1-out(p))*z*.5-o*z*.6);X.rotate((1-e)*(i%2?.12:-.12));const sc=L(.6,1,e)*(1-o);X.scale(sc,sc);X.globalAlpha=cl(p*4);X.fillStyle=c;X.fillText(q,-ws[i]/2,0);X.restore()}cx+=ws[i]+sp})}}
function frame(t){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';X.fillStyle=PAPER;X.fillRect(0,0,W,H);
 const[cx,cy,z,r]=kf(CAM,t,cu),m=P(t,37.2,38.4),fo=1-cu(P(t,37.35,37.9));
 const dx=Math.sin(t*.9)*5,dy=Math.cos(t*.7)*4;
 X.translate(W/2+dx,H/2+dy);X.scale(z,z);X.rotate(r);X.translate(-cx,-cy);
 // colour blocks
 spot(MOON,YEL,t,12.7,-1760,-330,0,0,fo);spot(BL.cat,RED,t,13.55,-1900,60,18,14,fo);
 spot(HALO,PNK,t,14.5,-60,-830,0,0,fo);spot(BL.key,YEL,t,14.95,80,-820,16,14,fo);
 spot(SUN,YEL,t,16.1,2060,-560,0,0,fo);spot(BL.car,PNK,t,16.72,1900,-250,16,12,fo);
 const sk=out(P(t,18.55,19.5))*fo;if(sk>0){X.save();X.globalCompositeOperation='multiply';const p=new Path2D(),x0=-900,x1=2620,yt=L(1750,650,sk),yb=1640;p.moveTo(x0+120,yb);p.quadraticCurveTo(x0,yb,x0,yb-120);for(let x=x0;x<=x1;x+=40)p.lineTo(x,Math.min(yb-60,yt+Math.sin(x*.011+t*1.8)*26+Math.sin(x*.004-t)*18));p.lineTo(x1,yb-120);p.quadraticCurveTo(x1,yb,x1-120,yb);p.closePath();X.fillStyle=ink(SEA);X.fill(p);X.restore()}
 spot(BL.whale,BLU,t,21.35,500,900,18,16,fo);
 if(t>23.8&&fo>0){X.save();const k=back(P(t,23.8,24.2))*fo;X.translate(342,890);X.scale(k,k);X.translate(-330,-880);X.fillStyle=ink(YEL);X.fill(BL.phone);X.restore()}
 if(ringing(t)){X.strokeStyle=YEL;X.lineCap='round';X.lineWidth=9;const f=(t*3)%1;for(const s of[-1,1])for(let j=0;j<3;j++){const a=-Q+s*(.55+j*.24),r0=285+f*26+ (j%2)*10;X.beginPath();X.moveTo(330+Math.cos(a)*r0,890+Math.sin(a)*r0*.9);X.lineTo(330+Math.cos(a)*(r0+34),890+Math.sin(a)*(r0+34)*.9);X.stroke()}}
 // final colour inside the ring
 const fd=P(t,38.0,38.45);if(fd>0){X.fillStyle=ink(YEL);X.beginPath();X.arc(-200+14*(1-fd),60,1000*out(fd),0,7);X.fill()}
 words(t,'w');
 // the line
 const lw=26*Math.pow(z,-.62)*L(1,1.25,m),hd=head(t);
 if(t<11||t>=29.8){const a=Math.floor(L(N-70,N,1));if(t<11){const q=P(t,-.6,.6);stroke(N-90,Math.max(N-88,Math.floor(L(N-60,N,out(q)))),t,0,INK,lw);const r2=P(t,.75,1.35);if(r2>0)stroke(0,Math.floor(L(2,70,out(r2))),t,0,INK,lw)}}
 if(t>=11){if(t<14)stroke(N-90,N,t,0,INK,lw);stroke(0,Math.floor(hd),t,m,INK,lw);
  const n=Math.min(N-1,Math.floor(hd));if(t<29.8){const p=pos(n,t,0),bp=lw*(.8+.12*Math.sin(t*20));X.fillStyle=RED;X.beginPath();X.arc(p[0],p[1],bp,0,7);X.fill()}}
 // the gap
 const cg=out(P(t,36.35,36.62));if(cg>0){stroke(N-1,N-1+Math.max(2,Math.ceil((G+1)*cg)),t,m,RED,lw);if(cg>=1){X.beginPath();X.moveTo(...pos(N+G-1,t,m));X.lineTo(...pos(0,t,m));X.stroke()}
  // a pulse runs both ways round the whole loop
  const q=P(t,36.6,37.7);if(q>0&&q<1){const c=Math.floor(q*N/2),ln=Math.floor(180*Math.sin(q*Math.PI));stroke(Math.max(0,c-ln),c+2,t,m,RED,lw);stroke(N-c-2,Math.min(N,N-c+ln),t,m,RED,lw)}}
 for(const[a,b]of[[6.75,8],[35.1,36.35]])if(t>a&&t<b){for(let j=0;j<2;j++){const q=((t-a)/.62+j*.5)%1;X.globalAlpha=(1-q)*P(b-t,0,.2);X.strokeStyle=RED;X.lineWidth=5/z*2;X.beginPath();X.arc(-2960,535,L(6,38,out(q)),0,7);X.stroke()}X.globalAlpha=1}
 // cat's eyes
 const e=P(t,13.5,13.7)*(1-P(t,36.95,37.2));if(e>0){const bl=(t%2.7<.11||Math.abs(t-30.75)<.07)?.12:1,lk=t>30?-9:t>13.9&&t<16?10:0;X.fillStyle=INK;for(const x of[58,144]){X.beginPath();X.ellipse(-1950+x+lk,-150-250,13*e,17*e*bl,0,0,7);X.fill()}}
 if(t>21.2&&fo>.5){X.fillStyle=INK;X.beginPath();X.ellipse(500-330*1.7,900-20*1.7,17,(t%3.1<.12)?3:21,0,0,7);X.fill()}
 X.setTransform(1,0,0,1,0,0);words(t,'s');
 X.globalCompositeOperation='overlay';X.globalAlpha=.16;X.fillStyle=GR;const s=Math.floor(t*12);X.translate(-(s*97)%400,-(s*53)%400);X.fillRect(0,0,W+400,H+400);X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over'}
window.__duration=DUR;window.__events=[];
(async()=>{await document.fonts.load('800 40px BG');const n=mk(512,512),g=n.getContext('2d'),d=g.createImageData(512,512);let s=7;for(let i=0;i<262144;i++){s=(s*16807)%2147483647;const v=128+(s/2147483647-.5)*110;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0);GR=X.createPattern(n,'repeat');frame(0);window.READY=true})();
window.__seek=t=>frame(t);
const ac=mk(W,H),ag=ac.getContext('2d');window.__blur=(t,n)=>{for(let i=0;i<n;i++){frame(Math.min(DUR-.001,t+i/n/120));ag.globalAlpha=1/(i+1);ag.drawImage(X.canvas,0,0)}return ac.toDataURL('image/jpeg',.96)}
