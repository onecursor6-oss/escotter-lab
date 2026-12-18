(()=>{
'use strict'
const $=key=>document.getElementById(key), ko=document.documentElement.lang==='ko',t=(a,b)=>ko?b:a
const steps=[...document.querySelectorAll('.question')],result=$('result'),bar=document.querySelector('progress')
let points=0,cardFile=null,position=0,answers=[]
function show(index){
 position=index
 steps.forEach((step,i)=>step.hidden=i!==index)
 result.hidden=index<steps.length
 $('progress').hidden=!result.hidden
 if(result.hidden){
  $('current').textContent=String(index+1).padStart(2,'0')+' / 05'
  steps[index].querySelector('h2').focus()
 }else finish()
}
steps.forEach((step,i)=>{
 const answer=Number(step.dataset.answer),options=[...step.querySelectorAll('.option')]
 const feedback=step.querySelector('.feedback'),next=step.querySelector('.advance')
 options.forEach((button,j)=>button.onclick=()=>{
   if(!feedback.hidden||button.disabled)return
   answers[i]=j
   const ok=j===answer
   if(ok)points++
   bar.value=i+1
   for(const [k,option] of options.entries()){
    option.disabled=true
    if(k===answer)option.classList.add('correct')
    if(k===j&&!ok)option.classList.add('miss')
   }
   feedback.querySelector('strong').textContent=ok?t('Correct!','정답입니다!'):t('The answer is ','정답은 ')+String.fromCharCode(65+answer)+t('.','입니다.')
   feedback.hidden=false;next.hidden=false
 })
 next.onclick=()=>{if(!feedback.hidden)show(i+1)}
})
async function finish(){
 const title=points===5?t('Sharp-eyed otter','매의 눈 수달'):points>=3?t('Curious otter','호기심 수달'):t('Otter in training','연습 중인 수달')
 const label=title+' · '+points+' / 5'
 const canvas=result.querySelector('canvas'),p=canvas.getContext('2d')
 canvas.setAttribute('aria-label',label)
 result.querySelector('h2').textContent=label
 result.querySelector('h2').focus()
 $('tweet').href='https://twitter.com/intent/tweet?text='+encodeURIComponent(t('I got ','내 점수 ')+points+t('/5 on EscOtter’s AI & quantum research quiz. Can you spot the leap?','/5 · 퇴근수달의 AI와 양자 연구 퀴즈에 도전해 보세요.')+' '+location.origin+location.pathname)
 $('png').disabled=true
 p.fillStyle='#102339';p.fillRect(0,0,1200,630)
 p.fillStyle='#54f0c7';p.fillRect(0,0,1200,14)
 const text=(s,x,y,size,color,w=650)=>{p.font='bold '+size+'px Arial, sans-serif';p.fillStyle=color;p.fillText(s,x,y,w)}
 text('EscOtter   /   5:59 PM',70,103,36,'#67efce')
 text(title,70,230,68,'#fffaf0')
 text(points+' / 5',60,430,188,'#fffaf0')
 text(t('AI & QUANTUM RESEARCH QUIZ','AI와 양자 연구 퀴즈'),72,512,30,'#67efce')
 text(location.host,72,581,30,'#d4e1ec')
 const img=$('mascot')
 try{await img.decode();p.save();p.beginPath();p.arc(924,315,214,0,Math.PI*2);p.clip();p.drawImage(img,710,101,428,428);p.restore()}catch{text('ESC',776,360,112,'#ff5637')}
 canvas.toBlob(blob=>{
  if(!blob||result.hidden)return
  cardFile=new File([blob],'EscOtter-quiz.png',{type:'image/png'})
  $('png').disabled=false
  $('native').hidden=!(navigator.share&&navigator.canShare?.({files:[cardFile]}))
 },'image/png')
}
$('native').onclick=async()=>{
 if(!cardFile)return
 try{await navigator.share({files:[cardFile],title:'EscOtter',text:location.origin+location.pathname})}
 catch(err){if(err.name!=='AbortError')$('msg').textContent=t('Use Save PNG to share the file.','PNG를 저장해서 공유해 주세요.')}
}
$('png').onclick=()=>{
 if(!cardFile)return
 const a=document.createElement('a');a.href=URL.createObjectURL(cardFile);a.download=cardFile.name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),4000)
}
$('again').onclick=()=>{
 points=0;answers=[];bar.value=0;cardFile=null;$('native').hidden=true;$('msg').textContent=''
 for(const step of steps){
   for(const b of step.querySelectorAll('.option')){b.disabled=false;b.classList.remove('correct','miss')}
   step.querySelector('.advance').hidden=true;step.querySelector('.feedback').hidden=true
 }
 show(0)
}
// Keep the score in this tab only, across a single language change.
const quizKey='escotter.quiz.switch.v1'
$('lang').addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 try{
  const u=new URL(e.currentTarget.href)
  sessionStorage.setItem(quizKey,JSON.stringify({path:u.pathname,at:Date.now(),answers,position}))
  u.searchParams.set('resume','1')
  e.currentTarget.href=u.href
 }catch{}
})
const url=new URL(location.href)
if(url.searchParams.has('resume')){
 url.searchParams.delete('resume');history.replaceState(null,'',url)
 try{
  const raw=sessionStorage.getItem(quizKey)
  sessionStorage.removeItem(quizKey)
  if(raw&&raw.length<500){
   const q=JSON.parse(raw)
   if(q.path===url.pathname&&Math.abs(Date.now()-q.at)<120000&&Array.isArray(q.answers)&&q.answers.length<=steps.length&&q.answers.every(n=>[0,1,2].includes(n))&&Number.isInteger(q.position)&&q.position>=0&&[q.position,q.position+1].includes(q.answers.length)){
    q.answers.forEach((v,i)=>steps[i].querySelectorAll('.option')[v].click())
    show(q.position)
   }
  }
 }catch{}
}
})()
