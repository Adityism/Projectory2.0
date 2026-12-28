(() => {
 const one=s=>document.querySelector(s)
 const bind=(selector,fn)=>{
   const buttons=[...document.querySelectorAll(selector)]
   buttons.forEach((btn,i)=>btn.onclick=()=>{
     buttons.forEach(other=>other.setAttribute('aria-pressed',btn===other))
     fn(btn,i)
   })
 }
 bind('.screen-select button',(_,i)=>{
   document.querySelectorAll('.web-screens img').forEach((img,n)=>img.hidden=i!==n)
 })
 const frame=one('.showcase iframe')
 if(frame){
   const link=one('.caption a')
   const titles=['Chronex','FreeFrame','Tallyo']
   const frames=[frame]
   bind('.switcher button',(btn,i)=>{
     const slug=btn.dataset.app
     const parent=frame.parentNode
     if(!frames[i]){
       const next=document.createElement('iframe')
       next.title='Interactive '+titles[i]+' feature'
       next.src='/static/studies/'+slug+'/index.html'
       next.onload=()=>{
         const main=next.contentDocument.querySelector('main')
         main.style.minHeight='0'
         new ResizeObserver(()=>{
           if(!document.fullscreenElement&&main.offsetHeight)next.style.height=main.offsetHeight+2+'px'
         }).observe(main)
       }
       frames[i]=next
       parent.append(next)
     }
     frames.forEach((f,n)=>f.hidden=n!==i)
     link.href='/work/'+slug+'/'
     link.firstChild.textContent='Explore '+titles[i]+' '
   })
 }
 bind('.layouts button',(_,i)=>one('.portfolio').classList.toggle('compact',i===1))
 const peek=one('.peek')
 if(peek){
   const destination=peek.querySelector('a'), box=peek.querySelector('.preview-content')
   peek.querySelector('button').onclick=()=>peek.close()
   peek.onclose=()=>box.replaceChildren()
   document.querySelectorAll('.portfolio .folio').forEach(card=>{
     const title=card.querySelector('h3').textContent
     const open=document.createElement('button')
     open.className='quick'
     open.textContent=card.dataset.study?'Try it ↗':'Preview ↗'
     open.setAttribute('aria-label','Preview '+title)
     open.setAttribute('aria-haspopup','dialog')
     const wrap=document.createElement('div')
     wrap.className='work-item'
     card.replaceWith(wrap)
     wrap.append(card,open)
     open.onclick=()=>{
       destination.href=card.href
       destination.firstChild.textContent='Explore '+title+' '
       const slug=card.dataset.study
       if(slug){
         const app=document.createElement('iframe')
         app.title='Try '+title
         app.src='/static/studies/'+slug+'/index.html'
         box.replaceChildren(app)
       }else{
         const shot=card.querySelector('img').cloneNode()
         shot.loading='eager'
         box.replaceChildren(shot)
       }
       peek.showModal()
     }
   })
 }
 const router=one('.router')
 if(router){
   const [request,delay]=router.querySelectorAll('select')
   const name=router.querySelector('input'), draft=router.querySelector('textarea')
   const copy=router.querySelector('[data-copy]'), save=router.querySelector('[data-event]')
   const routing=[
     ['Commerce','Which platform runs your shop, and roughly how many products will move across?'],
     ['Search','Which website and locations should we review? Please include one search you want to appear for.'],
     ['Social','Which channels do you use, and who approves each post before it goes live?'],
     ['Automation','Where do leads arrive today, and who takes ownership after the first reply?']
   ]
   function update(){
     const [team,question]=routing[request.selectedIndex]
     const job=name.value.trim()||request.value
     const date=new Date()
     date.setHours(10,0,0,0)
     for(let left=Number(delay.value);left>0;){
       date.setDate(date.getDate()+1)
       if(date.getDay()%6)left--
     }
     const due=date.toLocaleString('en-GB',{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
     router.querySelector('strong').textContent=team+' team'
     router.querySelector('time').textContent=due
     draft.value='Thanks for getting in touch about '+job+'. '+question+' We’ll follow up on '+due.split(',').slice(0,2).join(',')+'.'
     copy.textContent='Copy reply'
     save.onclick=()=>saveSchedule('follow-up',[{title:team+' follow-up · '+job,start:date,notes:request.value+'\n'+draft.value}])
   }
   copy.onclick=async()=>{
     try{await navigator.clipboard.writeText(draft.value);copy.textContent='Copied ✓'}
     catch{draft.select();copy.textContent='Select and copy'}
   }
   draft.oninput=()=>copy.textContent='Copy reply'
   name.oninput=request.onchange=delay.onchange=update
   update()
 }
})()
