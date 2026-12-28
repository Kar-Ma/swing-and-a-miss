import * as T from 'three'
import {buildBall} from './leather.js'
import {smooth} from './sim.js'
import {group,scene} from './world.js'
const view=new T.Scene(),lens=new T.PerspectiveCamera(45,1,.005,3)
const key=new T.DirectionalLight(0xffedda,2.7)
key.position.set(-2,3,1)
const fill=new T.HemisphereLight(0xe4efff,0xffccb3,1.04)
view.add(key,fill)
const mount=group(view),ball=group(mount)
buildBall(ball)
view.environmentIntensity=scene.environmentIntensity
export function foreground(renderer,b,ratio,state,time,pull){
 if(state==='end'||b.hit&&b.age>.036)return
 const intro=state==='intro',radius=Math.min(.29,ratio*.32),d=.036/(radius*.828)
 view.environment=scene.environment
 // Lower hemisphere darkens near the pitch, then recovers as the ball climbs.
 fill.groundColor.set(0xffccb3).multiplyScalar(intro?1:.36+.64*smooth(b.y/.41))
 lens.aspect=ratio;lens.updateProjectionMatrix()
 // Start at the physical handoff scale. Keep the seam above the control hints.
 const towardsBat=intro?0:smooth((4.3-b.z)/2.45)
 const dist=intro?d*(ratio<1.12?Math.max(1.57,ratio*3.1):1.31):d*(2-.29*pull+.24*towardsBat)
 const down=intro?(ratio<1.12?.446:.46):.547+.007*pull+.23*towardsBat
 mount.position.set(intro&&ratio>=1.12?-dist*.414*ratio*.55:0,-dist*.414*down,-dist)
 if(intro)mount.rotation.set(-Math.atan2(-mount.position.y,Math.hypot(dist,mount.position.x)),Math.atan(-mount.position.x/dist),0,'YXZ')
 else mount.rotation.set(-.12,b.seam*.01745,-b.seam*.018,'XYZ')
 if(intro)mount.rotateY(Math.PI/2)
 ball.rotation.x=intro?.055*Math.sin(time*.55):b.spin
 renderer.clearDepth();renderer.render(view,lens)
}
export function turntable(renderer,ratio,spin,yaw,pitch){
 view.environment=scene.environment
 lens.aspect=ratio;lens.updateProjectionMatrix()
 const radius=Math.min(.325,.372*ratio)
 mount.position.set(0,0,-.036*Math.hypot(1,1/(radius*.828)))
 mount.rotation.set(pitch,yaw+spin,0,'YXZ')
 ball.rotation.x=.08
 renderer.setClearColor(0x10232b)
 renderer.clear()
 renderer.render(view,lens)
}
export function matchBall(){return mount.clone()}
