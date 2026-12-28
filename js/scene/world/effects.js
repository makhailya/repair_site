import {FAN_PRESETS} from '../config.js';
import {disposeTree} from './laptop-shapes.js';
export function nextFanSpeed(speed,target,dt){return target+(speed-target)*Math.exp(-Math.max(0,dt)*3.2);}
export function fanTarget(s){return FAN_PRESETS[s.fan]??s.fanSpeed;}
function path3(T,points){const ps=points.map(a=>new T.Vector3(...a));const curve=new T.CurvePath();for(let i=1;i<ps.length;i++)curve.add(new T.LineCurve3(ps[i-1],ps[i]));return curve;}
const defaultPaths=[[[0,-.002,-.35],[-.65,-.002,-.35],[-.65,-.002,-.7]],[[-.3,-.002,-.48],[.5,-.002,-.48],[.5,-.002,-.8]]];
export function createEffects(T,model){
  const group=new T.Group();group.name='illustrative diagnostic overlays';const paths=(model.flowPaths?.length?model.flowPaths:defaultPaths).filter(p=>p.length>1).map(p=>path3(T,p));
  const heatPoints=(model.thermalPath||model.heatPath)?.length>1?(model.thermalPath||model.heatPath):[model.anchors.cpu||[0,.08,-.4],[.4,.07,-.7],[.7,.07,-.95]];
  const heat=path3(T,heatPoints);
  const fan=model.anchors.fan||[.7,.08,-.4];const exit=model.anchors.radiator||[fan[0],.07,-1.02];const airPath=path3(T,model.airflowPath?.length>1?model.airflowPath:[fan,exit]);
  const segments=[];for(const p of paths){const pts=p.getPoints(24);for(let i=1;i<pts.length;i++)segments.push(...pts[i-1].toArray(),...pts[i].toArray());}
  const lineGeo=new T.BufferGeometry();lineGeo.setAttribute('position',new T.Float32BufferAttribute(segments,3));
  const lineMat=new T.LineBasicMaterial({color:'#53cfff',transparent:true,opacity:.22,depthWrite:false});const lines=new T.LineSegments(lineGeo,lineMat);group.add(lines);
  const dotMat=new T.MeshBasicMaterial({color:'#63c9ff',transparent:true,opacity:.9,depthWrite:false,toneMapped:false});const dots=new T.InstancedMesh(new T.SphereGeometry(.010,8,6),dotMat,paths.length*8);dots.frustumCulled=false;group.add(dots);
  const zoneMat=new T.MeshBasicMaterial({color:'#63c9ff',transparent:true,opacity:.2,depthWrite:false});const zones=new T.InstancedMesh(new T.RingGeometry(.015,.023,12),zoneMat,4);const obj=new T.Object3D();zones.frustumCulled=false;group.add(zones);
  const zonePos=['cpu','ram','ssd','wifi'].map(k=>model.anchors[k]).filter(Boolean);zones.count=zonePos.length;for(let i=0;i<zonePos.length;i++){obj.position.set(zonePos[i][0],zonePos[i][1]-.035,zonePos[i][2]);obj.rotation.set(Math.PI/2,0,0);obj.scale.setScalar(i===0?2.3:1.2);obj.updateMatrix();zones.setMatrixAt(i,obj.matrix);}zones.instanceMatrix.needsUpdate=true;
  const ledMat=new T.MeshBasicMaterial({color:'#7ce2c4',transparent:true,opacity:.8,depthWrite:false});const leds=new T.InstancedMesh(new T.BoxGeometry(.012,.006,.008),ledMat,paths.length);leds.frustumCulled=false;group.add(leds);
  for(let i=0;i<paths.length;i++){obj.position.copy(paths[i].getPoint(1));obj.rotation.set(0,0,0);obj.scale.setScalar(1);obj.updateMatrix();leds.setMatrixAt(i,obj.matrix);}leds.instanceMatrix.needsUpdate=true;
  const tg=new T.TubeGeometry(heat,64,.012,6,false);const colors=[];const a=new T.Color('#ff3528'),b=new T.Color('#ffc443'),c=new T.Color('#4e8dff');for(let i=0;i<tg.attributes.position.count;i++){const t=Math.floor(i/7)/64;const col=t<.55?a.clone().lerp(b,t/.55):b.clone().lerp(c,(t-.55)/.45);colors.push(col.r,col.g,col.b);}tg.setAttribute('color',new T.Float32BufferAttribute(colors,3));const heatMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.85,depthWrite:false,toneMapped:false});const heatTube=new T.Mesh(tg,heatMat);group.add(heatTube);
  const heatGlowMat=new T.MeshBasicMaterial({color:'#ff6e2b',transparent:true,opacity:.32,depthWrite:false,toneMapped:false});const hot=new T.Mesh(new T.RingGeometry(.05,.085,32),heatGlowMat);const cpu=model.anchors.cpu||heatPoints[0];hot.position.set(cpu[0],cpu[1]-.035,cpu[2]);hot.rotation.x=Math.PI/2;group.add(hot);
  const air=new T.InstancedMesh(new T.SphereGeometry(.011,8,4),new T.MeshBasicMaterial({color:'#76cfff',transparent:true,opacity:.64,depthWrite:false,toneMapped:false}),24);air.frustumCulled=false;group.add(air);
  let speed=0,phase=0,fanAngle=0,settings=null,enabled=false;
  function apply(s,visible){settings=s;enabled=visible;group.visible=visible;lines.visible=visible&&s.flow&&s.flowZones;dots.visible=visible&&s.flow&&s.flowPulses;zones.visible=visible&&s.flow&&s.flowZones;leds.visible=visible&&s.flow&&s.flowIndicators;heatTube.visible=hot.visible=visible&&s.thermal;air.visible=visible&&(s.airflow||s.thermal);lineMat.color.set(s.flowColor);dotMat.color.set(s.flowColor);zoneMat.color.set(s.flowColor);lineMat.opacity=Math.min(.48,s.flowIntensity*.23);dotMat.opacity=Math.min(1,s.flowIntensity);zoneMat.opacity=Math.min(.42,s.flowIntensity*.22);dots.count=paths.length*Math.max(1,Math.round(s.flowDensity*8));step(0);}
  function step(dt){if(!settings||!enabled)return;const s=settings;phase=(phase+Math.max(0,dt)*s.flowSpeed)%1000;speed=nextFanSpeed(speed,fanTarget(s),dt);fanAngle=(fanAngle+speed*8.6*Math.max(0,dt))%(Math.PI*2);if(model.fanRotor)model.fanRotor.rotation.y=fanAngle;
    if(dots.visible){const n=Math.max(1,Math.round(s.flowDensity*8));let index=0;for(let i=0;i<paths.length;i++)for(let j=0;j<n;j++){obj.position.copy(paths[i].getPointAt((phase*.23+i*.12+j/n)%1));obj.rotation.set(0,0,0);obj.scale.setScalar(.6+.65*s.flowIntensity);obj.updateMatrix();dots.setMatrixAt(index++,obj.matrix);}dots.instanceMatrix.needsUpdate=true;}
    if(zones.visible){zoneMat.opacity=Math.min(.45,s.flowIntensity*(.13+.14*Math.sin(phase*2)**2));}
    if(leds.visible)ledMat.opacity=.4+.45*Math.sin(phase*3)**2;
    if(heatTube.visible){heatMat.opacity=.63+.22*Math.sin(phase*1.7)**2;hot.scale.setScalar(1+.15*Math.sin(phase*2));}
    if(air.visible){for(let i=0;i<air.count;i++){const f=(phase*(.2+.65*speed)+i/air.count)%1;const spread=(i%4-1.5)*.045;obj.position.copy(airPath.getPointAt(f));obj.position.x+=spread;obj.position.y-=.022;obj.rotation.set(0,0,0);obj.scale.set(.55,.35,1.7+.8*speed);obj.updateMatrix();air.setMatrixAt(i,obj.matrix);}air.instanceMatrix.needsUpdate=true;}
  }
  function getState(){return {fanSpeed:speed,fanAngle,phase,visible:enabled,flow:lines.visible||dots.visible||zones.visible||leds.visible,thermal:heatTube.visible,airflow:air.visible,paths:paths.length,flowDensity:settings?.flowDensity};}
  return {group,apply,step,getState,stopFan(){speed=fanAngle=0;if(model.fanRotor)model.fanRotor.rotation.y=0;},dispose(){disposeTree(group);}};
}
