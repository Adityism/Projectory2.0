const keyword=document.querySelector('#keyword'),message=document.querySelector('textarea'),comment=document.querySelector('#comment'),answer=document.querySelector('#outgoing')
function test(){
 document.querySelector('#incoming').textContent=comment.value||'No comment'
 const match=keyword.value.trim().toLowerCase()
 answer.textContent=match&&comment.value.toLowerCase().includes(match)&&message.value.trim()?message.value:'No match or empty rule. No reply.'
}
document.querySelector('button').onclick=test
document.addEventListener('input',()=>{answer.textContent='Test your changes to see the new reply.'})
test()
