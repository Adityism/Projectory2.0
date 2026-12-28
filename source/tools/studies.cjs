const {chromium}=require("playwright"),assert=require('assert');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
try{
for(let w of [1500,375,320,768]){const p=await b.newPage({viewport:{width:w,height:Math.round(w*.60)}});p.setDefaultTimeout(12000)
p.on('pageerror',e=>{throw e})
for(const slug of ['forward','freeframe','chronex','instaauto','tallyo','pocketwatch']){
await p.goto((process.argv[2]||'http://127.0.0.1:4117/static')+'/studies/'+slug+'/index.html')
await p.evaluate(()=>document.fonts.ready)
let ow=await p.evaluate(()=>document.body.scrollWidth-window.innerWidth);assert.equal(ow,0,slug+' at '+w)
if(w===1500 && process.argv[3])await p.screenshot({path:process.argv[3]+'/'+slug+'.png',fullPage:true})
if(slug==='forward'){await p.getByText('Sun',{exact:true}).click();await p.getByText('Sun hat').waitFor()}
if(slug==='freeframe'){await p.locator('input').fill('68');await p.locator('.action').click();await p.getByText(/Reviewed locally/).waitFor()}
if(slug==='tallyo'){await p.locator('input').nth(2).fill('3');assert((await p.locator('output').innerText()).includes('28,320'))}
if(slug==='instaauto'){await p.fill('#comment','hi');await p.locator('button').click();await p.getByText(/No match/).waitFor()}
if(slug==='chronex'){await p.click('#all');await p.getByText('3 of 3 approved').waitFor()}
if(slug==='pocketwatch'){await p.click('.action');await p.click('#log');assert.equal(await p.locator('#history>div').count(),3)}
}console.log('passed',w);await p.close()}
}finally{await b.close()}
})()
