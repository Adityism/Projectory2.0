const {chromium}=require('playwright'),assert=require('node:assert/strict')
const root=process.env.CHECK_URL || 'http://127.0.0.1:4120'
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 for(const [width,height] of [[1440,900],[390,844],[768,900],[320,600],[900,675]]){
  const p=await b.newPage({viewport:{width,height},reducedMotion:'no-preference',ignoreHTTPSErrors:true})
  const errors=[]
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(root+'/')
  const frame=p.frameLocator('[data-app=chronex]')
  await frame.locator('.panel img').first().waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+width+'.png'})}
  const scroll=async y=>{
    await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y)
    await p.waitForTimeout(135)
  }
  await p.waitForTimeout(500)
  await shot('top')
  const bar=await p.locator('.show-window').boundingBox()
  await scroll(bar.y-16)
  await shot('slide')
  await frame.locator('textarea').first().fill('Keep this caption')
  await p.click('[data-step="1"]')
  await p.frameLocator('[data-app=freeframe]').locator('.compare').waitFor()
  await p.keyboard.press('ArrowRight')
  await p.frameLocator('[data-app=tallyo]').locator('output').waitFor()
  await p.click('[data-step="1"]')
  assert.equal(await frame.locator('textarea').first().inputValue(),'Keep this caption')
  await p.click('[data-step="-1"]')
  assert.equal(await p.locator('.showcase iframe:visible').getAttribute('data-app'),'tallyo')
  await p.click('.marks button:first-child')
  await p.waitForTimeout(450)
  const [start,step]=await p.evaluate(()=>{
   const t=document.querySelector('.service-track')
   return [t.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(t.firstElementChild).top),parseFloat(getComputedStyle(t,'::after').height)/3]
  })
  for(const i of [0,1,2,3,2,1,0]){
   await scroll(start+(i+.15)*step)
   assert.equal(await p.locator('.discipline:visible').getAttribute('id'),'discipline-'+(i+1),'scroll '+width+' '+i)
   if(process.env.SHOTS){
     await p.waitForTimeout(340)
     await shot('service'+i+'-')
   }
   assert.equal(await p.evaluate(()=>document.body.scrollWidth-innerWidth),0)
  }
  await p.click('.disciplines button:last-child')
  await p.fill('.router input','Campaign review')
  assert.match(await p.inputValue('.router textarea'),/Campaign review/)
  await p.click('.flip')
  assert.equal(await p.locator('.flip').getAttribute('aria-pressed'),'true')
  assert.equal(await p.locator('.moregrid a').count(),3)
  assert.deepEqual(errors,[])
  console.log('Passed',width)
  await p.close()
 }
 }finally{await b.close()}
})()
