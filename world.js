import stadiumURL from './materials/stadium.hdr?url&inline'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.012,400)
export const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.autoClear=false
// Match the leather and field lighting without replacing the playable stadium.
new HDRLoader().load(stadiumURL, capture=>{
 const filter=new T.PMREMGenerator(renderer)
 scene.environment=filter.fromEquirectangular(capture).texture
 filter.dispose()
 capture.dispose()
})
scene.environmentIntensity=.21
document.body.prepend(renderer.domElement)
scene.fog=new T.FogExp2(0xf3dbbe,.0073)
const sun=new T.DirectionalLight(0xffdfbc,2.56)
sun.position.set(-11,8,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-8,top:8,near:.1,far:36})
sun.shadow.bias=-.00015;sun.shadow.normalBias=.0025;sun.shadow.radius=2
scene.add(sun,sun.target,new T.HemisphereLight(0xd3e5ff,0xf5c899,1.06))
// Keep the moving bowler inside the shadow map. Recenter on the striker
// after release so the shadow resolution around the bat stays high.
export function lightPitch(z){
 const centre=Math.round(z*32)/32
 sun.target.position.z=centre
 sun.position.z=centre+4
}
const rim=new T.DirectionalLight(0xffe6c6,.64)
rim.position.set(6,4,-8)
scene.add(rim)
let seed=517
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export const vec=(...a)=>new T.Vector3(...a)
export function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
export function mesh(p,g,c,x=0,y=0,z=0){
 const m=new T.Mesh(g,c.isMaterial?c:new T.MeshStandardMaterial({color:c}))
 p.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m
}
const sphere=new T.SphereGeometry(1,24,16)
export function orb(p,c,x,y,z,w,h=w,d=w){const m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m}
export function box(p,c,x,y,z,w,h,d,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
export function rod(p,c,a,b,r,s=r,n=12){
 const v=vec(...b).sub(vec(...a)),m=mesh(p,new T.CylinderGeometry(s,r,v.length(),n),c,...vec(...a).addScaledVector(v,.5).toArray())
 m.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());return m
}
export function texture(w,h,paint){
 const e=document.createElement('canvas');e.width=w;e.height=h;paint(e.getContext('2d'),w,h)
 const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
const sky=new T.Mesh(new T.SphereGeometry(220,48,48),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;void main(){vec3 u=normalize(v);float a=pow(max(0.,dot(u,normalize(vec3(-.72,.38,-1.)))),12.);
 vec3 c=mix(vec3(1.,.77,.5),vec3(.08,.31,.59),smoothstep(.04,.66,u.y));gl_FragColor=vec4(c+vec3(.48,.28,.13)*a,1.);
 #include <colorspace_fragment>
 }`}))
scene.add(sky)
const field=texture(1024,1024,(c,w,h)=>{
 c.fillStyle='#437b3a';c.fillRect(0,0,w,h)
 for(let i=0;i<320000;i++){c.fillStyle=rand()<.5?'#20461e55':'#e5e67d42';c.fillRect(rand()*w,rand()*h,1,rand()*6)}
 c.fillStyle='#112e2225';c.fillRect(0,0,w,h/2)
})
field.wrapS=field.wrapT=T.RepeatWrapping;field.repeat.set(16,16)
function ground(t,w,h,y,z){const m=mesh(scene,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t}),0,y,z);m.rotation.x=-Math.PI/2;m.castShadow=false;return m}
ground(field,160,160,0,10)
const wicket=texture(768,4096,(c,w,h)=>{
 c.fillStyle='#c49c69';c.fillRect(0,0,w,h)
 for(let i=0;i<14000;i++){
  c.fillStyle=rand()<.5?'#f8dd990c':'#764b240d'
  c.beginPath();c.ellipse(rand()*w,rand()*h,rand()*65,rand()*105,0,0,7);c.fill()
 }
 for(let i=0;i<440000;i++){let x=rand()*w;c.fillStyle=rand()<.45?'#49280f28':'#ffe6b82c'
 if(rand()<Math.pow(Math.abs(x/w-.5)*2,6))c.fillStyle='#53712dbb'
 c.fillRect(x,rand()*h,rand()*3,rand()*9)}
 for(let i=0;i<75;i++){
  c.strokeStyle='#57381869';c.lineWidth=rand()*2.2;c.beginPath();let x=rand()*w,y=rand()*h;c.moveTo(x,y)
  for(let j=0;j<12;j++){x+=rand()*14-7;y+=rand()*8;c.lineTo(x,y)}
  c.stroke()
 }
 // Scattered footmarks at the popping creases and worn landing areas.
 for(const end of [0,1])for(let i=0;i<250;i++){
  const cx=w*(.5+(rand()-.5)*.51),cy=510+(rand()-.5)*430
  c.save();c.translate(cx,end?h-cy:cy);c.rotate(rand()*.86-.43)
  c.fillStyle=rand()<.68?'#62341619':'#ffe6af21'
  for(let j=0;j<20;j++)c.fillRect(rand()*19,rand()*45,rand()*4,rand()*8)
  c.restore()
 }
 // Bare patches left by a batter's guard and bowling spikes.
 for(const end of [0,1]){
  const y=end?h-565:565
  for(let i=0;i<1100;i++){
   const x=(end?280:403)+rand()*89+rand()*62-71
   c.fillStyle=rand()<.52?'#633c261c':'#af7a3a28'
   c.beginPath();c.ellipse(x,y+rand()*144+rand()*137-130,rand()*12,rand()*24,.21,0,Math.PI*2);c.fill()
  }
 }
 c.fillStyle='#fff9e6';for(const z of [2,3.22,22.12,20.9]) c.fillRect(z===2||z===22.12?101:0,z*h/24.12-4,z===2||z===22.12?566:w,9)
 for(const x of [100,660])for(const y of [0,h-548])c.fillRect(x,y,9,548)
})
const strip=ground(wicket,3.66,24.12,.004,10.06)
strip.material.bumpMap=wicket;strip.material.bumpScale=.0006;strip.material.roughness=.94
import {stands} from './terraces.js'
stands({scene,mesh,group,box,rod,texture,rand})
// Law 8. Distances in metres, origin at the foot of middle stump.
export const stumps=[],bails=[],bailHeight=.7062,bailOffset=.0549
const wood=texture(256,1024,(ctx,w,h)=>{
 ctx.fillStyle='#edc68e';ctx.fillRect(0,0,w,h)
 for(let i=0;i<320;i++){
  const x=i*.8
  ctx.strokeStyle=i%3?'#8f572517':'#fff4d634'
  ctx.lineWidth=.6+1.1*Math.sin(i*37)**2
  ctx.beginPath();ctx.moveTo(x,0)
  ctx.bezierCurveTo(x+4*Math.sin(i),300,x+6*Math.cos(i*.05),720,x,h);ctx.stroke()
 }
 for(const y of [265,701]){
  ctx.fillStyle='#19423e'
  for(const [dy,d] of [[-21,3],[-13,26],[18,3]])ctx.fillRect(0,y+dy,w,d)
 }
})
const ash=new T.MeshStandardMaterial({map:wood,roughness:.5})
for(const x of [-.0953,0,.0953]){
 const g=new T.CylinderGeometry(.019,.019,.7112,64,32,true)
 const v=g.attributes.position
 // Pack the upper rings into a rounded crown with a horizontal bail seat.
 for(let i=0;i<v.count;i++){
  const row=Math.floor(i/65),a=row*Math.PI/62
  const dx=v.getX(i)*Math.sin(a),z=v.getZ(i)*Math.sin(a)
  const seat=.7062-Math.sqrt(Math.max(0,.005**2-z*z))+Math.max(0,Math.abs(z)-.005)*4
  const y=row===32?0:Math.min(.6922+.019*Math.cos(a),seat)
  v.setXYZ(i,dx,y,z);g.attributes.uv.setY(i,y/.7112)
 }
 g.computeVertexNormals()
 const post=mesh(scene,g,ash,x)
 mesh(post,new T.CircleGeometry(.019,24),0x92623a).rotation.x=Math.PI/2
 stumps.push(post)
}
for(const s of [-1,1]){
 const g=group(scene,s*bailOffset,bailHeight,0)
 // A short inner spigot and a longer outer one, with turned shoulders.
 const profile=[[0,0],[.005,0],[.005,.0205],[.009,.0205],[.011,.023],[.011,.072],[.009,.0745],[.005,.0745],[.005,.1095],[0,.1095]]
 const bail=mesh(g,new T.LatheGeometry(profile.map(([r,u])=>new T.Vector2(r,u-.05475)),32),0xeab574)
 bail.rotation.z=-s*Math.PI/2
 for(const u of [.026,.069]){
  const a=s*(u-.05475)
  rod(g,0x965827,[a-.0007,0,0],[a+.0007,0,0],.0111,.0111,32)
 }
 bails.push(g)
}
// Share geometry but keep the two sets of transforms independent on impact.
export const bowlerEnd=group(scene,0,0,20.12)
for(const part of [...stumps,...bails])bowlerEnd.add(part.clone())
// Bake untextured stadium pieces into a single draw call.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
scene.updateMatrixWorld(true)
const parts=[],remove=[]
scene.traverse(o=>{
 if(!o.isMesh||o.material.map||o===sky||!o.material.color||o.material.side===T.BackSide)return
 const centre=o.getWorldPosition(vec())
 if(centre.length()<32)return
 const geometry=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 geometry.applyMatrix4(o.matrixWorld)
 const c=o.material.color,colors=new Float32Array(geometry.attributes.position.count*3)
 for(let i=0;i<colors.length;i+=3)c.toArray(colors,i)
 geometry.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(geometry);remove.push(o)
})
remove.forEach(o=>o.removeFromParent())
const stadium=mesh(scene,mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true}))
stadium.castShadow=stadium.receiveShadow=false

// Short blades at the edges of the cut strip. A single mesh avoids per-blade draw calls.
{
 const v=[],c=[]
 for(let i=0;i<42000;i++){
  const z=rand()*22-1,x=(rand()<.5?1:-1)*(1.77+rand()**2*4.3)
  const h=.012+rand()*.026,w=.002+rand()*.004,shade=rand()*.22
  v.push(x-w,0,z,x+w,0,z,x+.018*rand(),h,z-.004)
  c.push(.048,.146,.038,.053,.16,.042,.105+shade*.4,.26+shade*.5,.064)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const turf=mesh(scene,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 turf.castShadow=false
}
