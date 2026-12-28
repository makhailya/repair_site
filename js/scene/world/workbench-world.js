import * as T from '../../vendor/three/three.module.js';
import {slab,disposeTree,canvasMap} from './laptop-shapes.js';
import {mergeStatic} from './internals-shapes.js';

// Sculpt the driver on its real longitudinal axis; the magnetic socket and bit share a pivot.
export function createWorkbenchWorld({variant='compact'}={}) {
 const group=new T.Group(),mat=(color,metalness=.1,roughness=.55)=>new T.MeshStandardMaterial({color,metalness,roughness});
 group.name='Precision Workbench';
 const rubber=mat('#202d37',0,.82),metal=mat('#8cabbc',.82,.31),body=mat('#647687',.78,.32),blue=mat('#377fa2',.64,.35),pcb=mat('#11495b',.4,.43),gold=mat('#bf9a58',.7,.35),chip=mat('#19212a',.18,.6);
 function mesh(parent,g,m,x,y,z){const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o;}
 function block(parent,m,x,y,z,w,h,d,r=.02){return mesh(parent,slab(T,w,d,h,Math.min(w/3,d/3,r),Math.min(.014,h/4),3),m,x,y,z);}
 const work=new T.Group();group.add(work);
 const pad=block(work,rubber,0,-.10,0,5.35,.17,3.1,.17);
 const padMap=canvasMap(T,768,448,(c,W,H)=>{c.fillStyle='#283742';c.fillRect(0,0,W,H);c.strokeStyle='#354650';c.lineWidth=1;for(let i=12;i<W;i+=18){c.beginPath();c.moveTo(i,0);c.lineTo(i,H);c.stroke();}for(let i=10;i<H;i+=18){c.beginPath();c.moveTo(0,i);c.lineTo(W,i);c.stroke();}c.strokeStyle='#4b606c';c.strokeRect(14,14,W-28,H-28);c.fillStyle='#91a5ad';c.font='15px monospace';c.fillText('ESD  /  PRECISION WORKBENCH',29,37);});
 padMap.flipY=false;
 pad.material=mat('#ffffff',.03,.82);pad.material.map=padMap;
 const driver=new T.Group();work.add(driver);driver.position.set(-.24,.146,.22);driver.rotation.y=.39;
 function shaft(parent,m,x,r1,r2,length,n=28){const o=mesh(parent,new T.CylinderGeometry(r2,r1,length,n),m,x,0,0);o.rotation.z=-Math.PI/2;return o;}
 const profile=[[-1.40,.116],[-1.38,.147],[-1.24,.148],[-1.20,.128],[-1.19,.112],[-1.12,.112],[-1.09,.146],[-.91,.146],[-.87,.137],[.30,.137],[.39,.125],[.52,.10],[.55,.085],[.72,.085],[.76,.062]];
 const lathe=new T.LatheGeometry(profile.map(([x,r])=>new T.Vector2(r,x)),40);const h=mesh(driver,lathe,body,0,0,0);h.rotation.z=-Math.PI/2;
 shaft(driver,blue,-1.16,.119,.119,.043);shaft(driver,metal,.67,.085,.084,.085);
 for(let i=0;i<17;i++)shaft(driver,i%4===0?metal:rubber,-.81+i*.060,.140,.140,.019);
 const bit=new T.Group();driver.add(bit);shaft(bit,metal,.15,.062,.062,.30,6);shaft(bit,metal,.35,.059,.030,.12,12);shaft(bit,body,.46,.033,.011,.14,4);
 // Interchangeable tips dock in a milled carrier.
 const rail=new T.Group();work.add(rail);rail.position.set(-.95,0,-.70);rail.rotation.y=.08;
 block(rail,body,0,.065,0,1.93,.14,.56,.08);
 for(let i=0;i<6;i++){const x=-.74+i*.29;const socket=mesh(rail,new T.CylinderGeometry(.104,.095,.028,16),chip,x,.141,0);mesh(rail,new T.CylinderGeometry(.064,.074,.21,6),metal,x,.245,0);mesh(rail,new T.CylinderGeometry(i%2?.019:.031,.058,.12,4+i%3),body,x,.402,0);}
 // Small memory board: exposed gold edge, alternating gaps and keyed notch.
 const ram=new T.Group();work.add(ram);ram.position.set(.91,.028,-.65);ram.rotation.y=-.23;
 block(ram,pcb,0,.018,0,1.46,.045,.58,.035);
 for(let i=0;i<26;i++){if(i===17)continue;block(ram,gold,-.67+i*.053,.044,.243,.033,.008,.075,.001);}
 for(let i=0;i<4;i++){const x=-.51+i*.335;block(ram,chip,x,.066,-.013,.27,.055,.29,.012);for(let j=0;j<3;j++)block(ram,gold,x+j*.045,.048,-.211,.022,.015,.035,.002);}
 const tw=new T.Group();work.add(tw);tw.position.set(-.30,.022,.95);tw.rotation.y=-.075;
 for(const sign of [-1,1]){const shape=new T.Shape();shape.moveTo(-.97,0);shape.lineTo(-.91,.062*sign);shape.lineTo(.18,.15*sign);shape.lineTo(.68,.109*sign);shape.lineTo(1.05,.021*sign);shape.lineTo(.66,.062*sign);shape.lineTo(.16,.079*sign);shape.closePath();const arm=mesh(tw,new T.ExtrudeGeometry(shape,{depth:.027,bevelEnabled:false}),metal,0,0,0);arm.rotation.x=-Math.PI/2;}
 const shadowMap=canvasMap(T,128,64,(c,w,h)=>{c.scale(w/2,h/2);const g=c.createRadialGradient(1,1,0,1,1,1);g.addColorStop(0,'rgba(0,0,0,.78)');g.addColorStop(.63,'rgba(0,0,0,.38)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,2,2);});
 const sm=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 for(const [x,z,w,d,a] of [[-.25,.26,3.45,.42,.29],[-.95,-.70,2.1,.75,.08],[.91,-.65,1.65,.76,-.23],[-.3,.95,2.22,.42,-.075]]){const s=mesh(work,new T.PlaneGeometry(w,d),sm,x,-.011,z);s.rotation.order='YXZ';s.rotation.set(-Math.PI/2,a,0,'YXZ');}
 [driver,bit,rail,ram,tw].forEach(g=>mergeStatic(T,g));
 let progress=0,v=variant,ax=0,ay=0;
 function update(p=0,t=0,opt={}){progress=T.MathUtils.clamp(p,0,1);v=opt.variant||variant;const k=T.MathUtils.smoothstep(progress,.22,.78);bit.position.x=1.37-.69*k;bit.rotation.x=(1-k)*.40;// In the overhead study, separate tools into a deliberate inventory grid.
 driver.position.z=v==='top'?.15:.22;driver.rotation.y=v==='top'?.10:.39;
 ram.rotation.y=v==='top'?0:-.23;rail.rotation.y=v==='top'?0:.08;tw.rotation.y=v==='top'?0:-.075;
 ax=opt.pointerActive?(opt.pointerX||0)*.10:0;ay=opt.pointerActive?(opt.pointerY||0)*.065:0;}
 function frame(cam,aspect){const top=v==='top',a=Math.max(.2,aspect||1);cam.fov=35;cam.aspect=a;cam.updateProjectionMatrix();const f=Math.max(.80,1.26/a)*(1.05-progress*.10);cam.position.set((top?.12:2.05)+ax,top?8.3:5.55,(top?.16:6.75)+ay).multiplyScalar(f);cam.up.set(0,top?0:1,top?-1:0);cam.lookAt(0,0,0);cam.updateMatrixWorld();}
 update(0);return {group,update,frame,getState:()=>({progress,variant:v,bitGap:bit.position.x-.68}),dispose(){disposeTree(group);}};
}
