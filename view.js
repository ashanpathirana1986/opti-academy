const sea=$('sea'),bay=new Image(),g=sea.getContext('2d'),nav='#041b35ef',mint='#58f5c5'
bay.src='bay.png'
let W,H,F,Y,T,c=g,seed=172
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function resize(){let d=Math.min(1.7,devicePixelRatio);W=innerWidth;H=innerHeight;sea.width=W*d;sea.height=H*d;g.setTransform(d,0,0,d,0,0);F=Math.min(W*.8,H*1.55);Y=H*(W<H?.32:.267)}
onresize=resize;resize()
function path(d,f,s,w=1){let a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(a)}}
function line(x,y,X,Y,s,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=s;c.stroke()}
function oval(x,y,w,h,f,s,l=1){c.beginPath();c.ellipse(x,y,w,h,0,0,7);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
function grad(x,y,a,b,...colors){let f=c.createLinearGradient(x,y,a,b);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f}
function txt(str,x,y,size,color='white',bold=700){c.fillStyle=color;c.font=bold+' '+size+'px Arial';c.textAlign='center';c.fillText(str,x,y)}
const water=document.createElement('canvas');water.width=1024;water.height=1024;c=water.getContext('2d')
c.fillStyle='#078eab';c.fillRect(0,0,1024,1024)
for(let k=0;k<4;k++)for(let i=0;i<1300*(1<<k);i++){
let x=rnd()*1024,y=rnd()*1024,l=(10+rnd()*140)/(1<<k),h=l*(.03+rnd()*.125)
c.fillStyle=['#003c6d49','#62ebef66','#00517c65','#13bccc77','#87e9ff66'][i%5]
for(let a of [x,x+(x<512?1024:-1024)]){c.beginPath();c.moveTo(a-l,y);c.quadraticCurveTo(a,y-h*2,a+l,y+h);c.quadraticCurveTo(a,y+h*.4,a-l,y);c.fill()}}
let pix=c.getImageData(0,0,1024,1024),data=pix.data
for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
let k=(x+1024*y)*4,h=Math.sin(x*.062+y*.19+Math.sin(x*.1+y*.019)*2)+Math.cos(x*.022-y*.129+Math.sin(x*.074+y*.02)*1.8)+Math.sin(y*.42+x*.11)*.35
let v=h*17+(h>1.94?54:0)+rnd()*9
data[k]+=v;data[k+1]+=v;data[k+2]+=v
}
c.putImageData(pix,0,0);c=g
function world(x,y){let dx=x-p.x,dy=y-p.y,d=dx*sin(p.h)+dy*cos(p.h)+back;if(d<1)return [0,0,0];return [W/2+F*(dx*cos(p.h)-dy*sin(p.h))/d,Y+H*2.36/lens/d,F/d]}
const surface=document.createElement('canvas'),ctx=surface.getContext('2d',{alpha:false})
let frame
function ocean(){
let width=Math.max(W*1.36,Y*4),s=width/3,off=width*(.5+diff(p.h+90)/180)
if(bay.complete&&bay.naturalWidth)for(let i=-2;i<=2;i++){g.save();g.translate(W/2-off+i*width+(i%2?width:0),0);g.scale(i%2?-1:1,1);g.drawImage(bay,0,Y-s*.819,width,s);g.restore()}
// Inverse projection onto the water plane. The texture is fixed in metres.
// Wave phase runs on time, even when boat speed is zero.
let w=Math.round(Math.min(W*.8,760)),h=Math.round(Math.min((H-Y)*.78,380))
if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h;frame=ctx.createImageData(w,h)}
let out=frame.data,k=0,sh=sin(p.h),ch=cos(p.h),cw=cos(cfg.base),sw=sin(cfg.base)
let mx=p.x-back*sh,my=p.y-back*ch
let sx=ch*cw+sh*sw,sy=sh*cw-ch*sw,ox=(mx*cw-my*sw)*58,oy=(mx*sw+my*cw)*56
for(let row=0;row<h;row++){
let z=(row+.6)/h,d=H*2.36/lens/((H-Y)*z),widthM=d*W/F
let X=ox+58*(sy*d-sx*widthM*.5),Z=oy+56*(sx*d+sy*widthM*.5)
let dx=58*sx*widthM/w,dz=-56*sy*widthM/w
let fade=Math.min(1,z*5),color=1-.39*z,tint=(1-fade)*52
for(let col=0;col<w;col++){
let ix=X|0,iz=Z|0
let i=((ix&1023)+((iz&1023)<<10))*4
let q=(((Z*.86-X*.5+T*2)&1023)+(((X*1.4+Z*.43+T*13)&1023)<<10))*4
let r=(((X*1.7+Z*.45)&1023)+(((Z*.91-X*1.72+T*7)&1023)<<10))*4
let v=((data[i+1]-142)*.25+(data[q+1]-142)*(.35+cfg.wave*.22)+(data[r+1]-142)*.34)*fade
let white=v>42?(v-42)*2:0
out[k++]=10+v*.73+tint+white;out[k++]=(161+v)*color+tint+white;out[k++]=(181+v*.84)*color+tint+white;out[k++]=255
X+=dx;Z+=dz}}
ctx.putImageData(frame,0,0);g.drawImage(surface,0,Y,W,H-Y)
seed=42
let bx=Math.floor(p.x/4),by=Math.floor(p.y/4)
for(let i=bx-7;i<=bx+7;i++)for(let j=by-7;j<=by+7;j++){
seed=Math.abs(27129+i*3079+j*1777)+1
for(let n=0;n<6;n++){
let x=(i+rnd())*4,y=(j+rnd())*4,phase=rnd()*6,r=rnd()*.09
let [a,b,k]=world(x,y)
if(!k||a<0||a>W||b>H)continue
g.globalAlpha=.08+.52*Math.pow(Math.max(0,Math.cos(phase+T*2.3)),4)
line(a,b,a+r*k,b+.6,'white',Math.min(2,k*.012))}}
g.globalAlpha=1
}
function buoy(x,y,flag=false,fin=false){
let [a,b,k]=world(x,y);if(!k)return
c.save();c.translate(a,b+Math.sin(T*2+x)*k*.05);c.scale(k,k)
oval(0,0,.57,.09,'#00284090','#ccffff',.015)
path('M-.43 0Q-.49-.08 -.39-.27L-.22-.86Q0-.98 .22-.86L.39-.27Q.49-.08 .43 0Q0 .12-.43 0',grad(-.43,0,.43,0,'#b73705','#ff8a18','#ffb33e','#fd6109','#b5300d'))
path('M-.33-.5Q0-.45 .33-.5L.31-.6Q0-.55-.31-.6Z','#fff9df')
oval(0,.14,.38,.055,'#ff84347a');oval(0,.27,.31,.03,'#ff934055')
if(flag){line(0,-.8,0,-1.9,'#223644',.025);path('M0-1.9l-.67 .06v.35l.67-.06Z',fin?'white':'#ff6a10');if(fin){line(-.2,-1.85,-.2,-1.56,nav,.12);line(-.51,-1.82,-.51,-1.53,nav,.12)}}
c.restore()}
function committee(x,y){let [a,b,k]=world(x,y);if(!k)return;c.save();c.translate(a,b);c.scale(k,k)
oval(0,.02,2.1,.14,'#00355e88')
path('M-2.2-.84L1.8-.65L1.6 0H-.9Q-1.7-.14-2.2-.84',grad(0,-.7,0,0,'white','#9daebc','#043358'))
path('M-.9-.79L-.5-1.52H.8L1-.7Z','#e6faff')
path('M-.74-.9L-.42-1.4H.64L.83-.85Z','#164269')
line(-.67,-1.55,1,-1.55,nav,.1);line(0,-1,0,-3.2,nav,.04)
path('M0-3.2l-.86 .1v.5l.86-.1Z','#ff721a')
if(p.start&&p.count-p.time>60&&p.count-p.time<=240){path('M0-2.6h.8v.52H0Z','#004bc2');path('M.2-2.49h.4v.27H.2Z','white')}
txt('RC',.95,-.26,.4,nav);c.restore()}
function wake(scale){
c.save()
for(let f of p.wake){
let age=T-f.t
if(age>3||f.s<.1)continue
seed=1+Math.round(f.t*1000)
for(let side of [-1,1])for(let i=0;i<13;i++){
let x=side*(.6+age*.25+(rnd()-.5)*(.13+age*.44)),y=-.1-rnd()*.6
let [a,b,k]=world(f.x+x*cos(f.h)+y*sin(f.h),f.y-x*sin(f.h)+y*cos(f.h))
if(!k||b>H)continue
let size=k*(.004+.021*rnd())
c.globalAlpha=Math.min(.85,f.s*.4)*rnd()*(1-age/3)
oval(a,b,size*1.7,size,'#e4ffff')
}}
c.restore()}
function boat(){
let sign=p.boom>=0?1:-1,scale=viewZoom*Math.min(H/(W<H?960:810),W/412),e=Math.abs(p.boom)
wake(scale)
c.save();c.translate(W/2,H*(W<H?.568:.525)+(.69-(W<H?.568:.525))*H*(1-viewZoom)+p.wave*scale*6);c.scale(sign*scale,scale);c.rotate((-p.heel*.33+p.wave*1.5)*D);c.transform(1,0,0,1-.018*p.pitch,0,p.pitch*3)
oval(-8,177,119,28,'#003e5780')
path('M-110 115L-72-4Q0-19 73-4L108 115L92 190Q0 207-93 189Z',grad(-110,0,110,0,'#90b1c6','#fff','#d9e2ea','#7797b6'))
path('M-109 119L-74-4Q0-18 74-4L108 119Q0 132-109 119Z','#fff')
path('M-98 110L-66 5Q0-6 66 5L98 110Z',grad(0,0,0,110,'#59758c','#c0d6df','#f7f9fb'))
path('M-83 95L-56 32H57L86 95Z','#91adbf')
path('M-70 41L-86 87L-53 87L-41 41Z M69 41L83 87H55L42 41Z',grad(-80,52,-51,63,'#b3bccd','#fcffff','#aabccd'))
for(let y of [53,74])line(-85,y,-53,y+2,'#24435c',4)
line(-25,44,-31,111,nav,8);line(25,44,31,111,nav,8)
line(-69,31,69,31,'#fbfcff',12);line(1,31,1,-28,'#425268',7)
path('M-110 119Q0 130 108 119L92 189Q0 205-93 189Z',grad(-100,125,101,164,'#93afc0','#f2f9ff','#fff','#bad0dd'))
path('M-108 119Q0 130 108 119',null,'white',9)
path('M-105 135Q0 145 105 135',null,'#166b9b',4)
c.save();c.translate(-54,166);c.scale(sign,1);txt('SRI  27',0,0,15,nav);c.restore()
line(0,128,0,202,'#233446',11);line(0,165,(keys.ArrowLeft?27:keys.ArrowRight?-27:0)*sign,234,'#dc963e',14)
line(0,143,0,77,'#243448',7)
c.save();c.translate(7,7)
let w=.07+.94*sin(e)+.24*Math.min(1,e/10),flutter=Math.max(0,p.err-12)*sin(T*900)*.002
c.transform(w+flutter,0,-.03,1,0,0)
line(0,18,0,-218,'#37465b',7);line(-2,18,-2,-218,'#b7d7e5',2)
let d='M-3-42L-4-206L-88-291Q-157-153-204-36Q-99-33-3-42Z'
path(d,grad(-208,-160,0,-113,'#c0d1e3','#ffffff','#f5f9fc','#dce7f4','#fff','#b2c9dc'),'#f8fdff',3)
c.save();c.clip(new Path2D(d))
for(let i=0;i<6;i++){let y=-235+i*43;path('M-215 '+y+'q100 14 219 45',null,'#889dae80',1.7);path('M-215 '+(y-2)+'q100 14 219 45',null,'white',1.5)}
path('M-88-291L-2-55',null,'#425469aa',5)
path('M-88-291L-2-55',null,'#ffffffad',2)
path('M-118-97l89 3v33l-89-2Z','#6aa6c5aa','#eefcff',4)
c.restore()
oval(-78,-220,14,14,null,'#051937',6);line(-78,-220,-78,-196,'#051937',6)
c.save();c.translate(-84,0);c.scale(sign,1);txt('SRI',0,-163,25,nav);txt('27',0,-117,39,nav);c.restore()
line(-208,-35,1,-41,'#203b52',7);line(-208,-37,0,-43,'#8fa9bb',2)
for(let i=0;i<=7;i++){line(-9,-45-i*23,3,-45-i*23,'#44586d',1.4);line(-5-28*i,-45+i*.8,-5-28*i,-37+i*.8,'#405668',1.7)}
path('M-88-291q-14 '+(7*sin(T*286))+' -30 2t-28 2',null,'#ff402a',4)
let windward=p.side>0?'#13ae6e':'#e3482e',leeward=p.side>0?'#e3482e':'#13ae6e'
for(let [y,col,up] of [[-133,windward,p.err>7||p.a<39],[-124,leeward,p.err< -7]]){
let lift=up?-24+8*sin(T*680):2*sin(T*320)
path('M-14 '+y+'q-17 '+(lift*.2)+' -32 '+lift,null,col,3.3)}
path('M-166-126q-13 '+(Math.abs(p.err)<8?2:13*sin(T*700))+' -29 6',null,'#ec4e28',3)
c.restore()
line(7-130*w,-28,2,88,'#3c4256',3);line(7-130*w,-28,39,53,'#f35320',3)
c.save();c.translate((55+cfg.hike*.24)*p.crew*sign,63+10*(1-Math.abs(p.crew)));c.rotate((.12+cfg.hike*.002)*p.crew*sign)
path('M21 22Q-25 5-44 31L-41 53L19 50Z','#152c4a')
path('M-17-28Q-38-30-39-8L-55 8L-42 18L-16 2Z','#dce7f5')
line(-48,11,-58,-8,'#a85d3b',12);oval(-58,-10,7,8,'#b87750')
path('M24-27Q39-25 37 14L24 23L12 9Z','#e2f2ff')
path('M-29-24Q-15-38 18-32L31-22L26 24Q-2 36-29 23Z',grad(-28,0,31,0,'#ee8a07','#ffdb24','#ffeb48','#ffac03'),'#253848',3)
path('M-28 11Q0 20 27 10',null,nav,8)
oval(0,-11,7,7,null,nav,2);line(0,-11,0,1,nav,2)
oval(-5,-48,20,21,'#804327');oval(-5,-49,21,17,'#3a2722')
path('M-27-48Q-25-78 0-71Q16-68 17-50L-3-51L-10-47Z',grad(-30,-70,19,-47,'#adcde1','white','#cedcea'))
path('M-29-49L-40-44L-21-43L-6-51Z','#f8fdff')
c.restore();line(0,80,16,67,'#122f46',4)
c.restore()}
function radar(){
c=$('map').getContext('2d');c.setTransform(2,0,0,2,320,320);c.clearRect(-160,-160,320,320)
for(let r of [48,95,140]){c.setLineDash([3,6]);oval(0,0,r,r,null,'#93b8d780',1)}
line(-145,0,145,0,'#8fc1cb6b');line(0,-140,0,140,'#8fc1cb6b');c.setLineDash([])
txt('N',0,-134,18,mint)
let race=p.start||mode===5
let dots=Object.values(p.marks).map(a=>globalXY(...a)).concat([[p.x,p.y],[0,0]],p.ends.map(a=>globalXY(...a)))
let xs=dots.map(v=>v[0]),ys=dots.map(v=>v[1])
let x=race?(Math.min(...xs)+Math.max(...xs))/2:p.x,y=race?(Math.min(...ys)+Math.max(...ys))/2:p.y
let zoom=race?113/Math.max(30,...dots.map(([a,b])=>dist(a-x,b-y))):3.6
if(chartZoom>1){x=p.x+(x-p.x)/chartZoom;y=p.y+(y-p.y)/chartZoom}
zoom*=chartZoom
function point(a,b){return [(a-x)*zoom,(y-b)*zoom]}
function mark(a){return point(...globalXY(...a))}
function dot(a,b,col){oval(...point(a,b),5,5,col)}
if(race){
if(mode===7){
let route=['S',...p.order]
for(let i=1;i<route.length;i++)line(...mark(p.points[route[i-1]]),...mark(p.points[route[i]]),'#97c9dc59',1.6)
if(p.stage)line(...point(p.x,p.y),...mark(p.dest),'#ffd682bb',2)
line(...mark(p.ends[0]),...mark(p.ends[1]),'#f6fcff',4)
txt('F',...mark(p.points.F).map((v,i)=>v+(i?15:10)),13)
}
if(p.start){line(...mark([-22,0]),...mark([22,0]),p.early?'#ff735a':mint,2);for(let i of [-22,22])oval(...mark([i,0]),4,4,'#ff9712')}
if(mode!==4){
let [X,B]=mark(p.dest)
if(showLines&&Math.abs(diff(p.bearing-p.w))<82){
c.setLineDash([6,5]);for(let h of p.lay)line(X,B,X-330*sin(h),B+330*cos(h),mint,2);c.setLineDash([])}
for(let [id,pos] of Object.entries(p.marks)){
let [a,b]=mark(pos),active=(id===p.id||p.isGate&&id[0]===p.id[1])
oval(a,b,active?5:3.5,active?5:3.5,active?'#ff9917':'#d6e7eb')
if(active)oval(a,b,10,10,null,'#ffbf6f',1.5)
txt(id,a+(id.endsWith('s')?-14:14),b-6,14)}
}}
else if(mode===6){}
else{dot(-29,-10,'#ff9416');dot(-32,11,'white')}
for(let b of p.fleet)if(!b.finished){
let [u,v]=point(b.x,b.y)
c.save();c.translate(u,v);c.rotate(b.h*D);path('M0-9L-5 6H5Z',b.color,'white',1);line(0,0,-9*sin(b.boom),9*cos(b.boom),'white',1.7);c.restore()
if(ident&&$('chart').classList.contains('big'))txt(b.id+(b.side>0?'S':'P'),u,v-11,9)}
c.beginPath();for(let a of p.trail)c.lineTo(...point(...a));c.strokeStyle='#ffffffaa';c.lineWidth=2;c.stroke()
c.save();c.translate(...point(p.x,p.y));c.rotate(p.h*D);line(0,-12,0,-56,'#fff9',2);path('M0-16L-10 12L0 7L10 12Z',mint,'white',2);c.restore()
c.save();c.rotate(p.w*D);path('M-8-101L0-124L8-101L0-105Z',mint);c.restore()
txt(deg(p.w)+'  WIND',0,137,14,mint)
c=g}
function objects(){
if(p.start||mode===5){
for(let [id,pos] of Object.entries(p.marks)){
let xy=globalXY(...pos);buoy(...xy)
let [a,b,k]=world(...xy)
if(k&&b<H&&a>0&&a<W){
let active=id===p.id||p.isGate&&p.id[1]===id[0]
oval(a,b-k-19,16,15,nav,active?'#ffc455':'white',2);txt(id,a,b-k-14,14,active?'#ffc455':'white')}}
if(p.start){
function gate(ends,fin){
let xy=ends.map(v=>globalXY(...v)),[a,b]=xy.map(v=>world(...v))
if(a[2]&&b[2]){g.setLineDash([9,9]);line(a[0],a[1],b[0],b[1],fin?'#fff':p.early?'#ff653b':mint,3);g.setLineDash([])}
for(let v of xy)buoy(...v,true,fin)}
gate([[-22,0],[22,0]],p.id==='F'&&p.stage&&choice<2)
if(mode===7&&choice>=2)gate(p.ends,true)
committee(...globalXY(24.4,0))}}
else if(mode===6){}
else{buoy(-29,-10);committee(-32,11);buoy(-9,26);committee(12,31)}}
let last=performance.now(),ui=0
function draw(now){
let dt=Math.min(.45,(now-last)/1000)*rate;last=now
if(box.open&&ui&&sea.width)return requestAnimationFrame(draw);if(!box.open){while(dt>0&&!box.open){model(Math.min(dt,.02));dt-=.02}}
F=mode===6?W*.325:mode===7?Math.min(W*.57,H*1.19):Math.min(W*.8,H*1.55)
lens=Math.sqrt(viewZoom);back=5.6/lens;F*=lens
T=p.time;c=g;c.lineCap='round';ocean();crestLines();objects();fleetView();boat()
if(now-ui>80||!ui){hud();radar();ui=now}
requestAnimationFrame(draw)}
requestAnimationFrame(draw)
