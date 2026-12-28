import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:960,height:600}})
const errors=[]

p.on('pageerror',e=>errors.push(e.message))
await p.goto(new URL('../Motion study.html',import.meta.url).href)
const snap=async (n,t)=>{
 await p.locator('#scrub').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},t)
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 await p.screenshot({path:'../../work/'+n+'.png'})
}
await p.locator('#bowler').click()
for(const x of [55,140,225,310,400,480,555,650,740,785,819,837,890])await snap('b'+x,x)
await p.locator('#batter').click()
await snap('side',735)
await p.mouse.move(360,280);await p.mouse.down();await p.mouse.move(270,305);await p.mouse.up()
await snap('pickup',380)
await p.locator('#hand').click()
await snap('handA',210)
await snap('handB',410)
await p.locator('#rate').click()
assert.equal(await p.locator('#rate').textContent(),'1×')
await p.setViewportSize({width:390,height:844})
await snap('mobileHand',200)
await p.locator('#bowler').click()
await snap('mobileBowler',819)
await p.locator('#batter').click()
await snap('mobileStance',720)
await p.setViewportSize({width:960,height:600})
for(const mobile of [false,true]){
if(mobile)await p.setViewportSize({width:320,height:590})
await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.cb=f;window.t=100})
await p.goto(new URL('../Swing and a Miss.html',import.meta.url).href)
await p.evaluate(()=>{window.cb(100);document.getElementById('go').click()})
for(const x of [160,1800,2030,2200,2350,2430,2500,2539,2540,2560,2580,2620,2690]){
 await p.evaluate(x=>{while(window.t<x+100)window.cb(window.t=Math.min(x+100,window.t+80))},x)
 if(x===2539||x===2540)assert.equal(await p.locator('#cue').textContent(),x===2539?'GET READY':'YOU’RE IN CONTROL')
 await p.screenshot({path:'../../work/'+(mobile?'narrow':'run')+x+'.png'})
}
}
assert.deepEqual(errors,[])
}finally{await browser.close()}
