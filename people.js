import {scene,orb,group,rod,box,vec,mesh,texture,rand} from './world.js'
import * as T from 'three'
import {rig,point,orient,solve,blend} from './rig.js'
import {form,line} from './form.js'
import {smooth,mix} from './sim.js'
const shirt=0xfff9df,white=0xfffdf1,navy=0x25272a,skin=0x985032,lip=0x512d23,blue=0x38414a
function tube(g,c,v,r){mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(v.map(a=>vec(...a))),20,r,7,false),c)}
export function head(p,helmet,variant=0){
 const h=group(p)
 h.scale.set(.96,1,.985)
 form(h,skin,[[-.124,.037,.04,0,.046],[-.098,.075,.069,0,.02],[-.038,.095,.098],[.018,.094,.1],[.08,.089,.092]])
 if(variant!==2)form(h,variant===1?0x402921:0x331f1a,[[-.136,.032,.039,0,.047],[-.118,.062,.063,0,.035],[-.091,.078,.079,0,.021],[-.062,.085,.092,0,.012],[-.045,.082,.088,0,.009]],.045)
 if(variant!==2)orb(h,0x281913,0,-.056,.107,.045,.009,.009)
 form(h,skin,[[-.055,.008,.01,0,.099],[-.046,.018,.018,0,.104],[-.032,.013,.019,0,.102],[.012,.01,.009,0,.095]])
 orb(h,0x54211b,0,-.073,.107,.033,.005,.006)
 for(let s of [-1,1]){
 orb(h,skin,.093*s,-.019,0,.018,.036,.023)
 orb(h,0x291913,.039*s,.003,.094,.022,.004,.005).rotation.z=s*.07
 orb(h,0x39211d,.04*s,-.012,.094,.017,.005,.006)
 orb(h,0x171314,.04*s,-.012,.099,.006,.005,.003)
 orb(h,0xb39067,.04*s-.002,-.011,.102,.0014)
 }
 if(!helmet){
  form(h,0x241d19,[[-.077,.063,.067,0,-.035],[-.009,.095,.089,0,-.017],[.053,.094,.093]])
  form(h,navy,[[.007,0,0],[.008,.101,.112,0,-.007],[.021,.106,.114,0,-.007],[.047,.106,.114,0,-.006],[.088,.094,.101],[.122,.053,.058],[.13,.01,.01]])
  const peak=orb(h,navy,0,.02,.114,.101,.009,.085)
  peak.rotation.x=.108
  line(h,blue,[[-.093,.022,.119],[0,.008,.197],[.093,.022,.119]],.0026)
  for(const s of [-1,1])line(h,blue,[[s*.063,.023,.086],[s*.062,.078,.073],[s*.04,.113,.039],[0,.131,0]],.0015)
  orb(h,blue,0,.13,0,.009,.004,.009)
  return h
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
 form(g,shirt,[[-.079,.144,.123],[-.025,.168,.135],[.016,.174,.133],[.041,.16,.12],[.063,.177,.138],[.079,.168,.127],[.107,.171,.124],[.149,.163,.119],[.199,.172,.12],[.256,.191,.132],[.308,.213,.137],[.352,.22,.122],[.386,.191,.106],[.407,.145,.092],[.429,.088,.078]],.032)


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
 // Rounded heel, instep, toe box and a thin tread.
 form(f,0x343b40,[[.006,0,0,0,.006],[.007,.048,.118,0,.006],[.014,.062,.141,0,.006],[.029,.064,.143,0,.006],[.033,.061,.14,0,.006]])
 form(f,white,[[.025,.063,.14,0,.006],[.041,.065,.143,0,.006],[.059,.063,.141,0,.004],[.076,.061,.127,0,-.008],[.105,.056,.091,0,-.04],[.134,.052,.065,0,-.059],[.142,.043,.058,0,-.06],[.144,0,0,0,-.057]])
 for(const side of [-1,1])for(const z of [-.082,.041,.087])orb(f,0x645d54,.028*side,.006,z,.009,.005,.009)
 for(let i=0;i<5;i++){
  const z=.008+i*.017,y=.137-i*.01
  line(f,0xe3dbc7,[[-.028,y-.008,z],[0,y,z+.004],[.028,y-.008,z]],.0033)
 }
 for(const s of [-1,1])line(f,blue,[[s*.051,.084,-.085],[s*.061,.059,-.012],[s*.055,.053,.069]],.004)
}
function pad(g,x,z){
 const p=group(g,x,.092,z);p.rotation.y=-.15
 form(p,shirt,[[0,.072,.045],[.065,.093,.052],[.133,.08,.046],[.271,.09,.053],[.363,.1,.057],[.417,.106,.061],[.5,.098,.053],[.563,.091,.049],[.59,.07,.041],[.6,0,0]])
 for(let j=-3;j<=3;j++){
  const u=j/3
  line(p,white,[[.067*u,.06,.049-.024*u*u],[.066*u,.15,.046-.02*u*u],[.075*u,.298,.054-.023*u*u],[.083*u,.377,.058-.023*u*u]],.0125)
 }
 for(let i=0;i<3;i++)orb(p,white,0,.406+i*.066,.048,.104-.005*i,.039,.037)
 orb(p,blue,0,.47,.084,.032,.014,.003)
 for(const s of [-1,1]){
  line(p,0xcac1ae,[[s*.078,.02,.026],[s*.08,.18,.027],[s*.101,.39,.027],[s*.085,.565,.018]],.003)
  for(const y of [.12,.31,.49])line(p,0xddd4c2,[[s*.074,y,0],[s*.092,y,-.066],[s*.074,y,-.124]],.014)
 }
 for(let j=0;j<3;j++)orb(p,white,0,.026+j*.031,.048,.093,.022,.025)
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
 rod(arm,blue,[0,-.198,0],[0,-.204,0],.086,undefined,32)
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
 orb(h,shirt,0,0,0,.057,.063,.051)
 for(let j=-1;j<3;j++)line(h,white,[[-.042,j*.023-.011,.021],[-.028,j*.023-.011,.048],[.018,j*.023-.011,.05],[.043,j*.023-.011,.023]],.012)
 box(h,blue,0,-.012,.063,.061,.021,.006)
 for(let j=0;j<4;j++){
  const y=-.034+j*.023
  box(h,0xe0d5bf,.04,y,.053,.025,.02,.024,.007)
  box(h,white,-.044,y,.051,.021,.019,.025,.006)
 }
 orb(h,blue,0,.051,0,.057,.012,.055)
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
import {catcher} from './catching.js'
const catchers=[0,-1.7,-3.35].map(x=>catcher(scene,x,{torso,head,shoe}))
export function field(b){for(const update of catchers)update(b)}
