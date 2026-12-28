import {impact as pitchContact} from './impact.js'
import {duration,steps,actionTime,approach,depart,hideBowler} from './bowler.js'
import {scene,camera,renderer,bails,bailHeight,bailOffset,vec,lightPitch} from './world.js'
import {pose,field} from './people.js'
import {foreground} from './ball.js'
import {runUp,hush,silence} from './radio.js'
import {review,wicket} from "./booth.js"
import {expectation,delivery,tick,step,clamp,smooth,mix} from './sim.js'
import {startSound,bed,strike,mute,toggleCrowd} from './sound.js'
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
const help=touch?'Drag sideways for seam · Drag up or down for spin':'← →  Seam angle　 ↑ ↓  Spin　 ·　 Space to bowl'
$('hint').textContent=touch?'Drag sideways to swing • Up or down for spin':'← →   Adjust seam　　　 ↑ ↓   Adjust spin'
$('go').textContent='Bowl first ball  →'
$('crowd').onclick=()=>{
 const on=toggleCrowd()
 $('crowd').setAttribute('aria-pressed',String(on))
 $('crowd').textContent=on?'Crowd on':'Crowd off'
 $('crowd').blur()
}
$('mute').onclick=()=>{const off=mute();silence(off);$('wave').setAttribute('d',off?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8M18 5q7 7 0 14');$('mute').blur()}
function start(){
 if(state!=='intro'&&state!=='end')return
 startSound()
 if(results.length===6||wicket(b.end)){results=[];memory=0}
 runUp(results.length)
 b=delivery(results.length,memory);clock=acc=0;lastFoot=-1;state='run';drag=null;dots()
 $('intro').hidden=$('finish').hidden=$('action').hidden=true;$('meters').hidden=false
 $('count').textContent='Ball 0'+(results.length+1)
 $('balls').title='Current over'
 $('cue').textContent=Math.abs(memory)>.78?(memory<0?'EXPECTING OUTSWING':'EXPECTING INSWING'):'RUN-UP'
}
$('go').onclick=start
function end(){
 state='end';clock=0;results.push(b);dots()
 const win=wicket(b.end),over=win||results.length===6
 memory=expectation(results)
 $('meters').hidden=true;$('finish').hidden=$('action').hidden=false
 $('tag').textContent=(win?'Wicket  /  ':over?'Over complete  /  ':'No wicket  /  ')+'Ball '+results.length+' of 6'
 review(results,memory)
 $('go').textContent=over?'Bowl another over  →':'Next ball  →';$('help').textContent='Select a ball to replay the call'+(touch?'':'   ·   Space to bowl')
 strike(win?153:103,.22,win?.38:.16)
}
function steer(x,r){if(state!=='flight'||b.bounce)return;b.seam=clamp(b.seam+x,-18,18);b.rps=clamp(b.rps+r,5,15)}
window.onkeydown=e=>{
 if(e.target.tagName==='BUTTON'&&e.target.id!=='go'&&e.code==='Enter')return
 if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat)start()}
 if(!e.code.startsWith('Arrow'))return
 e.preventDefault();if(e.repeat)return
 held.add(e.code);steer(+ (e.code==='ArrowRight')-(e.code==='ArrowLeft'),+(e.code==='ArrowUp')-(e.code==='ArrowDown'))
}
window.onkeyup=e=>held.delete(e.code);window.onblur=()=>held.clear()
window.onpointerdown=e=>{if(e.target===renderer.domElement)drag=[e.clientX,e.clientY]}
window.onpointermove=e=>{if(drag){steer((e.clientX-drag[0])*42/innerWidth,(drag[1]-e.clientY)*23/innerHeight);drag=[e.clientX,e.clientY]}}
window.onpointerup=window.onpointercancel=()=>drag=null
const key=name=>Number(held.has('Arrow'+name))
let impact=''
const aim=vec()
function frame(now){
 const dt=clamp((now-prev)/1000,0,.085);prev=now;time+=dt;clock+=dt
 if(state==='intro'){
  camera.position.set(-.65+.09*Math.sin(time*.49),.72,5.55);aim.set(0,1.12,1)
  b.z=18.45
 }else if(state==='run'){
  const shot=Math.min(clock,duration),p=shot/duration
  const foot=steps.filter(x=>x<=actionTime(shot)).length
  if(foot!==lastFoot){strike(foot===9?64:77,.24,foot===9?.61:.46);lastFoot=foot}
  approach(camera,shot,ratio)
  if(p>.7)$('cue').textContent='GET READY'
  if(clock>=duration){hideBowler();hush();state='flight';clock=0;impact='';strike(282,.16,.29)}
 }
 if(state==='flight'){
  steer((key('Right')-key('Left'))*dt*10,(key('Up')-key('Down'))*dt*4)
  acc+=(clock===0?0:dt)*(b.hit?.205:b.bounce?.091:.085)
  while(acc>=step&&!b.end){
   const bounced=b.bounce
   tick(b);acc-=step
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
   if(impact==='inside'||impact==='nick'||impact==='miss'){
    const wicketPass=smooth((1.45-b.z)/1.15)*(1-smooth(-b.z/.7))
    camera.position.x-=wicketPass*.18
    aim.x-=wicketPass*.10
   }
   if(['block','pad','lbw','batpad','wood','played'].includes(impact)){
    if(impact==='played'||impact==='wood'){
     camera.position.set(mix(b.x-(impact==='played'?.18:0),-.77,f),mix(b.y+.05,.69,f),mix(b.z+.2,1.07,f))
    }else{
     camera.position.z+=f*.63;camera.position.y+=f*.15
    }
    aim.set(impact==='wood'||impact==='played'?0:b.x*.36,.51,Math.min(b.z-.4,0))
   }
  }
  if(b.end){if(['keeper','slip','miss'].includes(b.end))strike(162,.23,.7);end()}
 }
 if(state==='end'){
  camera.position.set(-1.45,.75,5.24);aim.set(0,1.25,1.15)
 }
 for(let i=0;i<2;i++){
  const m=bails[i],s=i?1:-1,t=['wood','played'].includes(b.hit?.type)?b.age:0
  m.position.set(s*(bailOffset+t*2),bailHeight+t*(3+i)-4.9*t*t,-t*2);m.rotation.set(0,t*11,s*t*17)
 }
 $('readout').hidden=$('hint').hidden=state==='run'||!!b.bounce
 $('angle').textContent=Math.abs(b.seam)<.45?'Upright':Math.abs(b.seam).toFixed(0)+'° '+(b.seam<0?'out':'in')
 $('rpm').textContent=Math.round(Math.abs(b.rps)*60)+' rpm'
 bed(state==='flight'&&!b.hit?.7+Math.abs(b.rps)*.024:state==='run'?.22:0,state==='end'&&wicket(b.end)?Math.max(0,1-clock*.28):0)
 pitchContact(b,state==='flight');pose(b,time);field(b,time);if(state!=='run')camera.lookAt(aim)
 const separating=state==='flight'&&clock<.125
 if(separating)depart(camera,b,clock,ratio)
 else if(state!=='run')hideBowler()
 lightPitch(state==='run'?Math.min(29,camera.position.z-1.6):state==='flight'?Math.max(0,b.z-1.6):0)
 renderer.clear();renderer.render(scene,camera);if(!separating&&state!=='run')foreground(renderer,b,ratio,state,time,state==='flight'?smooth((clock-.125)/.52):1)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
