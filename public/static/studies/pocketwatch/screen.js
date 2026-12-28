let start=0,elapsed=0,tick
const play=document.querySelector('.action'),log=document.querySelector('#log'),project=document.querySelector('select'),display=document.querySelector('output')
function render(){
 const seconds=Math.floor((elapsed+(start?Date.now()-start:0))/1000)
 display.textContent=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(x=>String(x).padStart(2,'0')).join(':')
 log.disabled=seconds===0
 project.disabled=Boolean(start||elapsed)
 play.textContent=start?'Pause':elapsed?'Resume':'Start timer'
}
play.onclick=()=>{
 if(start){elapsed+=Date.now()-start;start=0;clearInterval(tick)}
 else{start=Date.now();tick=setInterval(render,250)}
 render()
}
log.onclick=()=>{
 render()
 const row=document.createElement('div'),time=document.createElement('span')
 row.className='row line';time.textContent=display.textContent
 row.append(project.value+' · Focus session',time);document.querySelector('#history').prepend(row)
 clearInterval(tick);start=elapsed=0;render()
}
render()
