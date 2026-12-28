import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const screen=process.argv.includes('mobile')?{width:390,height:844}:{width:960,height:600}
const p=await browser.newPage({viewport:screen,hasTouch:screen.width<500})
p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.cb=f;window.t=100})
await p.goto(new URL('../Swing and a Miss.html',import.meta.url).href)
const advance=async n=>p.evaluate(n=>{for(let i=0;i<n;i++)window.cb(window.t+=80)},n)
async function shot(name){
 await p.screenshot({path:'../../work/'+screen.width+name+'.png'})
 console.log(name)
}
await advance(1);await shot('start')
await p.evaluate(()=>{
 window.calls=[]
 const play=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){
  if(this.buffer.sampleRate===24000&&this.buffer.duration<4)window.calls.push([this.buffer.duration,args[0]])
  return play.apply(this,args)
 }
 const connect=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(node,...rest){
  if(node instanceof AudioDestinationNode){
   const ac=this.context
   if(!window.tap){
    window.tap=ac.createScriptProcessor(4096,2,1)
    window.pcm=[]
    tap.onaudioprocess=e=>{if(window.recording)pcm.push(...e.inputBuffer.getChannelData(0))}
    connect.call(tap,node)
   }
   connect.call(this,tap)
  }
  return connect.call(this,node,...rest)
 }
})
const count=()=>p.evaluate(()=>window.calls.length)
await p.locator('#go').click({timeout:4000})
await advance(19);await shot('run')
await advance(9);await shot('hand');await advance(1);await shot('grip');await advance(4)
if(screen.width<500){
 const cd=await p.context().newCDPSession(p)
 for(const [type,x] of [['touchStart',122],['touchMove',179],['touchEnd',179]])await cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:430}]})
 await advance(8)
}else{
 await p.keyboard.down('ArrowRight');await advance(8);await p.keyboard.up('ArrowRight')
}
await advance(26);await shot('flight')
await advance(18);await shot('bounce')
await advance(9);await shot('bat')
await advance(52);await shot('end')
}finally{await browser.close()}
