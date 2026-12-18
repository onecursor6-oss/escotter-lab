(()=>{
'use strict'
const $=s=>document.getElementById(s), t=(en,ko)=>document.documentElement.lang==='ko'?ko:en
const {compute,formats,sizes,checkRun}=window.escSizes
const groups=[...document.querySelectorAll('[data-chain]')], levels=[...document.querySelectorAll('[data-level]')]
const n=x=>x.toLocaleString('en-US'), b=x=>n(x)+' B'
const params=new URL(location.href).searchParams
let format=Object.hasOwn(formats,params.get('format'))?params.get('format'):'sol'
let level=Object.hasOwn(sizes,params.get('level'))?params.get('level'):'44'
let count=/^(?:[1-9]|1[0-6])$/.test(params.get('count'))?Number(params.get('count')):1
let current,link
const context={
  sol:t('One Ed25519 signature per signer. Message bytes and the signature count are excluded.','서명자마다 Ed25519 서명 하나를 가정합니다. 메시지와 서명 개수 필드는 제외합니다.'),
  eth:t('The 65-byte representation includes the parity byte. A serialized Ethereum transaction encodes its fields separately.','65 B 형식에는 패리티 1 B가 들어갑니다. 이더리움 거래를 직렬화할 때는 필드가 각각 인코딩됩니다.'),
  compact:t('ERC-2098 packs parity into the signature. Applications must support this format.','ERC-2098은 패리티를 서명 안에 담습니다. 이 형식을 지원하는 앱에서 쓸 수 있습니다.'),
  btc:t('One bare Schnorr signature. A Taproot key-path spend with the default hash type uses this length.','슈노르 서명 하나의 크기입니다. 기본 해시 유형의 탭루트 키 경로 지출에서 이 길이를 사용합니다.'),
  hash:t('For this Taproot example the non-default hash type adds one byte to the signature. Other witness fields are excluded.','이 탭루트 예시는 기본값과 다른 해시 유형을 1 B로 덧붙입니다. 나머지 증인 데이터는 제외합니다.')
}
function url(path){
  const u=new URL(path,location.origin)
  u.search=new URLSearchParams({format,level,count}).toString()
  return u
}
function chart(id,label,bytes,total){
  $(id+'Name').textContent=label
  $(id+'Bytes').textContent=b(bytes)
  $(id+'Bar').style.width=100*bytes/total+'%'
  const tick=$(id+'Ticks')
  tick.replaceChildren()
  for(let i=1;i<count;i++){
    const mark=document.createElement('i')
    mark.style.left=100*i/count+'%';tick.append(mark)
  }
}
function render(change=true){
  const f=formats[format], r=current=compute(format,level,count),v=r.bytes
  levels.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.level===level)))
  groups.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.chain===f.chain)))
  for(const opt of $('encoding').options)opt.hidden=opt.disabled=formats[opt.value].chain!==f.chain
  $('encoding').value=format
  $('encodingBlock').hidden=f.chain==='sol'
  $('encodingSource').href=f.ref
  $('encodingSource').textContent=f.label+' ↗'
  $('encodingNote').textContent=context[format]
  $('signers').value=count
  $('signerCount').textContent=count
  $('oneLess').disabled=count===1
  $('oneMore').disabled=count===16
  $('sizeExtra').textContent='+'+b(v.difference)
  $('sizeRatio').textContent=(v.postQuantum/v.original).toFixed(1)+'×'
  $('sizeFormula').textContent=count+' × ('+n(r.perSigner.postQuantum)+' − '+n(f.size)+') = '+b(v.difference)
  chart('old',f.label,v.original,v.both)
  chart('pq',r.postQuantum,v.postQuantum,v.both)
  chart('dual',t('Both per signer','두 서명 함께'),v.both,v.both)
  $('axisMax').textContent=b(v.both)
  $('sizeTake').textContent=t('Replacing '+count+' × '+f.size+' B with '+count+' × '+n(sizes[level])+' B adds '+b(v.difference)+' in signatures.','서명 '+count+'개를 각각 '+f.size+' B에서 '+n(sizes[level])+' B로 바꾸면 총 '+b(v.difference)+' 늘어납니다.')
  $('solLimit').hidden=f.chain!=='sol'
  $('guideBack').href=t('/','/ko')+'?network='+f.chain+'#chains'
  for(const [name,limit] of [['legacyBudget',1232],['v1Budget',4096]]){
    const difference=v.postQuantum-limit
    $(name).textContent=difference>0?t(b(difference)+' over',b(difference)+' 초과'):t(b(-difference)+' left',b(-difference)+' 남음')
    $(name).classList.toggle('over',difference>0)
  }
  link=url(location.pathname)
  if(change){link.hash=location.hash;history.replaceState(null,'',link)}
  $('lang').href=url($('lang').pathname).href+location.hash
  $('stateNotice').textContent=''
  $('sizeLinkText').hidden=true
}
groups.forEach(el=>el.onclick=()=>{if(el.dataset.chain!==formats[format].chain){format=el.dataset.chain;render()}})
levels.forEach(el=>el.onclick=()=>{level=el.dataset.level;render()})
$('signers').oninput=e=>{count=Number(e.target.value);render()}
$('oneLess').onclick=()=>{if(count>1){count--;render()}}
$('oneMore').onclick=()=>{if(count<16){count++;render()}}
$('encoding').onchange=e=>{format=e.target.value;render()}
$('clearSize').onclick=()=>{count=1;level='44';format='sol';render()}
$('sizeSave').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(current,null,2)+'\n'],{type:'application/json'}))
  a.download='ESC-R02-'+format+'-'+level+'-'+count+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('sizeShare').onclick=async()=>{
  const u=url(location.pathname).href
  try{await navigator.clipboard.writeText(u);$('stateNotice').textContent=t('Link copied.','링크를 복사했습니다.')}
  catch{const el=$('sizeLinkText');el.value=u;el.hidden=false;el.select();$('stateNotice').textContent=t('Select and copy this URL.','이 주소를 복사하세요.')}
}
$('lang').addEventListener('click',e=>{e.currentTarget.hash=location.hash})
render(false)
let worker,timer
const status=$('measureState'), button=$('checkLengths'),stop=$('stopLengths')
function finish(message){
  if(worker)worker.terminate()
  clearTimeout(timer);worker=null
  button.disabled=false;stop.hidden=true
  status.textContent=message
}
button.onclick=()=>{
  if(worker)return
  button.disabled=true;stop.hidden=false
  status.textContent=t('Generating temporary test keys…','임시 시험 키를 만드는 중…')
  const fail=()=>finish(t('Could not confirm all three lengths. Retry or run the lab kit.','세 길이를 모두 확인하지 못했습니다. 다시 실행하거나 개발 키트에서 확인하세요.'))
  try{
    const w=worker=new Worker('/signature-worker.js?v=4')
    w.onerror=w.onmessageerror=()=>{if(w===worker)fail()}
    w.onmessage=({data})=>{
      if(w!==worker)return
      if(data?.progress)return
      if(!checkRun(data?.report)||data.report.messageBytes!==32||data.report.batches!==3){fail();return}
      finish(t('Measured here. ','이 기기에서 확인했습니다. ')+data.report.results.map(a=>a.name+' '+b(a.signatureBytes)).join(' · '))
    }
    timer=setTimeout(()=>{if(w===worker)fail()},45000)
    w.postMessage({messageBytes:32,batches:3})
  }catch{fail()}
}
function stopWorker(){finish(t('Stopped. No measurements kept.','중단했습니다. 측정값은 저장되지 않습니다.'))}
stop.onclick=stopWorker
addEventListener('pagehide',()=>{if(worker)stopWorker()})
})()
