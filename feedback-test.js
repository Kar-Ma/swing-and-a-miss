import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync,copyFileSync} from 'node:fs'
mkdirSync('hosted/dist/client/assets',{recursive:true})
mkdirSync('hosted/dist/server',{recursive:true})
copyFileSync('../Swing and a Miss.html','hosted/game.html')
execFileSync(process.execPath,['scripts/build.mjs'],{cwd:'hosted'})
const {default:worker}=await import('./hosted/dist/server/index.js')
const root='hosted/'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync(root+'drizzle/0001_feedback.sql','utf8'))
const env={DB:{prepare:q=>({bind:(...args)=>({run:()=>db.prepare(q).run(...args)})})}}
let url
const server=createServer(async(req,res)=>{
 if(req.url.startsWith('/assets/play-')){
  res.setHeader('content-type','text/javascript')
  res.end(readFileSync(root+'dist/client'+req.url));return
 }
 const chunks=[]
 for await(const c of req)chunks.push(c)
 const r=await worker.fetch(new Request(url+req.url,{headers:req.headers,method:req.method,body:chunks.length?Buffer.concat(chunks):undefined}),env)
 res.writeHead(r.status,Object.fromEntries(r.headers))
 res.end(await r.text())
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
url='http://127.0.0.1:'+server.address().port
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const mobile of [true,false]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:960,height:600},hasTouch:mobile})
 p.on('pageerror',console.error)
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.cb=f;window.t=100})
 await p.goto(url)
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)window.cb(window.t+=80)},n)
 await step(1)
 const balls=mobile?3:6
 for(let i=1;i<=balls;i++){
  await p.click('#go')
  if(mobile){
   await step(34)
   const k=i===3?'ArrowDown':'ArrowUp'
   await p.keyboard.down(k);await step(24);await p.keyboard.up(k);await step(98)
  }else await step(146)
  assert.equal(await p.isVisible('#comment'),i===balls)
 }
 await p.screenshot({path:'../../work/end-feedback'+mobile+'.png'})
 await p.click('#comment')
 await p.screenshot({path:'../../work/form'+mobile+'.png'})
 await p.click('#send')
 assert.match(await p.textContent('#notice'),/Choose/)
 if(mobile)await p.getByText('Maybe',{exact:true}).click()
 else {await p.focus('#thoughts');await p.keyboard.type('It was fun!');await p.keyboard.press('Enter')}
 await p.click('#send')
 await p.waitForSelector('#comment:disabled',{timeout:3000})
 await p.close()
 }
 const rows=db.prepare('select * from feedback').all()
 assert.equal(rows.length,2)
 assert.equal(rows[0].play_again,'Maybe')
 assert.equal(rows[1].comment,'It was fun!')
 const api=url+'/api/feedback'
 assert.equal((await fetch(api)).status,405)
 const post=(id,comment)=>fetch(api,{method:'POST',headers:{origin:url,'content-type':'application/json'},body:JSON.stringify({id,again:'',comment})})
 assert.equal((await post(rows[0].submission_id,'Duplicate')).status,200)
 assert.equal((await post(crypto.randomUUID(),'  ')).status,400)
 assert.equal(db.prepare('select count(*) n from feedback').get().n,2)
 console.log('Both feedback paths passed')
}finally{await browser.close();server.close()}
