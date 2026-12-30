import * as T from 'three'
import {mesh,orb,texture,group} from './world.js'
import {line} from './form.js'
import {smooth,mix} from './sim.js'

// A short cut with a tapered neckline. Rows run from the hairline over
// the crown, so the grain follows the scalp around the temples.
const grain=texture(512,256,(c,w,h)=>{
 c.fillStyle='#372822';c.fillRect(0,0,w,h)
 let seed=52
 const random=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 for(let i=0;i<23000;i++){
  const x=random()*w,y=random()*h
  c.strokeStyle=random()<.5?'#120f0e70':'#85635349'
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y+5,x+random()*5,y+5+random()*11);c.stroke()
 }
})
grain.wrapT=T.RepeatWrapping
const hair=new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.00063,roughness:.87,vertexColors:true,side:T.DoubleSide})
export function crop(h){
 const v=[],uv=[],ix=[],colors=[],n=96
 for(let j=0;j<=32;j++)for(let i=0;i<=n;i++){
  const a=i*2*Math.PI/n,t=j/32,c=Math.cos(a),s=Math.sin(a)
  const edge=-.086+.079*smooth((c+.92)/.75)+.066*smooth((c-.35)/.48)-.007*Math.cos(a*4)
  const start=Math.asin(edge/.126)
  const b=mix(start,Math.PI/2,t),r=Math.cos(b)*(1-.052*(1-smooth(t/.21)))
  const wave=.0018*Math.cos(23*a+3*t)*Math.sin(Math.PI*t)
  v.push((.091+wave)*s*r-.009*t,.118*Math.sin(b)+.006+.012*t*s*r,(c>0?.135:.106)*r*c+.003)
  uv.push(i/n,t)
  const light=1-.32*smooth(t/.22)+.04*Math.sin(61*a)
  colors.push(light,light,light)
  const k=j*(n+1)+i
  if(j&&i)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
 }
 const g=new T.BufferGeometry()
 for(const [key,data,size] of [['position',v,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
 g.setIndex(ix);g.computeVertexNormals();mesh(h,g,hair)
 for(const s of [-1,1]){
  orb(h,0x985139,s*.081,-.019,.005,.014,.028,.017).rotation.z=-s*.18
  orb(h,0x763e2a,s*.089,-.018,.009,.007,.017,.011)
 }
}
export function shades(parent){
 const h=group(parent,0,.03,.008)
 const lens=new T.MeshStandardMaterial({color:0x285266,metalness:.48,roughness:.23,side:T.DoubleSide})
 const frame=0x202428
 for(const s of [-1,1]){
  const v=[],ix=[]
  for(let i=0;i<=16;i++){
   const t=i/16,x=s*(.008+.078*t),z=.12-.067*t*t
   v.push(x,-.007+.005*t,z,x,-.037+.008*t+.015*(2*t-1)**4,z-.004)
   const k=i*2
   if(i)ix.push(k-2,k-1,k,k,k-1,k+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals()
  mesh(h,g,lens)
  line(h,frame,[[0,-.011,.121],[s*.036,-.006,.112],[s*.071,-.004,.079],[s*.086,-.006,.052],[s*.089,-.022,.02],[s*.088,-.031,-.014]],.004)
 }
}
