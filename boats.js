// Project each rival's hull, rig and crew from body coordinates in metres.
function renderRival(b){
let [cx,cy,k]=world(b.x,b.y)
if(!k||cx<-3*k||cx>W+3*k)return
let focal=mode===6?Math.min(W*.72,H*.98)*lens:F,rot=diff(b.h-p.h),sn=sin(rot),cs=cos(rot),depth=F/k
let wave=360*(T/cfg.period+(b.x*sin(cfg.base)+b.y*cos(cfg.base))/(1.56*cfg.period**2))
let roll=-b.side*clamp(p.ws*.5,2,13)+3*cfg.wave*sin(wave),pitch=cfg.wave*5*cos(wave)*cos(b.h-cfg.base)
let elements=[]
function proj([x,y,z]){
let a=x*cos(roll)+z*sin(roll),h=z*cos(roll)-x*sin(roll)
let v=y*cos(pitch)-h*sin(pitch),height=h*cos(pitch)+y*sin(pitch)+cfg.wave*.14*sin(wave)
let d=depth+v*cs-a*sn
return [W/2+((cx-W/2)*depth+focal*(a*cs+v*sn))/d,Y+(H*2.36/lens-H*1.03*lens*height)/d,d]}
k=focal/depth
function polygon(points,fill,stroke,width=.012,bias=0){
let list=points.map(proj)
if(list.some(q=>q[2]<.3))return
elements.push([list.reduce((r,q)=>r+q[2],0)/list.length+bias,()=>{
c.beginPath();for(let q of list)c.lineTo(q[0],q[1])
if(fill){c.closePath();c.fillStyle=fill;c.fill()}
if(stroke){c.lineWidth=Math.max(.55,width*k);c.strokeStyle=stroke;c.stroke()}}])}
function rod(a,z,w,col,bias){polygon([a,z],null,col,w,bias)}
function ball(pos,r,f){let [x,y,d]=proj(pos);elements.push([d-r,()=>oval(x,y,k*r,k*r,f)])}
let outline=[[-.37,1.15],[.37,1.15],[.51,.65],[.56,0],[.51,-1.15],[-.51,-1.15],[-.56,0],[-.51,.65]]
function ring(i,z){let [x,y]=outline[i%8];return [x*(.82+z*.53),y*(.93+z*.21),z+.035*y*y]}
for(let i=0;i<8;i++){
let col=i===0?'#faffff':i===4?'#8bb2c8':i<4?'#eaf7ff':'#cbdeef'
polygon([ring(i,0),ring(i+1,0),ring(i+1,.34),ring(i,.34)],col,'#789bb2')
rod(ring(i,.28),ring(i+1,.28),.062,i===0||i===4?b.color:i<4?'#00ae78':'#ee4242',-.023)
rod(ring(i,.34),ring(i+1,.34),.045,'white',-.03)}
polygon(outline.map(([x,y])=>[x,y,.31]),'#779cb5')
rod([-.5,.48,.36],[.5,.48,.36],.09,'#fff')
rod([0,-1.16,.03],[0,-1.2,.4],.125,'#9e5422',-.06)
rod([0,-1.19,.42],[b.side*.29,-.37,.51],.043,nav)
for(let i of [-1,1])rod([i*.48,-.45,.02],[i*.83,-2.2,.01],.042,'#ffffffa6')
let hip=[b.side*.48,-.3,.43],shoulder=[b.side*.62,-.28,.86]
rod(hip,shoulder,.32,b.color,-.12);rod(hip,[b.side*.09,.03,.31],.2,nav)
rod(shoulder,[.06,-.24,.61],.09,'#fafcff',-.12)
ball([b.side*.63,-.26,1.06],.14,'#975836');ball([b.side*.63,-.26,1.15],.133,'#fff')
rod([b.side*.63,-.27,1.15],[b.side*.63,-.06,1.15],.065,nav)
let mast=[0,.71,.33],throat=[0,.71,2.49],tack=[0,.71,.77]
function sail(x,z){let angle=b.boom+b.side*z*2.5;return [-x*sin(angle),.71-x*cos(angle),.77+z]}
let peak=sail(.85,2.61),clew=sail(2.01,.085)
rod(mast,[0,.71,2.58],.043,'#273a53',-.05)
rod(tack,clew,.043,'#24364c',-.05)
rod(clew,[0,-.23,.4],.018,nav)
function lerp(a,z,t){return a.map((v,i)=>v+(z[i]-v)*t)}
for(let j=0;j<6;j++){
let u=j/6,v=(j+1)/6
polygon([lerp(tack,throat,u),lerp(clew,peak,u),lerp(clew,peak,v),lerp(tack,throat,v)],j%2?'#fffef7':'#f2f6fc','#bfcedb',.009)}
rod([0,.71,.96],peak,.02,'#9aacc0',-1.8)
rod(peak,throat,.025,b.color,-1.9)
rod(sail(.19,.3),sail(.88,.34),.13,'#92c2da',-1.6)
let m=proj(sail(.64,1.4)),wide=clamp(Math.abs(sin(rot+b.boom)),.22,1)
elements.push([m[2]-1.9,()=>{c.save();c.translate(m[0],m[1]);c.scale(wide,1);txt(b.id,0,0,Math.max(4,k*.35),nav);oval(0,-.51*k,.098*k,.098*k,null,nav,Math.max(1,k*.022));line(0,-.5*k,0,-.33*k,nav,Math.max(1,k*.022));c.restore()}])
elements.sort((a,b)=>b[0]-a[0]).forEach(q=>q[1]())
if(ident&&depth<48){
let [x,y]=proj(peak),w=depth<26?118:60
let label=b.id+' · '+(depth<26?(b.side>0?'Starboard':'Port'):(b.side>0?'S':'P'))
let col=b.side>0?'#5affbf':'#ff9c96'
c.save();c.fillStyle=nav;c.beginPath();c.roundRect(x-w/2,y-33,w,24,10);c.fill();txt(label,x,y-16,13,col);c.restore()}
}
function fleetView(){
for(let b of p.fleet.filter(b=>!b.finished).sort((a,b)=>world(a.x,a.y)[2]-world(b.x,b.y)[2]))renderRival(b)}
function crestLines(){
if(cfg.wave<.28)return
let L=1.56*cfg.period**2,offset=p.x*sin(cfg.base)+p.y*cos(cfg.base),a=.25-T/cfg.period-offset/L
let v=a-Math.floor(a)
for(let n=-3;n<=4;n++){
let d=(v+n)*L
if(Math.abs(d)>55)continue
let prev
for(let i=-60;i<=60;i+=.6){
let [x,y,k]=world(p.x+d*sin(cfg.base)+i*cos(cfg.base),p.y+d*cos(cfg.base)-i*sin(cfg.base))
if(!k||y>H+100){prev=null;continue}
let z=y+cfg.wave*2*sin(145*i+T*120)
if(prev){c.globalAlpha=Math.min(.44,cfg.wave*.24)*(.75+.24*sin(61*i+70*T));line(...prev,x,z,'#caffff',clamp(k*.052,1,8))}
prev=[x,z]}}
c.globalAlpha=1}
