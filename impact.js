import * as T from 'three'
import {scene,texture,mesh} from './world.js'
import {smooth} from './sim.js'

// Soft contact under the ball and a small spray of loose soil in pitch space.
const shadowMap=texture(64,64,c=>{
 const g=c.createRadialGradient(32,32,1,32,32,32)
 g.addColorStop(0,'#24140be6');g.addColorStop(.46,'#30190978');g.addColorStop(1,'#29180800')
 c.fillStyle=g;c.fillRect(0,0,64,64)
})
const shade=mesh(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shadowMap}))
shade.rotation.x=-Math.PI/2;shade.castShadow=shade.receiveShadow=false
const soil=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),32)
scene.add(soil);soil.frustumCulled=false
const temp=new T.Object3D()
for(let i=0;i<soil.count;i++)soil.setColorAt(i,new T.Color(i%3===0?0x775332:i%3===1?0xaa7c4c:0xedc181))
export function impact(b,flying){
 shade.visible=flying&&(!b.hit||['nick','inside','batpad','wood','played'].includes(b.hit.type))&&b.y<.85
 if(shade.visible){
  const gap=Math.max(0,b.y-.036)
  shade.position.set(b.x+gap*.94,.006,b.z-gap*.45)
  shade.scale.set(.167+gap,.14+.65*gap,1)
  shade.material.opacity=.85*(1-smooth(gap/.81))
 }
 const age=b.bounce?b.t-b.bounce.time:-1
 soil.visible=flying&&age>=0&&age<.045
 if(!soil.visible)return
 for(let i=0;i<soil.count;i++){
  const t=age,side=Math.sin(i*7.31)
  temp.position.set(b.bounce.x+side*(.014+t*(1+i%6)),.007+t*(.58+i%7*.44)-4.905*t*t,b.bounce.z-t*(4+i%12))
  temp.rotation.set(i+t*72,i*2,.4+i)
  temp.scale.setScalar(.0007+.00045*(i%4));temp.scale.z*=1.68
  temp.updateMatrix();soil.setMatrixAt(i,temp.matrix)
 }
 soil.instanceMatrix.needsUpdate=true
}
