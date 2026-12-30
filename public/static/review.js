(() => {
 const one=s=>document.querySelector(s)
 const bind=(selector,fn)=>{
   const buttons=[...document.querySelectorAll(selector)]
   buttons.forEach((btn,i)=>btn.onclick=()=>{
     buttons.forEach(other=>other.setAttribute('aria-pressed',btn===other))
     fn(btn,i)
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
         app.src='/static/studies/'+slug+'/index.html'+document.body.dataset.revision
         box.replaceChildren(app)
       }else{
         const shot=card.querySelector('img').cloneNode()
         shot.loading='eager'
         shot.src=shot.dataset.full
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

;(() => {
 const root=document.querySelector('.showcase')
 const many=(s,el=document)=>Array.from(el.querySelectorAll(s))
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const select=(buttons,i)=>buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
 const frames=many('.lab-frame iframe')
 const expand=document.querySelector('[data-enlarge]')
 const resize=frame=>{
   const main=frame.contentDocument?.querySelector('main')
   if(main && !frame.hidden && main.offsetHeight)frame.style.height=Math.ceil(main.getBoundingClientRect().height)+'px'
 }
 function attach(frame){
   const doc=frame.contentDocument
   const main=doc?.querySelector('main')
   if(!main || main.dataset.attached)return
   main.dataset.attached='true'
   main.style.minHeight='0'
   if(doc.body.classList.contains('forward'))main.querySelector('section').style.minHeight='49vw'
   if(root){
     doc.body.classList.add('featured')
     gestures(doc)
   }
   new ResizeObserver(()=>resize(frame)).observe(main)
   resize(frame)
 }
 frames.forEach(frame=>{
   frame.addEventListener('load',()=>attach(frame))
   if(frame.contentDocument?.readyState==='complete')attach(frame)
 })
 if(expand){
   const parent=root||frames[0].parentElement
   expand.onclick=async()=>{
     if(document.fullscreenElement)return document.exitFullscreen()
     try{await parent.requestFullscreen()}
     catch{window.open(frames.find(f=>!f.hidden).src,'_blank','noopener')}
   }
   document.addEventListener('fullscreenchange',()=>{
     expand.textContent=document.fullscreenElement?'Close ×':'Expand'
     frames.forEach(resize)
   })
 }
 let current=0
 function move(target){
   const direction=target>current?1:-1
   const i=(target+frames.length)%frames.length
   if(i===current)return
   current=i
   const frame=frames[i], {app,brand,label,src}=frame.dataset
   root.querySelector('.show-window').dataset.current=app
   root.querySelector('.slide-info b').textContent=brand
   root.querySelector('.slide-info span').textContent=label
   root.querySelector('.position').textContent='0'+(i+1)+' / 03'
   const link=root.querySelector('.caption a')
   link.href='/work/'+app+'/'
   link.firstChild.textContent='Explore '+brand+' '
   select(many('.marks button',root),i)
   frames.forEach((item,j)=>item.hidden=j!==i)
   if(!frame.hasAttribute('src'))frame.src=src
   resize(frame)
   if(!motion.matches)frame.animate([{transform:'translateX('+direction*6+'%)',opacity:.25},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.18,.67,.2,1)'})
 }
 function gestures(el){
   const interactive=e=>e.target.closest?.('input,textarea,select,[contenteditable],.compare')
   el.addEventListener('keydown',e=>{
     if(interactive(e)||e.metaKey||e.ctrlKey||e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
     e.preventDefault()
     move(current+(e.key==='ArrowRight'?1:-1))
     if(el!==root||e.target.closest('.marks'))root.querySelector('.marks [aria-pressed=true]').focus({preventScroll:true})
   })
   let origin
   el.addEventListener('touchstart',e=>origin=!interactive(e)&&e.touches.length===1?e.touches[0]:null,{passive:true})
   el.addEventListener('touchend',e=>{
     if(!origin)return
     const dx=origin.clientX-e.changedTouches[0].clientX,dy=origin.clientY-e.changedTouches[0].clientY
     if(Math.abs(dx)>60&&Math.abs(dx)>1.6*Math.abs(dy))move(current+Math.sign(dx))
     origin=null
   },{passive:true})
 }
 if(root){
   gestures(root)
   many('[data-step]',root).forEach(btn=>btn.onclick=()=>move(current+Number(btn.dataset.step)))
   many('.marks button',root).forEach((btn,i)=>btn.onclick=()=>move(i))
 }
 const flip=document.querySelector('.flip')
 if(flip)flip.onclick=()=>{
   const open=flip.closest('.stage').classList.toggle('show-ui')
   flip.textContent=open?'Show photo':'Show interface'
   flip.setAttribute('aria-pressed',open)
 }

 const tabs=many('.disciplines button'), panels=many('.discipline')
 if(!tabs.length)return
 const track=document.querySelector('.service-track')
 const pin=track?.querySelector('.service-pin')
 let active=0, step=0, inset=0, queued=false
 function display(i){
   if(active===i)return
   const old=active
   active=i
   select(tabs,i)
   panels.forEach((panel,j)=>panel.hidden=i!==j)
   if(!motion.matches)panels[i].animate([
     {opacity:.1,transform:'translateX('+Math.sign(i-old)*8+'%)'},
     {opacity:1,transform:'none'}
   ],{duration:400,easing:'cubic-bezier(.17,.7,.25,1)'})
 }
 function sync(){
   queued=false
   if(!step)return
   const offset=inset-track.getBoundingClientRect().top
   const index=Math.max(0,Math.min(tabs.length-1,Math.floor(offset/step+.18)))
   display(index)
 }
 function layout(){
   // One native scroll interval per example. The final panel exits in document flow.
   // A phone keyboard can shrink the viewport mid-edit. Keep the current scroll mapping.
   if(step && track.contains(document.activeElement) && document.activeElement.matches('input,textarea,select'))return
   track.classList.toggle('sequence',!motion.matches && innerHeight>=480)
   inset=parseFloat(getComputedStyle(pin).top)||0
   step=track.classList.contains('sequence')?parseFloat(getComputedStyle(track,'::after').height)/(tabs.length-1):0
   sync()
 }
 tabs.forEach((btn,i)=>btn.onclick=()=>{
   if(step){
     const delta=track.getBoundingClientRect().top-inset+(i+.06)*step
     window.scrollBy({top:delta,behavior:'instant'})
   }
   display(i)
 })
 if(track){
   layout()
   window.addEventListener('resize',layout)
   window.addEventListener('pageshow',layout)
   motion.addEventListener('change',layout)
   window.addEventListener('scroll',()=>{
     if(!queued){queued=true;requestAnimationFrame(sync)}
   },{passive:true})
 }
})()
