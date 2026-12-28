const data=[
  ['Instagram','First look at our new over-ears. Which track would you play first?','09:00','Black headphones against yellow'],
  ['LinkedIn','Our desk setup for long edits. See how the studio team uses the new headphones.','14:00','Headphones beside a keyboard'],
  ['Threads','One more colour for launch day. Meet Sand, available from Friday.','18:30','Sand-coloured headphones']
]
const board=document.querySelector('.board'), all=document.querySelector('#all'), save=document.querySelector('#export')
const approved=new Set([0])
const now=new Date(Date.now()+330*60000)
const nextMonday=8-(now.getUTCDay()||7)
const posts=data.map(([channel,caption,time,alt],i)=>{
 const day=new Date(+now+(nextMonday+i*2)*86400000)
 const label=day.toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'})
 const tab=document.createElement('button')
 tab.textContent=label.split(' ')[0].replace(',','')
 tab.onclick=()=>show(i)
 document.querySelector('#days').append(tab)
 const el=document.createElement('article')
 el.className='panel stack'
 el.innerHTML='<div class="row"><small></small><b></b></div><img alt=""><textarea rows="3" maxlength="240" required></textarea><div class="actions"><input type="time" required><button></button></div>'
 el.querySelector('small').textContent=label
 el.querySelector('b').textContent=channel
 const image=el.querySelector('img')
 image.src='scene'+i+'.webp'+location.search
 image.alt=alt
 const text=el.querySelector('textarea'), field=el.querySelector('input'), button=el.querySelector('button')
 text.setAttribute('aria-label',channel+' caption')
 field.setAttribute('aria-label',channel+' posting time IST')
 text.value=caption
 field.value=time
 el.oninput=()=>{approved.delete(i);refresh()}
 button.onclick=()=>{approved.has(i)?approved.delete(i):approved.add(i);refresh()}
 board.append(el)
 return {el,field,text,button,tab,day,channel}
})
function show(index){
 posts.forEach(({el,tab},i)=>{
  el.classList.toggle('current',index===i)
  tab.setAttribute('aria-pressed',index===i)
 })
}
function valid(p){return p.text.value.trim() && p.field.validity.valid}
function refresh(){
 posts.forEach((p,i)=>{
   p.button.disabled=!valid(p)
   p.button.setAttribute('aria-pressed',approved.has(i))
   p.button.textContent=approved.has(i)?'Approved ✓ · Undo':'Approve post'
   p.tab.classList.toggle('ready',approved.has(i))
 })
 document.querySelector('output').textContent=approved.size+' of 3 approved'
 all.textContent=approved.size===3?'Reset approvals':'Approve all'
 all.disabled=!posts.every(valid)&&approved.size!==3
 save.disabled=!approved.size
}
all.onclick=()=>{if(approved.size===3)approved.clear();else posts.forEach((_,i)=>approved.add(i));refresh()}
save.onclick=()=>saveSchedule('chronex-launch',posts.filter((_,i)=>approved.has(i)).map(p=>({
 start:new Date(p.day.toISOString().slice(0,10)+'T'+p.field.value+':00+05:30'),
 title:p.channel+' post',notes:p.text.value.trim()
})))
show(0)
refresh()
