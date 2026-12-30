import * as T from 'three'
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {mesh} from './world.js'
import {smooth} from './sim.js'

// One continuous surface per hand. Work in millimetres and blend only
// adjacent volumes, leaving air between the fingers past the knuckles.
function sculpt(){
 const n=80,step=3,iso=new MarchingCubes(n,new T.MeshBasicMaterial(),false,false,32000)
 iso.isolation=0
 iso.field.fill(-30)
 const centre=[-11,-76,20]
 function pad(x,y,z,w,h,d,k=5){
  const bound=(a,i)=>Math.max(1,Math.min(n-2,Math.round((a-centre[i])/step+n/2)))
  const lo=bound(x-w-k-6,0),hi=bound(x+w+k+6,0)
  const bot=bound(y-h-k-6,1),top=bound(y+h+k+6,1)
  const back=bound(z-d-k-6,2),front=bound(z+d+k+6,2)
  for(let a=back;a<=front;a++)for(let b=bot;b<=top;b++)for(let c=lo;c<=hi;c++){
   const j=(a*n+b)*n+c
   const u=((c-n/2)*step+centre[0]-x)/w,v=((b-n/2)*step+centre[1]-y)/h,t=((a-n/2)*step+centre[2]-z)/d
   const f=(1-Math.sqrt(u*u+v*v+t*t))*Math.min(w,h,d)
   const prev=iso.field[j]
   iso.field[j]=Math.max(prev,f)+Math.max(0,k-Math.abs(prev-f))**2/(4*k)
  }
 }
 function length(points){
  for(let i=1;i<points.length;i++){
   const [x,y,z,r]=points[i-1],[a,b,c,d]=points[i],m=Math.ceil(Math.hypot(a-x,b-y,c-z)/4)
   for(let j=0;j<=m;j++){
    const t=j/m,w=r+(d-r)*t
    pad(x+t*(a-x),y+t*(b-y),z+t*(c-z),w,w,w*.91,1.9)
   }
  }
 }
 pad(0,0,0,29,30,24)
 pad(0,-44,-1,39,51,21,10)
 pad(0,-78,0,44,28,17,9)
 pad(-21,-47,10,19,32,14,9)
 pad(23,-55,5,14,39,14,8)
 length([[-27,-38,11,16],[-43,-54,19,13],[-54,-69,29,11],[-61,-83,41,11],[-63,-98,53,9]])
 for(let i=0;i<4;i++){
  const x=[-30,-10,10,29][i],s=[1,1.09,1,.79][i],r=[9.4,9.7,9,8][i],y=i===3?-84:-89
  pad(x*.94,y+6,2,12,17,15,7)
  length([[x,y,1,r+1],[x*1.07,y-18*s,1,r],[x*1.12,y-36*s,6,r+.25],[x*1.15,y-53*s,14,r-1],[x*1.13,y-62*s,22,r-1],[x*1.08,y-69*s,32,r-1.6]])
 }
 iso.update()
 const raw=new T.BufferGeometry()
 raw.setAttribute('position',new T.BufferAttribute(iso.positionArray.slice(0,iso.count*3),3))
 const g=mergeVertices(raw,.0001),p=g.attributes.position
 // Even out small ridges around the knuckles before bending the mesh.
 const ids=g.index.array
 for(const weight of [.46,.38]){
  const sum=new Float32Array(p.count*3),count=new Uint16Array(p.count)
  for(let i=0;i<ids.length;i++){
   const a=ids[i],b=ids[i%3===2?i-2:i+1]
   count[a]++
   for(let j=0;j<3;j++)sum[3*a+j]+=p.array[3*b+j]
  }
  for(let i=0;i<p.array.length;i++)p.array[i]+=weight*(sum[i]/count[Math.floor(i/3)]-p.array[i])
 }
 const colors=[],flex=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)*120+centre[0],y=p.getY(i)*120+centre[1],z=p.getZ(i)*120+centre[2]
  p.setXYZ(i,x*.001,y*.001,z*.001)
  const thumb=smooth((-x-37)/15)*smooth((y+126)/22)
  const fold=smooth((-y-73)/34)*(1-thumb)
  const t=-(.84-.14*smooth((x-10)/20))*fold,dy=y+94
  flex.push((x+thumb*9)*.001,(dy*Math.cos(t)-z*Math.sin(t)-94)*.001,(dy*Math.sin(t)+z*Math.cos(t)+thumb*5)*.001)
  const palm=smooth(z/18)*smooth((-y-5)/35)
  const crease=Math.exp(-(((y+74+.18*x)/2.3)**2))+.7*Math.exp(-(((y+59-.22*x)/2)**2))
  const tone=1+.13*palm-.15*crease*palm
  colors.push(tone,tone+.08*palm,tone+.055*palm)
 }
 g.computeVertexNormals()
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const bent=new T.BufferGeometry()
 bent.setIndex(g.index);bent.setAttribute('position',new T.Float32BufferAttribute(flex,3));bent.computeVertexNormals()
 for(const key of ['position','normal'])g.morphAttributes[key]=[bent.attributes[key]]
 iso.geometry.dispose();iso.material.dispose()
 return g
}
let geometry
export function bareHand(parent,side,color){
 const hand=mesh(parent,geometry??=sculpt(),new T.MeshStandardMaterial({color,roughness:.72,vertexColors:true}))
 hand.scale.x=side
 return hand
}
