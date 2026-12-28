const data=[['MON','Instagram','A first look at the trail'],['WED','LinkedIn','How we built the kit'],['FRI','Threads','Opening weekend routes']]
const board=document.querySelector('.board'),all=document.querySelector('#all')
const approved=new Set([0])
function refresh(){
 board.querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',approved.has(i));b.textContent=approved.has(i)?'Approved ✓   ·   Undo':'Approve post'})
 document.querySelector('output').textContent=approved.size+' of 3 approved'
 all.textContent=approved.size===3?'Reset approvals':'Approve all'
}
data.forEach(([day,channel,copy],i)=>{
 const el=document.createElement('article')
 el.className='panel stack'
 el.innerHTML='<div class="row"><small>'+day+'</small>'+channel+'</div><img alt="" src="scene'+i+'.webp"><h2>'+copy+'</h2><select aria-label="'+channel+' time"><option>09:00 IST</option><option>14:00 IST</option><option>18:30 IST</option></select><button></button>'
 el.querySelector('button').onclick=()=>{approved.has(i)?approved.delete(i):approved.add(i);refresh()}
 el.querySelector('select').onchange=()=>{approved.delete(i);refresh()}
 board.append(el)
})
all.onclick=()=>{if(approved.size===3)approved.clear();else data.forEach((_,i)=>approved.add(i));refresh()}
refresh()
