import {broken,receive,afterContact,followEdge,wicketCamera} from './aftermath.js'
import {impact as pitchContact} from './impact.js'
import {bowl,hideBowler,centre,duration} from './bowler.js'
import {scene,camera,renderer,lightPitch} from './world.js'
import {pose,field} from './people.js'
import {delivery,tick,smooth,clamp} from './sim.js'
import {matchBall,turntable} from './ball.js'
import * as T from 'three'
import {matchBat} from './bat.js'
const showroom=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.01,6)
const key=new T.DirectionalLight(0xfff6eb,2.15)
key.position.set(-2,3,4)
showroom.add(key,new T.HemisphereLight(0xf0f6ff,0xffe6c6,1.52))
const bats=[0,Math.PI/2,Math.PI].map(yaw=>{
 const pivot=new T.Group()
 showroom.add(pivot)
 matchBat(pivot).position.y=.2955
 return {pivot,yaw}
})
function displayBats(){
 const span=Math.max(.69,.32/camera.aspect)
 lens.left=-(lens.right=span*camera.aspect)
 lens.bottom=-(lens.top=span)
 lens.position.z=2;lens.updateProjectionMatrix()
 showroom.environment=scene.environment;showroom.environmentIntensity=.22
 for(const [i,{pivot,yaw}] of bats.entries()){
  pivot.position.x=(i-1)*Math.min(.29,lens.right*.62)
  pivot.rotation.set(tilt,yaw+angle+t*2*Math.PI,0,'XYZ')
 }
 renderer.setClearColor(0x10232b);renderer.clear();renderer.render(showroom,lens)
}
const $=id=>document.getElementById(id)
const ball=matchBall();scene.add(ball)
const frames=[],b=delivery()
b.seam=0
while(!b.end){
 frames.push({...b,hit:b.hit&&{...b.hit}})
 tick(b)
}
const pitch=frames.findIndex(f=>f.bounce),contact=frames.findIndex(f=>f.hit)
let hand=false,t=.05,angle=-1.05,playing=true,speed=.5,tilt=.09,pointer=null
const examples=['bowled','played','edge'],clips={},target=new T.Vector3()
let replay=''
function clip(name){
 if(clips[name])return clips[name]
 const shot=name==='edge'?delivery():delivery(2,-1)
 const seam={edge:-10,bowled:10,played:9}[name],samples=[]
 while(!shot.end){
  if(!shot.bounce)shot.seam=Math.sign(seam)*Math.min(Math.abs(seam),1+shot.t/.085*10)
  tick(shot)
  if(shot.hit)samples.push({...shot,hit:{...shot.hit}})
 }
 return clips[name]=samples
}
function showReplay(){
 const samples=clip(replay)
 const frame=samples[Math.floor((samples.length-1)*Math.min(1,t*1.14))]
 pose(frame,t);field(frame,t)
 ball.visible=false
 afterContact(frame,true);pitchContact(frame,true)
 if(broken(frame))wicketCamera(camera,target,frame,camera.aspect)
 else followEdge(camera,target,frame,camera.aspect)
 camera.lookAt(target)
 $('phase').textContent=broken(frame)?frame.age<.12?'Impact':'Bails off':frame.end==='short'?'Stopped short':frame.roll?'Rolling':frame.grounded?'Fell short':'Edge'
 lightPitch(0);renderer.clear();renderer.render(scene,camera)
}
let batView=false,bowling=false,wicket=false
function diveClip(i,seam){
 const shot=delivery(i,1),frames=[]
 while(!shot.end){
  if(!shot.bounce)shot.seam=seam
  tick(shot)
  if(shot.hit)frames.push({...shot})
 }
 return frames
}
const dives={keeper:diveClip(0,-5.1),slip:diveClip(2,-4.8)}
const catchingWrists=[]
scene.traverse(o=>{if(o.userData.catcher!==undefined)catchingWrists.push(o)})
let hands=false
function inspectHands(){
 const keeper=catching==='keeper',focus=new T.Vector3()
 for(const wrist of catchingWrists){
  if(wrist.userData.catcher===(keeper?0:-1.7))
   focus.addScaledVector(wrist.localToWorld(new T.Vector3(0,keeper?-.11:-.095,.032)),.5)
 }
 const d=Math.max(.46,(keeper?.57:.44)/camera.aspect)
 const pitch=Math.max(Math.asin(clamp((.033-focus.y)/d,-1,1)),tilt)
 camera.position.set(d*Math.sin(angle)*Math.cos(pitch),d*Math.sin(pitch),d*Math.cos(angle)*Math.cos(pitch)).add(focus)
 camera.lookAt(focus)
}
let diving=false,lowTake=false,catching='',studio=location.hash==='#ball'
function tab(h,full=false,mode=''){
 replay=examples.includes(mode)?mode:''
 if(replay)mode='wicket'
 afterContact(b,false);pitchContact(b,false)
 $('replays').hidden=mode!=='wicket'
 for(const id of ['still',...examples])$(id).setAttribute('aria-pressed',String((replay||'still')===id))
 batView=mode==='bat'
 wicket=mode==='wicket'
 studio=mode==='ball'
 $('ball').setAttribute('aria-pressed',String(studio))
 catching=studio||batView||wicket?'':mode
 $('takes').hidden=!catching
 hands=false;$('hands').setAttribute('aria-pressed','false')
 for(const name of ['keeper','slip','bat','wicket'])$(name).setAttribute('aria-pressed',String(mode===name))
 tilt=studio||batView?0:.09;angle=batView?0:wicket?2.88:studio?Math.PI/2:h?1.27:mode?.12:full?1.32:-1.05;bowling=full;hideBowler()
 $('bowler').setAttribute('aria-pressed',String(full))

 hand=h;t=0;play(true);size()
 $('batter').setAttribute('aria-pressed',String(!h&&!full&&!mode))
 $('hand').setAttribute('aria-pressed',String(h))
 $('hint').textContent=replay?'Scrub to replay':batView?'Drag to rotate the bat':wicket?'Drag to orbit the stumps':studio?'Drag to rotate the ball':mode?'Drag to orbit the '+(mode==='slip'?'fielder':'keeper'):full?'Drag to orbit the bowler':h?'Drag to orbit the release':'Drag to orbit the batter'
 renderer.domElement.style.cursor=h||replay?'default':'grab'
}
function play(p){playing=p;$('play').textContent=p?'Pause':'Play'}
$('batter').onclick=()=>tab(false)
$('bowler').onclick=()=>tab(false,true)
for(const name of ['keeper','slip','ball','bat','wicket'])$(name).onclick=()=>tab(false,false,name)
for(const id of examples)$(id).onclick=()=>tab(false,false,id)
$('still').onclick=()=>tab(false,false,'wicket')
for(const id of ['waist','low','dive'])$(id).onclick=()=>{
 diving=id==='dive'
 lowTake=id==='low'
 for(const height of ['waist','low','dive'])$(height).setAttribute('aria-pressed',String(height===id))
 t=0;play(true)
}
$('hands').onclick=()=>{
 hands=!hands
 $('hands').setAttribute('aria-pressed',String(hands))
 tilt=hands?.51:.09;angle=hands?0:.12
}
$('hand').onclick=()=>tab(true)
$('play').onclick=()=>play(!playing)
$('rate').onclick=()=>{speed=speed===1?.25:speed*2;$('rate').textContent=speed+'×'}
$('scrub').oninput=e=>{play(false);t=e.target.value/1000}
window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();play(!playing)}}
const canvas=renderer.domElement
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY]}
canvas.onpointermove=e=>{if(pointer){angle-=(e.clientX-pointer[0])*.009;tilt=clamp(tilt+(e.clientY-pointer[1])*.005,-.19,.9);pointer=[e.clientX,e.clientY]}}
canvas.onlostpointercapture=()=>pointer=null
function size(){
 camera.aspect=innerWidth/innerHeight;camera.fov=replay?(camera.aspect<.85?68:49):hand?49:42;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
}
window.onresize=size;size()
let before=0
function openStudy(){
 const mode=location.hash.slice(1)
 if(['keeper-hands','slip-hands'].includes(mode)){
  tab(false,false,mode.split('-')[0]);$('waist').click();$('hands').click()
  t=.82;play(false);return
 }
 if(['keeper-dive','slip-dive'].includes(mode)){
  tab(false,false,mode.split('-')[0]);$('dive').click();return
 }
 if([...examples,'ball','keeper','slip','bat','wicket'].includes(mode))tab(false,false,mode)
 else if(!mode)tab(false)
}
window.addEventListener('hashchange',openStudy)
if(location.hash)openStudy()
function draw(now){
 if(playing)t=(t+Math.min(60,now-before)*.001*speed/(replay?1.8:batView?14:studio||wicket?8:catching?2.45:bowling?3.1:hand?1.18:4.7))%1
 before=now
 $('scrub').value=Math.round(t*1000)
 if(replay){showReplay();requestAnimationFrame(draw);return}
 if(batView){
  $('phase').textContent='XI Pro'
  displayBats()
  requestAnimationFrame(draw);return
 }
 if(studio){
  $('phase').textContent='Match ball'
  turntable(renderer,camera.aspect,2*Math.PI*t,angle,tilt)
  requestAnimationFrame(draw);return
 }
 const index=Math.min(frames.length-1,Math.floor(t<.74?contact*t/.74:contact+(frames.length-contact)*(t-.74)/.26))
 const f=hand?frames[0]:frames[index]
 pose(f,hand?0:t*4.7);field(f)
 ball.children[0].rotation.x=f.spin;ball.visible=!hand;ball.position.set(f.x,f.y,f.z+.036*smooth((3.5-f.z)/1.75))
 if(wicket){
  ball.visible=false
  const zoom=smooth((.5-.5*Math.cos(t*2*Math.PI)-.12)/.76)
  const d=(1.54-1.08*zoom)*Math.max(1,.54/camera.aspect),y=.36+.31*zoom
  camera.position.set(d*Math.sin(angle)*Math.cos(tilt),y+d*Math.sin(tilt),d*Math.cos(angle)*Math.cos(tilt))
  camera.lookAt(0,y,0)
  $('phase').textContent=zoom>.74?'Bails':'Stumps'
 }else if(catching&&diving){
  const frames=dives[catching],u=clamp((t-.09)/.61)
  const shot=receive(frames[Math.floor(u*(frames.length-1))],Math.max(0,(t-.70)*1.95))
  field(shot,t*2.45)
  ball.visible=u>.66
  ball.position.set(shot.x,shot.y,shot.z)
  ball.children[0].rotation.x=shot.spin
  const x=catching==='keeper'?-.32:-1.55,d=Math.max(2.94,1.67/camera.aspect)
  camera.position.set(x+d*Math.sin(angle)*Math.cos(tilt),.53+d*Math.sin(tilt),-7.15+d*Math.cos(angle)*Math.cos(tilt))
  camera.lookAt(x,.53,-7.15)
  $('phase').textContent=t<.23?'Set':t<.42?'Push off':t<.70?'Dive':t<.88?'Gather':'Landing'
 }else if(catching){
  const x=catching==='keeper'?0:-1.7
  const u=smooth((t-.18)/.64),d=Math.max(2.42,1.66/camera.aspect)
  const shot=receive({...frames[contact],hit:{type:'nick'},x:x+(catching==='keeper'?-.29:.27)-.48*(1-u),y:.59+.41*Math.sin(u*Math.PI)-(lowTake?.49*u:0),z:1.7-8.7*u,vx:.607,vz:-11,grounded:false},(t-.82)*1.8)
  field(shot,t*2.45)
  ball.visible=u>.7
  ball.position.set(shot.x,shot.y,shot.z)
  const focus=lowTake?.39:.66
  camera.position.set(x+d*Math.sin(angle)*Math.cos(tilt),focus+d*Math.sin(tilt),-7.15+d*Math.cos(angle)*Math.cos(tilt))
  camera.lookAt(x,focus,-7.15)
  $('phase').textContent=t<.18?'Ready':u<.999?'Tracking the edge':t<.96?'Gather':'Held'
 }else if(bowling){
  const sec=t*3.1
  bowl(sec)
  const c=centre(),d=Math.max(4.75,3.54/camera.aspect)
  camera.position.set(c.x+d*Math.sin(angle)*Math.cos(tilt),1.1+d*Math.sin(tilt),c.z+d*Math.cos(angle)*Math.cos(tilt))
  camera.lookAt(c.x,1.1,c.z)
  ball.visible=sec>duration
  const age=Math.max(0,sec-duration)
  ball.position.set(-.31+age*.6,2.16-3.85*age-4.905*age*age,18.45-37*age)
  $('phase').textContent=sec<1.68?'Run-up':sec<2.04?'Gather':sec<2.32?'Back foot lands':sec<2.49?'Front foot braces':sec<2.59?'Release':'Follow-through'
 }else if(hand){
  // Magnify the final 55 ms of the same delivery used by the game.
  const sec=duration+(t-.62)*.055
  const palm=bowl(sec),age=Math.max(0,sec-duration)
  const d=Math.max(.56,.5/camera.aspect)
  ball.visible=sec>duration
  ball.position.set(-.31+age*.6,2.16-3.85*age-4.905*age*age,18.45-37*age)
  ball.children[0].rotation.x=age*16*Math.PI
  const focus=palm.clone().lerp(ball.position,.36*smooth(age/.02))
  camera.position.set(focus.x+d*Math.sin(angle)*Math.cos(tilt),focus.y+d*Math.sin(tilt),focus.z+d*Math.cos(angle)*Math.cos(tilt))
  camera.lookAt(focus)
  $('phase').textContent=t<.30?'Arm drive':t<.62?'Wrist snap':t<.79?'Release':'Follow-through'
 }else{
  const d=Math.max(3.21,2.47/camera.aspect)
  camera.position.set(.13+d*Math.sin(angle)*Math.cos(tilt),.83+d*Math.sin(tilt),1.1+d*Math.cos(angle)*Math.cos(tilt))
  camera.lookAt(.13,.83,1.1)
  $('phase').textContent=f.hit?'Follow-through':index>=pitch?'Downswing':f.z<8?'Front foot planted':f.z<13?'Stride':'Backlift'
 }
 if(catching&&hands)inspectHands()
 lightPitch(hand?18:bowling?centre().z:catching?-7:0)
 renderer.clear();renderer.render(scene,camera)
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
