import {chromium} from 'playwright'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1'}})
await server.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const mobile=process.argv.includes('mobile')
const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:960,height:600}})
page.on('pageerror',console.error)
await page.addInitScript(()=>{window.requestAnimationFrame=()=>{}})
await page.goto(server.resolvedUrls.local[0])
console.log(await page.evaluate(async()=>{
 const {tick,delivery}=await import('/sim.js')
 const {field}=await import('/people.js')
 const {receive}=await import('/aftermath.js')
 const {scene,vec}=await import('/world.js')
 const elbows=[]
 scene.traverse(o=>{if(o.isBone&&o.name.startsWith("Elbow")&&o.parent.parent.name==='Spine')elbows.push(o)})
 if(elbows.length!==6)throw Error('Missing catching rig '+elbows.length)
 const runs=[]
 for(const [i,s] of [[0,-5.1],[2,-4.8],[3,-6.1],[1,-18]]){
  const b=delivery(i,1)
  while(!b.hit){if(!b.bounce)b.seam=s;tick(b)}
  let last,max=0,at
  for(let n=0;n<240;n++){
   if(!b.end)for(let k=0;k<4;k++)tick(b)
   else if(at==null)at=n
   field(receive(b,at==null?0:(n-at)/120),n/120)
   const pos=elbows.map(o=>o.getWorldPosition(vec()))
   if(last)for(let j=0;j<6;j++)max=Math.max(max,last[j].distanceTo(pos[j]))
   last=pos
  }
  if(!(max<.04))throw Error("Elbow discontinuity on "+b.end+": "+max)
  runs.push([b.end,max])
 }
 return runs
}))
}finally{await browser.close();await server.close()}
