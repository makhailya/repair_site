/** Independent Tech Precision render budget; no user-agent matching. */
export const THREE_VERSION = '0.188.0';
export const TIERS = ['ULTRA','HIGH','MEDIUM','LOW','STATIC'];
export const AUTO_TIERS = TIERS.slice(0,4);
export const DEFAULT_TIER = 'HIGH';
export const PROFILES = Object.freeze({
  ULTRA: {name:'ULTRA',dprCap:2,maxPixels:4200000,shadows:{enabled:true,type:'PCF',mapSize:2048}},
  HIGH: {name:'HIGH',dprCap:1.75,maxPixels:3200000,shadows:{enabled:true,type:'PCF',mapSize:1024}},
  MEDIUM: {name:'MEDIUM',dprCap:1.5,maxPixels:2200000,shadows:{enabled:true,type:'PCF',mapSize:1024}},
  LOW: {name:'LOW',dprCap:1.25,maxPixels:1400000,shadows:{enabled:true,type:'BASIC',mapSize:512}},
  STATIC: {name:'STATIC',dprCap:0,maxPixels:0,shadows:{enabled:false,type:'NONE',mapSize:0}},
});
export const QUALITY = Object.freeze({warmupFrames:90,windowFrames:60,badWindowsToDowngrade:2,slowFrameMs:30,cooldownMs:12000});
export const isValidTier = tier => typeof tier==='string' && Object.hasOwn(PROFILES,tier);
export const isRenderTier = tier => isValidTier(tier)&&tier!=='STATIC';
export const CAMERA_MODES = ['CINEMATIC','FRONT','REAR','SIDE','TOP','BOTTOM','ORBIT','MACRO','PORTS','EXPLODED','MOBILE','INTERNAL','MOTHERBOARD','CPU','RAM','SSD','WIFI','BATTERY','COOLING','FAN','HEATPIPE','PCB_MACRO'];
export const VARIANT_IDS = ['graphite','titanium','midnight','titanium-midnight'];
export const COMPOSITIONS=['ASSEMBLED','OPEN','INTERNAL','MOTHERBOARD','COOLING','XRAY'];
export const INTERNAL_PART_IDS=['motherboard','cpu','ram','ssd','wifi','battery','cooling','fan','heatpipe','speakers','cables','ports','fasteners'];
export const INTERNAL_CAMERAS=CAMERA_MODES.slice(CAMERA_MODES.indexOf('INTERNAL'));
export const FAN_PRESETS={OFF:0,IDLE:.22,NORMAL:.55,MAX:1,MANUAL:null};
export const PART_IDS = ['chassis','bottom','keyboard','trackpad','display','hinges','ports','feet','screws','vents','mechanical'];
export const defaults = Object.freeze({quality:'AUTO',camera:'CINEMATIC',variant:'titanium',lid:108,exposure:1.05,lighting:1,finish:.42,bodyColor:'',wireframe:false,rotate:true,paused:false,clean:false,hiddenParts:[],composition:'ASSEMBLED',showInternals:true,pcb:'graphite',isolate:'NONE',flow:false,flowIntensity:.65,flowSpeed:1,flowColor:'#63c9ff',flowDensity:.7,flowPulses:true,flowZones:true,flowIndicators:true,thermal:false,airflow:false,fan:'OFF',fanSpeed:.55,attachments:false,hiddenInternal:[],progress:0,mechanics:false,assembly:"stack",director:"product",playback:0,cycle:false,speed:1,explorer:false,selected:"NONE",guides:false});
export function sanitizeSettings(input={}) {
  const choose=(v,list,fallback)=>list.includes(v)?v:fallback;
  const num=(v,min,max,fallback)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback;
  const bool=(v,fallback)=>typeof v==='boolean'?v:fallback;
  const hex=(v,f)=>typeof v==='string'&&/^#[a-fA-F0-9]{6}$/.test(v)?v:f;
  const list=(v,ids)=>Array.isArray(v)?[...new Set(v.filter(x=>ids.includes(x)))]:[];
  return {quality:choose(input.quality,['AUTO',...TIERS],defaults.quality),camera:choose(input.camera,CAMERA_MODES,defaults.camera),variant:choose(input.variant,VARIANT_IDS,defaults.variant),lid:num(input.lid,0,135,defaults.lid),exposure:num(input.exposure,.4,2.2,defaults.exposure),lighting:num(input.lighting,.25,2,defaults.lighting),finish:num(input.finish,.12,.85,defaults.finish),bodyColor:typeof input.bodyColor==='string'&&/^#[a-fA-F0-9]{6}$/.test(input.bodyColor)?input.bodyColor:'',wireframe:bool(input.wireframe,defaults.wireframe),rotate:bool(input.rotate,defaults.rotate),paused:bool(input.paused,defaults.paused),clean:bool(input.clean,defaults.clean),hiddenParts:list(input.hiddenParts,PART_IDS),composition:choose(input.composition,COMPOSITIONS,defaults.composition),showInternals:bool(input.showInternals,true),pcb:choose(input.pcb,['graphite','deepblue'],defaults.pcb),isolate:choose(input.isolate,['NONE',...INTERNAL_PART_IDS],defaults.isolate),flow:bool(input.flow,false),flowIntensity:num(input.flowIntensity,0,1.5,defaults.flowIntensity),flowSpeed:num(input.flowSpeed,.1,3,defaults.flowSpeed),flowColor:hex(input.flowColor,defaults.flowColor),flowDensity:num(input.flowDensity,.1,1,defaults.flowDensity),flowPulses:bool(input.flowPulses,true),flowZones:bool(input.flowZones,true),flowIndicators:bool(input.flowIndicators,true),thermal:bool(input.thermal,false),airflow:bool(input.airflow,false),fan:choose(input.fan,Object.keys(FAN_PRESETS),defaults.fan),fanSpeed:num(input.fanSpeed,0,1,defaults.fanSpeed),attachments:bool(input.attachments,false),hiddenInternal:list(input.hiddenInternal,INTERNAL_PART_IDS),progress:input.mechanics===true?num(input.progress,0,1,0):0,mechanics:bool(input.mechanics,false),assembly:choose(input.assembly,["stack","orbital","diagonal"],"stack"),director:choose(input.director,["product","engineering","hybrid"],"product"),playback:num(input.playback,-1,1,0),cycle:bool(input.cycle,false),speed:num(input.speed,.25,4,1),explorer:bool(input.explorer,false),selected:choose(input.selected,["NONE","motherboard","cpu","ram","ssd","wifi","battery","fan","cooling","heatpipe"],"NONE"),guides:bool(input.guides,false)};
}
