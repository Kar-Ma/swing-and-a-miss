import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const mobile=process.argv.includes('mobile')
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:960,height:600}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.cb=f;window.t=100})
 await p.goto(new URL('../Swing and a Miss.html',import.meta.url).href)
 const advance=n=>p.evaluate(n=>{for(let i=0;i<n;i++)window.cb(window.t+=80)},n)
 const shot=name=>p.screenshot({path:'../../work/'+(mobile?'phone':'')+name+'.png'})
 await advance(1)
 for(let i=0;i<3;i++){
  await p.locator('#go').click({timeout:4000})
  await advance(33)
  const key=i<2?'ArrowLeft':'ArrowRight'
  await p.keyboard.down(key);await advance(i<2?11:12);await p.keyboard.up(key)
  await advance(i<2?46:45)
  for(let f=91;f<=137;f++){
   await advance(1)
   if(i!==1&&[96,99,101,103,105,107,110,114,118,122,126,129,132,136].includes(f))
    await shot((i?'wood':'edge')+f)
  }
  await advance(15)
  console.log(i,await p.locator('#result').textContent(),await p.locator('#numbers').textContent())
  if(i===0)assert.equal(await p.locator('#result').textContent(),'Fell short')
  if(i===2)assert.equal(await p.locator('#result').textContent(),'Bowled!')
 }
 await p.locator('#go').click()
 await advance(20)
 assert.equal(await p.locator('i.used').count(),0)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
