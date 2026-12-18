(()=>{
  'use strict'
  const $=id=>document.getElementById(id),t=(en,ko)=>document.documentElement.lang==='ko'?ko:en
  const fields=['study10','claim10','limit10'].map($), source=$('source10')
  const notes=new Map()
  const options=Array.from(source.options)
  const has=id=>options.some(o=>o.value===id)
  let active
  function update(){
    const original=fields.map(e=>e.value)
    const answers=original.map(v=>v.trim().replace(/\s+/g,' '))
    const count=answers.reduce((n,v)=>n+(v?v.split(' ').length:0),0)
    if(original.some(v=>v.length))notes.set(active,original)
    else notes.delete(active)
    const r=source.selectedOptions[0].dataset
    $('text10').textContent=['ESC-02 · Evidence card',r.title,r.authors,r.date+' · '+r.edition,r.link,'',
      'Scope — '+answers[0],'Supported conclusion — '+answers[1],'Limitation — '+answers[2],'',
      'AI assistance [describe or write none]'].join('\n')
    $('copy10').disabled=count>=180||!answers.every(Boolean)
    $('clear10').disabled=!notes.has(active)
    $('noteLength').textContent=count+t(' / 179 words',' / 179 단어')+' · '+(count>=180?t('Shorten your note.','분량을 줄여 주세요.'):!answers.every(Boolean)?t('Complete all three fields.','세 항목을 모두 채우세요.'):t('Ready for your review.','검토 후 복사하세요.'))
    $('noteLength').classList.toggle('alert10',count>=180)
    $('feedback10').textContent=''
  }
  function load(id,remember=false){
    active=has(id)?id:'ai';source.value=active
    const r=source.selectedOptions[0].dataset
    const title=document.createElement('strong'),authors=document.createElement('p'),info=document.createElement('small')
    title.textContent=r.title;authors.textContent=r.authors;info.textContent=r.date+' · '+r.edition
    $('cite10').replaceChildren(title,authors,info)
    $('read10').href=r.link
    fields.forEach((e,i)=>e.value=notes.get(active)?.[i]||'')
    if(remember){
      const u=new URL(location.href)
      u.searchParams.set('paper',active);u.hash='card'
      history.replaceState(null,'',u)
    }
    const other=new URL($('lang').href)
    other.searchParams.set('paper',active)
    $('lang').href=other.href
    update()
  }
  fields.forEach(f=>f.addEventListener('input',update))
  source.onchange=()=>load(source.value,true)
  document.querySelectorAll('[data-paper]').forEach(a=>a.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault()
    load(a.dataset.paper,true)
    $('card').scrollIntoView({block:'start'})
    source.focus({preventScroll:true})
  })
  $('lang').addEventListener('click',e=>{
    if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&notes.size&&!confirm(t('Switching language clears your drafts. Copy them first if needed. Continue?','언어를 바꾸면 초안이 사라집니다. 필요하면 먼저 복사하세요. 계속할까요?')))e.preventDefault()
  })
  $('copy10').onclick=async()=>{
    if($('copy10').disabled)return
    try{await navigator.clipboard.writeText($('text10').textContent);$('feedback10').textContent=t('Copied. Review before posting.','복사했습니다. 게시 전에 검토하세요.')}
    catch{
      $('preview10').open=true
      const s=getSelection(),r=document.createRange()
      r.selectNodeContents($('text10'));s.removeAllRanges();s.addRange(r)
      $('feedback10').textContent=t('Use Copy on the selected text.','선택된 텍스트를 복사하세요.')
    }
  }
  $('clear10').onclick=()=>{
    if(!confirm(t('Clear the three answers for this source?','이 원문의 답변 세 개를 지울까요?')))return
    notes.delete(active);load(active);fields[0].focus()
  }
  load(new URL(location.href).searchParams.get('paper'))
})()
