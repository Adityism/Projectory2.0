const slider=document.querySelector('input'),choices=document.querySelectorAll('.row button'),statusText=document.querySelector('[role=status]')
slider.oninput=()=>{slider.parentElement.style.setProperty('--split',slider.value+'%');document.querySelector('output').textContent=slider.value+'%'}
function reset(){statusText.textContent='Local review only'}
choices.forEach(b=>b.onclick=()=>{choices.forEach(x=>x.setAttribute('aria-pressed',x===b));reset()})
document.querySelector('textarea').oninput=reset
document.querySelector('.action').onclick=()=>{statusText.textContent='Reviewed locally · '+document.querySelector('[aria-pressed=true]').textContent+' — '+document.querySelector('textarea').value}
