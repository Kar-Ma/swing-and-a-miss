import {scene,camera,renderer,vec,lightPitch} from './world.js'
import {pose,field} from './people.js'
import {impact} from './impact.js'
import {afterContact,receive,broken} from './aftermath.js'
import {smooth,mix} from './sim.js'
import {bed} from './sound.js'
import {hush} from './radio.js'

// Keep the actual trajectory, including late player input. Never run the
// over or award a result again while scrubbing. Store only the last 7 m
// of the approach and the outcome, and release them with the over.
const clips=new WeakMap()
export function record(b){
 if(b.z>7)return
 let frames=clips.get(b)
 if(!frames){frames=[];clips.set(b,frames)}
 const prev=frames.at(-1)
 if(!b.end&&prev&&b.t-prev.t<.0024&&!!prev.hit===!!b.hit&&!!prev.bounce===!!b.bounce)return
 frames.push({...b,hit:b.hit&&{...b.hit},roll:b.roll&&{...b.roll}})
}
const $=id=>document.getElementById(id)
const seek=$('seek'),play=$('play')
let clip,playing,elapsed,length
const view=on=>{
 $('finish').hidden=$('action').hidden=on
 $('replayBar').hidden=$('replayTag').hidden=!on
}
function run(on){
 playing=on
 play.textContent=on?'Pause':elapsed>=length?'Again':'Play'
}
export function replay(b){
 clip=clips.get(b)
 elapsed=0
 length=clip.at(-1).stamp+.85
 $('replayTag').textContent='Replay   /   Ball 0'+(b.i+1)
 view(true);run(true);hush();bed(0,0)
 play.focus({preventScroll:true})
}
export function finishClip(b){
 const frames=clips.get(b)
 let stamp=0
 for(const [i,f] of frames.entries()){
  // Slow the bounce and bat crossing. Let the longer chase play faster.
  if(i)stamp+=(f.t-frames[i-1].t)*(f.hit?mix(9,3.8,smooth(f.age/.18)):10)
  f.stamp=stamp
 }
}
export function exitReplay(){
 clip=null;view(false);$('replay').focus({preventScroll:true})
}
export const replaying=()=>!!clip
$('return').onclick=exitReplay
play.onclick=()=>{if(elapsed>=length)elapsed=0;run(!playing)}
seek.oninput=()=>{elapsed=length*seek.valueAsNumber/1000;run(false)}
export function renderReplay(dt,ratio){
 if(playing)elapsed=Math.min(length,elapsed+dt)
 if(elapsed>=length)run(false)
 seek.value=Math.round(1000*elapsed/length)
 let lo=0,hi=clip.length
 while(hi-lo>1){
  const mid=(lo+hi)>>1
  if(clip[mid].stamp<=elapsed)lo=mid
  else hi=mid
 }
 const f=clip[lo],v=receive(f,Math.max(0,elapsed-f.stamp))
 const t=elapsed/length
 const wide=ratio<.85
 const chase=smooth((1.45-v.z)/4)
 const hit=broken(v)?smooth(v.age/.21):0
 const x=mix(v.x,0,hit),z=mix(v.z,0,hit)
 const y=Math.max(.31,mix(v.y,.51,hit))
 // Start square of the pitch, then turn behind an edge to see the take.
 const distance=(wide?2.45:1.98)+.62*hit
 const angle=1.28-.94*chase
 camera.position.set(x-distance*Math.sin(angle),y+.44+.33*chase,z+distance*Math.cos(angle))
 camera.lookAt(vec(x,y+.045,z))
 lightPitch(Math.max(0,z));impact(v,true);pose(v,t);field(v,t)
 afterContact(v,true,true)
 renderer.clear();renderer.render(scene,camera)
}
