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
 const {head,field}=await import('/people.js')
 const {scene,camera,renderer,vec,group,lightPitch}=await import('/world.js')
 const {delivery}=await import('/sim.js')
 for(const el of document.querySelectorAll("body>*:not(canvas)"))el.style.display="none"
 const heads=[3,1,2].map((v,i)=>head(group(scene,(i-1)*.39,1.3,4),i===1,v))
 camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<innerHeight?94:32;camera.updateProjectionMatrix()
 field(delivery(),0)
 window.showDetail=(a)=>{
  for(const h of heads)h.rotation.y=a
  const hands=a===4
  const aim=hands?vec(-1.7,.51,-6.84):vec(0,1.28,4)
  camera.position.copy(aim).add(vec(0,.075,hands?.65:1.35))
  camera.lookAt(aim);lightPitch(aim.z)
  renderer.clear();renderer.render(scene,camera)
 }
})
for(const [i,t] of [0,1.3,3.14,4].entries()){
 await page.evaluate(a=>window.showDetail(a),t)
 await page.screenshot({path:'../../work/detail'+i+'.png'})
}
}finally{await browser.close();await server.close()}
