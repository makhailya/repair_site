/** Original procedural detail over the existing static foil wallpaper; no video or texture upload per frame. */
import {interval} from '../mechanics/assembly-timeline.js';
export function createSiteAmbient(T,model,root,studio,{intro=true}={}){
 const screen=model.parts.display.children.find(o=>o.name==='16:9 calibrated display')?.material;
 const legends=model.parts.keyboard.children.find(o=>o.name==='laser-etched bilingual key legends')?.material;
 const phase={value:0},strength={value:1},keyReveal={value:intro?0:1},axis=new T.Vector3(0,1,0),q=new T.Quaternion();
 let elapsed=intro?0:2.6,first=intro,previousWeight=0;
 if(screen){
  screen.onBeforeCompile=shader=>{
   shader.uniforms.uFoilPhase=phase;shader.uniforms.uFoilStrength=strength;
   shader.fragmentShader='uniform float uFoilPhase; uniform float uFoilStrength;\n'+shader.fragmentShader;
   const wave='clamp(vMapUv + vec2(.007*sin(vMapUv.y*7.0+uFoilPhase*.30), .013*sin(vMapUv.x*5.0+uFoilPhase*.42))*uFoilStrength, vec2(.004), vec2(.996))';
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replaceAll('vMapUv',wave)+'\ndiffuseColor.rgb *= 1.0 + .035*sin(uFoilPhase*.7 + vMapUv.x*5.0)*uFoilStrength;');
  };screen.customProgramCacheKey=()=> 'tech-precision-site-foil-v1';screen.needsUpdate=true;
 }
 if(legends){legends.onBeforeCompile=shader=>{shader.uniforms.uKeyReveal=keyReveal;shader.fragmentShader='uniform float uKeyReveal;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',T.ShaderChunk.map_fragment+'\ndiffuseColor.a *= mix(.22, 1.0, smoothstep(0.0, .17, uKeyReveal + vMapUv.y - 1.0));');};legends.customProgramCacheKey=()=> 'tech-precision-site-key-rows-v1';legends.needsUpdate=true;}
 function tick(dt,progress){if(dt>0){elapsed=Math.min(2.6,elapsed+dt);phase.value+=dt; }if(progress>.035)first=false;keyReveal.value=first?1.18*interval(elapsed,.26,2.1):1.18;strength.value=progress<.13?1-interval(progress,.10,.138):0;const weight=first?(1-interval(elapsed,0,2.6))*(1-interval(progress,0,.035)):0;const changed=weight!==previousWeight;previousWeight=weight;return {weight,changed};}
 function apply(progress,lid,weight){
  const close=interval(progress,.102,.164),screenPower=1-.99*interval(progress,.10,.138);
  if(weight>0){root.quaternion.multiply(q.setFromAxisAngle(axis,-.12*weight));model.setLidAngle(Math.max(0,lid*(1-close)-24*weight));}
  if(screen)screen.color.setScalar(screenPower*(1-.76*weight));
  if(legends)legends.opacity=.88*(1-.65*interval(progress,.10,.145))*(1-.45*weight);
  studio.setAmbientWeight?.(weight);
 }
 return {tick,apply,getState:()=>({introElapsed:elapsed,phase:phase.value,weight:previousWeight,active:first&&elapsed<2.6})};
}
