import * as T from 'three'
import {mesh,vec} from './world.js'
import {cotton} from './tailoring.js'
import {smooth} from './sim.js'

const fabric=cotton.clone()
fabric.vertexColors=true
const down=vec(0,-1,0)
const ridge=x=>Math.exp(-x*x)-.62*Math.exp(-((x-1.42)**2))
// A single pair of trousers in pelvis space. Each side starts as half a
// waistband, shares its inseam with the other half, then opens into a tube.
export function trousers(waist,legs,n=24){
 const g=new T.BufferGeometry(),uv=[],indices=[],shared=new Map()
 const lateral=legs[1].hip.position.clone().sub(legs[0].hip.position)
 lateral.y=0;lateral.normalize()
 const depth=vec(-lateral.z,0,lateral.x)
 const half=n/2,profile=Array.from({length:n},(_,i)=>{
  const a=i*Math.PI*2/n
  return {x:Math.sin(a),z:Math.cos(a),bias:Math.sin(2*a+.4),flute:Math.cos(6*a+.7)}
 })
 const waistRows=[[.106,.151,.119],[.089,.168,.132],[.085,.173,.136],[.066,.174,.137],[.061,.172,.136],[.038,.177,.14],[.014,.182,.143]]
 const split=waistRows.length-1,thigh=14,kneeRows=16
 const calf=[[.15,.082],[.18,.081],[.22,.078],[.26,.074],[.30,.071],[.34,.069],[.361,.07],[.376,.071],[.393,.07],[.405,.072],[.417,.07],[.43,.068],[.434,.068],[.434,.049]]
 const count=split+1+thigh+kneeRows+calf.length
 const panels=legs.map(({hip,knee,ankle},index)=>{
  const sign=index?1:-1,rows=[]
  for(let j=0;j<count;j++){
   const row=[]
   for(let i=0;i<(j<split?half+1:n);i++){
    const key=j*n+i
    if(j<=split&&(i===0||i===half||i>half)&&shared.has(key))row.push(shared.get(key))
    else{
     const k=uv.length/2
     shared.set(key,k);row.push(k);uv.push(i/n,j/count)
    }
   }
   if(j){
    const prev=rows[j-1]
    for(let i=0;i<(j<=split?half:n);i++){
     const next=(i+1)%n,a=prev[i],b=prev[next],c=row[i],d=row[next]
     if(sign>0)indices.push(a,c,b,b,c,d)
     else indices.push(a,b,c,b,d,c)
    }
   }
   rows.push(row)
  }
  return {hip,knee,ankle,sign,rows}
 })
 const p=new T.Float32BufferAttribute(new Float32Array(uv.length/2*3),3)
 p.setUsage(T.DynamicDrawUsage)
 g.setIndex(indices);g.setAttribute('position',p);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const tint=p.clone()
 tint.array.fill(1)
 g.setAttribute('color',tint)
 const garment=mesh(waist,g,fabric)
 garment.name='Trousers';garment.frustumCulled=false
 const uAnchor=vec(),v=vec(),u=vec(),lower=vec(),axis=vec(),centre=vec(),joint=vec()
 const xAxis=vec(),zAxis=vec(),radial=vec(),q=new T.Quaternion(),rotate=new T.Quaternion()
 for(const {sign,rows} of panels){
  waistRows.forEach(([y,w,d],j)=>rows[j].forEach((k,i)=>{
   const {x,z}=profile[i]
   v.copy(lateral).multiplyScalar(sign*w*Math.max(0,x)).addScaledVector(depth,z*d)
   p.setXYZ(k,v.x,y+.118*Math.min(0,x),v.z)
   const light=j===2||j===4?.88:1
   tint.setXYZ(k,light,light,light)
  }))
 }
 function update(){
  for(const {hip,knee,ankle,sign,rows} of panels){
   const length=-knee.position.y
   u.copy(down).applyQuaternion(hip.quaternion)
   lower.copy(down).applyQuaternion(knee.quaternion).applyQuaternion(hip.quaternion)
   joint.copy(hip.position).addScaledVector(u,length)
   q.setFromUnitVectors(down,u)
   axis.crossVectors(u,lower)
   const angle=Math.atan2(axis.length(),u.dot(lower))
   axis.normalize()
   const flex=smooth(angle/1.95)
   // Tangent arc around the knee. Its centre sits inside the bend so
   // fabric covers the kneecap while the back can compress.
   const radius=Math.min(.09,.138/Math.max(.001,Math.tan(angle/2)))
   const setback=radius*Math.tan(angle/2)
   const start=length-.14, lift=smooth(1+u.y)
   for(let j=split+1;j<count;j++){
    const step=j-split
    let r,d,t,along
    if(step<=thigh){
     t=step/thigh
     along=t*start
     centre.copy(hip.position).addScaledVector(u,along)
     rotate.copy(q)
     r=.107-.022*smooth(t);d=.123-.036*smooth(t)
    }else if(step<=thigh+kneeRows){
     t=(step-thigh)/kneeRows
     along=length+(t-.5)*.28
     const f=Math.max(0,Math.min(1,(along-length+setback)/(2*setback||1)))
     rotate.setFromAxisAngle(axis,angle*f)
     if(along<=length-setback)centre.copy(hip.position).addScaledVector(u,along)
     else if(along>=length+setback)centre.copy(joint).addScaledVector(lower,along-length)
     else{
      v.crossVectors(axis,u).multiplyScalar(radius)
      centre.copy(joint).addScaledVector(u,-setback).add(v).sub(v.applyQuaternion(rotate))
     }
     rotate.multiply(q)
     r=.085-.004*t;d=.087-.005*t
    }else{
     const [distance,width]=calf[step-thigh-kneeRows-1]
     along=length+distance*(-ankle.position.y/.434)
     centre.copy(joint).addScaledVector(lower,along-length)
     rotate.setFromAxisAngle(axis,angle).multiply(q)
     r=d=width
    }
    xAxis.copy(lateral).applyQuaternion(rotate).multiplyScalar(sign)
    zAxis.copy(depth).applyQuaternion(rotate)
    const bend=radial.crossVectors(axis,u).applyAxisAngle(axis,angle*smooth((along-length+.14)/.28))
    const bx=bend.dot(xAxis),bz=bend.dot(zAxis),h=along-length
    const weight=step<thigh?smooth(t):1
    for(let i=0;i<n;i++){
     const {x,z,bias,flute}=profile[i],k=rows[j][i]
     const inside=Math.max(0,bx*x+bz*z)
     // More slack on the compressed side of the knee. The diagonal
     // folds fan out from the inseam and break again over the shoe.
     const crease=(.003+.004*flex*(.42+.58*inside))*
      (ridge((h+.099+.038*bias)/.021)+ridge((h-.078-.033*x)/.022))
     const ankleFold=.005*ridge((h-.374+.016*bias)/.015)+.003*ridge((h-.322+.035*z)/.023)
     const pull=(.005+.004*lift)*ridge((along-.154+.064*z+.026*bias)/.026)
     const fold=crease+ankleFold+.0024*flute+pull+.003*ridge((along-.239-.043*z)/.029)
     const light=1+weight*(Math.min(0,fold)*18-.16*inside*flex*Math.exp(-((h/.089)**2))-(i===n/4?.048:0))
     tint.setXYZ(k,light,light,light)
     v.copy(centre).addScaledVector(xAxis,x*(r+fold)).addScaledVector(zAxis,z*(d+fold))
     if(step<thigh){
      // Ease from the joined seat to each moving thigh. Inner cloth
      // starts lower, leaving space between the legs during a stride.
      uAnchor.fromBufferAttribute(p,rows[split][i])
      v.lerp(uAnchor,1-weight)
      v.y-=.036*Math.sin(Math.PI*t)*(1-weight)
     }
     p.setXYZ(k,v.x,v.y,v.z)
    }
   }
  }
  tint.needsUpdate=p.needsUpdate=true;g.computeVertexNormals()
 }
 update()
 return update
}
