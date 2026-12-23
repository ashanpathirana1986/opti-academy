// Hull outline matches the rail vertices used in boats.js, in metres.
const rail=[[-.37,1.15],[.37,1.15],[.51,.65],[.56,0],[.51,-1.15],[-.51,-1.15],[-.56,0],[-.51,.65]]
function outline(b){
 const s=sin(b.h),c=cos(b.h)
 return rail.map(([u,v])=>[b.x+c*u+s*v,b.y-s*u+c*v])
}
function separation(a,b){
 const A=outline(a),B=outline(b)
 let depth=Infinity,nx=0,ny=0
 for(const points of [A,B])for(let i=0;i<points.length;i++){
  let [x,y]=points[i],[u,v]=points[(i+1)%points.length]
  let len=dist(u-x,v-y),rx=(v-y)/len,ry=(x-u)/len
  let minA=Infinity,maxA=-Infinity,minB=Infinity,maxB=-Infinity
  for(let [j,k] of A){let d=j*rx+k*ry;minA=Math.min(d,minA);maxA=Math.max(d,maxA)}
  for(let [j,k] of B){let d=j*rx+k*ry;minB=Math.min(d,minB);maxB=Math.max(d,maxB)}
  let overlap=Math.min(maxA-minB,maxB-minA)
  if(overlap<=0)return null
  if(overlap<depth){depth=overlap;nx=rx;ny=ry}
 }
 if((b.x-a.x)*nx+(b.y-a.y)*ny<0){nx=-nx;ny=-ny}
 return {depth,nx,ny}
}
function approach(a,b){
 let x=b.x-a.x,y=b.y-a.y,vx=b.vx-a.vx,vy=b.vy-a.vy
 let time=clamp(-(x*vx+y*vy)/(vx*vx+vy*vy+.0001),0,5)
 return {time,gap:dist(x+time*vx,y+time*vy),range:dist(x,y)}
}
function priority(a,b){
 if(a.side!==b.side)return {give:a.side<0?a:b,rule:10}
 let dx=b.x-a.x,dy=b.y-a.y
 if(dx*sin(a.h)+dy*cos(a.h)<-2.3)return {give:b,rule:12}
 if(dx*sin(b.h)+dy*cos(b.h)>2.3)return {give:a,rule:12}
 return {give:dx*sin(p.w)+dy*cos(p.w)>0?b:a,rule:11}
}
function avoid(b,want,speed){
 let nearest=Infinity,threat=null
 for(let o of [p,...p.fleet]){
  if(o===b||o.finished)continue
  let a=approach(b,o)
  if(a.range>11||a.gap>3.1||a.range>=nearest)continue
  let forward=(o.x-b.x)*sin(want)+(o.y-b.y)*cos(want)
  if(forward<-.4||a.time===0&&a.range>2.8)continue
  let yieldNow=priority(b,o).give===b
  if(!yieldNow&&a.range>3.7)continue
  nearest=a.range;threat=o
 }
 if(threat){
  let x=threat.x-b.x,y=threat.y-b.y
  let lateral=x*cos(want)-y*sin(want)
  let crossing=threat.vx*cos(want)-threat.vy*sin(want)
  if(!b.dodge||b.dodge.until<p.time||b.dodge.id!==threat.id){
   let side=Math.abs(crossing)>.35?-Math.sign(crossing):lateral>=0?-1:1
   b.dodge={side,until:p.time+1.45,id:threat.id}
  }
  b.dodge.until=p.time+1.25
  speed*=nearest<3?.53:.86
 }
 let active=b.dodge&&b.dodge.until>p.time
 if(active){
  let offset=b.dodge.side*(nearest<3.5?72:threat?48:30)
  if(Math.abs(diff(want+offset-p.w))<32)offset=-offset
  want+=offset
 }
 return {want,speed,active}
}
function initTraffic(){
 p.logbook=[];p.encounters=new Map();p.protests=[];p.touching=new Map()
 $('protest').hidden=!p.fleet.length
 $('protest').textContent='Protest'
}
function snapshot(b,contact){
 const rule=priority(p,b)
 let nearMark=Object.values(p.marks).some(pos=>{let [x,y]=globalXY(...pos);return dist(p.x-x,p.y-y)<7||dist(b.x-x,b.y-y)<7})
 let turning=Math.abs(diff(b.h-p.w))<40||p.a<40||p.time-p.lastTurn<1.3||p.time-(b.changed??-99)<1.3
 return {id:b.id,time:p.time,contact,range:dist(p.x-b.x,p.y-b.y),own:p.side,other:b.side,ownH:p.h,otherH:b.h,rule:rule.rule,give:rule.give===p?'You':'Boat '+b.id,complex:nearMark||turning}
}
function traffic(){
 if(mode!==7&&mode!==6)return
 const boats=[p,...p.fleet.filter(b=>!b.finished)]
 for(let b of boats.slice(1)){
  let a=approach(p,b)
  if(a.range<11&&a.gap<4.5)p.encounters.set(b.id,snapshot(b,false))
  if(a.range>2.7||p.touching.has(b.id)&&p.time-p.touching.get(b.id)>.6&&!separation(p,b))p.touching.delete(b.id)
 }
 if(mode===6)return
 // Resolve contacts at every simulation substep, including crowded starts.
 for(let pass=0;pass<5;pass++){
  let moved=false
  for(let i=0;i<boats.length;i++)for(let j=i+1;j<boats.length;j++){
   let a=boats[i],b=boats[j]
   if(dist(a.x-b.x,a.y-b.y)>2.6)continue
   let hit=separation(a,b)
   if(!hit)continue
   if(a===p&&!p.touching.has(b.id)){
    p.touching.set(b.id,p.time);p.hits++;p.contactAt=p.time
    let event=snapshot(b,true);p.logbook.push(event);p.encounters.set(b.id,event)
    p.s*=.48;b.s*=.55
    signal('Contact with '+b.id+'! Steer clear. Tap Protest to review the incident.',4)
    if(sound)horn()
   }
   let push=(hit.depth+.022)*.5
   a.x-=hit.nx*push;a.y-=hit.ny*push
   b.x+=hit.nx*push;b.y+=hit.ny*push
   moved=true
  }
  if(!moved)break
 }
}
function incidentList(){
 let contacts=p.logbook.slice().reverse()
 let close=[...p.encounters.values()].filter(e=>!e.contact&&p.time-e.time<18&&!contacts.some(c=>c.id===e.id&&Math.abs(e.time-c.time)<4))
 return [...contacts,...close].sort((a,b)=>b.time-a.time)
}
function protestMenu(){
 p.options=incidentList()
 let rows=p.options.map((e,i)=>'<button onclick="reviewIncident('+i+')"><span>'+clock(e.time)+' · Boat '+e.id+' · '+(e.contact?'Contact':'Close encounter')+'<small>'+(e.filed?'Review recorded protest':'Review and hail Protest')+'</small></span></button>').join('')
 modal('Protest desk','<p>Select the boat involved. A protest can concern a close encounter without contact. In racing, hail “Protest” at the first reasonable opportunity.</p>'+(rows||'<p>No nearby incident recorded yet.</p>')+'<p>Practice only. No official decision or penalty is issued.</p>',p.complete?'Home':'Resume sailing')
}
function reviewIncident(i){
 let e=p.options[i],side=s=>s>0?'starboard':'port'
 let rule={10:'On opposite tacks, port keeps clear of starboard.',11:'When overlapped on the same tack, windward keeps clear of leeward.',12:'On the same tack without overlap, the boat clear astern keeps clear.'}[e.rule]
 let lesson=e.complex?'A turn or nearby mark complicates this encounter. Review tacking, room to keep clear and mark-room with your coach.':'Rule '+e.rule+' may apply. '+rule+' '+e.give+' may have needed to keep clear.'
 modal('Boat '+e.id+' · '+clock(e.time),'<p>'+(e.contact?'Hull contact':'Close encounter')+' · '+e.range.toFixed(1)+' m between centres</p><p>You · '+deg(e.ownH)+' on '+side(e.own)+'<br>Boat '+e.id+' · '+deg(e.otherH)+' on '+side(e.other)+'</p><p>'+lesson+'</p><p>Both sailors should avoid contact when reasonably possible. Look for a safe escape early.</p>'+(e.filed?'<p>Practice protest recorded at '+clock(e.filedAt)+'.</p>':'<button class="primary" onclick="fileProtest('+i+')">Hail “Protest” and record</button>')+'<button onclick="protestMenu()">All incidents</button>',p.complete?'Home':'Resume sailing')
}
function fileProtest(i){
 let e=p.options[i];if(e.filed)return
 e.filed=true;e.filedAt=p.time;p.protests.push(e)
 if(!e.contact)p.logbook.push(e)
 signal('Protest! Boat '+e.id+' · Recorded for review.',3)
 reviewIncident(i)
}
