import * as T from 'three'
export function stands({scene,mesh,group,box,rod,texture,rand}){
 const steel=0x304350,cream=0xeee7d2
 const print=texture(4096,128,(c,w,h)=>{
 c.fillStyle='#063c43';c.fillRect(0,0,w,h)
 for(let i=0;i<8;i++){
 c.fillStyle=i%2?'#f4cb61':'#fff4d5';c.textAlign='center'
 c.font=i%2?'bold 57px Georgia':'italic 900 68px Arial'
 c.fillText(i%2?'S W I N G':'& A MISS',256+i*512,88)
 c.fillRect(i*512,25,3,78)
 }
 })
 print.wrapS=T.RepeatWrapping;print.repeat.x=-5
 function ring(r,h,y,mat,depth=0){
  const m=mesh(scene,new T.CylinderGeometry(r+depth,r,h,128,1,true),mat,0,y,10)
  m.material.side=T.BackSide;m.castShadow=false;return m
 }
 ring(60,1.08,.56,new T.MeshBasicMaterial({map:print}));ring(59.98,.09,1.13,cream)
 ring(57,.11,.08,0xfffbf3)
 const seating=texture(4096,1024,(c,w,h)=>{
  c.fillStyle='#13222d';c.fillRect(0,0,w,h)
  const palette=['#ffe9b8','#eef3ea','#263955','#f29445','#ce5339','#708389','#2689b2','#1b729e','#88bada','#dedac8']
  for(let j=0;j<15;j++){
   const y=64+68*j
   c.fillStyle='#4d5b63';c.fillRect(0,y-18,w,7)
   for(let i=0;i<238;i++){
    const x=i*17.2+rand()*2
    if(i%30<2){c.fillStyle='#988979';c.fillRect(x,y-63,18,62);c.fillStyle='#a99e8d';c.fillRect(x,y-32,18,6);continue}
    const yy=y+rand()*15-4
    c.fillStyle='#245775';c.fillRect(x,yy-34,16,38)
    if(rand()<.09)continue
    c.fillStyle=palette[rand()<.26?Math.floor(i/30)%3:Math.floor(rand()*10)]
    c.beginPath();c.ellipse(x+8,yy-16,7.4,22,rand()*.18-.09,0,7);c.fill()
    c.fillStyle=rand()<.52?'#8f5835':'#bc825a'
    c.beginPath();c.ellipse(x+8,yy-44,4.2,9,0,0,7);c.fill()
    c.fillStyle=rand()<.75?'#1e1713':'#ece5cd';c.fillRect(x+4,yy-54,9,8)
    if(rand()<.12)c.fillRect(x-1,yy-47,2,34)
    c.fillStyle='#08152c59';c.fillRect(x,yy-31,5,28)
    c.fillStyle='#14191f68';c.fillRect(x,yy,17,6)
   }
  }
  let sh=c.createLinearGradient(0,0,0,h);sh.addColorStop(0,'#071424d9');sh.addColorStop(.64,'#15243860');sh.addColorStop(.82,'#11233526');sh.addColorStop(1,'#141a2300')
  c.fillStyle=sh;c.fillRect(0,0,w,h)
 })
 // Soften distant seat rows and suppress subpixel shimmer on the zoom.
 seating.anisotropy=1
 const spectators=new T.MeshBasicMaterial({map:seating})
 spectators.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, .25);')
 }
 seating.wrapS=T.RepeatWrapping;seating.repeat.x=-4
 for(let tier=0;tier<2;tier++){
  const r=61+5*tier,y=1+10*tier
  ring(r,7.85,y+3.925,spectators,10)
  ring(r+8,2.4,y+8.9,steel)
  ring(r+3.9,.6,y+7.86,cream)
  ring(r+3.86,.33,y+7.83,0x1a535c)
  for(const z of [8.34,8.65,8.94])ring(r+4,.044,y+z,cream)
 }
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16,g=group(scene,Math.sin(a)*70,0,10+Math.cos(a)*70);g.rotation.y=a
  for(let j=0;j<9;j++)box(g,steel,-6.5+j*1.6,9.96,-1,.09,2,.14)
  box(g,cream,0,10.95,-2.62,13.8,.22,4.3)
  box(g,steel,0,10.69,-2.62,13.8,.25,4.3)
  const roof=group(g,0,20,0)
  box(roof,0xd7d8d0,0,0,0,13.98,.26,17).rotation.x=.15
  box(roof,cream,0,1.24,-8.46,12.32,.36,.25)
  for(let j=-2;j<=2;j++){
   const x=j*2.7
   rod(roof,steel,[x,-1.34,8],[x,1.08,-8.5],.1)
   rod(roof,steel,[x,-2,4],[x,1.08,-8.5],.082)
  }
  box(g,steel,0,18,5,.44,11,.48)
  rod(g,cream,[0,24,5],[0,21.32,-8.5],.065)
  rod(g,steel,[0,24,5],[0,19,8],.07)
  for(let k=0;k<6;k++){
   let x=-6+k*2
   rod(g,steel,[x,21,-8.4],[x+1,19.94,-8.4],.046)
   rod(g,steel,[x+1,19.94,-8.4],[x+2,21,-8.4],.046)
  }
  box(g,steel,0,19.94,-8.4,12.3,.092,.1)
  if([2,6,10,14,18,22,26,30].includes(i)){
   const tower=group(g,0,0,7)
   for(let s of [-1,1])rod(tower,steel,[s*1.8,14,0],[s*.86,34,0],.16)
   for(let j=0;j<8;j++){
    const s=j%2?1:-1
    rod(tower,steel,[s*(1.55-j*.09),17+j*2,0],[-s*(1.46-j*.09),19+j*2,0],.095)
   }
   const head=group(tower,0,34,0);head.rotation.x=-.36
   box(head,0x243849,0,0,0,10.6,4.55,.65)
   for(let j=-6;j<=6;j++)for(let k=-2;k<=2;k++)
    box(head,rand()<.94?0xfffce9:0x83939b,j*.78,k*.82,-.36,.65,.69,.15)
  }
 }
 for(const z of [-49,69]){
  box(scene,0xd9d3be,0,4,z,11,8,.24)
  for(let i=-16;i<=16;i++)box(scene,0xfffdf3,i*.33,4,z+.23,.315,7.84,.12)
  for(let i=-1;i<2;i++)box(scene,steel,i*4,.26,z+.5,.45,.52,.33)
 }
}

