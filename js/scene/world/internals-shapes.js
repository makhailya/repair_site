import {slab,canvasMap} from './laptop-shapes.js';
export function labelMap(T,title,sub,kind='generic'){
 return canvasMap(T,512,256,(c,W,H)=>{
 const battery=kind==='battery';c.fillStyle=battery?'#1e2329':'#d7dcdb';c.fillRect(0,0,W,H);c.strokeStyle=battery?'#737f86':'#526169';c.lineWidth=3;c.strokeRect(9,9,W-18,H-18);
 c.fillStyle=battery?'#e1e6e5':'#25333b';c.font='600 31px sans-serif';c.fillText(title,24,49);c.font='500 18px monospace';c.fillText(sub,24,84);c.fillText('SERVICE MODEL  /  REV. 01',24,113);c.fillRect(24,128,463,2);
 c.font='16px sans-serif';c.fillText(battery?'Li-ion module  •  Disconnect before service':'Original schematic module / unbranded',24,157);
 let x=25;for(let i=0;i<74;i++){const w=1+(i*29%4);c.fillRect(x,177,w,35);x+=w+2;}c.font='15px monospace';c.fillText('TP 14   0001',24,236);
 });
}
export function label(T,parent,map,w,d,x,y,z){const g=new T.PlaneGeometry(w,d),m=new T.MeshBasicMaterial({map,toneMapped:false}),o=new T.Mesh(g,m);o.rotation.x=Math.PI/2;o.rotateZ(Math.PI);o.position.set(x,y,z);parent.add(o);return o;}
export function block(T,parent,mat,x,y,z,w,h,d,r=.015){const o=new T.Mesh(slab(T,w,d,h,Math.min(r,w*.4,d*.4),Math.min(h*.2,.004),3),mat);o.position.set(x,y,z);parent.add(o);return o;}
export function batch(T,parent,g,m,rows,name){if(!rows.length){g.dispose();return null;}const o=new T.InstancedMesh(g,m,rows.length),p=new T.Object3D();rows.forEach(([x,y,z,sx=1,sy=1,sz=1,rot=0],i)=>{p.position.set(x,y,z);p.scale.set(sx,sy,sz);p.rotation.set(0,rot,0);p.updateMatrix();o.setMatrixAt(i,p.matrix)});o.instanceMatrix.needsUpdate=true;o.name=name;parent.add(o);return o;}
export function cable(T,parent,points,mat,r=.009){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const o=new T.Mesh(new T.TubeGeometry(curve,Math.max(14,points.length*7),r,6,false),mat);parent.add(o);return o;}
export function disc(T,parent,mat,x,y,z,r,h,seg=36){const a=new T.Mesh(new T.CylinderGeometry(r,r,h,seg),mat);a.position.set(x,y,z);parent.add(a);return a;}
// Merge rigid geometry by material in each independently removable part. The
// rotating fan stays a separate Object3D; instanced arrays keep their matrices.
export function mergeStatic(T,parent){
 const by=new Map();for(const o of parent.children){if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material))continue;const list=by.get(o.material)||[];list.push(o);by.set(o.material,list);}
 for(const [m,list] of by){if(list.length<2)continue;const p=[],n=[],uv=[];
  for(const o of list){o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);if(g.attributes.uv)uv.push(...g.attributes.uv.array);else for(let i=0;i<g.attributes.position.count*2;i++)uv.push(0);g.dispose();o.geometry.dispose();parent.remove(o);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const o=new T.Mesh(g,m);o.name='rigid assembly / merged material';parent.add(o);
 }
}
