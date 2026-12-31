export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
export const mix=(a,b,t)=>a+(b-a)*t
export const smooth=t=>(t=clamp(t),t*t*(3-2*t))
export const step=1/1200
// The batter only remembers what happened at the crease. A delivery
// left alone teaches him less than one that forced him to play.
export function expectation(history){
 let m=0
 for(const ball of history){
  const cue=(ball.end==='leave'?.24:1)*clamp(ball.movement/.101,-1,1)
  m=clamp(.51*m+.7*cue,-1,1)
 }
 return m
}
// Read the kick off the pitch independently of swing or delivery length.
// One lively ball nudges the guard. Repetition commits the hands higher.
export function bounceExpectation(history){
 let read=0
 for(const b of history){
  const kick=clamp((b.bounce.rebound-.62)/.16,-1,1)
  read=clamp(.65*read+.62*kick,-1,1)
 }
 return read
}
export function lbw(b,x,y,z){
 const t=-z/b.vz
 const at=x+b.vx*t, height=y+b.vy*t-4.905*t*t
 const reason=b.bounce.x>.1143?'Pitched outside leg':Math.abs(x)>.1143?'Impact outside '+(x>0?'leg':'off'):Math.abs(at)>.149?'Missing '+(at>0?'leg':'off'):height>.747?'Going over':'Hitting the stumps'
 b.appeal={at,height,reason}
 return reason==='Hitting the stumps'
}
const lines=[.55,.49,.535,.63,.52,.57]
const rad=Math.PI/180
export function delivery(i=0,memory=0,bounceRead=0){
 const bladeLift=.30*Math.max(0,bounceRead)**2
 return {i,memory,bounceRead,bladeLift,x:-.31,y:2.16,z:18.45,vx:lines[i],vy:[-3.85,-3.52,-3.72,-4.28,-3.59,-4.04][i],vz:-37,
 t:0,seam:0,rps:8,spin:0,bat:-.061,bounce:null,hit:null,end:null,age:0,shift:0,read:0}
}
export function tick(b,dt=step){
 if(b.end)return
 const prev={x:b.x,y:b.y,z:b.z}
 b.t+=dt;b.spin+=b.rps*dt*2*Math.PI
 const speed=Math.hypot(b.vx,b.vy,b.vz),q=.5*1.2*Math.PI*.036**2*speed**2/.16
 const drag=.47*q/speed
 const side=b.bounce||b.hit?0:q*.115*Math.sin(3*b.seam*rad)
 b.vx+=(side-drag*b.vx)*dt;b.vy+=(-9.81-drag*b.vy+(b.hit?0:q*(8+.35*(b.rps-8))*.008))*dt;b.vz-=drag*b.vz*dt
 b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
 if(!b.bounce){
  b.shift=b.x-(-.31+(18.45-b.z)*lines[b.i]/37)
  if(b.z>8)b.read=b.shift
  // The batter reads early movement, then commits. Repeated lines shift the guard.
  const line=-.061+(lines[b.i]-.55)*.45
  b.leave=b.read<(-.053+.014*clamp(-b.memory)) && b.memory<.4
  b.bat=clamp(line+b.read*(b.read<0?1.32:1.81)+b.memory*Math.abs(b.memory)*.049,-.25,[-.013,.018,.022,-.003,-.009,.023][b.i])

  if(b.y<=.036){
   const f=(prev.y-.036)/(prev.y-b.y)
   b.bounce={rpm:Math.round(b.rps*60),angle:b.seam,x:mix(prev.x,b.x,f),z:mix(prev.z,b.z,f),time:b.t}
   // Gameplay tuning: keep stock length and lift close across spins,
   // then trade skid for extra carry around the original 480 rpm bounce.
   const rebound=b.rps<8?mix(.42,.62,(b.rps-5)/3):mix(.62,.87,(b.rps-8)/7)
   b.bounce.rebound=rebound
   b.vy=-b.vy*rebound;b.y=.036+(1-f)*dt*b.vy
   b.vz*=.84;b.vx=b.vx*.84+(.14+.69*smooth((Math.abs(b.seam)-11)/6))*Math.sin(3*b.seam*rad)
   b.rps=-4
  }
 }
 if(!b.hit){
  // Swept crossing of the blade and front pad planes
  for(const z of [1.73,1.48,0,-.32]){
   if(prev.z<z||b.z>=z)continue
   const f=(prev.z-z)/(prev.z-b.z),x=mix(prev.x,b.x,f),y=mix(prev.y,b.y,f),d=x-b.bat
   if(z===1.73)b.batHeight=y
   if(z===1.73)b.movement=x-(-.31+(18.45-z)*lines[b.i]/37)
   function hit(type,vx,vy,vz){
    b.hit={type,x,y,z,time:b.t};Object.assign(b,{x,y,z,vx,vy,vz});b.rps=2
   }
   if(z===1.73&&!b.leave&&y<.735&&Math.abs(d)<.09){
    // The full ball must clear the toe. Continue to the pad and stumps.
    if(y+.036<.024+b.bladeLift){b.underBat=true;continue}
    if(Math.abs(d)<.055)hit('block',-2,.35,6)
    else if(d<0){
     // Thick edges run along the ground. Only a narrow band carries.
     const carry=clamp((-d-.070)/.012)
     hit('nick',-1.07-(.09+d)*114,mix(-2,1.86,carry),-19)
    }
    else hit('inside',.38+(.09-d)*112,-.47,-18)
   }
   if(z===1.48&&x>.054&&x<.274&&y<.82){
    
    hit(lbw(b,x,y,z)?'lbw':'pad',1.6,-1.7,2)
   }
   if(z===0&&Math.abs(x)<.15&&y<.747)hit('wood',Math.sign(x||1)*3,3.8,1.3)
   if(z===-.32)hit('miss',b.vx,b.vy,-20)
   if(b.hit)break
  }
 }else{
  b.age+=dt
  const type=b.hit.type
  if(type==='inside'&&prev.z>1.48&&b.z<=1.48&&b.x>.054&&b.x<.274){
   b.hit.type='batpad';b.age=0;b.vx=1.6;b.vy=-1.5;b.vz=2
  }
  if(b.y<.036){b.grounded=true;b.y=.036;b.vy=Math.abs(b.vy)*.38}
  if(type==='inside'&&prev.z>0&&b.z<=0&&Math.abs(b.x)<.15&&b.y<.75){
   b.hit.stumpX=b.x;b.hit.stumpY=b.y;b.hit.type='played';b.age=0;b.vz=2;b.vy=2.8
  }
  // Only slow an edge once it has already fallen short. Carry and
  // catch decisions for airborne balls still use the original flight.
  if(b.grounded&&((type==='nick'&&b.z< -4)||(type==='inside'&&b.z< -2.6))){
   if(!b.roll)b.roll={age:b.age,vx:b.vx,vz:b.vz,duration:clamp(2*(7+b.z)/-b.vz,.015,.25)}
   const left=1-clamp((b.age-b.roll.age)/b.roll.duration)
   b.vx=b.roll.vx*left;b.vz=b.roll.vz*left
   b.rps=-6*left
   if(!left)b.end=type==='nick'?'short':'inside'
  }else if(type==='nick'&&b.z<=-7)b.end=Math.abs(b.x)<1.02?'keeper':Math.abs(b.x)<1.9?'slip':'wide'
  if(type==='miss'&&b.z<=-7)b.end=b.leave?'leave':'miss'
  if(type==='wood'||type==='played'){
   if(b.age>.83)b.end=type
  }else if(!b.roll&&!['nick','miss'].includes(type)&&b.age>.31)b.end=b.hit.type
 }
}
