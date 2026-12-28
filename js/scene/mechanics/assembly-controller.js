import {clampProgress,interval,motionFor,PATHS,stageFor} from './assembly-timeline.js';
import {ATTACHMENTS,DEPENDENTS} from './attachment-graph.js';
import {createScrewMotion} from './screw-motion.js';
import {getPreset} from './assembly-presets.js';
const SERVICE_TIMINGS={display:[.102,.164],feet:[.30,1],screws:[.202,1],underside:[.30,1],batteryConnector:[.50,.60],batteryHarness:[.50,.60],batteryScrews:[.53,.548],'ssd-screw':[.625,.64],wifiAntennas:[.647,.662],wifiScrew:[.655,.668],wifiSocket:[.845,1],coolingConnector:[.70,.718],coolingScrews:[.716,.735],boardScrews:[.81,.843],remainingCables:[.80,.825],'ramLatch-1-left':[.60,.615],'ramLatch-1-right':[.60,.615],'ramLatch-2-left':[.613,.628],'ramLatch-2-right':[.613,.628],ram:[.845,1],cpu:[.845,1],ports:[.845,1]};
const zero=[0,0,0], add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
export function createAssemblyController(T,root,model,internal){
 const p=model.parts,q=internal?.parts??{},sp=internal?.serviceParts??{};
 const objects={bottom:p.bottom,feet:p.feet,screws:p.screws,underside:p.vents.children.find(o=>o.name.includes('underside')),display:p.display,battery:q.battery,'ram-1':sp['ram-1'],'ram-2':sp['ram-2'],ssd:q.ssd,wifi:q.wifi,cooling:q.cooling,heatpipe:q.heatpipe,fan:q.fan,motherboard:q.motherboard,ram:q.ram,cpu:q.cpu,ports:q.ports,'ssd-screw':sp.ssdScrew,...Object.fromEntries(Object.entries(sp).filter(([id])=>!['ram-1','ram-2','ssdScrew'].includes(id)))};
 const base=new Map();for(const [id,o] of Object.entries(objects))if(o)base.set(id,{o,position:o.position.clone(),quaternion:o.quaternion.clone(),scale:o.scale.clone(),parent:o.parent?.name||'',pivot:o.position.toArray()});
 const rootPosition=root.position.clone(),rootQuaternion=root.quaternion.clone(),axis=new T.Vector3(1,0,0),yAxis=new T.Vector3(0,1,0),zAxis=new T.Vector3(0,0,1),rad=new T.Quaternion(),offsets={},screws=createScrewMotion(T,model);
 const screen=p.display.children.find(o=>o.name==='16:9 calibrated display')?.material;const screenColor=screen?.color.clone();const legends=p.keyboard?.children.find(o=>o.name==='laser-etched bilingual key legends')?.material;const legendOpacity=legends?.opacity??.88;
 let progress=0,preset='stack',mobile=false,lid=108,states={};
 function transform(id,delta=zero,angle=0,rotationAxis=axis){offsets[id]=delta;const v=base.get(id);if(!v)return;v.o.position.copy(v.position).add(new T.Vector3(...delta));v.o.quaternion.copy(v.quaternion).multiply(rad.setFromAxisAngle(rotationAxis,angle));v.o.scale.copy(v.scale);offsets[id]=delta;}
 function rotateAround(id,pivot,angle,delta=zero,rotationAxis=axis){const v=base.get(id);if(!v)return;const r=rad.setFromAxisAngle(rotationAxis,angle),center=new T.Vector3(...pivot);v.o.position.copy(v.position).sub(center).applyQuaternion(r).add(center).add(new T.Vector3(...delta));v.o.quaternion.copy(r).multiply(v.quaternion);v.o.scale.copy(v.scale);}
 function setProgress(value,options={}){
  progress=clampProgress(value);preset=options.preset??preset;mobile=options.mobile??mobile;lid=options.lid??lid;
  const t=interval(progress,.115,.20),close=interval(progress,.102,.164),final=getPreset(preset,mobile);
  root.position.copy(rootPosition);root.position.y+=.30*t+(progress<.10?.045*Math.sin(Math.PI*interval(progress,0,.10)):0);root.quaternion.copy(rootQuaternion).multiply(rad.setFromAxisAngle(axis,Math.PI*t));
  model.setLidAngle(lid*(1-close));if(screen)screen.color.copy(screenColor).multiplyScalar(1-.99*interval(progress,.10,.138));if(legends)legends.opacity=legendOpacity*(1-.65*interval(progress,.10,.145));
  for(const id of Object.keys(PATHS)){const finalOffset=id==='heatpipe'?final.cooling:final[id];transform(id,motionFor(id,progress,finalOffset));}
  const board=offsets.motherboard,cover=offsets.bottom;
  for(const id of ['feet','screws','underside'])transform(id,cover);
  screws.setProgress(progress,cover);
  for(const id of DEPENDENTS)transform(id,board);
  // RAM socket stays soldered to motherboard while the detached module has its own absolute path.
  for(const [i,id] of ['ram-1','ram-2'].entries()){const absolute=motionFor(id,progress,final[id]);const tip=interval(progress,.615+i*.013,.635+i*.013)*(1-interval(progress,.665,.70));transform(id,sub(absolute,board),-.36*tip);}
  // M.2 card uses actual contact edge as pivot, not the group origin.
  const ssdTip=interval(progress,.648,.664)*(1-interval(progress,.68,.70));
  if(base.has('ssd')){const v=base.get('ssd'),pivot=new T.Vector3(1.19,.101,.09),r=rad.setFromAxisAngle(zAxis,.25*ssdTip);v.o.quaternion.copy(v.quaternion).multiply(r);v.o.position.copy(v.position).add(new T.Vector3(...motionFor('ssd',progress,final.ssd))).add(pivot.clone().sub(pivot.clone().applyQuaternion(r)));}
  transform('ssd-screw',add([0,-.045*interval(progress,.625,.64),0],board),Math.PI*5*interval(progress,.625,.64),yAxis);
  const battery=offsets.battery,release=interval(progress,.50,.53);
  // Rotate around battery-side strain relief, preserving cable length and connector alignment.
  for(const id of ['batteryConnector','batteryHarness'])rotateAround(id,[-.13,.089,.323],-.44*release,battery);
  transform('batteryScrews',[0,-.09*interval(progress,.53,.548),0]);sp.batteryScrews?.userData.setSpin?.(Math.PI*4*interval(progress,.53,.548));
  for(let i=1;i<=2;i++)for(const side of ['left','right'])transform('ramLatch-'+i+'-'+side,[0,0,0],(side==='left'?-1:1)*.52*interval(progress,.60+(i-1)*.013,.615+(i-1)*.013),yAxis);
  rotateAround('wifiAntennas',[.29,.085,-.955],.049*interval(progress,.647,.662));
  transform('wifiScrew',add([0,-.055*interval(progress,.655,.668),0],board),Math.PI*4*interval(progress,.655,.668),yAxis);
  transform('wifiSocket',zero);
  // Connector/harness detached first and then moves together with its cooler.
  rotateAround('coolingConnector',[-.55,.093,-.47],.36*interval(progress,.70,.718));
  transform('coolingScrews',[0,-.045*interval(progress,.716,.735),0]);sp.coolingScrews?.userData.setSpin?.(Math.PI*4*interval(progress,.716,.735));
  transform('boardScrews',[0,-.10*interval(progress,.81,.843),0]);sp.boardScrews?.userData.setSpin?.(Math.PI*5*interval(progress,.81,.843));
  transform('remainingCables',[0,-.06*interval(progress,.80,.825),.08*interval(progress,.80,.825)]);
  return progress;
 }
 function snapshot(){const final=getPreset(preset,mobile);root.updateMatrixWorld(true);
  states={...screws.states};
  for(const [id,v] of base)states[id]={id,parent:v.parent,originalPosition:v.position.toArray(),originalQuaternion:v.quaternion.toArray(),originalScale:v.scale.toArray(),pivot:v.pivot,direction:[0,-1,0],dependencies:ATTACHMENTS[id]||[],path:PATHS[id]||null,finalOffset:final[id]||null,finalPosition:final[id]?add(v.position.toArray(),final[id]):null,interval:PATHS[id]?[PATHS[id][0][0],1]:SERVICE_TIMINGS[id]||[.60,.65],profile:'smoothstep',position:v.o.position.toArray(),quaternion:v.o.quaternion.toArray(),scale:v.o.scale.toArray(),worldPosition:v.o.getWorldPosition(new T.Vector3()).toArray()};
  return states;
 }
 function reset(){return setProgress(0)}
 return {setProgress,getProgress:()=>progress,reset,getComponentState:id=>snapshot()[id]||null,getAssemblyState:()=>({progress,stage:stageFor(progress),preset,mobile,root:{position:root.position.toArray(),quaternion:root.quaternion.toArray(),scale:root.scale.toArray()},components:snapshot()}),objects};
}
