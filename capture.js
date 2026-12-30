import {chromium} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.cb=f;window.t=100})
await p.goto(new URL('../Swing and a Miss.html',import.meta.url).href)
const advance=(n=1,dt=80)=>p.evaluate(([n,dt])=>{for(let i=0;i<n;i++)window.cb(window.t+=dt)},[n,dt])
const kit='../Launch kit/',frames='../../work/frames/'
for(const path of [kit,frames])mkdirSync(path,{recursive:true})
let frame=0
async function take(n=1,name){
 const pic=await p.screenshot()
 if(name){writeFileSync(kit+name+'.png',pic);console.log(frame,name)}
 for(let j=0;j<n;j++)writeFileSync(frames+String(frame++).padStart(4,'0')+'.png',pic)
}
async function run(n,dt=50){for(let i=0;i<n;i++){await advance(1,dt);await take()}}
await advance(2)
await take(34,'01 Title')
await p.locator('#go').click()
await p.mouse.move(2,2)
await run(52)
await p.keyboard.down('ArrowUp')
await run(38)
await p.keyboard.up('ArrowUp')
await take(1,'02 Flight')
await advance(20)
await run(37)
await advance(65)
assert.equal(await p.locator('#result').textContent(),'Defended')
await take(23)
await p.locator('#go').click()
await p.mouse.move(2,2)
await advance(34)
await p.keyboard.down('ArrowUp');await advance(26);await p.keyboard.up('ArrowUp')
await advance(22);await run(27)
await advance(65)
assert.match(await p.locator('#lean').textContent(),/Expecting extra bounce/)
await take(47,'03 Setup')
await p.locator('#go').click()
await p.mouse.move(2,2)
await advance(35)
await p.keyboard.down('ArrowDown');await run(23);await p.keyboard.up('ArrowDown')
await advance(19);await run(32)
await advance(95)
assert.equal(await p.locator('#result').textContent(),'Bowled!')
await p.locator('#replay').click()
await p.mouse.move(2,2)
for(let i=0;i<88;i++){
 await advance(1,42)
 await take(1,i===41?'04 Under the bat':i===65?'05 Wicket':null)
}
await p.locator('#return').click()
await p.mouse.move(2,2);await advance()
await take(48,'06 Result')
assert.deepEqual(errors,[])
console.log(frame)
}finally{await browser.close()}
