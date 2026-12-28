import {tick,delivery} from './sim.js'
export function run(i,s,r=8,m=0,ramp=false){
 let b=delivery(i,m);b.rps=r
 while(!b.end&&b.t<2){
 if(!b.bounce)b.seam=ramp?Math.sign(s)*Math.min(Math.abs(s),1+b.t/.085*10):s
 tick(b)}
 return b
}
for(const m of [0,-1,1]){
for(let i=0;i<6;i++)console.log(m,i,Array.from({length:37},(_,j)=>({batpad:'b',leave:'_',miss:'-',wide:'~',inside:'i',pad:'p',lbw:'L',keeper:'K',slip:'S',played:'P',block:'.',wood:'W',short:'s'})[run(i,j-18,8,m,true).end]||'?').join(''))
}
for(let s of [1,-1]){
let stats={}
for(let i=0;i<6;i++)for(let r=5;r<=15;r++)for(let j=1;j<=18;j++){const b=run(i,s*j,r);stats[b.end]=(stats[b.end]||0)+1}
console.log(stats)}
