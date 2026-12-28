import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1'}})
await server.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:960,height:600}})
page.on('pageerror',console.error)
await page.addInitScript(()=>{window.requestAnimationFrame=()=>{}})
await page.goto(server.resolvedUrls.local[0])
const result=await page.evaluate(async()=>{
 const {bowl,duration,actionTime}=await import('/bowler.js')
 const {delivery}=await import('/sim.js')
 const b=delivery(),launch=bowl(duration)
 const before=bowl(duration-.001),after=bowl(duration+.001)
 let previous=Infinity
 for(let ms=-60;ms<=60;ms++){
  const pos=bowl(duration+ms*.001)
  if(pos.z>=previous)throw Error('Hand stalled during release')
  previous=pos.z
 }
 return {anchor:launch.distanceTo({x:b.x,y:b.y,z:b.z}),
         forward:(before.z-after.z)*500,flight:-b.vz,
         drop:bowl(duration-.01).y-launch.y,
         follow:launch.y-bowl(duration+.06).y,
         end:actionTime(duration)}
})
console.log(result)
assert(result.anchor<.0001)
assert(Math.abs(result.forward-result.flight)<2)
assert(result.drop>0 && result.follow>.35)
assert.equal(result.end,2.54)
}finally{await browser.close();await server.close()}
