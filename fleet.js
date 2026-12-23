// Course coordinates are metres from the centre of the starting line.
let rivals=4,ident=true,pace=1,guide=true
const paint=['#ff753a','#14c99a','#9f74ff','#fca728','#ef568c','#25bafa']
function fleetControls(){return '<label>Racers<select onchange="rivals=+this.value">'+[0,2,4,6].map(n=>'<option '+(n===rivals?'selected':'')+' value="'+n+'">'+(n?n+' rivals':'Solo')+'</option>').join('')+'</select></label><label>Fleet speed<select onchange="pace=+this.value">'+[.78,1,1.1].map((v,i)=>'<option '+(pace===v?'selected':'')+' value="'+v+'">'+['Learning','Club','Fast'][i]+'</option>').join('')+'</select></label>'}
function buildFleet(){
$('chart').classList.toggle?.('crossing',mode===6);p.fleet=[];p.shadow=0;p.hits=0;p.contactAt=-99;p.warn='';p.rank=1;p.waveCount=0;p.goodWaves=0;p.waveState='';p.waveScore=0;p.lastCrest=-1;p.coast=false
if(mode===6)p.fleet.push({x:15,y:0,h:315,s:1.77,side:1,boom:11,id:18,color:paint[0],vx:-1.25,vy:1.25,leg:0})
if(mode!==7)return
for(let i=0;i<rivals;i++){
let lane=[-17,-6,3,10,17,-12][i],hand=[1,1,-1,1,-1,-1][i]
let route=[],radius=3.5+i*.48
function add(x,y,leg,turn=false){let [a,b]=globalXY(x,y);route.push({x:a,y:b,leg,turn})}
function beat(x,y,leg,first){
let [a,b]=local(route.at(-1).x,route.at(-1).y),dx=x-a,dy=y-b
if(dy>10&&Math.abs(dx)<dy*1.13){
let sign=first?-hand:(i%2?1:-1),q=1.16+i*.035
// Offset lanes and different choices of first tack separate the fleet.
let d=(dy+sign*dx/q)/2
if(d>3&&d<dy-3)add(a+sign*d*q,b+d,leg,true)
}
add(x,y,leg)}
add(lane,0,-1)
for(let k=0;k<p.order.length;k++){
let id=p.order[k],[x,y]=p.points[id],prev=p.points[p.order[k-1]||'S'],next=p.points[p.order[k+1]]
if(id==='F'){let shift=(i-2.5)*2
beat(x+shift*cos(p.finishH),y-shift*sin(p.finishH),k,false);break}
if(id.startsWith('G')){
let side=i%2?1:-1
add(x+side*(8-radius),y+3,k)
for(let a=0;a<=180;a+=30)add(x+side*(8-radius*cos(a)),y-radius*sin(a),k)
add(x+side*(8+radius),y+3,k+1);continue}
let entry=dir(x-prev[0],y-prev[1]),exit=dir(next[0]-x,next[1]-y)
let start=entry+90,arc=wrap(entry-exit)
beat(x+radius*sin(start),y+radius*cos(start),k,k===0)
let steps=Math.ceil(arc/25)
for(let j=1;j<=steps;j++){let a=start-arc*j/steps;add(x+radius*sin(a),y+radius*cos(a),j===steps?k+1:k)}
}
let [x,y]=globalXY(lane+hand*(7+i*.55),-[6,9,13,8,5,11][i])
let h=dir(route[0].x-x,route[0].y-y)
p.fleet.push({id:[18,42,63,85,96,12][i],x,y,h,route,index:0,s:0,leg:-1,side:hand,boom:12*hand,vx:0,vy:0,color:paint[i],delay:1.6+i*.78,fast:pace*[.96,1,.92,.95,1.02,.91][i]})
}}
function disturbed(b,x,y){
let rx=b.x-x,ry=b.y-y,ahead=rx*sin(p.w)+ry*cos(p.w),cross=Math.abs(rx*cos(p.w)-ry*sin(p.w))
return ahead>0&&ahead<11?Math.max(0,1-cross/(1.3+.16*ahead))*(1-ahead/11)*.29:0}
function updateFleet(dt){
p.warn='';p.shadow=0;p.rank=1
let danger=999
for(let b of p.fleet){
if(b.finished){p.rank++;continue}
if(mode===6){b.x=15-p.time*1.25;b.y=p.time*1.25-3}
else{
let goal=b.route[b.index],dx=goal.x-b.x,dy=goal.y-b.y,d=dist(dx,dy)
let want=dir(dx,dy),err=diff(want-b.h),a=Math.abs(diff(p.w-want))
let speed=2.24*Math.tanh(p.ws*.5144/5.6)*b.fast*(a<60?.84:a>140?.86:1.05)*(1-.09*cfg.wave)
if(b.index===0)speed=Math.min(speed,d/Math.max(.1,p.count+b.delay-p.time))
let wash=disturbed(p,b.x,b.y)
for(let other of p.fleet)if(other!==b&&!other.finished)wash=Math.max(wash,disturbed(other,b.x,b.y))
speed*=1-wash
let rx=p.x-b.x,ry=p.y-b.y,fore=rx*sin(want)+ry*cos(want),cross=rx*cos(want)-ry*sin(want)
if(fore>0&&fore<6&&Math.abs(cross)<2.2&&b.side<0&&p.side>0)speed*=.38
for(let o of p.fleet)if(o!==b&&!o.finished&&o.id<b.id&&dist(o.x-b.x,o.y-b.y)<3&&diff(o.h-want)**2<3600)speed*=.7
let evasive=avoid(b,want,speed)
want=evasive.want;speed=evasive.speed;err=diff(want-b.h)
if(evasive.active)b.lastAvoid=p.time
b.s+=(speed-b.s)*(1-Math.exp(-dt*1.6))
b.h=wrap(b.h+clamp(err,-45*dt,45*dt))
let travel=b.s*Math.max(0,cos(diff(want-b.h)))
let track=evasive.active?b.h:want
b.vx=travel*sin(track);b.vy=travel*cos(track)
b.x+=dt*b.vx;b.y+=dt*b.vy
if(d<.22&&(b.index||p.time>=p.count+b.delay-.15)){
b.leg=goal.leg<0?0:goal.leg;b.index++
if(b.index===b.route.length){b.finished=p.time;p.rank++;continue}}
let rel=diff(p.w-b.h)
if(Math.abs(rel)>2&&Math.abs(rel)<178){
if(b.side!==Math.sign(rel))b.changed=p.time
b.side=Math.sign(rel)}
b.boom+=(b.side*clamp((Math.abs(rel)-32)*.75,7,86)-b.boom)*(1-Math.exp(-dt*4))
if(b.leg>(p.stage?p.leg:-1)||b.leg===p.leg&&p.stage&&dist(b.x-p.x-p.dx,b.y-p.y-p.dy)<p.distance||!p.stage&&b.leg<0&&local(b.x,b.y)[1]>local(p.x,p.y)[1])p.rank++
}
let dx=b.x-p.x,dy=b.y-p.y,d=dist(dx,dy),vx=b.vx-p.vx,vy=b.vy-p.vy
let time=clamp(-(dx*vx+dy*vy)/(vx*vx+vy*vy+.0001),0,8),closest=dist(dx+time*vx,dy+time*vy)
p.shadow=Math.max(p.shadow,disturbed(b,p.x,p.y))
if(mode!==7)continue
if(d<danger&&d<14&&(closest<3.8||d<4)){
danger=d
p.warn=b.id+' · '+(b.side>0?'Starboard':'Port')+'. '+(p.a<40?'Keep clear while tacking.':p.side!==b.side?(p.side<0?'You’re on port. Keep clear. Look for space behind.':'You’re on starboard. Hold a predictable course and avoid contact.'):'Same tack. Check overlap and leave room.')
}}
}
function waveModel(phase,dt,turn){
let steep=clamp(cfg.wave*4/cfg.period,0,1.5),rise=cos(phase),a=p.a
p.pitch=steep*rise*cos(a)
p.waveState=rise>.32?'Climbing':rise<-.32?'Down the face':sin(phase)>0?'Crest':'Trough'
let aim=48-4*rise
p.waveAim=aim
if(mode===9&&dt){
let cycle=Math.floor((phase-270)/360)
if(cycle!==p.lastCrest){
if(p.s>.65&&p.upOK&&p.downOK&&p.waveReady)p.goodWaves++
if(p.waveReady)p.waveCount++
p.waveReady=true;p.upOK=p.downOK=false;p.lastCrest=cycle}
if(Math.abs(p.err)<11&&Math.abs(a-aim)<3.3){
if(rise>.55){p.upOK=true;p.climbH=p.h;p.climbSide=p.side}
if(rise<-.55&&p.upOK&&p.side===p.climbSide&&diff(p.climbH-p.h)*p.side>2.5)p.downOK=true}}
if(a<75)return clamp(1-steep*(.055+.018*Math.min(14,Math.abs(a-aim))+.04*Math.abs(turn)),.54,1)
return 1+steep*(a>120?Math.max(0,rise)*.2-.055:-.04)}
function waveAdvice(){
if(p.a<39||p.a>60)return 'Settle near 48° to the wind before practising small turns.'
if(Math.abs(p.err)>10)return 'Trim toward '+Math.round(p.ideal)+'°. Keep the sail drawing through the wave.'
return p.waveState==='Climbing'?'Head up a little as the bow climbs. Aim for 44–46°.':p.waveState==='Crest'?'At the crest, start bearing away gently.':p.waveState==='Trough'?'Build speed. Prepare to head up gently.':'Bear away slightly down the back. Aim for 50–52°.'}
function trainer(){
modal('Coaching','<p>Try the crossing drill with labels, then hide them. Look at the bow, rudder, boom and sailor to decide which boat should keep clear.</p><button onclick="ident=!ident;trainer()">Tack labels · '+(ident?'On':'Off')+'</button><button onclick="guide=!guide;trainer()">Sheet target and traffic tips · '+(guide?'On':'Off')+'</button><button onclick="settings(1)">Adjust rig, hiking and auto trim</button><button onclick="reset(6)">Practise a crossing</button><button onclick="reset(9)">Practise wave steering</button><button onclick="picker()">Race the fleet</button>')}

function spawnFleet(){buildFleet();initTraffic()}
