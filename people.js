import {scene,orb,group,rod,box,vec,mesh,texture,rand} from './world.js'
import * as T from 'three'
import {rig,point,orient,solve,blend} from './rig.js'
import {form,line} from './form.js'
import {smooth,mix} from './sim.js'
const shirt=0xfff9df,white=0xfffdf1,navy=0x25272a,skin=0x985032,lip=0x512d23,blue=0x38414a
function limb(p,c,r,s){
 const trouser=r>.09,sleeve=r>.08&&!trouser
 const obj=form(p,c,trouser?
 [[0,r*.91,r],[.07,r*1.04,r*1.06],[.102,r,r],[.142,r*1.08,r*1.04],[.18,r,r],[.26,r*1.11,r*1.13],[.61,s,s*1.16],[.87,s*1.04,s*1.16],[1,s*.87,s*.95]]:
 sleeve?[[0,0,0],[.09,r*.8,r*.8],[.27,r,r],[.6,s*1.15,s*1.15],[.88,s,s],[.9,s*1.05,s*1.05],[1,s*1.03,s*1.03],[1,0,0]]:
 [[0,r*.8,r*.85],[.18,r,r],[.35,r*1.01,r],[.72,s*1.13,s*1.08],[.92,s,s],[1,s*.96,s*.97]],trouser||sleeve?.064:0,24)
 return (a,b)=>{const dir=vec(...b).sub(vec(...a));obj.position.copy(vec(...a));obj.scale.y=dir.length()+.006;obj.quaternion.setFromUnitVectors(vec(0,1,0),dir.normalize())}
}
function tube(g,c,v,r){mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(v.map(a=>vec(...a))),20,r,7,false),c)}
export function head(p,helmet){
 const h=group(p)
 form(h,skin,[[-.124,.037,.04,0,.046],[-.098,.075,.069,0,.02],[-.038,.095,.098],[.018,.094,.1],[.08,.089,.092]])
 form(h,0x331f1a,[[-.136,.032,.039,0,.047],[-.118,.062,.063,0,.035],[-.091,.078,.079,0,.021],[-.062,.085,.092,0,.012],[-.045,.082,.088,0,.009]],.045)
 orb(h,0x281913,0,-.056,.107,.045,.009,.009)
 orb(h,skin,0,-.034,.097,.019,.027,.023)
 orb(h,0x54211b,0,-.073,.107,.033,.005,.006)
 for(let s of [-1,1]){
 orb(h,skin,.093*s,-.019,0,.018,.036,.023)
 orb(h,0x291913,.039*s,.003,.094,.025,.006,.006).rotation.z=s*.07
 orb(h,0x39211d,.04*s,-.012,.094,.017,.005,.006)
 orb(h,0x171314,.04*s,-.012,.099,.006,.005,.003)
 orb(h,0xb39067,.04*s-.002,-.011,.102,.0014)
 }
 const shell=new T.MeshStandardMaterial({color:0x202327,roughness:.36,metalness:.18})
 form(h,shell,[[.016,.124,.139,0,-.011],[.04,.126,.142,0,-.011],[.09,.12,.134,0,-.015],[.127,.10,.111,0,-.019],[.153,.069,.083,0,-.023],[.169,.038,.045,0,-.023],[.175,0,0,0,-.023]])
 for(const s of [-1,1]){
  orb(h,0x080f1c,.073*s,.117,.086,.009,.005,.017)
  for(const z of [.022,.062])orb(h,0x8795a1,s*.12,.008,z,.006)
 }
 orb(h,navy,0,.037,.105,.119,.012,.097)
 tube(h,0x414143,[[-.112,.034,.127],[-.086,.034,.17],[0,.034,.201],[.086,.034,.17],[.112,.034,.127]],.003)
 if(helmet){
 for(const s of [-1,1]){
 box(h,navy,s*.106,-.005,-.022,.032,.136,.127,.013)
 for(const dz of [-.04,-.019,.002])orb(h,0x0b0d12,s*.122,-.03,dz,.003,.012,.006)
 tube(h,0x29272b,[[s*.108,-.038,-.012],[s*.085,-.112,.028],[s*.027,-.139,.063]],.009)
 tube(h,0x22252c,[[.111*s,.025,.048],[.13*s,-.09,.088],[.08*s,-.139,.15]],.006)
 tube(h,0x272527,[[.077*s,-.05,.17],[.08*s,-.096,.161],[.079*s,-.134,.15]],.004)
 }
 for(let i=0;i<3;i++)tube(h,0x28272d,[[-.12,.01-i*.03,.016],[-.13,-.04-i*.037,.116],[0,-.052-i*.046,.18],[.13,-.04-i*.037,.116],[.12,.01-i*.03,.016]],.005)
 }
 return h
}
export function torso(p){
 const g=group(p)
 form(g,shirt,[[-.079,.144,.123],[-.025,.168,.135],[.016,.174,.133],[.041,.16,.12],[.063,.177,.138],[.079,.168,.127],[.11,.178,.129],[.18,.178,.122],[.24,.193,.135],[.31,.21,.139],[.361,.215,.122],[.396,.179,.104],[.429,.088,.078]],.047)


 rod(g,skin,[0,.36,0],[0,.535,0],.074,.073)
 rod(g,white,[0,.406,0],[0,.465,0],.109,.094)
 for(const s of [-1,1])tube(g,blue,[[s*.113,.411,.052],[s*.077,.379,.116],[0,.29,.135]],.006)
 for(let i=0;i<3;i++)orb(g,0xc7b99d,0,.28-.022*i,.14,.004)
 for(const s of [-1,1]){
  box(g,white,s*.065,.394,.096,.073,.082,.018,.006).rotation.z=s*.44
  line(g,blue,[[s*.064,.436,.091],[s*.121,.411,.08],[s*.196,.372,.062]],.004)
 }
 return g
}
export function shoe(g,x,z){
 const f=group(g,x,0,z);f.rotation.y=-.46
 box(f,white,0,.075,0,.127,.117,.278,.047)
 box(f,navy,0,.025,0,.135,.035,.28,.015)
 for(let i=0;i<4;i++)box(f,0xdedbc8,0,.129,.012+i*.024,.083,.01,.009,.004)
 for(let i=0;i<3;i++)box(f,0x535960,.063,.072,i*.031-.03,.01,.065,.016).rotation.x=.36
}
function pad(g,x,z){
 const p=group(g,x,.092,z);p.rotation.y=-.15
 box(p,shirt,0,.292,0,.199,.591,.11,.048)
 for(let j=-3;j<=3;j++)box(p,white,j*.026,.19,.057-j*j*.002,.024,.378,.037,.011)
 for(let i=0;i<3;i++)box(p,white,0,.405+i*.069,.053,.19,.064,.05,.024)
 box(p,blue,0,.5,.08,.066,.029,.008,.003)
 for(let j=0;j<3;j++)box(p,0xece7df,(j-1)*.012,.5,.085,.006,.016,.003).rotation.z=-.42
 for(const s of [-1,1]){
  line(p,0xbaa98c,[[s*.084,.02,.061],[s*.1,.18,.036],[s*.1,.38,.034],[s*.09,.565,.048]],.003)
  for(const y of [.12,.31,.49])box(p,0xddd4c2,s*.091,y,-.066,.024,.044,.125,.006)
 }
 for(let j=0;j<3;j++)box(p,white,0,.035+j*.034,.062,.18,.032,.043,.012)
}
const player=group(scene)
player.name='Striker'
const body=rig(player),joint=body.bone
const pelvis=joint(player,'Pelvis'),lumbar=joint(pelvis,'Spine',0,.106,0)
const chest=joint(lumbar,'Chest',0,.13,0),neck=joint(chest,'Neck',0,.192,.005)
const skull=joint(neck,'Head',0,.113,.053)
head(skull,true)
const kit=torso(player)
const blouse=kit.children[0]
const cloth=texture(256,256,(c,w,h)=>{
 c.fillStyle='#fffcf0';c.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  c.fillStyle=(x+y)%4?'#b9b1a739':'#ede2c960';c.fillRect(x,y,1,2)
 }
})
blouse.material=new T.MeshStandardMaterial({map:cloth,bumpMap:cloth,bumpScale:.0012,roughness:.89})
body.skin(blouse,p=>p.y<.153?blend(pelvis,lumbar,p.y-.093,.058):blend(lumbar,chest,p.y-.212,.059))
chest.add(kit);kit.position.y=-.236
const hips=orb(pelvis,shirt,0,-.015,0,.159,.124,.172)
const arms=[],legs=[]
for(const side of [-1,1]){
 const front=side===1,prefix=front?'Lead':'Trail'
 const clav=joint(chest,prefix+'Clavicle',0,.096,0)
 const arm=joint(clav,prefix+'Shoulder',side*.187,0,0)
 const elbow=joint(arm,prefix+'Elbow',0,-.346,0)
 const wrist=joint(elbow,prefix+'Wrist',0,-.304,0)
 const hip=joint(pelvis,prefix+'Hip',-.042*side,-.014,.092*side)
 const knee=joint(hip,prefix+'Knee',0,-.438,0)
 const ankle=joint(knee,prefix+'Ankle',0,-.425,0)
 const toe=joint(ankle,prefix+'Toe',0,-.075,.115)
 const origin=point(arm)
 function tubeSkin(start,a,b,length,mat,rows,fold,width){
  const sections=rows.map(([t,r,d=r])=>[start.y-t,r,d,start.x,start.z]).reverse()
  const g=form(player,mat,sections,fold)
  return body.skin(g,p=>blend(a,b,start.y-p.y-length,width))
 }
 tubeSkin(origin,arm,elbow,.346,skin,[
  [.06,.058],[.15,.064],[.21,.06],[.28,.052],[.32,.05],[.341,.049],[.351,.049],[.366,.05],[.39,.053],[.415,.055],[.46,.051],[.535,.039],[.59,.034],[.63,.033],[.665,.031],[.68,0]
 ],.008,.065)
 tubeSkin(origin,arm,elbow,.346,blouse.material,[
  [-.073,0],[-.06,.052],[-.025,.084],[.034,.093],[.08,.089],[.095,.084],[.104,.088],[.12,.084],[.174,.081],[.188,.084],[.2,.08],[.204,.082],[.219,.082],[.22,.058]
 ],.041,.056)
 rod(arm,blue,[0,-.198,0],[0,-.204,0],.083)
 rod(elbow,white,[0,-.247,0],[0,-.299,0],.04,.038)
 rod(elbow,blue,[0,-.255,0],[0,-.261,0],.041)
 orb(wrist,white,0,0,0,.045,.045,.05)
 tubeSkin(point(hip),hip,knee,.438,blouse.material,[
  [-.065,.043],[-.022,.107,.116],[.036,.111,.126],[.073,.115,.129],[.098,.108,.122],[.13,.112,.127],[.21,.103,.119],[.26,.092,.102],[.284,.099,.111],[.299,.094,.1],[.313,.097,.106],[.337,.086,.093],[.378,.09,.097],[.4,.091,.092],[.43,.092],[.445,.091],[.46,.093],[.48,.085],[.505,.094],[.514,.089],[.55,.091],[.61,.086],[.72,.071],[.792,.074],[.835,.068],[.864,.062]
 ],.048,.079)
 const boot=group(ankle,0,-.094,0);shoe(boot,0,0)
 for(const x of [-.04,0,.04])orb(toe,0x353a40,x,-.011,-.012,.009,.006,.009)
 const guard=group(ankle);pad(guard,0,.088);guard.children[0].position.y-=.094
 legs.push({hip,knee,ankle,toe,front,guard})
 arms.push({clav,arm,elbow,wrist,side})
}
body.bind()
const bat=group(player)
const willow=texture(256,512,(c,w,h)=>{
 c.fillStyle='#edc58b';c.fillRect(0,0,w,h)
 for(let i=0;i<250;i++){c.fillStyle=rand()<.5?'#bc6b2920':'#fffedb35';c.fillRect(rand()*w,0,rand()*3,h)}
 c.fillStyle='#232935';c.fillRect(12,10,232,175);c.fillStyle='#c4b197';c.fillRect(12,193,232,15)
 c.fillStyle='#fff3c8';c.font='italic 900 126px Arial';c.fillText('XI',61,141)
})
box(bat,new T.MeshStandardMaterial({map:willow}),0,-.373,0,.108,.703,.058,.013)
rod(bat,0x242831,[0,-.047,0],[0,.28,0],.018)
for(let i=0;i<2;i++){
 const h=group(bat,0,.045+i*.111,0)
 box(h,shirt,0,0,0,.112,.111,.095,.033)
 for(let j=-1;j<3;j++)box(h,white,0,j*.023-.011,.044,.094,.021,.036,.009)
 box(h,blue,0,-.012,.063,.061,.021,.006)
 for(let j=0;j<4;j++){
  const y=-.034+j*.023
  box(h,0xe0d5bf,.04,y,.053,.025,.02,.024,.007)
  box(h,white,-.044,y,.051,.021,.019,.025,.006)
 }
 box(h,blue,0,.053,0,.106,.017,.11,.008)
 for(const side of [-1,1])line(h,0xbfb8ab,[[side*.049,-.041,.033],[side*.053,0,.039],[side*.048,.045,.033]],.002)
 for(let row=0;row<3;row++)for(let col=-1;col<2;col++)orb(h,0x9b9791,col*.014,.011+row*.012,.061,.0017)
 orb(h,white,i?.047:-.047,-.019,.044,.024,.033,.024)
}
const rotations=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))

