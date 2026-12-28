(() => {
 const one=(s,root=document)=>root.querySelector(s),many=(s,root=document)=>Array.from(root.querySelectorAll(s))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function select(buttons,n){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
 const stage=one('.stage')
 if(stage){
  const scenes=many('.scene'),marks=many('.marks button'),flip=one('.flip')
  let current=0,origin
  function slide(i){
   current=(i+scenes.length)%scenes.length
   scenes.forEach((el,j)=>el.hidden=j!==current)
   select(marks,current)
   one('#now').textContent=one('h3',scenes[current]).textContent
  }
  flip.onclick=()=>{
   const ui=stage.classList.toggle('show-ui')
   flip.setAttribute('aria-pressed',ui)
   flip.textContent=ui?'Show photo':'Show interface'
  }
  many('[data-step]').forEach(b=>b.onclick=()=>slide(current+Number(b.dataset.step)))
  marks.forEach((b,i)=>b.onclick=()=>slide(i))
  one('.reel').onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
    const focused=e.target.closest('.scene')
    slide(current+(e.key==='ArrowRight'?1:-1))
    if(focused)scenes[current].focus()
    if(marks.includes(e.target))marks[current].focus()
   }
  }
  stage.addEventListener('touchstart',e=>{origin=e.touches[0]},{passive:true})
  stage.addEventListener('touchend',e=>{
   if(!origin)return
   const x=origin.clientX-e.changedTouches[0].clientX,y=origin.clientY-e.changedTouches[0].clientY
   if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y))slide(current+Math.sign(x))
   origin=null
  },{passive:true})
 }
 const tabs=many('.disciplines button')
 tabs.forEach((b,i)=>b.onclick=()=>{
  select(tabs,i);many('.discipline').forEach((p,j)=>p.hidden=i!==j)
 })
 const colours=[['#ff602a','#180f0a'],['#184636','#dafa77'],['#264ab9','#fff1c9']]
 const paints=many('.palette button')
 paints.forEach((b,i)=>b.onclick=()=>{
  select(paints,i)
  const style=one('.print').style
  style.setProperty('--cover',colours[i][0]);style.setProperty('--type',colours[i][1])
 })
 let quantity=1
 many('.quantity button').forEach((b,i)=>b.onclick=()=>{
  quantity=Math.max(0,Math.min(99,quantity+(i?1:-1)))
  one('.quantity output').textContent=quantity
  one('.basket [aria-live]').textContent=quantity===1?'1 item':quantity+' items'
 })
 const field=one('.search input')
 if(field)field.oninput=()=>one('.result strong').textContent=field.value.trim()||'Agra Diesel'
 const run=one('.workflow button')
 if(run)run.onclick=async()=>{
  run.disabled=true
  const steps=many('.flow p'),status=one('.workflow [role=status]')
  steps.forEach(p=>p.classList.remove('done'))
  for(const [i,step] of steps.entries()){
   await new Promise(resolve=>setTimeout(resolve,reduced.matches?0:480))
   step.classList.add('done')
   status.textContent=['Enquiry received','Sales notified','Reminder set for tomorrow'][i]
  }
  run.textContent='Run again ↗';run.disabled=false
 }
 const frame=one('.lab-frame iframe')
 if(frame){
  const parent=frame.parentElement,expand=one('[data-enlarge]')
  function fit(){
   const main=frame.contentDocument?.querySelector('main')
   if(!main)return
   main.style.minHeight='0'
   const section=main.querySelector('section')
   if(main.parentNode.classList.contains('forward'))section.style.minHeight='49vw'
   const resize=()=>{if(!document.fullscreenElement)frame.style.height=Math.ceil(main.getBoundingClientRect().height)+2+'px'}
   new ResizeObserver(resize).observe(main);resize()
  }
  frame.addEventListener('load',fit)
  if(frame.contentDocument?.readyState==='complete')fit()
  expand.onclick=async()=>{
   if(document.fullscreenElement)return document.exitFullscreen()
   try{await parent.requestFullscreen()}catch{window.open(frame.src,'_blank','noopener')}
  }
  document.addEventListener('fullscreenchange',()=>expand.textContent=document.fullscreenElement?'Close ×':'Expand ↗')
 }
 const law=one('.law')
 if(law){
  const sections=many('details',law),toggle=one('.disclose'),expanded=()=>sections.every(s=>s.open)
  toggle.onclick=()=>{const value=!expanded();sections.forEach(s=>s.open=value)}
  sections.forEach(s=>s.ontoggle=()=>toggle.textContent=expanded()?'Collapse all −':'Expand all +')
  one('.print-page').onclick=()=>window.print()
  let state
  window.addEventListener('beforeprint',()=>{state=sections.map(s=>s.open);sections.forEach(s=>s.open=true)})
  window.addEventListener('afterprint',()=>sections.forEach((s,i)=>s.open=state[i]))
 }
 if(!reduced.matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(!isIntersecting)return
   target.animate([{transform:'translateY(24px)',opacity:.5},{transform:'none',opacity:1}],{duration:600,easing:'cubic-bezier(.18,.65,.2,1)'})
   observer.unobserve(target)
  }))
  many('.chapter,.outro,.wide-photo').forEach(el=>observer.observe(el))
 }
})()
