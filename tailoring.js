import * as T from 'three'
import {vec,texture} from './world.js'
import {form} from './form.js'
import {smooth} from './sim.js'

const weave=texture(256,256,(c,w,h)=>{
 c.fillStyle='#fffcf0';c.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  c.fillStyle=(x+y)%4?'#b9b1a714':'#ede2c928';c.fillRect(x,y,1,2)
 }
})
export const cotton=new T.MeshStandardMaterial({map:weave,bumpMap:weave,bumpScale:.00018,roughness:.93})
const jersey=cotton.clone()
jersey.vertexColors=true
const shirtSegments=48
const bell=x=>Math.exp(-x*x)
const crease=x=>bell(x)-.66*bell(x-1.42)

// Join the texture boundary normals so a fold can cross the back seam.
function shade(g,n){
 g.computeVertexNormals()
 const normal=g.attributes.normal,a=vec(),b=vec()
 for(let i=0;i<normal.count;i+=n+1){
  a.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,i+n)).normalize()
  normal.setXYZ(i,a.x,a.y,a.z);normal.setXYZ(i+n,a.x,a.y,a.z)
 }
}

// Tucked hem, loose midriff and bias folds running from the armpits.
// Sample before binding to keep the weave attached to the bend of the trunk.
export function tunic(parent){
 const n=shirtSegments
 const rows=[[-.079,.136,.105],[-.018,.154,.118],[.02,.16,.121],[.047,.17,.13],[.065,.169,.128],[.112,.166,.122],[.157,.163,.119],[.199,.17,.122],[.255,.181,.125],[.307,.193,.126],[.349,.197,.116],[.374,.187,.104],[.393,.17,.094],[.409,.136,.085],[.426,.086,.073]]
 const shirt=form(parent,cotton,rows,.011,n,.011)
 const g=shirt.geometry,p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=g.attributes.uv.getX(i)*Math.PI*2
  const side=Math.abs(Math.sin(a)),rear=z<0?1:-1
  const tuck=y-.062-.022*Math.sin(3*a+.4)-.012*Math.sin(5*a)
  const pull=y-.23-.44*Math.abs(x)+rear*.026*Math.sin(2*a)
  const ripple=.006*crease(tuck/.017)+.0035*crease((tuck-.052+.019*Math.cos(4*a))/.018)
   +.0048*crease(pull/.019)*side+.003*crease((pull+.057-.14*x)/.024)*side
   +.0032*Math.sin(11*a+8*y)*bell((y-.133)/.085)
  p.setXYZ(i,x+Math.sin(a)*ripple,y,z+Math.cos(a)*ripple)
 }
 shade(g,n)
 return shirt
}

// A rounded elbow rotates each cross section about the same joint as the
// skeleton. Spherical interpolation keeps the section from collapsing at 90°.
function armSurface(arm,elbow,wrist,skin){
 const upper=-elbow.position.y,lower=-wrist.position.y,n=18
 const rows=[[.09,.046],[upper-.145,.048],[upper-.103,.046],[upper-.071,.041],
  [upper-.046,.038],[upper-.023,.036],[upper,.0365],[upper+.019,.037],
  [upper+.043,.04],[upper+.073,.042],[upper+.107,.04],[upper+lower*.63,.032],
  [upper+lower*.86,.026],[upper+lower,.025],[upper+lower+.022,0]]
 const surface=form(arm,skin,rows.map(([t,r])=>[-t,r,r*1.04]).reverse(),0,n)
 const g=surface.geometry,p=g.attributes.position,norm=g.attributes.normal
 shade(g,n)
 const rest=p.clone(),base=norm.clone(),v=vec(),q=new T.Quaternion()
 const pivot=elbow.position
 surface.frustumCulled=false
 return ()=>{
  for(let i=0;i<p.count;i+=n+1){
   const t=smooth(.5+(pivot.y-rest.getY(i))/.135)
   if(!t)break
   q.identity().slerp(elbow.quaternion,t)
   for(let j=i;j<=i+n;j++){
    v.fromBufferAttribute(rest,j).sub(pivot).applyQuaternion(q).add(pivot)
    p.setXYZ(j,v.x,v.y,v.z)
    v.fromBufferAttribute(base,j).applyQuaternion(q)
    norm.setXYZ(j,v.x,v.y,v.z)
   }
  }
  norm.needsUpdate=p.needsUpdate=true
 }
}