export function pose(b,time=0){
 const z=b.hit?1.73:b.z
 const lift=smooth((18.4-z)/7)
 const plant=smooth((12.8-z)/6.7)
 const shift=smooth((11-z)/7.6)
 const swing=smooth((6.45-z)/4.7)
 const load=lift*(1-swing)
 const follow=b.hit?smooth(b.age/.26):0
 const watching=follow*(['wood','played','miss','nick'].includes(b.hit?.type)?1:0)
 const idle=1-lift,breath=.006*Math.sin(time*2.85)*idle
 const anticip=b.memory*.06
 const reach=Math.min(.09,Math.max(0,-b.bat-.07))*shift
 const leave=b.leave?swing:0
 const settle=follow*.048
 // Weight goes back on pickup. The front foot lands before the downswing.
 pelvis.position.set(.248+anticip*.5-.035*shift-reach*.38,.924+breath-.069*shift-.017*load+.038*follow,.92-.017*load+.227*shift-.09*leave-settle)
 pelvis.rotation.set(.035*shift,-.04*load,.015*Math.sin(time*2)*idle)
 lumbar.rotation.set(.11+.19*shift-.05*follow,-.59+.42*shift-.09*load,.06+reach*.31,'YXZ')
 chest.rotation.set(.119+.205*shift-.06*follow,-.3+.116*shift-.32*watching,.028+reach*.5,'YXZ')
 const track=Math.atan2(b.x-.1,Math.max(.9,z-1.26))
 orient(neck,rotations(.14+.24*shift,-.23+.3*track-.68*watching,.024))
 orient(skull,rotations(.062+.31*shift+.14*swing-.32*watching,.8*track-.055-1.5*watching,-.034))
 // A small tap in guard, then the blade loads behind the body and comes
 // down to the actual collision plane. The leave lifts both hands clear.
 const tap=.5+.5*Math.sin(time*3.1)
 bat.position.set(mix(.032+anticip+.047*load,b.leave?.226:b.bat,swing),.849+.027*tap*idle+.126*load+(b.leave?.178:-.101)*swing+settle,1.215+.086*load+.486*swing-.191*leave-settle)
 bat.rotation.set(.39*(1-swing)+.88*load+1.23*leave+.11*follow,.045*(1-swing),-.17*(1-swing)-.34*load+.17*leave)
 for(const {hip,knee,ankle,front,guard,toe} of legs){
  const foot=front?vec(.164+(.071+anticip*.5)*(1-plant),.094+Math.sin(plant*Math.PI)*.081,1.25-.23*(1-plant)):vec(.299,.094+.028*shift,.607+.018*shift)
  solve(hip,knee,ankle,foot,front?vec(-.13,0,1):vec(-.82,0,.69))
  orient(ankle,rotations(front?-.18*Math.sin(plant*Math.PI):.186*shift,front?.36*plant:-.45,0))
  toe.rotation.x=front?0:-.186*shift
  const padTilt=point(knee).sub(foot)
  orient(guard,new T.Quaternion().setFromUnitVectors(vec(0,1,0),padTilt.normalize()).multiply(rotations(0,front?.07:-.38,0)))
 }
 for(const {clav,arm,elbow,wrist,side} of arms){
  // Let the shoulder blades move before the elbows. Wrists aim for the
  // backs of the respective gloves, not the centre of the willow.
  clav.rotation.y=-side*(.14+.27*shift+.14*load)
  const target=vec(side*.033,side===1?.164:.052,-.057).applyQuaternion(bat.quaternion).add(bat.position)
  const pole=side===1?vec(1,.22+.38*shift,.49):vec(-1,-.77,.23)
  solve(arm,elbow,wrist,target,pole)
  orient(wrist,bat.quaternion)
 }
}
export const catchers=[]
for(const x of [0,-1.7,-3.35]){
 const g=group(scene,x,0,-7.42),chest=torso(g),h=head(g,x===0)
 chest.position.set(0,.66,0);chest.rotation.x=.71;h.position.set(0,1.07,.369);h.rotation.y=-.097*x
 for(const s of [-1,1]){
 const k=[s*.345,.442,.222]
 shoe(g,s*.322,0);rod(g,shirt,[s*.322,.08,0],k,.071,.09);rod(g,shirt,k,[s*.086,.678,0],.094,.109)
 orb(g,shirt,...k,.095);rod(g,shirt,[s*.175,.91,.19],[s*.293,.71,.37],.081,.052)
 const arm=limb(g,skin,.054,.041),glove=group(g)
 orb(glove,x===0?0x185d50:skin,0,0,0,.091,.108,.057)
 for(let j=-2;j<3;j++)orb(glove,x===0?white:skin,j*.031,.067,.02,.019,.069,.023)
 catchers.push({x,s,g,arm,glove})
 }
}
export function field(b){
 for(const {x,s,g,arm,glove} of catchers){
 let k=b.hit&&['nick','miss'].includes(b.hit.type)?smooth((1.7-b.z)/8.5):0
 let target=b.x+b.vx*Math.max(0,b.z+7)/Math.abs(b.vz)
 let q=Math.min(1,Math.max(-1,target-x))*k
 g.position.x=x+q*.69
 glove.position.set(s*(.132-.065*k)+q*.31,mix(.51,Math.min(1.13,b.y),k),.5)
 arm([s*.293,.71,.37],glove.position.toArray())
 }
}
