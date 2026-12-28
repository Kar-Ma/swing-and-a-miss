import {trousers} from './trousers.js'
import {tailoredArm} from './tailoring.js'
import * as T from 'three'
import {group,mesh,orb,rod,vec,texture} from './world.js'
import {form,line} from './form.js'
import {rig,solve,point,orient} from './rig.js'
import {smooth,mix,clamp} from './sim.js'

const ivory=0xfffaeb,leather=0x235248,skin=0x995134
// Taper along a bent centreline, rounding the tip and blending into the palm.
function digit(parent,color,points,r){
 const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)))
 const g=new T.TubeGeometry(path,16,r,12,false),v=g.attributes.position
 for(let j=0;j<=16;j++){
  const u=j/16,centre=path.getPointAt(u)
  const width=(1.12-.33*u)*Math.sqrt(1-Math.max(0,(u-.78)/.22)**2)
  for(let i=0;i<13;i++){
   const k=j*13+i,q=vec().fromBufferAttribute(v,k).sub(centre).multiplyScalar(width).add(centre)
   v.setXYZ(k,q.x,q.y,q.z)
  }
 }
 g.computeVertexNormals()
 mesh(parent,g,color)
}
// The keeper has an independent shell. No bare finger mesh lives underneath.
const dimples=texture(256,256,(c,w,h)=>{
 c.fillStyle='#153937';c.fillRect(0,0,w,h)
 for(let y=4;y<h;y+=8)for(let x=4;x<w;x+=8){
  c.fillStyle='#387269';c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fill()
  c.fillStyle='#1b4841';c.beginPath();c.arc(x,y,1.6,0,Math.PI*2);c.fill()
 }
})
const rubber=new T.MeshStandardMaterial({map:dimples,roughness:.78,bumpMap:dimples,bumpScale:.00025})
function keeperGlove(wrist,s){
 const hand=group(wrist),fingers=group(hand,0,-.093,0)
 hand.scale.x=s
 const cuff=group(wrist.parent,0,-.262,0)
 // Flared gauntlet with a bound opening and reinforced wrist strap.
 form(cuff,ivory,[[-.024,.039,.037],[.012,.052,.045],[.104,.068,.054],[.11,.066,.052],[.111,.036,.034]])
 for(const [y,r,d,h] of [[.006,.052,.046,.017],[.095,.068,.055,.01]]){
  form(cuff,leather,[[y,r,d],[y+h,r+.002,d+.002]])
 }
 orb(wrist,ivory,0,0,0,.048,.045,.04)
 form(hand,ivory,[[-.124,0,0],[-.105,.054,.023],[-.082,.064,.03],[-.04,.057,.032],[.012,.043,.031],[.025,0,0]])
 // Rubber wraps across the heel and into four closed padded stalls.
 form(hand,rubber,[[-.115,.05,.009,0,.021],[-.088,.063,.016,0,.018],[-.045,.056,.016,0,.02],[.004,.034,.01,0,.024],[.01,0,0,0,.022]])
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.031,l=[.098,.105,.099,.085][i],z=i===0?.009:i===3?.007:0
  const p=[[x,.021,.001],[x,-.021,.001],[x*1.04,-l*.66,.005+z],[x*1.05,-l*.94,.016+z],[x*1.04,-l,.021+z]]
  digit(fingers,ivory,p,.019)
  digit(fingers,rubber,p.map(([a,b,c])=>[a,b,c+.013]),.0165)
  line(fingers,leather,[[x-.013,-l*.47,-.008],[x,-l*.49,-.013],[x+.013,-l*.47,-.008]],.0015)
 }
 const thumb=[[-.027,-.03,.004],[-.059,-.05,.014],[-.087,-.079,.037],[-.097,-.106,.054],[-.094,-.119,.061]]
 digit(hand,ivory,thumb,.026)
 digit(hand,rubber,thumb.map(([a,b,c])=>[a+.005,b,c+.019]),.021)
 // Flexible T-web bridges the protected thumb and index finger.
 const web=new T.BufferGeometry(),v=new T.Float32BufferAttribute(new Float32Array(12),3)
 web.setAttribute('position',v);web.setIndex([0,1,2,0,2,3])
 mesh(hand,web,new T.MeshStandardMaterial({color:leather,side:T.DoubleSide}))
 const start=vec(-.094,-.111,.065),up=vec(0,1,0)
 const welt=rod(hand,ivory,[0,0,0],[0,1,0],.004)
 function cup(){
  const tip=vec(-.05,-.077,.026).applyQuaternion(fingers.quaternion).add(fingers.position)
  v.setXYZ(0,-.041,-.056,.022);v.setXYZ(1,...start.toArray())
  v.setXYZ(2,...tip.toArray());v.setXYZ(3,-.041,-.1,.02)
  v.needsUpdate=true;web.computeVertexNormals()
  welt.position.lerpVectors(start,tip,.5)
  welt.scale.y=start.distanceTo(tip)
  welt.quaternion.setFromUnitVectors(up,tip.sub(start).normalize())
 }
 cup()
 return {hand,fingers,cup}
}
function catchingHand(wrist,s,keeper){
 if(keeper)return keeperGlove(wrist,s)
 const hand=group(wrist),color=skin
 orb(wrist,skin,0,0,0,.031,.029,.026)
 const size=.97
 hand.scale.set(s*size,size,size)
 // Local -Y runs from the wrist to the little finger, +Z faces the ball.
 form(hand,color,[[-.116,.01,.011],[-.098,.041,.018],[-.081,.047,.021],[-.048,.043,.023],[-.024,.034,.022],[.007,.03,.021],[.02,.024,.016]])
 orb(hand,color,-.026,-.049,.011,.022,.041,.018).rotation.z=-.42
 const fingers=group(hand,0,-.091,.002)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.0215,l=[.078,.087,.081,.064][i],end=x*1.1
  const p=[[x,.015,0],[x*1.1,-.016,.002],[end,-l*.61,.013],[end*.97,-l*.89,.027],[end*.91,-l,.041]]
  digit(fingers,color,p,.0108)
 }
 digit(hand,color,[[-.023,-.034,0],[-.048,-.055,.019],[-.066,-.078,.033],[-.072,-.099,.054],[-.067,-.112,.067]],.014)
 return {hand,fingers}
}

