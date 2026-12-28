import * as T from '../../vendor/three/three.module.js';
import {createEffects} from './effects.js';
import {defaults} from '../config.js';
import {interval} from '../mechanics/assembly-timeline.js';

// Meshes share the assembled internals' immutable geometry and maps. Diagnostics
// owns only cloned materials, instance buffers, effects and scan overlays.
export function createDiagnosticsWorld(model,{preset='hybrid'}={}){
 const group=new T.Group(),board=new T.Group(),copies=new Map(),materials=new Map(),instances=[];
 group.name='DiagnosticsWorld';board.name='PCB and cooling / shared geometry';group.add(board);board.rotation.x=Math.PI;board.position.y=.23;
 const uniforms={scanX:{value:-1.6},scanPower:{value:0},analysis:{value:0},verification:{value:0}};
 function material(source){
  if(materials.has(source))return materials.get(source);
  const m=source.clone();
  if(m.isMeshStandardMaterial){
   m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec3 vDiagWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 diagPosition=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        diagPosition=instanceMatrix*diagPosition;
      #endif
      vDiagWorld=(modelMatrix*diagPosition).xyz;`);
    shader.fragmentShader='varying vec3 vDiagWorld; uniform float scanX, scanPower, analysis, verification;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      float gap=vDiagWorld.x-scanX;
      float core=exp(-abs(gap)*105.);
      float trail=exp(-abs(gap)*13.)*(gap<0.?1.:.28);
      float focus=exp(-length((vDiagWorld.xz-vec2(-.225,.57))*vec2(4.,4.)));
      totalEmissiveRadiance+=vec3(.12,.64,1.)*scanPower*(core*.9+trail*.34)
          +vec3(1.,.33,.045)*analysis*focus*.48+vec3(.045,.15,.25)*verification*.28;`);
   };
   m.customProgramCacheKey=()=> 'repair-diagnostic-scan-v1';
  }
  materials.set(source,m);return m;
 }
 for(const id of ['motherboard','cpu','ram','ssd','wifi','ports','fasteners','cooling','fan','heatpipe']){
  const original=model.parts[id],copy=original.clone(true);copy.visible=true;const sourceInstances=[];original.traverse(o=>{if(o.isInstancedMesh)sourceInstances.push(o);});let si=0;
  copy.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(material):material(o.material);if(o.isInstancedMesh)instances.push([o,sourceInstances[si++]]);} });
  copies.set(id,copy);board.add(copy);
 }
 const fanCopy=copies.get('fan').getObjectByName(model.fanRotor.name);
 const effects=createEffects(T,{...model,fanRotor:fanCopy});board.add(effects.group);
 // A thin volumetric sheet confined to the actual PCB dimensions. Surface
 // emission above is evaluated in world coordinates incl. instanced contacts.
 const sheetMat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{strength:uniforms.scanPower},vertexShader:'varying vec2 vUV; void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUV; uniform float strength; void main(){float a=pow(1.-vUV.y,2.)*smoothstep(0.,.09,vUV.x)*smoothstep(0.,.09,1.-vUV.x);gl_FragColor=vec4(.19,.7,1.,a*strength*.30);}'});
 const sheet=new T.Mesh(new T.PlaneGeometry(1.25,.17),sheetMat);sheet.rotation.y=Math.PI/2;sheet.position.set(-1.6,.245,.31);group.add(sheet);
 const ringMat=new T.MeshBasicMaterial({color:0xffbd63,transparent:true,opacity:0,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 const ring=new T.Mesh(new T.RingGeometry(.19,.197,64),ringMat);ring.rotation.x=-Math.PI/2;ring.position.set(-.225,.18,.57);group.add(ring);
 let progress=0,mobile=false,view='story',lastTime=0,lastFX='';
 const cameraTarget=new T.Vector3(),cameraPos=new T.Vector3();
 function update(p,time=0,opts={}){
  progress=Math.max(0,Math.min(1,p));mobile=!!opts.mobile;view=opts.view||'story';
  const s=progress,scan=interval(s,.20,.40),scanFade=interval(s,.17,.22)*(1-interval(s,.39,.45));
  const analysis=interval(s,.38,.48)*(1-interval(s,.57,.65)),service=interval(s,.56,.67)*(1-interval(s,.82,.92));
  const verify=interval(s,.82,.98),ident=interval(s,0,.20);
  uniforms.scanX.value=-1.63+3.26*scan;
  uniforms.scanPower.value=(preset==='laser'||preset==='hybrid'?1:preset==='circuit'?.25:.14)*scanFade;
  uniforms.analysis.value=analysis;uniforms.verification.value=verify;
  sheet.visible=uniforms.scanPower.value>.001;sheet.position.x=uniforms.scanX.value;
  ring.visible=analysis>.001;ringMat.opacity=analysis*.82;
  board.position.z=-.23*(1-ident);
  const flow=(preset!=='thermal'&&preset!=='laser'&&(scanFade>.001||service>.001))||service>.001;
  const thermal=preset==='thermal'?(analysis+service>.001):preset==='hybrid'&&s>.735&&s<.81;
  const key=[flow,thermal,Math.round((service+.42*scanFade)*24)].join(':');
  if(key!==lastFX){lastFX=key;effects.apply({...defaults,flow,flowIntensity:.24+.65*Math.min(1,service+.42*scanFade),flowDensity:.55,thermal,airflow:thermal,fan:thermal?'NORMAL':'OFF'},true);}
  effects.step(Math.max(0,Math.min(.05,time-lastTime)));lastTime=time;
 }
 function frame(camera,aspect){
  const p=progress,macro=interval(p,.38,.49)*(1-interval(p,.58,.68));
  const angle=.72-.20*interval(p,0,.20)+.13*interval(p,.8,1);
  const fit=Math.max(1,1.25/aspect),dist=(4.35-1.15*macro)*fit;
  cameraTarget.set(-.225*macro,.12,.32+.24*macro);
  cameraPos.set(Math.sin(angle)*dist,dist*(.73+.12*macro),Math.cos(angle)*dist);
  camera.position.copy(cameraTarget).add(cameraPos);camera.up.set(0,1,0);camera.lookAt(cameraTarget);camera.fov=35;camera.aspect=aspect;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 return {group,update,frame,setQuality(){for(const [o,source] of instances){o.count=source.count;}},getState:()=>({progress,preset,scan:uniforms.scanX.value,scanPower:uniforms.scanPower.value,analysis:uniforms.analysis.value,verification:uniforms.verification.value,mobile,view,effects:effects.getState()}),dispose(){effects.dispose();for(const m of materials.values())m.dispose();for(const [i] of instances)i.dispose();sheet.geometry.dispose();sheetMat.dispose();ring.geometry.dispose();ringMat.dispose();group.removeFromParent();}};
}
