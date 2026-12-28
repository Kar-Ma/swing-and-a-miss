import * as T from 'three'
import {mesh,vec} from './world.js'
// Horizontal sections: elevation, half width, depth, then horizontal and depth offsets.
export function form(parent,mat,rows,fold=0,n=36){
 const vertices=[],uv=[],ix=[]
 for(let j=0;j<rows.length;j++){
  const [y,w,d,x=0,z=0]=rows[j]
  for(let i=0;i<=n;i++){
   const a=2*Math.PI*i/n
   const f=1+fold*(.52*Math.cos(8*a+5*y)+.26*Math.sin(13*a-6*y)+.24*Math.cos(17*a+19*y))
   vertices.push(x+Math.sin(a)*w*f,y,z+Math.cos(a)*d*f)
   uv.push(i/n,j/(rows.length-1))
   let k=j*(n+1)+i
   if(i<n&&j)ix.push(k-n-1,k-n,k,k-n,k+1,k)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 return mesh(parent,geo,mat)
}
export function line(parent,color,points,width){
 return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>vec(...v))),16,width,7,false),color)
}
