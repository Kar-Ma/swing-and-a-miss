import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const html=readFileSync(process.argv[2]||'../Swing and a Miss.html')
const server=createServer((req,res)=>{
 if(req.url!=='/'){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
 res.end(html)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 const url='http://127.0.0.1:'+server.address().port+'/'
 const failures=[]
 page.on('pageerror',e=>failures.push(e.message))
 await page.route('**/*',r=>{
  if(r.request().url()===url)return r.continue()
  failures.push(r.request().url().slice(0,100))
  return r.abort()
 })
 await page.addInitScript(()=>{window.requestAnimationFrame=f=>window.cb=f;window.t=100})
 await page.goto(url)
 const step=n=>page.evaluate(n=>{for(let i=0;i<n;i++)window.cb(window.t+=80)},n)
 for(const [width,height] of [[320,568],[844,390],[1440,900]]){
  await page.setViewportSize({width,height})
  await page.evaluate(()=>window.dispatchEvent(new Event("resize")))
  await step(2)
  assert(!await page.locator('#boot').count())
  await page.screenshot({path:'../../work/release'+width+'.png'})
  await page.locator('#go').click()
  await step(146)
  assert.equal(await page.locator('#result').textContent(),'Defended')
  await page.screenshot({path:'../../work/result'+width+'.png'})
  await page.reload()
 }
 assert.deepEqual(failures,[])
 console.log('Standalone HTTP smoke test passed')
}finally{await browser.close();server.close()}
