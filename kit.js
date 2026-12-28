import * as T from 'three'
import data from './models.js'
import {mesh} from './world.js'
const cache=new Map()
function load(name){
 if(cache.has(name))return cache.get(name)
 const [vertices,faces,jpg]=data[name==='helmet'?'cap':name]
 const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer
 const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(new Float32Array(decode(vertices)),8)
 // Tuck the scanned neckline into the shirt on the back of the head.
 if(name==='hair')for(let k=0;k<buf.array.length;k+=8){
  const narrow=T.MathUtils.smoothstep(-buf.array[k+1],.068,.117)*(1-T.MathUtils.smoothstep(buf.array[k+2],.01,.066))
  buf.array[k]*=1-.57*narrow
  buf.array[k+2]*=1-.51*narrow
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
 geo.setIndex(new T.BufferAttribute(new Uint16Array(decode(faces)),1))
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
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   float neutral = smoothstep(.62,.85,(diffuseColor.g*diffuse.r)/max(.0001,diffuseColor.r*diffuse.g));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.024,.033,.049)*diffuseColor.r,neutral);
  `)
 }
 const part=mesh(parent,geo,mat)
 part.name=name
 return part
}
