import {bowl,hideBowler,centre,duration} from './bowler.js'
import {scene,camera,renderer,orb} from './world.js'
import {pose,field} from './people.js'
import {delivery,tick,smooth,clamp} from './sim.js'
import {foreground} from './ball.js'
const $=id=>document.getElementById(id)
const ball=orb(scene,0x991422,0,0,0,.036)
const frames=[],b=delivery()
b.seam=0
while(!b.end){
 frames.push({...b,hit:b.hit&&{...b.hit}})
 tick(b)
}
const pitch=frames.findIndex(f=>f.bounce),contact=frames.findIndex(f=>f.hit)
let hand=false,t=.05,angle=-1.05,playing=true,speed=.5,tilt=.09,pointer=null
let bowling=false
let catching=''
function tab(h,full=false,mode=''){
 catching=mode
 for(const name of ['keeper','slip'])$(name).setAttribute('aria-pressed',String(mode===name))
 angle=mode?.12:full?1.32:-1.05;bowling=full;hideBowler()
 $('bowler').setAttribute('aria-pressed',String(full))

 hand=h;t=0;play(true)
 $('batter').setAttribute('aria-pressed',String(!h&&!full&&!mode))
 $('hand').setAttribute('aria-pressed',String(h))
 $('hint').textContent=mode?'Drag to orbit the '+(mode==='slip'?'fielder':'keeper'):full?'Drag to orbit the bowler':h?'Scrub to inspect the fingertips':'Drag to orbit the batter'
 renderer.domElement.style.cursor=h?'default':'grab'
}
function play(p){playing=p;$('play').textContent=p?'Pause':'Play'}
$('batter').onclick=()=>tab(false)
$('bowler').onclick=()=>tab(false,true)
for(const name of ['keeper','slip'])$(name).onclick=()=>tab(false,false,name)
$('hand').onclick=()=>tab(true)
$('play').onclick=()=>play(!playing)
$('rate').onclick=()=>{speed=speed===1?.25:speed*2;$('rate').textContent=speed+'×'}
$('scrub').oninput=e=>{play(false);t=e.target.value/1000}
window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();play(!playing)}}
const canvas=renderer.domElement
canvas.onpointerdown=e=>{if(hand)return;canvas.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY]}
canvas.onpointermove=e=>{if(pointer){angle-=(e.clientX-pointer[0])*.009;tilt=clamp(tilt+(e.clientY-pointer[1])*.005,-.19,.9);pointer=[e.clientX,e.clientY]}}
canvas.onlostpointercapture=()=>pointer=null
function size(){
 camera.aspect=innerWidth/innerHeight;camera.fov=hand?49:42;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
}
window.onresize=size;size()
let before=0
function draw(now){
 if(playing)t=(t+Math.min(60,now-before)*.001*speed/(catching?2.45:bowling?3.1:hand?1.18:4.7))%1
 before=now
 $('scrub').value=Math.round(t*1000)
 const index=Math.min(frames.length-1,Math.floor(t<.74?contact*t/.74:contact+(frames.length-contact)*(t-.74)/.26))
 const f=hand?frames[0]:frames[index]
 pose(f,hand?0:t*4.7);field(f)
 ball.visible=!hand;ball.position.set(f.x,f.y,f.z+.036*smooth((3.5-f.z)/1.75))
 if(catching){
  const x=catching==='keeper'?0:-1.7
  const u=smooth((t-.18)/.64),d=Math.max(2.42,1.66/camera.aspect)
  const shot={...frames[contact],hit:{type:'nick'},x:x-.48*(1-u),y:.59+.41*Math.sin(u*Math.PI),z:1.7-8.57*u,vx:.616,vz:-11}
  field(shot)
  ball.visible=u>.7
  ball.position.set(shot.x,shot.y,shot.z)
  camera.position.set(x+d*Math.sin(angle)*Math.cos(tilt),.66+d*Math.sin(tilt),-7.15+d*Math.cos(angle)*Math.cos(tilt))
  camera.lookAt(x,.66,-7.15)
  $('phase').textContent=t<.18?'Ready':u<.91?'Tracking the edge':'Gather'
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
  camera.position.set(-.31,2.1,18.55);camera.lookAt(0,.84,1)
  $('phase').textContent=t<.21?'Seam grip':t<.39?'Wrist opens':t<.56?'Finger extension':'Release'
 }else{
  const d=Math.max(3.21,2.47/camera.aspect)
  camera.position.set(.13+d*Math.sin(angle)*Math.cos(tilt),.83+d*Math.sin(tilt),1.1+d*Math.cos(angle)*Math.cos(tilt))
  camera.lookAt(.13,.83,1.1)
  $('phase').textContent=f.hit?'Follow-through':index>=pitch?'Downswing':f.z<8?'Front foot planted':f.z<13?'Stride':'Backlift'
 }
 renderer.clear();renderer.render(scene,camera)
 if(hand){
  const u=clamp((t-.18)/.6)
  foreground(renderer,{...f,seam:0,spin:Math.max(0,t-.57)*4.1},camera.aspect, 'run',1.8+t*.6,1-smooth(u),true)
 }
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
