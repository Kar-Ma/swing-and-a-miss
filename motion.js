import {bowl,hideBowler,centre,duration} from './bowler.js'
import {scene,camera,renderer,lightPitch} from './world.js'
import {pose,field} from './people.js'
import {delivery,tick,smooth,clamp} from './sim.js'
import {matchBall,turntable} from './ball.js'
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
let bowling=false,wicket=false
let catching='',studio=location.hash==='#ball'
function tab(h,full=false,mode=''){
 wicket=mode==='wicket'
 studio=mode==='ball'
 $('ball').setAttribute('aria-pressed',String(studio))
 catching=studio||wicket?'':mode
 for(const name of ['keeper','slip','wicket'])$(name).setAttribute('aria-pressed',String(mode===name))
 tilt=studio?0:.09;angle=wicket?2.88:studio?Math.PI/2:h?1.27:mode?.12:full?1.32:-1.05;bowling=full;hideBowler()
 $('bowler').setAttribute('aria-pressed',String(full))

 hand=h;t=0;play(true);size()
 $('batter').setAttribute('aria-pressed',String(!h&&!full&&!mode))
 $('hand').setAttribute('aria-pressed',String(h))
 $('hint').textContent=wicket?'Drag to orbit the stumps':studio?'Drag to rotate the ball':mode?'Drag to orbit the '+(mode==='slip'?'fielder':'keeper'):full?'Drag to orbit the bowler':h?'Drag to orbit the release':'Drag to orbit the batter'
 renderer.domElement.style.cursor=h?'default':'grab'
}
function play(p){playing=p;$('play').textContent=p?'Pause':'Play'}
$('batter').onclick=()=>tab(false)
$('bowler').onclick=()=>tab(false,true)
for(const name of ['keeper','slip','ball','wicket'])$(name).onclick=()=>tab(false,false,name)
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
 camera.aspect=innerWidth/innerHeight;camera.fov=hand?49:42;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
}
window.onresize=size;size()
let before=0
if(['ball','keeper','slip','wicket'].includes(location.hash.slice(1)))tab(false,false,location.hash.slice(1))
function draw(now){
 if(playing)t=(t+Math.min(60,now-before)*.001*speed/(studio||wicket?8:catching?2.45:bowling?3.1:hand?1.18:4.7))%1
 before=now
 $('scrub').value=Math.round(t*1000)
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
 }else if(catching){
  const x=catching==='keeper'?0:-1.7
  const u=smooth((t-.18)/.64),d=Math.max(2.42,1.66/camera.aspect)
  const shot={...frames[contact],hit:{type:'nick'},x:x-.48*(1-u),y:.59+.41*Math.sin(u*Math.PI),z:1.7-8.57*u,vx:.616,vz:-11}
  field(shot,t*2.45)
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
 lightPitch(hand?18:bowling?centre().z:catching?-7:0)
 renderer.clear();renderer.render(scene,camera)
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
