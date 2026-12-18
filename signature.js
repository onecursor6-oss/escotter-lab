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
}
function reset(){
 report=null;save.disabled=true
 for(const row of rows)for(const field of ['sign','verify','ratio'])row.querySelector('.'+field).textContent='—'
}
function ready(){
 reset()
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
    steps.value=data.progress.index
    status.textContent=(data.progress.index+1)+' / 3 · '+data.progress.name+say(' running…',' 측정 중…')
    return
   }
   if(data.failed||!data.report||data.report.results.length!==3)return failed()
   report=data.report
   const format=n=>n<0.001?'<0.001':n.toFixed(3)
   for(const [i,r] of report.results.entries()){
    const row=rows[i]
    if(row.dataset.result!==r.name||!r.allValid||!r.alteredMessageRejected||r.signatureBytes!==Number(row.dataset.bytes))return failed()
    row.querySelector('.sign').textContent=format(r.signMs.median)
    row.querySelector('.verify').textContent=format(r.verifyMs.median)
    row.querySelector('.ratio').textContent=say('Passed','통과')
   }
   finish(say('Complete · All three accepted the original and rejected the altered message.','완료 · 세 방식 모두 원문을 확인하고 변조된 메시지를 거부했습니다.'),true)
   go.textContent=say('Run again','다시 측정')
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
go.disabled=false;ready()
})()
