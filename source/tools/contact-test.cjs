const {chromium}=require("playwright");
const assert=require("node:assert/strict");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME || "/usr/bin/chromium",args:["--no-sandbox"]});
 try{
 const p=await b.newPage({viewport:{width:390,height:800}});
 p.setDefaultTimeout(5500);
 let calls=0;
 await p.route("**/f/mvgrddpr",async route=>{
   const request=route.request();
   if (request.method()==="OPTIONS") return route.fulfill({status:204,headers:{"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"POST"}});
   const body=request.postDataBuffer().toString();
   assert(body.includes("Example Test") && body.includes("name=\"message\"") && body.includes("QA contact test"));
   calls++;
   return route.fulfill({status:calls===1?422:200,headers:{"Access-Control-Allow-Origin":"*"},json:calls===1?{errors:[{}]}:{ok:true}});
 });
 await p.goto("http://127.0.0.1:4117/contact/#meeting");
 assert(await p.locator("#meeting").evaluate(d=>d.open));
 await p.fill("#id_name","Example Test");
 await p.fill("#id_email","test@example.org");
 await p.fill("#id_brief","QA contact test");
 await p.check("#id_consent");
 await p.click("#enquiry button");
 await p.waitForSelector("#delivery a");
 assert.equal(await p.inputValue("#id_brief"),"QA contact test");
 await p.click("#enquiry button");
 await p.waitForSelector("#delivery:text('Thank you')");
 assert.equal(calls,2);
 console.log("Both intercepted form responses passed");
 }finally{await b.close()}
})()
