import * as T from 'three'
import {gripRig} from './grip.js'
import {group,mesh,orb,texture,rand,vec} from './world.js'
const view=new T.Scene(),lens=new T.PerspectiveCamera(45,1,.005,3)
const key=new T.DirectionalLight(0xffefd7,3.55)
key.position.set(-2,3,1)
view.add(key,new T.HemisphereLight(0xe4efff,0xffccb3,1.04))
const mount=group(view),ball=group(mount)
const grain=texture(1024,512,(c,w,h)=>{
 c.fillStyle='#ab1120';c.fillRect(0,0,w,h)
 for(let i=0;i<110000;i++){c.fillStyle=rand()<.48?'#3f020947':'#ff967142';c.fillRect(rand()*w,rand()*h,rand()*3,rand()*2)}
 for(let i=0;i<240;i++){c.fillStyle='#ffb99044';c.fillRect(rand()*w,rand()*h,rand()*20,.6)}
 c.font='bold 34px Georgia';c.fillStyle='#ebba5f';c.textAlign='center';c.fillText('✦  XI  ✦',243,162)
 c.font='bold 15px Georgia';c.fillText('MATCH BALL',243,184)
})
const leather=mesh(ball,new T.SphereGeometry(.036,96,64),new T.MeshStandardMaterial({map:grain,bumpMap:grain,bumpScale:.0018,roughness:.31}))
leather.rotation.z=Math.PI/2
// A soft occlusion band follows each contact patch and fades as the fingers extend.
const held={value:0},rollAngle={value:0}
leather.material.onBeforeCompile=shader=>{
 shader.uniforms.held=held;shader.uniforms.rollAngle=rollAngle
 shader.fragmentShader='uniform float held; uniform float rollAngle;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 n=normalize(vNormal);
  float lateral=abs(n.x*cos(rollAngle)+n.y*sin(rollAngle));
  float shade=(1.-smoothstep(.19,.39,abs(lateral-.33)))*smoothstep(-.1,.48,n.z);
  outgoingLight*=1.-.52*shade*held;
  #include <opaque_fragment>
 `)
}
for(let x of [-.0055,-.0017,0,.0017,.0055]){
 let ring=mesh(ball,new T.TorusGeometry(Math.sqrt(.036**2-x*x),x===0?.00087:.00037,8,90),x===0?0x5c070e:0x9e1721,x);ring.rotation.y=Math.PI/2
}
const stitches=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:0xf3d3a1}),6*72)
ball.add(stitches)
let j=0
for(let s of [-1,1])for(let n=0;n<3;n++)for(let i=0;i<72;i++){
 const a=(i+n*.22)*Math.PI/36,x=s*(.00135+n*.00157),r=Math.sqrt(.036**2-x*x)+.0001
 const o=new T.Object3D();o.position.set(x,r*Math.cos(a),r*Math.sin(a));o.rotation.set(a,s*.21,0);o.scale.set(.00046,.0005,.00136);o.updateMatrix();stitches.setMatrixAt(j++,o.matrix)
}
const anchor=group(view),hand=gripRig(anchor)
export function foreground(renderer,b,ratio,state,time,grip,study=false,pull=1){
 if(state==='end'||b.hit&&b.age>.036)return
 const intro=state==='intro',radius=study?Math.min(.355,ratio*.372):Math.min(.29,ratio*.32),d=.036/(radius*.828)
 lens.aspect=ratio;lens.updateProjectionMatrix()
 mount.position.set(0,-d*.828*(study?.13+.03*(1-grip):intro?(ratio<.87?.36:.46):.547-grip*.092),-d*(2-pull))
 mount.rotation.set(-.12,b.seam*.01745,intro?-.28:-b.seam*.018)
 ball.rotation.x=intro?time*.26:b.spin
 anchor.position.copy(mount.position)
 anchor.position.z-=.003
 if(grip>0){
  const roll=-.075+.054*Math.sin(time*10)+.07*Math.sin(time*4.8)
  mount.rotation.z=roll*grip
  mount.position.x=.0015*Math.sin(time*10)*grip
 }
 held.value=grip*grip;rollAngle.value=mount.rotation.z
 hand(grip,time)
 renderer.clearDepth();renderer.render(view,lens)
}
export function matchBall(){return mount.clone()}
