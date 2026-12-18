(()=>{
'use strict'
const $=id=>document.getElementById(id), ko=document.documentElement.lang==='ko'
const txt=(a,b)=>ko?b:a
const menu=$('menu'),nav=$('sections'),lang=$('lang')
function toggleMenu(open){
 menu.setAttribute('aria-expanded',String(open))
 nav.classList.toggle('visible',open)
 menu.setAttribute('aria-label',open?txt('Close menu','메뉴 닫기'):txt('Open menu','메뉴 열기'))
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('visible')){e.preventDefault();e.stopImmediatePropagation();toggleMenu(false);menu.focus()}},true)
nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget)&&!menu.contains(e.relatedTarget))toggleMenu(false)})
menu.addEventListener('keydown',e=>{if(e.key==='Tab'&&!e.shiftKey&&nav.classList.contains('visible')){e.preventDefault();nav.querySelector('a').focus()}})
if(location.hash&&!location.hash.includes('?s='))lang.hash=location.hash
const progress=$('loading')
const done=()=>progress?.classList.add('loaded')
if(document.readyState==='complete')done()
else{addEventListener('load',done,{once:true});setTimeout(done,1350)}
// Audio is off on every fresh page. A theme or film can only start after a deliberate action.
const sound=$('sound'),song=$('soundtrack'),film=$('film'),trailer=$('trailer')
let ctx=null,enabled=false
function setSound(on){
 enabled=on
 sound.setAttribute('aria-pressed',String(on))
 sound.title=on?txt('Mute music and effects','음악과 효과음 끄기'):txt('Play music and effects','음악과 효과음 켜기')
 sound.setAttribute('aria-label',sound.title)
}
function keyTone(low=false) {
 if(!enabled||!ctx||ctx.state!=='running')return
 const n=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
 o.type='sine';o.frequency.setValueAtTime(low?358:616,n);o.frequency.exponentialRampToValueAtTime(low?126:366,n+.076)
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(.073,n+.008);g.gain.exponentialRampToValueAtTime(.0001,n+.115)
 o.connect(g).connect(ctx.destination);o.start(n);o.stop(n+.13)
}
function silence(){song.pause();setSound(false)}
setSound(false)
sound.onclick=async()=>{
 if(enabled){silence();return}
 try {
   try {ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume().catch(()=>{})} catch {}
   if(film)film.pause()
   song.volume=.34
   setSound(true);await song.play();keyTone()
 }catch{silence();$('notice').textContent=txt('Audio unavailable. Try the audio link in the footer.','오디오를 재생할 수 없습니다. 하단의 음악 링크를 이용해 주세요.')}
}
song.addEventListener('error',silence)
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b!==sound&&b!==$('watch')&&!b.disabled)keyTone(b.id==='byte0'||b.id==='stop')},true)
document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();film?.pause()}})
addEventListener('pagehide',()=>{silence();film?.pause()})
if(trailer){
 const close=()=>trailer.close()
 $('watch').onclick=()=>{film.muted=!enabled;silence();trailer.showModal();film.currentTime=0;film.play().catch(()=>{})}
 $('closeFilm').onclick=close
 trailer.onclick=e=>{if(e.target===trailer)close()}
 trailer.onclose=()=>{film.pause();film.muted=true;$('watch').focus()}
}
})()
