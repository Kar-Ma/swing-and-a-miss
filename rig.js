import * as T from 'three'
import {smooth} from './sim.js'
const V=T.Vector3,down=new V(0,-1,0)
export function rig(root){
 const joints=[],skins=[]
 function bone(parent,name,x=0,y=0,z=0){
  const b=new T.Bone()
  b.name=name;b.position.set(x,y,z);parent.add(b);joints.push(b)
  return b
 }
 function skin(mesh,weights){
  const geo=mesh.geometry,pts=geo.attributes.position
  const indices=[],values=[]
  for(let i=0;i<pts.count;i++){
   const [a,b=a,t=0]=weights(new V().fromBufferAttribute(pts,i),i)
   indices.push(joints.indexOf(a),joints.indexOf(b),0,0)
   values.push(1-t,t,0,0)
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(values,4))
  const obj=new T.SkinnedMesh(geo,mesh.material)
  mesh.removeFromParent();root.add(obj);skins.push(obj)
  obj.frustumCulled=false;obj.castShadow=obj.receiveShadow=true
  return obj
 }
 function bind(){
  root.updateWorldMatrix(true,true)
  const skeleton=new T.Skeleton(joints)
  for(const s of skins)s.bind(skeleton,s.matrixWorld)
  return skeleton
 }
 return {bone,skin,bind}
}
export const point=b=>b.getWorldPosition(new V())
export function orient(b,rotation){
 b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(rotation))
}
// Two-segment inverse kinematics. Both joints share a bend plane so the sleeves
// and trouser knees twist continuously through the stroke.
export function solve(first,second,tip,target,pole){
 const a=point(first),axis=target.clone().sub(a)
 const l=second.position.length(),r=tip.position.length()
 const d=T.MathUtils.clamp(axis.length(),Math.abs(l-r)+.0001,l+r-.00001)
 axis.normalize()
 const along=(l*l+d*d-r*r)/(2*d)
 const side=pole.clone().projectOnPlane(axis).normalize()
 const elbow=axis.clone().multiplyScalar(along).addScaledVector(side,Math.sqrt(Math.max(0,l*l-along*along)))
 const x=axis.clone().cross(side).normalize()
 function align(joint,dir){
  const y=dir.normalize().negate(),z=x.clone().cross(y).normalize()
  orient(joint,new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)))
 }
 align(first,elbow.clone());align(second,axis.multiplyScalar(d).sub(elbow))
 return point(tip).distanceTo(target)
}
export function blend(a,b,dist,range){return [a,b,smooth(.5+dist/(range*2))]}
