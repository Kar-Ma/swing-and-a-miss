import * as T from 'three'
import {group,mesh,rod,orb,box,texture} from './world.js'
import {line} from './form.js'

// Keep the toe, contact plane and both wrist targets fixed.
export const gripY=side=>side===1?.061:-.037
const graphite='#101e2b',volt='#c2fb29',ice='#f6faf3'
function graphics(c,back){
 c.save()
 c.translate(back?1280:0,0)
 const poly=(color,...points)=>{
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
 }
 const silver=c.createLinearGradient(0,0,510,190)
 for(const [x,col] of [[0,'#728690'],[.32,'#f1ffff'],[.59,'#889aa6'],[1,'#fbfff4']])silver.addColorStop(x,col)
 poly('#c59560',176,0,336,0,256,610)
 poly('#ebc893',182,0,330,0,256,571)
 const end=back?1230:794
 poly(volt,28,185,484,138,484,end-237,28,end+34)
 poly(graphite,28,156,484,112,484,end-281,28,end)
 poly('#294058',28,159,430,119,28,393)
 poly('#354e62',484,272,484,end-284,28,end-6)
 poly(volt,28,156,296,130,28,249)
 poly(silver,484,115,484,178,181,235)
 if(back){
  poly('#101e2b',28,612,484,399,484,555,28,1083)
  poly(volt,28,888,484,535,484,581,28,1032)
  poly(silver,28,752,327,589,28,843)
  for(let i=0;i<7;i++)poly(ice,323+i*20,869-i*12,332+i*20,864-i*12,350+i*20,803-i*12,341+i*20,808-i*12)
 }else{
  poly(silver,28,616,300,514,28,736)
  poly(graphite,28,837,308,670,28,868)
 }
 // Custom slashed XI monogram, mirrored in style across the two faces.
 c.save();c.translate(88,back?292:271);c.transform(1,-.12,-.16,1,29,0)
 poly(ice,0,0,84,0,240,265,154,265)
 poly(ice,159,0,245,0,82,265,-5,265)
 poly(volt,274,0,352,0,352,265,274,265)
 c.restore()
 if(back){
  poly(graphite,39,2080,473,1835,473,2300,39,2300)
  poly(volt,39,2108,473,1858,473,1897,39,2147)
  c.font='italic 900 60px Arial';c.fillStyle=ice;c.fillText('XI   /   PRO',103,2236)
 }else{
  c.fillStyle=graphite;c.font='italic 900 44px Arial';c.fillText('P R O',318,699)
 }
 c.restore()
}
const willow=texture(2560,2560,(c,w,h)=>{
 let seed=1793
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 c.fillStyle='#f4dbae';c.fillRect(0,0,w,h)
 for(let i=0;i<1200;i++){
  const x=rand()*w
  c.strokeStyle=rand()<.52?'#bc6b2910':'#fffedb30';c.lineWidth=rand()*4
  c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+7,h*.6,x-4,h);c.stroke()
 }
 for(let i=0;i<50;i++){
  const x=14+51*i+rand()*12
  c.fillStyle='#a95d285a';c.fillRect(x,0,3,h)
  c.fillStyle='#fff9e26a';c.fillRect(x+3,0,5,h)
 }
 graphics(c,false);graphics(c,true)
 c.fillStyle=graphite;c.fillRect(0,h-34,w,34)
 c.fillStyle=volt;c.fillRect(0,h-38,w,5)
})
willow.wrapS=T.RepeatWrapping
function blade(){
 const pos=[],uv=[],ix=[]
 // Millimetres from toe, half width, edge thickness and spine depth.
 const rows=[[0,47,19,21],[2,51,21,24],[7,53,23,26],[18,53.8,24,28],[55,53.8,27,36],[107,53.8,32,51],[157,53.8,36,61],[205,53.8,37,65],[260,53.8,36,63],[345,53.8,33,57],[431,53.8,27,48],[480,53.8,22,44],[501,53.8,20,42],[511,52,19,40],[518,46,19,39],[530,24,23,35],[535,18,26,32],[540,15,29,30]]
 // Independent face and spine UV islands joined by rounded bare edges.
 const ring=[]
 for(let i=0;i<=32;i++)ring.push([i/16-1,0,i/32])
 for(let i=1;i<8;i++)ring.push([1,i/8,1+1.5*i/8])
 for(let i=0;i<=32;i++)ring.push([1-i/16,1,2.5+i/32])
 for(let i=1;i<=8;i++)ring.push([-1,1-i/8,3.5+1.5*i/8])
 const N=ring.length
 for(const [j,[y,w,edge,depth]] of rows.entries()){
  const face=15+5*Math.sin(Math.PI*y/540)
  for(const [i,[s,f,u]] of ring.entries()){
   const x=s*(w-3.5+3.5*Math.sin(f*Math.PI))
   const ridge=(1-Math.abs(s))**1.48
   const z=face-1.6*s*s-(edge-1.6)*f-(depth-edge)*ridge*f
   pos.push(x/1000,(y-724)/1000,z/1000)
   uv.push(u/5,y/540)
   const k=j*N+i
   if(i<N-1&&j)ix.push(k-N,k-N+1,k,k-N+1,k+1,k)
  }
 }
 // Separate end grain avoids blending the toe guard into the willow
 // and keeps the face normals independent from the flat end caps.
 for(const top of [false,true]){
  const offset=top?(rows.length-1)*N:0,cap=pos.length/3
  pos.push(0,top?-.184:-.724,0)
  uv.push(.4,top?.999:.003)
  for(let i=0;i<N;i++){
   const k=3*(offset+i)
   pos.push(pos[k],pos[k+1],pos[k+2])
   uv.push(.4,top?.999:.003)
   if(i)ix.push(cap,cap+i+(top?0:1),cap+i+(top?1:0))
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(ix);geo.computeVertexNormals()
 return geo
}
const wood=blade(),finish=new T.MeshStandardMaterial({map:willow,roughness:.48})
const gripMap=texture(384,1024,(c,w,h)=>{
 c.fillStyle=graphite;c.fillRect(0,0,w,h)
 for(let y=-20;y<h;y+=17){
  c.strokeStyle=y>815&&y<995?volt:'#566674';c.lineWidth=y>815&&y<995?12:5
  c.beginPath()
  for(let x=0;x<=w;x+=32)c.lineTo(x,y+(x%64?12:0))
  c.stroke()
 }
})
const rubber=new T.MeshStandardMaterial({map:gripMap,bumpMap:gripMap,bumpScale:.0011,roughness:.86})
export function matchBat(parent){
 const bat=group(parent)
 mesh(bat,wood,finish)
 rod(bat,0xe3bd81,[0,-.196,0],[0,-.168,0],.015,.014,32)
 const grip=mesh(bat,new T.CylinderGeometry(.016,.015,.298,40),rubber,0,-.023,0)
 grip.scale.z=1.1
 rod(bat,0xc2fb29,[0,.121,0],[0,.126,0],.018,.02,32)
 rod(bat,0x101e2b,[0,.126,0],[0,.133,0],.02,.019,32)
 return bat
}
export function makeBat(player){
 const bat=matchBat(player)
 const ink=0x193437,cream=0xfffaeb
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
