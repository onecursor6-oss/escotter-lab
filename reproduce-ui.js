(()=>{
'use strict'
const $=id=>document.getElementById(id)
const t=(en,kr)=>document.documentElement.lang==='ko'?kr:en
const api=window.EscReproduction
const status=$('reproState'),start=$('reproStart'),stop=$('reproStop'),input=$('reproInput')
const out=$('reproResult'),issue=$('reproIssue'),draft=$('reproText'),meter=$('reproMeter')
const reset=$('reproReset'),rows=$('reproRows'),steps=Array.from(document.querySelectorAll('[data-job]'))
const storage='escotter.reproduction.switch.v1'
let job=null,timer,serial=0,records=[],complete=null,source='',phase='idle',pending=false
function showProgress(i,active=false){
  meter.value=i
  $('reproCount').textContent=i+' / 9'
  steps.forEach((point,n)=>{point.dataset.stage=n<i?'done':active&&n===i?'active':'waiting'})
}
function busy(on){
  start.disabled=input.disabled=on
  stop.hidden=!on
  $('reproFile').classList.toggle('disabled',on)
  $('reproProcess').setAttribute('aria-busy',String(on))
}
function terminate(){
  clearTimeout(timer)
  if(job)job.terminate()
  job=null
}
function wipe(){
  serial++;terminate()
  records=[];complete=null;source='';phase='idle'
  busy(false);showProgress(0)
  input.value='';rows.replaceChildren();draft.textContent=''
  issue.removeAttribute('href');issue.hidden=true;out.hidden=true;reset.hidden=true
  start.textContent=t('Run all 9 tests','9회 전체 실행')
  $('reproCopied').textContent=''
}
function endEarly(message){
  wipe();status.textContent=message
  if(pending)transfer()
}
function fail(){
  endEarly(t('Run incomplete. Partial data was discarded. Keep this tab open, retry or use the Node.js runner. You can describe a failed attempt below.','실행을 완료하지 못해 부분 결과를 폐기했습니다. 이 탭을 열어 둔 채 다시 실행하거나 Node.js에서 시도하세요. 아래에서 실패 사례도 기록할 수 있습니다.'))
}
function render(batch,origin){
  const data=api.parse(batch)
  complete=data.batch;source=origin;phase='done';records=[]
  busy(false);showProgress(9)
  const label=data.engine==='node'?'Node.js':t('Browser','브라우저')
  $('reproOrigin').textContent=(origin==='local'?t('Run here','직접 실행'):t('Imported file','불러온 파일'))+' · '+label
  rows.replaceChildren()
  for(const {bytes,name,sign,verify} of data.rows){
    const tr=document.createElement('tr')
    for(const [i,v] of [bytes,name,api.format(sign),api.format(verify)].entries()){
      const cell=document.createElement(i===1?'th':'td')
      if(i===1)cell.scope='row'
      cell.textContent=v
      tr.append(cell)
    }
    rows.append(tr)
  }
  draft.textContent=api.draft(complete)
  const url=new URL('https://github.com/onecursor6-oss/escotter-lab/issues/new')
  url.searchParams.set('title','[ESC-R01] Reproduction report')
  url.searchParams.set('body',draft.textContent)
  issue.href=url.href
  issue.hidden=false;out.hidden=false;reset.hidden=false
  start.textContent=t('Run again','다시 실행')
  status.textContent=origin==='local'?t('Complete. All 27 original and modified message pairs passed.','완료했습니다. 원문과 변경 메시지 27쌍 모두 검사를 통과했습니다.'):t('File format and recorded checks match. This cannot prove who ran it.','파일 형식과 기록된 검사 결과가 일치합니다. 실제 실행자를 증명하지는 않습니다.')
  if(pending)transfer()
}
function next(){
  const n=records.length
  if(n===9){render({id:'ESC-R01-repeat',samples:records},'local');return}
  const {round,bytes}=api.schedule[n]
  showProgress(n,true)
  const prefix=t('Round ','반복 ')+round+' / 3 · '+bytes+' B'
  status.textContent=prefix
  try{
    const worker=new Worker('/signature-worker.js?v=4')
    job=worker
    timer=setTimeout(()=>{if(job===worker)fail()},90000)
    worker.onerror=worker.onmessageerror=()=>{if(worker===job)fail()}
    worker.onmessage=({data})=>{
      if(job!==worker)return
      try{
        if(data?.progress){status.textContent=prefix+' · '+data.progress.name;return}
        terminate()
        if(data?.failed)throw Error('incomplete')
        const report=api.clean(data.report,bytes)
        records.push({engine:'browser',round,report})
        next()
      }catch{fail()}
    }
    worker.postMessage({messageBytes:bytes,batches:9})
  }catch{fail()}
}
start.onclick=()=>{if(phase==='busy')return;wipe();phase='busy';busy(true);next()}
stop.onclick=()=>endEarly(t('Stopped. The partial run was discarded.','중지했습니다. 부분 결과는 폐기했습니다.'))
reset.onclick=()=>{wipe();status.textContent=t('Cleared from this page.','이 페이지의 결과를 지웠습니다.')}
input.onchange=async()=>{
  const f=input.files?.[0]
  if(!f||phase==='busy')return
  wipe()
  const turn=serial
  phase='busy';busy(true)
  status.textContent=t('Checking this file locally…','이 기기에서 파일 확인 중…')
  try{
    if(f.size>131072)throw Error('size')
    const data=JSON.parse(await f.text())
    if(turn!==serial)return
    render(data,'import')
  }catch{
    if(turn===serial)endEarly(t('Choose a complete nine-run ESC-R01-repeat JSON (up to 128 KiB). For one lab export use the single-file checker above.','9회 측정한 ESC-R01-repeat JSON(128 KiB 이하)을 선택하세요. 단일 실험 결과는 위의 개별 파일 확인을 이용하세요.'))
  }
}
$('reproSave').onclick=()=>{
  if(!complete)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(complete,null,2)],{type:'application/json'}))
  a.download='ESC-R01-'+complete.samples[0].engine+'-repeat.json'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('reproCopy').onclick=async()=>{
  if(!complete)return
  try{
    await navigator.clipboard.writeText(draft.textContent)
    $('reproCopied').textContent=t('Summary copied.','요약을 복사했습니다.')
  }catch{
    $('reproDetails').open=true
    const range=document.createRange();range.selectNodeContents(draft)
    const selected=getSelection();selected.removeAllRanges();selected.addRange(range)
    $('reproCopied').textContent=t('Select Copy on your device.','선택한 내용을 기기에서 복사하세요.')
  }
}
function transfer(){
  pending=false
  const u=new URL($('lang').href)
  if(complete){
    try{
      sessionStorage.setItem(storage,JSON.stringify({at:Date.now(),path:u.pathname,complete,source}))
      u.searchParams.set('repeat','1')
    }catch{
      if(!confirm(t('Tab storage is blocked. Changing language will clear your results. Continue?','브라우저 저장이 차단되어 전환하면 결과가 사라집니다. 계속할까요?')))return
    }
  }
  u.hash='reproduce'
  location.assign(u.href)
}
$('lang').addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||phase==='idle')return
  e.preventDefault()
  if(phase==='busy'){pending=true;$('reproQueue').textContent=t('Language will switch after the run.','측정이 끝나면 언어를 전환합니다.');return}
  transfer()
})
const u=new URL(location.href)
if(u.searchParams.has('repeat')){
  u.searchParams.delete('repeat');history.replaceState(null,'',u)
  try{
    const value=sessionStorage.getItem(storage)
    sessionStorage.removeItem(storage)
    if(value&&value.length<131072){
      const saved=JSON.parse(value)
      if(saved.path===u.pathname&&Math.abs(Date.now()-saved.at)<120000){
        render(saved.complete,'import')
        $('reproOrigin').textContent=t('Restored from this tab','이 탭에서 복원')
      }
    }
  }catch{wipe()}
}
window.addEventListener('pagehide',()=>{pending=false;if(phase==='busy')endEarly(t('Run interrupted. Please restart.','측정이 중단되었습니다. 다시 실행하세요.'))})
})()
