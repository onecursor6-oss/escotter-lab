(()=>{
 const buttons=[...document.querySelectorAll('[data-filter]')],items=[...document.querySelectorAll('[data-topic]')]
 function setFilter(topic){
   for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.filter===topic))
   for(const el of items)el.hidden=topic!=='all'&&topic!==el.dataset.topic
   document.getElementById('visible-count').textContent=items.filter(e=>!e.hidden).length+' / '+items.length
 }
 buttons.forEach(b=>b.onclick=()=>setFilter(b.dataset.filter))
 const desired=new URLSearchParams(location.search).get('topic')
 if(buttons.some(b=>b.dataset.filter===desired))setFilter(desired)
 document.getElementById('lang').onclick=e=>{
    const u=new URL(e.currentTarget.href)
    u.searchParams.set('topic',buttons.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.filter||'all')
    u.hash=location.hash;e.currentTarget.href=u.href
 }
})()
