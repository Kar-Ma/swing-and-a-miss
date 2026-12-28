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
 const {centre,approach}=await import('/bowler.js')
 const {camera,bowlerEnd,vec}=await import('/world.js')
 const {wicketPose}=await import('/aftermath.js')
 const first=bowlerEnd.children.map(m=>m.matrix.clone().compose(m.position,m.quaternion,m.scale))
 wicketPose(.65,.09)
 bowlerEnd.updateMatrixWorld(true)
 const independent=bowlerEnd.children.every((m,i)=>m.matrix.equals(first[i]))
 wicketPose(0)
 const stats=[]
 for(const ratio of [960/600,390/844]){
  camera.aspect=ratio
  let pass=Infinity,runner=Infinity,frames=0
  for(let i=0;i<=127;i++){
   const t=i*.02
   approach(camera,t,ratio)
   camera.updateMatrixWorld()
   const pos=centre()
   runner=Math.min(runner,Math.hypot(pos.x,pos.z-23.62))
   pass=Math.min(pass,Math.hypot(camera.position.x,camera.position.z-23.62))
   const corners=[-.115,.115].flatMap(x=>[0,.725].map(y=>vec(x,y,20.12).project(camera)))
   if(t>1.36&&corners.every(v=>Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<1))frames++
  }
  stats.push({pass,runner,frames})
 }
 return {independent,parts:bowlerEnd.children.length,length:bowlerEnd.position.z,stats}
})
console.log(result)
assert.equal(result.parts,5)
assert.equal(result.length,20.12)
assert(result.independent)
for(const s of result.stats)assert(s.pass>.45&&s.runner>.58&&s.frames>=8)
}finally{await browser.close();await server.close()}
