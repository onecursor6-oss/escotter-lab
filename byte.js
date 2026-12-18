(()=>{
'use strict'
const $=id=>document.getElementById(id),ko=document.documentElement.lang==='ko',t=(a,b)=>ko?b:a
const fixture={"key":"Z7B5OTYlUVDskUBKM_Gi_W2zPzOOQP1f-xLTOTtx-5s","sig":"JOwZE/K/IjCawaI4+x231XatjmFgIEMyf62nGYHKFaC9NumvyVLRFZDQFQwItKXHhwYheKTcoUZj+DWabhWJDQ=="}
const bytes=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const original=Uint8Array.from({length:128},(_,i)=>i),button=$('byte0'),surface=$('console')
let key,revision=0,changed=false
async function verify(){
 const turn=++revision
 const copy=original.slice()
 if(changed)copy[0]^=1
 surface.dataset.changed=String(changed)
 button.setAttribute('aria-pressed',String(changed))
 button.textContent=changed?'01':'00'
 const action=changed?t('Restore 00','00으로 복원'):t('Change 00 to 01','00을 01로 변경')
 $('toggleByte').textContent=action+' ↗'
 button.setAttribute('aria-label',action)
 $('readout').textContent=t('Checking…','확인 중…')
 try{
  key=key||await crypto.subtle.importKey('raw',bytes(fixture.key),{name:'Ed25519'},false,['verify'])
  const valid=await crypto.subtle.verify({name:'Ed25519'},key,bytes(fixture.sig),copy)
  if(turn!==revision)return
  if(valid===changed)throw new Error('Unexpected result')
  $('readout').textContent=valid?t('Verified','검증 통과'):t('Rejected','검증 거부')
  $('indicator').textContent=valid?'✓':'×'
  $('byteNote').textContent=valid?t('The original message matches its signature.','원본 메시지와 서명이 일치합니다.'):t('One byte changed. The signature stayed the same.','서명은 그대로이고 메시지 한 바이트만 바뀌었습니다.')
 }catch{
  if(turn!==revision)return
  $('readout').textContent=t('Demo only','예시 모드')
  $('indicator').textContent='i'
  $('byteNote').textContent=t('Live Ed25519 verification is unavailable here. Try the full lab.','이 브라우저에서는 실시간 검증이 불가합니다. 서명 실험실에서 실행해 보세요.')
 }
}
function flip(){changed=!changed;verify()}
button.onclick=flip;$('toggleByte').onclick=flip
const mq=matchMedia('(prefers-reduced-motion: reduce)')
let halt=mq.matches
function pause(){
 surface.classList.toggle('still',halt)
 $('still').textContent=halt?'▷':'Ⅱ'
 $('still').setAttribute('aria-label',halt?t('Play waves','파동 재생'):t('Pause waves','파동 정지'))
}
$('still').onclick=()=>{halt=!halt;pause()};mq.addEventListener('change',e=>{halt=e.matches;pause()});pause();verify()
})()
