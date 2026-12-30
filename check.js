import {tick,delivery,bounceExpectation,expectation,lbw} from './sim.js'
import assert from 'node:assert/strict'
const outcomes=new Set()
function run(i,s,r=8,m=0,ramp=false){
 const b=delivery(i,m);b.rps=r
 while(!b.end&&b.t<2){
  if(!b.bounce)b.seam=ramp?Math.sign(s)*Math.min(Math.abs(s),1+b.t/.085*10):s
  tick(b)
 }
 assert(b.end&&b.hit&&b.bounce)
 assert(b.bounce.z>2&&b.bounce.z<7)
 if(!s&&!m)assert.equal(b.end,'block')
 outcomes.add(b.end)
 return b
}
const win=b=>['lbw','wood','keeper','slip','played'].includes(b.end)
for(const ramp of [false,true]){
 for(const m of [0,-1,1]){
 const results={}
 for(let i=0;i<6;i++)for(let r=5;r<=15;r++)for(let s=-18;s<=18;s++){
 const b=run(i,s,r,m,ramp)
 if(s>0)results[b.end]=(results[b.end]||0)+1
 }
 console.log(ramp?'Held keys':'Fixed',m,results)
 }}
console.log(outcomes)
for(const name of ['miss','block','wood','played','keeper','slip','lbw','pad','batpad','leave','short'])assert(outcomes.has(name))
for(const [x,y,px,reason] of [[.12,.4,0,'Impact outside leg'],[.01,.4,.12,'Pitched outside leg'],[.05,.8,0,'Going over'],[.10,.4,0,'Missing leg'],[0,.4,0,'Hitting the stumps']]){
 const b={vx:1.2,vy:1,vz:-28,bounce:{x:px}}
 assert.equal(lbw(b,x,y,1.48),reason==='Hitting the stumps')
 assert.equal(b.appeal.reason,reason)
}
function over(seq){
 let h=[]
 for(const s of seq){
  const b=run(h.length,s,8,expectation(h),true)
  h.push(b);if(win(b))break
 }
 return h
}
for(const seq of [[-10,-10,10],[0,0,10],[18,18,18,18,18,18],[-18,-18,-18,-18,-18,-18]])console.log(seq,over(seq).map(b=>b.end))
assert(win(over([-10,-10,10]).at(-1)))
assert(!win(over([0,0,10]).at(-1)))

// A fixed line must climb progressively with spin on every length.
for(let i=0;i<6;i++){
 let height=0
 for(let r=5;r<=15;r++){
  const b=run(i,0,r)
  assert(b.batHeight>height)
  height=b.batHeight
 }
}
assert.equal(run(2,-4.8,5,1).end,'short')
assert.equal(run(2,-4.8,15,1).end,'slip')

function bounceSequence(rates){
 const history=[]
 for(const rps of rates){
  const b=delivery(history.length,expectation(history),bounceExpectation(history))
  b.rps=rps
  while(!b.end)tick(b)
  history.push(b)
 }
 return history
}
for(const high of [13,14,15]){
 const setup=bounceSequence([high,high,5])
 assert.deepEqual(setup.map(b=>b.end),['block','block','wood'])
 const last=setup.at(-1)
 assert(last.underBat&&last.batHeight+.036<.024+last.bladeLift)
 assert(bounceExpectation(setup)<.1)
}
for(const rates of [[8,8,5],[15,8,5],[8,15,5],[15,15,8],[15,15,15]]){
 assert(bounceSequence(rates).every(b=>b.end==='block'&&!b.underBat))
}
