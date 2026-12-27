import {disposeTree,canvasMap} from './laptop-shapes.js';
import {PORT_LAYOUT} from './laptop-ports.js';
import {boardShape,boardArtwork,BOARD,BOARD_Y,seeded,SELECTED_TRACES} from './internals-pcb.js';
import {block,batch,cable,disc,label,labelMap,mergeStatic} from './internals-shapes.js';
import {createCooling} from './internals-cooling.js';
export const PCB_VARIANTS=Object.freeze({graphite:'Graphite FR4',deepblue:'Deep Blue FR4'});
export function createInternals(T){
 const group=new T.Group();group.name='Internal assembly / illustration';
 const parts={},anchors={};const register=(name,parent=group)=>{const a=new T.Group();a.name=name;a.userData.component=name;a.userData.disassemblyAxis=[0,-1,0];parent.add(a);parts[name]=a;return a;};
 for(const n of ['motherboard','cpu','ram','ssd','wifi','battery','cooling','speakers','cables','ports','fasteners'])register(n);register('fan');register('heatpipe');
 const mat=(color,metalness=.05,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const m={pcb:mat('#292e31',.15,.84),fr4:mat('#53624a',.13,.77),module:mat('#304e46',.12,.66),chip:mat('#20282b',.07,.75),chipTop:mat('#353f43',.19,.73),dark:mat('#10161d',.08,.72),steel:mat('#9daab2',.78,.43),gold:mat('#c2a15d',.86,.42),solder:mat('#9ba8ac',.6,.38),ceramic:mat('#9e8770',.05,.74),copper:mat('#b87946',.77,.35),copperDark:mat('#89502f',.78,.45),fins:mat('#9ca6aa',.65,.43),fanShell:mat('#48525b',.46,.60),fanHub:mat('#28323b',.13,.6),blade:mat('#59636a',.19,.52),cell:mat('#44494b',.19,.72),tape:mat('#151b20',.02,.92),cable:mat('#26292e',.07,.78),orange:mat('#b7874e',.27,.68),silverWire:mat('#b4bfc3',.1,.68),red:mat('#a04b42',.05,.73)};
 const a=(key,x,y,z)=>anchors[key]=[x,y,z];const board=parts.motherboard,holes=[[-1.405,-.78],[1.38,-.79],[-1.36,.18],[.38,.22],[1.36,.17],[-.37,-.82]];
 const base=new T.Mesh(boardShape(T,BOARD,holes),m.fr4);base.position.y=BOARD_Y+.012;board.add(base);
 // Surface texture clipped by actual board outline; separate mask allows palette switch.
 const shape=new T.Shape(BOARD.map(([x,z])=>new T.Vector2(x,z)));for(const [x,z,r=.026] of holes.map(v=>[...v,.026])){const h=new T.Path();h.absarc(x,z,r,0,Math.PI*2,true);shape.holes.push(h);}
 const skin=new T.ShapeGeometry(shape,12);const pp=skin.attributes.position,uv=skin.attributes.uv;for(let i=0;i<pp.count;i++)uv.setXY(i,(pp.getX(i)+1.55)/3.1,(pp.getY(i)+.90)/1.2);skin.rotateX(Math.PI/2);
 const maps=new Map();const mask=new T.MeshStandardMaterial({color:0xffffff,roughness:.82,metalness:.13});const cover=new T.Mesh(skin,mask);cover.position.y=BOARD_Y-.0005;board.add(cover);a('motherboard',.32,.125,-.29);
 const ring=[];for(const [x,z] of holes)ring.push([x,.1247,z]);batch(T,board,new T.RingGeometry(.018,.035,20).rotateX(Math.PI/2),m.gold,ring,'plated screw lands');
 // CPU package below the removable copper plate.
 const cpu=parts.cpu;a('cpu',-.225,.093,-.57);block(T,cpu,m.module,-.225,.115,-.57,.345,.015,.32,.014);block(T,cpu,m.chip,-.225,.101,-.57,.21,.012,.19,.007);block(T,cpu,m.steel,-.225,.0925,-.57,.15,.006,.135,.004);
 // Two removable memory modules, side-by-side in low-profile slots.
 const ram=parts.ram;a('ram',.615,.088,-.61);const serviceParts={};const ramSlots=[];
 for(const [index,z] of [-.676,-.329].entries()){
  const card=new T.Group();card.name=`SO-DIMM ${index+1} / separate card pivot`;card.userData.component=`ram-${index+1}`;card.userData.disassemblyAxis=[0,-1,0];ram.add(card);ramSlots.push({card,z});serviceParts[`ram-${index+1}`]=card;
  // Slot, latch and its PCB stay attached; only the keyed card moves independently.
  block(T,ram,m.dark,.66,.114,z-.115,.81,.024,.052);const shape=new T.Shape();const outline=[[-.3975,-.13],[-.096,-.13],[-.096,-.104],[-.064,-.104],[-.064,-.13],[.3975,-.13],[.3975,.13],[-.3975,.13]];outline.forEach(([x,y],j)=>j?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:.013,bevelEnabled:false});geo.rotateX(Math.PI/2);const cardBody=new T.Mesh(geo,m.module);cardBody.position.set(.66,.1075,z);cardBody.name='keyed SO-DIMM FR4 card';card.add(cardBody);const rows=[];
  for(let i=0;i<4;i++)rows.push([.378+i*.181,.084,z+.026]);batch(T,card,new T.BoxGeometry(.112,.014,.154),m.chip,rows,'DRAM packages');
  const edge=[];for(let i=0;i<58;i++){const x=.273+i*.013;if(x<.564||x>.596)edge.push([x,.092,z-.108]);}batch(T,card,new T.BoxGeometry(.007,.003,.035),m.gold,edge,'memory card fingers / offset key gap');
  block(T,ram,m.steel,.245,.097,z+.085,.045,.02,.085);block(T,ram,m.steel,1.075,.097,z+.085,.045,.02,.085);}
 const ssd=parts.ssd;a('ssd',.705,.081,.094);const ssdSocket=new T.Group();ssdSocket.name='M.2 socket / fixed to PCB';board.add(ssdSocket);block(T,ssdSocket,m.dark,1.19,.115,.09,.049,.022,.22,.005);block(T,ssd,m.module,.78,.101,.09,.79,.014,.22,.011);block(T,ssd,m.chip,.99,.085,.09,.238,.014,.18);block(T,ssd,m.chip,.685,.084,.09,.28,.015,.18);label(T,ssd,labelMap(T,'SOLID STATE','NVMe / MODULE'),.36,.167,.68,.075,.09);
 const ssdScrew=new T.Group();ssdScrew.name='M2-SSD / independent fastener';ssdScrew.userData={id:'M2-SSD',axis:[0,-1,0],seatDepth:.006};parts.fasteners.add(ssdScrew);ssdScrew.position.set(.373,.088,.09);disc(T,ssdScrew,m.steel,0,0,0,.025,.012,18);serviceParts.ssdScrew=ssdScrew;
 const wifi=parts.wifi;a('wifi',-.205,.08,.092);block(T,wifi,m.dark,-.403,.116,.085,.055,.02,.223);block(T,wifi,m.module,-.205,.102,.085,.345,.014,.229);block(T,wifi,m.steel,-.212,.087,.085,.205,.013,.165);label(T,wifi,labelMap(T,'WLAN','RF / MODULE'),.186,.145,-.212,.0798,.085);disc(T,wifi,m.gold,-.065,.086,.036,.026,.01,20);disc(T,wifi,m.gold,-.065,.086,.135,.026,.01,20);
 // Keep mainboard SMD components outside major removable modules.
 // Fine physical gold test pads and neatly laid out VRM power stages beside CPU.
 const vrm=[],legs=[];for(let i=0;i<7;i++){const z=-.827+i*.069;vrm.push([.067,.106,z,.071,.032,.048]);for(let k=0;k<4;k++)legs.push([.067+(k-1.5)*.016,.12,z+.028,.009,.006,.02]);}
 batch(T,board,new T.BoxGeometry(1,1,1),m.chipTop,vrm,'VRM power stages');batch(T,board,new T.BoxGeometry(1,1,1),m.solder,legs,'power stage contacts');
 const tp=[];for(let i=0;i<8;i++){tp.push([-.37+i*.073,.124,-.795]);tp.push([-.43+i*.08,.124,.287]);}
 batch(T,board,new T.CylinderGeometry(.010,.010,.003,12),m.gold,tp,'accessible test pads');
 // Texture etched IC legends along a single label atlas, instead of fake brands.
 const etch=canvasMap(T,256,128,c=>{c.fillStyle='#414c4b';c.fillRect(0,0,256,128);c.fillStyle='#a5b0aa';c.font='500 23px monospace';c.fillText('TP14',12,32);c.font='16px monospace';c.fillText('MEM ARRAY',12,63);c.fillText('A1  01',12,85);c.beginPath();c.arc(14,109,4,0,6.29);c.fill();});
 const printMat=new T.MeshBasicMaterial({map:etch,toneMapped:false});
 for(const {card,z} of ramSlots){const legends=[];for(let i=0;i<4;i++)legends.push([.378+i*.181,.076,z+.026,1,1,1,Math.PI]);batch(T,card,new T.PlaneGeometry(.104,.146).rotateX(Math.PI/2),printMat,legends,'memory package laser legends');mergeStatic(T,card);const pivot=new T.Vector3(.66,.101,z-.115);for(const child of card.children)child.position.sub(pivot);card.position.copy(pivot);card.userData.attachment=card.position.toArray();}
 const rng=seeded(),small=[],ends=[],ics=[],ind=[],locs=[[-1.46,-1.25,-.72,.19],[-1.15,-.48,-.18,.24],[-.48,.17,-.37,-.24],[-.04,.23,-.81,-.40],[.16,.33,-.80,.19],[1.13,1.34,-.81,.22],[-.43,.22,.21,.26]];
 for(const [xmin,xmax,zmin,zmax] of locs){for(let i=0;i<34;i++){const x=xmin+(xmax-xmin)*rng(),z=zmin+(zmax-zmin)*rng(),r=rng()<.5?0:Math.PI/2;if(small.some(v=>Math.hypot(v[0]-x,v[2]-z)<.038))continue;
  const w=.026+rng()*.012;small.push([x,.117,z,w,.012,.018,r]);for(const sign of [-1,1])ends.push([x+Math.cos(r)*w*.42*sign,.116,z-Math.sin(r)*w*.42*sign,.005,.014,.018,r]);}}
 batch(T,board,new T.BoxGeometry(1,1,1),m.ceramic,small,'SMD ceramic arrays');batch(T,board,new T.BoxGeometry(1,1,1),m.solder,ends,'tin solder terminations');
 for(const [x,z] of [[-.94,.07],[-.68,.06],[.20,-.73],[.20,-.48],[1.25,-.15],[-1.36,-.26]]){ics.push([x,.105,z,.102,.026,.085]);for(let i=0;i<8;i++)for(const sign of [-1,1])ind.push([x+(i-3.5)*.012,.116,z+sign*.046,.005,.008,.02]);}
 batch(T,board,new T.BoxGeometry(1,1,1),m.chip,ics,'controller ICs');batch(T,board,new T.BoxGeometry(1,1,1),m.solder,ind,'IC gull-wing leads');
 const bat=parts.battery;a('battery',0,.055,.62);block(T,bat,m.dark,0,.105,.615,2.38,.083,.57,.055);
 for(let i=0;i<3;i++){const x=(i-1)*.753;block(T,bat,m.cell,x,.097,.625,.738,.072,.525,.047);}
 block(T,bat,m.tape,0,.059,.404,2.23,.005,.085,.002);block(T,bat,m.tape,0,.059,.839,2.23,.005,.068,.002);label(T,bat,labelMap(T,'Li-ion  /  BATTERY','3-CELL  •  TP-14','battery'),.91,.37,0,.059,.623);
 // BMS strip on the battery lip, with visible controller, contacts and solder pads.
 block(T,bat,m.module,-.47,.0645,.354,.62,.012,.055,.006);
 block(T,bat,m.chip,-.53,.0578,.354,.091,.004,.037,.003);
 const bms=[];for(let i=0;i<6;i++)bms.push([-.72+i*.08,.0578,.351]);batch(T,bat,new T.BoxGeometry(.026,.003,.018),m.gold,bms,'battery BMS / contact pads');
 // Battery ears and internal enclosure screws.
 const mounts=[[-1.145,.060,.346],[1.145,.060,.346],[-1.15,.060,.87],[1.15,.060,.87]];batch(T,bat,new T.CylinderGeometry(.03,.03,.008,18),m.steel,mounts,'battery mount ears');
 const speak=parts.speakers;a('speakers',1.33,.06,.61);speak.position.y=.0035;for(const x of [-1.34,1.34]){block(T,speak,m.dark,x,.105,.60,.25,.081,.56,.075);block(T,speak,m.fanShell,x,.061,.583,.16,.009,.29,.07);const gr=[];for(let i=0;i<6;i++)gr.push([x,.055,.466+i*.046]);batch(T,speak,new T.BoxGeometry(.137,.005,.015),m.dark,gr,'speaker grille');}
 const io=parts.ports;a('ports',-1.42,.07,-.12);
 for(const {side,z,type,w,h} of PORT_LAYOUT){const x=side*1.445;const hw=Math.min(.076,h+.012),idepth=.185;block(T,io,m.fanShell,x,.108,z,idepth,hw,w+.032,.010);block(T,io,m.dark,side*1.358,.106,z,.031,hw-.008,w*.86,.004);
  block(T,io,m.steel,x,.108-hw/2-.001,z,idepth*.88,.003,w*.91,.003);
  const feet=[];for(let i=0;i<4;i++)feet.push([side*1.422,.125,z+(i-1.5)*(w*.26),1,1,1]);batch(T,io,new T.BoxGeometry(.10,.005,.012),m.solder,feet,'receptacle mounting tabs');}
 const ca=parts.cables;a('cables',-.14,.065,.30);
 for(let i=0;i<5;i++)cable(T,ca,[[-.16+i*.016,.089,.323],[-.17+i*.016,.086,.282],[-.10+i*.016,.094,.241]],i===0?m.red:m.cable,.007);
 block(T,ca,m.dark,-.13,.101,.257,.16,.028,.074);block(T,ca,m.steel,-.13,.084,.257,.137,.005,.056);
 for(const [i,clr] of [m.dark,m.silverWire].entries())cable(T,ca,[[-.065,.074,.036+i*.10],[.07,.073,.03+i*.05],[.094,.075,-.12],[.095,.075,-.87],[.29,.085,-.955]],clr,.006);
 for(const x of [-1.34,1.34])cable(T,ca,[[x,.09,.36],[x,.086,.31],[x*.86,.086,.286],[x*.84,.098,.225]],m.red,.008);
 // FFC from keyboard/trackpad: a short folded ribbon with a detachable socket.
 block(T,ca,m.orange,.245,.089,.255,.18,.009,.19,.008);block(T,ca,m.dark,.245,.103,.182,.215,.024,.054);
 const fastening=parts.fasteners,fix=holes.map(([x,z])=>[x,.115,z]);batch(T,fastening,new T.CylinderGeometry(.021,.021,.015,16),m.steel,fix,'motherboard mounting screws');batch(T,fastening,new T.BoxGeometry(.027,.004,.006),m.dark,fix.map(([x,y,z])=>[x,y-.009,z]),'screw slots');a('fasteners',1.38,.115,-.79);
 const {fanRotor,flowPaths:airflowPaths,thermalPath}=createCooling(T,parts,m,anchors);const airflowPath=airflowPaths[0],flowPaths=SELECTED_TRACES.map(trace=>trace.map(([x,z])=>[x,.120,z]));for(const g of Object.values(parts))mergeStatic(T,g);mergeStatic(T,fanRotor);
 const fine=[];board.traverse(o=>{if(o.isInstancedMesh&&['SMD ceramic arrays','tin solder terminations','IC gull-wing leads','accessible test pads','power stage contacts'].includes(o.name))fine.push([o,o.count]);});
 function setQuality(tier){const id=String(tier).toUpperCase();const f=id==='LOW'?.42:id==='MEDIUM'?.76:1;for(const [o,n] of fine)o.count=Math.ceil(n*f);return id;}

 let disposed=false,selected='';function setPCBVariant(id){if(!Object.hasOwn(PCB_VARIANTS,id))id='graphite';if(id===selected)return id;selected=id;if(!maps.has(id))maps.set(id,boardArtwork(T,id));mask.map=maps.get(id);mask.needsUpdate=true;m.module.color.set(id==='deepblue'?'#25445c':'#304e46');return id;}
 setPCBVariant('graphite');return {group,parts,serviceParts,anchors,setPCBVariant,fanRotor,flowPaths,airflowPath,thermalPath,setQuality,dispose(){if(disposed)return;disposed=true;disposeTree(group,maps.values());maps.clear();}};
}
