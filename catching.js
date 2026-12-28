import * as T from 'three'
import {group,mesh,box,orb,rod,vec,texture} from './world.js'
import {form,line} from './form.js'
import {rig,solve,point,orient,blend} from './rig.js'
import {smooth,mix,clamp} from './sim.js'

const ivory=0xfffaeb,ink=0x20323b,leather=0x235248,skin=0x995134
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
 const hand=group(wrist),fingers=group(hand,0,-.088,.002)
 hand.scale.set(s,1,1)
 const cuff=group(wrist.parent,0,-.262,0)
 form(cuff,ivory,[[-.035,.035,.034],[-.016,.052,.045],[.024,.058,.052],[.086,.072,.062],[.092,.07,.061],[.093,.036,.034]])
 for(const [y,r,d] of [[.003,.057,.051],[.078,.072,.063]]){
  form(cuff,leather,[[y,r,d],[y+.009,r+.002,d+.002]])
 }
 // Continuous leather shell and a single cupped rubber face, with a
 // flexible fold across the knuckles instead of individual finger meshes.
 orb(wrist,ivory,0,0,0,.052,.047,.044)
 form(hand,ivory,[[-.124,0,0],[-.103,.064,.03],[-.074,.072,.036],[-.038,.064,.037],[.012,.046,.032],[.034,0,0]])
 form(hand,rubber,[[-.116,0,0,0,.021],[-.098,.066,.015,0,.02],[-.067,.07,.017,0,.02],[-.027,.058,.016,0,.022],[.012,.031,.009,0,.026],[.02,0,0,0,.028]])
 const cupRows=[[-.112,0,0,-.013,.028],[-.109,.031,.009,-.013,.026],[-.1,.051,.018,-.009,.02],[-.084,.064,.024,-.004,.012],[-.055,.071,.028,0,.004],[-.014,.072,.031,0,0],[.015,.067,.028,0,0],[.035,.051,.019,0,0],[.05,0,0,0,0]]
 form(fingers,ivory,cupRows)
 const face=form(fingers,rubber,cupRows.map(([y,w,d,x,z])=>[y,w*.975,d*.56,x,z+.016]))
 const vtx=face.geometry.attributes.position
 for(let i=0;i<vtx.count;i++)vtx.setZ(i,vtx.getZ(i)+.012*(vtx.getX(i)/.07)**2)
 face.geometry.computeVertexNormals()
 line(fingers,leather,[[.068,0,.008],[.063,-.077,.018],[.026,-.105,.035],[-.033,-.109,.036],[-.065,-.083,.022],[-.069,0,.009]],.003)
 const thumb=group(hand,-.045,-.031,.008)
 thumb.rotation.set(-.53,0,-.4)
 box(thumb,ivory,0,-.056,0,.054,.123,.054,.024)
 box(thumb,rubber,0,-.056,.022,.051,.12,.028,.013)
 // Web follows the index as the fingers cup the catch.
 const web=new T.BufferGeometry()
 const v=new T.Float32BufferAttribute([-.042,-.067,.014,-.086,-.119,.061,-.054,-.168,.02,-.044,-.087,.018],3)
 web.setAttribute('position',v);web.setIndex([0,1,3,3,1,2])
 mesh(hand,web,new T.MeshStandardMaterial({color:leather,side:T.DoubleSide}))
 const welt=rod(hand,ivory,[0,0,0],[0,1,0],.003)
 const start=vec(-.086,-.119,.061),up=vec(0,1,0)
 function cup(){
  const tip=vec(-.054,-.072,.014).applyQuaternion(fingers.quaternion).add(fingers.position)
  v.setXYZ(2,...tip.toArray());v.needsUpdate=true;web.computeVertexNormals()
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
 const size=.97
 hand.scale.set(s*size,size,size)
 // Local -Y runs from the wrist to the little finger, +Z faces the ball.
 form(hand,color,[[-.116,.01,.011],[-.098,.041,.018],[-.081,.047,.021],[-.048,.043,.023],[-.024,.034,.022],[.007,.03,.021],[.02,.024,.016]])
 orb(hand,color,-.026,-.049,.011,.022,.041,.018).rotation.z=-.42
 const fingers=group(hand,0,-.091,.002)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.0215,l=[.078,.087,.081,.064][i],end=x*1.25
  const p=[[x,.015,0],[x*1.1,-.016,.002],[end,-l*.61,.013],[end*.97,-l*.89,.027],[end*.91,-l,.041]]
  digit(fingers,color,p,.0102)
 }
 digit(hand,color,[[-.023,-.034,0],[-.048,-.055,.019],[-.066,-.078,.033],[-.072,-.099,.054],[-.067,-.112,.067]],.014)
 return {hand,fingers}
}

