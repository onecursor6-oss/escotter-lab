(()=>{
 const buttons=[...document.querySelectorAll('[data-filter]')],items=[...document.querySelectorAll('[data-topic]')]
 function setFilter(topic){
   for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.filter===topic))
   for(const el of items)el.hidden=topic!=='all'&&topic!==el.dataset.topic
   document.getElementById('visible-count').textContent=items.filter(e=>!e.hidden).length+' / '+items.length
 }
 buttons.forEach(b=>b.onclick=()=>setFilter(b.dataset.filter))
 document.getElementById('lang').onclick=e=>{e.currentTarget.hash=location.hash}
})()
