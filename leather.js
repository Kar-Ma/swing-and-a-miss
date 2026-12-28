import * as T from 'three'
import {mesh,vec,texture} from './world.js'
import relief from './materials/leather_normal.jpg?inline'
import gloss from './materials/leather_rough.jpg?inline'

// A separate seed keeps the hide and seam stable across scene changes.
let seed=6821
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const tau=2*Math.PI,R=.036
function map(url){
 const t=new T.TextureLoader().load(url)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,1);t.anisotropy=4
 return t
}
const normal=map(relief),roughness=map(gloss)
function stamp(c,x,y,angle){
 c.save();c.translate(x,y);c.rotate(angle)
 c.strokeStyle=c.fillStyle='#edbf72'
 for(const r of [78,84]){
  c.lineWidth=r===78?1.6:3;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 c.textAlign='center';c.textBaseline='middle'
 c.font='bold 64px Georgia';c.fillText('XI',0,-2)
 c.font='bold 13px Georgia';c.fillText('M A T C H',0,-48);c.fillText('5½  OZ',0,45)
 for(const s of [-1,1]){c.beginPath();c.arc(s*60,0,3,0,tau);c.fill()}
 c.restore()
}
const hide=texture(2048,1024,(c,w,h)=>{
 const shade=c.createLinearGradient(0,0,0,h)
 for(const [k,v] of [[0,'#740f18'],[.26,'#921322'],[.46,'#ab1822'],[.5,'#730910'],[.545,'#a51420'],[.81,'#9b121a'],[1,'#750b10']])shade.addColorStop(k,v)
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 for(let i=0;i<2200;i++){
  const x=random()*w,y=random()*h,r=random()*48+3,g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,random()<.58?'#40061622':'#f2614822');g.addColorStop(1,'#7b151800')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 stamp(c,523,712,-Math.PI/2)
 stamp(c,1516,299,Math.PI/2)
 // Dirt, shallow grazing scratches and a few exposed fibres.
 for(let i=0;i<230;i++){
  const x=random()*w,y=random()*h
  c.save();c.translate(x,y);c.rotate(random()*tau)
  const length=random()**3*65+2
  for(let j=0;j<8;j++){
   c.strokeStyle=random()<.22?'#49121572':'#f1a66d49'
   c.lineWidth=.25+random()*1.7;c.beginPath()
   c.moveTo(random()*9,j*1.1);c.quadraticCurveTo(length*.45,j*1.15+1,random()*length,j*1.17+2);c.stroke()
  }
  c.restore()
 }
 for(let i=0;i<88000;i++){
  c.fillStyle=random()<.55?'#3b031750':'#f69d7147'
  c.fillRect(random()*w,random()*h,random()*2+.45,random()*1.9+.38)
 }
})
hide.wrapS=T.RepeatWrapping
// X is the spin axis. The two hemispheres meet at a rolled leather lip.
const profile=x=>.00046*Math.exp(-((x/.0049)**2))+.00048*Math.exp(-(((Math.abs(x)-.00068)/.00052)**2))-.0004*Math.exp(-((x/.00032)**2))
function panels(){
 const pos=[],uv=[],colors=[],idx=[],N=192,M=160
 for(let j=0;j<=M;j++){
  const v=j*2/M-1,lat=v*(.35+1.22079632679*Math.abs(v)),x=R*Math.sin(lat)
  for(let i=0;i<=N;i++){
   const a=tau*i/N,y=Math.cos(a),z=Math.sin(a)
   const joint=Math.exp(-(((x>0?z*.707+y*.707:y*.707-z*.707)*R*Math.cos(lat)/.00053)**2))*Math.min(1,Math.abs(x)/.006)
   const r=R+profile(x)-joint*.00023
   pos.push(x*r/R,Math.cos(lat)*r*y,Math.cos(lat)*r*z)
   uv.push(i/N,.5+lat/Math.PI)
   const c=(1-.48*joint)*(1-.68*Math.exp(-((x/.00042)**2)))*(1-.21*Math.exp(-(((Math.abs(x)-.0058)/.0005)**2)))
   colors.push(c,c,c)
   const k=j*(N+1)+i
   if(i<N&&j<M)idx.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,data,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
 g.setIndex(idx);g.computeVertexNormals()
 const normals=g.attributes.normal
 for(let j=0;j<=M;j++){
  const k=j*(N+1),n=vec().fromBufferAttribute(normals,k).add(vec().fromBufferAttribute(normals,k+N)).normalize()
  for(const i of [k,k+N])normals.setXYZ(i,n.x,n.y,n.z)
 }
 return g
}
const wear={value:0}
export function ballWear(n){wear.value=Math.min(1,n/6)}
export function buildBall(ball){
 const mat=new T.MeshStandardMaterial({map:hide,vertexColors:true,normalMap:normal,normalScale:new T.Vector2(.82,.82),roughnessMap:roughness,roughness:.7})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.scuff=wear
  // Blend to a tangent plane near the spin axis where spherical UVs pinch.
  shader.vertexShader='varying vec2 endGrain;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n endGrain = position.yz*9.0 + vec2(.5);')
  shader.fragmentShader='varying vec2 endGrain;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`
    #include <map_fragment>
    float cap = smoothstep(.29,.418,abs(vMapUv.y-.5));
    vec3 pole = texture2D(map,vec2(.02,.015)+endGrain*vec2(.2,.24)).rgb;
    diffuseColor.rgb=mix(diffuseColor.rgb,pole*vColor.rgb,cap);
   `)
   .replace('#include <normal_fragment_maps>',`
    vec3 sideBump=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;
    vec3 tipBump=texture2D(normalMap,endGrain).xyz*2.-1.;
    float az=vMapUv.x*6.2831853;
    vec2 radial=vec2(cos(az),sin(az));
    vec2 rotated=vec2(dot(tipBump.xy,vec2(-radial.y,radial.x)),sign(.5-vMapUv.y)*dot(tipBump.xy,radial));
    normal=normalize(tbn*vec3(mix(sideBump.xy,rotated,cap)*normalScale,mix(sideBump.z,tipBump.z,cap)));
   `)
  shader.fragmentShader='uniform float scuff;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   float pore=mix(texture2D(roughnessMap,vRoughnessMapUv).g,texture2D(roughnessMap,endGrain).g,cap);
   float dry=1.0-smoothstep(.48,.52,vMapUv.y);
   float roughnessFactor=clamp(.19+.45*pore+dry*(.078+.085*scuff),.31,.74);
   diffuseColor.rgb*=1.0+.68*(pore-.5)+scuff*dry*.11;
  `)
 }
 mesh(ball,panels(),mat)
 // Each length of thread bows above the cover and returns into a punched hole.
 const path=new T.CatmullRomCurve3([vec(0,-.00026,-.00158),vec(0,.00013,-.00118),vec(0,.00022,0),vec(0,.00013,.00118),vec(0,-.00026,.00158)])
 const count=72*6
 const thread=new T.InstancedMesh(new T.TubeGeometry(path,9,.00034,7,false),new T.MeshStandardMaterial({roughness:.83}),count)
 const holes=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshStandardMaterial({color:0x410810,roughness:.89}),count)
 const o=new T.Object3D()
 let j=0
 for(const s of [-1,1])for(let n=0;n<3;n++)for(let i=0;i<72;i++){
  const a=(i+n*.18+.045*random())*tau/72,x=s*(.00148+n*.00157+.00013*(random()-.5))
  const r=Math.sqrt((R+profile(x))**2-x*x)
  o.rotation.set(a,s*(.13+.08*random()),-x/R)
  o.position.set(x,r*Math.cos(a),r*Math.sin(a))
  o.scale.set(1,.93+.12*random(),.94+.08*random());o.updateMatrix()
  thread.setMatrixAt(j,o.matrix)
  thread.setColorAt(j,new T.Color(0xffedc3).multiplyScalar(.64+.32*random()))
  const edge=a+.0015/r
  o.position.set(x,r*Math.cos(edge),r*Math.sin(edge))
  o.scale.set(.00061,.00008,.00051);o.updateMatrix();holes.setMatrixAt(j++,o.matrix)
 }
 ball.add(thread,holes)
}
