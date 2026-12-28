// The director owns no clock, listeners, renderer or RAF. Its output depends
// only on the shot, aspect and absolute timeline; Explorer may layer on top.
import {poseFor} from '../camera.js';
import {motionFor} from './assembly-timeline.js';
import {getPreset} from './assembly-presets.js';
const clamp=v=>Math.min(1,Math.max(0,Number.isFinite(v)?v:0));
// [progress, targetXYZ, camera-minus-target XYZ, vertical FOV, framing]
// "detail" shots are intentionally cropped. "wide" shots preserve corners.
const product=[
 [0,[0,.8,-.22],[-4.8,2.75,5.97],36,'wide'],
 [.10,[0,.68,-.08],[-3.40,2.05,4.68],36,'wide'],
 [.20,[0,.25,.06],[-1.50,3.55,3.62],36,'wide'],
 [.285,[.10,.23,.09],[-.90,3.99,2.47],37,'wide'],
 [.36,[.05,.39,.13],[-.71,4.10,2.51],37,'wide'],
 [.46,[0,.22,.07],[-.31,3.13,1.91],38,'wide'],
 [.555,[-.10,.23,-.33],[-.94,2.72,1.69],37,'detail'],
 [.646,[.55,.28,.46],[.07,2.37,1.04],37,'detail'],
 [.729,[-.53,.24,.63],[-.38,2.29,1.22],37,'detail'],
 [.792,[-.23,.27,.54],[-.19,1.73,1.02],38,'detail'],
 [.866,[.07,.39,.29],[.16,3.00,1.65],38,'wide'],
 [.90,[.02,.64,.08],[.30,4.34,3.38],37,'wide']
];
const engineering=[
 product[0],[.10,[0,.63,-.13],[-2.90,1.95,4.85],34,'wide'],
 [.195,[-.18,.24,.36],[-1.55,2.86,3.08],35,'wide'],
 [.23,[-1.42,.27,.87],[-.47,.80,.71],36,'detail'],
 [.285,[-.06,.23,.15],[-.68,3.53,2.40],37,'wide'],
 [.342,[-.56,.60,.24],[-1.03,3.38,2.68],37,'wide'],
 [.43,[.19,.25,.27],[.18,3.22,1.64],38,'wide'],
 [.51,[-.12,.24,-.26],[-.42,1.46,.91],35,'detail'],
 [.57,[-.36,.63,-.72],[-.79,2.47,1.54],37,'detail'],
 [.617,[.62,.24,.62],[.28,1.58,.81],38,'detail'],
 [.67,[.62,.37,.09],[.30,2.05,1.23],38,'detail'],
 [.716,[-.75,.28,.64],[-.33,1.74,.90],36,'detail'],
 [.78,[-.27,.27,.57],[-.31,1.24,.71],37,'detail'],
 [.852,[.04,.29,.26],[.44,2.78,1.73],38,'wide'],
 product.at(-1)
];
// The site uses the calm Product arc plus three specific mechanical beats:
// a single captive screw, battery connector, and the exposed CPU / copper.
const hybrid=[
 ...product.filter(row=>row[0]<=.20),
 engineering.find(row=>row[0]===.23),
 ...product.filter(row=>row[0]>.23&&row[0]<=.46),
 engineering.find(row=>row[0]===.51),
 ...product.filter(row=>row[0]>.51&&row[0]<.79),
 engineering.find(row=>row[0]===.78),
 ...product.filter(row=>row[0]>=.866)
];
const finals={
 stack:[[0,1.42,-.45],[-2.85,2.55,6.45],36,'wide'],
 orbital:[[0,1.44,-.27],[.54,5.63,6.45],37,'wide'],
 diagonal:[[.65,1.54,-.58],[-3.54,3.76,6.44],36,'wide']
};
const portraitFinals={
 stack:[[0,2.34,-.32],[-.50,2.82,5.04],40,'wide'],
 orbital:[[0,2.34,-.25],[.24,4.36,4.86],40,'wide'],
 diagonal:[[.13,2.32,-.32],[-.46,3.51,5.02],40,'wide']
};
// Framing envelopes are physical model-space bounds, not endpoints invented
// for the camera. During extraction frame BOTH the actual moving unit and its
// empty mount: a macro of a suddenly empty socket does not explain the motion.
const extents={
 frame:[[0,.13,0],[1.61,.14,1.08]],bottom:[[0,.037,0],[1.60,.035,1.06]],
 motherboard:[[0,.12,-.30],[1.54,.04,.60]],battery:[[0,.085,.615],[1.20,.05,.31]],
 'ram-1':[[.66,.092,-.676],[.414,.07,.155]],'ram-2':[[.66,.092,-.329],[.414,.07,.155]],
 ssd:[[.78,.09,.09],[.417,.07,.122]],wifi:[[-.205,.09,.09],[.191,.035,.126]],
 cooling:[[-.57,.097,-.72],[.53,.06,.36]],fan:[[-.865,.095,-.55],[.35,.055,.35]],
 cpu:[[-.225,.097,-.57],[.21,.04,.17]]
};
const all=['frame','bottom','motherboard','battery','ram-1','ram-2','ssd','wifi','cooling','fan'];
const smoother=x=>{x=clamp(x);return x*x*(3-2*x);};
const envelope=(p,a,b,c,d)=>smoother((p-a)/(b-a))*(1-smoother((p-c)/(d-c)));
const turning=['bodyIntro','lidIntro'];
const casing=['frame'];
const cover=['frame','bottom'],battery=['battery','battery@'],ram=['ram-1','ram-2','ram-1@','ram-2@'],storage=['ssd','wifi','ssd@','wifi@'],memory=[...ram,...storage],cool=['cooling','fan','cpu'],board=['motherboard','motherboard@'];
export function createDirector(T,camera){
 const look=new T.Matrix4(),up=new T.Vector3(0,1,0),cache=new Map();
 const vx=new T.Vector3(),vy=new T.Vector3(),vz=new T.Vector3(),aim=new T.Vector3(),destination=new T.Vector3(),baseAim=new T.Vector3(),camPos=new T.Vector3(),buf=Array.from({length:12},()=>Array(6).fill(0));
 function frameSubjects(ids,p,preset,mobile,weight,style,authoredAim,keepAim=false){
  if(weight<=0)return;const layout=getPreset(preset,mobile);let xmin=Infinity,ymin=Infinity,zmin=Infinity,xmax=-Infinity,ymax=-Infinity,zmax=-Infinity,n=0;
  for(const key of ids){const seated=key.endsWith('@'),id=seated?key.slice(0,-1):key;
   if(id==='bodyIntro'||id==='lidIntro'){
    const lid=id==='lidIntro',turn=smoother((p-.115)/.085),rotation=Math.PI*turn,angle=-108*Math.PI/180*(1-smoother((p-.102)/.062));
    const r=buf[n++];r[0]=r[1]=r[2]=Infinity;r[3]=r[4]=r[5]=-Infinity;
    for(let i=0;i<8;i++){const x=i&1?1.61:-1.61;let y=i&2?.185:0,z=i&4?1.065:-1.065;
     if(lid){const dy=i&2?.047:-.047,dz=i&4?2.037:0;y=.218+dy*Math.cos(angle)-dz*Math.sin(angle);z=-.993+dy*Math.sin(angle)+dz*Math.cos(angle);}
     const yy=.30*turn+y*Math.cos(rotation)-z*Math.sin(rotation),zz=y*Math.sin(rotation)+z*Math.cos(rotation);
     r[0]=Math.min(r[0],x);r[1]=Math.min(r[1],yy);r[2]=Math.min(r[2],zz);r[3]=Math.max(r[3],x);r[4]=Math.max(r[4],yy);r[5]=Math.max(r[5],zz);}
    xmin=Math.min(xmin,r[0]);ymin=Math.min(ymin,r[1]);zmin=Math.min(zmin,r[2]);xmax=Math.max(xmax,r[3]);ymax=Math.max(ymax,r[4]);zmax=Math.max(zmax,r[5]);continue;
   }
   const [orig,b]=extents[id];
   const offset=seated||id==='frame'||id==='cpu'?[0,0,0]:motionFor(id,p,layout[id]);
   const x=orig[0]+offset[0],y=.30-orig[1]-offset[1],z=-orig[2]-offset[2],r=buf[n++];r[0]=x-b[0];r[1]=y-b[1];r[2]=z-b[2];r[3]=x+b[0];r[4]=y+b[1];r[5]=z+b[2];
   xmin=Math.min(xmin,r[0]);ymin=Math.min(ymin,r[1]);zmin=Math.min(zmin,r[2]);xmax=Math.max(xmax,r[3]);ymax=Math.max(ymax,r[4]);zmax=Math.max(zmax,r[5]);
  }
  aim.set((xmin+xmax)/2,(ymin+ymax)/2,(zmin+zmax)/2);
  if(keepAim)aim.lerp(authoredAim,smoother((p-.905)/.09));
  vx.set(1,0,0).applyQuaternion(camera.quaternion);vy.set(0,1,0).applyQuaternion(camera.quaternion);vz.set(0,0,1).applyQuaternion(camera.quaternion);
  const allow=mobile?.88:style==='engineering'?.85:.86,tf=Math.tan(camera.fov*Math.PI/360)*allow,th=tf*camera.aspect;let d=.66;
  for(let i=0;i<n;i++){const r=buf[i];for(let j=0;j<8;j++){
    const x=r[j&1?3:0]-aim.x,y=r[j&2?4:1]-aim.y,z=r[j&4?5:2]-aim.z;
    const depth=x*vz.x+y*vz.y+z*vz.z,dx=x*vx.x+y*vx.y+z*vx.z,dy=x*vy.x+y*vy.y+z*vy.z;
    d=Math.max(d,depth+Math.abs(dx)/th,depth+Math.abs(dy)/tf);
  }}
  // The chosen master picture has intentional editorial whitespace. Preserve
  // its distance unless a particular aspect ratio would clip a component.
  if(keepAim){camPos.copy(camera.position).sub(aim);const hold=smoother((p-.91)/.085);d+=(Math.max(d,camPos.dot(vz))-d)*hold;}
  destination.copy(aim).addScaledVector(vz,d);camera.position.lerp(destination,weight);
 }
 function build(style,preset,aspect){
  const mobile=aspect<.86,rows=style==='engineering'?engineering:style==='hybrid'?hybrid:product;
  const final=(mobile?portraitFinals:finals)[preset]||(mobile?portraitFinals:finals).stack;
  const keys=[...rows,[1,...final]].map(([p,target,arm,fov,kind],i)=>{
   const aim=new T.Vector3(...target);let pos=aim.clone().add(new T.Vector3(...arm));
   if(i===0){const exact=poseFor('CINEMATIC',aspect,'ASSEMBLED');pos.fromArray(exact.pos);aim.fromArray(exact.target);fov=exact.fov;}
   else if(mobile){
    // Widen vertical FOV modestly, then dolly back only overview shots; macro
    // stays materially closer, so fingers and contact lands remain legible.
    const extra=kind==='wide'?(p===1?.92:1.04):.61;
    fov=Math.max(43,fov+6);const distance=Math.max(1,extra/Math.max(.25,aspect));
    pos.copy(aim).addScaledVector(new T.Vector3(...arm),distance);
   }
   const quat=new T.Quaternion().setFromRotationMatrix(look.lookAt(pos,aim,up));return {p,aim,pos,quat,fov};
  });return keys;
 }
 function apply(progress,style='product',preset='stack',aspect=camera.aspect){
  const p=clamp(progress);aspect=Number.isFinite(aspect)&&aspect>0?aspect:1.5;
  const k=style+'|'+preset+'|'+aspect;let keys=cache.get(k);if(!keys){keys=build(style,preset,aspect);if(cache.size>=8)cache.delete(cache.keys().next().value);cache.set(k,keys);}
  let i=1;while(i<keys.length-1&&p>keys[i].p)i++;const a=keys[i-1],b=keys[i];
  let t=clamp((p-a.p)/(b.p-a.p));t=t*t*(3-2*t);
  camera.position.lerpVectors(a.pos,b.pos,t);camera.quaternion.copy(a.quat).slerp(b.quat,t);
  const f=a.fov+(b.fov-a.fov)*t;if(camera.aspect!==aspect||camera.fov!==f){camera.aspect=aspect;camera.fov=f;camera.updateProjectionMatrix();}
  baseAim.lerpVectors(a.aim,b.aim,t);const mobile=aspect<.86,eng=style==='engineering'||style==='hybrid';
  frameSubjects(turning,p,preset,mobile,envelope(p,.106,.133,.182,.199),style,baseAim);
  // Keep the entire footprint in engineering establishing shots, while the
  // deliberate screw and battery-connector macro beats may crop the deck.
  if(eng)frameSubjects(casing,p,preset,mobile,envelope(p,.185,.198,.201,.216),style,baseAim);
  frameSubjects(casing,p,preset,mobile,envelope(p,.263,.280,.303,.319),style,baseAim);
  frameSubjects(cover,p,preset,mobile,envelope(p,.293,.311,.394,.44),style,baseAim);
  frameSubjects(casing,p,preset,mobile,envelope(p,.400,.431,.466,eng?.496:.509),style,baseAim);
  frameSubjects(battery,p,preset,mobile,envelope(p,.493,.528,.602,.626),style,baseAim);
  frameSubjects(ram,p,preset,mobile,envelope(p,.606,.630,.645,.665),style,baseAim);
  frameSubjects(eng?storage:memory,p,preset,mobile,envelope(p,.645,.666,.704,.722),style,baseAim);
  frameSubjects(cool,p,preset,mobile,envelope(p,.720,.741,.790,.811),style,baseAim);
  frameSubjects(board,p,preset,mobile,envelope(p,.813,.844,.875,.898),style,baseAim);
  frameSubjects(all,p,preset,mobile,smoother((p-.864)/.032),style,baseAim,true);
  camera.updateMatrixWorld();
 }
 return {apply,dispose(){cache.clear();}};
}
