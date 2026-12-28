import * as THREE from '../vendor/three/three.module.js';
import {SceneHost} from './core/host.js';
import {FrameLoop} from './core/loop.js';
import {QualityManager} from './core/quality.js';
import {DisposableRegistry,safeDispose} from './core/lifecycle.js';
import {GpuTimer} from './core/gpu-timer.js';
import {poseFor} from './camera.js';
import {sanitizeSettings,INTERNAL_CAMERAS} from './config.js';
import {createLaptop} from './world/laptop.js';
import {createStudio} from './world/studio.js';
import {createInspection,needsInternals} from './world/inspection.js';
import {createAssemblyController} from './mechanics/assembly-controller.js';
import {createDirector} from './mechanics/director.js';
import {createExplorer} from './mechanics/explorer.js';
import {createCoverShadow} from './mechanics/cover-shadow.js';
import {createSiteAmbient} from './world/site-ambient.js';
import {interval} from './mechanics/assembly-timeline.js';

export function finaleAssemblyProgress(p){
 const keys=[[0,1],[.15,.88],[.35,.70],[.55,.47],[.70,.20],[.85,.10],[1,0]];
 p=Math.max(0,Math.min(1,Number.isFinite(p)?p:0));let i=1;while(i<keys.length-1&&p>keys[i][0])i++;
 const [a,x]=keys[i-1],[b,y]=keys[i],t=(p-a)/(b-a);return x+(y-x)*t*t*(3-2*t);
}
export function createApp(container,initial,onChange=()=>{},onRestore=()=>{},options={}) {
  const site=Boolean(options.site),profile=site&&new URLSearchParams(location.search).get("profile")==="1";
  const timed=(label,fn)=>{if(!profile)return fn();const start=performance.now();try{return fn();}finally{performance.measure("repair:"+label,{start,end:performance.now()});}};
  const registry=new DisposableRegistry();let worldName="laptop",worldOptions={},worldProgress=0,worldObserver=null,worldPointer={pointerX:0,pointerY:0,pointerActive:false},touchStart=null,tapUntil=0;const worlds=new Map(),worldLoads=new Map();let settings=sanitizeSettings(initial),visible=true,disposed=false,suspended=false,lost=false,ready=false,renderError=null,drawTime=0,lastHud=0,app,host,scene,model,studio,controls,gpu,inspection,internals,effects,internalLoading=false,internalError=null,assemblyRoot,assembly,director,explorer,guides,coverShadow,ambient,ambientWeight=0;
  const loop=new FrameLoop(),quality=new QualityManager({env:{hardwareConcurrency:navigator.hardwareConcurrency,deviceMemory:navigator.deviceMemory,viewport:{width:innerWidth,height:innerHeight},dpr:devicePixelRatio},manualTier:settings.quality==='AUTO'?null:settings.quality});
  const camera=new THREE.PerspectiveCamera(36,1,.04,100),axis=new THREE.Vector3(0,1,0),offset=new THREE.Vector3();
  function pose(){const size=host.getSize();camera.aspect=size.width/size.height;if(worldName!=="laptop"){worlds.get(worldName)?.frame(camera,camera.aspect);return;}if(settings.mechanics){controls.enabled=false;host.canvas.style.touchAction=site?"pan-y pinch-zoom":"pan-y";studio?.setAssemblyProgress(settings.progress);director.apply(settings.progress,settings.director,settings.assembly,camera.aspect);if(site&&settings.progress<.045){const weight=1-interval(settings.progress,.012,.045);const distance=camera.position.distanceTo(new THREE.Vector3(0,.8,-.22));camera.getWorldDirection(offset);camera.position.addScaledVector(offset,distance*(innerWidth<=430?(innerWidth<360?.30:.32):.28)*weight);camera.updateMatrixWorld();}camera.updateProjectionMatrix();return;}controls.enabled=true;host.canvas.style.touchAction="none";const p=poseFor(settings.camera,camera.aspect,settings.composition);camera.position.fromArray(p.pos);camera.up.set(...(INTERNAL_CAMERAS.includes(settings.camera)||settings.camera==='MOBILE'&&settings.composition!=='ASSEMBLED'?[0,0,-1]:[0,1,0]));camera.fov=p.fov;camera.updateProjectionMatrix();controls.target.fromArray(p.target);studio?.setFloorVisible?.(settings.camera!=='BOTTOM'&&!INTERNAL_CAMERAS.includes(settings.camera)&&settings.composition==='ASSEMBLED');controls.update();}
  function active(){return ready&&!lost&&!disposed&&!suspended&&visible&&!document.hidden&&!settings.paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function sync(){active()?loop.start():loop.stop();}
  function renderOnce(){if(ready&&!lost&&!disposed&&visible&&!suspended)loop.renderOnce();}
  function getState(){return {world:worldName,worldProgress,worlds:[...worlds.keys()],worldState:worlds.get(worldName)?.getState?.()||null,status:disposed?'disposed':renderError?'error':lost?'context-lost':ready?'ready':'loading',settings:{...settings},tier:quality.tier,quality:quality.stats,host:host?.getRenderStats(),info:host?.getInfo(),loop:loop.getState(),gpu:gpu?.getStats(),cpuSubmitMs:drawTime,parts:model?Object.keys(model.parts):[],keyCount:model?.keyCount??0,screwMounts:model?.screwMounts??[],internalLoading,internalError,internalsLoaded:Boolean(internals),internalVisible:Boolean(internals?.group.visible),internalParts:internals?Object.keys(internals.parts):[],effects:effects?.getState()||null,assemblyReady:!!(assembly&&internals&&explorer),exteriorReady:Boolean(assembly),intro:ambient?.getState()||null,visible,suspended,error:renderError};}
  function report(){onChange(getState());}
  function mechanics(){if(!assembly||worldName!=="laptop")return;if(settings.mechanics){assembly.setProgress(settings.progress,{preset:settings.assembly,mobile:camera.aspect<.86,lid:settings.lid});model.parts.mechanical.visible=settings.progress>=.30||settings.attachments;model.attachmentMarkers.visible=settings.attachments;if(internals)internals.group.visible=settings.progress>=.30||settings.attachments;explorer?.setSelection(settings.selected,settings.explorer&&settings.progress>=.9);guides?.setVisible(settings.guides);coverShadow?.setProgress(settings.progress);pose();ambient?.apply(settings.progress,settings.lid,ambientWeight);}else{assembly.reset();model.setLidAngle(settings.lid);explorer?.setSelection("NONE",false);guides?.setVisible(false);coverShadow?.setProgress(0);}}
  function applyComposition(){inspection.apply(settings,internals);if(internals){internals.setPCBVariant(settings.pcb);internals.setQuality?.(quality.tier);for(const mat of insideMaterials)mat.wireframe=settings.wireframe;const reveal=settings.mechanics&&settings.progress>.42&&settings.progress<.49;effects?.apply(settings.mechanics?{...settings,fan:'OFF',thermal:false,airflow:false,flow:reveal,flowIntensity:reveal?.38*Math.sin(Math.PI*(settings.progress-.42)/.07):0}:settings,internals.group.visible);if(settings.mechanics)effects?.stopFan();}}
  const insideMaterials=new Set();
  async function ensureInternals(force=false){if(site&&!force&&settings.progress<.055)return;if(!needsInternals(settings)||internals||internalLoading||disposed||lost)return;internalLoading=true;internalError=null;report();try{const [{createInternals},{createEffects}]=await Promise.all([import('./world/internals.js'),import('./world/effects.js')]);if(disposed||lost||!needsInternals(settings))return;internals=timed("internals.geometry",()=>createInternals(THREE));internals.group.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){m.fog=false;insideMaterials.add(m);}});assemblyRoot.add(internals.group);effects=timed("internals.effects",()=>createEffects(THREE,internals));assemblyRoot.add(effects.group);if(site&&assembly)assembly.reset();assembly=createAssemblyController(THREE,assemblyRoot,model,internals);assembly.setProgress(0,{lid:settings.lid});coverShadow=createCoverShadow(THREE,assemblyRoot);if(options.guidesFactory)guides=options.guidesFactory(THREE,assemblyRoot,assembly);explorer=createExplorer(THREE,host.canvas,internals,camera,id=>{if(options.onPick)options.onPick(id);else applyChange({...settings,selected:id});}, options.onHover);applyComposition();mechanics();renderOnce();}catch(e){if(!disposed)internalError=String(e?.message||e);}finally{internalLoading=false;if(!disposed)report();}}
  async function prepareWorld(name,opts={}){
    if(name==="laptop"||worlds.has(name))return true;
    if(worldLoads.has(name))return worldLoads.get(name);
    const task=(async()=>{
      let world;
      if(name==="diagnostics"){
        await ensureInternals(true);
        while(internalLoading&&!disposed&&!lost)await new Promise(r=>setTimeout(r,16));
        if(disposed||lost||!internals)return false;
        const {createDiagnosticsWorld}=await import('./world/diagnostics-world.js');
        if(disposed||lost)return false;
        assembly.reset();
        world=timed("diagnostics.create",()=>createDiagnosticsWorld(internals,opts));
        if(worldName==="laptop")mechanics();
      }else if(name==="finale"){
        await ensureInternals(true);
        while(internalLoading&&!disposed&&!lost)await new Promise(r=>setTimeout(r,16));
        if(disposed||lost||!internals||!assembly)return false;
        const {createFinaleScreen}=await import('./world/finale-screen.js');
        if(disposed||lost)return false;
        const screen=createFinaleScreen(THREE,model),group=new THREE.Group(),finalAim=new THREE.Vector3(0,.8,-.22),finalUp=new THREE.Vector3();
        group.name="FinaleWorld / shared laptop";let q=1,p=0,mode='working',preset='orbital',style='hybrid',lastQ=-1,lastPreset='',lastTime=0,lastMobile=null;
        world={group,update(progress,time,config={}){
          p=Math.max(0,Math.min(1,progress));q=finaleAssemblyProgress(p);mode=config.screen||opts.screen||'working';
          preset=config.mobile?'stack':(config.assembly||'orbital');style=config.mobile?'product':(config.director||'hybrid');
          const mobile=!!config.mobile;if(q!==lastQ||preset!==lastPreset||mobile!==lastMobile){lastQ=q;lastPreset=preset;lastMobile=mobile;
            assembly.setProgress(q,{preset,mobile:camera.aspect<.86,lid:settings.lid});
            model.parts.mechanical.visible=q>=.30;model.attachmentMarkers.visible=false;internals.group.visible=q>=.30;
            explorer?.setSelection("NONE",false);guides?.setVisible(false);coverShadow?.setProgress(q);
            studio.setAssemblyProgress(q);effects?.apply({...settings,flow:false,thermal:false,airflow:false,fan:'OFF'},false);
          }
          if(ambient)ambientWeight=ambient.tick(Math.max(0,Math.min(.05,time-lastTime)),q).weight;lastTime=time;screen.apply(p,time,mode);
        },frame(cam,aspect){director.apply(q,style,preset,aspect);if(p>.86){cam.getWorldDirection(offset);cam.position.addScaledVector(offset,cam.position.distanceTo(finalAim)*(innerWidth<360?.04:.14)*interval(p,.86,1));finalUp.set(0,1,0).applyQuaternion(cam.quaternion);cam.position.addScaledVector(finalUp,-.18*interval(p,.86,1));cam.updateMatrixWorld();}},reset(){screen.reset();lastQ=-1;lastTime=0;},getState(){return {progress:p,assemblyProgress:q,screen:mode,preset,sharedLaptop:true};},dispose(){screen.dispose();group.removeFromParent();}};
      }else if(name==="workbench"){
        const {createWorkbenchWorld}=await import('./world/workbench-world.js');if(disposed||lost)return false;
        world=timed("workbench.create",()=>createWorkbenchWorld(opts));
      }else if(name==="coverage"){
        const {createCoverageWorld}=await import('./world/coverage-world.js');if(disposed||lost)return false;
        world=timed("coverage.create",()=>createCoverageWorld(opts));
      }else if(name==="router"){
        const {createRouterWorld}=await import('./world/router-world.js');
        if(disposed||lost)return false;
        world=timed("router.create",()=>createRouterWorld(opts));
      }else if(options.worldFactories?.[name])world=options.worldFactories[name](opts);else return false;
      if(disposed||lost){world.dispose();return false;}
      world.group.visible=false;scene.add(world.group);worlds.set(name,world);return true;
    })().finally(()=>worldLoads.delete(name));
    worldLoads.set(name,task);return task;
  }
  function showWorld(name,target,p=0,opts={}){
    if(disposed||lost||!ready||name!=="laptop"&&!worlds.has(name))return false;
    const changed=name!==worldName||host.container!==target;const changedAt=profile&&changed?performance.now():null;
    if(changed&&worldName==="finale")worlds.get("finale")?.reset();
    worldName=name;worldOptions=opts;worldProgress=p;
    if(changed){
      worldPointer={pointerX:0,pointerY:0,pointerActive:false};tapUntil=0;touchStart=null;
      loop.stop();host.canvas.hidden=true;
      assemblyRoot.visible=name==="laptop"||name==="finale";
      for(const [id,w] of worlds)w.group.visible=id===name;
      if(name!=="laptop"){studio.setAmbientWeight(0);studio.setAssemblyProgress(name==="router"?0:1);}
      worldObserver?.disconnect();host.moveTo(target);worldObserver?.observe(target);
      const r=target.getBoundingClientRect();visible=r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
      if(name==="laptop"){applyComposition();mechanics();pose();}
    }
    if(name!=="laptop"){const w=worlds.get(name);w.update(worldProgress,loop.elapsed,{...worldOptions,...worldPointer});pose();}
    sync();if(changed||!loop.active)renderOnce();if(changedAt!==null)performance.measure("repair:switch."+name,{start:changedAt,end:performance.now()});return true;
  }
  function setWorldProgress(p,opts=worldOptions){worldProgress=p;worldOptions=opts;if(worldName!=="laptop"){const w=worlds.get(worldName);w.update(p,loop.elapsed,{...opts,...worldPointer});pose();if(!loop.active)renderOnce();}}
  function frame(f){if(!ready||lost||disposed)return;try{if(worldName!=="laptop"){if(tapUntil&&f.elapsed>=tapUntil){worldPointer={pointerX:0,pointerY:0,pointerActive:false};tapUntil=0;}if(!f.static)quality.recordFrame(f.rawDelta*1000);worlds.get(worldName)?.update(worldProgress,f.elapsed,{...worldOptions,...worldPointer});pose();}else if(!f.static){quality.recordFrame(f.rawDelta*1000);if(!settings.paused){if(settings.mechanics&&assembly&&settings.playback){const next=Math.max(0,Math.min(1,settings.progress+settings.playback*settings.speed*f.delta/24));settings={...settings,progress:next,playback:next===1&&settings.cycle?-1:next===0||next===1?0:settings.playback,cycle:next===0?false:settings.cycle};mechanics();applyComposition();internals.group.visible=settings.progress>=.30||settings.attachments;model.parts.mechanical.visible=settings.progress>=.30||settings.attachments;}if(ambient){const intro=ambient.tick(f.delta,settings.progress);ambientWeight=intro.weight;if(intro.changed)mechanics();}effects?.step(f.delta);if(settings.rotate&&!settings.mechanics){const speed=settings.camera==='ORBIT' ? .36 : (settings.camera==='CINEMATIC'||settings.camera==='MOBILE'||settings.camera==='INTERNAL') ? .025 : 0;if(speed){offset.copy(camera.position).sub(controls.target).applyAxisAngle(axis,speed*f.delta);camera.position.copy(controls.target).add(offset);controls.update();}}}}if(worldName==="laptop"&&settings.mechanics&&settings.explorer){director.apply(settings.progress,settings.director,settings.assembly,camera.aspect);explorer?.apply(f.static?(settings.paused?1:0):f.delta);}gpu.poll();const t=performance.now();gpu.begin();try{host.render(scene,camera)}finally{gpu.end()}drawTime=performance.now()-t;if(profile&&drawTime>12)performance.measure("repair:draw."+worldName+"."+((worldName==="laptop"?settings.progress:worldProgress).toFixed(2)),{start:t,end:t+drawTime});host.reveal();host.canvas.hidden=false;options.onFrame?.(f,app);if(f.static||f.timestamp-lastHud>250){lastHud=f.timestamp;report();}}catch(e){renderError=String(e?.message||e);loop.stop();host.canvas.hidden=true;report();}}
  function applyChange(next,{deferRender=false}={}){const old=settings;settings=sanitizeSettings(next);if(old.quality!==settings.quality){quality.setManualTier(settings.quality==='AUTO'?null:settings.quality);host.applyQuality(quality.profile);gpu.reset();}if(old.variant!==settings.variant){model.setVariant(settings.variant);studio.setVariant(settings.variant);}if(old.lid!==settings.lid)model.setLidAngle(settings.lid);if(old.wireframe!==settings.wireframe)model.setWireframe(settings.wireframe);if(old.bodyColor!==settings.bodyColor||old.variant!==settings.variant){if(settings.bodyColor)model.setBodyColor?.(settings.bodyColor);else model.setVariant(settings.variant);}if(old.finish!==settings.finish||old.variant!==settings.variant)model.setFinish?.(settings.finish);if(old.exposure!==settings.exposure||old.variant!==settings.variant)studio.setExposure?.(settings.exposure);if(old.lighting!==settings.lighting||old.variant!==settings.variant)studio.setLighting?.(settings.lighting);if(old.mechanics&&!settings.mechanics){mechanics();}if(worldName!=="finale")applyComposition();if(old.pcb!==settings.pcb||old.wireframe!==settings.wireframe)explorer?.refreshMaterials();if(settings.mechanics)mechanics();if(old.camera!==settings.camera||old.composition!==settings.composition||old.mechanics!==settings.mechanics)pose();ensureInternals();sync();if(!deferRender||!loop.active)renderOnce();report();}
  function projectComponents(ids){
    if(!internals)return [];
    const box=new THREE.Box3(),point=new THREE.Vector3(),ndc=new THREE.Vector3(),ray=new THREE.Raycaster(),result=[];
    const visibleObject=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
    for(const id of ids){
      const obj=internals.parts[id];if(!obj||!obj.visible)continue;
      const target=id==='ram'?(internals.serviceParts?.['ram-1']||obj):obj,candidates=[target];
      target.traverse(o=>{if(o.isMesh&&candidates.length<7)candidates.push(o);});
      for(const candidate of candidates){
        box.setFromObject(candidate);if(box.isEmpty())continue;box.getCenter(point);ndc.copy(point).project(camera);
        if(ndc.z< -1||ndc.z>1||Math.abs(ndc.x)>.94||Math.abs(ndc.y)>.94)continue;
        ray.setFromCamera(new THREE.Vector2(ndc.x,ndc.y),camera);
        const hit=ray.intersectObjects([internals.group,model.parts.bottom,model.parts.chassis],true).find(h=>visibleObject(h.object));
        let inside=false;for(let p=hit?.object;p;p=p.parent)if(p===obj){inside=true;break;}
        if(!inside)continue;result.push({id,x:(ndc.x+1)/2,y:(1-ndc.y)/2});break;
      }
    }
    return result;
  }
  function dispose(){if(disposed)return;disposed=true;loop.dispose();registry.dispose();safeDispose(()=>controls?.dispose());safeDispose(()=>gpu?.dispose());safeDispose(()=>explorer?.dispose());safeDispose(()=>guides?.dispose());safeDispose(()=>coverShadow?.dispose());safeDispose(()=>effects?.dispose());for(const w of worlds.values())safeDispose(()=>w.dispose());worlds.clear();safeDispose(()=>internals?.dispose());safeDispose(()=>inspection?.dispose());safeDispose(()=>studio?.dispose());safeDispose(()=>model?.dispose());safeDispose(()=>host?.dispose());}
  try{
    host=new SceneHost({container,quality,transparent:site,onResize:()=>{if(controls){pose();if(settings.mechanics)mechanics();if(!loop.active)renderOnce();}},onContextLost:()=>{lost=true;loop.stop();host.canvas.hidden=true;report();},onContextRestored:()=>{onRestore({camera:settings.camera,position:camera.position.toArray(),target:controls.target.toArray()});}});
    scene=new THREE.Scene();model=timed("laptop.geometry",()=>createLaptop(THREE,site?{initialVariant:settings.variant,compactArt:true}:{}));model.group.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])m.fog=false;});assemblyRoot=new THREE.Group();assemblyRoot.name="absolute assembly root";assemblyRoot.add(model.group);scene.add(assemblyRoot);director=createDirector(THREE,camera);inspection=createInspection(model);studio=timed("studio.create",()=>createStudio(THREE,scene,host.renderer,{site}));gpu=new GpuTimer(host.renderer);
    controls=options.controlsFactory?options.controlsFactory(camera,host.canvas):{target:new THREE.Vector3(),enabled:false,update(){},addEventListener(){},dispose(){}};controls.enableDamping=false;controls.enablePan=false;controls.minDistance=.36;controls.maxDistance=20;controls.target.set(0,.8,0);controls.addEventListener('change',()=>{if(!loop.active&&visible&&!suspended&&!lost&&ready)renderOnce();});
    host.canvas.style.touchAction=site?'pan-y pinch-zoom':'none';model.setLidAngle(settings.lid);model.setVariant(settings.variant);model.setWireframe(settings.wireframe);if(settings.bodyColor)model.setBodyColor?.(settings.bodyColor);model.setFinish?.(settings.finish);studio.setVariant(settings.variant);studio.setLighting?.(settings.lighting);studio.setExposure?.(settings.exposure);host.applyQuality(quality.profile);if(site){assembly=createAssemblyController(THREE,assemblyRoot,model,null);ambient=createSiteAmbient(THREE,model,assemblyRoot,studio,{intro:options.intro!==false});ambientWeight=ambient.tick(0,settings.progress).weight;mechanics();}pose();applyComposition();
    registry.add(quality.subscribe(()=>{host.applyQuality(quality.profile);gpu.reset();internals?.setQuality?.(quality.tier);for(const w of worlds.values())w.setQuality?.(quality.tier);}));registry.add(loop.onFrame(frame));registry.addListener(document,'visibilitychange',()=>{sync();if(!document.hidden)renderOnce();});
    worldObserver=new IntersectionObserver(entries=>{const entry=entries.find(e=>e.target===host.container);if(!entry)return;visible=entry.isIntersecting;sync();if(visible)renderOnce();});worldObserver.observe(container);registry.addObserver(worldObserver);const pointer=e=>{const r=host.canvas.getBoundingClientRect();worldPointer={pointerX:(e.clientX-r.left)/r.width*2-1,pointerY:(e.clientY-r.top)/r.height*2-1,pointerActive:true};};
    registry.addListener(host.canvas,"pointermove",e=>{if(["router","workbench","coverage"].includes(worldName)&&e.pointerType==="mouse")pointer(e);});
    registry.addListener(host.canvas,"pointerleave",e=>{if(e.pointerType==="mouse")worldPointer={pointerX:0,pointerY:0,pointerActive:false};});
    // A deliberate tap is decorative only. Never prevent default, capture the
    // pointer or react to a moving touch; pan-y/pinch-zoom remains native.
    registry.addListener(host.canvas,"pointerdown",e=>{if(["router","workbench","coverage"].includes(worldName)&&e.pointerType==="touch")touchStart={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};});
    registry.addListener(host.canvas,"pointercancel",()=>{touchStart=null;});
    registry.addListener(host.canvas,"pointerup",e=>{if(touchStart?.id===e.pointerId&&Math.hypot(e.clientX-touchStart.x,e.clientY-touchStart.y)<10&&performance.now()-touchStart.t<400){pointer(e);tapUntil=loop.elapsed+1.4;}touchStart=null;});
    app={getState,applyChange,dispose,model,scene,host,camera,loop,controls,renderOnce,prepareWorld,showWorld,setWorldProgress,getInternals:()=>internals,getEffects:()=>effects,getAssembly:()=>assembly,setSuspended(v){suspended=v;sync();if(!v)renderOnce();},resetMetrics(){gpu.reset();},async prepare(){if(disposed)return false;timed("studio.environment",()=>studio.warmEnvironment());await (globalThis.scheduler?.yield?globalThis.scheduler.yield():new Promise(r=>setTimeout(r,0)));if(disposed)return false;if(host.renderer.compileAsync){const start=performance.now();await host.renderer.compileAsync(scene,camera);if(profile)performance.measure("repair:initial.compile",{start,end:performance.now()});}if(disposed)return false;ready=true;sync();timed("initial.render",renderOnce);report();return !renderError;},warmEnvironment(){const result=studio.warmEnvironment();if(result)renderOnce();return result;},warmInternals(){return ensureInternals(true);},projectComponents(ids){return projectComponents(ids);}};if(!site){ready=true;sync();renderOnce();}ensureInternals();return app;
  }catch(e){dispose();throw e;}
}
