let installOffer
window.addEventListener('beforeinstallprompt', e=>{
 e.preventDefault()
 installOffer=e
})
window.addEventListener('appinstalled',()=>{installOffer=null})
async function installAcademy(){
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){
   modal('Opti Academy','<p>You are already using the installed app.</p>');return
 }
 if(installOffer){
   const offer=installOffer;installOffer=null
   await offer.prompt();await offer.userChoice
   return
 }
 modal('Install Opti Academy','<p>Open the hosted game in your browser.</p><p><b>Android</b><br>In Chrome, open the menu and choose Add to Home screen or Install app.</p><p><b>iPhone or iPad</b><br>In Safari, tap Share, then Add to Home Screen.</p><p>Open the game online once before you practise offline.</p>')
}
if('serviceWorker' in navigator && location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Offline setup unavailable',e))
}
