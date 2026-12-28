const [client,service,days,rate,tax]=document.querySelectorAll('input,select')
const fmt=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2})
function preview(){
 document.querySelector('#client').textContent=client.value
 document.querySelector('#service').textContent=service.value
 const valid=days.value&&rate.value&&days.validity.valid&&rate.validity.valid,net=Number(days.value)*Number(rate.value),gst=net*Number(tax.value)
 document.querySelector('#net').textContent=valid?fmt(net):'—'
 document.querySelector('#tax').textContent=valid?fmt(gst):'—'
 document.querySelector('output').textContent=valid?fmt(net+gst):'Check amounts'
 document.querySelector('button').disabled=!valid
}
document.addEventListener('input',preview)
document.querySelector('button').onclick=()=>window.print()
preview()
