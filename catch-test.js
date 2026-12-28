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
await page.evaluate(async()=>{
 const {tick,delivery}=await import('/sim.js')
 const {field}=await import('/people.js')
 const {afterContact,receive,followEdge}=await import('/aftermath.js')
 const {scene,camera,renderer,vec,lightPitch}=await import('/world.js')
 for(const el of document.querySelectorAll("body>*:not(canvas)"))el.style.display="none"
 const cases=[[0,-5.1,'keeper'],[2,-4.8,'slip'],[1,-18,'miss']]
 for(const [i,s,dive] of [[0,-5.1,true],[2,-4.8,true],[3,-6.1,false]]){
  const b=delivery(i,1)
  while(!b.hit){if(!b.bounce)b.seam=s;tick(b)}
  const snapshot=JSON.stringify(b),v=receive(b,0)
  if(!!v.dive!==dive||JSON.stringify(b)!==snapshot)throw Error('Incorrect dive prediction')
  while(!b.end)tick(b)
  if(dive&&Math.abs(v.takeX-b.x)>.001)throw Error('Missed interception')
 }
 window.renderTake=(id,t,side)=>{
  const [i,s,name]=cases[id],b=delivery(i,1)
  while(!b.end){if(!b.bounce)b.seam=s;tick(b)}
  if(name!==b.end)throw Error(b.end)
  const v=receive(b,t),aim=vec()
  field(v,0);afterContact(v,true);lightPitch(-7)
  camera.fov=innerWidth<innerHeight?68:49;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  followEdge(camera,aim,v,camera.aspect)
  if(side){camera.position.set(v.x+.5,.55+v.y,-5.4);aim.set(v.x,.47,-7)}
  camera.lookAt(aim)
  renderer.clear();renderer.render(scene,camera)
 }
})
for(const [i,n] of ['keeper','slip','miss'].entries())for(const [t,k,side] of [[0,'Take',false],[.31,'Held',false],[0,'Stance',true]]){
 await page.evaluate(a=>window.renderTake(...a),[i,t,side])
 await page.locator('canvas').screenshot({path:'../../work/'+(mobile?'phone':'')+n+k+'.png'})
}
}finally{await browser.close();await server.close()}
