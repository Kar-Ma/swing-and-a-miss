import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:960,height:600}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto(new URL('../Motion study.html',import.meta.url).href)
assert.deepEqual(errors,[])
const snap=async (n,t)=>{
 await p.locator('#scrub').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},t)
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 await p.screenshot({path:'../../work/'+n+'.png'})
}
for(const mode of ['keeper','slip']){
 await p.locator('#'+mode).click()
 await snap(mode,110);await snap(mode+'Close',820)
 await p.mouse.move(380,280);await p.mouse.down();await p.mouse.move(218,280);await p.mouse.up()
 await snap(mode+'Profile',820)
}
await p.locator('#batter').click()
await snap('side',735)
await p.mouse.move(360,280);await p.mouse.down();await p.mouse.move(270,305);await p.mouse.up()
await snap('pickup',380)
await p.locator('#hand').click()
await snap('handA',210)
await snap('handB',410)
await snap('handC',620)
await snap('handD',777)
await p.locator('#rate').click()
assert.equal(await p.locator('#rate').textContent(),'1×')
await p.setViewportSize({width:390,height:844})
await snap('mobileHand',200)
await p.locator('#batter').click()
await snap('mobileStance',720)
assert.deepEqual(errors,[])
}finally{await browser.close()}
