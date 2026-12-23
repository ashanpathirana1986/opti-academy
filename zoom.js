// Keep zoom local to the camera and chart. Steering pointers are never captured here.
let viewZoom=1,chartZoom=1,back=5.6,lens=1
function zoomInput(){
 const sea=$('sea'),chart=$('chart'),reset=$('zoomReset'),touches=new Map()
 let pair=null,suppressUntil=0,lastTap=null,fade
 function display(map){
   reset.hidden=false
   reset.textContent=(map?'Chart ':'View ')+Math.round((map?chartZoom:viewZoom)*100)+'% · Reset'
   clearTimeout(fade)
   fade=setTimeout(()=>reset.hidden=true,2600)
 }
 function change(map,value){
   if(map)chartZoom=clamp(value,.5,5)
   else viewZoom=clamp(value,.16,1.32)
   display(map)
 }
 reset.onclick=()=>{viewZoom=chartZoom=1;reset.hidden=true}
 function gap(){let [a,b]=touches.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 function clear(){touches.clear();pair=null;lastTap=null}
 window.addEventListener('blur',clear)
 window.addEventListener('resize',clear)
 chart.addEventListener('click',e=>{
   if(e.detail&&performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 for(let area of [sea,chart]){
   const map=area===chart
   area.addEventListener('pointerdown',e=>{
     if(e.pointerType==='mouse'||touches.size>=2||box.open)return
     if(!touches.size)suppressUntil=0
     area.setPointerCapture(e.pointerId)
     touches.set(e.pointerId,{x:e.clientX,y:e.clientY,map,time:performance.now()})
     if(touches.size===2){
       let onMap=[...touches.values()].every(t=>t.map)
       pair={map:onMap,base:onMap?chartZoom:viewZoom,d:Math.max(10,gap())}
       lastTap=null
       e.preventDefault()
     }
   })
   area.addEventListener('pointermove',e=>{
     let t=touches.get(e.pointerId)
     if(!t||!pair||touches.size!==2)return
     t.x=e.clientX;t.y=e.clientY
     change(pair.map,pair.base*gap()/pair.d)
     e.preventDefault()
   })
   function end(e){
     let t=touches.get(e.pointerId)
     if(!t)return
     touches.delete(e.pointerId)
     let now=performance.now()
     if(pair){
       suppressUntil=now+480
       if(!touches.size)pair=null
     }else if(!map&&e.type==='pointerup'&&now-t.time<280&&Math.hypot(t.x-e.clientX,t.y-e.clientY)<14){
       if(lastTap&&now-lastTap.time<350&&Math.hypot(t.x-lastTap.x,t.y-lastTap.y)<38){change(false,1);lastTap=null}
       else lastTap=t
     }
   }
   for(let event of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(event,end)
   area.addEventListener('wheel',e=>{
     if(box.open)return
     e.preventDefault()
     change(map,(map?chartZoom:viewZoom)*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-150,150)*.002))
   },{passive:false})
 }
}
zoomInput()
