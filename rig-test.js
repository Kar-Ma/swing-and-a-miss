import {writeFileSync} from 'node:fs'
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
const report=await page.evaluate(async()=>{
 const {scene,vec,renderer,camera}=await import('/world.js')
 const {pose}=await import('/people.js')
 const {delivery,tick}=await import('/sim.js')
 const player=scene.getObjectByName('Striker'),bat=player.children.at(-1),stats={}
 let joints=0,skins=0
 player.traverse(o=>{if(o.isBone)joints++;if(o.isSkinnedMesh)skins++})
 for(let read of [0,1])for(let m of [-1,0,1])for(let s of [-18,-11,-7,0,8,18]){
  const b=delivery(2,m,read);b.seam=s
  for(let i=0;!b.end;i++){
   tick(b)
   if(i%6)continue
   pose(b,0);scene.updateMatrixWorld(true)
   for(let f of [true,false]){
    let side=f?'Lead':'Trail'
    const at=name=>player.getObjectByName(side+name).getWorldPosition(vec())
    const target=vec(f?.033:-.033,f?.061:-.037,-.057).applyQuaternion(bat.quaternion).add(bat.position)
    for(let [key,d] of [['Wrist',at('Wrist').distanceTo(target)],['Foot',Math.abs(at('Ankle').y-.094-(f?0:.028))*(b.z<3?1:0)]]){
     const label=side+key+(b.leave?'Leave':'')
     if(!stats[label]||stats[label][0]<d)stats[label]=[d,b.z,s,m]
    }
   }
  }
 }
 const {gripRig}=await import('/grip.js')
 const hand=new player.constructor()
 const release=gripRig(hand)
 let fingers=0,sections=0
 hand.traverse(o=>{if(o.isBone)fingers++;if(o.isSkinnedMesh)sections++})
 for(let i=0;i<60;i++){
  release(1-i/60,1)
  hand.updateMatrixWorld(true)
  hand.traverse(o=>{if(o.isSkinnedMesh){
   o.skeleton.update()
   if(!o.skeleton.boneMatrices.every(Number.isFinite))throw Error('Invalid hand pose')
  }})
 }
 if(joints!==21||fingers!==17||Object.values(stats).some(a=>!(a[0]<.004)))throw Error(JSON.stringify(stats))
 const pics=[]
 for(let z of [18,7,1.73]){
  const b=delivery(0);b.z=z
  pose(b,0);camera.position.set(-2.25,1.05,1.9);camera.lookAt(.13,.84,1.1)
  renderer.clear();renderer.render(scene,camera)
  pics.push(renderer.domElement.toDataURL())
 }
 return {joints,skins,fingers,sections,stats,pics}
})
report.pics.forEach((v,i)=>writeFileSync('../../work/side'+i+'.png',Buffer.from(v.split(',')[1],'base64')))
delete report.pics;console.log(report)
}finally{await browser.close();await server.close()}
