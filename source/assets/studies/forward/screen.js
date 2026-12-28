const kits={Rain:['Waterproof shell','Pack cover'],Sun:['Sun hat','Sunscreen'],Cold:['Thermal layer','Wool gloves']},packed=new Set(['Water bottle']),buttons=document.querySelectorAll('.copy button'),list=document.querySelector('#list');
let current
function count(){document.querySelector('output').textContent=list.querySelectorAll(':checked').length+' / 4'}
function show(button){
 current=button.textContent
 buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
 list.replaceChildren()
 for(const name of ['Water bottle','Trail shoes',...kits[current]]){
 const label=document.createElement('label'),input=document.createElement('input')
 input.type='checkbox';input.checked=packed.has(name)
 input.onchange=()=>{input.checked?packed.add(name):packed.delete(name);count()}
 label.append(input,name);list.append(label)
 }
 count()
}
buttons.forEach(b=>b.onclick=()=>show(b));show(buttons[0])
document.querySelector('#save').onclick=()=>{
 const a=document.createElement('a')
 a.href='data:text/plain;charset=utf-8,'+encodeURIComponent('Day hike / '+current+'\n'+[...list.children].map(l=>(l.firstChild.checked?'[x] ':'[ ] ')+l.textContent).join('\n'))
 a.download='trail-kit.txt';a.click()
}
