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
 const wrists=[]
 scene.traverse(o=>{if(o.userData.catcher!==undefined)wrists.push(o)})
 if(wrists.length!==6)throw Error('Missing keeper or slip hands')
 const stats=[]
 for(const [i,s,x] of [[0,-5.1,0],[2,-4.8,-1.7],[3,-6.1,0],[1,-18,0]]){
  const b=delivery(i,1)
  while(!b.end){if(!b.bounce)b.seam=s;tick(b)}
  for(const t of [0,.14,.27,.42]){
   const v=receive(b,t)
   field(v,0);scene.updateMatrixWorld(true)
   const ball=vec(v.x,v.y,v.z)
   const gaps=wrists.filter(w=>w.userData.catcher===x).map(w=>{
    let d=1
    w.traverse(m=>{
     if(!m.isMesh)return
     const p=vec()
     for(let j=0;j<m.geometry.attributes.position.count;j++){
      m.getVertexPosition(j,p)
      d=Math.min(d,p.applyMatrix4(m.matrixWorld).distanceTo(ball))
     }
    })
    return Math.round(d*1000)-36
   })
   if(b.grounded||gaps.length!==2||gaps.some(mm=>Math.abs(mm)>3))throw Error("Lost palm contact "+[b.end,t,...gaps])
   stats.push([b.end,t,...gaps])
  }
 }
 return stats
}))
}finally{await browser.close();await server.close()}
