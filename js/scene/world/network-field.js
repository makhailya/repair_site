// Device silhouettes and two single-pass signal shells. No RF quantities are simulated.
import * as T from '../../vendor/three/three.module.js';
import {slab} from './laptop-shapes.js';
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const material=(color,metalness=.1)=>new T.MeshStandardMaterial({color,roughness:.48,metalness});
function piece(g,geom,mat,x,y,z){const m=new T.Mesh(geom,mat);m.position.set(x,y,z);g.add(m);return m;}
export function createField(mode,coverage,placement,buildCoverage){
 const group=new T.Group(),shells=new T.Group(),links=new T.Group(),devices=new T.Group(),apt=new T.Group();group.name=coverage?"CoverageIllustration":"ConnectedHomeWorld";shells.name="VolumetricSignal";links.name="DeviceDataStreams";devices.name="HomeDevices";group.add(shells,links,devices,apt);
 const dark=material('#344354',.45),edge=material('#8396a4',.55),blue=material('#1e718c');const box=new T.BoxGeometry();
 const block=(g,x,y,z,w,h,d,m)=>{const a=piece(g,box,m,x,y,z);a.scale.set(w,h,d);return a;};
 const coords=[[ -3.0,.66,1.3],[2.85,.64,1.39],[1.85,.88,-2.34],[-2.25,.75,-2.05],[.20,.36,2.62]];
 const screens=[],nodes=[],rays=[],pulses=[];
 function panel(g,w,h,depth,c){const a=piece(g,slab(T,w,depth,h,.037,.023,4),dark,0,h*.5,0);const b=block(g,0,h*.51,depth*.51,w*.88,h*.80,.009,c);return [a,b];}
 const dotMat=new T.MeshBasicMaterial({color:'#98d8f6'}),dot=new T.SphereGeometry(.038,8,6);
 for(let i=0;i<5;i++){const n=new T.Group();devices.add(n);n.position.fromArray(coords[i]);const screen=material('#2a627d',.25);screen.emissive.set('#2396c9');screens.push(screen);nodes.push(n);
 if(i===0){const base=piece(n,slab(T,1.02,.64,.046,.054,.012,4),edge,0,.03,.18);const h=new T.Group();n.add(h);h.position.z=-.12;h.rotation.x=-.14;panel(h,.98,.62,.045,screen);block(n,0,.060,.16,.68,.007,.19,dark);}
 else if(i===2){panel(n,1.26,.72,.061,screen);block(n,0,-.045,0,.1,.09,.07,edge);block(n,0,-.095,0,.45,.024,.20,dark);}
 else if(i===4){piece(n,new T.CylinderGeometry(.19,.21,.33,24),dark,0,.17,0);piece(n,new T.CylinderGeometry(.176,.18,.025,24),screen,0,.34,0);}
 else{panel(n,i===1?.32:.58,i===1?.65:.72,.055,screen);n.rotation.z=i===1?-.10:.12;}
 n.rotation.y=i%2?-.31:.28;
 const start=new T.Vector3(0,1.12,-.36),end=n.position.clone().add(new T.Vector3(0,.12,0));const curve=new T.QuadraticBezierCurve3(start,new T.Vector3(end.x*.59,1.65,end.z*.55),end);const mat=new T.LineBasicMaterial({color:'#66c9ef',transparent:true,opacity:.48,depthWrite:false});const ray=new T.Line(new T.BufferGeometry().setFromPoints(curve.getPoints(30)),mat);links.add(ray);rays.push(ray);const pulse=piece(links,dot,dotMat,0,0,0);pulses.push([curve,pulse]);}
 const shader=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{uTime:{value:0},uPower:{value:0}},vertexShader:'varying vec3 N;varying vec3 V;varying vec3 P;void main(){P=position;vec4 mv=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform float uTime,uPower;varying vec3 N,V,P;void main(){float rim=pow(1.-abs(dot(normalize(N),normalize(V))),2.8);float band=.5+.5*cos(P.y*15.-uTime*.65);float a=(.031+.32*rim)*(.53+.47*band)*uPower;gl_FragColor=vec4(.22,.62,.86,a);}'});
 const vol=piece(shells,new T.SphereGeometry(1,36,16,0,Math.PI*2,0,Math.PI*.52),shader,0,.16,0);
 const arcs=[];for(let i=0;i<3;i++){const m=new T.MeshBasicMaterial({color:'#65c5ef',transparent:true,opacity:0,depthWrite:false});const a=piece(shells,new T.TorusGeometry(1,.010,5,72),m,0,.18+i*.105,0);a.rotation.x=Math.PI/2;arcs.push(a);}
 if(coverage&&buildCoverage)buildCoverage({apt,block,dark,edge,placement});
 function update(p,t,mobile,highlight=-1){const start=smooth(.61,.74,p);shader.uniforms.uPower.value=start;shader.uniforms.uTime.value=t;vol.visible=(mode==='volume'||mode==='hybrid')&&start>0&&!coverage;vol.scale.set(3.28*start,2.35*start,2.66*start);
 arcs.forEach((a,i)=>{a.visible=mode==='waves'&&start>0&&!coverage;const s=1.75+i*.54+.055*Math.sin(t*.6+i);a.scale.set(s*start,s*start,1);a.material.opacity=(.65-i*.10)*start;});
 apt.visible=coverage;for(let i=0;i<5;i++){const f=coverage?1:smooth(.745+i*.037,.794+i*.037,p);const v=f>.001&&(!mobile||i<3)&&(!coverage||i<3);nodes[i].visible=v;nodes[i].scale.setScalar(coverage?.72:.80*f);screens[i].emissiveIntensity=f*(i===highlight?1.42:.63);rays[i].visible=v&&!coverage&&(mode==='streams'||mode==='hybrid');rays[i].material.opacity=f*(i===highlight?1:.70);pulses[i][1].visible=rays[i].visible;pulses[i][0].getPoint((t*.30+i*.205)%1,pulses[i][1].position);}
 }
 const point=new T.Vector3();
 function pick(camera,x,y){if(!camera)return -1;let best=.28,selected=-1;for(let i=0;i<nodes.length;i++){if(!nodes[i].visible)continue;nodes[i].getWorldPosition(point);point.y+=.24;point.project(camera);if(point.z< -1||point.z>1)continue;const d=Math.hypot(point.x-x,point.y+y);if(d<best){best=d;selected=i;}}return selected;}
 return {group,update,pick};
}
