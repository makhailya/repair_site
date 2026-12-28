import * as T from '../../vendor/three/three.module.js';
import {slab,disposeTree,canvasMap} from './laptop-shapes.js';
import {mergeStatic} from './internals-shapes.js';
import {routerModel} from './router-model.js';

// Architectural cutaway: illustrated relative coverage, never calibrated RF measurements.
export function createCoverageWorld({placement='corner'}={}){
 const group=new T.Group(),apt=new T.Group();group.name='Home Coverage';group.add(apt);
 const m=(color,roughness=.66,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const plaster=m('#889c9e'),trim=m('#4b6571'),wood=m('#92785b'),fabric=m('#617987'),linen=m('#acafa1'),walnut=m('#6c5140'),ivory=m('#c0b9a7'),glass=m('#5994a4',.24,.45),dark=m('#20313c'),tile=m('#727f86'),blue=m('#366879');
 const b=(x,y,z,w,h,d,mat,r=.016)=>{const o=new T.Mesh(slab(T,w,d,h,Math.min(w/3,d/3,r),Math.min(.014,h/4),2),mat);apt.add(o);o.position.set(x,y,z);return o;};
 b(0,-.17,0,7.36,.25,5.87,dark,.14);
 const floor=canvasMap(T,768,600,(c,W,H)=>{c.fillStyle='#987e62';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=24)for(let x=(y/24%3)*-53;x<W;x+=160){c.fillStyle=['#a8896d','#957b61','#a08367','#b19373'][Math.abs((y/24*7+Math.round(x/53)))%4];c.fillRect(x+1,y+1,158,22);c.fillStyle='#ffffff0b';c.fillRect(x+4,y+12,100,1);}});const fm=m('#ffffff');fm.map=floor;b(0,-.015,0,7.04,.07,5.56,fm);
 // Window openings in solid walls: sill, head, jambs and mullion have actual depth.
 function win(x,z,len,side){const p=(offset,y,w,h,d,mat)=>side?b(x,y,z+offset,d,h,w,mat):b(x+offset,y,z,w,h,d,mat);p(0,.23,len,.42,.16,plaster);p(0,1.04,len,.09,.16,plaster);for(const q of [-1,1])p(q*(len/2-.15),.72,.30,.57,.16,plaster);p(0,.72,len-.60,.52,.035,glass);p(0,.72,.035,.54,.10,trim);p(0,.46,len-.54,.045,.22,ivory);}
 win(-1.75,-2.71,3.54,false);win(1.75,-2.71,3.54,false);win(-3.45,-1.34,2.77,true);win(-3.45,1.35,2.69,true);
 b(3.45,.18,0,.15,.32,5.52,plaster);b(0,.14,2.71,7,.25,.16,plaster);
 const walls=[[-.42,-2.7,-.42,-1],[-.42,-.22,-.42,.51],[-.42,1.32,-.42,2.7],[-3.4,.05,-2.16,.05],[-1.39,.05,-.42,.05],[-.42,-.53,1.13,-.53],[1.94,-.53,3.46,-.53]];
 for(const [x,z,X,Z] of walls){const w=Math.abs(X-x)+.13,d=Math.abs(Z-z)+.13;b((x+X)/2,.33,(z+Z)/2,w,.61,d,plaster);b((x+X)/2,.648,(z+Z)/2,w+.03,.04,d+.03,trim);}
 // Bedroom and bed linen.
 b(-2.01,.16,-1.56,1.55,.27,1.93,walnut,.07);b(-2.01,.35,-1.56,1.51,.19,1.88,ivory,.13);b(-2.01,.45,-1.25,1.52,.07,1.13,blue,.075);for(const x of [-2.38,-1.65])b(x,.48,-2.22,.58,.13,.34,linen,.11);b(-2.01,.37,-2.52,1.61,.64,.11,walnut);b(-.95,.22,-2.24,.47,.39,.45,wood);
 // Kitchen: worktop, hob, sink, wall storage and tiled inset.
 b(1.51,.026,-1.63,3.78,.036,2.04,tile);for(const x of [.33,1.14,1.95,2.76]){b(x,.27,-2.23,.78,.49,.69,wood);b(x,.53,-2.23,.81,.065,.75,ivory);b(x,.391,-1.875,.27,.026,.028,dark);}
 b(.50,.57,-2.22,.59,.03,.43,dark);for(const x of [.35,.62])for(const z of [-2.32,-2.12]){const o=new T.Mesh(new T.CylinderGeometry(.075,.075,.015,16),trim);o.position.set(x,.59,z);apt.add(o);}b(2.07,.57,-2.22,.52,.025,.32,trim);b(2.07,.59,-2.22,.40,.018,.23,dark);
 // Lounge and home office.
 b(1.54,.034,1.07,2.81,.035,1.70,linen,.16);b(2.60,.23,1.09,.77,.33,1.69,fabric,.11);b(2.96,.49,1.09,.18,.50,1.71,blue,.08);
 for(const z of [.71,1.47])b(2.55,.41,z,.59,.13,.71,fabric,.09);for(const z of [.24,1.94])b(2.58,.40,z,.86,.27,.15,blue,.07);
 b(1.42,.20,1.08,.67,.34,.86,wood,.16);b(1.42,.39,1.08,.77,.06,.96,ivory,.18);
 b(-2,.49,1.47,1.91,.11,.80,wood,.06);for(const x of [-2.78,-1.23])for(const z of [1.18,1.76])b(x,.25,z,.08,.47,.08,dark);
 b(-2.0,.58,1.48,.65,.045,.40,dark);b(-2,.76,1.31,.65,.37,.036,dark);
 b(.09,.24,1.09,.31,.40,1.35,walnut);b(.09,.72,1.09,.07,.63,1.17,dark);
 const devices=[];
 function screen(x,y,z,w,h,d){const mat=m('#508ca3',.31);mat.emissive=new T.Color('#49b4df');const o=b(x,y,z,w,h,d,mat);devices.push([x,z,mat]);return o;}
 screen(-2,.76,1.335,.57,.30,.01);screen(.132,.72,1.09,.012,.51,1.04);b(1.43,.44,1.12,.15,.035,.29,dark);screen(1.43,.465,1.12,.125,.01,.23);
 mergeStatic(T,apt);
 const router=routerModel('titanium');router.root.scale.setScalar(.18);group.add(router.root);router.update(1,0,{still:true});
 const access=new T.Group();group.add(access);for(const [r,h,y,mat] of [[.17,.08,.07,ivory],[.12,.011,.115,blue]]){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,28),mat);o.position.y=y;access.add(o);}access.position.set(1.32,.03,-.20);
 const pos={corner:[-2.91,2.27],center:[-.02,.02],ap:[-2.91,2.27]};
 function blocks(x,z,X,Z){let n=0;for(const [a,b,c,d] of walls){const dx=X-x,dz=Z-z,wx=c-a,wz=d-b,det=dx*wz-dz*wx;if(Math.abs(det)<.001)continue;const s=((a-x)*wz-(b-z)*wx)/det,q=((a-x)*dz-(b-z)*dx)/det;if(s>0&&s<1&&q>0&&q<1)n++;}return n;}
 const weights=(x,z,X,Z)=>Math.exp(-Math.hypot(X-x,Z-z)*.26)*Math.pow(.68,blocks(x,z,X,Z));
 const positions=[],colors=[];for(let i=0;i<34;i++)for(let j=0;j<26;j++){positions.push(-3.27+i*.198,.057,-2.51+j*.20);colors.push(0,0,0);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));group.add(new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:.070,transparent:true,opacity:.75,depthWrite:false})));
 // A low translucent floor wash makes the room-to-room comparison legible on a phone.
 const washGeo=new T.PlaneGeometry(6.78,5.27,46,34);washGeo.rotateX(-Math.PI/2);const washColors=new Float32Array(washGeo.attributes.position.count*4);washGeo.setAttribute('color',new T.BufferAttribute(washColors,4));
 const wash=new T.Mesh(washGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false}));wash.position.y=.065;group.add(wash);
 const waves=[];for(let i=0;i<4;i++){const mat=new T.MeshBasicMaterial({color:'#4cdeff',side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false,toneMapped:false});mat.onBeforeCompile=s=>{s.vertexShader='varying vec3 vApartment;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvApartment=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vApartment;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\ndiffuseColor.a*=1.-smoothstep(.91,1.,max(abs(vApartment.x)/3.48,abs(vApartment.z)/2.75));');};const shell=new T.Mesh(new T.SphereGeometry(1,48,3,0,Math.PI*2,.68,.095),mat);group.add(shell);waves.push(shell);}
 let current='',p=0;function setPlacement(name){if(!Object.hasOwn(pos,name)||current===name)return;current=name;const [x,z]=pos[name];router.root.position.set(x,.05,z);access.visible=name==='ap';const level=(X,Z)=>Math.max(weights(x,z,X,Z),name==='ap'?weights(access.position.x,access.position.z,X,Z):0);
 const wc=washGeo.attributes.color,wp=washGeo.attributes.position;for(let i=0;i<wc.count;i++){const X=wp.getX(i),Z=wp.getZ(i),v=level(X,Z);wc.setXYZW(i,.017,.24+v*.49,.36+v*.46,.018+.54*v*v);}wc.needsUpdate=true;
 const attr=geo.attributes.color;for(let i=0;i<attr.count;i++){const v=level(positions[i*3],positions[i*3+2]);attr.setXYZ(i,.01+.13*v,.09+.70*v,.17+.94*v);}attr.needsUpdate=true;for(const [X,Z,mat] of devices)mat.emissiveIntensity=.08+level(X,Z)*1.5;}
 function update(progress=1,t=0,opt={}){p=progress;setPlacement(opt.placement||current||placement);waves.forEach((s,i)=>{const ap=current==='ap'&&i>=2;const k=(i*.27+t*.17)%1;s.position.copy(ap?access.position:router.root.position);const r=.23+k*(ap?1.38:1.75);s.scale.set(r,.38*r,r);s.material.opacity=.62*Math.sin(k*Math.PI);});}
 function frame(cam,a){a=Math.max(.2,a||1);cam.fov=35;cam.aspect=a;cam.updateProjectionMatrix();cam.position.set(5.18,8.52,8.3).multiplyScalar(Math.max(.99,1.34/a));cam.up.set(0,1,0);cam.lookAt(0,.23,0);cam.updateMatrixWorld();}
 update(1);return {group,frame,update,setPlacement,getState:()=>({coverage:true,placement:current,progress:p}),dispose(){disposeTree(group);}};
}
