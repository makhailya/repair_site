/** Composition gates and reversible exterior material treatment (no disassembly timeline). */
const boardParts=new Set(['motherboard','cpu','ram','ssd','wifi','ports','fasteners']);
const coolingParts=new Set(['cooling','fan','heatpipe']);
export const needsInternals=s=>s.mechanics||s.showInternals&&(s.composition!=='ASSEMBLED'||s.isolate!=='NONE');
export const coverIsRemoved=s=>['OPEN','INTERNAL','MOTHERBOARD','COOLING'].includes(s.composition)||s.isolate!=='NONE';
export const onlyInternal=s=>['INTERNAL','MOTHERBOARD','COOLING'].includes(s.composition)||s.isolate!=='NONE';
export function partAllowed(s,id){if(!needsInternals(s)||s.hiddenInternal.includes(id))return false;if(s.isolate!=='NONE')return id===s.isolate||(s.isolate==='cooling'&&coolingParts.has(id));if(s.composition==='MOTHERBOARD')return boardParts.has(id);if(s.composition==='COOLING')return coolingParts.has(id);return true;}
export function createInspection(model){
  const mats=new Map(),orders=new Map();let xray=false;
  model.group.traverse(o=>{if(o.isMesh){orders.set(o,o.renderOrder);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])mats.set(m,{transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite});}});
  function transparent(v){if(v===xray)return;xray=v;for(const [m,old] of mats){m.transparent=v?true:old.transparent;m.opacity=v?old.opacity*.14:old.opacity;m.depthWrite=v?false:old.depthWrite;m.needsUpdate=true;}for(const [o,n] of orders)o.renderOrder=v?2:n;}
  function apply(s,internal){if(s.mechanics)s={...s,composition:"ASSEMBLED",isolate:"NONE",hiddenParts:[],hiddenInternal:[],showInternals:true};const removed=coverIsRemoved(s),only=onlyInternal(s);model.group.visible=!only||s.attachments;transparent(s.composition==='XRAY'&&!only);
    for(const [id,p] of Object.entries(model.parts))p.visible=!only&&!s.hiddenParts.includes(id);
    for(const id of ['bottom','feet','screws'])model.parts[id].visible=!removed&&!s.hiddenParts.includes(id)&&!(s.composition==='XRAY'&&id!=='bottom');
    for(const o of model.parts.vents.children)if(o.name.includes('underside'))o.visible=!removed&&s.composition!=='XRAY';
    model.parts.mechanical.visible=(!only&&removed||s.attachments)&&!s.hiddenParts.includes('mechanical');
    for(const o of model.parts.mechanical.children)o.visible=o===model.attachmentMarkers?s.attachments:!only;
    if(internal){internal.group.visible=needsInternals(s);for(const [id,p] of Object.entries(internal.parts))p.visible=partAllowed(s,id);}
  }
  return {apply,dispose(){transparent(false);}};
}
