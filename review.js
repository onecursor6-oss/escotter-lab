(()=>{
'use strict'
const $=id=>document.getElementById(id),ko=document.documentElement.lang==='ko'
const t=(a,b)=>ko?b:a
const panes=[...document.querySelectorAll('[data-pane]')]
const pick=[...document.querySelectorAll('[data-engine]')]
const messages=[...document.querySelectorAll('[data-payload]')]
let engine='chrome',bytes=128,local=null
function choose(){
 document.querySelectorAll('.mine').forEach(el=>el.remove())
 $('clearFile').hidden=!local
 if(local?.messageBytes===bytes){
  const cells=document.querySelectorAll('[data-pane="'+engine+'-'+bytes+'"] .rresult>div')
  const values=local.results.flatMap(r=>[r.signMs.median,r.verifyMs.median])
  cells.forEach((cell,i)=>{
   const el=document.createElement('small')
   el.className='mine'
   el.textContent=t('Yours ','내 값 ')+values[i].toFixed(3)
   cell.append(el)
  })
 }
 for(const el of panes)el.hidden=el.dataset.pane!==engine+'-'+bytes
 for(const el of pick)el.setAttribute('aria-pressed',el.dataset.engine===engine)
 for(const el of messages)el.setAttribute('aria-pressed',Number(el.dataset.payload)===bytes)
 $('runAgain').href=(ko?'/benchmark-ko':'/benchmark')+'?bytes='+bytes+'&batches=9#instrument'
 $('chartNote').textContent=(engine==='chrome'?'Chrome':'Node.js')+' · '+bytes+' B · '+t('Three runs','3회 측정')
}
for(const el of pick)el.onclick=()=>{engine=el.dataset.engine;choose()}
for(const el of messages)el.onclick=()=>{bytes=Number(el.dataset.payload);choose()}
const q=new URLSearchParams(location.search)
if(q.get('runtime')==='node')engine='node'
if([32,128,1024].includes(+q.get('bytes')))bytes=+q.get('bytes')
choose()
$('lang').addEventListener('click',e=>{let u=new URL(e.currentTarget.href);u.searchParams.set('runtime',engine);u.searchParams.set('bytes',bytes);e.currentTarget.href=u.href})
const out=$('fileStatus'),input=$('compareFile')
const refs=[['Ed25519',32,64],['ML-DSA-44',1312,2420],['ML-DSA-65',1952,3309]]
function unpack(r){
 if(r.schema!=='escotter-benchmark/1'||r.batches!==9||r.batchSize!==4||r.operationsPerPhase!==36||![32,128,1024].includes(r.messageBytes)||r.results.length!==3||r.versions['@noble/curves']!=='2.5.0'||r.versions['@noble/post-quantum']!=='0.8.0')throw Error()
 const lines=[]
 for(const [i,x] of r.results.entries()){
  const ref=refs[i]
  if(x.name!==ref[0]||x.publicKeyBytes!==ref[1]||x.signatureBytes!==ref[2]||x.allValid!==true||x.alteredMessageRejected!==true)throw Error()
  const times=[x.signMs,x.verifyMs].map(z=>{
   if(!Array.isArray(z.batchMeans)||z.batchMeans.length!==9||z.batchMeans.some(n=>!Number.isFinite(n)||n<0||n>90000)||z.median!==[...z.batchMeans].sort((a,b)=>a-b)[4])throw Error()
   return z.median.toFixed(3)
  })
  lines.push(ref[0]+'   '+times.join(' / ')+' ms')
 }
 return lines.join('\n')
}
let turn=0
$('clearFile').onclick=()=>{turn++;local=null;choose();out.textContent=''}
input.onchange=async()=>{
 const request=++turn
 const file=input.files[0]
 if(!file)return
 try{
  if(file.size>32768)throw Error()
  const r=JSON.parse(await file.text())
  if(request!==turn)return
  const lines=unpack(r)
  local=r
  bytes=r.messageBytes;choose()
  out.textContent=t('Same test format and checks. Local signing / verification times','설정과 검사 결과가 일치합니다. 내 서명 / 검증 시간')+' · '+bytes+' B\n'+lines+'\n'+t('The file is self-reported and does not prove a run.','이 파일만으로 실제 실행을 증명할 수 없습니다.')
 }catch{if(request!==turn)return;local=null;choose();out.textContent=t('The file does not match this protocol. Export a complete nine-batch result with the current lab.','현재 실험실에서 9묶음으로 측정한 정상 JSON 파일을 선택하세요.')}
 input.value=''
}
})()
