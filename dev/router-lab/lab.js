import {createApp} from '../../js/scene/app.js';
const $=id=>document.getElementById(id),form=$('settings'),field=form.elements,viewport=$('view'),params=new URLSearchParams(location.search);
for(const el of form.elements)if(el.name&&params.has(el.name)){const value=params.get(el.name);if(el.tagName!=='SELECT'||[...el.options].some(o=>o.value===value))el.value=value;}
if(field.world.value==='router'&&!params.has('variant'))field.variant.value='titanium';
if(!params.has('screen'))field.screen.value='signature';if(!params.has('wifi'))field.wifi.value='hybrid';if(!params.has('preset'))field.preset.value='hybrid';
let app=null,playing=0,progress=Number(field.progress.value),generation=0,unsub=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),allowed=()=>!reduced.matches&&!navigator.connection?.saveData&&params.get('static')!=='1';
function opts(){return {variant:field.world.value==='workbench'?field.benchstyle.value:field.variant.value,screen:field.screen.value,preset:field.preset.value,wifi:field.wifi.value,placement:field.placement.value,mobile:innerWidth<720||field.view.value==='mobile',view:field.world.value==='coverage'?'coverage':field.view.value};}
function update(p){progress=Math.max(0,Math.min(1,p));field.progress.value=progress;$('value').value=Math.round(progress*100)+'%';app?.setWorldProgress(progress,opts());}
async function rebuild(){
 const token=++generation;unsub?.();app?.dispose();app=null;viewport.classList.remove('ready');$('poster').src='../../assets/images/cinematic/'+({router:'router',diagnostics:'diagnostics',coverage:'coverage',workbench:'workbench',finale:'finale'}[field.world.value]||'router')+'.webp';
 if(!allowed()){$('status').value='Статический режим';return;}
 try{
  app=createApp(viewport,{quality:params.get('quality')||'AUTO',mechanics:true,pcb:'deepblue',variant:'titanium-midnight',rotate:false},s=>{$('status').value=s.status==='error'?s.error:('GPU '+(s.gpu?.p95??'—')+' · '+(s.info?.render.calls??0)+' draws');},()=>rebuild(),{site:true,intro:false});
  await app.prepare();if(token!==generation)return;
  const name=field.world.value;await app.prepareWorld(name,opts());if(token!==generation)return;
  app.showWorld(name,viewport,progress,opts());viewport.classList.add('ready');
  unsub=app.loop.onFrame(f=>{if(playing&&f.delta){update(progress+playing*f.delta/12);if(progress===0||progress===1)playing=0;}});
 }catch(e){$('status').value=String(e);app?.dispose();app=null;}
}
form.addEventListener('change',e=>{if(e.target===field.progress)update(Number(field.progress.value));else if(e.target===field.view||e.target===field.placement||e.target===field.benchstyle||e.target===field.screen)update(progress);else rebuild();});
field.progress.addEventListener('input',()=>{playing=0;update(Number(field.progress.value));});
$('play').onclick=()=>{if(app)app.applyChange({...app.getState().settings,paused:false});playing=1;if(progress===1)update(0);};$('reverse').onclick=()=>{if(app)app.applyChange({...app.getState().settings,paused:false});playing=-1;if(progress===0)update(1);};$('pause').onclick=()=>{playing=0;if(app)app.applyChange({...app.getState().settings,paused:true});};
addEventListener('resize',()=>update(progress));addEventListener('pagehide',e=>{if(e.persisted)app?.setSuspended(true);else app?.dispose();});addEventListener('pageshow',e=>{if(e.persisted)app?.setSuspended(false);});reduced.addEventListener('change',rebuild);
window.__routerLab={getApp:()=>app,getState:()=>app?.getState(),setProgress:update};rebuild();
