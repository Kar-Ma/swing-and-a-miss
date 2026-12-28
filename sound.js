import ambience from './ambience.js'
let cheerBuffer,celebrating=false,tail
function decoded(data){
 const pcm=atob(data),buf=ac.createBuffer(1,pcm.length/2,24000),out=buf.getChannelData(0)
 for(let i=0;i<out.length;i++){
  const v=pcm.charCodeAt(2*i)+256*pcm.charCodeAt(2*i+1)
  out[i]=(v>32767?v-65536:v)/32768
 }
 return buf
}
function terraces(){
 const quiet=decoded(ambience[0])
 cheerBuffer=decoded(ambience[1])
 crowd=ac.createGain()
 crowd.gain.value=0
 audience=ac.createGain();audience.gain.value=enabled?1:0
 const high=ac.createBiquadFilter();high.type='highpass';high.frequency.value=135
 const low=ac.createBiquadFilter();low.frequency.value=2250;low.Q.value=.53
 audience.connect(high).connect(low).connect(bus)
 const source=ac.createBufferSource()
 source.buffer=quiet;source.loop=true
 source.connect(crowd).connect(audience);source.start()
}
let audience,enabled=true
export function toggleCrowd(){
 enabled=!enabled
 if(audience)audience.gain.setTargetAtTime(enabled?1:0,ac.currentTime,.065)
 return enabled
}
let ac,bus,buffer,air,crowd,off=false
function noise(freq,q,loop=true){
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain()
 s.buffer=buffer;s.loop=loop;f.type='bandpass';f.frequency.value=freq;f.Q.value=q
 v.gain.value=0;s.connect(f).connect(v).connect(bus);s.start(0,Math.random());return {v:v.gain,f:f.frequency,s}
}
export function startSound(){
 if(ac)return ac.resume()
 ac=new AudioContext();bus=ac.createGain();bus.connect(ac.destination);bus.gain.value=off?0:.65
 buffer=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate)
 const data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 air=noise(152,1.5);terraces()
}
export function mute(){off=!off;if(bus)bus.gain.value=off?0:.65;return off}
export function bed(speed,cheer){
 if(!ac)return
 air.f.setTargetAtTime(108+speed*82,ac.currentTime,.07);air.v.setTargetAtTime(speed*.018,ac.currentTime,.05)
 crowd.gain.setTargetAtTime(speed>.4?.24:speed>0?.78:.14,ac.currentTime,.42)
 if(cheer>0&&!celebrating){
  const source=ac.createBufferSource()
  tail=ac.createGain();tail.gain.value=.41
  source.buffer=cheerBuffer;source.connect(tail).connect(audience);source.start(ac.currentTime+.09)
 }
 if(!cheer&&celebrating)tail.gain.setTargetAtTime(0,ac.currentTime,.38)
 celebrating=cheer>0
}
export function strike(f,d,volume,sharp=1){
 if(!ac)return
 const t=ac.currentTime,n=noise(f*5,.8,false)
 n.v.setValueAtTime(volume*sharp,t);n.v.exponentialRampToValueAtTime(.0001,t+d);n.s.stop(t+d)
 for(let k of [1,1.82,3.11]){
 const o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f*k;o.frequency.exponentialRampToValueAtTime(f*k*.74,t+d)
 v.gain.setValueAtTime(volume*.52/k,t);v.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(v).connect(bus);o.start();o.stop(t+d)
 }
}
export function audioContext(){return ac}
