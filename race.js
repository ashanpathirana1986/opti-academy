// Each layout is in metres, positive y toward the mean wind at the start.
const courses=[
 ['Windward return','1 F',[0,85],[0,0]],
 ['Windward / leeward gate','1 G4 1 F',[0,112],[0,0]],
 ['Triangle','1 2 3 F',[0,108],[0,80],[-48,60],[0,12]],
 ['Triangle sausage','1 2 3 1 3 F',[0,108],[0,80],[-48,60],[0,12]],
 ['Inner trapezoid · I2','1 G4 1 2 3p F',[0,128],[-26,-26],[-80,99],[-72,-2]],
 ['Outer trapezoid · O2','1 2 G3 2 3p F',[0,128],[-26,-26],[-80,99],[-72,-2]]
]
let choice=0
function picker(){
modal('Choose a race',fleetControls()+'<p>Leave numbered marks to port. At a gate, sail between the buoys from the previous mark and round either end outward.</p>'+courses.map(([name,seq],i)=>'<button onclick="choice='+i+';reset(7)"><span>'+name+'<small>Start → '+seq.replaceAll('G','Gate ').replace('F','Finish').split(' ').join(' → ').replaceAll('Gate → ','Gate ')+'</small></span></button>').join('')+'<label>Starting sequence<select onchange="cfg.start=+this.value">'+[15,30,60,300].map(v=>'<option '+(v===cfg.start?'selected':'')+' value="'+v+'">'+v+' seconds</option>').join('')+'</select></label><button onclick="menu()">Back to sessions</button>','')}
function local(x,y){return [x*cos(p.axis)-y*sin(p.axis),x*sin(p.axis)+y*cos(p.axis)]}
function globalXY(x,y){return [x*cos(p.axis)+y*sin(p.axis),-x*sin(p.axis)+y*cos(p.axis)]}
function lineEnds(x,y,h,w){return [[x-w*cos(h),y+w*sin(h)],[x+w*cos(h),y-w*sin(h)]]}
function setup(){
p.axis=mode===6?0:cfg.base
if(p.start)[p.x,p.y]=globalXY(p.x,p.y)
let [name,seq,one,f,two,three]=courses[mode===7?choice:0]
p.name=name;p.order=seq.split(' ');p.leg=0;p.gate=0;p.around=false;p.message='';p.until=0
p.points={S:[0,0],1:mode===5?[0,68]:one,2:two,3:three,F:f,G4:[0,25],G3:[-80,-2],'3p':three}
p.marks={}
if(mode!==4)for(let id of new Set(p.order)){
if(id==='F')continue
let [x,y]=p.points[id]
if(id.startsWith('G')){p.marks[id[1]+'s']=[x-8,y];p.marks[id[1]+'p']=[x+8,y]}
else p.marks[id]=[x,y]}
p.finishH=dir(f[0]-p.points[p.order.at(-2)][0],f[1]-p.points[p.order.at(-2)][1])
p.ends=lineEnds(...f,p.finishH,choice<2?22:13);p.prev=-100;p.prevBack=100
p.crew=p.side;p.heel=0;p.helm=0;p.entry=0;p.lastTurn=-99;p.wake=[];p.safeGybes=0
}
function signal(msg,sec=2.5){p.message=msg;p.until=p.time+sec}
function updateTarget(){
p.id=p.order[p.leg];p.dest=p.points[p.id];p.isGate=p.id.startsWith('G')
let [x,y]=globalXY(...p.dest);p.dx=x-p.x;p.dy=y-p.y;p.distance=dist(p.dx,p.dy);p.bearing=dir(p.dx,p.dy)
if(p.id==='F'||p.isGate)return
let [a,b]=p.points[p.order[p.leg-1]||'S'],[j,k]=p.points[p.order[p.leg+1]]
p.inH=dir(p.dest[0]-a,p.dest[1]-b);p.outH=dir(j-p.dest[0],k-p.dest[1])
p.ray=p.inH+90-wrap(p.inH-p.outH)/2
}
function nextLeg(){
signal((p.isGate?'Gate '+p.id[1]+' cleared':'Mark '+p.id+' rounded')+' · Next '+(p.order[p.leg+1]==='F'?'finish':p.order[p.leg+1]))
p.leg++;p.around=false;p.gate=0;p.lastRadial=null;p.prevBack=100;updateTarget()
}
function raceStep(dt){
let [x,y]=local(p.x,p.y),edge=h=>1.15*Math.abs(cos(p.h-p.axis-h))+.55*Math.abs(sin(p.h-p.axis-h)),front=y+edge(0),left=p.count-p.time
if(Math.ceil(left)!==Math.ceil(left+dt)&&[240,60,0].includes(Math.ceil(left)))horn()
for(let [mx,my] of [[-22,0],[22,0],...Object.values(p.marks),...(mode===7?p.ends:[])]){
if(dist(x-mx,y-my)<1.42)return finish('Mark contact','Rule 31. Leave room for your hull and sideways drift. Restart this drill and try a wider turn.',false)}
if(!p.stage){
if(front<0)p.early=false
else if(left>0)p.early=true
else if(!p.early){
if(p.prev<0&&Math.abs(x)<22){p.stage=1;p.delay=-left;if(mode===4)return finish('Clean start','You crossed '+p.delay.toFixed(1)+' seconds after the horn.')
signal('Clean start · Head for mark 1')}
else p.early=true}
p.prev=front;return}
let u=x-p.dest[0],v=y-p.dest[1]
if(p.id==='F'){
let along=u*sin(p.finishH)+v*cos(p.finishH)+edge(p.finishH),across=u*cos(p.finishH)-v*sin(p.finishH)
if(p.prevBack<0&&along>=0&&Math.abs(across)<(choice<2?22:13))return finish('Race finished',p.name+' complete. Start +'+p.delay.toFixed(1)+' s. All '+p.order.length+' course legs checked.')
p.prevBack=along;return}
if(p.isGate){
if(p.prevGate>0&&v<=0&&Math.abs(u)<8)p.gate=1
if(p.gate===1&&v<0&&Math.abs(u)>8)p.gate=2*Math.sign(u)
if(v>0&&p.gate){if(p.gate*u>16)nextLeg();else{p.gate=0;signal('Gate missed. Approach from above and round outside either buoy.',4)}}
p.prevGate=v;return}
// The extension of the turn bisector points out from the course.
// Cross it anticlockwise near the buoy and leave along the outgoing leg.
let radial=diff(dir(u,v)-p.ray)
if(p.lastRadial!=null&&p.distance<20){
if(p.lastRadial>=0&&radial<0&&p.lastRadial-radial<90)p.around=true
if(p.lastRadial<=0&&radial>0&&radial-p.lastRadial<90)p.around=false}
p.lastRadial=radial
if(p.around&&u*sin(p.outH)+v*cos(p.outH)>.1&&p.distance<23)nextLeg()
if(p.distance>23)p.around=false
}
function startAdvice(){
let [x,y]=local(p.x,p.y),[vx,vy]=local(p.vx,p.vy)
let eta=vy>0?(-y-1)/vy:Infinity
if(vy<=0)return 'Steer toward the line. Cross toward '+deg(p.axis)+' after the horn.'
if(Math.abs(x+vx*eta)>22)return 'Your track misses the line. Aim between the orange flags.'
if(eta<p.count-p.time-1)return 'About '+Math.ceil(eta)+' s to the line. Ease to slow down, then sheet in before the horn.'
return 'About '+Math.max(0,Math.round(-y))+' m to the line. Cross after the horn.'
}
function roundAdvice(){
let [x,y]=local(p.x,p.y),u=x-p.dest[0],v=y-p.dest[1]
if(p.id==='F'&&p.prevBack>=0&&p.prevBack!==100)return 'Return to the course side. Cross the finish toward '+deg(p.axis+p.finishH)+'.'
if(p.isGate){
if(p.gate)return Math.abs(p.gate)===2?'Round up outside the buoy. Head back upwind.':'Now turn outward around either buoy. Leave room for your stern.'
if(v<=0)return 'Missed gate. Return above the gate before entering between the buoys.'
if(p.distance<20)return 'Sail through the gap, then round either end outward.'}
if(!p.isGate&&p.id!=='F'&&p.distance<20){
let x=p.ray+Math.min(65,wrap(p.inH-p.outH)*.42)
if(p.around)return 'Keep the mark to port. Turn left toward '+deg(p.axis+p.outH)+' to exit.'
if(p.lastRadial<0&&p.lastRadial>-115)return 'Wrong side. Return to the approach side and round with the buoy on your left.'
return 'Keep mark '+p.id+' to port. Aim '+deg(p.axis+dir(5*sin(x)-u,5*cos(x)-v))+' then turn left around it.'}
}
function raceLabel(){
if(!p.stage)return ''
return (p.leg+1)+'/'+p.order.length+' · '+(p.isGate?'Gate '+p.id[1]:p.id==='F'?'Finish':'Mark '+p.id)+' · '+Math.round(p.distance)+' m'}
function manoeuvre(turn,dt,a,side){
p.helm+=turn*dt*(12+Math.min(22,p.s*12))
if(turn)p.lastTurn=p.time
if(a>22&&a<158&&side===p.side){p.entry=p.helm;p.armed=true}
if(side!==p.side&&a>3&&a<177){
let tack=a<90,travel=(p.helm-p.entry)*p.side*(tack?1:-1)
p.side=side
if(p.armed&&travel>12&&p.time-p.lastTurn<1.2){
p.armed=false
if(tack){p.tacks++;signal('Tack · Settle at 45–50° and build speed.',1.7)}
else {p.gybes++;p.lastSafe=+sheet.value<=50
if(p.lastSafe){p.safeGybes++;signal('Gybe · Ease the sheet on the new side.',1.7)}
else{p.s*=.82;signal('Fast boom crossing. Bring the sheet in before the next gybe.',3)}}}
}
}
function assist(kind){
if(p.assist){p.assist=null;return}
if(p.a<23||p.a>157){signal('Steer onto a steady reach before starting an assisted turn.');return}
if(kind==='Tack'&&p.a>95){signal('Head up to a close reach before tacking.');return}
if(kind==='Gybe'&&p.a<95){signal('Bear away onto a broad reach before gybing.');return}
p.assist={kind,side:p.side,start:p.time}
}
function pilot(){
let a=p.assist
if(!a)return 0
if(p.time-a.start>10){p.assist=null;signal('Turn assistance ended. Settle on a steady course.');return 0}
let tack=a.kind==='Tack',goal=p.w+a.side*(tack?47:140)
if(a.side!==p.side&&(Math.abs(diff(goal-p.h))<1.5||diff(p.h-goal)*a.side*(tack?1:-1)>0)){p.assist=null;return 0}
return a.side*(tack?1:-1)
}
function surfaceInfo(){
let rel=diff(p.w-p.h)
$('windArrow').style.transform='rotate('+rel+'deg)'
$('windFrom').textContent=deg(p.w)+' '+['N','NE','E','SE','S','SW','W','NW'][Math.round(wrap(p.w)/45)%8]
$('windSide').textContent=Math.round(p.a)+'° '+(p.a<2?'ahead':p.a>178?'astern':rel>0?'right':'left')
$('knots').textContent=p.ws.toFixed(1)+' kn'
for(let k of ['Tack','Gybe'])$(k).textContent=p.assist?.kind===k?'Cancel':k
}
reset(0)
