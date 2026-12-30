import * as T from 'three'
import {group,mesh,orb,rod,vec,texture} from './world.js'
import {form,line} from './form.js'

const ivory=0xfffaeb,green=0x12443f,gold=0xd6ac60
const grip=texture(256,256,c=>{
 c.fillStyle='#19423d';c.fillRect(0,0,256,256)
 for(let y=8;y<256;y+=16)for(let x=8;x<256;x+=16){
  for(const [r,col] of [[6.5,'#123932'],[5.6,'#376057'],[3,'#204941']]){
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
 }
})
grip.wrapS=grip.wrapT=T.RepeatWrapping
const rubber=new T.MeshStandardMaterial({map:grip,bumpMap:grip,bumpScale:.0003,roughness:.82})
const hide=new T.MeshStandardMaterial({color:ivory,roughness:.58})
const cap=new T.MeshStandardMaterial({color:green,roughness:.7})
// A stitched, perforated leather reinforcement across the knuckles.
const panel=texture(512,512,c=>{
 c.fillStyle='#fffaeb';c.fillRect(0,0,512,512)
 c.fillStyle='#c2baa7'
 for(let y=108;y<335;y+=15)for(let x=112;x<=400;x+=16){
  c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fill()
 }
 for(const y of [114,316]){
  c.beginPath();c.moveTo(20,y+26);c.quadraticCurveTo(256,y-28,492,y+26)
  c.lineWidth=16;c.strokeStyle='#17433c';c.stroke()
  c.lineWidth=2;c.strokeStyle='#edc87e';c.setLineDash([9,5]);c.stroke();c.setLineDash([])
 }
 c.beginPath();c.arc(256,216,66,0,Math.PI*2);c.fillStyle='#17433c';c.fill()
 c.lineWidth=4;c.strokeStyle='#edc87e';c.stroke()
 c.textAlign='center';c.font='bold 76px Georgia';c.fillStyle='#fffaeb';c.fillText('XI',256,242)
})
const reinforcement=new T.MeshStandardMaterial({map:panel,roughness:.64})
const power=x=>Math.sign(x)*Math.abs(x)**.56

// Millimetre sections from wrist to tip. Both fabrics share the same
// vertices around the side seam, even where the fingertip curls inward.
function shell(parent,name,rows,mirror=1){
 const centers=rows.map(([x,y,z])=>vec(x,y,z).multiplyScalar(.001))
 const pos=[],uv=[],front=[],back=[],trim=[],lining=[],palm=name==="palm",n=32
 let length=0
 for(let j=0;j<rows.length;j++){
  const center=centers[j],prev=centers[j-1]||center
  length+=center.distanceTo(prev)
  const along=(centers[j+1]||center).clone().sub(prev).normalize()
  const across=vec(-along.y,along.x,0).normalize(),normal=along.clone().cross(across)
  for(let i=0;i<n;i++){
   const a=2*Math.PI*i/n,x=power(Math.cos(a))*rows[j][3]*.001
   const z=power(Math.sin(a))*rows[j][4]*.001
   pos.push(...center.clone().addScaledVector(across,x).addScaledVector(normal,z).toArray())
   if(palm&&i>n/2)uv.push(.5-mirror*x/.132,1+center.y/.128)
   else uv.push((x+Math.sign(x)*(.001*rows[j][4]-Math.abs(z))*.72)/.048,length/.048)
   if(!j)continue
   const k=j*n+i,l=j*n+(i+1)%n
   const faces=palm
    ? (i>=n/2+1&&i<n-1?back:j<=3||i>=n/2?lining:front)
    : (j>=rows.length-3||i===0||i===15?trim:i<n/2?front:back)
   faces.push(k-n,l-n,k,l-n,l,k)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(front.concat(back,trim,lining));g.computeVertexNormals()
 g.addGroup(0,front.length,0);g.addGroup(front.length,back.length,1)
 // Smooth the coincident vertices at the ends of the closed sections.
 const normals=g.attributes.normal
 for(const start of [0,pos.length/3-n]){
  const average=vec()
  for(let i=start;i<start+n;i++)average.add(vec().fromBufferAttribute(normals,i))
  average.normalize()
  for(let i=start;i<start+n;i++)normals.setXYZ(i,average.x,average.y,average.z)
 }
 if(lining.length)g.addGroup(front.length+back.length+trim.length,lining.length,3)
 if(trim.length)g.addGroup(front.length+back.length,trim.length,2)
 const m=mesh(parent,g,rubber);m.material=[rubber,palm?reinforcement:hide,cap,hide];m.name=name
}

export function keeperGlove(wrist,mirror){
 const hand=group(wrist),fingers=group(hand,0,-.093,0)
 hand.scale.x=mirror
 const cuff=group(wrist.parent,0,-.262,0)
 form(cuff,hide,[[-.027,.036,.034],[.009,.05,.044],[.033,.052,.044],[.093,.068,.053],[.103,.068,.054],[.106,.045,.042]])
 form(cuff,green,[[.002,.049,.044],[.005,.052,.046],[.022,.054,.047],[.025,.052,.045]])
 form(cuff,gold,[[.018,.054,.047],[.021,.0545,.0475]])
 form(cuff,green,[[.086,.067,.053],[.09,.069,.055],[.102,.07,.056],[.108,.066,.053],[.1085,.04,.039]])
 orb(wrist,hide,0,0,0,.046,.046,.04)
 shell(hand,'palm',[[0,19,0,0,0],[0,9,0,39,33],[0,-12,1,46,36],
  [0,-27,1,51,36],[0,-43,1,56,33],[0,-74,0,62,29],[0,-94,0,62,26],[0,-103,0,60,22],
  [0,-110,0,53,15],[0,-112,0,0,0]],mirror)
 // Bound heel and flex seam.
 {
  const [y,z,w]=[-87,28,57]
  line(hand,green,[-1,-.8,-.5,0,.5,.8,1].map(t=>[w*t,y+6*t*t,z-6*t**4].map(v=>v*.001)),.00145)
 }
 for(let i=0;i<4;i++){
  const x=(i-1.5)*31,l=[98,105,99,85][i],z=[8,0,2,7][i]
  shell(fingers,['index','middle','ring','little'][i]+' stall',[
   [x,23,0,0,0],[x,13,0,16,19],[x,-8,0,16,22],[x,-29,1,15.6,20],
   [x,-l*.55,4+z*.5,15,18],[x,-l*.72,9+z,15,17],
   [x,-l+9,16+z,14.7,16],[x,-l+4,19+z,13,13],
   [x,-l+1,20+z,9,8],[x,-l,21+z,0,0]])
  for(const y of [34,38]){
   line(fingers,0xb6a88d,[-1,0,1].map(t=>[(x+t*13)*.001,-y*.001,(-20+z*.22+2.7*t*t)*.001]),.0009)
  }
 }
 shell(hand,'thumb stall',[[-17,-25,0,0,0],[-34,-39,6,26,28],[-57,-56,15,26,27],
  [-76,-76,31,23,24],[-88,-94,46,22,23],[-93,-108,54,21,21],
  [-94,-115,58,18,16],[-94,-119,61,12,10],[-94,-121,62,0,0]])
 // Only the thumb and index are joined. The bound edge follows the
 // rotating index stall as the keeper closes around the ball.
 const web=new T.BufferGeometry(),v=new T.Float32BufferAttribute(new Float32Array(12),3)
 web.setAttribute('position',v);web.setIndex([0,1,2,0,2,3])
 mesh(hand,web,new T.MeshStandardMaterial({color:green,side:T.DoubleSide}))
 const start=vec(-.094,-.111,.061),up=vec(0,1,0)
 const welt=rod(hand,ivory,[0,0,0],[0,1,0],.0045)
 const binding=rod(hand,gold,[0,0,0],[0,1,0],.0013)
 function cup(){
  const tip=vec(-.05,-.079,.022).applyQuaternion(fingers.quaternion).add(fingers.position)
  v.setXYZ(0,-.05,-.059,.018);v.setXYZ(1,...start.toArray())
  v.setXYZ(2,...tip.toArray());v.setXYZ(3,-.041,-.1,.017)
  v.needsUpdate=true;web.computeVertexNormals();web.computeBoundingSphere()
  welt.position.lerpVectors(start,tip,.5)
  welt.scale.y=start.distanceTo(tip)
  welt.quaternion.setFromUnitVectors(up,tip.sub(start).normalize())
  binding.position.copy(welt.position);binding.position.z+=.004
  binding.quaternion.copy(welt.quaternion);binding.scale.copy(welt.scale)
 }
 cup()
 return {hand,fingers,cup}
}
