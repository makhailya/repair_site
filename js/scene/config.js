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
export const CAMERA_MODES = ['CINEMATIC','FRONT','REAR','SIDE','TOP','BOTTOM','ORBIT','MACRO','PORTS','EXPLODED','MOBILE'];
export const VARIANT_IDS = ['graphite','titanium','midnight'];
export const PART_IDS = ['chassis','bottom','keyboard','trackpad','display','hinges','ports','feet','screws','vents'];
export const defaults = Object.freeze({quality:'AUTO',camera:'CINEMATIC',variant:'graphite',lid:108,exposure:1.05,lighting:1,finish:.42,bodyColor:'',wireframe:false,rotate:true,paused:false,clean:false,hiddenParts:[],progress:0});
export function sanitizeSettings(input={}) {
  const choose=(v,list,fallback)=>list.includes(v)?v:fallback;
  const num=(v,min,max,fallback)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback;
  const bool=(v,fallback)=>typeof v==='boolean'?v:fallback;
  return {quality:choose(input.quality,['AUTO',...TIERS],defaults.quality),camera:choose(input.camera,CAMERA_MODES,defaults.camera),variant:choose(input.variant,VARIANT_IDS,defaults.variant),lid:num(input.lid,0,135,defaults.lid),exposure:num(input.exposure,.4,2.2,defaults.exposure),lighting:num(input.lighting,.25,2,defaults.lighting),finish:num(input.finish,.12,.85,defaults.finish),bodyColor:typeof input.bodyColor==='string'&&/^#[a-fA-F0-9]{6}$/.test(input.bodyColor)?input.bodyColor:'',wireframe:bool(input.wireframe,defaults.wireframe),rotate:bool(input.rotate,defaults.rotate),paused:bool(input.paused,defaults.paused),clean:bool(input.clean,defaults.clean),hiddenParts:Array.isArray(input.hiddenParts)?[...new Set(input.hiddenParts.filter(x=>PART_IDS.includes(x)))]:[],progress:0};
}