export function tailoredArm(arm,elbow,wrist,skin,side){
 const bend=armSurface(arm,elbow,wrist,skin)
 const n=32,len=-elbow.position.y*.60
 // Folded return inside the sleeve, narrow woven trim and a soft shoulder.
 const rows=[[len-.007,.046],[len,.058],[len,.062],[len-.003,.063],
  [len-.009,.063],[len-.01,.063],[len-.015,.063],[len-.016,.063],
  [len-.021,.062],[len-.032,.061],[len-.056,.063],[.104,.064],[.078,.066],
  [.048,.068],[.021,.069],[0,.068],[-.018,.065],[-.036,.057],[-.05,.043],[-.058,.026],[-.061,0]]
 const sleeve=form(arm,jersey,rows.map(([t,r])=>[-t,r,r*1.035]),0,n)
 const g=sleeve.geometry,p=g.attributes.position,rest=p.clone()
 const white=new T.Color(0xffffff),edge=new T.Color(0xf7f3e7)
 const colors=[],pulls=[],ink=new T.Color(0x304350)
 for(let i=0;i<p.count;i++){
  const t=-p.getY(i),a=g.attributes.uv.getX(i)*2*Math.PI
  const d=len-t,u=t+.021*Math.sin(a+side*.47)+.009*Math.cos(2*a)
  const f=(.0046*crease((u-.078)/.015)+.0032*crease((u-.123)/.013)
    +.0022*Math.sin(6*a+side*t*14))*smooth(d/.047)*smooth((t+.03)/.05)
  const r=Math.hypot(p.getX(i),p.getZ(i))
  rest.setXYZ(i,p.getX(i)+Math.sin(a)*f,p.getY(i)+.004*Math.sin(2*a+side)*smooth(r/.06),p.getZ(i)+Math.cos(a)*f)
  const color=d<.003?edge:d>=.0095&&d<=.0155?ink:white
  colors.push(color.r,color.g,color.b)
  pulls.push(smooth((.106-t)/.167))
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 sleeve.frustumCulled=false
 const inward=vec(),inv=new T.Quaternion()
 return ()=>{
  bend()
  // Ease the sleeve head in towards the collar in chest space. Leave the
  // cuff free to follow the upper arm through the complete bowling arc.
  inv.copy(arm.quaternion).invert()
  inward.set(-side*.054,.008,0).applyQuaternion(inv)
  for(let i=0;i<p.count;i++){
   const k=pulls[i]
   p.setXYZ(i,rest.getX(i)+k*inward.x,rest.getY(i)+k*inward.y,rest.getZ(i)+k*inward.z)
  }
  p.needsUpdate=true;shade(g,n)
 }
}

// The fast bowler twists further than the other players. Pin the bottom
// rings to the trousers and let the rest follow the rotating rib cage.
export function tuckedShirt(shirt,waist,arms){
 const g=shirt.children[0].geometry,p=g.attributes.position,rest=p.clone()
 const toShirt=new T.Matrix4(),v=vec(),anchor=vec(),up=vec()
 const bias=arms.map(({s})=>{
  const delta=new Float32Array(p.count)
  for(let i=0;i<p.count;i++){
   const x=-s*p.getX(i),y=p.getY(i),z=p.getZ(i)
   const d=y-.24-.52*x
   delta[i]=(.007*crease(d/.02)+.005*crease((d+.071-.13*x)/.019))
    *smooth((Math.abs(z)-.018)/.084)*bell((x-.052)/.135)*smooth((.39-y)/.08)
  }
  return delta
 })
 return ()=>{
  shirt.updateWorldMatrix(true,false)
  toShirt.copy(shirt.matrixWorld).invert().multiply(waist.matrixWorld)
  const tension=arms.map(({shoulder})=>smooth((up.set(0,-1,0).applyQuaternion(shoulder.quaternion).y+1)*.65))
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(rest,i)
   const y=v.y,pin=1-smooth((y-.026)/.258)
   anchor.set(-v.x,.083+1.23*y,-v.z).applyMatrix4(toShirt)
   v.lerp(anchor,pin)
   v.z+=Math.sign(v.z)*(bias[0][i]*tension[0]+bias[1][i]*tension[1])
   p.setXYZ(i,v.x,v.y,v.z)
  }
  p.needsUpdate=true
  shade(g,shirtSegments)
 }
}
