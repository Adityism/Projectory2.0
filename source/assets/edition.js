(() => {
 const one=(s,root=document)=>root.querySelector(s),many=(s,root=document)=>Array.from(root.querySelectorAll(s))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function select(buttons,n){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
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
  many('.chapter:not(.service-track),.outro,.wide-photo').forEach(el=>observer.observe(el))
 }
})()
