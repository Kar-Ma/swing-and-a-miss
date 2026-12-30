import * as T from 'three'
import data from './models.js'
import {mesh} from './world.js'
const cache=new Map()
function load(name){
 if(cache.has(name))return cache.get(name)
 const [vertices,faces,jpg]=data[name==='helmet'?'cap':name]
 const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer
 const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(decode(vertices)),8)
 // Remove the remnants of the original uniforms behind the ears.
 const index=new Uint16Array(decode(faces)),tri=[]
 const keep=(i)=>{
  const k=i*8,y=buf.array[k+1],z=buf.array[k+2]
  return name==='boot'||z>.009||y>(name==='hair'?-.024:z<-.068?-.021:-.039)
 }
 for(let i=0;i<index.length;i+=3){
  if(keep(index[i])&&keep(index[i+1])&&keep(index[i+2]))tri.push(index[i],index[i+1],index[i+2])
 }
 if(name==='hair')for(let k=0;k<buf.array.length;k+=8){
  const taper=T.MathUtils.smoothstep(buf.array[k+1],.044,.089)
  buf.array[k+2]*=1-.28*taper
  buf.array[k]*=1-.28*taper
  buf.array[k+1]*=1-.14*taper
 }
 if(name==='helmet'){
  for(let i=0;i<buf.count;i++){
   const k=i*8
   if(buf.array[k+1]>.005&&buf.array[k+2]>.089){
    buf.array[k+2]=.089+.12*(buf.array[k+2]-.089)
    buf.array[k+1]=Math.max(.039,buf.array[k+1])
   }
  }
 }
 for(const [key,n,start] of [['position',3,0],['normal',3,3],['uv',2,6]])
  geo.setAttribute(key,new T.InterleavedBufferAttribute(buf,n,start))
 geo.setIndex(tri)
 if(name!=='boot'){
  // Average shading across UV islands without moving texture coordinates.
  geo.deleteAttribute('normal')
  geo.computeVertexNormals()
  const sums=new Map(),normal=geo.attributes.normal
  const keys=[]
  for(let i=0;i<buf.count;i++){
   const k=i*8,key=[0,1,2].map(j=>Math.round(buf.array[k+j]*5000)).join(',')
   if(!sums.has(key))sums.set(key,new T.Vector3())
   sums.get(key).add(new T.Vector3().fromBufferAttribute(normal,i))
   keys.push(key)
  }
  keys.forEach((key,i)=>normal.setXYZ(i,...sums.get(key).normalize().toArray()))
 }
 const map=new T.TextureLoader().load('data:image/jpeg;base64,'+jpg)
 map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const result={geo,map}
 cache.set(name,result)
 return result
}
export function equipment(parent,name,tint=0xffffff){
 const {geo,map}=load(name)
 const mat=new T.MeshStandardMaterial({map,color:tint,roughness:.82,side:T.DoubleSide})
 if(name==='cap'||name==='helmet')mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 localPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localPoint=position;')
  shader.fragmentShader='varying vec3 localPoint;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float beard=smoothstep(.031,.074,-localPoint.y)*smoothstep(.0,.06,localPoint.z);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.055,.031),beard*.58);
   float neutral = smoothstep(.62,.85,(diffuseColor.g*diffuse.r)/max(.0001,diffuseColor.r*diffuse.g));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.024,.033,.049)*diffuseColor.r,neutral);
  `)
 }
 const part=mesh(parent,geo,mat)
 part.name=name
 return part
}
