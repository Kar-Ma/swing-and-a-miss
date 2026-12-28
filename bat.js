import * as T from 'three'
import {group,mesh,rod,orb,box,texture,rand} from './world.js'
import {line} from './form.js'

// The pose origin stays fixed relative to the toe and the collision plane.
// Short handle, 555 mm blade and a 295 mm grip including the end cap.
export const gripY=side=>side===1?.061:-.037
export function makeBat(player){
 const bat=group(player)
 const willow=texture(512,2048,(c,w,h)=>{
  c.fillStyle='#f2d6a5';c.fillRect(0,0,w,h)
  for(let i=0;i<180;i++){
   c.fillStyle=rand()<.52?'#bc6b2910':'#fffedb28';c.fillRect(rand()*w,0,rand()*3,h)
  }
  for(let i=0;i<10;i++){
   const x=12+52*i+rand()*12
   c.fillStyle='#a95d283a';c.fillRect(x,0,2,h)
   c.fillStyle='#fff9e264';c.fillRect(x+3,0,4,h)
  }
  // Splice and small face decal. Edges and the back stay bare.
  function chevron(y,depth,color){
   c.fillStyle=color;c.beginPath();c.moveTo(54,y);c.lineTo(458,y);c.lineTo(458,y+depth)
   c.lineTo(256,y+depth+94);c.lineTo(54,y+depth);c.fill()
  }
  c.fillStyle='#bd8549';c.beginPath();c.moveTo(185,0);c.lineTo(327,0);c.lineTo(256,584);c.fill()
  chevron(204,376,'#b08a4a');chevron(195,350,'#1b393b')
  c.fillStyle='#ffdf95';c.textAlign='center';c.font='bold 225px Georgia';c.fillText('XI',256,486)
 })
 const pos=[],uv=[],ix=[],N=64
 // Height from toe, half width, edge thickness and spine depth in mm.
 const rows=[[0,37,15,16],[2,46,19,21],[7,51,22,25],[16,53,24,29],[48,53.7,28,38],[115,53.8,34,56],[195,53.8,37,63],[270,53.8,36,61],[390,53.8,30,51],[475,53.8,22,44],[504,53.5,19,40],[519,52,18,38],[530,47,18,37],[540,35,20,35],[548,23,24,33],[555,15,28,30]]
 for(const [j,[y,w,edge,depth]] of rows.entries()){
  for(let i=0;i<=N;i++){
   const a=2*Math.PI*i/N,s=Math.sin(a),c=Math.cos(a)
   const x=Math.sign(s)*Math.abs(s)**.42
   const face=15+5*Math.sin(Math.PI*y/555)
   const z=face-edge*.5+Math.sign(c)*Math.abs(c)**.44*edge*.5-(c<0?(depth-edge)*(1-Math.abs(x)**1.25):1.6*x*x)
   pos.push(x*w/1000,(y-724)/1000,z/1000)
   uv.push(c>.62?.5+x*.5:.01,y/555)
   const k=j*(N+1)+i
   if(i<N&&j)ix.push(k-N-1,k-N,k,k-N,k+1,k)
  }
 }
 for(let i=1;i<N-1;i++){
  const k=(rows.length-1)*(N+1)
  ix.push(0,i+1,i,k,k+i,k+i+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 mesh(bat,geo,new T.MeshStandardMaterial({map:willow,roughness:.6}))
 const ink=0x193437,cream=0xfffaeb
 rod(bat,0xce995a,[0,-.183,0],[0,-.144,0],.016,.014,24)
 rod(bat,ink,[0,-.151,0],[0,.12,0],.015,.016,24)
 rod(bat,ink,[0,.118,0],[0,.126,0],.02,.019,24)
 for(let i=0;i<11;i++)rod(bat,i===1?0xe0bb74:0x355456,[0,-.149+i*.005,0],[0,-.147+i*.005,0],.0156,.0156,24)
 for(const side of [-1,1]){
  const h=group(bat,0,gripY(side),0)
  h.rotation.y=side*.51
  h.rotation.z=-side*.11
  orb(h,cream,0,0,-.025,.046,.048,.03)
  orb(h,cream,side*.008,0,-.052,.037,.041,.028)
  for(let i=0;i<4;i++){
   const y=(i-1.5)*.021
   line(h,0xe2dac8,[[-.032,y,-.021],[-.031,y,.012],[0,y,.031],[.031,y,.012],[.032,y,-.021]],.0108)
   for(const s of [-1,1]){
    const pad=box(h,cream,s*.019,y,.029,.037,.020,.023,.008)
    pad.rotation.y=s*.42
   }
  }
  orb(h,cream,-side*.039,-side*.015,-.006,.018,.032,.021).rotation.z=side*.42
  box(h,ink,0,0,.043,.005,.068,.002,.001)
 }
 return bat
}
