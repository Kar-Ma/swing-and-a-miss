import * as T from 'three'
import {group,mesh,vec,texture,rand,orb} from './world.js'

import {rig,blend} from './rig.js'
import {smooth} from './sim.js'
const pores=texture(256,256,(c,w,h)=>{
 c.fillStyle='#aa5736';c.fillRect(0,0,w,h)
 for(let i=0;i<32000;i++){c.fillStyle=rand()<.5?'#62251e10':'#f69d6f12';c.fillRect(w*rand(),h*rand(),1.5,1.5)}
})
const skin=new T.MeshStandardMaterial({map:pores,bumpMap:pores,bumpScale:.00004,roughness:.7,vertexColors:true})
const nail=new T.MeshStandardMaterial({color:0xc98970,roughness:.5,side:T.DoubleSide,vertexColors:true})
// Centreline in millimetres. Sweep oval cross-sections over the bent joints.
function finger(parent,points,widths,creases=[],rigging,name){
 const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p).multiplyScalar(.001)))
 const v=[],colors=[],uv=[],ix=[],N=136,S=44
 for(let j=0;j<=N;j++){
  const t=j/N,p=curve.getPoint(t),axis=curve.getTangent(t)
  const outside=vec(1,0,0).cross(axis).normalize(),right=axis.clone().cross(outside).normalize()
  const u=t*(widths.length-1),k=Math.min(widths.length-2,Math.floor(u))
  const width=.001*(k===widths.length-2
    ? widths[k]*Math.sqrt(Math.max(0,1-(u-k)**2))
    : T.MathUtils.lerp(widths[k],widths[k+1],u-k))
  for(let i=0;i<=S;i++){
   const a=2*Math.PI*i/S,si=Math.sin(a),co=Math.cos(a)
   const crease=creases.reduce((m,h)=>m+Math.exp(-(((t-h+.011*si*si)/.008)**2)),0)*Math.max(0,co)
   const q=p.clone().addScaledVector(right,si*width).addScaledVector(outside,(co*.91-.046*crease)*width)
   v.push(...q.toArray());uv.push(i/S,t)
   const fold=(t>.635&&t<.703)?(.045+.035*Math.sin((t+.009*si*si)*392)):0
   const light=(.69+.31*co)*(1-.29*crease-fold)
   colors.push(light,light*(1-.12*t),light*(1-.09*t))
   const b=j*(S+1)+i
   if(j&&i<S)ix.push(b-S-1,b-S,b,b-S,b+1,b)
  }
 }
 const geo=new T.BufferGeometry()
 for(const [name,data,size] of [['position',v,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,size))
 geo.setIndex(ix);geo.computeVertexNormals()
 const {hand,palm,parts}=rigging
 const knots=name==='Thumb'?[.15,.42,.67]:creases.length>=6?[.225,.50,.70]:[.16,.43,.72]
 let last=palm,origin=palm.position.clone()
 const chain=knots.map((t,i)=>{
  const p=curve.getPoint(t),offset=p.clone().sub(origin)
  last=hand.bone(last,name+['Base','Middle','Tip'][i],...offset.toArray())
  origin=p
  return last
 })
 parts.push(chain)
 hand.skin(mesh(parent,geo,skin),(_,i)=>{
  const t=Math.floor(i/(S+1))/N
  const k=t<knots[0]+.1?0:t<knots[1]+.1?1:2
  return blend(k===0?palm:chain[k-1],chain[k],t-knots[k],.088)
 })
 if(creases.length>=6){
  const pos=[],rgb=[],tri=[]
  // Follow the curvature of the distal phalanx from cuticle to free edge.
  for(let j=0;j<=18;j++)for(let i=0;i<=16;i++){
   const h=i/8-1,t=.706+.018*h*h+(j/18)*(.145-.038*h*h)
   const p=curve.getPoint(t),axis=curve.getTangent(t)
   const outside=vec(1,0,0).cross(axis).normalize(),right=axis.clone().cross(outside).normalize()
   const u=t*(widths.length-1),k=Math.floor(u)
   const r=.001*T.MathUtils.lerp(widths[k],widths[k+1],u-k)
   const phi=h*(.729-.081*(2*j/18-1)**4)
   const q=p.addScaledVector(right,r*Math.sin(phi)).addScaledVector(outside,.000115+.91*r*Math.cos(phi))
   pos.push(...q.toArray())
   const f=j===18?1.34:j===0||i===0||i===16?.71:1-.12*h*h
   rgb.push(f,f,f)
   const n=j*17+i
   if(j&&i)tri.push(n-18,n-17,n,n-18,n,n-1)
  }
  const cap=new T.BufferGeometry()
  cap.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  cap.setAttribute('color',new T.Float32BufferAttribute(rgb,3));cap.setIndex(tri);cap.computeVertexNormals()
  hand.skin(mesh(parent,cap,nail),()=>[chain[2]])
 }
 return curve
}
export function gripRig(parent){
 const root=group(parent),parts=[],hand=rig(root)
 const wrist=hand.bone(root,'Wrist'),palm=hand.bone(wrist,'Palm',0,-.053,.052)
 const rigging={hand,palm,parts}
 const base=orb(palm,0x965336,.004,-.027,-.004,.044,.048,.025)
 base.rotation.x=-.19
 for(const s of [-1,1]){
  const g=root
  const q=s>0?1:0
  finger(g,[[s*16,-61,52],[s*14,-22,49],[s*12,0,43],[s*12,15,40],[s*11,29,31],[s*11,39,16+q*3],[s*11,42,3+q*5],[s*10,40,-5+q*4],[s*10,38,-8+q*4]],[12,11,10.2,9.3,9.75,8.35,8.2,6.6,.1],[.224,.246,.48,.497,.518,.697,.714],rigging,s<0?'Index':'Middle')
 }
 const rest=root
 finger(rest,[[12,-59,45],[-2,-49,31],[-24,-35,16],[-36,-23,10],[-42,-8,3],[-42,0,-5],[-40,6,-11]],[22,18,14,12,10,8,.01],[.46,.48,.65],rigging,'Thumb')
 for(let i=0;i<2;i++){
  finger(rest,[[26,-54,42-i*10],[31,-29,32-i*12],[36,-11-i*8,21-i*16],[37,1-i*9,13-i*17],[36,4-i*10,5-i*17]],[12,10,9,7,.01],[.36,.63,.66],rigging,i?'Little':'Ring')
 }
 hand.bind()
 return (grip,time,attached=false)=>{
  root.visible=attached||grip>.001
  if(!root.visible)return
  const release=1-grip,beat=Math.sin(time*10)
  root.rotation.set(.91+.085*beat,.028*Math.sin(time*5),-.075+.054*beat+.07*Math.sin(time*4.8))
  root.position.set(.0015*beat-.006*release,-.128*smooth((release-.43)/.57),.002*release)
  if(attached){root.position.set(0,0,0);root.rotation.set(.91,0,0)}
  if(attached)wrist.rotation.set(0,0,0)
  else wrist.rotation.set(-.42*release,.16*release,-.16*release)
  palm.rotation.x=.095*release
  parts.forEach(([base,mid,tip],i)=>{
   const open=smooth((release-[.12,.22,0,.03,.015][i])/.66)
   const pressure=.012*beat*(1-open)
   if(i<2){
    base.rotation.set(.26*open+pressure,0,(i?-.1:.14)*open)
    mid.rotation.set(.41*open-pressure,.03*open,0)
    tip.rotation.set(.31*open+pressure,0,0)
   }else if(i===2){
    base.rotation.set(.33*open,.13*open,.33*open)
    mid.rotation.z=.32*open;tip.rotation.x=.21*open
   }else{
    base.rotation.z=-.23*open;mid.rotation.x=.45*open;tip.rotation.x=.26*open
   }
  })
 }
}