export function catcher(scene,x,{torso,head,shoe}){
 const keeper=x===0,g=group(scene),body=rig(g),arms=[]
 const waist=body.bone(g,'Pelvis'),chest=body.bone(waist,'Spine'),neck=body.bone(chest,'Head',0,.52,.039)
 torso(chest);head(neck,keeper,keeper?1:x<-2?2:0)
 orb(waist,ivory,0,0,0,.172,.127,.144)
 function cloth(a,b,length,material,rows){
  const start=point(a)
  const sleeve=form(g,material,rows.map(([t,r,d=r])=>[start.y-t,r*(length===.313?.79:.94),d*(length===.313?.8:.96),start.x,start.z]).reverse(),material===skin?.006:.041,24)
  body.skin(sleeve,v=>blend(a,b,start.y-v.y-length,.062))
 }
 for(const s of [-1,1]){
  const shoulder=body.bone(chest,'Shoulder'+s,.175*s,.331),elbow=body.bone(shoulder,'Elbow'+s,0,-.313),wrist=body.bone(elbow,'Wrist'+s,0,-.262)
  cloth(shoulder,elbow,.313,skin,[[.13,.061],[.23,.055],[.302,.045],[.33,.047],[.375,.054],[.428,.048],[.51,.035],[.57,.03],[.59,.024],[.6,0]])
  cloth(shoulder,elbow,.313,ivory,[[-.077,0],[-.057,.059],[0,.089],[.075,.086],[.135,.079],[.17,.085],[.188,.08],[.202,.081],[.208,.058]])
  rod(shoulder,ink,[0,-.187,0],[0,-.193,0],.066,undefined,32)
  const hip=body.bone(waist,'Hip'+s,.093*s,0),knee=body.bone(hip,'Knee'+s,0,-.442),ankle=body.bone(knee,'Ankle'+s,0,-.428)
  cloth(hip,knee,.442,ivory,[[-.08,.04],[-.037,.103,.119],[.051,.111,.123],[.13,.11,.115],[.25,.098],[.34,.09],[.39,.093],[.428,.095],[.465,.088],[.49,.082],[.536,.092],[.59,.086],[.7,.074],[.79,.069],[.823,.074],[.86,.066],[.88,.063]])
  const boot=group(ankle,0,-.098,0);shoe(boot,0,0);boot.children[0].rotation.y=0
  const guard=keeper?group(ankle):null
  if(keeper){
   const shell=group(guard,0,.211,.075)
   form(shell,ivory,[[-.195,0,0],[-.193,.061,.041],[-.15,.077,.05],[.096,.089,.057],[.168,.082,.054],[.189,.068,.04],[.193,0,0]])
   for(let i=-2;i<=2;i++)orb(shell,0xeee7d6,.03*i,-.02,.05-.004*i*i,.017,.155,.014)
  }
  arms.push({s,shoulder,elbow,wrist,hip,knee,ankle,guard,...catchingHand(wrist,s,keeper)})
 }
 body.bind()
 const rotation=(a,b,c)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YXZ'))
 return (b,time)=>{
  const active=b.hit&&['nick','miss'].includes(b.hit.type)
  const progress=active?smooth((1.7-b.z)/8.5):0
  const target=b.x+b.vx*Math.max(0,b.z+7)/Math.abs(b.vz)
  const near=1-smooth((Math.abs(target-x)-.86)/.52)
  let q=clamp(target-x,-1,1)*progress
  const load=smooth((15+x*.38-b.z)/12)*(1-progress)
  const ready=1-progress
  const settle=Math.sin(time*3.1+x*1.27)*.008*ready
  const shift=Math.sin(time*2.15+x)*.016*ready
  const bounce=b.bounce?Math.sin(Math.PI*clamp((5-b.z)/4))*ready:0
  const high=clamp((b.y-.48)/.54)*progress*near
  const low=clamp((.44-b.y)/.4)*progress*near
  const close=active?smooth((-b.z-6.2)/.72)*clamp(1.6-Math.abs(target-x)):0
  q*=.13+.87*near
  g.position.set(x+q*.69,0,-7.42)
  waist.position.set(.058*q+shift,(keeper?.651:.709)+settle+.027*bounce-.061*load+.152*high-.165*low,-.063)
  chest.rotation.set(.68+.09*load-.21*high,-.081*x+.13*q,-.19*q-shift*.9,'YXZ')
  orient(neck,rotation(.04+.09*load-.16*high,Math.atan2(b.x-g.position.x,Math.max(1.4,b.z+7.4)),0))
  for(const {s,hip,knee,ankle,shoulder,elbow,wrist,guard,hand,fingers,cup} of arms){
   const foot=vec(.316*s-.108*q,.098,-.006+s*.03).add(g.position)
   solve(hip,knee,ankle,foot,vec(.71*s,0,1))
   orient(ankle,rotation(0,.37*s,0))
   if(guard){
    const up=point(knee).sub(point(ankle)).normalize()
    orient(guard,new T.Quaternion().setFromUnitVectors(vec(0,1,0),up).multiply(rotation(0,s*.14,0)))
   }
   const targetWrist=vec(s*((keeper?.168:.142)-.023*close)+q*.32,mix((keeper?.574:.657)+settle+.042*bounce-.069*load,clamp(b.y+.099,.224,1.1),progress*near),.488+.065*progress-.018*close).add(g.position)
   solve(shoulder,elbow,wrist,targetWrist,vec(s*.77,-.32,-1))
   orient(wrist,rotation(-.29+high*.69,-s*(.26+.26*close),-s*(.36+.14*progress)))
   fingers.rotation.x=-.19-.67*close
   cup?.()
  }
 }
}
