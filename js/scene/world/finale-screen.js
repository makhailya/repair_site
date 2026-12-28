import {canvasMap} from './laptop-shapes.js';
// Reuse the calibrated display surface. Restore its exact original material when leaving Finale.
export function createFinaleScreen(T,model){
 const screen=model.parts.display.getObjectByName('16:9 calibrated display'),orig=screen.material;
 const maps=new Map(),layers=new Map();let active='';
 function prepare(v){if(layers.has(v))return layers.get(v);
 const map=canvasMap(T,768,448,(c,w,h)=>{const bg=c.createRadialGradient(w*.52,h*.46,0,w*.5,h*.5,w*.66);bg.addColorStop(0,'#1c344b');bg.addColorStop(1,'#060c17');c.fillStyle=bg;c.fillRect(0,0,w,h);c.lineJoin='round';c.lineCap='round';
 if(v==='ready'){c.textAlign='center';c.font='500 62px sans-serif';c.fillStyle='#e2f4ff';c.fillText('MAKHAILYA',w/2,224);c.fillStyle='#65bfcf';c.beginPath();c.arc(310,267,3.2,0,Math.PI*2);c.fill();c.fillStyle='#a1c9da';c.font='16px monospace';c.fillText('SYSTEM READY',394,273);}
 else{for(let i=0;i<6;i++){const x=255+i*6,y=293-i*4;c.strokeStyle=i===3?'#e1faff':i%2?'#79c8df':'#4388a7';c.lineWidth=i===3?5:2.5;c.beginPath();c.moveTo(106+i*12,320+i*8);c.lineTo(x-48,320+i*8);c.lineTo(x,y);c.lineTo(x,145+i*3);c.lineTo(379+i*2,242-i*3);c.lineTo(490+i*5,145+i*3);c.lineTo(490+i*5,y);c.lineTo(545+i*5,320+i*4);c.lineTo(670-i*7,320+i*4);c.stroke();for(const [a,b] of [[106+i*12,320+i*8],[670-i*7,320+i*4]]){c.beginPath();c.arc(a,b,3,0,Math.PI*2);c.fillStyle=c.strokeStyle;c.fill();}}}
 });const u={value:0},tm={value:0};const material=new T.MeshBasicMaterial({map,toneMapped:false});material.onBeforeCompile=s=>{s.uniforms.uFinalReveal=u;s.uniforms.uFinalTime=tm;s.fragmentShader='uniform float uFinalReveal;uniform float uFinalTime;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float x=vMapUv.x; float lit=1.-smoothstep(uFinalReveal-.12,uFinalReveal+.06,x); float sweep=exp(-38.*abs(x-fract(uFinalTime*.13)));diffuseColor.rgb*=.006+lit*(.88+.12*sweep);`);};const layer={material,u,tm};layers.set(v,layer);maps.set(v,map);return layer;}
 const color=orig.color.clone();let entered=false;
 function reset(){if(!entered)return;screen.material=orig;orig.color.copy(color);entered=false;active='';}
 return {apply(p,t=0,v='signature'){if(!entered){color.copy(orig.color);entered=true;}active=v;const k=T.MathUtils.smoothstep(p,.82,.98);if(v==='working'){screen.material=orig;orig.color.setScalar(.006+.994*k);}else{const l=prepare(v==='ready'?'ready':'signature');screen.material=l.material;l.u.value=k*1.28-.12;l.tm.value=t;}},reset,getState:()=>({variant:active}),dispose(){reset();for(const l of layers.values())l.material.dispose();for(const m of maps.values())m.dispose();}};
}
