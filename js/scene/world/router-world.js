import * as T from '../../vendor/three/three.module.js';
import {disposeTree} from './laptop-shapes.js';
import {routerModel} from './router-model.js';
import {createField} from './network-field.js';
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const shots={
 threequarter:[[4.55,3.20,6.52],[0,.91,0]],front:[[0,1.10,7.44],[0,.95,0]],
 rear:[[-.56,1.83,-7.2],[0,.92,0]],top:[[.01,8.35,.04],[0,.37,0]],ports:[[-1.63,.93,-3.6],[-.64,.40,-1.05]],
 leds:[[.72,.77,3.02],[0,.41,1.06]],openwrt:[[2.81,3.54,4.75],[0,.60,0]],
 home:[[5.32,5.18,7.64],[0,.77,0]],mobile:[[2.8,2.72,7.36],[0,.95,0]],coverage:[[5.1,7.4,7.05],[0,0,0]]
};
const track=[[0,[[4.8,3.8,8.2],[0,.88,0]]],[.18,shots.threequarter],[.30,[[-4.15,2.58,2.05],[0,.77,0]]],[.37,[[-3.15,1.70,-2.68],[-.53,.55,-.56]]],[.445,shots.ports],[.476,[[-4.70,2.25,-.38],[0,.68,0]]],[.501,[[.28,1.07,4.76],[0,.65,.56]]],[.60,[[.68,1.17,4.88],[0,.59,.56]]],[.685,shots.threequarter],[.76,shots.threequarter],[.88,shots.home],[.93,shots.openwrt],[1,shots.home]];
export function createRouterWorld({variant='graphite',wifi='hybrid',coverage=false,placement='corner',buildCoverage=null}={}){
 const group=new T.Group();group.name=coverage?'HomeCoverageWorld':'RouterWorld';const r=routerModel(variant);let f=null;group.add(r.root);
 let pos=shots.threequarter[0],target=shots.threequarter[1],mode='story',previousProgress=-1,previousView='',lastCamera=null,highlight=-1;const cameraOffset=new T.Vector3(),cameraFocus=new T.Vector3();
 function update(p=0,t=0,{mobile=false,view='story',pointerX=0,pointerY=0,pointerActive=false}={}){p=Math.max(0,Math.min(1,p));mode=view;
 const inspect=view!=='story',open=view==='openwrt'?1:!inspect?smooth(.879,.914,p)*(1-smooth(.94,.964,p)):0;
 r.update(inspect?1:p,t,{open,still:inspect});const fp=coverage||view==='home'?1:inspect?0:p;if(!f&&(fp>.59||coverage)){f=createField(wifi,coverage,placement,buildCoverage);group.add(f.group);}if(f){f.group.visible=fp>.59;if(f.group.visible){highlight=pointerActive?f.pick(lastCamera,pointerX,pointerY):-1;f.update(fp,t,mobile,highlight);}else highlight=-1;}
 r.root.rotation.y=pointerActive?pointerX*.033:0;r.root.rotation.x=pointerActive?pointerY*.018:0;if(pointerActive&&p>.48&&p<.76)for(const m of r.ledM){if(m.emissiveIntensity>0)m.emissiveIntensity+=.20;}
 r.root.position.set(coverage?(placement==='center'?0:-2.65):0,coverage?0:-.12*(1-smooth(0,.15,p)),coverage?(placement==='center'?0:-1.90):0);r.root.scale.setScalar(coverage?.30:1);
 if(p===previousProgress&&view===previousView)return;previousProgress=p;previousView=view;
 let s=coverage?shots.coverage:shots[view];if(s){[pos,target]=s;return;}

 let i=1;while(i<track.length-1&&track[i][0]<p)i++;const [a,A]=track[i-1],[b,B]=track[i],k=smooth(a,b,p);target=mix(A[1],B[1],k);
 // Interpolate orbit direction and radius independently; a linear chord through opposite shots intersects the enclosure.
 const ca=new T.Vector3(...A[0]).sub(new T.Vector3(...A[1])),cb=new T.Vector3(...B[0]).sub(new T.Vector3(...B[1])),sa=new T.Spherical().setFromVector3(ca),sb=new T.Spherical().setFromVector3(cb);
 const da=Math.atan2(Math.sin(sb.theta-sa.theta),Math.cos(sb.theta-sa.theta));pos=new T.Vector3().setFromSpherical(new T.Spherical(sa.radius+(sb.radius-sa.radius)*k,sa.phi+(sb.phi-sa.phi)*k,sa.theta+da*k)).add(new T.Vector3(...target)).toArray();
 }
 function frame(cam,aspect){lastCamera=cam;cam.fov=36;cam.aspect=aspect||cam.aspect||1;cam.updateProjectionMatrix();const a=Math.max(.15,aspect||cam.aspect||1),s=mode==='ports'||mode==='leds'?1:1.04;const k=s*Math.max(coverage?1.08:.84,(mode==='home'||coverage?1.19:1.04)/a);cameraFocus.set(...target);cameraOffset.set(...pos).sub(cameraFocus).multiplyScalar(k);cam.position.copy(cameraFocus).add(cameraOffset);if(mode==='top')cam.up.set(0,0,-1);else cam.up.set(0,1,0);cam.lookAt(...target);cam.updateMatrixWorld();}
 update(0,0);return {group,update,frame,getState:()=>({progress:previousProgress,view:mode,variant,wifi,coverage,placement,antennas:r.pivots.map(o=>[o.rotation.x,o.rotation.z]),plug:r.plug.position.toArray(),plugVisible:r.plug.visible,leds:r.ledM.map(m=>m.emissiveIntensity),fieldLoaded:Boolean(f),highlight}),dispose(){disposeTree(group);}};
}
