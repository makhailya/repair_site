import * as THREE from '../vendor/three/three.module.js';
import {OrbitControls} from '../vendor/three/addons/controls/OrbitControls.js';
import {SceneHost} from './core/host.js';
import {FrameLoop} from './core/loop.js';
import {QualityManager} from './core/quality.js';
import {DisposableRegistry,safeDispose} from './core/lifecycle.js';
import {GpuTimer} from './core/gpu-timer.js';
import {poseFor} from './camera.js';
import {sanitizeSettings} from './config.js';
import {createLaptop} from './world/laptop.js';
import {createStudio} from './world/studio.js';

export function createApp(container,initial,onChange=()=>{},onRestore=()=>{}) {
  const registry=new DisposableRegistry();let settings=sanitizeSettings(initial),visible=true,disposed=false,suspended=false,lost=false,ready=false,renderError=null,drawTime=0,lastHud=0,app,host,scene,model,studio,controls,gpu;
  const loop=new FrameLoop();const quality=new QualityManager({env:{hardwareConcurrency:navigator.hardwareConcurrency,deviceMemory:navigator.deviceMemory,viewport:{width:innerWidth,height:innerHeight},dpr:devicePixelRatio},manualTier:settings.quality==='AUTO'?null:settings.quality});
  const camera=new THREE.PerspectiveCamera(36,1,.04,100);
  function pose(){const size=host.getSize();camera.aspect=size.width/size.height;const p=poseFor(settings.camera,camera.aspect);camera.position.fromArray(p.pos);camera.fov=p.fov;camera.updateProjectionMatrix();controls.target.fromArray(p.target);studio?.setFloorVisible?.(settings.camera!=='BOTTOM');controls.update();}
  function active(){return ready&&!lost&&!disposed&&!suspended&&visible&&!document.hidden&&!settings.paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function sync(){active()?loop.start():loop.stop();}
  function renderOnce(){if(ready&&!lost&&!disposed&&visible&&!suspended)loop.renderOnce();}
  function getState(){return {status:disposed?'disposed':renderError?'error':lost?'context-lost':ready?'ready':'loading',settings:{...settings},tier:quality.tier,quality:quality.stats,host:host?.getRenderStats(),info:host?.getInfo(),loop:loop.getState(),gpu:gpu?.getStats(),cpuSubmitMs:drawTime,parts:model?Object.keys(model.parts):[],keyCount:model?.keyCount??0,visible,suspended,error:renderError};}
  function report(){onChange(getState());}
  function frame(f){if(!ready||lost||disposed)return;try{if(!f.static){quality.recordFrame(f.rawDelta*1000);if(settings.rotate&&!settings.paused){const speed=settings.camera==='ORBIT' ? .36 : (settings.camera==='CINEMATIC'||settings.camera==='MOBILE') ? .025 : 0;if(speed){const off=camera.position.clone().sub(controls.target).applyAxisAngle(new THREE.Vector3(0,1,0),speed*f.delta);camera.position.copy(controls.target).add(off);controls.update();}}}gpu.poll();const t=performance.now();gpu.begin();try{host.render(scene,camera)}finally{gpu.end()}drawTime=performance.now()-t;host.reveal();if(f.static||f.timestamp-lastHud>250){lastHud=f.timestamp;report();}}catch(e){renderError=String(e?.message||e);loop.stop();host.canvas.hidden=true;report();}}
  function applyChange(next){const old=settings;settings=sanitizeSettings(next);if(old.quality!==settings.quality){quality.setManualTier(settings.quality==='AUTO'?null:settings.quality);host.applyQuality(quality.profile);gpu.reset();}if(old.variant!==settings.variant){model.setVariant(settings.variant);studio.setVariant(settings.variant);}if(old.lid!==settings.lid)model.setLidAngle(settings.lid);if(old.wireframe!==settings.wireframe)model.setWireframe(settings.wireframe);if(old.bodyColor!==settings.bodyColor||old.variant!==settings.variant){if(settings.bodyColor)model.setBodyColor?.(settings.bodyColor);else model.setVariant(settings.variant);}if(old.finish!==settings.finish||old.variant!==settings.variant)model.setFinish?.(settings.finish);if(old.exposure!==settings.exposure||old.variant!==settings.variant){studio.setExposure?.(settings.exposure);}if(old.lighting!==settings.lighting||old.variant!==settings.variant)studio.setLighting?.(settings.lighting);for(const [id,p] of Object.entries(model.parts))if(p&&'visible' in p)p.visible=!settings.hiddenParts.includes(id);if(old.camera!==settings.camera)pose();sync();renderOnce();report();}
  function dispose(){if(disposed)return;disposed=true;loop.dispose();registry.dispose();safeDispose(()=>controls?.dispose());safeDispose(()=>gpu?.dispose());safeDispose(()=>studio?.dispose());safeDispose(()=>model?.dispose());safeDispose(()=>host?.dispose());}
  try{
    host=new SceneHost({container,quality,onResize:()=>{if(controls){pose();if(!loop.active)renderOnce();}},onContextLost:()=>{lost=true;loop.stop();host.canvas.hidden=true;report();},onContextRestored:()=>{onRestore({camera:settings.camera,position:camera.position.toArray(),target:controls.target.toArray()});}});
    scene=new THREE.Scene();model=createLaptop(THREE);model.group.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])m.fog=false;});scene.add(model.group);studio=createStudio(THREE,scene,host.renderer);gpu=new GpuTimer(host.renderer);
    controls=new OrbitControls(camera,host.canvas);controls.enableDamping=false;controls.enablePan=false;controls.minDistance=.65;controls.maxDistance=20;controls.target.set(0,.8,0);controls.addEventListener('change',()=>{if(!loop.active&&visible&&!suspended&&!lost&&ready)renderOnce();});
    host.canvas.style.touchAction='none';model.setLidAngle(settings.lid);model.setVariant(settings.variant);model.setWireframe(settings.wireframe);if(settings.bodyColor)model.setBodyColor?.(settings.bodyColor);model.setFinish?.(settings.finish);studio.setVariant(settings.variant);studio.setLighting?.(settings.lighting);studio.setExposure?.(settings.exposure);
    host.applyQuality(quality.profile);pose();for(const [id,p] of Object.entries(model.parts))if(p&&'visible' in p)p.visible=!settings.hiddenParts.includes(id);
    registry.add(quality.subscribe(()=>{host.applyQuality(quality.profile);gpu.reset();}));registry.add(loop.onFrame(frame));registry.addListener(document,'visibilitychange',()=>{sync();if(!document.hidden)renderOnce();});
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();if(visible)renderOnce();});observer.observe(container);registry.addObserver(observer);
    ready=true;sync();renderOnce();app={getState,applyChange,dispose,model,scene,host,camera,loop,controls,renderOnce,setSuspended(v){suspended=v;sync();if(!v)renderOnce();},resetMetrics(){gpu.reset();}};return app;
  }catch(e){dispose();throw e;}
}
