import {slab,capPlane,canvasMap,displayArt,disposeTree} from './laptop-shapes.js';
import {keyboard} from './laptop-keys.js';
import {sideWalls} from './laptop-ports.js';
import {SERVICE_SCREWS} from './mechanical-spec.js';

export const VARIANTS=Object.freeze({
 graphite:{name:'Obsidian Graphite',body:'#414954',pad:'#454f5b',trim:'#75818d',key:'#171c23',insert:'#455262'},
 titanium:{name:'Titanium Precision',body:'#929da6',pad:'#919ca2',trim:'#becbd1',key:'#252b31',insert:'#485361'},
 midnight:{name:'Midnight Circuit',body:'#1e3047',pad:'#263851',trim:'#4a657c',key:'#101b2c',insert:'#254366'},
 'titanium-midnight':{name:'Titanium Midnight',body:'#89949f',pad:'#576d82',trim:'#b1c8da',key:'#111a29',insert:'#254366'}
});
export function createLaptop(T,{initialVariant="graphite",compactArt=false}={}) {
 const group=new T.Group();group.name='Tech Precision / serviceable notebook';
 const parts={};const register=(key,parent=group)=>{const g=new T.Group();g.name=key;g.userData.component=key;parts[key]=g;parent.add(g);return g;};
 const chassis=register('chassis'),bottom=register('bottom'),keys=register('keyboard'),pad=register('trackpad'),hinges=register('hinges'),ports=register('ports'),feet=register('feet'),screws=register('screws'),vents=register('vents');
 const mechanical=register('mechanical');mechanical.visible=false;
 const display=register('display');display.name='display / hinge-axis pivot';display.position.set(0,.218,-.993);display.userData.disassemblyAxis=[0,1,0];
 const m=(color,metalness=0,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const mats={shell:m('#414954',.85,.3),trim:m('#75818d',.94,.26),pad:m('#454f5b',.42,.37),key:new T.MeshPhysicalMaterial({color:'#171c23',metalness:0,roughness:.71,specularIntensity:.21}),rubber:m('#171a1f',.02,.82),socketMetal:m('#434b55',.78,.44),void:m('#06080b',.03,.86),gold:m('#bd9654',.83,.34),portInsert:m('#455262',.08,.56),glass:m('#080e17',.38,.16),lens:m('#1b3c58',.71,.14),led:new T.MeshBasicMaterial({color:0x9fe0eb,toneMapped:false})};mats.socketMetal.side=T.DoubleSide;
 mats.bottom=m('#414954',.43,.57);

 const rough=canvasMap(T,256,256,(c,w,h)=>{const im=c.createImageData(w,h);let s=9043;const rand=()=>{s=(Math.imul(s,1664525)+1013904223)|0;return(s>>>0)/4294967296};for(let y=0;y<h;y++){const band=198+27*rand();for(let x=0;x<w;x++){const i=4*(y*w+x);im.data[i]=im.data[i+1]=im.data[i+2]=band+rand()*16;im.data[i+3]=255;}}c.putImageData(im,0,0);},false);
 mats.shell.roughnessMap=rough;mats.shell.roughness=.43;
 const set=(p,g,m,x,y,z,name)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.name=name;p.add(o);return o;};
 const block=(p,w,d,h,r,x,y,z,mat,name,bev=.004)=>set(p,slab(T,w,d,h,r,bev),mat,x,y,z,name);
 const inst=(p,geo,mat,transforms,name)=>{const a=new T.InstancedMesh(geo,mat,transforms.length),o=new T.Object3D();transforms.forEach(([x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0],i)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);o.updateMatrix();a.setMatrixAt(i,o.matrix)});a.name=name;p.add(a);return a;};
 const w=3.2,d=2.12,h=.112,cy=.108,r=.084,b=.011;
 set(chassis,slab(T,w,d,h,r,b,9,true,true),mats.shell,0,cy,0,'C-cover / milled aluminium');sideWalls(T,ports,mats,w,d,cy,h,r,b);
 block(bottom,3.187,2.105,.007,.084,0,.048,0,mats.void,'service seam / D-cover',.001);
 block(bottom,3.179,2.098,.023,.082,0,.034,0,mats.bottom,'removable bottom cover',.007);
 bottom.userData.disassemblyAxis=[0,-1,0];screws.userData.disassemblyAxis=[0,-1,0];
 block(keys,2.715,1.015,.009,.049,0,.165,-.235,mats.void,'keyboard pocket / recessed perimeter',.003);
 const keyInfo=keyboard(T,keys,mats);
 block(pad,1.12,.572,.0012,.045,0,.16468,.655,mats.void,'trackpad precision gap',.001);
 block(pad,1.111,.563,.0012,.041,0,.16512,.655,mats.pad,'etched glass trackpad',.00045);
 // The deck has no fake branding. A narrow central shadow hints at the opening lip.
 const lip=set(chassis,slab(T,.57,.0025,.012,.001,.001,4),mats.rubber,0,.142,1.06055,'fingertip lip / front centre');
 const gSlots=[];for(let side of [-1,1])for(let i=0;i<5;i++)for(let j=0;j<39;j++)gSlots.push([side*(1.412+i*.018),.16435,-.67+j*.023]);
 inst(vents,new T.CylinderGeometry(.0048,.0048,.0012,5),mats.void,gSlots,'speaker microperforations L/R');
 const under=[];for(let x=-.99;x<=1;x+=.049)for(const z of [-.59,-.34])under.push([x,.0222,z,1,1,1]);inst(vents,slab(T,.021,.185,.002,.009,.0004,3),mats.void,under,'recessed intake louvres / underside');
 const rearSlots=[];for(let x=-1.24;x<1.24;x+=.044)rearSlots.push([x,.107,-1.0606]);inst(vents,new T.BoxGeometry(.02,.038,.0014),mats.void,rearSlots,'rear exhaust apertures');
 const footPositions=[[-1.28,-.85],[1.28,-.85],[-1.28,.85],[1.28,.85]];inst(feet,slab(T,.27,.11,.022,.052,.006,5),mats.rubber,footPositions.map(([x,z])=>[x,.011,z]),'rubber isolators');
 // Fine laser mark on the service cover, never on the display cover. A tool
 // glyph and disassembly direction are legible at inspection scale, not a logo.
 const stamp=canvasMap(T,448,128,(c)=>{c.strokeStyle='#9aa5ae';c.fillStyle='#959faa';c.lineWidth=3;c.strokeRect(7,22,44,44);c.beginPath();c.moveTo(16,54);c.lineTo(41,32);c.moveTo(34,31);c.lineTo(43,30);c.lineTo(42,40);c.stroke();c.font='500 23px monospace';c.fillText('SERVICE PANEL   /   01',67,47);c.font='15px monospace';c.fillText('OPEN  ·  8 CAPTIVE FASTENERS',68,75);});
 const tag=set(bottom,new T.PlaneGeometry(.61,.174),new T.MeshBasicMaterial({map:stamp,transparent:true,opacity:.58,depthWrite:false,toneMapped:false}),0,.0218,.335,'underside laser etch / service reference');tag.rotation.x=Math.PI/2;
 const fix=SERVICE_SCREWS.map(({position:[x,y,z]})=>[x,z]);
 screws.userData.attachments=SERVICE_SCREWS;
 // Thin underside ceiling and mounting bosses; hidden with the closed cover.
 block(mechanical,3.126,2.046,.009,.071,0,.155,0,mats.shell,'inner deck ceiling / wall thickness',.002);
 inst(mechanical,new T.CylinderGeometry(.025,.034,.087,12),mats.socketMetal,fix.map(([x,z])=>[x,.1055,z]),'D-cover screw bosses');
 inst(mechanical,new T.CylinderGeometry(.012,.012,.003,12),mats.void,fix.map(([x,z])=>[x,.0605,z]),'threaded seat openings');
 const markers=inst(mechanical,new T.TorusGeometry(.045,.004,6,16),new T.MeshBasicMaterial({color:'#53cfff',depthTest:false}),fix.map(([x,z])=>[x,.055,z,1,1,1,Math.PI/2]),'attachment markers');markers.visible=false;markers.renderOrder=5;
 inst(screws,new T.CylinderGeometry(.025,.025,.004,16),mats.socketMetal,fix.map(([x,z])=>[x,.0215,z]),'captive steel service screws');
 const cuts=[];for(const [x,z] of fix)for(const angle of [0,Math.PI/2])cuts.push([x,.0192,z,1,1,1,0,angle]);inst(screws,new T.BoxGeometry(.026,.001,.005),mats.void,cuts,'driver recesses / cruciform');
 for(const x of [-1.12,1.12]){const hinge=set(hinges,new T.CylinderGeometry(.047,.047,.438,28),mats.shell,x,.212,-.987,'hinge knuckle');hinge.rotation.z=Math.PI/2;
  for(const s of [-1,1]){const cap=set(hinges,new T.CylinderGeometry(.0472,.0472,.011,24),mats.rubber,x+s*.146,.212,-.987,'hinge isolation ring');cap.rotation.z=Math.PI/2;}}
 // Lid is flat above the keyboard at angle zero. Its underside is the display.
 const lidDepth=2.037,z0=lidDepth/2;
 block(display,3.184,lidDepth,.057,.091,0,.017,z0,mats.shell,'A-cover / satin metal',.012);
 block(display,3.154,2.014,.009,.086,0,-.014,z0,mats.rubber,'perimeter display gasket',.002);
 block(display,3.124,1.984,.009,.079,0,-.020,z0,mats.glass,'optical black bezel',.003);
 // Small bezel stops define a mechanical closed position. At closed, glass is
 // y=.193, above key crowns/legends at .1853, not clipping through them.
 inst(display,slab(T,.16,.022,.023,.009,.003,4),mats.rubber,[[-1.27,-.036,1.975],[1.27,-.036,1.975]],'compressible lid stops');
 const maps=new Map();const screenMat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 const screen=set(display,capPlane(T,3.04,1.804,.035),screenMat,0,-.025,z0+.005,'16:9 calibrated display');screen.rotation.x=Math.PI/2;
 // Web camera and second microphone live in the black top border, outside pixels.
 const camZ=1.959;for(const [x,rad,mat] of [[0,.018,mats.void],[0,.010,mats.lens],[.042,.004,mats.void],[-.045,.004,mats.void]])set(display,new T.CylinderGeometry(rad,rad,.002,16),mat,x,-.0258-(mat===mats.lens?.0015:0),camZ,'display camera / microphone');
 const dot=set(chassis,new T.SphereGeometry(.006,8,5),mats.led,1.602,.111,.39,'charge indicator');dot.scale.set(.32,.68,1.8);
 const materialSet=new Set();group.traverse(o=>{if(o.material)materialSet.add(o.material)});let chosen='',wire=false,freed=false;
 function setVariant(id){if(!Object.hasOwn(VARIANTS,id))id='graphite';const v=VARIANTS[id];for(const k of ['shell','trim','key','pad','portInsert'])mats[k].color.set(v[{shell:'body',trim:'trim',key:'key',pad:'pad',portInsert:'insert'}[k]]);
  mats.bottom.color.set(v.body).lerp(new T.Color('#778592'),.18);if(!maps.has(id))maps.set(id,displayArt(T,id,{compact:compactArt}));screenMat.map=maps.get(id);screenMat.needsUpdate=chosen==='';chosen=id;return id;}
 function setLidAngle(deg){const a=Math.min(135,Math.max(0,Number.isFinite(+deg)?+deg:105));display.rotation.x=-a*Math.PI/180;return a;}
 function setWireframe(v){wire=!!v;materialSet.forEach(mat=>{if('wireframe'in mat)mat.wireframe=wire;});}
 function dispose(){if(freed)return;freed=true;disposeTree(group,maps.values());maps.clear();}
 setVariant(initialVariant);setLidAngle(108);
 return {group,parts,setLidAngle,setVariant,setWireframe,dispose,keyCount:keyInfo.count,screwMounts:SERVICE_SCREWS,attachmentMarkers:markers,
  setBodyColor(hex){if(/^#[0-9a-f]{6}$/i.test(hex))mats.shell.color.set(hex);},
  setFinish(x){mats.shell.roughness=Math.min(.85,Math.max(.12,Number(x)||.43));}};
}
