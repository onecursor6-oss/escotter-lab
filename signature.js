(()=>{
'use strict'
const ko=document.documentElement.lang==='ko', say=(en,kr)=>ko?kr:en
const $=id=>document.getElementById(id)
const go=$('run'),stop=$('stop'),save=$('download'),status=$('status'),steps=$('progress')
const rows=[...document.querySelectorAll('[data-result]')]
let worker,report,timer
function finish(message,success=false) {
 clearTimeout(timer)
 if(worker)worker.terminate()
 worker=null
 go.disabled=$('size').disabled=$('batches').disabled=false
 stop.hidden=true
 save.disabled=!success
 steps.value=success?3:0
 status.textContent=message
 $('panel').setAttribute('aria-busy','false')
 if(jump)queueMicrotask(transfer)
}
function reset(){
 report=null;save.disabled=true
 for(const row of rows)for(const field of ['sign','verify','ratio'])row.querySelector('.'+field).textContent='—'
}
function ready(){
 reset()
 go.textContent=say('Run comparison →','비교 시작 →')
 steps.value=0
 const ops=Number($('batches').value)*4
 status.textContent=say('Ready · '+ops+' signatures per algorithm','준비 완료 · 방식별 서명 '+ops+'회')
}
function failed(){
 reset();finish(say('Test incomplete. Refresh the page or try a current browser.','검사를 완료하지 못했습니다. 새로고침하거나 최신 브라우저에서 다시 시도하세요.'))
}
go.onclick=()=>{
 if(worker)return
 reset()
 const options={messageBytes:Number($('size').value),batches:Number($('batches').value)}
 go.disabled=$('size').disabled=$('batches').disabled=true
 stop.hidden=false
 $('panel').setAttribute('aria-busy','true')
 status.textContent=say('Preparing temporary keys…','임시 키 준비 중…')
 try {
  worker=new Worker('/signature-worker.js?v=4')
  const active=worker
  timer=setTimeout(failed,90000)
  worker.onerror=failed
  worker.onmessageerror=failed
  worker.onmessage=({data})=>{
   if(active!==worker)return
   if(data.progress){
    if(jump)return
    steps.value=data.progress.index
    status.textContent=(data.progress.index+1)+' / 3 · '+data.progress.name+say(' running…',' 측정 중…')
    return
   }
   if(data.failed||!data.report||data.report.results.length!==3)return failed()
   paint(data.report,false)
  }
  worker.postMessage(options)
 } catch {failed()}
}
stop.onclick=()=>{reset();finish(say('Stopped. Partial results discarded.','측정 중단 · 일부 결과를 폐기했습니다.'))}
save.onclick=()=>{
 if(!report)return
 const blob=new Blob([JSON.stringify(report,null,2)+'\n'],{type:'application/json'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download='EscOtter-signatures-'+report.messageBytes+'B.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
$('size').onchange=$('batches').onchange=ready
go.disabled=false
// Retain only test settings and bounded, non-secret report fields in this tab.
const lang=$('lang'), storageName='escotter.lab.switch.v1'
let jump=false
const names=['Ed25519','ML-DSA-44','ML-DSA-65']
function validData(x){
 if(!x||x.schema!=='escotter-benchmark/1'||x.messageBytes!==Number($('size').value)||x.batches!==Number($('batches').value)||x.batchSize!==4||x.operationsPerPhase!==4*x.batches)return false
 if(!Array.isArray(x.results)||x.results.length!==3)return false
 return x.results.every((r,i)=>r.name===names[i]&&r.allValid===true&&r.alteredMessageRejected===true&&r.signatureBytes===[64,2420,3309][i]&&r.publicKeyBytes===[32,1312,1952][i]&&[r.signMs,r.verifyMs].every(s=>Array.isArray(s.batchMeans)&&s.batchMeans.length===x.batches&&s.batchMeans.every(n=>Number.isFinite(n)&&n>=0&&n<90000)&&[...s.batchMeans].sort((a,b)=>a-b)[(x.batches-1)/2]===s.median))
}
function paint(x,restored){
 if(!validData(x))return failed()
 report=x
 const format=n=>n<0.001?'<0.001':n.toFixed(3)
 for(const [i,r] of x.results.entries()){
   const row=rows[i]
   row.querySelector('.sign').textContent=format(r.signMs.median)
   row.querySelector('.verify').textContent=format(r.verifyMs.median)
   row.querySelector('.ratio').textContent=say('Passed','통과')
 }
 go.textContent=say('Run again','다시 측정')
 const label=restored?say('Restored from this tab. ','이 탭의 측정값을 복원했습니다. '):''
 finish(label+say('All three verified the original and rejected the changed message.','세 방식 모두 원문을 확인하고 변조 메시지를 거부했습니다.'),true)
}
function transfer(){
 jump=false
 const target=new URL(lang.href)
 try{
   sessionStorage.setItem(storageName,JSON.stringify({time:Date.now(),path:target.pathname,size:$('size').value,batches:$('batches').value,report}))
   target.searchParams.set('resume','1')
 }catch{
   if(report&&!confirm(say('Storage is blocked. Switching will clear the result. Continue?','브라우저 저장소를 사용할 수 없어 언어를 바꾸면 결과가 삭제됩니다. 계속할까요?')))return
   target.searchParams.set('bytes',$('size').value);target.searchParams.set('batches',$('batches').value)
 }
 target.hash='instrument';location.assign(target.href)
}
lang.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 if(worker){jump=true;status.textContent=say('Changing language after this run…','측정이 끝나면 언어를 전환합니다…');return}
 transfer()
})
const url=new URL(location.href)
let previous
try{
 if(url.searchParams.has('resume')){
  const raw=sessionStorage.getItem(storageName)
  if(raw&&raw.length<18000){
    const x=JSON.parse(raw)
    if(x.path===url.pathname&&Math.abs(Date.now()-x.time)<120000)previous=x
  }
 }
 sessionStorage.removeItem(storageName)
}catch{}
const n=previous?.size||url.searchParams.get('bytes'),k=previous?.batches||url.searchParams.get('batches')
if(['32','128','1024'].includes(n))$('size').value=n
if(['3','9','21'].includes(k))$('batches').value=k
if(url.searchParams.has('resume')){url.searchParams.delete('resume');history.replaceState(null,'',url)}
ready()
if(previous?.report)try{paint(previous.report,true)}catch{failed()}

})()
