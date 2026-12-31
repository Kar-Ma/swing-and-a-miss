import {offerFeedback} from './feedback.js'
import {record,finishClip,replay,replaying,exitReplay,renderReplay} from './replay.js'
import {watch} from './umpire.js'
import {impact as pitchContact} from './impact.js'
import {duration,steps,actionTime,approach,depart,hideBowler} from './bowler.js'
import {scene,camera,renderer,vec,lightPitch} from './world.js'
import {pose,field} from './people.js'
import {broken,edged,collecting,receive,afterContact,followEdge,wicketCamera} from './aftermath.js'
import {foreground} from './ball.js'
import {runUp,hush,silence} from './radio.js'
import {review,wicket} from "./booth.js"
import {bounceExpectation,expectation,delivery,tick,step,clamp,smooth,mix} from './sim.js'
import {audioContext,startSound,bed,strike,mute,toggleCrowd} from './sound.js'
const $=id=>document.getElementById(id)
let state='intro',b=delivery(),time=0,clock=0,prev=0,acc=0,memory=0,results=[],held=new Set(),lastFoot=-1,drag,ratio
function size(){
 ratio=innerWidth/innerHeight;camera.aspect=ratio;camera.fov=ratio<.85?68:49;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
}
size();window.onresize=size
function dots(){
 $('balls').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(results[i]?wicket(results[i].end)?'win':'used':i===results.length&&!wicket(b.end)?'current':'')+'"></i>').join('')
}
dots()
const touch=matchMedia('(pointer:coarse)').matches
const rules=$('rules')
let resumed=false
function showGuide(){
 const live=state==='flight'||state==='run'
 if(rules.open||replaying())return
 held.clear();drag=null
 if(live)audioContext()?.suspend()
 $('howTitle').textContent=live?'Game paused':'You’re the ball.'
 rules.querySelector('button').textContent=live?'Resume':'Got it'
 rules.showModal()
}
rules.onclose=()=>{
 resumed=true
 if(state==='flight'||state==='run')audioContext()?.resume()
}
$('pause').onclick=$('guide').onclick=showGuide
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&(state==='flight'||state==='run'))showGuide()
})
$('replay').onclick=()=>replay(results[Number(document.querySelector('#strip .selected').dataset.ball)])
$('controls').textContent=touch?'After release, drag sideways to swing. Drag up for more bounce or down to skid. Control ends at the bounce.':'After release, use ← → for swing and ↑ ↓ for bounce. Tap for small changes or hold for more. Control ends at the bounce.'
$('help').textContent=touch?'After release, drag to steer the ball':'After release   ·   ← → Swing    ↑ ↓ Bounce'
$('hint').textContent=touch?'Drag sideways to swing • Up for bounce, down for skid':'← →   Adjust seam　　　 ↑ More bounce   ↓ More skid'
$('go').textContent='Bowl first ball  →'
$('crowd').onclick=()=>{
 const on=toggleCrowd()
 $('crowd').setAttribute('aria-pressed',String(on))
 $('crowd').textContent=on?'Crowd on':'Crowd off'
 $('crowd').blur()
}
$('mute').onclick=()=>{const off=mute();$('mute').setAttribute('aria-pressed',String(off));silence(off);$('wave').setAttribute('d',off?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8M18 5q7 7 0 14');$('mute').blur()}
function start(){
 if(state!=='intro'&&state!=='end')return
 startSound()
 if(results.length===6||wicket(b.end)){results=[];memory=0}
 runUp(results.length)
 b=delivery(results.length,memory,bounceExpectation(results));clock=acc=0;lastFoot=-1;state='run';drag=null;dots()
 $('pause').hidden=false
 $('intro').hidden=$('finish').hidden=$('action').hidden=true;$('meters').hidden=false
 $('count').textContent='Ball 0'+(results.length+1)
 $('balls').title='Current over'
 $('cue').textContent=b.bounceRead>.85?'EXPECTING EXTRA BOUNCE':Math.abs(memory)>.78?(memory<0?'EXPECTING OUTSWING':'EXPECTING INSWING'):'RUN-UP'
}
$('go').onclick=start
function end(){
 $('pause').hidden=true
 finishClip(b)
 $('guide').hidden=true;$('replay').hidden=false
 state='end';clock=0;results.push(b);dots()
 const win=wicket(b.end),over=win||results.length===6
 memory=expectation(results)
 $('meters').hidden=true;$('finish').hidden=$('action').hidden=false
 $('tag').textContent=(win?'Wicket  /  ':over?'Over complete  /  ':'No wicket  /  ')+'Ball '+results.length+' of 6'
 review(results,memory)
 offerFeedback(over)
 $('go').textContent=over?'Bowl another over  →':'Next ball  →';$('help').textContent='Select a ball to review'+(touch?'':'   ·   Space to bowl')
 strike(win?153:103,.22,win?.38:.16)
}
function steer(x,r){if(state!=='flight'||b.bounce||rules.open)return;b.seam=clamp(b.seam+x,-18,18);b.rps=clamp(b.rps+r,5,15)}
window.onkeydown=e=>{
 if($('feedback').open)return
 if(rules.open){
  if(e.code==='KeyP'&&!e.repeat)rules.close()
  return
 }
 if((state==='run'||state==='flight')&&(e.code==='Escape'||e.code==='KeyP')){
  if(!e.repeat)showGuide()
  return
 }
 if(replaying()){
  if(e.code==='Escape')exitReplay()
  else if(e.code==='Space'&&e.target!==$('return')){e.preventDefault();if(!e.repeat)$('play').click()}
  return
 }
 if(e.target.tagName==='BUTTON'&&e.target.id!=='go'&&e.code==='Space'&&e.target.matches(':focus-visible'))return
 if(e.target.tagName==='BUTTON'&&e.target.id!=='go'&&e.code==='Enter')return
 if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)start()}
 if(!e.code.startsWith('Arrow'))return
 e.preventDefault();if(e.repeat)return
 held.add(e.code);steer(+ (e.code==='ArrowRight')-(e.code==='ArrowLeft'),+(e.code==='ArrowUp')-(e.code==='ArrowDown'))
}
window.onkeyup=e=>held.delete(e.code);window.onblur=()=>{held.clear();drag=null}
window.onpointerdown=e=>{if(e.target===renderer.domElement)drag=[e.clientX,e.clientY]}
window.onpointermove=e=>{if(drag){steer((e.clientX-drag[0])*42/innerWidth,(drag[1]-e.clientY)*23/innerHeight);drag=[e.clientX,e.clientY]}}
window.onpointerup=window.onpointercancel=()=>drag=null
const key=name=>Number(held.has('Arrow'+name))
let impact='',hold=0
const aim=vec()
function frame(now){
 if(rules.open||$('feedback').open){requestAnimationFrame(frame);return}
 const dt=resumed?0:clamp((now-prev)/1000,0,.085);prev=now;resumed=false
 if(replaying()){renderReplay(dt,ratio);requestAnimationFrame(frame);return}
 time+=dt;clock+=dt
 if(state==='intro'){
  camera.position.set(-.65+.09*Math.sin(time*.49),.72,5.55);aim.set(0,1.12,1)
  b.z=18.45
 }else if(state==='run'){
  const shot=Math.min(clock,duration),p=shot/duration
  const foot=steps.filter(x=>x<=actionTime(shot)).length
  if(foot!==lastFoot){strike(foot===9?64:77,.24,foot===9?.61:.46);lastFoot=foot}
  approach(camera,shot,ratio);watch(shot)
  if(p>.7)$('cue').textContent='GET READY'
  if(clock>=duration){hideBowler();hush();state='flight';clock=0;impact='';hold=0;strike(282,.16,.29)}
 }
 if(state==='flight'){
  steer((key('Right')-key('Left'))*dt*10,(key('Up')-key('Down'))*dt*4)
  // Slow the flight enough for a human to steer. Accumulate simulation
  // time separately so every screen advances the same fixed-size steps.
  const rate=broken(b)?.21+.49*smooth(b.age/.32):b.hit?.205:b.bounce?.091:.085
  acc+=(clock===0?0:dt)*rate
  while(acc>=step&&!b.end){
   const bounced=b.bounce,grounded=b.grounded
   tick(b);record(b);acc-=step
   if(!grounded&&b.grounded&&edged(b))strike(90,.13,.28)
   if(!bounced&&b.bounce)strike(109,.25,.83)
   if(b.hit&&impact!==b.hit.type){
    impact=b.hit.type
    if(impact==='wood'||impact==='played'){strike(498,.35,.68);setTimeout(()=>strike(866,.16,.4),72)}
    else if(impact!=='miss')strike(['pad','lbw','batpad'].includes(impact)?105:impact==='nick'?1140:353,.19,.61)
   }
  }
  $('cue').textContent=b.hit?'':b.bounce?'':clock<1.6?'YOU’RE IN CONTROL':''
  camera.position.set(b.x,Math.max(.093,b.y+.054),b.z+.205)
  if(clock<.55){
   const f=Math.tan(camera.fov*Math.PI/360),d=.036/(Math.min(.29,ratio*.32)*f)
   camera.position.lerp(vec(b.x,b.y+d*(f*.547+.083),b.z+d),1-smooth((clock-.22)/.33))
  }
  const close=smooth((3.4-b.z)/2.3)
  aim.set(b.x+b.vx*.028,mix(.68,b.y+.09,close),Math.min(1,b.z-1))
  if(b.hit){
   const f=smooth(b.age/.125)
   aim.set(b.x+clamp(b.vx*.15,-.5,.5)*f,b.y+.095,b.z-1)
   if(edged(b)||collecting(b))followEdge(camera,aim,receive(b,hold),ratio)
   else if(broken(b))wicketCamera(camera,aim,b,ratio)
   else{
    camera.position.z+=f*.63;camera.position.y+=f*.15
    aim.set(b.x*.36,.51,Math.min(b.z-.4,0))
   }
  }
  if(b.end){
   if(!hold&&['keeper','slip','miss','leave'].includes(b.end))strike(162,.23,.7)
   hold+=dt
   const caught=b.end==="keeper"||b.end==="slip"
   if(hold>=(receive(b,hold).dive?.65:caught?.5:(broken(b)||edged(b)||collecting(b))?.32:0)){
    end()
   }
  }
 }
 if(state==='end'){
  camera.position.set(-1.45,.75,5.24);aim.set(0,1.25,1.15)
 }
 const visual=receive(b,Math.max(0,hold-dt))
 afterContact(visual,state==='flight')
 $('readout').hidden=$('hint').hidden=state==='run'||!!b.bounce
 $('curve').value=Math.abs(b.seam);$('spin').value=b.rps*60
 $('angle').textContent=Math.abs(b.seam)<.45?'Upright':Math.abs(b.seam).toFixed(0)+'° '+(b.seam<0?'out':'in')
 $('rpm').textContent=Math.round(Math.abs(b.rps)*60)+' rpm'
 bed(state==='flight'&&!b.hit?.7+Math.abs(b.rps)*.024:state==='run'?.22:0,state==='end'&&wicket(b.end)?Math.max(0,1-clock*.28):0)
 pitchContact(b,state==='flight');pose(b,time);field(visual,time);if(state!=='run')camera.lookAt(aim)
 const separating=state==='flight'&&clock<.125
 if(separating)depart(camera,b,clock,ratio)
 else if(state!=='run')hideBowler()
 lightPitch(state==='run'?Math.min(29,camera.position.z-1.6):state==='flight'?Math.max(0,b.z-1.6):0)
 renderer.clear();renderer.render(scene,camera);if(!separating&&state!=='run'&&!edged(b)&&!collecting(b)&&!broken(b))foreground(renderer,b,ratio,state,time,state==='flight'?smooth((clock-.125)/.52):1)
 if($('boot'))$('boot').remove()
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
