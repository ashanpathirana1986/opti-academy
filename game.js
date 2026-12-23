const $=id=>document.getElementById(id),icons={
pause:'M8 5v14M16 5v14',gear:'M10 3h4l1 3 3-1 2 3-2 3v2l2 3-2 3-3-1-1 3h-4l-1-3-3 1-2-3 2-3v-2L4 8l2-3 3 1z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
help:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M10 10a2 2 0 1 1 3 1.7q-1 .5-1 1.8M12 16h.01',
rig:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h3m4 0h9M9 4v4m8 2v4m-9 2v4',
speed:'M3 18a10 10 0 1 1 18 0H3M12 15l5-7M6 11l1 1M11 7v1',
wind:'M3 8h10a3 3 0 1 0-3-3M2 12h17a2 2 0 1 0-2-2M4 16h9a3 3 0 1 1-3 3',
heading:'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M16 6l-2 8-6 4 2-8z',
cap:'M5 15v-3a8 8 0 1 1 16 0v4L9 15l-7 3 3-3M9 15Q11 7 16 6',
left:'M16 4l-8 8 8 8',right:'M8 4l8 8-8 8',down:'M5 9l7 7 7-7'}
const icon=k=>'<svg viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
$('actions').innerHTML=['Pause','Rig settings','Weather','Help'].map((x,i)=>'<button title="'+x+'" aria-label="'+x+'" onclick="'+['pause()','settings(1)','settings(0)','help()'][i]+'">'+icon(['pause','rig','gear','help'][i])+'</button>').join('')
$('cap').innerHTML=icon('cap')+'Coach'
$('stats').innerHTML=['Speed','Heading','Wind','TWA'].map((x,i)=>'<div>'+icon(['speed','heading','wind','rig'][i])+'<small>'+x+'</small><b id="v'+i+'"></b></div>').join('')
const D=Math.PI/180,sin=a=>Math.sin(a*D),cos=a=>Math.cos(a*D),wrap=a=>(a%360+360)%360,diff=a=>wrap(a+180)-180,clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),deg=a=>String(Math.round(wrap(a))%360).padStart(3,'0')+'°',dir=(x,y)=>Math.atan2(x,y)/D,dist=Math.hypot
let p,mode=0,keys={},done=[],sound,auto=false,showLines=true,rate=1
try{done=JSON.parse(localStorage.opti27||'[]')}catch{}
const cfg={wind:10,base:0,shift:5,gust:12,wave:.3,period:4,flow:0,set:90,weight:38,hike:45,outhaul:50,vang:48,sprit:65,board:100,start:30}
const lessons=[
['Beam reach','Steer across the wind and balance the sail for 10 seconds.'],
['Pointing','Find a fast close-hauled angle. Hold it for 12 seconds.'],
['Tack','Turn through the wind onto port tack and rebuild speed.'],
['Gybe','Bear away through dead downwind and settle on a broad reach.'],
['Start line','Time your approach. Cross between the flags after the horn.'],
['Laylines','Sail to the orange mark. Choose your own tacking point.'],
['Keep clear','Duck behind a starboard boat. Resets wind to north and current to zero.'],
['Practice race','Choose from six layouts, including trapezoids, triangles and gates.'],
['Free sail','Explore the bay, change the conditions and practise any manoeuvre.'],
['Wave steering','Sail upwind through five waves. Practise small turns and trim. Sets 0.7 m swell and a 6 s period.']]
const box=$('box'),sheet=$('sheet')
function modal(t,s,end='Resume sailing'){
 keys={};let main=t==='Home'
 box.dataset.home=main?'yes':'no'
 box.innerHTML='<div class="bar">'+(main?'':'<button class="goHome" onclick="home()">⌂ Home</button>')+'<button id="close" aria-label="Close" onclick="resume()">✕</button></div><h2>'+t+'</h2>'+s+(end?'<button class="primary" onclick="resume()">'+end+'</button>':'')
 if(!box.open)box.showModal()
 box.scrollTop=0
}
function home(){
 modal('Home','<div class="homeGrid"><button onclick="menu()">Sailing lessons<small>Choose a drill</small></button><button onclick="picker()">Race courses<small>Solo or fleet</small></button><button onclick="reset(8)">Free sail<small>Explore the bay</small></button><button onclick="trainer()">Coaching<small>Practise skills</small></button><button onclick="settings(0)">Wind &amp; water</button><button onclick="settings(1)">Boat setup</button></div>'+(p.fleet.length?'<button onclick="protestMenu()">Protest desk · '+p.protests.length+' recorded</button>':'')+'<button onclick="installAcademy()">Install app</button><button onclick="help()">Sailing guide</button>',p.complete?'Sail again · '+lessons[mode][0]:'Resume · '+lessons[mode][0])
}
function resume(){
 if(!p.complete){box.close();return}
 if(box.dataset.home==='yes')reset(mode)
 else home()
}
box.oncancel=e=>{e.preventDefault();resume()}
function menu(){modal('Sailing sessions',lessons.map(([t,d],i)=>'<button onclick="'+(i===7?'picker()':'reset('+i+')')+'"><b>'+(done.includes(i)?'✓':i+1)+'</b><span>'+t+'<small>'+d+'</small></span></button>').join(''),'')}
function pause(){modal('Sailing paused','<p>'+(mode===7?p.name+' · '+p.order.join(' → '):lessons[mode][1])+'</p><p>Time '+clock(p.time)+' · Distance '+Math.round(p.log)+' m · Tacks '+p.tacks+' · Gybes '+p.gybes+'</p><button onclick="reset(mode)">Restart session</button><button onclick="menu()">Choose a session</button><button onclick="rate=rate===1?2:1;pause()">Simulation speed '+rate+'×</button>')}
function help(){modal('Sailing guide','<p>Hold the arrows to steer the bow. Use ↑ to sheet in and ↓ to ease, or drag the mainsheet. Tap In or Ease for one degree. Hold to keep adjusting. Space pauses. Tap the session name to change drills. Race courses opens six layouts. Tack and Gybe assist the turn and sheet. Steer manually to cancel.</p>'+[
['Zoom the view','Pinch two fingers together on the water to zoom out. Spread them to zoom in. Pinch on the chart to adjust it separately. Tap the percentage to reset both views or double-tap the water to reset just the camera. A mouse wheel also works.'],
['Race with other sailors','Race courses lets you choose up to six racers. Place is an estimate by leg and distance until you finish. Green is the right rail seen facing forward. Red is the left. The boom is normally opposite the wind. Watch the stern and rudder to judge heading. Turn off tack labels to practise reading the boats.'],
['Trim and waves','The small mint line above the sheet is the suggested trim. In Wave steering, use short taps. Steer slightly closer to the wind going up, then bear away over the top. Keep the sail drawing. In the drill, match the target on both slopes to score.'],
['Protests','Tap Protest or press P in a fleet race. Pick a recent encounter and record a practice hail. Review it in Home → Protest desk. The coach uses a snapshot and cannot decide a protest. Hulls are checked for contact. Booms and sails are not included.'],
['Read the instruments','TWA is the angle between the bow and true wind. The top arrow points toward the wind source relative to your bow. The chart stays north-up. Wind speed is in knots. The red and green telltales stream aft when the sail is trimmed. A lifting windward telltale suggests bearing away or sheeting in. A disturbed leeward one suggests easing or pointing higher. The moving sheet controls how far the boom can swing out.'],
['Find a fast course','Steer 44° to 50° off the wind to go upwind. Pinching means sailing too close to the wind. Bear away to build speed. Ease on a reach and bring the sheet in as you turn toward the wind.'],
['Read the chart','North is up. Tap to enlarge. White shows your track, mint shows your bow, orange marks the target. Dashed lines show estimated close-hauled tracks back from the mark. Tack when you meet one. Upwind VMG is your speed toward the wind, including current. A lift lets you point closer to the mark. A header may favour the other tack.'],
['Start and finish','This drill uses a P flag start. In the five-minute sequence watch for warning, preparatory, one minute and start signals. Cross from fully behind the line toward the first mark. If early, return fully and keep clear. Leave numbered marks on your left, passing within 20 m. For a gate, enter from the previous mark and round either end outward. Cross the striped finish from the final mark. The course aligns with the mean wind when you restart.'],
['Keep clear','On opposite tacks, port keeps clear of starboard (rule 10). On the same tack, windward keeps clear when overlapped (11), otherwise clear astern keeps clear (12). While tacking, keep clear after head to wind until close-hauled (13). Avoid contact (14). Give room when changing course (16).'],
['Marks and penalties','Learn mark-room at the three-length zone with your coach (18). Exceptions apply, including at starting marks when approaching to start. Avoid touching marks (31). Under standard turns penalties, sail clear promptly and take one turn for a mark touch or two for a Part 2 breach, each with a tack and gybe (44). This trainer restarts contact drills and does not umpire a fleet.'],
['Model limits','Training estimates use a speed polar, apparent wind, drag, heel and leeway. The chart estimates laylines for steady local wind. Rig settings are relative. The fleet follows planned routes with approximate wind shadows and speed changes. Coaching flags possible conflicts and does not decide protests. Conditions and distances are simulated. The coast is scenery. Use an on-water coach to check technique.']
].map(([a,b])=>'<details><summary>'+a+'</summary><p>'+b+'</p></details>').join(''))}
const ranges={wind:['Mean wind',4,22,1,' kn'],base:['Wind from',0,355,5,'°'],shift:['Shifts ±',0,35,1,'°'],gust:['Gusts ±',0,40,1,'%'],wave:['Swell height',0,1.5,.1,' m'],period:['Wave period',2,9,.5,' s'],flow:['Current',0,2,.1,' kn'],set:['Current toward',0,355,5,'°'],weight:['Sailor mass',22,65,1,' kg'],hike:['Hiking effort',0,100,1,'%'],board:['Daggerboard down',15,100,1,'%'],outhaul:['Outhaul tension',0,100,1,'%'],vang:['Vang tension',0,100,1,'%'],sprit:['Sprit tension',0,100,1,'%']}
function settings(r){modal(r?'Boat setup':'Wind & water',(r?'<p>Hike to reduce heel. Lower the board to limit sideways drift. Tighten the outhaul to flatten the foot. Vang controls twist. Sprit tension shapes the upper sail.</p>':'<p>Wind angles use magnetic-style bearings from north. Changes apply on resume.</p>')+Object.entries(ranges).slice(r?8:0,r?14:8).map(([k,[n,a,b,s,u]])=>'<label>'+n+'<output>'+cfg[k]+u+'</output></label><input aria-label="'+n+'" type="range" min="'+a+'" max="'+b+'" step="'+s+'" value="'+cfg[k]+'" oninput="cfg.'+k+'=+this.value;this.previousElementSibling.lastChild.value=this.value+\''+u+'\'">').join('')+(r?'<button onclick="auto=!auto;settings(1)">Auto trim · '+(auto?'On':'Off')+'</button>':'<label>Next countdown<select onchange="cfg.start=+this.value">'+[15,30,60,300].map(v=>'<option '+(v===cfg.start?'selected':'')+' value="'+v+'">'+v+' seconds</option>').join('')+'</select></label><button onclick="showLines=!showLines;settings(0)">Laylines · '+(showLines?'On':'Off')+'</button>'))}
function reset(m){mode=m;$('chart').classList.remove('big');box.close();keys={};let start=m===4||m===7;if(m===9){cfg.wave=.7;cfg.period=6}if(m===6){cfg.base=0;cfg.flow=0}if(start&&cfg.start===300)horn()
p={x:start?12:m===6?-15:0,y:start?-17:0,h:cfg.base+[-90,-65,-48,-140,-47,-48,48,-47,-90,-48][m],s:1.65,time:0,log:0,tacks:0,gybes:0,hold:0,trail:[],stage:start?0:1,side:m===6?-1:1,count:cfg.start,mark: m===5?68:85,start,complete:false,round:0,early:false,boom:0,other:15,near:100,prev:0,trim:0}
setup();spawnFleet();sheet.value=[57,14,10,76,12,11,10,12,42,12][m];p.boom=+sheet.value*p.side;$('mode').innerHTML=lessons[m][0]+icon('down');model(0)}
function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function horn(){if(!sound)return;let a=sound.createOscillator(),g=sound.createGain();a.frequency.value=385;g.gain.value=.1;a.connect(g).connect(sound.destination);a.start();g.gain.exponentialRampToValueAtTime(.001,sound.currentTime+.7);a.stop(sound.currentTime+.71)}
addEventListener('pointerdown',()=>{if(!sound&&window.AudioContext)sound=new AudioContext();sound?.resume()})
function finish(title,msg,ok=true){p.complete=true;if(ok&&!done.includes(mode)){done.push(mode);try{localStorage.opti27=JSON.stringify(done)}catch{}}
if(mode===7&&p.fleet.length)msg+='<br>Place '+p.rank+' of '+(p.fleet.length+1)+' · '+p.hits+' contacts.'+p.fleet.filter(b=>b.finished).sort((a,b)=>a.finished-b.finished).map(b=>'<br>Sail '+b.id+' · '+clock(b.finished-p.count)+' from the horn').join('')
modal(title,(p.fleet.length?'<button onclick="protestMenu()">Review incidents · '+p.protests.length+' protests</button>':'')+'<p>'+msg+'</p><p>'+clock(p.time)+' sailed · '+Math.round(p.log)+' m · '+p.tacks+' tacks · '+p.gybes+' gybes<br>Good trim '+Math.round(100*p.trim/Math.max(.1,p.time))+'% · Peak speed '+p.peak.toFixed(1)+' kn</p><button class="primary" onclick="'+(ok&&mode===6?'picker()':'reset('+(ok?(mode+1)%lessons.length:mode)+')')+'">'+(ok?'Next · '+lessons[(mode+1)%lessons.length][0]:'Try again')+'</button><button onclick="menu()">Choose another session</button>','')}
function model(dt){
let c=cfg,t=p.time+=dt,turn=(+!!keys.ArrowRight)-(+!!keys.ArrowLeft)
if(turn||keys.ArrowUp||keys.ArrowDown)p.assist=null;else turn=pilot()
p.h=wrap(p.h+turn*dt*(12+Math.min(22,p.s*12)))
if(keys.ArrowUp||keys.ArrowDown){p.adjust=(p.adjust||0)+dt*36;if(p.adjust>=1){sheet.value=+sheet.value+(keys.ArrowUp?-1:1)*Math.floor(p.adjust);p.adjust%=1;auto=false}}
p.w=c.base+c.shift*(.67*sin(t*7)+.33*sin(t*15+p.x*.4))
p.ws=c.wind*(1-p.shadow)*(1+c.gust/100*(.55*sin(t*22)+.45*sin(t*39+p.y*.6)))
let rel=diff(p.w-p.h),a=p.a=Math.abs(rel),side=Math.sign(rel)||p.side
manoeuvre(turn,dt,a,side)
p.crew+=(p.side-p.crew)*(1-Math.exp(-dt*4.5))
let u=p.ws*.5144,aw=p.aw=dir(u*sin(a),u*cos(a)+p.s),aws=dist(u*sin(a),u*cos(a)+p.s)
let ideal=p.ideal=clamp(aw-22-.26*Math.max(0,aw-35),5,87)
if(auto||p.assist)sheet.value=Math.round((p.assist?.kind==='Gybe'||auto&&mode===3)&&a>155?Math.max(23,ideal-(a-155)*3):ideal)
let err=p.err=+sheet.value-ideal,eff=Math.exp(-Math.pow(err/(err>0?24:35),2)),good=Math.abs(err)<8
p.boom+=(p.side*Math.min(+sheet.value,Math.max(3,aw))-p.boom)*(1-Math.exp(-dt*5))
let polar=[[0,0],[29,0],[36,.36],[44,.79],[52,.91],[70,1.02],[95,1.08],[120,1],[150,.85],[180,.76]],j=1
while(a>polar[j][0])j++
let [l,v]=polar[j-1],[b,z]=polar[j],f=v+(z-v)*(a-l)/(b-l)
let power=clamp((c.wind-5)/13,0,1),rig=1-.0014*Math.abs(c.outhaul-25-60*power)-.0013*Math.abs(c.vang-15-65*power)-.0015*Math.abs(c.sprit-62-10*power)
let phase=(t/c.period+(p.x*sin(c.base)+p.y*cos(c.base))/(1.56*c.period**2))*360
p.wave=c.wave*sin(phase);let waveFactor=waveModel(phase,dt,turn)
let moment=1.75*aws**2*sin(aw)*eff*Math.min(1,f*2)*(1.25-c.outhaul*.005)
p.heel+= (clamp((moment-c.weight*9.81*.35*c.hike/100*p.crew*p.side)*.22,-5,45)-p.heel)*(1-Math.exp(-dt*3.4))
let target=(2.65*Math.tanh(u/5.3)+.12*Math.max(0,u-6)*sin(a))*f*eff*rig*(1-.00032*p.heel**2)*waveFactor*(1-.08*(1-c.board/100)*Math.max(0,cos(a))-.06*c.board/100*Math.max(0,-cos(a)))
p.s+=dt*((target-p.s)/(target>p.s?3:1.9)-Math.abs(turn)*p.s*.13)
p.peak=Math.max(p.peak||0,p.s/.5144)
let slip=p.slip=(3+18*(1-c.board/100)**2)*sin(aw)*Math.min(1,1.6/Math.max(.1,p.s)+.2)
p.course=p.h-p.side*slip
p.vx=p.s*sin(p.course)+c.flow*.5144*sin(c.set);p.vy=p.s*cos(p.course)+c.flow*.5144*cos(c.set)
p.x+=p.vx*dt;p.y+=p.vy*dt;p.log+=p.s*dt
if(!p.trail.length||t-p.trail.at(-1)[2]>.25){p.trail.push([p.x,p.y,t]);if(p.trail.length>320)p.trail.shift()}
if(good&&a>36)p.trim+=dt
updateFleet(dt);traffic();if(mode===6){p.other=p.fleet[0].x;p.oy=p.fleet[0].y}
updateTarget()
p.lay=[-1,1].map(k=>dir(1.7*sin(p.w+k*(47+slip))+c.flow*.5144*sin(c.set),1.7*cos(p.w+k*(47+slip))+c.flow*.5144*cos(c.set)))
if(!dt)return
if(!p.wake.length||t-p.wake.at(-1).t>.06){p.wake.push({x:p.x,y:p.y,t,h:p.h,s:p.s});if(p.wake.length>72)p.wake.shift()}
let clean=good&&p.s>Math.min(.85,c.wind*.115),goal=[10,12,5,5][mode]
if(goal){let ok=[Math.abs(a-90)<9,a>=43&&a<=51,p.tacks&&rel<0&&a>40&&a<60,p.lastSafe&&rel<0&&a>121&&a<158][mode]&&clean
p.hold=ok?p.hold+dt:0;if(p.hold>=goal)return finish('Nicely sailed!',lessons[mode][0]+' complete. You held a powered sail and a steady course.')}
if(mode===9&&p.goodWaves>=5)return finish('Five waves cleared','You adjusted heading and trim on both sides of five waves. You crossed '+p.waveCount+' full wave cycles.')
if(mode===6){let d=dist(p.x-p.other,p.y-p.oy);p.near=Math.min(d,p.near)
if(d<2.4)return finish('Boats too close','Start your turn earlier. On port tack, bear away to pass behind the starboard boat.',false)
if(p.x>p.other+3&&p.y<p.oy-1&&p.x>-4&&p.log>12)return finish('Clear astern','You passed behind with '+p.near.toFixed(1)+' m minimum separation.')
if(t>38)return finish('Try the crossing again','Steer right to duck behind, then head back up.',false)}
if(mode===5&&p.distance<5)return finish('Mark reached','You sailed within five metres of the target.')
if(p.start)raceStep(dt)
}
function advice(){
let a=p.a,rel=diff(p.w-p.h),l=rel>0?'right':'left',r=rel>0?'left':'right',tar=Math.round(p.ideal),m=mode
if(p.time-p.contactAt<3&&p.time<p.until)return p.message
if(p.assist){
let crossed=p.side!==p.assist.side
return p.assist.kind==='Tack'?(crossed?'Tack underway. Bear away on the new side to build speed.':'Tacking. Keep turning through the wind while the sail flaps.'):(crossed?'Gybe underway. Ease as the boom settles on the new side.':'Gybing. Watch the sheet come in before the stern passes through the wind.')}
if(p.time<p.until)return p.message
if(mode===9)return waveAdvice()
if(guide&&p.warn)return p.warn
if(guide&&p.shadow>.09)return 'Wind shadow. You lost '+Math.round(p.shadow*100)+'% of the wind. Look for clear air to either side.'
if(a<33&&p.time-p.lastTurn<.4&&Math.abs(p.helm-p.entry)>8)return 'If tacking, keep turning until the sail fills on the new side.'
if(!p.stage&&p.early&&p.time<p.count)return 'Too early. Return behind the line before the horn. Ease the sail to slow down.'
if(!p.stage&&p.early)return 'Over the line! Return fully to the pre-start side, keep clear and cross again.'
if(m===6){
if(p.time<12&&p.h<74)return 'Port keeps clear. Steer right toward 080° and pass behind the other boat.'
if(Math.abs(p.err)>9)return 'Keep clear. Adjust the sheet toward '+tar+'° to maintain speed.'
return 'Look for clear water behind the stern. Head up once clear.'}
if(m===2&&(!p.tacks||rel>0))return 'Tack now. Hold right through the wind. Stop at '+deg(p.w+47)+'.'
if(m===3&&p.gybes&&!p.lastSafe&&rel<0)return 'Try a controlled gybe back. In this drill, sheet in below 50° before the boom crosses, then ease.'
if(m===3&&(!p.safeGybes||rel>0))return a<155?'Check behind. Turn left to 160° TWA.':'In this drill, sheet in below 50°, turn left through 180° TWA, then ease.'
if(a<39)return 'Too close to the wind. Steer '+r+' to about 48° TWA to rebuild speed.'
if(m===0&&Math.abs(a-90)>8)return 'Steer '+(a>90?l:r)+' until the true wind angle (TWA) reads 90°.'
if((m===1||m===2)&&(a>51||a<43))return (a>51?'Point higher. Steer '+l:'Bear away. Steer '+r)+' to 46° TWA.'
if(m===3&&(a<122||a>157))return 'Steer '+(a>157?l:r)+' to 140° TWA for a broad reach.'
if(!p.stage){let cue=startAdvice();return Math.abs(p.err)>12&&!cue.includes('slow down')?'Sheet toward '+tar+'°. '+cue:cue}
if(m===7){let hint=roundAdvice();if(hint)return hint+(Math.abs(p.err)>14?' Sheet to '+tar+'°.':'')}
if(p.heel>21&&Math.abs(p.err)<10)return 'Too much heel. Increase hiking in Boat setup, flatten the sail or ease the sheet.'
if(m===0&&p.time<20&&Math.abs(p.err)>=8)return 'Drag the mainsheet '+(p.err>0?'left to sheet in':'right to ease')+' toward '+tar+'°. Then hold 90° TWA.'
if(Math.abs(p.err)>=8)return (p.err>0?'Sail is luffing. Sheet in':'Sheet too tight. Ease out')+' toward '+tar+'° for this wind angle.'
if(m===5||m===7&&p.stage){
let finish=m===7&&p.id==='F',br=p.bearing
let off=diff(br-p.w),limit=diff(p.lay[p.side===1?1:0]-p.w)
if(Math.abs(off)<65&&p.side*off>=Math.abs(limit)-2)return 'At the layline. Tack '+l+' now and check the new bearing.'
if(Math.abs(off)<48&&p.side*diff(p.w-cfg.base)<-5&&p.side*off>0)return 'Header. The other tack now points closer to the mark. Check for room before tacking.'
if(Math.abs(off)<48)return (p.side*diff(p.w-cfg.base)>4?'Lift! Head up toward ':'Sail close-hauled toward ')+deg(p.w-p.side*46)+'. Watch the dashed laylines on the chart.'
if(Math.abs(diff(br-p.h))<4)return 'On course. Hold this bearing and watch for drift.'
return 'Steer '+(diff(br-p.h)>0?'right':'left')+' toward '+deg(br)+' to reach the '+(finish?'finish.':'mark.')
}

return m===8?(p.side>0?'Starboard':'Port')+' tack · Apparent wind '+Math.round(p.aw)+'° · Heel '+Math.round(p.heel)+'° · Drift '+p.slip.toFixed(1)+'°':'Good trim. Hold this course and adjust the sheet as the wind shifts.'
}
function hud(){surfaceInfo();sheet.style.setProperty('--fill',((+sheet.value-3)/87*100)+'%')
if(p.fleet.length){
 let recent=p.time-p.contactAt<5
 $('protest').classList.toggle('alert',recent)
 $('protest').textContent=recent?'Contact · Protest':'Protest'+(p.protests.length?' ('+p.protests.length+')':'')
}
$('deck').textContent=mode===7&&p.fleet.length?'Place '+p.rank+' / '+(p.fleet.length+1)+' · '+p.hits+' contacts':mode===9?p.waveState+' · '+Math.round(p.waveAim)+'° target':''
$('tick').style.left=clamp((p.ideal-3)/87*100,3,97)+'%'
$('tick').hidden=!guide
let v=[(p.s/.5144).toFixed(1)+' <i>kn</i>',deg(p.h),p.ws.toFixed(1)+' <i>kn</i>',Math.round(p.a)+'° <i>'+(p.side>0?'STB':'PORT')+'</i>']
v.forEach((x,i)=>{$('v'+i).innerHTML=x})
$('tip').textContent=advice();$('angle').textContent=(auto?'Auto · ':'')+sheet.value+'°'
let dv=p.side*diff(p.w-cfg.base),vmg=(p.vx*sin(p.w)+p.vy*cos(p.w))/.5144
$('details').textContent='Upwind VMG '+vmg.toFixed(1)+' kn   ·   '+(Math.abs(dv)<1?'Steady wind':(dv>0?'Lift ':'Header ')+Math.round(Math.abs(dv))+'°')
let n=Math.ceil(p.count-p.time)
$('mission').textContent=mode<4?Math.floor(p.hold)+' / '+[10,12,5,5][mode]+' s':!p.stage?(n>0?(n>240?'Warning':n>60?'P flag':'Start')+' · '+clock(n):'GO · '+clock(-n)):mode===7?raceLabel():mode===5?'Mark 1 · '+Math.round(p.distance)+' m':mode===6?'Rule 10':mode===9?p.goodWaves+' / 5 waves':''
}
$('steer').innerHTML=['left','right'].map((x,i)=>'<button aria-label="Steer '+x+'" id="turn'+i+'">'+icon(x)+'</button>').join('')
;['ArrowLeft','ArrowRight'].forEach((x,i)=>{let b=$('turn'+i);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[x]=true;b.classList.add('active')};b.onlostpointercapture=()=>{keys[x]=false;b.classList.remove('active')}})
sheet.oninput=()=>{auto=false;p.assist=null}
for(let [id,delta] of [['inBtn',-1],['outBtn',1]]){
 const btn=$(id)
 function trimStep(){sheet.value=clamp(+sheet.value+delta,3,90);sheet.oninput()}
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);trimStep();keys[delta<0?'ArrowUp':'ArrowDown']=true}
 btn.onlostpointercapture=()=>{keys[delta<0?'ArrowUp':'ArrowDown']=false}
 btn.onclick=e=>{if(!e.detail)trimStep()}
}
onkeydown=e=>{if(box.open)return;if(e.code==='KeyP'&&p.fleet.length){protestMenu();return}if(!e.repeat&&['KeyT','KeyG'].includes(e.code))assist(e.code==='KeyT'?'Tack':'Gybe');if(e.key.startsWith('Arrow')){e.preventDefault();keys[e.key]=true}if(e.code==='Space'&&!e.repeat){e.preventDefault();pause()}}
onkeyup=e=>keys[e.key]=false
onblur=()=>{keys={}}
document.onvisibilitychange=()=>{if(document.hidden&&!box.open)pause()}
