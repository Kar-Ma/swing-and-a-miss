import {scene,stumps,bails,bailHeight,bailOffset} from './world.js'
import {matchBall} from './ball.js'
import {clamp,smooth,mix,tick} from './sim.js'

const ball=matchBall()
scene.add(ball)
ball.visible=false
export const broken=b=>b.hit?.type==='wood'||b.hit?.type==='played'
export const edged=b=>b.hit?.type==='nick'||b.hit?.type==='inside'||b.hit?.type==='batpad'

// The stump meshes have their origins at ground level. Resolve the nearest
// stump once from the contact point, not the position of the rebound.
export function wicketPose(t,x=0,height=.45){
 const index=clamp(Math.round(x/.0953)+1,0,2)
 const side=index-1||Math.sign(x||1)
 const kick=clamp(height/.7)
 stumps.forEach((post,i)=>{
  const s=i-1,sign=s||side
  const flex=Math.sin(t*46)*Math.exp(-t*9)
  if(i===index){
   const fall=1-Math.exp(-t*(6+kick*4))
   const landing=.51-.13*kick,elapsed=Math.max(0,t-landing)
   const tip=(.86+.44*kick)*fall+.05*flex
   const bounce=Math.max(0,elapsed*(1.9-14*elapsed))
   const tilt=mix(tip,Math.PI/2,clamp(t/landing)**3)-bounce
   post.rotation.set(-tilt,-sign*.31*fall,0,'YXZ')
   post.position.set(s*.0953+sign*.042*fall,.024*fall+.07*Math.max(0,Math.sin(t*11))*Math.exp(-t*4),-.14*fall)
  }else{
   const strength=Math.abs(i-index)===1?1:.36
   post.rotation.set(-strength*.105*flex,0,-sign*strength*.055*flex)
   post.position.set(s*.0953,0,0)
  }
 })
 bails.forEach((bail,i)=>{
  const s=i?1:-1
  const near=index===1||s===side
  const a=Math.max(0,t-(near?0:.026)),v=(near?1.72:1.04)+.24*kick+i*.17
  const land=(v+Math.sqrt(v*v+19.62*(bailHeight-.016)))/9.81
  const after=Math.max(0,a-land)
  const travel=Math.min(a,land)+.05*(1-Math.exp(-after*12))
  const y=a<land?bailHeight+v*a-4.905*a*a:.016+Math.max(0,.64*after-4.905*after*after)
  const roll=Math.PI*(near?3:2)*Math.min(1,a/land)
  bail.position.set(s*(bailOffset+travel*(.62+i*.17)),y,-travel*(near?1.4:1.02))
  bail.rotation.set(0,travel*(i?8:-11),s*roll,'YXZ')
 })
}

// Keep the seam on a world-space ball once the bat has changed its direction.
export const collecting=b=>b.hit?.type==='miss'
// Predict the interception once, after steering ends. Only the presentation
// uses this copy. In particular a ball that falls short stays a dot ball.
const chances=new WeakMap()
function chance(b){
 if(!chances.has(b.hit)){
  const copy={...b,hit:{...b.hit}}
  while(!copy.end&&copy.age<1)tick(copy)
  const offset=copy.end==='keeper'?copy.x:copy.end==='slip'?copy.x+1.7:0
  chances.set(b.hit,{takeX:copy.x,dive:Math.abs(offset)>(copy.end==='keeper'?.69:.56),dir:Math.sign(offset)})
 }
 return chances.get(b.hit)
}
export function receive(b,hold){
 if(b.hit?.type==='nick'&&b.hit.z&&!b.grounded){
  const plan=chance(b)
  if(plan.dive)b={...b,...plan,elapsed:hold}
 }
 if(b.grounded||(!collecting(b)&&b.hit?.type!=='nick')||Math.abs(b.x)>1.9||b.z> -6.4)return b
 // Slow into the palms, then let the arms absorb the remaining travel.
 const gather=smooth(hold/.27)
 return {...b,gather,takeX:b.takeX??b.x+b.vx*Math.max(0,b.z+7)/-b.vz,y:b.y+.067*gather,z:Math.max(-7,b.z)+.13*smooth((-6.4-b.z)/.6)-.113*gather}
}
export function afterContact(b,flying,replay=false){
 const wood=broken(b)
 wicketPose(wood?b.age:0,b.hit?.stumpX??b.hit?.x,b.hit?.stumpY??b.hit?.y)
 ball.visible=flying&&(replay||wood||edged(b)||collecting(b))
 if(!ball.visible)return
 ball.position.set(b.x,Math.max(.041,b.y),b.z)
 ball.rotation.set(-.12,b.seam*.01745,-b.seam*.018)
 ball.children[0].rotation.x=b.spin
}

export function followEdge(camera,aim,b,ratio){
 const outside=b.hit.type==='nick',sign=outside?-1:1
 const age=b.t-b.hit.time,f=smooth(age/.14)
 const down=smooth((.29-b.y)/.27)
 const distance=mix(.205,ratio<.85?.56:.69,f)
 // Stay on the outside of the bat, then arc clear of the stumps.
 const clear=smooth((1.68-b.z)/.88)*(1-smooth(-b.z/1.26))
 const side=sign*(.06*smooth(age/.05)+.12*f)+clear*(outside?-.04:-.32)
 camera.position.set(b.x+side,b.y+.054+f*(.14+.15*down),b.z+distance)
 const wide=b.dive?smooth((-b.z-3.1)/3.7):0
 if(wide){
  camera.position.z+=wide*(ratio<.85?1.32:1.04)
  camera.position.y+=wide*.32
  camera.position.x-=wide*side
 }
 // Bias upward at contact to match the low ball in the incoming view.
 aim.set(b.x,Math.max(.041,b.y)+mix(.052,.067,f),b.z)
 if(wide){
  aim.x-=b.dir*wide*(ratio<.85?.34:.53);aim.y+=wide*.115
 }
}
export function wicketCamera(camera,aim,b,ratio){
 const t=smooth(b.age/.59)
 const far=ratio<.85?1.13:1
 camera.position.set((-1.02-.47*t)*far,.57+.31*t,(.69+.19*t)*far)
 aim.set(0,.43-.12*t,-.09-.29*t)
}
