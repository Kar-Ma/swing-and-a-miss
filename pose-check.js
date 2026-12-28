import {chromium} from 'playwright'
import {createServer} from 'vite'
import {writeFileSync} from 'node:fs'
const server=await createServer({server:{host:'127.0.0.1'}})
await server.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>{}})
 await page.goto(server.resolvedUrls.local[0])
 const data=await page.evaluate(async()=>{
  const {scene}=await import('/world.js'),{bowl}=await import('/bowler.js'),{pose,field}=await import('/people.js'),{delivery}=await import('/sim.js')
  const result=[]
  for(let i=0;i<=40;i++){
   const t=i/40,b=delivery()
   b.z=18-25*t
   if(b.z<1.7)b.hit={type:'nick',age:.05}
   pose(b,t);field(b,t);bowl(t*3.1)
   scene.updateMatrixWorld(true)
   scene.traverse(o=>{if(o.isBone)result.push(...o.matrixWorld.elements)})
  }
  return result
 })
 if(!data.every(Number.isFinite))throw Error('nonfinite pose')
 console.log(data.length/16,'joint transforms')
 writeFileSync('../../work/'+process.argv[2]+'.json',JSON.stringify(data))
}finally{await browser.close();await server.close()}
