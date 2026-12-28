(() => {
 const one=(s,root=document)=>root.querySelector(s),many=(s,root=document)=>Array.from(root.querySelectorAll(s))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function select(buttons,n){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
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
 const frame=one('.lab-frame iframe')
 if(frame){
  const parent=frame.closest('.showcase')||frame.parentElement,expand=one('[data-enlarge]')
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
   try{await parent.requestFullscreen()}catch{window.open(one('iframe:not([hidden])',parent).src,'_blank','noopener')}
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
