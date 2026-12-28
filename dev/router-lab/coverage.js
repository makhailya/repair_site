// Dev-only illustration, not a radio survey. Not imported by the public page.
import * as T from '../../js/vendor/three/three.module.js';
import {createRouterWorld} from '../../js/scene/world/router-world.js';
function buildCoverage({apt,block,dark,edge,placement}){
 const floor=new T.MeshStandardMaterial({color:'#293e4d',roughness:.72});

  block(apt,0,-.09,0,7,.14,5.75,floor);
  const wall=new T.MeshStandardMaterial({color:'#b8ced7',roughness:.72,transparent:true,opacity:.32,depthWrite:false});
  for(const [x,z,w,d] of [[0,-2.85,7,.07],[-3.47,0,.07,5.7],[3.47,0,.07,5.7],[0,2.85,7,.07],[-.65,-2,.07,1.7],[-.65,1.48,.07,2.65],[1.92,-.55,3.10,.07]])block(apt,x,.34,z,w,.72,d,wall);
  for(const [x,z,w,d] of [[-2,-1.91,1.58,.81],[2.18,1.85,1.55,.59],[1.84,-1.94,1.05,.72]]){block(apt,x,.20,z,w,.28,d,dark);block(apt,x,.37,z-d*.40,w,.29,.12,edge);}
  // Sparse point field: distance + one illustrative attenuation per intersected wall.
  const positions=[],colors=[];const o=placement==='center'?[0,0]:[-2.65,-1.9];
  for(let ix=0;ix<=24;ix++)for(let iz=0;iz<=20;iz++){const x=-3.29+ix*.274,z=-2.66+iz*.266,r=Math.hypot(x-o[0],z-o[1]);let f=Math.exp(-r*.29);if((o[0]+.65)*(x+.65)<0)f*=.69;if((o[1]+.55)*(z+.55)<0&&x>0)f*=.74;positions.push(x,.009,z);colors.push(.005+.08*f,.025+.92*f*f,.075+1.6*f*f);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));apt.add(new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:.118})));
 }
export function createCoverageWorld(options={}){return createRouterWorld({...options,coverage:true,buildCoverage});}
