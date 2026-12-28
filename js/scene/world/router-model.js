// Midnight Network: original injection-moulded enclosure. Front = +Z; sockets face −Z.
import * as T from '../../vendor/three/three.module.js';
import {slab,canvasMap} from './laptop-shapes.js';
const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
const V=(x,y,z)=>new T.Vector3(x,y,z);
const std=(color,roughness=.53,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
function mesh(g,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;}

export function routerModel(variant){
 const root=new T.Group(),body=new T.Group();root.add(body);
 const ti=variant==='titanium',mid=variant==='midnight';
 const shell=std(mid?'#283442':'#363d46',.57),top=std(ti?'#788999':mid?'#263545':'#434c56',ti?.32:.61,ti?.78:.19),seam=std('#10151b',.72),rubber=std('#20252a',.91),silver=std('#99a4ab',.32,.82),gold=std('#deae5f',.27,.64),blue=std('#176a9b',.45),inner=std('#0c1720',.85),tip=std('#8199a9',.44,.45);
 const boxGeo=new T.BoxGeometry(),box=(g,x,y,z,w,h,d,m)=>{const a=mesh(g,boxGeo,m,x,y,z);a.scale.set(w,h,d);return a;};
 const block=(g,x,y,z,w,d,h,r,b,m)=>mesh(g,slab(T,w,d,h,r,b,4),m,x,y,z);
 const batch=(g,mat,items)=>{const o=new T.Object3D(),m=new T.InstancedMesh(boxGeo,mat,items.length);items.forEach(([x,y,z,w,h,d,ry=0,rx=0],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);});m.computeBoundingSphere();g.add(m);return m;};
 // Main rear body is recessed; its upper and lower lips form the roof/floor of the jack bay.
 block(body,0,.37,.11,3.8,2.1,.48,.17,.07,shell);
 block(body,0,.145,0,3.82,2.34,.17,.18,.065,shell);
 block(body,0,.615,0,3.85,2.38,.13,.19,.05,seam);
 const lid=block(body,0,.70,0,3.85,2.38,.14,.19,.057,top);
 const feet=[];for(const x of [-1.52,1.52])for(const z of [-.89,.89])feet.push([x,.048,z,.40,.093,.26]);batch(body,rubber,feet);
 const vents=[];for(let i=0;i<(mid?21:15);i++){const x=-1.52+i*(mid?.149:.212);for(const s of [-1,1])vents.push([x,.771,s*.52,.056,.009,mid?.64:.40,mid?s*.28:0]);}batch(body,inner,vents);
 // Front light bar has discrete light windows; status text is an original print atlas.
 const print=(g,texts,x,y,z,w,h,rear=false)=>{const tex=canvasMap(T,1024,96,(ctx,W,H)=>{ctx.clearRect(0,0,W,H);ctx.font='600 49px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#c2d0d8';texts.forEach(([s,u])=>ctx.fillText(s,u*W,H*.54));});const a=mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z);if(rear)a.rotation.y=Math.PI;return a;};
 const ledM=[];for(let i=0;i<4;i++){const m=std('#26313c',.32);m.emissive.set('#45bbff');m.emissiveIntensity=0;ledM.push(m);box(body,-.54+i*.36,.459,1.164,.181,.036,.023,m);}
 print(body,[['PWR',.125],['WAN',.375],['LAN',.625],['Wi-Fi',.875]],0,.342,1.166,1.44,.086);
 const pins=[],rims=[],walls=[],contacts=[],wan=-.94;
 for(let i=0;i<5;i++){const x=wan+i*.365,edge=i?silver:blue;
  rims.push([x,.516,-1.082,.334,.036,.153],[x,.247,-1.082,.334,.029,.153]);for(const k of [-1,1])rims.push([x+k*.153,.383,-1.082,.032,.24,.153]);
  if(!i){box(body,x,.523,-1.165,.36,.031,.026,edge);}
  walls.push([x,.384,-.978,.297,.226,.030],[x,.274,-1.057,.27,.030,.16]);
  for(let n=0;n<8;n++)pins.push([x+(n-3.5)*.032,.389,-1.033,.013,.018,.137,0,-.30]);
 }
 batch(body,silver,rims);batch(body,inner,walls);batch(body,gold,pins);
 print(body,[['LAN 4',.10],['3',.30],['2',.50],['1',.70],['WAN',.90]],wan+.73,.598,-1.195,1.825,.086,true);
 const sockets=[];for(const [x,r,mat] of [[1.24,.104,silver],[.90,.053,rubber],[1.55,.069,rubber]]){const ring=mesh(body,new T.TorusGeometry(r,.018,6,16),mat,x,.384,-1.095);const b=mesh(body,new T.CircleGeometry(r,16),inner,x,.384,-1.077);b.rotation.y=Math.PI;sockets.push(ring);}
 mesh(body,new T.SphereGeometry(.027,8,6),silver,1.24,.384,-1.087);
 print(body,[['WPS',.16],['DC',.51],['RST',.86]],1.24,.58,-1.195,.94,.073,true);
 const screws=[];for(const x of [-1.70,1.70])for(const z of [-.91,.91]){const a=mesh(body,new T.CylinderGeometry(.036,.039,.012,10),silver,x,.774,z);screws.push([x,.782,z,.041,.002,.006],[x,.782,z,.006,.002,.041]);}batch(body,inner,screws);
 // Raised spine / fine metal inlay and actual ventilation louvres distinguish the three enclosures.
 const railSlots=[];for(let i=0;i<32;i++)for(const side of [-1,1])railSlots.push([side*1.899,.39,-.77+i*.048,.008,.084,.018]);batch(body,inner,railSlots);
 const badge=print(body,[['N E T W O R K     /     0 4',.5]],.57,.775,.015,.90,.09);badge.rotation.x=-Math.PI/2;
 if(mid){const ribs=[];for(let i=0;i<18;i++)for(const side of [-1,1])ribs.push([-1.45+i*.166,.779,side*.54,.020,.013,.59,side*.28]);batch(body,top,ribs);}
 else if(ti){block(body,0,.778,.79,3.10,.023,.008,.005,.002,silver);}
 const pivots=[];for(let i=0;i<4;i++){const x=[-1.68,-1.15,1.15,1.68][i],z=i===0||i===3?-.46:-.94;const p=new T.Group();p.position.set(x,.808,z);body.add(p);pivots.push(p);
 const axle=mesh(body,new T.CylinderGeometry(.115,.115,.23,16),seam,x,.811,z);axle.rotation.z=Math.PI/2;
 const cap=mesh(p,new T.CylinderGeometry(.081,.081,.244,16),tip);cap.rotation.z=Math.PI/2;
 const blade=block(p,0,.89,0,mid?.212:.168,.105,1.65,.042,.044,shell);
  block(p,0,.94,.055,.023,.006,1.25,.002,.001,top);block(p,0,1.65,.001,.153,.093,.065,.039,.012,tip);
 }
 const plug=new T.Group();body.add(plug);plug.position.set(wan,.375,-1.20);
 const glass=new T.MeshPhysicalMaterial({color:'#a9c5cf',roughness:.19,metalness:.1,transparent:true,opacity:.43,depthWrite:false});
 block(plug,0,0,-.03,.269,.37,.184,.023,.014,glass);
 const plugPins=[];for(let i=0;i<8;i++)plugPins.push([(i-3.5)*.03,.068,.074,.016,.018,.135]);batch(plug,gold,plugPins);
 const latch=box(plug,0,.112,-.052,.102,.017,.24,glass);latch.rotation.x=-.26;
 block(plug,0,-.002,-.271,.244,.24,.174,.046,.026,blue);
 const strain=[];for(let i=0;i<5;i++)strain.push([0,-.002,-.407-i*.046,.187-i*.014,.129-i*.01,.028]);batch(plug,rubber,strain);
 const curve=new T.CatmullRomCurve3([V(0,0,-.49),V(-.02,-.008,-.79),V(-.22,-.13,-1.20),V(-.64,-.25,-1.46),V(-1.06,-.27,-1.43)]);
 const tube=new T.TubeGeometry(curve,24,.049,8,false),cord=mesh(plug,tube,std('#213849',.65)),cordPos=tube.attributes.position,rest=cordPos.array.slice();
 // The boot follows the plug; the far end stays fixed. Absolute rest-space deformation (no accumulated drift).
 cordPos.setUsage(T.DynamicDrawUsage);cord.frustumCulled=false;let lastPlug=NaN;
 // OpenWrt is a schematic overlay, not an administrative dashboard.
 const overlay=new T.Group();body.add(overlay);overlay.position.y=.80;
 const boardLayer=std('#154c63',.43,.2);boardLayer.transparent=true;boardLayer.opacity=.74;boardLayer.depthWrite=false;block(overlay,0,.02,0,2.24,1.32,.025,.08,.008,boardLayer);
 for(let i=0;i<5;i++)contacts.push([-.72+i*.355,.073,.02,.22,.07,.29]);batch(overlay,seam,contacts);
 const legend=print(overlay,[['OpenWrt',.50]],0,.041,.44,1.22,.19);legend.rotation.x=-Math.PI/2;
 const tracks=[];for(let i=0;i<12;i++){const x=-.94+i*.162;tracks.push([x,.037,-.30,.014,.006,.48],[x+.045,.037,-.52,.1,.006,.014]);}const traceMat=std('#69abc5',.34,.4);traceMat.emissive.set('#42c5ff');traceMat.emissiveIntensity=.45;batch(overlay,traceMat,tracks);
 function update(p,t,{open=false,still=false}={}){p=Math.max(0,Math.min(1,p));pivots.forEach((g,i)=>{const a=smooth(.15+i*.014,.258+i*.014,p);g.rotation.x=(1-a)*1.28+.05*a;g.rotation.z=a*(i<2?.085:-.085)*(i%3===0?1:.4);});plug.position.z=-1.82+.64*smooth(.31,.445,p);plug.visible=p>.298;
 if(plug.position.z!==lastPlug){lastPlug=plug.position.z;const delta=-1.18-lastPlug;for(let j=0;j<=24;j++){const u=j/24,k=u*u*(3-2*u);for(let n=0;n<9;n++){const q=(j*9+n)*3;cordPos.array[q+2]=rest[q+2]+delta*k;cordPos.array[q+1]=rest[q+1]+.065*delta*Math.sin(Math.PI*u);}}cordPos.needsUpdate=true;}
 ledM.forEach((m,i)=>{m.emissiveIntensity=smooth(.458+i*.033,.48+i*.033,p)*(1.55+(still?0:.18*Math.sin(t*2.1+i)));});const reveal=open===true?1:Number(open)||0;overlay.visible=reveal>0;overlay.scale.setScalar(Math.max(.001,reveal));lid.visible=reveal<.98;lid.position.y=.70+reveal*.09;lid.scale.x=1-.12*reveal;}
 return {root,body,pivots,plug,ledM,update};
}
