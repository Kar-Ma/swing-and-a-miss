import * as T from 'three'
import {scene,group,orb,rod,vec} from './world.js'
import {head,torso,shoe} from './people.js'
import {form} from './form.js'
import {rig,point,orient,solve,blend} from './rig.js'
import {gripRig} from './grip.js'
import {matchBall} from './ball.js'
import {clamp,smooth,mix} from './sim.js'

export const duration=2.54
export const steps=[0,.28,.56,.84,1.12,1.4,1.68,2.04,2.32,2.84]
const root=group(scene),body=rig(root),joint=body.bone
const pelvis=joint(root,'Pelvis'),spine=joint(pelvis,'Spine',0,.12),chest=joint(spine,'Chest',0,.12)
const neck=joint(chest,'Neck',0,.32)
const shirt=torso(chest);shirt.scale.set(.99,1.2,.98);shirt.position.y=-.269;shirt.rotation.y=Math.PI
const limbs=[],skin=0xa35636,white=0xfffae9
head(neck,false).rotation.y=Math.PI
form(pelvis,white,[[-.08,0,0],[-.062,.129,.104],[-.021,.17,.138],[.032,.174,.14],[.083,.17,.133],[.139,.164,.121],[.16,.124,.092]],.035)
form(pelvis,0xefe9dc,[[.061,.177,.14],[.07,.179,.141],[.087,.176,.138],[.09,.169,.13]],.018)
function sleeve(a,b,len,c,rows,fold=.04){
 const p=point(a)
 const arm=len===.335
 const shape=form(root,c,rows.map(([t,r,d=r])=>[
  p.y-t*(arm&&c===white?.86:1),r*(arm?.76:.93),d*(arm?.78:.95),p.x,p.z
 ]).reverse(),fold)
 body.skin(shape,v=>blend(a,b,p.y-v.y-len,.064))
}
for(const s of [-1,1]){
 const shoulder=joint(chest,'Shoulder'+s,s*.176,.163),elbow=joint(shoulder,'Elbow'+s,0,-.335),wrist=joint(elbow,'Wrist'+s,0,-.28)
 sleeve(shoulder,elbow,.335,skin,[[.09,.064],[.21,.062],[.298,.049],[.325,.047],[.345,.048],[.37,.053],[.415,.055],[.49,.044],[.575,.032],[.62,.029],[.64,0]],.006)
 sleeve(shoulder,elbow,.335,white,[[-.054,0],[-.038,.052],[-.01,.077],[.028,.087],[.08,.086],[.114,.087],[.146,.083],[.19,.079],[.197,.084],[.211,.083],[.213,.06]])
 rod(shoulder,0x353942,[0,-.169,0],[0,-.174,0],.066,undefined,32)
 if(s<0){
  orb(wrist,skin,0,-.044,0,.036,.064,.046)
  for(let i=0;i<4;i++)orb(wrist,skin,.008,-.096+.005*Math.abs(i-1),.02*i-.03,.024,.034,.012)
  orb(wrist,skin,.026,-.058,-.031,.02,.036,.022).rotation.z=.51
  rod(elbow,white,[0,-.198,0],[0,-.266,0],.044,.04)
 }
 const hip=joint(pelvis,'Hip'+s,.094*s,0),knee=joint(hip,'Knee'+s,0,-.446),ankle=joint(knee,'Ankle'+s,0,-.438)
 sleeve(hip,knee,.446,white,[[-.091,0],[-.063,.068,.084],[-.03,.094,.114],[.04,.113,.126],[.11,.107,.116],[.14,.11,.119],[.26,.094,.102],[.32,.096],[.34,.087],[.382,.093],[.42,.09],[.45,.086],[.48,.094],[.51,.086],[.56,.09],[.72,.071],[.791,.076],[.81,.068],[.86,.072],[.89,.064]])
 const boot=group(ankle,0,-.1,-.025);shoe(boot,0,0);boot.children[0].rotation.y=Math.PI
 limbs.push({s,shoulder,elbow,wrist,hip,knee,ankle})
}
body.bind()
const socket=group(limbs[1].wrist,0,.104,.052)
const fingers=gripRig(socket),leather=matchBall()
socket.add(leather)
const rot=(x,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
// Cubic interpolation through the gather, bound, brace and follow-through.
function curve(t,keys){
 let i=0
 while(i<keys.length-2&&t>keys[i+1][0])i++
 const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(i+2,keys.length-1)]
 const h=c[0]-b[0],u=clamp((t-b[0])/h)
 return mix(b[1],c[1],smooth(u))+u*(1-u)*h*((1-u)*(c[1]-a[1])/(c[0]-a[0])-u*(d[1]-b[1])/(d[0]-b[0]))
}
const travel=t=>curve(t,[[0,0],[1.68,7.14],[2.04,8.58],[2.32,9.78],[2.54,10.21],[2.84,11.23],[3.1,11.86]])
const offset=vec()
function animate(t){
 // Concentrate angular speed at release. The correction goes to zero at
 // contact and at either end of the arc, preserving root and foot timing.
 const relative=t-duration
 const armTime=t+1.04*relative*Math.exp(-((relative/.021)**2))
 const phase=(t-.055)*Math.PI/.28,run=1-smooth((t-1.54)/.39),arc=keys=>curve(t,keys)
 const stride=Math.cos(phase),turn=arc([[1.57,0],[1.98,-.84],[2.28,-.73],[2.46,-.38],[2.54,.23],[2.67,.88],[2.83,.77],[3.1,.38]])
 const lean=arc([[1.62,-.16],[2.04,.035],[2.31,.09],[2.46,-.065],[2.54,-.31],[2.67,-.74],[2.78,-.67],[3.1,-.34]])
 const bank=arc([[1.75,0],[2.21,-.18],[2.51,.285],[2.59,.18],[2.77,.28],[3.1,.08]])
 const h=mix(arc([[1.61,.934],[1.73,.878],[1.9,1.061],[2.08,.86],[2.23,.914],[2.34,.868],[2.51,.952],[2.72,.852],[2.89,.87],[3.1,.94]]),.912-.047*Math.cos(2*phase),run)
 pelvis.position.set(.03*stride*run,h,-travel(t))
 pelvis.rotation.y=turn*.44+.15*stride*run
 spine.rotation.set(lean*.46,turn*.26-.16*stride*run,bank*.5)
 chest.rotation.set(lean*.54,turn*.3-.18*stride*run,bank*.5)
 orient(neck,rot(-.035+.31*lean,turn*.16,bank*.23))
 const brace=smooth((t-2.27)/.27)
 for(const {s,hip,knee,ankle,shoulder,elbow,wrist} of limbs){
  const right=s>0
  let i=right?-1:0
  const contact=j=>steps[j]??j*.28
  while(contact(i+2)<=t)i+=2
  const a=contact(i),b=contact(i+2),stance=i===8?.28:i===6?.145:i===7?.13:.16
  const u=clamp((t-a-stance)/(b-a-stance)),lift=Math.sin(u*Math.PI)
  // Plant the front ankle on the popping crease with the heel behind it.
  const mark=j=>j===8&&offset.z?offset.z-18.91:travel(Math.max(0,contact(j)))+(j<0?j*1.19:0)+.29
  const z=mix(mark(i),mark(i+2),smooth(u)*.72+.28*u)-(i===7?.35:0)*lift
  const height=.104+lift*(.29+.13*Math.cos(u*Math.PI)+(i===6?.14:i===7?.1:0))
  const goal=vec(.112*s,height,-z).add(root.position)
  solve(hip,knee,ankle,goal,vec(s*.13,0,-1))
  orient(ankle,rot(-lift*(1.07+.45*Math.cos(Math.PI*u)),i===7?-.65*(1-u):-.08*s))
  const swing=right?curve(armTime,[[1.58,.1],[1.87,1.09],[2.04,.59],[2.21,-.1],[2.39,-1.41],[2.49,-2.56],[2.54,-3.52],[2.59,-4.55],[2.72,-5.92],[3.1,-6.47]]):
   arc([[1.57,0],[1.89,1.13],[2.16,2.95],[2.31,2.59],[2.49,.42],[2.69,-.74],[3.1,.24]])
  const bend=right?arc([[1.62,1.33],[1.98,1.81],[2.23,.35],[2.36,.055],[2.57,.025],[2.85,.88],[3.1,.61]]):
   arc([[1.62,1.45],[1.94,.97],[2.22,.19],[2.49,1.76],[2.74,1.04],[3.1,.76]])
  const angle=mix(swing,-.12+.58*s*stride,run)
  orient(shoulder,rot(angle,turn*.42,s*(.19+.13*(1-run))*(1-.83*brace)+(right?-.72*smooth((t-2.54)/.15):0)))
  elbow.rotation.x=mix(bend,1.48+.17*s*stride,run)
  if(right){
   wrist.rotation.set(curve(armTime,[[1.56,-2.86],[1.95,-3.15],[2.24,-3.34],[2.49,-2.79],[2.527,-2.77],[2.54,-3.035],[2.573,-3.68],[2.68,-3.21],[3.1,-3.2]]),-.05*run,-.1*run)
  }
 }
 fingers(1-smooth((t-2.519)/.037),t,true)
 return point(socket)
}
const release=vec(-.31,2.16,18.45)
// Fit the spine to the fixed launch height while keeping ground level at zero.
for(let i=0;i<3;i++)chest.position.y+=release.y-animate(duration).y
offset.copy(release).sub(animate(duration));root.position.copy(offset)
const shadowCanvas=document.createElement('canvas')
shadowCanvas.width=shadowCanvas.height=64
const ctx=shadowCanvas.getContext('2d'),fade=ctx.createRadialGradient(32,32,1,32,32,32)
fade.addColorStop(0,'#1c100ddb');fade.addColorStop(1,'#1c100d00')
ctx.fillStyle=fade;ctx.fillRect(0,0,64,64)
for(const l of limbs){
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false})
 l.shade=new T.Mesh(new T.PlaneGeometry(.41,.6),mat);l.shade.rotation.x=-Math.PI/2;root.add(l.shade)
}
export function bowl(t){
 root.visible=true
 const p=animate(t)
 for(const {ankle,shade} of limbs){
  const pos=point(ankle).sub(offset)
  shade.position.set(pos.x+.03,.008,pos.z-.03)
  shade.material.opacity=clamp(1.19-3.1*pos.y,.08,.92)
 }
 leather.visible=t<=duration
 return p
}
export function hideBowler(){root.visible=false;loose.visible=false}
const loose=matchBall()
scene.add(loose)
export function depart(camera,b,time,ratio){
 bowl(duration+time*.085);leather.visible=false
 loose.visible=true
 loose.position.set(b.x,b.y,b.z)
 loose.rotation.set(-.12,b.seam*.01745,-b.seam*.018)
 loose.children[0].rotation.x=b.spin
 const f=Math.tan(camera.fov*Math.PI/360)
 const d=.036/(Math.min(.29,ratio*.32)*f)
 const p=vec(0,d*f*.547,d).applyQuaternion(camera.quaternion).add(loose.position)
 camera.position.copy(p)
}
export const centre=()=>point(pelvis)
hideBowler()
export function actionTime(t){
 return curve(t,[[0,0],[1.22,1.46],[1.76,2.104],[2.04,2.368],[2.26,2.471],[2.45,2.52],[2.515,2.537],[2.54,2.54],[2.565,2.542]])
}
// Start on the line through both wickets. Keep yaw and roll fixed as the
// camera descends, centring the seam only during the delivery stride.
export function approach(camera,t,ratio){
 const a=actionTime(t),p=bowl(a)
 const descent=smooth((t-.35)/2.12)
 const portrait=ratio<.85
 camera.fov=mix(portrait?29:21,portrait?68:49,descent)
 camera.updateProjectionMatrix()
 camera.rotation.set(mix(portrait?-.228:-.183,-.088,descent),0,0,'YXZ')
 const f=Math.tan(camera.fov*Math.PI/360)
 const close=.036/Math.min(.29,ratio*.32)
 const line=smooth((t-.92)/1.21)
 const height=mix(1.95,1.13,smooth((t-.25)/1.57))
 const target=vec(release.x*line,mix(height,release.y,smooth((t-1.94)/.43)),offset.z-travel(a))
 target.z=mix(target.z,p.z,smooth((t-1.86)/.37))
 target.lerp(p,smooth((t-2.04)/.45))
 // Interpolate projected size independently of focal length.
 const wide=Math.max(2.49,.95/ratio)
 const push=curve(t,[[0,0],[.9,.073],[1.56,.225],[1.94,.39],[2.2,.575],[2.4,.797],[2.54,1],[2.68,1.04]])
 const span=wide*Math.pow(close/wide,push)
 camera.position.set(0,span*.547*smooth((t-2.33)/.21),span/f).applyQuaternion(camera.quaternion).add(target)
}
