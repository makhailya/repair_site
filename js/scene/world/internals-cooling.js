import {block,batch,cable,disc,label,labelMap} from './internals-shapes.js';
export function createCooling(T,parts,m,anchors,service){
 const fan=parts.fan,heat=parts.heatpipe,cooling=parts.cooling,fx=-.865,fz=-.55;fan.position.set(fx,.095,fz);anchors.fan=[fx,.053,fz];anchors.cooling=[-.54,.062,-.72];anchors.heatpipe=[-.34,.063,-.74];
 // Original centrifugal blower: die-cast rear shell, circular inlet, tangential exhaust.
 disc(T,fan,m.dark,0,.019,0,.344,.028);
 const ring=new T.Shape();ring.absarc(0,0,.344,0,Math.PI*2,false);const hole=new T.Path();hole.absarc(0,0,.291,0,Math.PI*2,true);ring.holes.push(hole);
 const gg=new T.ExtrudeGeometry(ring,{depth:.046,bevelEnabled:false,curveSegments:40});gg.rotateX(Math.PI/2);const wall=new T.Mesh(gg,m.fanShell);wall.position.y=.024;fan.add(wall);
 // Tangential duct travels to the actual rear vent, while inlet aligns with z=-.59/-.34 slots.
 block(T,cooling,m.dark,-.805,.098,-.922,.48,.058,.24,.055);
 block(T,cooling,m.fanShell,-.805,.131,-.941,.48,.006,.22,.025);
 // Cooling module's mounting ears are distinct from the spinning rotor.
 for(const [x,z] of [[-.58,-.34],[-1.16,-.34],[-1.19,-.80]])disc(T,cooling,m.steel,x,.095,z,.029,.012,16);
 const rot=new T.Group();rot.name='fanRotor / rotational axis Y';rot.position.y=.003;fan.add(rot);
 disc(T,rot,m.dark,0,.019,0,.28,.009);disc(T,rot,m.fanHub,0,-.013,0,.103,.027);
 const sp=new T.Shape();const curve=(u,v)=>{const radius=.106+u*.175,angle=-.52*u+.17*u*u+v*.035/radius;return [radius*Math.cos(angle),radius*Math.sin(angle)];};
 for(let i=0;i<=12;i++){const pt=curve(i/12,-.5);i?sp.lineTo(...pt):sp.moveTo(...pt);}for(let i=12;i>=0;i--)sp.lineTo(...curve(i/12,.5));sp.closePath();
 const bg=new T.ExtrudeGeometry(sp,{depth:.021,bevelEnabled:false,curveSegments:2});bg.rotateX(Math.PI/2);
 batch(T,rot,bg,m.blade,Array.from({length:24},(_,i)=>[0,.01,0,1,1,1,i*Math.PI*2/24]),'curved centrifugal blades');
 disc(T,rot,m.steel,0,-.029,0,.067,.002);label(T,rot,labelMap(T,'BLOWER','TP / 01'),.112,.055,0,-.031,0);
 // Copper base/heat pipe, welded to dense radiator fins immediately behind blower.
 block(T,heat,m.copper,-.225,.079,-.57,.372,.026,.338,.036);
 block(T,heat,m.steel,-.225,.067,-.57,.423,.005,.381,.043);
 const path=[[-.22,.066,-.57],[-.25,.066,-.72],[-.42,.066,-.84],[-.67,.066,-.97],[-.98,.066,-.99]];
 // Flattened oval copper heat pipes stay inside the 96mm scene envelope.
 for(const [pts,mat,r] of [[path,m.copper,.024],[path.map(([x,y,z])=>[x-.036,y+.004,z-.008]),m.copperDark,.018]]){
   const pipe=cable(T,heat,pts,mat,r),attr=pipe.geometry.attributes.position;
   const cy=pts[0][1];for(let i=0;i<attr.count;i++)attr.setY(i,cy+(attr.getY(i)-cy)*.38);
   attr.needsUpdate=true;pipe.geometry.computeVertexNormals();
 }
 // Fan power harness terminates at the motherboard edge, not at a fictitious floating port.
 const connector=service(cooling,'coolingConnector');
 block(T,connector,m.dark,-.432,.112,-.304,.086,.018,.062,.007);
 for(const [i,mat] of [m.dark,m.red,m.silverWire].entries())cable(T,connector,[[-.55,.093,-.47+i*.011],[-.508,.086,-.43+i*.012],[-.483,.094,-.35+i*.012],[-.432,.108,-.315+i*.011]],mat,.0045);
 const fins=[];for(let i=0;i<42;i++)fins.push([-1.043+i*.011,.098,-1.003,1,1,1]);batch(T,cooling,new T.BoxGeometry(.0045,.067,.095),m.fins,fins,'radiator fins towards rear vent');
 block(T,heat,m.copperDark,-.83,.061,-.989,.44,.006,.033,.004);
 const screws=service(heat,'coolingScrews');
 batch(T,screws,new T.CylinderGeometry(.025,.025,.009,14),m.steel,[[-.44,.061,-.74],[-.018,.061,-.74],[-.44,.061,-.40],[-.018,.061,-.40]],'spring mounting screws');
 batch(T,screws,new T.BoxGeometry(.028,.003,.006),m.dark,[[-.44,.058,-.74],[-.018,.058,-.74],[-.44,.058,-.40],[-.018,.058,-.40]],'spring screwdriver slots');
 return {fanRotor:rot,thermalPath:path.map(([x,y,z])=>[x,y-.025,z]),flowPaths:[[[fx,.034,fz+.13],[fx,.055,fz],[fx,.096,fz-.19],[-.78,.108,-.94],[-.78,.108,-1.09]]]};
}
