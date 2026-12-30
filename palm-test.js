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
 // Locate the actual mesh vertices, including the moving fingertips.
 function tip(o,landmark){
  const pos=o.geometry.attributes.position
  let best=Infinity,index=0
  for(let i=0;i<pos.count;i++){
   const d=vec().fromBufferAttribute(pos,i).distanceTo(landmark)
   if(d<best){best=d;index=i}
  }
  return ()=>o.getVertexPosition(index,vec()).applyMatrix4(o.matrixWorld)
 }
 const pairs=wrists.map(w=>{
  const keeper=w.userData.catcher===0
  const obj=w.children.find(m=>m.isGroup||m.morphTargetInfluences?.length)
  const thumb=keeper?tip(obj.getObjectByName('thumb stall'),vec(-.094,-.119,.061)):tip(obj,vec(-.064,-.102,.054))
  const little=keeper?tip(obj.getObjectByName('little stall'),vec(.048,-.085,.028)):tip(obj,vec(.03,-.138,.032))
  const side=Math.sign(w.parent.parent.position.x)
  return {w,thumb,little,side}
 })
 const stats=[]
 for(const x of [0,-1.7,-3.35]){
  const pair=pairs.filter(h=>h.w.userData.catcher===x)
  for(const height of [.11,.59,.81]){
   let min=1,max=-1,spread=1
   for(let i=0;i<=30;i++){
    const u=Math.min(1,i/20),b={...delivery(),x,y:height,z:1.7-u*8.57,vx:0,vz:-11,gather:Math.max(0,i/10-2),hit:{type:'nick'}}
    field(b,0);scene.updateMatrixWorld(true)
    const [a,c]=pair.sort((a,c)=>a.side-c.side)
    const gap=c.little().x-a.little().x
    min=Math.min(min,gap);max=Math.max(max,gap)
    for(const h of pair)spread=Math.min(spread,h.side*(h.thumb().x-h.little().x))
   }
   if(!(spread>.055&&min>0))throw Error('Inverted catch at '+[x,height,min,spread])
   stats.push([x,height,...[min,max,spread].map(n=>Math.round(n*1000))])
  }
 }
 // During a dive the cup rotates sideways. Check along the wrist-to-wrist
 // axis instead of screen X, and include both the take and the landing.
 for(const [i,s,x] of [[0,-5.1,0],[2,-4.8,-1.7]]){
  const b=delivery(i,1)
  while(!b.hit){if(!b.bounce)b.seam=s;tick(b)}
  const [a,c]=pairs.filter(h=>h.w.userData.catcher===x).sort((a,b)=>a.side-b.side)
  let min=1
  for(let f=0;f<=120;f++){
   const visual=receive(b,Math.max(0,(f-60)/120))
   field(visual,f/120);scene.updateMatrixWorld(true)
   const across=c.w.getWorldPosition(vec()).sub(a.w.getWorldPosition(vec())).normalize()
   min=Math.min(min,c.thumb().sub(a.thumb()).dot(across))
   for(let j=0;j<10&&!b.end;j++)tick(b)
  }
  if(!(min>.02))throw Error("Crossed diving thumbs on "+b.end)
  stats.push([b.end,Math.round(min*1000)])
 }
 return stats
}))
}finally{await browser.close();await server.close()}