export function catcher(scene,x,{torso,head,shoe}){
 const keeper=x===0,g=group(scene),body=rig(g),arms=[]
 const waist=body.bone(g,'Pelvis'),chest=body.bone(waist,'Spine'),neck=body.bone(chest,'Head',0,.52,.039)
 torso(chest);head(neck,keeper,keeper?1:x<-2?2:0)
 for(const s of [-1,1]){
  const shoulder=body.bone(chest,'Shoulder'+s,.175*s,.331),elbow=body.bone(shoulder,'Elbow'+s,0,-.313),wrist=body.bone(elbow,'Wrist'+s,0,-.262)
  const dress=tailoredArm(shoulder,elbow,wrist,skin,s)
  const hip=body.bone(waist,'Hip'+s,.093*s,0),knee=body.bone(hip,'Knee'+s,0,-.442),ankle=body.bone(knee,'Ankle'+s,0,-.428)
  const boot=group(ankle,0,-.098,0);shoe(boot,0,0);boot.children[0].rotation.y=0
  const guard=keeper?group(ankle):null
  if(keeper){
   const shell=group(guard,0,.211,.075)
   form(shell,ivory,[[-.195,0,0],[-.193,.061,.041],[-.15,.077,.05],[.096,.089,.057],[.168,.082,.054],[.189,.068,.04],[.193,0,0]])
   for(let i=-2;i<=2;i++)orb(shell,0xeee7d6,.03*i,-.02,.05-.004*i*i,.017,.155,.014)
  }
  arms.push({s,shoulder,elbow,wrist,hip,knee,ankle,guard,dress,...catchingHand(wrist,s,keeper)})
 }
 body.bind()
 const fitLegs=trousers(waist,arms,20)
 const rotation=(a,b,c)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YXZ'))
 return (b,time)=>{
  const active=b.hit&&['nick','miss'].includes(b.hit.type)
  const progress=active?smooth((1.7-b.z)/8.5):0
  const velocity=b.roll||b
  const target=b.takeX??(b.x+velocity.vx*Math.max(0,b.z+7)/Math.max(.001,Math.abs(velocity.vz)))
  // Only the receiving pair of hands commits. The others cover the line.
  const receiver=Math.abs(target)<1.02?keeper:Math.abs(target)<1.9?x===-1.7:x===-3.35
  const take=active&&receiver&&Math.abs(target)<1.9
  const near=take?1:.06
  const q=clamp(target-x,-1.05,1.05)*progress*near
  const load=smooth((15+x*.38-b.z)/12)*(1-progress)
  const ready=1-progress
  const settle=Math.sin(time*3.1+x*1.27)*.008*ready
  const shift=Math.sin(time*2.15+x)*.016*ready
  const bounce=b.bounce?Math.sin(Math.PI*clamp((5-b.z)/4))*ready:0
  const reach=progress*near
  const close=take&&!b.grounded?(b.gather||0):0
  const short=b.roll?smooth((b.age-b.roll.age)/.12):0
  const height=mix((keeper?.44:.51)+settle+.034*bounce-.068*load,b.y,reach)+.13*short*reach
  const scoop=smooth((.21-height)/.155)
  const high=smooth((height-.53)/.4)
  const low=smooth((.46-height)/.38)
  g.position.set(x+q*.87,0,-7.42)
  waist.position.set(.058*q+shift,(keeper?.651:.709)+settle+.027*bounce-.061*load+.15*high-(keeper?.201:.259)*low-.044*scoop,-.063+.06*scoop)
  chest.rotation.set(.68+.09*load-.21*high+.32*low+.2*scoop,-.081*x*(1-reach)+.07*q,-.12*q-shift*.9,'YXZ')
  orient(neck,rotation(.04+.09*load-.16*high+.47*low+.18*scoop,Math.atan2(b.x-g.position.x,Math.max(1.4,b.z+7.4)),0))
  for(const {s,hip,knee,ankle,shoulder,elbow,wrist,guard,fingers,cup,dress} of arms){
   const foot=vec(.316*s-.108*q,.098,-.006+s*.03).add(g.position)
   solve(hip,knee,ankle,foot,vec(.71*s,0,1))
   orient(ankle,rotation(0,.37*s,0))
   if(guard){
    const up=point(knee).sub(point(ankle)).normalize()
    orient(guard,new T.Quaternion().setFromUnitVectors(vec(0,1,0),up).multiply(rotation(0,s*.14,0)))
   }
   // Anchor a point on the palm to the ball, then solve back to the elbow.
   // For a grass-height chance the hands flatten under it, palms up.
   const turn=rotation(-.82-.51*low+.24*high,-s*(.46+.20*close),-s*(.87-.46*low+.22*high))
   const gap=(keeper?.069:.054)+.006*low+.032*(1-reach)-.023*close
   const pocket=vec(s*gap+q*.13+shift,height-.029+.014*high,.59-.07*reach-.113*close).add(g.position)
   const targetWrist=pocket.sub(vec(0,keeper?-.11:-.095,keeper?.04:.028).applyQuaternion(turn))
   solve(shoulder,elbow,wrist,targetWrist,vec(s*(.89-.94*low),-.58,-.8+1.57*low))
   orient(wrist,turn)
   fingers.rotation.x=-.11-.54*close
   dress()
   cup?.()
  }
  fitLegs()
 }
}
