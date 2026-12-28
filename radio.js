import clips from './clips.js'
import {audioContext} from './sound.js'

const cache=new Map()
let active=[],enabled=true,muted=false
const toggle=document.getElementById('voice')
function decode(id,ac){
 if(!cache.has(id)){
  const pcm=atob(clips[id])
  const buf=ac.createBuffer(1,pcm.length/2,24000),data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++){
   const n=pcm.charCodeAt(2*i)+256*pcm.charCodeAt(2*i+1)
   data[i]=(n<32768?n:n-65536)/32768
  }
  cache.set(id,buf)
 }
 return cache.get(id)
}
export function hush(){
 for(const {src,gain} of active){
  const t=src.context.currentTime
  gain.gain.setTargetAtTime(0,t,.007)
  src.stop(t+.04)
 }
 active=[]
}
export function silence(value){muted=value;if(value)hush()}
export function broadcast(ids,delay=.08){
 hush()
 if(!enabled||muted||!ids?.length)return
 const ac=audioContext()
 if(!ac)return
 let when=ac.currentTime+delay
 for(const id of ids){
  const src=ac.createBufferSource(),gain=ac.createGain()
  src.buffer=decode(id,ac)
  gain.gain.value=.78
  src.connect(gain).connect(ac.destination)
  const entry={src,gain}
  active.push(entry)
  src.onended=()=>{active=active.filter(e=>e!==entry);gain.disconnect()}
  src.start(when)
  when+=src.buffer.duration+.135
 }
}
toggle.onclick=()=>{
 enabled=!enabled
 if(!enabled)hush()
 toggle.textContent=enabled?'Comms on':'Comms off'
 toggle.setAttribute('aria-pressed',String(enabled))
 toggle.blur()
}
let overs=0
export function runUp(i){
 if(i===0)broadcast([overs++%2?'r0':'c0'],.02)
 else if(i===5)broadcast([overs%2?'c15':'r15'])
 // Otherwise let a short analysis finish during the run-up.
}
export function choose(b,h,m,dir,win){
 const n=h.length,d=dir(b),prev=h[n-2],same=prev&&dir(prev)===d
 const seen=h.slice(0,-1).filter(x=>x.end===b.end).length
 const trick=b.memory*d<-.76&&n>=3
 if(win){
  const call={wood:'c10',played:'c11',lbw:'c12',keeper:'c13',slip:'c13'}[b.end]
  return [call,trick?(d>0?'r10':'r13'):b.end==='lbw'?'r12':'r11']
 }
 if(n===6)return ['c16','r16']
 if(n<6&&same&&d&&Math.abs(m)>.78&&['block','short','miss'].includes(b.end)&&!prev.radio?.some(c=>c==='c8'||c==='c9')){
  return d<0?['c8',overs%2?'r8':'r2']:['c9','r9']
 }
 const variants={
  block:[['c1','r1'],['c2'],['r17'],['c1'],['c2','r1']],
  pad:[['c5','r5'],['r5'],['c5']],
  batpad:[['c5','r6'],['r6'],['c14']],
  short:[['c4','r4'],['r4']],
  inside:[['c14','r14'],['c14']],
  leave:[['c7','r7'],['c7'],['r7']],
  miss:d>0?[['c17'],['r5']]:[['c3','r3'],['c3']],
  wide:[['r14']]
 }
 const options=variants[b.end]
 if(b.end==='block'&&seen===2&&!same)return ['c1']
 return options[seen%options.length]
}
