import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:960,height:600}})
const errors=[]
p.on("console",m=>{if(m.type()==="error"||m.text().includes("INVALID_OPERATION"))errors.push(m.text().slice(0,300))})
p.on('pageerror',e=>errors.push(e.message))
await p.goto(new URL('../Motion study.html',import.meta.url).href)
assert.deepEqual(errors,[])
const snap=async (n,t)=>{
 await p.locator('#scrub').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},t)
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 if(n.startsWith('leather')||n==='mobileBall'){
  const png=await p.locator('canvas').screenshot()
  const fraction=await p.evaluate(async data=>{
   const image=new Image()
   image.src='data:image/png;base64,'+data
   await image.decode()
   const c=document.createElement('canvas').getContext('2d')
   c.drawImage(image,0,0,100,100)
   const pixels=c.getImageData(0,0,100,100).data
   let count=0
   for(let i=0;i<pixels.length;i+=4)if(pixels[i]>60&&pixels[i]>pixels[i+1]*1.6)count++
   return count/10000
  },png.toString('base64'))
  assert(fraction>.08,'Leather missing from '+n)
 }
 await p.screenshot({path:'../../work/'+n+'.png'})
}
await p.locator('#ball').click()
await snap('leather',0);await snap('leatherSide',180)
await p.locator('#bat').click()
await snap('newBat',0);await snap('angledBat',85)
assert.equal(await p.locator('#phase').textContent(),'XI Pro')
await p.locator('#wicket').click()
await snap('wicket',0);await snap('bails',500)
for(const name of ['bowled','edge','played']){
 await p.locator('#'+name).click()
 await snap(name+'Early',70);await snap(name+'Mid',230);await snap(name+'End',935)
 assert.equal(await p.locator('#'+name).getAttribute('aria-pressed'),'true')
}
await p.locator('#still').click()
await snap('restored',0)
for(const mode of ['keeper','slip']){
 await p.locator('#'+mode).click()
 await p.locator('#hands').click()
 for(const f of [110,820,980])await snap(mode+'Hands'+f,f)
 await p.mouse.move(380,280);await p.mouse.down();await p.mouse.move(253,248);await p.mouse.up()
 await snap(mode+'HandsSide',820)
 await p.mouse.move(253,248);await p.mouse.down();await p.mouse.move(380,280);await p.mouse.up()
 await p.locator('#hands').click()
 await snap(mode,110);await snap(mode+'Close',820)
 await p.mouse.move(380,280);await p.mouse.down();await p.mouse.move(218,280);await p.mouse.up()
 await snap(mode+'Profile',820)
 await p.locator('#low').click()
 await snap(mode+'LowProfile',820)
 await p.mouse.move(218,280);await p.mouse.down();await p.mouse.move(380,280);await p.mouse.up()
 await snap(mode+'Low',820)
 await snap(mode+'HeldLow',980)
 assert.equal(await p.locator('#phase').textContent(),'Held')
 await p.locator('#dive').click()
 for(const t of [340,490,580,640,700,780,960])await snap(mode+'Dive'+t,t)
 await p.locator('#hands').click()
 await snap(mode+'DiveHands',700)
 await snap(mode+'LandHands',960)
 await p.locator('#hands').click()
 await p.locator('#waist').click()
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
await p.locator('#ball').click();await snap('mobileBall',0)
await p.locator('#bat').click();await snap('mobileBat',0)
assert.ok(await p.locator('header nav').evaluate(n=>n.getBoundingClientRect().right<=innerWidth))
await p.locator('#batter').click()
await snap('mobileStance',720)
for(const mode of ['keeper','slip']){
 await p.goto(new URL('../Motion study.html#'+mode+'-hands',import.meta.url).href)
 await p.waitForSelector('#hands[aria-pressed=true]')
 await snap(mode+'MobileHands',820)
 assert.equal(await p.locator('#play').textContent(),'Play')
}
await p.setViewportSize({width:320,height:590})
await p.goto(new URL('../Motion study.html#bat',import.meta.url).href)
await snap('narrowBat',0)
assert.equal(await p.locator('#bat').getAttribute('aria-pressed'),'true')
assert.ok(await p.locator('header nav').evaluate(n=>n.getBoundingClientRect().right<=innerWidth))
assert.deepEqual(errors,[])
}finally{await browser.close()}
