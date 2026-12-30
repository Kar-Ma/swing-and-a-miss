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
await p.locator('#guide').click()
await shot('guide')
await p.keyboard.press('Escape')
assert.equal(await p.locator('#rules').isVisible(),false)
for(const state of ['false','true']){
 await p.locator('#crowd').click()
 assert.equal(await p.locator('#crowd').getAttribute('aria-pressed'),state)
}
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
await p.locator('#pause').click()
await advance(100)
assert.equal(await p.locator('#howTitle').textContent(),'Game paused')
await p.locator('#rules button').click()
await advance(1)
await advance(14)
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
const text=await p.locator('#result').textContent();console.log(text);assert.equal(text,'Defended');console.log('voice available',await p.locator('#voice').isVisible())
if(screen.width>500){
 for(let i=2;i<=6;i++){
 await p.keyboard.press('Space');await advance(146)
 assert.equal(await p.locator('#result').textContent(),'Defended')
 assert.equal(await p.locator('i.used').count(),i)
 }
 await p.keyboard.press('Space');await advance(3);assert.equal(await p.locator('i.used').count(),0)
 console.log('Over and reset passed')
 assert(await count()>7)
 console.log('Recorded calls',await count())
 for(let i=0;i<3;i++){
 if(i)await p.keyboard.press('Space')
 await advance(i===0?30:33)
 const key=i<2?'ArrowLeft':'ArrowRight'
 await p.keyboard.down(key);await advance(i<2?11:12);await p.keyboard.up(key)
 if(i===2)await p.evaluate(()=>window.recording=true)
 await advance(115)
 if(i===2){
  await p.waitForTimeout(4700)
  const data=await p.evaluate(()=>{window.recording=false;return [window.tap.context.sampleRate,Array.from(Int16Array.from(pcm,x=>Math.min(1,Math.max(-1,x))*32767))]})
  writeFileSync('../../work/broadcast.pcm',Buffer.from(new Int16Array(data[1]).buffer))
  console.log('Recorded',data[1].length,data[0])
 }
 console.log(await p.locator('#numbers').textContent(),await p.locator('#detail').textContent(),await p.locator('#lean').textContent())
 await shot('set'+i)
 }
 const n=await count()
 await p.locator('#strip button').first().click()
 assert.equal(await count(),n+2)
 await p.locator('#voice').click()
 await p.locator('#strip button').nth(1).click()
 assert.equal(await count(),n+2)
 await p.locator('#voice').click()
 await p.locator('#mute').click()
 await p.locator('#strip button').nth(0).click()
 assert.equal(await count(),n+2)
 console.log('Replay, comms and master mute passed')
 assert.match(await p.locator('#numbers').textContent(),/Ball 1/)
 assert.equal(await p.locator('#strip .won').count(),1)
}
// Play a fresh over through the real keyboard and touch controls.
await p.reload()
await advance(1)
for(let i=0;i<3;i++){
 await p.locator('#go').click()
 await advance(34)
 const up=i<2
 if(screen.width<500){
  const cd=await p.context().newCDPSession(p)
  for(const [type,y] of [['touchStart',430],['touchMove',up?130:650],['touchEnd',430]]){
   await cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:155,y}]})
  }
  await cd.detach()
 }else{
  const key=up?'ArrowUp':'ArrowDown'
  await p.keyboard.down(key);await advance(23);await p.keyboard.up(key)
 }
 await advance(screen.width<500?116:93)
 await shot('bounceSetup'+i)
 assert.equal(await p.locator('#result').textContent(),up?'Defended':'Bowled!')
 if(i===1)assert.match(await p.locator('#lean').textContent(),/Expecting extra bounce/)
 if(i===2)assert.match(await p.locator('#detail').textContent(),/Under the bat/)
}
const before=await p.locator('#numbers').textContent()
await p.locator('#replay').click()
await advance(5)
await p.locator('#play').click()
for(const pos of [120,280,530]){
 await p.locator('#seek').evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},pos)
 await advance(1)
 await shot('replay'+pos)
}
await p.locator('#play').click();await advance(120)
assert.equal(await p.locator('#play').textContent(),'Again')
await p.locator('#return').click()
assert.equal(await p.locator('#numbers').textContent(),before)
await p.locator('#strip button').first().click()
await p.locator('#replay').click()
assert.match(await p.locator('#replayTag').textContent(),/01/)
await advance(20);await p.keyboard.press('Escape')
await p.locator('#go').click();await advance(3)
assert.equal(await p.locator('i.used').count(),0)
}finally{await browser.close()}
