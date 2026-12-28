import {canvasMap} from './laptop-shapes.js';
// An original studio light tent. Light cards only appear in the single PMREM,
// never as glowing geometry beside the product. No HDRI asset or CDN.
const looks={
 graphite:{back:'#121922',floor:'#1a2025',key:'#fff5e8',fill:'#b9d8f1',rim:'#c6d9ee',power:1.04},
 titanium:{back:'#1e2931',floor:'#333b3d',key:'#fff7ed',fill:'#d9e8ef',rim:'#e7f7ff',power:1.1},
 midnight:{back:'#0c1527',floor:'#121d29',key:'#e3ecff',fill:'#8fb1ff',rim:'#46acff',power:1.08},
 'titanium-midnight':{back:'#14212c',floor:'#28343f',key:'#f7f5ed',fill:'#c0d8f6',rim:'#83baff',power:1.08}
};
function lightTent(T,renderer,size=128) {
 const room=new T.Scene();room.background=new T.Color().setRGB(.12,.15,.19);
 const panels=[];function card(x,y,z,w,h,color,intensity){const material=new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity),side:T.DoubleSide});
  const light=new T.Mesh(new T.PlaneGeometry(w,h),material);light.position.set(x,y,z);light.lookAt(0,0,0);room.add(light);panels.push(light);}
 card(-3,4,2,4,3.8,'#faf3e9',5.4);card(3.2,2,-1.7,1.3,4,'#c7e9ff',6.3);card(1,3.5,4,3.6,.65,'#d7eaff',4.4);card(-1,1,-4,3.8,1,'#e1e8f4',3.4);card(1.7,-3.6,1.4,4.0,2.4,'#cbdcf1',3.1);
 const p=new T.PMREMGenerator(renderer);let target;
 try{target=p.fromScene(room,.05,.1,15,{size});}finally{p.dispose();for(const mesh of panels){mesh.geometry.dispose();mesh.material.dispose();}}return target;
}
export function createStudio(T,scene,renderer,{site=false}={}) {
 const group=new T.Group();group.name='studio / lighting';scene.add(group);const original={bg:scene.background,fog:scene.fog,env:scene.environment,envI:scene.environmentIntensity,tone:renderer.toneMapping,exposure:renderer.toneMappingExposure};
 let env=site?null:lightTent(T,renderer);scene.environment=env?.texture??null;scene.environmentIntensity=1;
 const hemi=new T.HemisphereLight('#d5e5f7','#272b36',1.25);group.add(hemi);
 const light=(x,y,z)=>{const a=new T.DirectionalLight();a.position.set(x,y,z);group.add(a);return a;};const key=light(-3.3,5,4),fill=light(3.1,2.1,1),rim=light(2.4,3.1,-3.3),bounce=light(-1.7,-3.7,2.4);
 const ground=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshStandardMaterial({color:'#22272f',roughness:.95,metalness:.015}));ground.name='studio floor';ground.rotation.x=-Math.PI/2;ground.position.y=-.008;group.add(ground);
 const shadow=canvasMap(T,128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);g.addColorStop(0,'rgba(0,0,0,.92)');g.addColorStop(.58,'rgba(0,0,0,.76)');g.addColorStop(.84,'rgba(0,0,0,.26)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});
 const contact=new T.Mesh(new T.PlaneGeometry(4.23,2.96),new T.MeshBasicMaterial({map:shadow,transparent:true,opacity:.76,depthWrite:false,toneMapped:false}));contact.name='contact penumbra';contact.rotation.x=-Math.PI/2;contact.position.y=-.006;group.add(contact);
 let variant='graphite',power=1,exposure=1,ambientWeight=0,freed=false;
 const update=()=>{const v=looks[variant];key.color.set(v.key);fill.color.set(v.fill);rim.color.set(v.rim);bounce.color.set('#ccdaf0');bounce.intensity=1.55*power;key.intensity=1.68*power;fill.intensity=.72*power;rim.intensity=2.4*power;hemi.intensity=.9*power;scene.environmentIntensity=.77*power;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=v.power*exposure*(1-.30*ambientWeight);};
 function setVariant(id){variant=Object.hasOwn(looks,id)?id:'graphite';const v=looks[variant];scene.background=site?null:new T.Color(v.back);scene.fog=site?null:new T.FogExp2(v.back,.082);ground.material.color.set(v.floor);update();}
 function setExposure(v){exposure=Math.max(.35,Math.min(2.5,+v||1));update();}
 function setLighting(v){power=Math.max(.25,Math.min(3,+v||1));update();}
 function setAssemblyProgress(progress){const t=Math.max(0,Math.min(1,(progress-.095)/.045)),v=1-t*t*(3-2*t);contact.visible=v>0;ground.visible=!site&&v>0;const transparent=v<1;if(ground.material.transparent!==transparent){ground.material.transparent=transparent;ground.material.needsUpdate=true;}ground.material.opacity=v;contact.material.opacity=.76*v;}
 function dispose(){if(freed)return;freed=true;group.removeFromParent();scene.environment=original.env;scene.environmentIntensity=original.envI;scene.background=original.bg;scene.fog=original.fog;renderer.toneMapping=original.tone;renderer.toneMappingExposure=original.exposure;env?.dispose();shadow.dispose();for(const o of [ground,contact]){o.geometry.dispose();o.material.dispose();}for(const o of [key,fill,rim,bounce,hemi])o.dispose();}
 function warmEnvironment(){if(freed||env)return false;env=lightTent(T,renderer,site?64:128);scene.environment=env.texture;update();return true;}
 function setAmbientWeight(v){if(v===ambientWeight)return;ambientWeight=v;update();}
 setVariant(variant);return {group,setVariant,setLighting,setExposure,setFloorVisible(v){setAssemblyProgress(0);contact.visible=!!v;ground.visible=!site&&!!v},setAssemblyProgress,setAmbientWeight,warmEnvironment,dispose};
}
